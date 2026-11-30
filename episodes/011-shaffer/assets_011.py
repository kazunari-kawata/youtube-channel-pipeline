"""011：切り出し（cut_materials.py）のあとに、画面用の一覧（ep011-assets.json）を書く

  python episodes/011-shaffer/assets_011.py

- ep011-assets.json：remotion/public/011/ の画像の大きさ（回の定義が縦横比と「素材待ち」の判断に使う。書き出しの途中で読みに行かない）
  FBI の警報とページ（manual_fbi）は未取得なので、取れて cuts.yaml に切り出しを足すまでは一覧に入らず、画面は「素材待ち」になる
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "remotion" / "public" / "011"
ASSETS = ROOT / "remotion" / "src" / "episodes" / "ep011-assets.json"


def main() -> None:
    sizes = {}
    for f in sorted(PUB.glob("*.jpg")):
        with Image.open(f) as im:
            sizes[f.stem] = [im.width, im.height]
    ASSETS.write_text(json.dumps(sizes, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"→ {ASSETS.relative_to(ROOT)}（{len(sizes)}枚）")


if __name__ == "__main__":
    main()
