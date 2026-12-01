"""014 ダンバー：連邦刑務所局の受刑者検索の記録（JSON）から、名前と出所の日だけを画面に出す画像にする

  python episodes/014-dunbar/prepare_materials.py

fetch_materials.py のあと、cut_materials.py の前（build_assets.py が呼ぶ）。
- 入力：build/materials/bop/pace_inmate_locator.json（台帳の bop_pace。www.bop.gov の受刑者検索の JSON）
- 出力：build/materials/bop/pace_release.png（台帳の bop_pace_text）

定期実行はブラウザを開かないので、検索の画面の見た目（スクリーンショット）ではなく、JSON の値をそのまま組む。
組むのは名前（nameFirst・nameMiddle・nameLast・suffix）と出所の日（actRelDate）だけ。受刑者番号・年齢・人種・施設は組まない。
見出しの「Release Date」は項目の意味を英語で添えたもの（値は JSON のまま。日付を言い換えない）。
字体は Arimo（Arial と同じ幅の字体。google/fonts、SIL OFL）を build/materials/fonts/ に取って使う（013 と同じ。どの PC でも同じ画像になる）。
"""
import json
import sys
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
EP = ROOT / "episodes" / "014-dunbar"
MAT = EP / "build" / "materials"
SRC = MAT / "bop" / "pace_inmate_locator.json"
OUT = MAT / "bop" / "pace_release.png"
FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/arimo/Arimo%5Bwght%5D.ttf"
FONT = MAT / "fonts" / "Arimo.ttf"
UA = "youtube-channel-pipeline/0.1 (+materials)"

WIDTH, HEIGHT = 1600, 560
MARGIN = 110


def font(weight: int, size: int) -> ImageFont.FreeTypeFont:
    if not FONT.exists():
        FONT.parent.mkdir(parents=True, exist_ok=True)
        req = urllib.request.Request(FONT_URL, headers={"User-Agent": UA})
        FONT.write_bytes(urllib.request.urlopen(req, timeout=120).read())
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_axes([weight])
    return f


def record() -> tuple[str, str]:
    d = json.loads(SRC.read_text(encoding="utf-8"))
    rows = [r for r in d.get("InmateLocator", []) if r.get("nameLast") == "PACE" and r.get("suffix") == "III"]
    if len(rows) != 1:
        sys.exit(f"{SRC.name} に ALLEN PACE III の行が1つだけありません（{len(rows)}行）")
    r = rows[0]
    name = " ".join(x for x in (r["nameFirst"], r.get("nameMiddle", ""), r["nameLast"], r.get("suffix", "")) if x)
    if not r.get("actRelDate"):
        sys.exit("出所の日（actRelDate）が空です")
    return name, r["actRelDate"]


def main() -> None:
    if not SRC.exists():
        sys.exit(f"{SRC} がありません（先に fetch_materials.py 014-dunbar）")
    if OUT.exists() and OUT.stat().st_mtime >= max(SRC.stat().st_mtime, Path(__file__).stat().st_mtime):
        print(f"{OUT.relative_to(MAT)} は作成済み")
        return
    name, rel = record()
    im = Image.new("RGB", (WIDTH, HEIGHT), (255, 255, 255))
    d = ImageDraw.Draw(im)
    small, big, mid = font(400, 40), font(700, 96), font(400, 64)
    y = MARGIN
    d.text((MARGIN, y), "Federal Bureau of Prisons — Inmate Locator", font=small, fill=(90, 90, 90))
    y += 80
    d.line((MARGIN, y, WIDTH - MARGIN, y), fill=(200, 200, 200), width=2)
    y += 60
    d.text((MARGIN, y), name, font=big, fill=(28, 28, 28))
    y += 150
    d.text((MARGIN, y), "Release Date:", font=mid, fill=(90, 90, 90))
    d.text((MARGIN + round(mid.getlength("Release Date:  ")), y), rel, font=mid, fill=(28, 28, 28))
    im.save(OUT, optimize=True)
    print(f"{OUT.relative_to(MAT)} {im.size[0]}x{im.size[1]}：{name} / {rel}")


if __name__ == "__main__":
    main()
