"""013 ルーミス・ファーゴ：地図を実データから作る（011 の make_maps_011.py と同じ作り）

  python episodes/013-loomis/make_maps_013.py            → remotion/public/013/map_<view>.json
  python episodes/013-loomis/make_maps_013.py --preview  → 上に加えて build/maps_preview/<view>.png（確かめ用）

範囲と地名は episodes/013-loomis/maps.yaml。出力の形は 006 の地図と同じ（remotion/src/episodes/ep006-map.tsx の Map006 で描く）。
  land: states_mexico  アメリカ南東部とメキシコ。米国の州は地図用の境界（cb_2023_us_state_500k。海岸線で切ってある）を1州ずつ、
                       米国の外（メキシコ、キューバ、バハマなど）は Natural Earth 10m の国の形を1国ずつパスにする（州境・国境が線で見える）
  land: counties       郡の縮尺。郡の形（cb_2023_us_county_500k）を1郡ずつ、水域（TIGER/Line 2024 の areawater：川・湖）を引く
  land: natural_earth  メキシコの海辺の縮尺。Natural Earth 10m の陸（島を含む）
  kind: area           範囲の面（F-055）。boundary: county は郡の境界、circle は中心と半径（km）の丸い範囲（場所が資料で決まらないとき）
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
OUT = ROOT / "remotion" / "public" / "013"
W, H = 1280, 720
WATER_COUNTIES = ["37071", "37119", "45091", "37109"]  # ガストン、メクレンバーグ（シャーロット）、ヨーク（サウスカロライナ州。ワイリー湖）、リンカーン（ノーマン湖。2026-12-03）
BASE = "https://www2.census.gov/geo/tiger/"
FILES = {
    "cb_2023_us_state_500k.zip": BASE + "GENZ2023/shp/cb_2023_us_state_500k.zip",
    "cb_2023_us_county_500k.zip": BASE + "GENZ2023/shp/cb_2023_us_county_500k.zip",
    **{f"tl_2024_{c}_areawater.zip": BASE + f"TIGER2024/AREAWATER/tl_2024_{c}_areawater.zip" for c in WATER_COUNTIES},
}
NE_FILES = {
    "ne_10m_admin_0_countries.zip": "https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_0_countries.zip",
    "ne_10m_land.zip": "https://naciscdn.org/naturalearth/10m/physical/ne_10m_land.zip",
}
SOURCE = {
    "states_mexico": "地図：米国勢調査局（地図用の境界 2023）、Natural Earth",
    "counties": "地図：米国勢調査局（地図用の境界 2023、TIGER/Line 2024）",
    "natural_earth": "地図：Natural Earth",
}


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


def circle(lat, lon, radius_km):
    """中心と半径（km）の丸を経緯度の多角形に（緯度で横を縮める）"""
    dy = radius_km / 111.0
    dx = dy / math.cos(math.radians(lat))
    pts = [(lon + dx * math.cos(t), lat + dy * math.sin(t)) for t in (2 * math.pi * i / 96 for i in range(96))]
    from shapely.geometry import Polygon
    return Polygon(pts)


def area_geom(p):
    if p["boundary"] == "circle":
        return circle(p["lat"], p["lon"], p["radius_km"])
    rows = read_zip("cb_2023_us_county_500k.zip", keep=lambda r: r["GEOID"] == p["geoid"])
    if not rows:
        sys.exit(f"{p['label']}：境界 {p['geoid']} が見つかりません")
    return unary_union([g for _, g in rows])


def land_paths(view, vis, f):
    kind = view["land"]
    out = []
    if kind == "states_mexico":
        for _, g in read_zip("cb_2023_us_state_500k.zip"):
            if g.intersects(vis):
                out.append("".join(to_paths(g.intersection(vis), f, tol=0.8)))
        for r, g in read_zip("ne_10m_admin_0_countries.zip", keep=lambda r: r.get("ADM0_A3") != "USA"):
            if g.intersects(vis):
                out.append("".join(to_paths(g.intersection(vis), f, tol=0.8)))
    elif kind == "counties":
        # 池のような小さな水域は点々に見えてうるさいので、0.4km² より大きいもの（川・湖）だけ引く
        water = unary_union([g for c in WATER_COUNTIES for _, g in read_zip(f"tl_2024_{c}_areawater.zip", keep=lambda r: r["AWATER"] > 400000)])
        for _, g in read_zip("cb_2023_us_county_500k.zip", keep=lambda r: r["STATEFP"] in ("37", "45")):
            if g.intersects(vis):
                out.append("".join(to_paths(g.difference(water).intersection(vis), f)))
    elif kind == "natural_earth":
        land = unary_union([g for _, g in read_zip("ne_10m_land.zip") if g.intersects(vis)])
        out.append("".join(to_paths(land.intersection(vis), f)))
    else:
        sys.exit(f"知らない land：{kind}")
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
                g = area_geom(p).intersection(vis)
                gs = transform(lambda x, y, z=None: f(x, y), g)
                bb = list(gs.bounds)
                c = gs.centroid
                # 名前の置き場所。Map006 は名前を bbox の右（left = bbox[2] + 14、縦は bbox の真ん中）に置くので、bbox を名前の置き場所に合わせて書く
                #   inside：面の真ん中（郡のように大きな面）、above：面の上の真ん中（丸い範囲。中の点の名前と重ねない）。省くと面の右
                tw = len(p["label"]) * 28
                at = p.get("label_at", "right")
                if at == "inside":
                    # label_dy：中の町の名前と重なるとき、郡の名前を上下にずらす（画面の点。2026-12-03 リンカーン郡とリンカーントン）
                    cy = c.y + p.get("label_dy", 0)
                    bb = [bb[0], cy, c.x - tw / 2 - 14, cy]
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
