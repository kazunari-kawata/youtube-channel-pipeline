"""013：切り出し（cut_materials.py）のあとに、画面用の一覧（ep013-assets.json）を書く

  python episodes/013-loomis/assets_013.py

- ep013-assets.json：remotion/public/013/ の画像の大きさ（回の定義が縦横比と「素材待ち」の判断に使う。書き出しの途中で読みに行かない）
  地図（map_*.json）は make_maps_013.py が同じフォルダに書く（一覧には入れない）
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "remotion" / "public" / "013"
ASSETS = ROOT / "remotion" / "src" / "episodes" / "ep013-assets.json"


def main() -> None:
    sizes = {}
    for f in sorted(PUB.glob("*.jpg")):
        with Image.open(f) as im:
            sizes[f.stem] = [im.width, im.height]
    ASSETS.write_text(json.dumps(sizes, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"→ {ASSETS.relative_to(ROOT)}（{len(sizes)}枚）")


if __name__ == "__main__":
    main()
