"""本編のナレーションの訳を、本編と同じ時刻の SRT にする（YouTube のキャプション用）。

  python pipeline/srt_export.py 003-db-cooper en

- 訳は episodes/<回>/subtitles/<言語>.json（区間 id → 訳の文のリスト）。台本の文（caption を「。」で区切ったもの）と1対1に並べる。
  1つの文の訳を2〜3枚の字幕に分けたいときは、訳の中に " | " を入れる（その文の時間を文字数の割合で分ける）。
  名前や決まった言い回しの途中で行を折らせないときは、その空白を改行しない空白（U+00A0）にする
- 時刻は build/timeline.json（本編の書き出しに使った区間の位置）と、区間ごとの声（build/segments）。
  文の始まりは、声の文字ごとの時刻を音声認識（faster-whisper）で合わせたもの（ショートの字幕と同じ作り方）。
  文の終わりは、次の文の手前の、実際に声が切れた所
- 出力は episodes/<回>/subtitles/narration.<言語>.srt。1枚は2行・1行42字まで、読む速さ（1秒あたりの字数）が20を超えたら知らせる
- 本編の書き出しの時刻（timeline.json）が変わったら、作り直す
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from short_build import PUNCT, SR, asr_times, char_times, fix_times, load_alignment, voiced_runs  # noqa: E402
from common import build_dir, episode_dir  # noqa: E402

LINE = 42  # 1行の字数（Netflix の英語字幕の基準）
MAX_CPS = 20.0  # 1秒あたりの字数の上限（同上、大人向け）
MIN_DUR = 1.0  # 1枚を出す最短の秒数
HOLD = 0.6  # 声が終わってから字幕を残す最長の秒数
GAP = 0.08  # 次の字幕との最小のすき間
NBSP = "\u00a0"  # 訳の中で、名前や決まった言い回し（Northwest Orient Airlines など）の途中で折らない所に使う。書き出すときに普通の空白へ戻す
SMALL = {"a", "an", "the", "of", "to", "for", "in", "on", "at", "by", "with", "from", "and", "or", "but", "his", "her", "its", "their", "my", "your", "our", "this", "that", "these", "those", "no", "not", "very", "more", "than", "as", "be", "was", "were", "is", "are", "had", "has", "have", "he", "she", "it", "they", "we", "i", "about", "into", "over", "under", "between", "real", "five", "eight", "two", "three", "one", "every", "all", "may", "might", "could", "would", "can", "will", "must"}
LEAD_WORDS = {"and", "but", "or", "who", "which", "that", "to", "from", "in", "on", "at", "with", "for", "as", "when", "while", "because", "before", "after", "by", "of", "yet", "so"}


def sentences(caption: str) -> list[tuple[int, int]]:
    """台本の文の範囲（文字の位置、終わりは「。」の次）"""
    out, s = [], 0
    for k, ch in enumerate(caption):
        # かぎかっこの中の文の終わり（「…ほしい。」と。）では切らない。閉じのかぎかっこのあとの「と。」まで1文（004 の s022）
        if ch == "。" and caption[k + 1 : k + 2] not in ("」", "』"):
            out.append((s, k + 1))
            s = k + 1
    if caption[s:].strip():
        out.append((s, len(caption)))
    return out


def wrap(text: str) -> str:
    """2行までに、なるべく同じ長さで折る"""
    if len(text) <= LINE:
        return text
    words = text.split(" ")
    best = None
    for i in range(1, len(words)):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        if len(a) <= LINE and len(b) <= LINE:
            # なるべく同じ長さに。句読点の後で折るのを好み、冠詞・前置詞の後（「for a / one-way」）では折らない
            score = abs(len(a) - len(b))
            if a[-1] in ",;:.?!":
                score -= 20
            if words[i - 1].lower() in SMALL:
                score += 25
            if words[i].lower() in LEAD_WORDS:
                score -= 6
            if words[i].lower() in ("him", "her", "them", "it", "me", "us"):
                score += 12
            if best is None or score < best[0]:
                best = (score, a + "\n" + b)
    if best is None:
        sys.exit(f"2行（1行{LINE}字）に収まりません。訳に \" | \" を入れて分けてください：{text}")
    return best[1]


def snap(t: float, runs: list[tuple[float, float]]) -> float:
    """字幕の始まりが声の間（無音）に落ちたら、次に声が出る所まで送る（文の頭の時刻が、前の間の中に来ることがある：003 で14枚、最大0.9秒早かった）"""
    if any(x - 0.05 <= t <= y for x, y in runs):
        return t
    nxt = [x for x, _ in runs if x > t and x - t < 1.5]
    return nxt[0] if nxt else t


def ts(t: float) -> str:
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("lang")
    ap.add_argument("--no-asr", action="store_true", help="音声認識を使わない（速いが、文の始まりの時刻が粗い）")
    args = ap.parse_args()
    epd, build = episode_dir(args.episode), build_dir(args.episode)
    tl = json.loads((build / "timeline.json").read_text(encoding="utf-8"))
    narr = {s["id"]: s for s in json.loads((epd / "narration.json").read_text(encoding="utf-8"))}
    tr = json.loads((epd / "subtitles" / f"{args.lang}.json").read_text(encoding="utf-8"))
    chunks = load_alignment(build)

    missing = [s["id"] for s in tl["segments"] if s["id"] not in tr]
    if missing:
        sys.exit(f"訳がない区間：{', '.join(missing)}")
    # 先に、どの訳も2行に収まるか確かめる（音声認識は数分かかるので、その前に止める）
    for sid, lines in tr.items():
        for text in lines:
            for p in text.split("|"):
                wrap(p.strip())
    # 文字ごとの時刻（音声認識つき）は区間ごとに覚えておき、訳だけ直したときは数秒で作り直す
    cache_f = build / "srt_times.json"
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    cues = []
    for s in tl["segments"]:
        cap = s["caption"]
        spans = sentences(cap)
        lines = tr[s["id"]]
        if len(lines) != len(spans):
            sys.exit(f"{s['id']}：台本の文は{len(spans)}つ、訳は{len(lines)}つ。文の数をそろえてください")
        a = sf.read(build / "segments" / f"{s['id']}.wav", dtype="float32")[0]
        if a.ndim > 1:
            a = a.mean(axis=1)
        key = f"{s['id']}|{cap}|{len(a)}|{'rough' if args.no_asr else 'asr'}"
        if key in cache:
            ct = cache[key]
        else:
            st, en = char_times(cap, a, chunks, narr.get(s["id"], {}).get("tts"))
            ct = fix_times(cap, a, st, en)
            if not args.no_asr:
                ct = asr_times(cap, a, ct)
            cache[key] = [float(x) for x in ct]
        runs = voiced_runs(a)
        starts = []
        for i0, i1 in spans:
            k = next((k for k in range(i0, i1) if not PUNCT.match(cap[k])), i0)
            starts.append(max(0.0, ct[k]))
        if runs:
            starts[0] = runs[0][0]  # 区間の最初の文は、実際に声が出た所から
        for j, ((i0, i1), text) in enumerate(zip(spans, lines)):
            t0 = starts[j]
            if j + 1 < len(spans):
                nxt = starts[j + 1]
                ends = [r[1] for r in runs if t0 < r[1] <= nxt + 0.05]
                t1 = ends[-1] if ends else nxt - 0.05
            else:
                t1 = runs[-1][1] if runs else len(a) / SR
            parts = [p.strip() for p in text.split("|")]
            total = sum(len(p) for p in parts)
            u = t0
            for p in parts:
                v = u + (t1 - t0) * len(p) / total
                cues.append({"id": s["id"], "t0": s["start"] + snap(u, runs), "t1": s["start"] + v, "text": p})
                u = v

    cache_f.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
    # 読みやすさの調整：声が終わったあとも少し残す、短すぎる字幕を延ばす、重ならないようにする
    for i, c in enumerate(cues):
        nxt = cues[i + 1]["t0"] if i + 1 < len(cues) else tl["totalSeconds"]
        want = max(c["t1"] + HOLD, c["t0"] + MIN_DUR, c["t0"] + len(c["text"]) / MAX_CPS)
        c["t1"] = max(c["t1"], min(want, nxt - GAP))
    # 次の字幕と重ならないようにする（文の終わりの声が、次の文の始まりの時刻をわずかに越えることがある）
    for c, d in zip(cues, cues[1:]):
        c["t1"] = max(c["t0"] + 0.5, min(c["t1"], d["t0"] - 0.04))
    out = []
    fast = []
    for i, c in enumerate(cues):
        dur = c["t1"] - c["t0"]
        cps = len(c["text"]) / dur
        if cps > MAX_CPS:
            fast.append(f"{c['id']} {ts(c['t0'])} {cps:.1f}字/秒：{c['text']}")
        out.append(f"{i + 1}\n{ts(c['t0'])} --> {ts(c['t1'])}\n{wrap(c['text']).replace(NBSP, ' ')}\n")
    dst = epd / "subtitles" / f"narration.{args.lang}.srt"
    dst.write_text("\n".join(out), encoding="utf-8")
    durs = [c["t1"] - c["t0"] for c in cues]
    print(f"{dst}：{len(cues)}枚、最短 {min(durs):.1f}秒、最長 {max(durs):.1f}秒、最後 {ts(cues[-1]['t1'])}（本編 {tl['totalSeconds']:.2f}秒）")
    if fast:
        print(f"読む速さが {MAX_CPS:g}字/秒を超える字幕（訳を短くするか、\" | \" で分ける）：")
        print("\n".join(fast))


if __name__ == "__main__":
    main()
