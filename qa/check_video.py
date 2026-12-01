"""書き出した動画の自動チェック。ユーザーに見せる前に必ず通す（CLAUDE.md）

  python qa/check_video.py 001-plains                   # episodes/<id>/build/video.mp4 を検査
  python qa/check_video.py 001-plains --video other.mp4 # 別のファイルを検査
  python qa/check_video.py 001-plains --partial         # 一部だけ書き出した確認用（映像だけ検査）

検査項目（しきい値は config/channel.yaml の qa）
  映像  チラつき（F-001）／真っ黒なフレーム／解像度／長さ
  音    ナレーションと動画のずれ／全体の音量（ラウドネス）
        BGMが聞こえるか：声のない区間の音量、声の下でのBGMの大きさ（F-005）
  コード 出典まとめの画面を入れていないか、本編の字幕を共通の部品で焼き付けているか、チラつき対策が外れていないか（F-002, F-105, F-001）
  効果音 香盤表で効果音を割り当てたか、間隔と強い音の頻度が基準内か（F-012）
  絵    暗すぎて何の絵か分からないイメージ映像がないか（F-052）
結果は build/qa_report.json にも保存。不合格が1つでもあれば終了コード1。
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
from scipy.ndimage import binary_opening

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
from common import REMOTION, build_dir, decode_audio, episode_dir, ffmpeg_bin, load_config, write_json  # noqa: E402

SR = 48000
SW, SH = 320, 180
OPEN = np.ones((3, 3), bool)


class Report:
    def __init__(self):
        self.items = []

    def add(self, name, ok, value, expect, note=""):
        self.items.append({"check": name, "ok": bool(ok), "value": value, "expect": expect, "note": note})
        mark = "OK " if ok else "NG "
        print(f"[{mark}] {name}: {value}（基準 {expect}）{' ' + note if note else ''}")

    @property
    def passed(self):
        return all(i["ok"] for i in self.items)


def probe(video: Path) -> dict:
    out = subprocess.run([ffmpeg_bin("ffprobe"), "-v", "error", "-show_entries",
                          "stream=codec_type,width,height,r_frame_rate:format=duration", "-of", "json", str(video)],
                         check=True, capture_output=True, text=True).stdout
    return json.loads(out)


def scan_frames(video: Path, cfg_qa: dict, start: int | None = None, count: int | None = None, fps: float = 30.0, size: tuple[int, int] | None = None):
    """縮小グレー画像で全フレームを読み、チラつきと真っ黒を数える。
    start・count を渡すと、そのフレームの範囲だけ読む（前の2フレームから読み始め、つなぎ目の明滅も数える）。
    1回のコマンドに時間の上限がある所（Windows の作業用シェル）で、区間に分けて検査するため"""
    seek = []
    skip = 0
    if start is not None:
        skip = min(2, start)
        seek = ["-ss", f"{(start - skip - 0.5) / fps:.4f}"] if start - skip > 0 else []
    lim = ["-frames:v", str(count + skip)] if count is not None else []
    sw, sh = size or (SW, SH)  # 縦のショートは (180, 320)
    proc = subprocess.Popen([ffmpeg_bin(), "-v", "error", *seek, "-i", str(video), *lim, "-vf", f"scale={sw}:{sh},format=gray",
                             "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    npx = sw * sh
    prev2 = prev1 = None
    base = (start - skip) if start is not None else 0
    flicker, black, idx = [], [], base
    while True:
        buf = proc.stdout.read(npx * 120)
        if not buf:
            break
        frames = np.frombuffer(buf, np.uint8).reshape(-1, sh, sw).astype(np.int16)
        for f in frames:
            warm = start is not None and idx < start  # 前の区間の最後の2フレーム（明滅の比較にだけ使う）
            if f.max() < cfg_qa["black_max_luma"] and not warm:
                black.append(idx)
            if prev2 is not None and not warm:
                # 明るさが「上がって下がる／下がって上がる」画素。カメラ移動で細かい光が流れるだけでも
                # 点状に出るので、3x3のまとまり（＝面で起きる明滅。Zファイティングはこれ）だけを数える
                d1, d2 = prev1 - prev2, f - prev1
                rev = ((d1 > 6) & (d2 < -6)) | ((d1 < -6) & (d2 > 6))
                n = int(binary_opening(rev, OPEN).sum())
                if n > cfg_qa["flicker_px"]:
                    flicker.append((idx - 1, n))
            prev2, prev1 = prev1, f
            idx += 1
    proc.wait()
    return idx, flicker, black


def scan_dir(out: Path) -> Path:
    return out / "qa_scan"


def video_key(video: Path) -> str:
    st = video.stat()
    return f"{video.name}:{st.st_size}:{int(st.st_mtime)}"


def load_scan_parts(out: Path, video: Path, total: int):
    """--scan-part で区間ごとに検査した結果をまとめる。同じ動画で全フレームがそろっていなければ None"""
    d = scan_dir(out)
    if not d.exists():
        return None
    parts = [json.loads(f.read_text(encoding="utf-8")) for f in sorted(d.glob("part_*.json"))]
    parts = sorted((p for p in parts if p.get("video") == video_key(video)), key=lambda p: p["start"])
    pos, flicker, black = 0, [], []
    for p in parts:
        if p["start"] != pos:
            return None
        pos = p["end"]
        flicker += [tuple(x) for x in p["flicker"]]
        black += p["black"]
    return (pos, flicker, black) if pos >= total else None


def ranges(frames: list[int]) -> str:
    if not frames:
        return "なし"
    out, s, p = [], frames[0], frames[0]
    for x in frames[1:] + [None]:
        if x is not None and x == p + 1:
            p = x
            continue
        out.append(f"{s}" if s == p else f"{s}-{p}")
        if x is not None:
            s = p = x
    return ", ".join(out[:12]) + (" …" if len(out) > 12 else "")


def lufs(meter, x) -> float:
    return float(meter.integrated_loudness(x)) if len(x) >= int(0.5 * SR) else float("nan")


def audio_checks(video: Path, narr_path: Path, tl: dict, q: dict, rep: Report):
    mix = decode_audio(video, SR)
    narr = decode_audio(narr_path, SR)
    meter = pyln.Meter(SR)

    # ずれ：最初の40秒で相互相関
    n = min(len(mix), len(narr), 40 * SR)
    a, b = mix[:n], narr[:n]
    F = np.fft.rfft(a, 2 * n) * np.conj(np.fft.rfft(b, 2 * n))
    cc = np.fft.irfft(F)
    lag = int(np.argmax(np.concatenate([cc[-n:], cc[:n]]))) - n
    lag_ms = 1000 * lag / SR
    rep.add("ナレーションのずれ", abs(lag_ms) <= q["sync_max_ms"], f"{lag_ms:+.0f}ms", f"±{q['sync_max_ms']}ms以内")
    if lag > 0:
        narr = np.concatenate([np.zeros(lag, np.float32), narr])
    elif lag < 0:
        narr = narr[-lag:]
    m = min(len(mix), len(narr))
    mix, narr = mix[:m], narr[:m]

    total = lufs(meter, mix)
    lo, hi = q["loudness_lufs"]
    rep.add("全体の音量", lo <= total <= hi, f"{total:.1f} LUFS", f"{lo}〜{hi} LUFS", "YouTubeは約-14に揃える")
    # ピークはステレオのまま測る。mix は ffmpeg の -ac 1 でモノラルにしたもので、左右に同じ音（真ん中の声）は
    # 0.707×(左＋右) と足されて約3dB大きく出る（002 で実際は -2.2dBFS なのに +0.7dBFS と出た）
    peak = 20 * np.log10(float(np.abs(decode_audio(video, SR, channels=2)).max()) + 1e-9)
    rep.add("音のピーク（音割れ）", peak <= -0.5, f"{peak:.1f} dBFS", "-0.5 dBFS 以下", "効果音と声の山が重なると超える。render.py がリミッターを掛ける")

    segs = tl["segments"]
    speech = np.zeros(m, bool)
    for s in segs:
        speech[int(s["start"] * SR): int(s["end"] * SR)] = True

    # 声のない区間（冒頭と末尾）のBGMの音量
    gaps = []
    lead_end = segs[0]["start"] - 0.2
    if lead_end > 0.7:
        gaps.append(mix[int(0.2 * SR): int(lead_end * SR)])
    tail_s = segs[-1]["end"] + 0.5
    tail_e = min(m / SR, tail_s + 4.0)
    if tail_e - tail_s > 0.7:
        gaps.append(mix[int(tail_s * SR): int(tail_e * SR)])
    if gaps:
        g = lufs(meter, np.concatenate(gaps))
        lo, hi = q["bgm_gap_lufs"]
        ok = np.isfinite(g) and lo <= g <= hi
        rep.add("声のない区間のBGM", ok, f"{g:.1f} LUFS", f"{lo}〜{hi} LUFS", "低すぎると『BGMが聞こえない』")

    # 声の下のBGM：動画の音からナレーションを差し引いた残り＝BGM
    k = float((mix[speech] @ narr[speech]) / max(1e-9, narr[speech] @ narr[speech]))
    resid = mix - k * narr
    v_l = lufs(meter, (k * narr)[speech])
    b_l = lufs(meter, resid[speech])
    rel = b_l - v_l
    lo, hi = q["bgm_under_speech_db"]
    rep.add("声の下のBGM（声との差）", np.isfinite(rel) and lo <= rel <= hi, f"{rel:+.1f} dB", f"{lo}〜{hi} dB")


def lint(rep: Report, episode: str | None = None, cfg: dict | None = None):
    """フィードバックで禁止したものがコードに戻っていないか"""
    src = REMOTION / "src"
    text = {p: p.read_text(encoding="utf-8") for p in src.rglob("*.ts*")}
    # ショート（shorts/）の終わりの画面（本編への案内と登録。F-099）は本編の出典まとめではないので数えない
    bad = [str(p.relative_to(src)) for p, t in text.items()
           if re.search(r"出典・使用データ|<EndCard", t) and p.parent.name != "shorts"]
    rep.add("出典まとめの画面を入れていない", not bad, bad or "なし", "なし", "F-002")
    # 本編の日本語字幕（F-105。2026-12-01 から焼き付ける。F-004 の「字幕を入れない」を改めた）。
    # 字幕の部品は lib/subtitles.tsx の NarrationSubs だけ（ほかの作りの字幕を回の定義に足さない）。公開済みの 001〜006 は subtitles.burn: false
    # 見るのは回の定義（episodes/）と共通の部品（lib/）。イメージ映像の場面の看板の文字（inserts/ の v.caption など）やショートは数えない
    own = [str(p.relative_to(src)) for p, t in text.items()
           if p.parent.name in ("episodes", "lib") and p.name != "subtitles.tsx" and re.search(r"<Subtitles|\bcaption\}", t)]
    rep.add("字幕は共通の部品（NarrationSubs）だけ", not own, own or "なし", "なし", "F-105")
    if episode and cfg is not None:
        burn = bool((cfg.get("subtitles") or {}).get("burn"))
        num = episode.split("-")[0]
        ep_files = [p for p in (src / "episodes").glob(f"ep{num}-*.tsx") if "map" not in p.name]
        has = any("<NarrationSubs" in text.get(p, "") and "<SubsOn" in text.get(p, "") for p in ep_files)
        rep.add("本編の日本語字幕（焼き付け）", has == burn, "あり" if has else "なし", "あり" if burn else "なし（公開済みの回）", "F-105")
    terrain = text.get(src / "lib" / "Terrain.tsx", "")
    ok = re.search(r"depthWrite:\s*false,\s*depthTest:\s*false", terrain) is not None and "dist * 0.05" in terrain
    rep.add("チラつき対策（海の板・近クリップ面）", ok, "あり" if ok else "外れている", "あり", "F-001")
    fig = text.get(src / "lib" / "Figure.tsx", "")
    ok = all(k in fig for k in ("hideCovered(m)", "makeClothes(", "makeHair(")) and "SLIM_90S" in fig
    rep.add("人物は服・髪つきの痩せ型（筋肉質なマネキンを見せない）", ok, "あり" if ok else "外れている", "あり", "F-008")
    ins = text.get(src / "inserts" / "Inserts.tsx", "")
    bad = [str(p.relative_to(src)) for p, t in text.items() if "inserts" in p.parts and ">イメージ<" in t]
    rep.add("イメージ映像に「イメージ」の表示を入れていない", not bad, bad or "なし", "なし", "F-015")
    ok = all(k in ins for k in ("FILM_GRADE", "<Bloom")) and (src / "inserts" / "Era80s.tsx").exists()
    rep.add("イメージ映像に時代の質感（フィルムの色・にじみ・小道具）", ok, "あり" if ok else "外れている", "あり", "F-011")
    vid = text.get(src / "lib" / "video.tsx", "")
    ok = not vid or (not re.search(r"FILM_GRADE|FilmFrame|Bloom|sepia", vid) and "<Credit" in vid)
    rep.add("実写の映像は加工せず、撮った機関と日付を出す", ok, "あり" if ok else "外れている", "あり",
            "CLAUDE.md「実写の映像」：フィルムの加工を掛けるとイメージ映像と見分けがつかない")
    pipe = Path(__file__).resolve().parents[1] / "pipeline"
    bad = [n for n in ("tts_elevenlabs.py", "tts_voice_samples.py") if "numbers_to_kana" in (pipe / n).read_text(encoding="utf-8")]
    rep.add("音声合成に渡す文の数字をひらがなに直していない", not bad, bad or "なし", "なし", "F-018")


def narration_cut_checks(episode: str, rep: Report):
    """声が途中で切れていないか（F-019）。無音の間（デジタルの0）に入る直前の10msが十分小さいこと"""
    f = build_dir(episode) / "narration.wav"
    if not f.exists():
        rep.add("声の途切れ（区間の変わり目の「ブツッ」「スッ」）", False, "narration.wav なし", "なし", "F-019")
        return
    a = decode_audio(f, 48000)
    w = 480
    silent = np.abs(a) < 1e-5
    # 0 が 50ms 以上続く所の始まり
    starts, run = [], 0
    for i in np.flatnonzero(np.diff(silent.astype(np.int8)) == 1) + 1:
        if i > w and silent[i: i + 2400].all():
            starts.append(i)
    bad = []
    for i in starts:
        lvl = 20 * np.log10(np.sqrt(np.mean(a[i - w: i] ** 2)) + 1e-9)
        if lvl > -45:
            bad.append(f"{i / 48000:.1f}秒（{lvl:.0f}dB）")
    rep.add("声の途切れ（区間の変わり目の「ブツッ」「スッ」）", not bad, f"{len(bad)}か所 " + "、".join(bad[:5]) if bad else "なし",
            "なし（無音に入る直前10msが -45dB 未満）", "F-019")


def video_frame_ranges(episode: str, xf: int = 12) -> list[tuple[int, int]]:
    """実写の映像（kind: video）のカットのフレームの範囲。前後の切り替え（xf フレーム）も含める"""
    try:
        from shotlist import load_shots
        _, shots = load_shots(episode)
    except (SystemExit, FileNotFoundError):  # 台本や尺がまだない回
        return []
    return [(max(0, int(sh["start"] * 30) - 2), int(sh["end"] * 30) + xf + 2) for sh in shots
            if isinstance(sh["v"], dict) and sh["v"].get("kind") == "video"]


def dark_insert_checks(episode: str, video: Path, q: dict, rep: Report):
    """暗すぎて何の絵か分からないイメージ映像（F-052。003 の夜の雨の窓は、雨粒と小さな灯りだけで、空港と分からなかった）。
    カットの真ん中の1コマの明るさ（縮小グレー画像の上位10%の明るさ）が基準より暗いものを数える"""
    from shotlist import load_shots
    _, shots = load_shots(episode)
    lim = q.get("dark_insert_p90", 18)
    bad = []
    for sh in shots:
        v = sh["v"]
        if not isinstance(v, dict) or v.get("kind") != "insert" or sh["end"] - sh["start"] < 0.6:
            continue
        t = (sh["start"] + sh["end"]) / 2
        raw = subprocess.run([ffmpeg_bin(), "-v", "error", "-ss", f"{t:.3f}", "-i", str(video), "-frames:v", "1", "-vf", f"scale={SW}:{SH},format=gray",
                              "-f", "rawvideo", "-"], capture_output=True).stdout
        if len(raw) < SW * SH:
            continue
        p90 = float(np.percentile(np.frombuffer(raw[: SW * SH], np.uint8), 90))
        if p90 < lim:
            m, sec = divmod(t, 60)
            bad.append(f"{sh['id']} {int(m)}:{sec:04.1f} {v.get('scene')}（{v.get('var')}）明るさ{p90:.0f}")
    rep.add("暗すぎるイメージ映像", not bad, f"{len(bad)}カット " + "、".join(bad[:5]) if bad else "なし",
            f"カットの真ん中の上位10%の明るさが {lim} 以上", "F-052：何の場所か一目で分かる明るさにする")


def sfx_checks(episode: str, cfg: dict, rep: Report):
    """効果音の計画（pipeline/shotlist.py が作る build/sfx_cues.json）が基準内か"""
    s = cfg["sfx"]
    f = build_dir(episode) / "sfx_cues.json"
    if not f.exists():
        rep.add("効果音の計画（香盤表）", False, "なし", "あり", "F-012：python pipeline/shotlist.py を実行")
        return
    d = json.loads(f.read_text(encoding="utf-8"))
    lo, hi = s["target_interval_sec"]
    rep.add("効果音の平均の間隔", bool(d["cues"]) and lo <= d["avg_interval"] <= hi, f"{d['avg_interval']}秒", f"{lo}〜{hi}秒", "F-012")
    rep.add("強い効果音の頻度", d["hits_per_min"] <= s["hit_per_min_max"], f"{d['hits_per_min']}回/分", f"{s['hit_per_min_max']}回/分まで", "F-012")


INTERNAL_WORDS = ("個人宅", "示さない", "出さない", "縮尺まで", "位置まで")
NARRATION_WORDS = ("別の方が住ん", "にとどめます", "単位でだけ")


def onscreen_text_checks(episode: str, rep: Report):
    """画面に出る文字に、制作上の配慮（「個人宅は示さない」など）が入っていないか（F-016）"""
    num = episode.split("-")[0]
    texts = []
    for f in sorted((REMOTION / "public" / num).glob("map_*.json")):
        d = json.loads(f.read_text(encoding="utf-8"))
        texts += [(f.name, d.get("note") or "")] + [(f.name, l["text"]) for l in d.get("labels", [])]
    for s in json.loads((episode_dir(episode) / "narration.json").read_text(encoding="utf-8")):
        v = s.get("visual")
        if isinstance(v, dict):
            texts += [(s["id"], str(v.get(k) or "")) for k in ("text", "sub", "label", "source")]
            texts += [(s["id"], str(i)) for i in v.get("items", [])]
    # ナレーションにも制作上の配慮を言わない（「この動画では町の位置までにとどめます」など）
    for s in json.loads((episode_dir(episode) / "narration.json").read_text(encoding="utf-8")):
        texts.append((s["id"] + " ナレーション", s["caption"]))
    # 資料の日本語の説明（F-020）：台本の visual.ja か、回の定義（ep<id>.tsx）の JA
    ja = doc_notes(episode)
    texts += [(f"資料 {k}", t) for k, lines in ja.items() for t in lines]
    bad = [f"{w}：{t}" for w, t in texts if any(k in t for k in INTERNAL_WORDS + NARRATION_WORDS)]
    rep.add("画面とナレーションに制作上の配慮を入れていない", not bad, bad or "なし", "なし", "F-016")
    used = []
    for s in json.loads((episode_dir(episode) / "narration.json").read_text(encoding="utf-8")):
        cs = s.get("cut") or []
        for v in [s.get("visual")] + [c.get("visual") for c in (cs if isinstance(cs, list) else [cs])]:
            if isinstance(v, dict) and v.get("kind") == "doc":
                lines = v.get("ja") or ja.get(v.get("src")) or []
                if not lines:
                    used.append(f"{s['id']} {v.get('src')}")
                elif len(lines) < 2:  # 見出しだけでは何の資料か分からない（F-041）。見出し＋本文
                    used.append(f"{s['id']} {v.get('src')}（見出しだけ）")
    rep.add("資料の画面に日本語の説明（見出しと本文）がある", not used, used or "すべてあり", "すべてあり", "F-020、F-041")


def doc_notes(episode: str) -> dict[str, list[str]]:
    """回の定義（remotion/src/episodes/ep<id>.tsx）の const JA = {...} から、資料ごとの説明の行を読む"""
    f = REMOTION / "src" / "episodes" / f"ep{episode}.tsx"
    if not f.exists():
        return {}
    t = f.read_text(encoding="utf-8")
    m = re.search(r"const JA[^=]*=\s*\{(.*?)\n\};", t, re.S)
    if not m:
        return {}
    out = {}
    for k, body in re.findall(r"^\s*(\w+):\s*\[(.*?)\],?\s*$", m.group(1), re.S | re.M):
        out[k] = re.findall(r'"([^"]*)"', body)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--video")
    ap.add_argument("--partial", action="store_true", help="一部だけの書き出し（長さと音は検査しない）")
    ap.add_argument("--scan-part", nargs=2, type=float, metavar=("START_SEC", "LEN_SEC"),
                    help="チラつき・真っ黒の検査を区間だけ行い、build/qa_scan/ に残して終わる（時間の上限がある所で分けて検査する。全区間がそろうと本検査で使う）")
    args = ap.parse_args()
    cfg = load_config(args.episode)
    q = cfg["qa"]
    out = build_dir(args.episode)
    video = Path(args.video) if args.video else out / ("preview.mp4" if args.partial else "video.mp4")
    if not video.exists():
        sys.exit(f"{video} がありません")
    if args.scan_part:
        fps = 30.0
        s0 = int(round(args.scan_part[0] * fps))
        cnt = int(round(args.scan_part[1] * fps))
        end_idx, fl, bl = scan_frames(video, q, start=s0, count=cnt, fps=fps)
        d = scan_dir(out)
        d.mkdir(exist_ok=True)
        part = {"video": video_key(video), "start": s0, "end": end_idx, "flicker": fl, "black": bl}
        (d / f"part_{s0:06d}.json").write_text(json.dumps(part), encoding="utf-8")
        print(f"区間 {s0}〜{end_idx}：チラつき {len(fl)}、真っ黒 {len(bl)}")
        return
    tl = json.loads((out / "timeline.json").read_text(encoding="utf-8"))
    rep = Report()
    print(f"検査: {video}")

    info = probe(video)
    vs = next(s for s in info["streams"] if s["codec_type"] == "video")
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
    want_w = round(cfg["video"]["width"] * cfg["video"]["render_scale"])
    want_h = round(cfg["video"]["height"] * cfg["video"]["render_scale"])
    rep.add("解像度", (vs["width"], vs["height"]) == (want_w, want_h), f"{vs['width']}x{vs['height']}", f"{want_w}x{want_h}")
    dur = float(info["format"]["duration"])
    if not args.partial:
        rep.add("長さ", abs(dur - tl["totalSeconds"]) < 0.2, f"{dur:.2f}秒", f"{tl['totalSeconds']:.2f}秒")
        rep.add("音声トラック", has_audio, "あり" if has_audio else "なし", "あり")

    total = int(round(dur * 30))
    pre = load_scan_parts(out, video, total - 2)
    n, flicker, black = pre if pre else scan_frames(video, q)
    if pre:
        print("（チラつき・真っ黒は、区間ごとの検査 build/qa_scan/ の結果を使った）")
    # 実写の映像（kind: video）のカットの中は数えない。映像そのものの明滅（カメラの切り替え、録画のノイズ）は直せない。
    # 別の行に数だけ出す（切り替えの前後も含める）
    vr = video_frame_ranges(args.episode)
    in_v = lambda i: any(a <= i < b for a, b in vr)  # noqa: E731
    v_fl = [x for x in flicker if in_v(x[0])]
    v_bl = [i for i in black if in_v(i)]
    flicker = [x for x in flicker if not in_v(x[0])]
    black = [i for i in black if not in_v(i)]
    if vr:
        rep.add("実写の映像の中の明滅・黒（数えない）", True, f"明滅 {len(v_fl)}フレーム、黒 {len(v_bl)}フレーム（映像のカット {len(vr)}）", "—",
                "映像そのものの明滅。ぼかしの枠の出入りで起きていないかは build/clips_check の静止画で確かめる")
    worst = max((c for _, c in flicker), default=0)
    rep.add("チラつき", len(flicker) <= q["flicker_max_frames"], f"{len(flicker)}フレーム（最大{worst}画素）",
            f"{q['flicker_max_frames']}フレーム", "該当: " + ranges([i for i, _ in flicker]) if flicker else "")
    rep.add("真っ黒なフレーム", not black, f"{len(black)}フレーム", "0", "該当: " + ranges(black) if black else "")

    if not args.partial and has_audio:
        audio_checks(video, out / "narration.wav", tl, q, rep)
    if not args.partial:
        dark_insert_checks(args.episode, video, q, rep)
    lint(rep, args.episode, cfg)
    sfx_checks(args.episode, cfg, rep)
    narration_cut_checks(args.episode, rep)
    onscreen_text_checks(args.episode, rep)

    write_json(out / ("qa_report_partial.json" if args.partial else "qa_report.json"),
               {"video": str(video), "frames": n, "passed": rep.passed, "items": rep.items})
    print("合格" if rep.passed else "不合格：直してから再書き出し")
    sys.exit(0 if rep.passed else 1)


if __name__ == "__main__":
    main()
