"""013 ルーミス・ファーゴ：FBI シャーロット支局のページ（2012年の写し）の段落を、画面に出す画像にする

  python episodes/013-loomis/prepare_materials.py

fetch_materials.py のあと、cut_materials.py の前（build_assets.py が呼ぶ）。
- 入力：build/materials/fbi/charlotte_history_2012.html（台帳の fbi_charlotte_history。北テキサス大学の Web アーカイブの写し）
- 出力：build/materials/fbi/charlotte_history_loomis.png（台帳の fbi_charlotte_history_text）

定期実行はブラウザを開かないので、ページの見た目（スクリーンショット）ではなく、HTML から本文の文字をそのまま取り出して組む。
組むのは、ページの小見出し「A Brief History」と、ルーミス・ファーゴの段落（"The division worked a major property crime case in 1997." から
"... were also recovered." まで）だけ。文字は HTML のまま（言い換え・省略・強調をしない）。
字体は Arimo（Arial と同じ幅の字体。google/fonts、SIL OFL）を build/materials/fonts/ に取って使う（どの PC でも同じ画像になる）。
行の折り返しは下の WIDTH・SIZE で決まる。変えたら cuts.yaml の fbi_* の切り出しの範囲も見直す。
"""
import html
import re
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
EP = ROOT / "episodes" / "013-loomis"
MAT = EP / "build" / "materials"
SRC = MAT / "fbi" / "charlotte_history_2012.html"
OUT = MAT / "fbi" / "charlotte_history_loomis.png"
FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/arimo/Arimo%5Bwght%5D.ttf"
FONT = MAT / "fonts" / "Arimo.ttf"
UA = "youtube-channel-pipeline/0.1 (+materials)"

WIDTH = 1800      # 画像の幅（px）
MARGIN = 90       # 左右と上下の余白
SIZE = 38         # 本文の字の大きさ
HEAD = 52         # 小見出しの字の大きさ
LEAD = 1.55       # 行の高さ（字の大きさに対する倍率）
START = "The division worked a major property crime"
END = "were also recovered."


def paragraph() -> str:
    s = SRC.read_text(encoding="utf-8", errors="replace")
    i = s.find(START)
    if i < 0:
        sys.exit(f"{SRC.name} に段落の書き出し（{START}）が見つかりません")
    j = s.find(END, i)
    if j < 0:
        sys.exit(f"{SRC.name} に段落の終わり（{END}）が見つかりません")
    t = html.unescape(re.sub(r"<[^>]+>", "", s[i:j + len(END)]))
    return re.sub(r"\s+", " ", t).strip()


def font(weight: int, size: int) -> ImageFont.FreeTypeFont:
    if not FONT.exists():
        FONT.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(FONT_URL, headers={"User-Agent": UA})
        FONT.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight])
    return f


def wrap(text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines, cur = [], ""
    for w in text.split(" "):
        nxt = f"{cur} {w}" if cur else w
        if f.getlength(nxt) <= width:
            cur = nxt
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def main() -> None:
    if not SRC.exists():
        sys.exit(f"{SRC} がありません（先に fetch_materials.py 013-loomis）")
    if OUT.exists() and OUT.stat().st_mtime >= max(SRC.stat().st_mtime, Path(__file__).stat().st_mtime):
        print(f"{OUT.relative_to(MAT)} は作成済み")
        return
    body, head = font(400, SIZE), font(700, HEAD)
    lines = wrap(paragraph(), body, WIDTH - 2 * MARGIN)
    step = round(SIZE * LEAD)
    h = MARGIN + round(HEAD * 1.4) + 30 + step * len(lines) + MARGIN
    im = Image.new("RGB", (WIDTH, h), (255, 255, 255))
    d = ImageDraw.Draw(im)
    y = MARGIN
    d.text((MARGIN, y), "A Brief History", font=head, fill=(28, 28, 28))
    y += round(HEAD * 1.4)
    d.line((MARGIN, y, WIDTH - MARGIN, y), fill=(200, 200, 200), width=2)
    y += 30
    for ln in lines:
        d.text((MARGIN, y), ln, font=body, fill=(34, 34, 34))
        y += step
    im.save(OUT, optimize=True)
    print(f"{OUT.relative_to(MAT)} {im.size[0]}x{im.size[1]}（{len(lines)}行）")
    for k, ln in enumerate(lines):
        top = MARGIN + round(HEAD * 1.4) + 30 + step * k
        print(f"  {k + 1:2d} 上端 {top / h:.3f}  {ln}")


if __name__ == "__main__":
    main()
