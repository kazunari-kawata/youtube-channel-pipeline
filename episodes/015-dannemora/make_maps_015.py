"""015 ダネモラ：地図を実データから作る（014 の make_maps_014.py と同じ作り）

  python episodes/015-dannemora/make_maps_015.py            → remotion/public/015/map_<view>.json
  python episodes/015-dannemora/make_maps_015.py --preview  → 上に加えて build/maps_preview/<view>.png（確かめ用）

範囲と地名は episodes/015-dannemora/maps.yaml。出力の形は 006 の地図と同じ（remotion/src/episodes/ep006-map.tsx の Map006 で描く）。
  land: ny_border      ニューヨーク州の北の端とカナダとの国境。米国の州（ニューヨーク州・バーモント州）は地図用の境界（cb_2023_us_state_500k）、
                       湖（シャンプレーン湖など）は Natural Earth 10m の湖を抜く。カナダは、範囲の中で米国の州と湖でない所（国境に隙間を作らないため。
                       Natural Earth の国の形は縮尺が粗く、寄せた地図で米国の境界とずれる）。州境・国境はパスの縁の線で見える
  kind: area           範囲の面（F-055）。この回では使わない
データは米国勢調査局（連邦政府、著作権なし）と Natural Earth（パブリックドメイン）。data/raw/tiger/、data/raw/ne/ に置く（Git に入らない。無ければ下の URL から取る）。
地図は北を上に固定し、動かさない（拡大・移動はチラつく。CLAUDE.md）。
"""
import argparse
import warnings
import json
import math
import sys
import urllib.request
import zipfile
from pathlib import Path

import shapefile
import yaml
from shapely.geometry import Point, box, shape
from shapely.geometry.polygon import orient
from shapely.ops import transform, unary_union

warnings.filterwarnings("ignore", category=DeprecationWarning)

ROOT = Path(__file__).resolve().parents[2]
EP = Path(__file__).resolve().parent
TIGER = ROOT / "data" / "raw" / "tiger"
NE = ROOT / "data" / "raw" / "ne"
OUT = ROOT / "remotion" / "public" / "015"
W, H = 1280, 720
BASE = "https://www2.census.gov/geo/tiger/"
FILES = {
    "cb_2023_us_state_500k.zip": BASE + "GENZ2023/shp/cb_2023_us_state_500k.zip",
}
NE_FILES = {
    "ne_10m_admin_0_countries.zip": "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip",
    "ne_10m_lakes.zip": "https://naciscdn.org/naturalearth/10m/physical/ne_10m_lakes.zip",
}
SOURCE = {
    "ny_border": "地図：米国勢調査局（地図用の境界 2023）、Natural Earth",
}
US_STATES = ["36", "50"]  # ニューヨーク州・バーモント州


def fetch(name: str) -> Path:
    d, url = (NE, NE_FILES[name]) if name in NE_FILES else (TIGER, FILES[name])
    p = d / name
    if not p.exists():
        d.mkdir(parents=True, exist_ok=True)
        print(f"取得：{name}")
        urllib.request.urlretrieve(url, p)
    return p


def read_zip(name: str, keep=lambda rec: True):
    with zipfile.ZipFile(fetch(name)) as z:
        base = next(n[:-4] for n in z.namelist() if n.endswith(".shp"))
        r = shapefile.Reader(shp=z.open(base + ".shp"), shx=z.open(base + ".shx"), dbf=z.open(base + ".dbf"), encoding="utf-8", encodingErrors="replace")
        return [(sr.record.as_dict(), shape(sr.shape.__geo_interface__).buffer(0)) for sr in r.iterShapeRecords() if keep(sr.record.as_dict())]


def projector(view):
    lon0, lon1 = view["lon"]
    lat0, lat1 = view["lat"]
    c = math.cos(math.radians((lat0 + lat1) / 2))
    kx = W / ((lon1 - lon0) * c)
    ky = H / (lat1 - lat0)
    k = min(kx, ky) if view.get("fit") == "contain" else max(kx, ky)
    cx, cy = (lon0 + lon1) / 2, (lat0 + lat1) / 2
    f = lambda lon, lat: (W / 2 + (lon - cx) * c * k, H / 2 - (lat - cy) * k)
    inv = lambda x, y: (cx + (x - W / 2) / (c * k), cy - (y - H / 2) / k)
    return f, inv


def to_paths(geom, f, tol=0.6):
    """面を SVG のパスに。外周と穴の向きを逆にして、塗りの既定（nonzero）で穴が抜けるようにする"""
    geom = transform(lambda x, y, z=None: f(x, y), geom)
    geom = geom.simplify(tol, preserve_topology=True)
    polys = [geom] if geom.geom_type == "Polygon" else list(getattr(geom, "geoms", []))
    out = []
    for p in polys:
        if p.geom_type != "Polygon" or p.area < 2:
            continue
        p = orient(p, 1.0)
        d = ""
        for ring in [p.exterior, *p.interiors]:
            d += "M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in list(ring.coords)[:-1]) + "Z"
        out.append(d)
    return out


