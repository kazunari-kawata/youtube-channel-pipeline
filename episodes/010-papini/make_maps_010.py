"""010 偽装誘拐（レディング）：地図を実データ（米国勢調査局）から作る（009 の make_maps_009.py を元に、州の縮尺だけにした）

  python episodes/010-papini/make_maps_010.py            → remotion/public/010/map_<view>.json
  python episodes/010-papini/make_maps_010.py --preview  → 上に加えて build/maps_preview/<view>.png（確かめ用）

範囲と地名は episodes/010-papini/maps.yaml。出力の形は 006 の地図と同じ（remotion/src/episodes/ep006-map.tsx の Map006 で描く）。
  land: city    ボストンの街の縮尺。郡の形（TIGER/Line 2024 の郡）から水域（areawater：港・川）を引く
  land: states  州の縮尺。州の形（地図用の境界 cb_2023_us_state_500k。海岸線で切ってある）を1州ずつパスにする（州境が線で見える）
  kind: area    範囲の面（F-055）。boundary: state は州、county は郡（cb_2023_us_county_500k）の境界
データはどれも連邦政府のもの（著作権なし）。data/raw/tiger/ に置く（Git に入らない。無ければ下の URL から取る）。
shapely が要る（pip install shapely）。
地図は北を上に固定し、動かさない（拡大・移動はチラつく。CLAUDE.md）。
"""
import argparse
import json
import math
import sys
import urllib.request
import zipfile
from pathlib import Path

import shapefile
import yaml
from shapely.geometry import box, shape
from shapely.geometry.polygon import orient
from shapely.ops import transform, unary_union

ROOT = Path(__file__).resolve().parents[2]
EP = Path(__file__).resolve().parent
TIGER = ROOT / "data" / "raw" / "tiger"
OUT = ROOT / "remotion" / "public" / "010"
W, H = 1280, 720
CITY_COUNTIES: list[str] = []  # 010 は街の縮尺の地図を使わない
BASE = "https://www2.census.gov/geo/tiger/"
FILES = {
    "cb_2023_us_state_500k.zip": "GENZ2023/shp/cb_2023_us_state_500k.zip",
    "cb_2023_us_county_500k.zip": "GENZ2023/shp/cb_2023_us_county_500k.zip",
    "tl_2024_us_county.zip": "TIGER2024/COUNTY/tl_2024_us_county.zip",
    **{f"tl_2024_{c}_areawater.zip": f"TIGER2024/AREAWATER/tl_2024_{c}_areawater.zip" for c in CITY_COUNTIES},
}
SOURCE_CITY = "地図：米国勢調査局（TIGER/Line 2024）"
SOURCE_STATES = "地図：米国勢調査局（地図用の境界 2023）"


def fetch(name: str) -> Path:
    p = TIGER / name
    if not p.exists():
        TIGER.mkdir(parents=True, exist_ok=True)
        print(f"取得：{name}")
        urllib.request.urlretrieve(BASE + FILES[name], p)
    return p


def read_zip(name: str, keep=lambda rec: True):
    with zipfile.ZipFile(fetch(name)) as z:
        base = next(n[:-4] for n in z.namelist() if n.endswith(".shp"))
        r = shapefile.Reader(shp=z.open(base + ".shp"), shx=z.open(base + ".shx"), dbf=z.open(base + ".dbf"))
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


def area_geom(p):
    if p["boundary"] == "state":
        rows = read_zip("cb_2023_us_state_500k.zip", keep=lambda r: r["STATEFP"] == p["geoid"])
    else:
        rows = read_zip("cb_2023_us_county_500k.zip", keep=lambda r: r["GEOID"] == p["geoid"])
    if not rows:
        sys.exit(f"{p['label']}：境界 {p['geoid']} が見つかりません")
    return unary_union([g for _, g in rows])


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
        if view["land"] == "city":
            counties = [g for _, g in read_zip("tl_2024_us_county.zip", keep=lambda r: r["STATEFP"] + r["COUNTYFP"] in CITY_COUNTIES)]
            water = [g for c in CITY_COUNTIES for _, g in read_zip(f"tl_2024_{c}_areawater.zip")]
            land = unary_union(counties).difference(unary_union(water)).intersection(vis)
            land_paths = to_paths(land, f)
            source = SOURCE_CITY
        else:
            land_paths = []
            for _, g in read_zip("cb_2023_us_state_500k.zip"):
                if g.intersects(vis):
                    land_paths.append("".join(to_paths(g.intersection(vis), f, tol=0.8)))
            # countries: [MEX, CAN] の地図は、国境の先の陸も描く（何も描かないと海の色に見える）。Natural Earth の国の形
            if view.get("countries"):
                ne = shapefile.Reader(str(ROOT / "data" / "raw" / "ne" / "ne_10m_admin_0_countries.shp"))
                for sr in ne.iterShapeRecords():
                    if sr.record.as_dict().get("ADM0_A3") in view["countries"]:
                        g = shape(sr.shape.__geo_interface__).buffer(0)
                        if g.intersects(vis):
                            land_paths.append("".join(to_paths(g.intersection(vis), f, tol=0.8)))
            land_paths = [d for d in land_paths if d]
            source = SOURCE_STATES + ("、Natural Earth" if view.get("countries") else "")
        pts, areas = {}, []
        for k in view.get("points", []):
            p = places[k]
            x, y = f(p["lon"], p["lat"])
            pts[k] = {"x": round(x, 1), "y": round(y, 1), "label": p["label"], "kind": p.get("kind", "point")}
            if p.get("kind") == "area":
                g = area_geom(p).intersection(vis)
                bb = transform(lambda x, y, z=None: f(x, y), g).bounds
                areas.append({"key": k, "d": "".join(to_paths(g, f)), "label": p["label"], "bbox": [round(v, 1) for v in bb]})
        data = {
            "land": land_paths,
            "lakes": [], "countries": [], "states": [],
            "points": pts,
            "labels": [{"x": round(f(l["lon"], l["lat"])[0], 1), "y": round(f(l["lon"], l["lat"])[1], 1), "text": l["text"], "kind": l.get("kind", "area")}
                       for l in view.get("labels", [])],
            "areas": areas,
            "note": view.get("note", ""),
            "route_note": view.get("route_note", ""),
            "source": source,
        }
        (OUT / f"map_{name}.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
        print(f"map_{name}: 陸の面 {len(data['land'])}、点 {len(pts)}、範囲 {len(areas)}（{(OUT / f'map_{name}.json').stat().st_size // 1024}KB）")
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
        for i, r in enumerate(rings(p)):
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
