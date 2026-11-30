"""009：切り出し（cut_materials.py）のあとに、平面図に部屋の印を付け、画面用の一覧（ep009-assets.json）を書く

  python episodes/009-gardner/assets_009.py

- 平面図の部屋の印（ナレーションが部屋を言うところ。地図の範囲 F-055 と同じ描き方：薄い赤の面と赤い線）
    habs_floor2__hl.jpg          2階の全体。オランダの間（台本 s027）
    habs_floor2__front__hl.jpg   2階の正面側。短い画廊（s034）
    habs_floor1__front__hl.jpg   1階の正面側。青の間（s037）
  台本では、同じ src に focus: "hl" を書く（ep009-gardner.tsx が <src>__<focus> を探す。006 と同じ）。
  枠の位置は切り出しに対する割合（2026-11-29 に格子を重ねた画で決めた）。cuts.yaml の crop を変えたら、ここも直す
- ep009-assets.json：remotion/public/009/ の画像の大きさ（回の定義が縦横比に使う。書き出しの途中で読みに行かない）
"""
import json
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
PUB = ROOT / "remotion" / "public" / "009"
ASSETS = ROOT / "remotion" / "src" / "episodes" / "ep009-assets.json"

MARKS = {
    "habs_floor2": [0.533, 0.048, 0.942, 0.272],          # オランダの間
    "habs_floor2__front": [0.268, 0.058, 0.388, 0.942],   # 短い画廊
    "habs_floor1__front": [0.346, 0.215, 0.619, 0.825],   # 青の間
}


def mark(name: str, box: list[float]) -> None:
    im = Image.open(PUB / f"{name}.jpg").convert("RGB")
    w, h = im.size
    x0, y0, x1, y1 = box[0] * w, box[1] * h, box[2] * w, box[3] * h
    over = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(over)
    d.rectangle((x0, y0, x1, y1), fill=(224, 80, 74, 60))
    lw = max(4, round(min(w, h) / 120))  # 線は太めに（細い線は縮めるとちらつく）
    d.rectangle((x0, y0, x1, y1), outline=(224, 80, 74, 235), width=lw)
    out = Image.alpha_composite(im.convert("RGBA"), over).convert("RGB")
    out.save(PUB / f"{name}__hl.jpg", quality=92)
    print(f"{name}__hl.jpg {w}x{h}")


def main() -> None:
    for name, box in MARKS.items():
        mark(name, box)
    sizes = {}
    for f in sorted(PUB.glob("*.jpg")):
        with Image.open(f) as im:
            sizes[f.stem] = [im.width, im.height]
    ASSETS.write_text(json.dumps(sizes, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"→ {ASSETS.relative_to(ROOT)}（{len(sizes)}枚）")


if __name__ == "__main__":
    main()
