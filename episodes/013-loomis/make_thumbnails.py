"""013：サムネイル5案（A/B テスト用。2026-12-09 ユーザー指示「サムネイルの案を5つ。ABテスト用」）

  python episodes/013-loomis/make_thumbnails.py <背景の静止画のフォルダ>
    背景は 3D の静止画（node remotion/scene_stills.mjs <フォルダ> vault_97:d,vault_97:g,stone_house:a,cancun_97:a,cancun_97:b 60）
    → build/thumbs/thumb_A〜E.png（1280x720）と、5枚を並べた thumbs_all.png

決まり（F-100）：題は固定してサムネイルだけを比べる。題と同じ言葉（時給8ドル・1,700万ドル・5か月）を書かない。
文字は本編で答えが出ることだけ。人物は顔のないシルエット（3D）だけ。右下（1080〜1280, 640〜720）は再生時間の表示に隠れるので何も置かない。
説明は thumbnail.md
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
FONT = str(ROOT / "remotion/public/fonts/NotoSansJP.ttf")
OUT = Path(__file__).resolve().parent / "build/thumbs"
W, H = 1280, 720
WHITE, YELLOW, RED = (255, 255, 255), (255, 214, 0), (235, 40, 40)


def font(size, weight="Black"):
    f = ImageFont.truetype(FONT, size)
    f.set_variation_by_name(weight)
    return f


def bg(path, side, crop=None, bright=1.0):
    im = Image.open(path).convert("RGB")
    if crop:
        im = im.crop(crop)
    im = im.resize((W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.15)
    im = ImageEnhance.Color(im).enhance(1.1)
    im = ImageEnhance.Brightness(im).enhance(bright)
    # 文字の側を暗くする（横のグラデーション）
    shade = Image.new("L", (W, 1))
    for x in range(W):
        t = x / W if side == "right" else 1 - x / W
        shade.putpixel((x, 0), int(235 * max(0.0, min(1.0, (t - 0.35) / 0.45))))
    shade = shade.resize((W, H))
    dark = Image.new("RGB", (W, H), (0, 0, 0))
    return Image.composite(dark, im, shade)


def text(img, xy, s, size, color, stroke=10, anchor="la"):
    d = ImageDraw.Draw(img)
    f = font(size)
    # 影
    sh = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).text((xy[0] + 6, xy[1] + 8), s, font=f, fill=(0, 0, 0, 200), stroke_width=stroke, stroke_fill=(0, 0, 0, 200), anchor=anchor)
    img.paste(Image.alpha_composite(img.convert("RGBA"), sh.filter(ImageFilter.GaussianBlur(6))).convert("RGB"))
    d = ImageDraw.Draw(img)
    d.text(xy, s, font=f, fill=color, stroke_width=stroke, stroke_fill=(0, 0, 0), anchor=anchor)
    return d.textbbox(xy, s, font=f, stroke_width=stroke, anchor=anchor)


def tag(img, xy, s, size=40, fill=RED):
    d = ImageDraw.Draw(img)
    f = font(size, "Bold")
    l, t, r, b = d.textbbox(xy, s, font=f)
    d.rectangle((l - 16, t - 10, r + 16, b + 12), fill=fill)
    d.text(xy, s, font=f, fill=WHITE)


def main():
    src = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    made = []

    # A：札束の台車（金庫の中）。「1トン超」：重さの驚き → どうやってひと晩で、なぜ見つからない（s006・s023・s024）
    im = bg(src / "vault_97_d.png", "right")
    tag(im, (640, 80), "ひと晩で")
    text(im, (630, 160), "札束", 130, WHITE)
    text(im, (620, 320), "1トン超", 160, YELLOW, stroke=12)
    made.append(("A", im))

    # B：紙袋（メキシコのホテルの机）。「届いたのは8,000ドル」：運んだ額との落差（s056）
    im = bg(src / "cancun_97_b.png", "left", bright=0.95)
    text(im, (50, 120), "本人の手元に", 76, WHITE)
    text(im, (50, 215), "届いたのは", 76, WHITE)
    text(im, (40, 330), "8,000ドル", 175, YELLOW, stroke=12)
    made.append(("B", im))

    # C：丘の上の石造りの家。「仲間は丘の上の家へ」：お金の使い方（s044〜s048）。答えの核心
    im = bg(src / "stone_house_a.png", "left")
    tag(im, (60, 80), "トレーラーハウスから")
    text(im, (50, 170), "仲間は", 120, WHITE)
    text(im, (40, 320), "丘の上の家へ", 150, YELLOW, stroke=12)
    made.append(("C", im))

    # D：金庫の天井の防犯カメラ。「カメラは見ていた」：映っていたのに、なぜ（s002・s027）
    im = bg(src / "vault_97_g.png", "left")
    text(im, (50, 150), "カメラは", 140, WHITE)
    text(im, (40, 320), "見ていた", 190, YELLOW, stroke=12)
    made.append(("D", im))

    # E：カンクンの浜に立つ後ろ姿。「仲間は命を狙っていた」：FBI の記録（s058・s067）
    im = bg(src / "cancun_97_a.png", "left", crop=(160, 60, 1120, 600), bright=0.9)
    tag(im, (60, 80), "FBIの記録")
    text(im, (50, 170), "仲間は", 120, WHITE)
    text(im, (40, 320), "命を狙っていた", 130, RED, stroke=12)
    made.append(("E", im))

    for k, im in made:
        im.save(OUT / f"thumb_{k}.png")
    sheet = Image.new("RGB", (W * 3 // 2 + 30, H * 3 // 2 + 30), (30, 30, 30))
    for i, (k, im) in enumerate(made):
        t = im.resize((W // 2, H // 2))
        ImageDraw.Draw(t).text((12, 8), k, font=font(40), fill=WHITE, stroke_width=4, stroke_fill=(0, 0, 0))
        sheet.paste(t, ((i % 3) * (W // 2 + 10) + 5, (i // 3) * (H // 2 + 10) + 5))
    sheet.save(OUT / "thumbs_all.png")
    print("→", OUT)


if __name__ == "__main__":
    main()
