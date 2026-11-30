"""本編の外国語の字幕（SRT）を作る。YouTube の字幕として上げる用（画面には焼き込まない：F-004）

  python pipeline/srt_build.py 002-dahmer en

入力：episodes/<回>/captions/<言語>.json（区間ごとの字幕の区切り。各区切りの "ja" は、その区切りが始まる日本語の台本の語。最初は null）
      build/timeline.json（区間の声の開始・終了。区間の wav は narration.wav の start から始まる）、build/segments/<区間>.wav
出力：episodes/<回>/captions/<言語>.srt
時刻：区切りの頭は、声を音声認識（faster-whisper）で聞き取った時刻に合わせる（short_build.py と同じ。聞き取りは build/asr_chars.json に残し、2回目からは使い回す）。
      区間の最後の字幕は、声の終わりから最大0.6秒残す（次の字幕の0.1秒手前まで）。
確かめること：1行42字・2行まで、1つの字幕は0.8秒以上、読む速さは1秒20字まで（英語の字幕の目安）。外れたら注意を出す
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import build_dir, episode_dir  # noqa: E402
from short_build import SR, asr_times, speech_bounds, voiced_runs  # noqa: E402

LINE = 42
MAX_CPS = 20.0
MIN_DUR = 0.8
LINGER = 0.6


def wrap(text: str) -> tuple[list[str], bool]:
    """1行42字まで。長ければ、真ん中に近い空白で2行に分ける"""
    if len(text) <= LINE:
        return [text], True
    spaces = [i for i, ch in enumerate(text) if ch == " "]
    best = None
    for i in spaces:
        a, b = text[:i], text[i + 1:]
        if len(a) <= LINE and len(b) <= LINE:
            score = abs(len(a) - len(b)) - (6 if a.endswith((",", ";", ":")) else 0)
            if best is None or score < best[0]:
                best = (score, [a, b])
    if best:
        return best[1], True
    i = min(spaces, key=lambda k: abs(k - len(text) / 2))
    return [text[:i], text[i + 1:]], False


def ts(t: float) -> str:
    ms = int(round(t * 1000))
    return f"{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("lang")
    args = ap.parse_args()
    epd = episode_dir(args.episode)
    build = build_dir(args.episode)
    spec = json.loads((epd / "captions" / f"{args.lang}.json").read_text(encoding="utf-8"))
    narr = {s["id"]: s for s in json.loads((epd / "narration.json").read_text(encoding="utf-8"))}
    tl = json.loads((build / "timeline.json").read_text(encoding="utf-8"))["segments"]
    tseg = {s["id"]: s for s in tl}
    order = [s["id"] for s in tl]
    cache_p = build / "asr_chars.json"
    cache = json.loads(cache_p.read_text(encoding="utf-8")) if cache_p.exists() else {}

    covered = {s["id"] for s in spec["segments"]}
    missing = [i for i in order if i not in covered]
    if missing:
        sys.exit(f"字幕の台本にない区間があります：{', '.join(missing)}")

    cues = []  # [start, end, text, seg_id]
    for k, s in enumerate(spec["segments"]):
        if not s["cues"]:
            continue
        sid = s["id"]
        cap = narr[sid]["caption"]
        t0 = tseg[sid]["start"]
        seg_end = tseg[sid]["end"]
        if s.get("merge_next"):
            seg_end = tseg[spec["segments"][k + 1]["id"]]["end"]
        a = sf.read(build / "segments" / f"{sid}.wav", dtype="float32")[0]
        if a.ndim > 1:
            a = a.mean(axis=1)
        runs = voiced_runs(a)
        s0, s1 = runs[0][0], runs[-1][1]
        # 最初の字幕は、小さな声の出だしも含めた所から出す（遅れて出るより、少し早い方が読みやすい）
        first = speech_bounds(a)[0] / SR
        if sid not in cache or cache[sid]["caption"] != cap:
            rough = [s0 + (s1 - s0) * i / max(1, len(cap)) for i in range(len(cap))]
            cache[sid] = {"caption": cap, "t": [round(x, 3) for x in asr_times(cap, a, rough)]}
        ct = cache[sid]["t"]
        pos = 0
        starts = []
        for c in s["cues"]:
            if c.get("ja") is None:
                starts.append(t0 + first)
                continue
            i = cap.find(c["ja"], pos)
            if i < 0:
                sys.exit(f"{sid}：区切りの語「{c['ja']}」が台本に見つかりません")
            pos = i + 1
            starts.append(t0 + ct[i])
        for j, c in enumerate(s["cues"]):
            end = starts[j + 1] - 0.04 if j + 1 < len(starts) else seg_end + LINGER
            cues.append([starts[j], end, c["en"], sid])
    cache_p.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
    # 次の字幕と重ねない（0.1秒あける）
    for x, y in zip(cues, cues[1:]):
        x[1] = min(x[1], y[0] - 0.1)

    warn = []
    lines_out = []
    for n, (st, en, text, sid) in enumerate(cues, 1):
        ls, ok = wrap(text)
        dur = en - st
        cps = len(text) / max(dur, 1e-3)
        if not ok:
            warn.append(f"{n}（{sid}）1行42字を超える：{text}")
        if dur < MIN_DUR:
            warn.append(f"{n}（{sid}）短い {dur:.2f}秒：{text}")
        if cps > MAX_CPS:
            warn.append(f"{n}（{sid}）速い 1秒{cps:.1f}字：{text}")
        lines_out.append(f"{n}\n{ts(st)} --> {ts(en)}\n" + "\n".join(ls) + "\n")
    out = epd / "captions" / f"{args.lang}.srt"
    out.write_text("\n".join(lines_out), encoding="utf-8")
    cps_all = [len(c[2]) / (c[1] - c[0]) for c in cues]
    print(f"{out}：字幕 {len(cues)}、読む速さ 平均 1秒{np.mean(cps_all):.1f}字・最大 {max(cps_all):.1f}字、注意 {len(warn)}")
    for w in warn:
        print("  注意", w)


if __name__ == "__main__":
    main()
