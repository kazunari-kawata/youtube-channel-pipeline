"""004 テッド・バンディ：実際の映像（1979年の裁判の中継）を切り出す（footage_004.yaml → remotion/public/004/footage/）

  python episodes/004-bundy/prepare_footage_004.py            # まだない切り出しを作り、ep004-footage.json を作り直す
  python episodes/004-bundy/prepare_footage_004.py --force    # 全部作り直す

元の映像は episodes/004-bundy/build/footage_src/（Git に入らない。取得元は footage_004.yaml の sources の url）。
元の映像がない切り出しは作らず、動画では「素材待ち」の仮の絵になる。権利は素材台帳の trial_tv_footage（F-076）。
切り出しは 720p・30fps・H.264（veryfast、crf 18）・AAC 48kHz ステレオにそろえる（Remotion の OffthreadVideo で読む）。
"""
import argparse
import json
import subprocess
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[2]
EP = ROOT / "episodes" / "004-bundy"
SRC = EP / "build" / "footage_src"
OUT = ROOT / "remotion" / "public" / "004" / "footage"
LIST = ROOT / "remotion" / "src" / "episodes" / "ep004-footage.json"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    cfg = yaml.safe_load((EP / "footage_004.yaml").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    made, kept, missing = 0, 0, []
    for name, c in cfg["clips"].items():
        dst = OUT / f"{name}.mp4"
        src = SRC / cfg["sources"][c["source"]]["file"]
        if dst.exists() and not a.force:
            kept += 1
            continue
        if not src.exists():
            missing.append(f"{name}（元の映像 {src.name} がない）")
            continue
        subprocess.run([
            "ffmpeg", "-v", "error", "-y", "-ss", str(c["start"]), "-to", str(c["end"]), "-i", str(src),
            "-vf", "scale=-2:720,fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
            "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", str(dst),
        ], check=True)
        made += 1
    have = sorted(p.stem for p in OUT.glob("*.mp4") if p.stem in cfg["clips"])
    # 切り出しの長さ（秒）。映像より画面が長いときに最後のコマで止めるのに使う（ep004-bundy.tsx）
    dur = {n: round(float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(OUT / f"{n}.mp4")],
                                        capture_output=True, text=True, check=True).stdout.strip()), 3) for n in have}
    LIST.write_text(json.dumps(dur, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"実際の映像：作った {made}本、そのまま {kept}本、作れない {len(missing)}本 → {LIST.relative_to(ROOT)}（{len(have)}本）")
    for m in missing:
        print(f"  作れない：{m}")


if __name__ == "__main__":
    main()