def land_paths(view, vis, f):
    kind = view["land"]
    if kind != "ny_border":
        sys.exit(f"知らない land：{kind}")
    lakes = unary_union([g for _, g in read_zip("ne_10m_lakes.zip") if g.intersects(vis)])
    states = [g for r, g in read_zip("cb_2023_us_state_500k.zip", keep=lambda r: r["STATEFP"] in US_STATES) if g.intersects(vis)]
    us = unary_union(states)
    out = ["".join(to_paths(g.difference(lakes).intersection(vis), f)) for g in states]
    out.append("".join(to_paths(vis.difference(us).difference(lakes), f)))  # カナダ
    return [d for d in out if d]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", action="store_true")
    a = ap.parse_args()
    spec = yaml.safe_load((EP / "maps.yaml").read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    places = spec["places"]
    for name, view in spec["views"].items():
        f, inv = projector(view)
        x0, y1 = inv(-80, H + 80)
        x1, y0 = inv(W + 80, -80)
        vis = box(x0, y1, x1, y0)
        pts, areas = {}, []
        for k in view.get("points", []):
            p = places[k]
            if p.get("kind") == "area":
                sys.exit(f"{k}：この回の地図に範囲の面はない（make_maps_014.py の area_geom を写して使う）")
                g = None
                gs = transform(lambda x, y, z=None: f(x, y), g)
                bb = list(gs.bounds)
                c = gs.centroid
                # 名前の置き場所。Map006 は名前を bbox の右（left = bbox[2] + 14、縦は bbox の真ん中）に置くので、bbox を名前の置き場所に合わせて書く
                #   inside：面の真ん中（郡のように大きな面）、above：面の上の真ん中（丸い範囲。中の点の名前と重ねない）。省くと面の右
                tw = len(p["label"]) * 28
                at = p.get("label_at", "right")
                if at == "inside":
                    bb = [bb[0], c.y, c.x - tw / 2 - 14, c.y]
                elif at == "above":
                    bb = [bb[0], bb[1] - 26, c.x - tw / 2 - 14, bb[1] - 26]
                pts[k] = {"x": round(c.x, 1), "y": round(c.y, 1), "label": p["label"], "kind": "area"}
                areas.append({"key": k, "d": "".join(to_paths(g, f)), "label": p["label"], "bbox": [round(v, 1) for v in bb]})
            else:
                x, y = f(p["lon"], p["lat"])
                pts[k] = {"x": round(x, 1), "y": round(y, 1), "label": p["label"], "kind": p.get("kind", "point")}
        data = {
            "land": land_paths(view, vis, f),
            "lakes": [], "countries": [], "states": [],
            "points": pts,
            "labels": [{"x": round(f(l["lon"], l["lat"])[0], 1), "y": round(f(l["lon"], l["lat"])[1], 1), "text": l["text"], "kind": l.get("kind", "area")}
                       for l in view.get("labels", [])],
            "areas": areas,
            "note": view.get("note", ""),
            "route_note": "",
            "source": SOURCE[view["land"]],
        }
        (OUT / f"map_{name}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        print(f"map_{name}: 陸の面 {len(data['land'])}、点 {len(pts)}、範囲 {len(areas)}（{(OUT / f'map_{name}.json').stat().st_size // 1024}KB）")
        for k, p in pts.items():
            if not (40 < p["x"] < W - 40 and 70 < p["y"] < H - 50):
                print(f"  注意：{k} が画面の端に近い（{p['x']}, {p['y']}）")
        if a.preview:
            preview(name, data)


def preview(name, data):
    """確かめ用の絵（陸・範囲・点だけ。文字は Remotion で描く）"""
    import re
    from PIL import Image, ImageDraw
    im = Image.new("RGB", (W, H), (19, 32, 58))
    d = ImageDraw.Draw(im)

    def rings(path):
        for sub in re.findall(r"M([^Z]+)Z", path):
            yield [tuple(map(float, p.split(","))) for p in sub.split("L")]

    for p in data["land"]:
        for r in rings(p):
            if len(r) >= 2:
                d.polygon(r, fill=(42, 42, 44), outline=(90, 88, 84))
    for a in data["areas"]:
        for r in rings(a["d"]):
            d.polygon(r, outline=(224, 80, 74))
    for k, p in data["points"].items():
        d.ellipse((p["x"] - 6, p["y"] - 6, p["x"] + 6, p["y"] + 6), fill=(230, 163, 90))
    for l in data["labels"]:
        d.rectangle((l["x"] - 3, l["y"] - 3, l["x"] + 3, l["y"] + 3), outline=(150, 185, 230))
    out = EP / "build" / "maps_preview"
    out.mkdir(parents=True, exist_ok=True)
    im.save(out / f"{name}.png")


if __name__ == "__main__":
    main()
