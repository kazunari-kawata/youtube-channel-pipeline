"""実写の映像（警察のボディカメラ、監視カメラなど）を、画面に出せる形に下ごしらえする（2026-11-29 ユーザー決定。CLAUDE.md「実写の映像」）

  python pipeline/prep_clips.py 009-gardner                 # clips.yaml の全部
  python pipeline/prep_clips.py 009-gardner --only desk_a   # 一部だけ作り直す

切り出し方は episodes/<id>/clips.yaml（1項目＝画面に出す1つの区間。書き方は下の CLIP_KEYS と 009 の clips.yaml）。
元の映像は build/materials/ の中で、素材台帳（materials.yaml）で使用可のものだけ。
ぼかし・音消しは、ここで映像に焼き込む（画面の部品で重ねるのではなく、ファイルの時点で消す。書き出しの設定で外れることがない）。

できるもの（remotion/public/<番号>/clips/。Git に入らない。build_assets.py が作り直す）
  <name>.mp4        30コマ/秒、正方形の画素、H.264。音は使う区間だけ、音量を audio.clip_lufs にそろえる
  <name>.json       長さ・大きさ・音の有無・画面に出す見出しと出どころ（lib/video.tsx が読む）
  <name>_last.jpg   最後のコマ（画面のカットが映像より長いとき、最後のコマで止める）
確認用（build/clips_check/）
  <name>_blurN.jpg  ぼかしを掛けた時間の真ん中のコマ（ぼかしが顔・番号にかかっているかを目で確かめる）
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path

import yaml

sys.path.insert(0, str(Path(__file__).parent))
from common import ROOT, build_dir, episode_dir, ffmpeg_bin, load_config  # noqa: E402

USABLE = ("pd_federal", "pd_no_notice", "pd_other", "cc_by", "fair_use", "own")
FPS = 30
# clips.yaml の1項目に書けるもの
CLIP_KEYS = {
    "name": "画面に出す名前（台本の visual {\"kind\": \"video\", \"src\": name}）",
    "file": "build/materials/ の中の元の映像（台帳で使用可のもの）",
    "in": "元の映像の何秒から",
    "out": "元の映像の何秒まで",
    "title": "左上の見出し（例：前夜の監視カメラ映像）",
    "credit": "隅に小さく出す、撮った機関と日付（例：美術館の監視カメラ　1990年3月17日／公開：マサチューセッツ州連邦検事局）",
    "crop": "元の映像から使う範囲 [左, 上, 右, 下]（割合。黒い帯や局のロゴを落とす）",
    "blur": "ぼかす所のリスト {box: [左, 上, 右, 下]（crop のあとの画面に対する割合）, t: [始, 終]（切り出しの中の秒。省略で全体）, why: 理由}",
    "mute": "音を消す所のリスト {t: [始, 終], why: 理由}（住所・番号を読む声、流れている曲）",
    "audio": "映像の音を使うか（既定 true。音のない映像は自動で無し）",
    "why": "この区間を使う理由（台本のどこで何を見せるか）",
}


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit("ffmpeg が失敗しました:\n" + " ".join(cmd) + "\n" + r.stderr[-2000:])


def probe(f: Path) -> dict:
    r = subprocess.run([ffmpeg_bin("ffprobe"), "-v", "error", "-show_streams", "-show_format", "-of", "json", str(f)],
                       capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def even(x: float) -> int:
    return max(2, int(round(x / 2)) * 2)


def build_filter(c: dict, src_w: int, src_h: int, sar: float, has_audio: bool, use_audio: bool, lufs: float) -> tuple[str, int, int]:
    """映像と音のフィルター（-filter_complex）。出す映像の大きさも返す"""
    # 正方形の画素にそろえる（DVD などの横長の画素）
    w0, h0 = even(src_w * sar), even(src_h)
    x0, y0, x1, y1 = c.get("crop", [0, 0, 1, 1])
    cw, ch = even(w0 * (x1 - x0)), even(h0 * (y1 - y0))
    cx, cy = int(w0 * x0), int(h0 * y0)
    v = [f"[0:v]fps={FPS},scale={w0}:{h0},setsar=1,crop={cw}:{ch}:{cx}:{cy}[v0]"]
    last = "v0"
    for k, b in enumerate(c.get("blur", [])):
        bx0, by0, bx1, by1 = b["box"]
        bw, bh = even(cw * (bx1 - bx0)), even(ch * (by1 - by0))
        bx, by = int(cw * bx0), int(ch * by0)
        # 強くぼかす（顔・文字が読めないこと）。半径は画面の高さの1/20（480なら24画素）を3回重ねる。
        # ぼかす枠より大きくはできない（色の面は縦横半分なので、その半径はさらに半分まで）
        r = max(2, min(min(bw, bh) // 2 - 1, max(12, ch // 20)))
        rc = max(1, min(r, min(bw, bh) // 4 - 1))
        t = b.get("t")
        en = f":enable='between(t,{t[0]},{t[1]})'" if t else ""
        v.append(f"[{last}]split[a{k}][b{k}];[b{k}]crop={bw}:{bh}:{bx}:{by},boxblur={r}:3:{rc}:3[c{k}];[a{k}][c{k}]overlay={bx}:{by}{en}[v{k + 1}]")
        last = f"v{k + 1}"
    v.append(f"[{last}]format=yuv420p[vout]")
    parts = [";".join(v)]
    if has_audio and use_audio:
        a = "[0:a]aresample=48000"
        for m in c.get("mute", []):
            a += f",volume=0:enable='between(t,{m['t'][0]},{m['t'][1]})'"
        a += f",loudnorm=I={lufs}:TP=-2:LRA=11,aresample=48000[aout]"
        parts.append(a)
    return ";".join(parts), cw, ch


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--only", help="作る name（カンマ区切り）")
    a = ap.parse_args()
    ep = a.episode
    spec = episode_dir(ep) / "clips.yaml"
    if not spec.exists():
        sys.exit(f"{spec} がありません")
    clips = yaml.safe_load(spec.read_text(encoding="utf-8")) or []
    ledger = yaml.safe_load((episode_dir(ep) / "materials.yaml").read_text(encoding="utf-8"))
    usable = {i["file"] for i in ledger["items"] if i.get("file") and i["status"] in USABLE}
    cfg = load_config(ep)
    lufs = (cfg.get("audio") or {}).get("clip_lufs", -18)
    only = set(a.only.split(",")) if a.only else None
    src_dir = build_dir(ep) / "materials"
    out = ROOT / "remotion" / "public" / ep.split("-")[0] / "clips"
    chk = build_dir(ep) / "clips_check"
    out.mkdir(parents=True, exist_ok=True)
    chk.mkdir(parents=True, exist_ok=True)
    names = set()
    for c in clips:
        unknown = set(c) - set(CLIP_KEYS)
        if unknown:
            sys.exit(f"{c.get('name')}：clips.yaml に知らない項目 {sorted(unknown)}（書けるのは {', '.join(CLIP_KEYS)}）")
        for k in ("name", "file", "in", "out", "credit"):
            if k not in c:
                sys.exit(f"{c.get('name', '?')}：clips.yaml に {k} がありません（credit は撮った機関と日付。CLAUDE.md）")
        if c["name"] in names:
            sys.exit(f"clips.yaml の name が重複しています：{c['name']}")
        names.add(c["name"])
        if only and c["name"] not in only:
            continue
        if c["file"] not in usable:
            sys.exit(f"{c['name']}：{c['file']} は素材台帳で使用可になっていません")
        f = src_dir / c["file"]
        if not f.exists():
            sys.exit(f"{c['name']}：{f} がありません（fetch_materials.py で取る）")
        info = probe(f)
        vs = next(s for s in info["streams"] if s["codec_type"] == "video")
        has_audio = any(s["codec_type"] == "audio" for s in info["streams"])
        sar_s = vs.get("sample_aspect_ratio", "1:1")
        n, d = (int(x) for x in sar_s.split(":")) if ":" in sar_s and sar_s != "0:1" else (1, 1)
        sar = n / d if d else 1.0
        t0, t1 = float(c["in"]), float(c["out"])
        if t1 <= t0:
            sys.exit(f"{c['name']}：out が in より前です")
        use_audio = c.get("audio", True)
        fc, w, h = build_filter(c, int(vs["width"]), int(vs["height"]), sar, has_audio, use_audio, lufs)
        mp4 = out / f"{c['name']}.mp4"
        tmp = out / f"_{c['name']}.mp4"
        cmd = [ffmpeg_bin(), "-v", "error", "-y", "-ss", f"{t0}", "-to", f"{t1}", "-i", str(f), "-filter_complex", fc, "-map", "[vout]"]
        if has_audio and use_audio:
            cmd += ["-map", "[aout]", "-c:a", "aac", "-b:a", "192k", "-ac", "2"]
        cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-movflags", "+faststart", "-r", str(FPS), str(tmp)]
        run(cmd)
        tmp.replace(mp4)
        pi = probe(mp4)
        dur = float(pi["format"]["duration"])
        nframes = int(next(s for s in pi["streams"] if s["codec_type"] == "video").get("nb_frames") or int(dur * FPS))
        run([ffmpeg_bin(), "-v", "error", "-y", "-sseof", "-0.2", "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(out / f"{c['name']}_last.jpg")])
        meta = {"name": c["name"], "w": w, "h": h, "dur": round(dur, 3), "frames": nframes, "audio": bool(has_audio and use_audio),
                "title": c.get("title", ""), "credit": c["credit"], "file": c["file"], "in": t0, "out": t1,
                "blur": len(c.get("blur", [])), "mute": len(c.get("mute", []))}
        (out / f"{c['name']}.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
        for k, b in enumerate(c.get("blur", [])):
            bt = b.get("t") or [0, dur]
            mid = min(dur - 0.05, (bt[0] + bt[1]) / 2)
            run([ffmpeg_bin(), "-v", "error", "-y", "-ss", f"{mid:.3f}", "-i", str(mp4), "-frames:v", "1", "-q:v", "2", str(chk / f"{c['name']}_blur{k + 1}.jpg")])
        print(f"{c['name']:16s} {w}x{h} {dur:5.1f}秒 音{'あり' if meta['audio'] else 'なし'} ぼかし{meta['blur']} 音消し{meta['mute']}")
    # 回の定義（remotion/src/episodes/ep<番号>.tsx）が読み込む一覧。Git に入れる（ep004-assets.json と同じ）
    index = {}
    for c in clips:
        f = out / f"{c['name']}.json"
        if f.exists():
            m = json.loads(f.read_text(encoding="utf-8"))
            index[c["name"]] = {k: m[k] for k in ("name", "w", "h", "dur", "frames", "audio", "title", "credit")}
    idx = ROOT / "remotion" / "src" / "episodes" / f"ep{ep.split('-')[0]}-clips.json"
    idx.write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"→ {out.relative_to(ROOT)}、一覧 {idx.relative_to(ROOT)}（確認用の静止画は {chk.relative_to(ROOT)}）")


if __name__ == "__main__":
    main()
