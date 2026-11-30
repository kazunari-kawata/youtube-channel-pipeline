"""009 ガードナー美術館：大きな TIFF を取り、切り出しやすい大きさの画像にする（fetch_materials.py のあと、cut_materials.py の前）

  python episodes/009-gardner/prepare_materials.py

台帳（materials.yaml）で `tif:` のある項目が対象。原本の TIFF を build/materials/<file のフォルダ>/src/ に取り、`file` の画像を作る。
- 議会図書館の HABS の実測図（habs/sheetNN.png）：原本は 14,400×9,600 の白黒2値。灰色にしてから 1/3 に縮める（約4,800×3,200）。
  2値のまま縮めると線がとぎれるので、灰色にしてから LANCZOS で縮める（線のふちが灰色になり、画面で読みやすい）
- 議会図書館の1904年の写真（loc/det_*.jpg）：原本は約5,150×4,060 の灰色。大きさはそのまま JPEG（品質92）にする
すでに作ってあるものは作り直さない（原本の TIFF より新しければ飛ばす）。
"""
import sys
import time
import urllib.request
from pathlib import Path

import yaml
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
EP = ROOT / "episodes" / "009-gardner"
MAT = EP / "build" / "materials"
UA = "youtube-channel-pipeline/0.1 (+materials)"
Image.MAX_IMAGE_PIXELS = None  # HABS の原本は 1億3,800万画素（議会図書館の図面。上限を外す）

HABS_SCALE = 3


def fetch(url: str, dest: Path) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    tmp.write_bytes(urllib.request.urlopen(req, timeout=600).read())
    tmp.replace(dest)
    time.sleep(1)


def main() -> None:
    ledger = yaml.safe_load((EP / "materials.yaml").read_text(encoding="utf-8"))
    made = failed = 0
    for m in ledger["items"]:
        if not m.get("tif"):
            continue
        dst = MAT / m["file"]
        # 原本の置き場所：habs/src/sheetNN.tif、loc/src/det_<番号>u.tif（議会図書館の u＝非圧縮の版）
        src = dst.parent / "src" / (dst.stem + ("u" if dst.parent.name == "loc" else "") + ".tif")
        if not src.exists():
            try:
                fetch(m["tif"], src)
                print(f"取得 {src.relative_to(MAT)}")
            except Exception as e:  # noqa: BLE001
                print(f"{m['id']}: 原本の取得に失敗 {e}")
                failed += 1
                continue
        if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            continue
        im = Image.open(src).convert("L")
        if dst.parent.name == "habs":
            im = im.resize((im.width // HABS_SCALE, im.height // HABS_SCALE), Image.LANCZOS)
            im.save(dst, optimize=True)
        else:
            im.save(dst, quality=92)
        print(f"{m['id']:28s} {dst.relative_to(MAT)} {im.size[0]}x{im.size[1]}")
        made += 1
    print(f"作ったもの {made} 件" + (f"、取れなかったもの {failed} 件" if failed else ""))
    if failed:
        sys.exit(1)


if __name__ == "__main__":
    main()
