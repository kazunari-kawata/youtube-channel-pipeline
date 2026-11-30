"""Studio で開いている回（current.json・bgm.wav）を変えずに、別の回を並べて見るための写しを作る（F-093）
  python pipeline/side_copy.py 009-gardner

remotion/side/<回>/ に、remotion/src の写しと、その回に要る public（フォント・人物・回の資料）を置き、
声のない回は draft_preview.py（見積もりの尺・BGM・効果音）、声のある回は stage.py --draft を、その写しに向けて回す。元の remotion/src/data と remotion/public には触らない。
node_modules は remotion/ のものをそのまま使う（写しは remotion/ の下にあるので、親をたどって見つかる）。

見るとき（Windows の PowerShell。automation/windows/side_studio.ps1 がまとめて行う）：
  cd remotion
  npx remotion studio side/009-gardner/src/index.ts --port 3001 --public-dir side/009-gardner/public --force-new
書き出すとき：
  npx remotion render side/009-gardner/src/index.ts Main ../episodes/009-gardner/build/draft.mp4 --public-dir side/009-gardner/public
"""
from __future__ import annotations

import argparse
import filecmp
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REMOTION = ROOT / "remotion"


def mirror(src: Path, dst: Path, skip=lambda p: False) -> int:
    """src の中身を dst に写す。同じファイルは触らない（開いている Studio が読み直さないように）。src にないものは消す"""
    n = 0
    dst.mkdir(parents=True, exist_ok=True)
    names = set()
    for f in sorted(src.iterdir()):
        if skip(f):
            continue
        names.add(f.name)
        t = dst / f.name
        if f.is_dir():
            n += mirror(f, t, skip)
        elif not t.exists() or f.stat().st_size != t.stat().st_size or not filecmp.cmp(f, t, shallow=False):
            tmp = t.with_name(t.name + ".part")
            shutil.copy2(f, tmp)
            os.replace(tmp, t)
            n += 1
    for t in dst.iterdir():
        if t.name not in names and not skip(t):
            shutil.rmtree(t) if t.is_dir() else t.unlink()
    return n


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    a = ap.parse_args()
    ep = a.episode
    num = ep.split("-")[0]
    out = REMOTION / "side" / ep
    data = out / "src" / "data"

    # 1) src（data の json は stage.py が書くので写さない）
    n = mirror(REMOTION / "src", out / "src", skip=lambda p: p.parent.name == "data" and p.suffix == ".json")
    data.mkdir(parents=True, exist_ok=True)
    # 2) public：共通の部品と、この回の資料だけ（声・BGM・効果音は stage.py が置く）
    for d in ("fonts", "figures", num):
        if (REMOTION / "public" / d).exists():
            n += mirror(REMOTION / "public" / d, out / "public" / d)
    print(f"写し：{out.relative_to(ROOT)}（変わったファイル {n}）")

    # 3) 写しに配る。声がなければ draft_preview.py（見積もりの尺・BGM・効果音）、声があれば stage.py --draft（声・BGM・効果音）。
    #    どちらも STAGE_REMOTION_DIR を見て写しに書く。香盤表を回すので、Git に入っている shotlist.md は元の中身に戻す
    md = ROOT / "episodes" / ep / "shotlist.md"
    keep = md.read_bytes() if md.exists() else None
    env = dict(os.environ, STAGE_REMOTION_DIR=str(out))
    voice = (ROOT / "episodes" / ep / "build" / "narration.wav").exists()
    script = ["stage.py", ep, "--draft"] if voice else ["draft_preview.py", ep]
    try:
        if voice:
            subprocess.run([sys.executable, str(ROOT / "pipeline" / "shotlist.py"), ep], check=True, cwd=ROOT, env=env)
        subprocess.run([sys.executable, str(ROOT / "pipeline" / script[0]), *script[1:]], check=True, cwd=ROOT, env=env)
    finally:
        if keep is not None and md.read_bytes() != keep:
            md.write_bytes(keep)
    print(f"準備完了。Studio：cd remotion; npx remotion studio side/{ep}/src/index.ts --port 3001 --public-dir side/{ep}/public --force-new")


if __name__ == "__main__":
    main()
