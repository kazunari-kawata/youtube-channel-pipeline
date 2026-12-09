"""区間に分けて書き出し、最後につなぐ（止まっても続きから再開できる）

  python pipeline/render_chunks.py 002-dahmer                 # 1回の実行で最大9分ぶん書き出す。残りがあれば終了コード3
  python pipeline/render_chunks.py 002-dahmer --budget 60     # 60分まで
  python pipeline/render_chunks.py 002-dahmer --scale 1.5     # 本番の解像度（1920x1080）

  python pipeline/render_chunks.py 013-loomis --final        # Windows の本番（render_windows.ps1 が呼ぶ）：1920x1080・crf 18・jpeg 92・並列3、
                                                              # 音を別に書き出してつなぎ、build/video_render.mp4 にする（F-128）

区間は build/chunks/ に置く。台本・動画の定義・素材が変わったら（指紋が変わったら）区間を作り直す。
全区間がそろったら build/video.mp4（仮の尺なら build/video_draft.mp4）につなぐ。
クラウド（CPU）では遅いので、夜間の仮編集などに使う。本番は Windows の GPU で render.py を使ってもよい。
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import ROOT, build_dir, ffmpeg_bin, load_config  # noqa: E402

REMOTION = ROOT / "remotion"


def fingerprint(ep: str, scale: float) -> str:
    h = hashlib.sha1(f"{ep} {scale}".encode())
    for f in sorted((REMOTION / "src").rglob("*")):
        if f.is_file():
            h.update(str(f.relative_to(REMOTION)).encode())
            h.update(f.read_bytes())
    pub = REMOTION / "public" / ep.split("-")[0]
    for f in sorted(pub.glob("*")) if pub.exists() else []:
        h.update(f"{f.name}:{f.stat().st_size}".encode())
    return h.hexdigest()[:16]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--budget", type=float, default=9.0, help="この実行で使う時間の上限（分）")
    ap.add_argument("--chunk", type=float, default=20.0, help="区間の長さ（秒）")
    ap.add_argument("--scale", type=float, default=1.0)
    ap.add_argument("--final", action="store_true", help="本番の画質で書き出し、音もつないで build/video_render.mp4 にする")
    ap.add_argument("--concurrency", type=int, default=3)
    a = ap.parse_args()
    if a.final:
        a.scale, a.chunk, a.budget = 1.5, 60.0, max(a.budget, 600.0)
    cfg = load_config(a.episode)
    cur = json.loads((REMOTION / "src" / "data" / "current.json").read_text(encoding="utf-8"))
    if cur["episode"] != a.episode:
        sys.exit(f"いま準備されているのは {cur['episode']} です。先に stage.py {a.episode}（仮編集なら --draft）を実行してください。")
    tl = json.loads((REMOTION / "src" / "data" / "timeline.json").read_text(encoding="utf-8"))

    chunks = build_dir(a.episode) / ("chunks_final" if a.final else "chunks")
    fp = fingerprint(a.episode, a.scale)
    fpf = chunks / "fingerprint.txt"
    if chunks.exists() and (not fpf.exists() or fpf.read_text().strip() != fp):
        print("台本・動画の定義・素材が前回の書き出しと違うので、区間を作り直します")
        shutil.rmtree(chunks)
    chunks.mkdir(parents=True, exist_ok=True)
    fpf.write_text(fp)

    gl = os.environ.get("RENDER_GL") or (cfg["render"]["gl_linux"] if sys.platform.startswith("linux") else cfg["render"]["gl_windows"] if os.name == "nt" else cfg["render"]["gl_mac"])
    env = {**os.environ, "REMOTION_GL": gl}
    if a.final:
        env.update({"CRF": str(cfg["render"]["crf"]), "JPEG_QUALITY": str(cfg["render"]["jpeg_quality"]), "CONCURRENCY": str(a.concurrency)})
    node = shutil.which("node") or "node"
    r = subprocess.run([node, "render_chunks.mjs", str(chunks), str(a.chunk), str(a.budget), str(a.scale)], cwd=REMOTION, env=env)
    if r.returncode == 3:
        plan = json.loads((chunks / "plan.json").read_text())
        have = len(list(chunks.glob("c*.mp4"))) - len(list(chunks.glob("c*.part.mp4")))
        print(f"まだ残りがあります（{have}/{plan['n']}区間）。同じコマンドをもう一度実行すると続きから書き出します。")
        sys.exit(3)
    if r.returncode != 0:
        sys.exit("書き出しで止まりました。上の表示を見てください。")

    parts = sorted(p for p in chunks.glob("c*.mp4") if not p.name.endswith(".part.mp4"))
    lst = chunks / "list.txt"
    lst.write_text("".join(f"file '{p.name}'\n" for p in parts))
    if not a.final:
        out = build_dir(a.episode) / ("video_draft.mp4" if tl.get("estimated") else "video.mp4")
        subprocess.run([ffmpeg_bin(), "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(out)], check=True)
        print(f"完成：{out}（{len(parts)}区間をつないだ）")
        return
    # 本番：絵（区間は音なし）をつなぎ、音（声・BGM・効果音）を Remotion で別に書き出して重ねる
    silent = chunks / "video_silent.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", str(silent)], check=True)
    wav = chunks / "audio.wav"
    npx = shutil.which("npx") or "npx"
    subprocess.run([npx, "remotion", "render", "src/index.ts", "Main", str(wav), "--codec=wav"], cwd=REMOTION, check=True)
    out = build_dir(a.episode) / "video_render.mp4"
    subprocess.run([ffmpeg_bin(), "-v", "error", "-y", "-i", str(silent), "-i", str(wav), "-map", "0:v:0", "-map", "1:a:0",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "320k", "-shortest", str(out)], check=True)
    print(f"完成：{out}（{len(parts)}区間をつなぎ、音を重ねた）")


if __name__ == "__main__":
    main()
