"""素材台帳で使用可の素材から、画面に出す部分だけを切り出して remotion/public/<番号>/ に置く

  python pipeline/cut_materials.py 002-dahmer

切り出し方は episodes/<id>/cuts.yaml。PDFは pdftoppm（poppler）でページを画像にする。
  redact: [[x0, y0, x1, y1], ...]  ページ（回転後・切り出し前）の割合で黒く塗る（社会保障番号など、画面に出せない個人情報）
  python pipeline/cut_materials.py 002-dahmer --only booking_front,fbi1_memo   # 一部だけ作り直す

pdftoppm が無い PC（2026-12-03 の Windows）では、PDF の切り出しは、画像がもうあれば作り直さずに進む（クラウドで作った
remotion/public/<番号>/ を zip で写したもの）。無ければ止まる。cuts.yaml を変えたら、クラウドで作り直して写し直す（F-126）
"""
import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

import yaml
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).parent))
from common import ROOT, build_dir, episode_dir  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("--only", help="作る素材の name（カンマ区切り）")
    a = ap.parse_args()
    only = set(a.only.split(",")) if a.only else None
    src_dir = build_dir(a.episode) / "materials"
    out = ROOT / "remotion" / "public" / a.episode.split("-")[0]
    out.mkdir(parents=True, exist_ok=True)
    ledger = yaml.safe_load((episode_dir(a.episode) / "materials.yaml").read_text(encoding="utf-8"))
    usable = {i["file"] for i in ledger["items"] if i.get("file") and i["status"] in ("pd_federal", "pd_no_notice", "pd_other", "cc_by", "fair_use", "own")}
    pdftoppm = shutil.which("pdftoppm")
    kept = []
    for c in yaml.safe_load((episode_dir(a.episode) / "cuts.yaml").read_text(encoding="utf-8")):
        if only and c["name"] not in only:
            continue
        f = src_dir / c["file"]
        if c["file"] not in usable:
            sys.exit(f"{c['name']}：{c['file']} は素材台帳で使用可になっていません")
        if f.suffix.lower() == ".pdf" and not pdftoppm:
            if (out / f"{c['name']}.jpg").exists():
                kept.append(c["name"])
                continue
            sys.exit(f"{c['name']}：PDF をページの画像にする pdftoppm（poppler）がありません。"
                     f"クラウドで作った remotion/public/{out.name}/ を zip で写すか、poppler を入れてください（F-126）")
        if f.suffix.lower() == ".pdf":
            with tempfile.TemporaryDirectory() as td:
                subprocess.run(["pdftoppm", "-r", str(c.get("dpi", 150)), "-png", "-f", str(c["page"]), "-l", str(c["page"]),
                                str(f), f"{td}/p"], check=True)
                im = Image.open(next(Path(td).glob("p*.png"))).convert("RGB")
        else:
            im = Image.open(f).convert("RGB")
        if c.get("rotate"):
            im = im.rotate(c["rotate"], expand=True)
        for x0, y0, x1, y1 in c.get("redact", []):
            W, H = im.size
            ImageDraw.Draw(im).rectangle((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)), fill=(0, 0, 0))
        if c.get("crop"):
            W, H = im.size
            x0, y0, x1, y1 = c["crop"]
            im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
        im.save(out / f"{c['name']}.jpg", quality=90)
        if c.get("meta"):
            shutil.copy(src_dir / c["meta"], out / f"{c['name']}.json")
        print(f"{c['name']:16s} {im.size[0]}x{im.size[1]}")
    if kept:
        print(f"pdftoppm がないので、PDF の切り出し {len(kept)}枚は作り直さず、今ある画像を使いました（クラウドで作ったもの）。"
              f"cuts.yaml を変えたときは、クラウドで作った remotion/public/{out.name}/ を写し直してください：{', '.join(kept)}")


if __name__ == "__main__":
    main()
