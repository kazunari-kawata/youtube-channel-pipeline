"""1990年代の大型の荷物用バン（無地。会社のしるし・車名・ナンバーなし）を Blender（bpy）で作り、glb に書き出す

  python3 assets/models/van97.py            # → assets/models/van97.glb（クラウドは pip の bpy、Windows は blender -b -P でも可）

2026-12-08：モデルのブラッシュアップのテスト（013 のルーミス・ファーゴの駐車場）。いままでの Van97（Scenes013a.tsx、箱の組み合わせ）と
同じ寸法・向き（前は +X、長さ 5.6m、幅 2.0m、高さ 2.15m、地面は 0）。Blender は Z が上、Y が左。glb では Y が上になる。
材質の名前（Paint など）で、Remotion の側から色を替えられる（Paint だけ回ごとの色にする）。
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).with_suffix(".glb")   # 正本は Git に入る。stage.py が remotion/public/props/ に置く

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


M = {
    "Paint": mat("Paint", srgb("#d6d5cf"), 0.45, 0.1),
    "Glass": mat("Glass", srgb("#2c343c"), 0.12, 0.5),
    "Rubber": mat("Rubber", srgb("#1a1b1d"), 0.8),
    "Trim": mat("Trim", srgb("#2c2d30"), 0.65),
    "Bumper": mat("Bumper", srgb("#8f8f8b"), 0.5, 0.5),
    "Tire": mat("Tire", srgb("#141414"), 0.92),
    "Rim": mat("Rim", srgb("#b9b8b2"), 0.45, 0.4),
    "LampClear": mat("LampClear", srgb("#c9c7bd"), 0.3, 0.1),
    "LampAmber": mat("LampAmber", srgb("#b8742a"), 0.4),
    "LampRed": mat("LampRed", srgb("#7a1814"), 0.4),
    "Under": mat("Under", srgb("#151515"), 0.9),
}


def obj_from_bm(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    o.data.materials.append(material)
    return o


def box(name, size, loc, material, bevel=0.0, seg=2, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = obj_from_bm(name, bm, material)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    return o


def cyl(name, r, depth, loc, material, verts=32, bevel=0.0, seg=3, axis="Y"):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    o = obj_from_bm(name, bm, material)
    o.location = loc
    if axis == "Y":
        o.rotation_euler = (math.pi / 2, 0, 0)
    elif axis == "X":
        o.rotation_euler = (0, math.pi / 2, 0)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def poly_plate(name, pts_xz, y, thick, material):
    """横から見た形（x, z の多角形）を、y の位置に厚み thick の板にする（横の窓など）"""
    bm = bmesh.new()
    vs = [bm.verts.new((x, y, z)) for x, z in pts_xz]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    nv = [g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)]
    bmesh.ops.translate(bm, vec=(0, thick, 0), verts=nv)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return obj_from_bm(name, bm, material)


# ---------- 車体 ----------
W = 2.0                      # 幅
FRONT_AXLE, REAR_AXLE = 1.92, -1.62
WHEEL_R, WHEEL_Z = 0.37, 0.37

# 横から見た形（前は +X）。後ろは垂直、屋根は平ら、短いボンネットと寝た前の窓
profile = [
    (-2.80, 0.42), (2.70, 0.42), (2.80, 0.52), (2.83, 1.12), (2.74, 1.22),
    (2.06, 1.33), (1.47, 2.03), (1.30, 2.13), (-2.70, 2.13), (-2.80, 2.05),
]
bm = bmesh.new()
vs = [bm.verts.new((x, -W / 2, z)) for x, z in profile]
face = bm.faces.new(vs)
r = bmesh.ops.extrude_face_region(bm, geom=[face])
bmesh.ops.translate(bm, vec=(0, W, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
body = obj_from_bm("Body", bm, M["Paint"])

# タイヤの入るくぼみ（ブーリアンで切る）
for i, x in enumerate((FRONT_AXLE, REAR_AXLE)):
    c = cyl(f"arch{i}", 0.47, W + 0.4, (x, 0, WHEEL_Z + 0.03), M["Paint"], verts=48)
    c.hide_render = True
    b = body.modifiers.new(f"arch{i}", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = c
    b.solver = "EXACT"
bev = body.modifiers.new("round", "BEVEL")
bev.width = 0.07
bev.segments = 4
bev.limit_method = "ANGLE"
bev.angle_limit = math.radians(25)
bev.harden_normals = True

# 扉の合わせ目（浅い溝）。丸めのあとで切る
grooves = []
def groove(name, size, loc):
    g = box(name, size, loc, M["Trim"])
    g.hide_render = True
    grooves.append(g)
    m = body.modifiers.new(name, "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.object = g
    m.solver = "EXACT"

for s in (-1, 1):
    y = s * W / 2
    groove(f"door_f{s}", (0.012, 0.03, 1.48), (1.42, y, 1.25))      # 運転席・助手席の扉の前後
    groove(f"door_r{s}", (0.012, 0.03, 1.55), (0.42, y, 1.22))
    groove(f"door_t{s}", (1.0, 0.03, 0.012), (0.92, y, 1.99))
groove("slide_a", (0.012, 0.03, 1.55), (-0.85, -W / 2, 1.22))       # 右側（助手席側）の荷室の引き戸
groove("slide_t", (1.27, 0.03, 0.012), (-0.215, -W / 2, 1.99))
groove("rear_mid", (0.03, 0.012, 1.58), (-2.80, 0, 1.22))           # 後ろの観音開きの扉
groove("rear_top", (0.03, 1.7, 0.012), (-2.80, 0, 2.0))

# 下回り（タイヤの間の黒い部分）
box("Under", (5.0, 1.7, 0.22), (0.0, 0, 0.36), M["Under"])

# ---------- 窓 ----------
# 前の窓：寝た面に沿わせる
wx0, wz0, wx1, wz1 = 2.06, 1.33, 1.47, 2.03
ang = math.atan2(wz1 - wz0, wx1 - wx0)
L = math.hypot(wx1 - wx0, wz1 - wz0)
mx, mz = (wx0 + wx1) / 2, (wz0 + wz1) / 2
nx, nz = math.sin(ang), -math.cos(ang)                            # 外向き
for nm, w, off, m_ in (("WinRubber", W - 0.16, 0.006, M["Rubber"]), ("Windshield", W - 0.26, 0.012, M["Glass"])):
    shrink = 0.1 if nm == "WinRubber" else 0.16
    box(nm, (L - shrink, w, 0.012), (mx - nx * off * -1, 0, mz - nz * off * -1), m_, rot=(0, -ang, 0))
# 運転席・助手席の横の窓（前の窓の傾きに合わせた台形）
for s in (-1, 1):
    y0 = s * (W / 2) + (0.0 if s > 0 else -0.012)
    poly_plate(f"SideRubber{s}", [(0.48, 1.40), (1.98, 1.40), (1.50, 1.93), (0.48, 1.93)], y0 + (0.0 if s > 0 else 0.0), 0.012, M["Rubber"])
    poly_plate(f"SideGlass{s}", [(0.53, 1.44), (1.90, 1.44), (1.48, 1.89), (0.53, 1.89)], y0 + (0.004 if s > 0 else -0.004), 0.012, M["Glass"])
# 後ろの扉の小さな窓（左右）
for s in (-1, 1):
    box(f"RearRubber{s}", (0.012, 0.66, 0.46), (-2.806, s * 0.45, 1.66), M["Rubber"])
    box(f"RearGlass{s}", (0.012, 0.58, 0.38), (-2.812, s * 0.45, 1.66), M["Glass"])

# ---------- 前 ----------
box("Grille", (0.04, 0.86, 0.3), (2.825, 0, 0.92), M["Trim"], bevel=0.01)
for k in range(4):
    box(f"GrilleBar{k}", (0.02, 0.84, 0.022), (2.85, 0, 0.82 + k * 0.067), M["Bumper"])
for s in (-1, 1):
    box(f"Head{s}", (0.04, 0.34, 0.17), (2.83, s * 0.66, 0.96), M["LampClear"], bevel=0.012)
    box(f"HeadRim{s}", (0.03, 0.38, 0.21), (2.815, s * 0.66, 0.96), M["Trim"], bevel=0.01)
    box(f"Turn{s}", (0.04, 0.12, 0.09), (2.82, s * 0.9, 0.78), M["LampAmber"], bevel=0.01)
box("FrontBumper", (0.18, W + 0.04, 0.2), (2.86, 0, 0.55), M["Bumper"], bevel=0.04, seg=3)
box("RearBumper", (0.16, W + 0.04, 0.18), (-2.86, 0, 0.55), M["Bumper"], bevel=0.04, seg=3)
box("RearStep", (0.28, 0.9, 0.05), (-2.93, 0, 0.47), M["Trim"], bevel=0.01)

# ---------- 横と後ろの小物 ----------
for s in (-1, 1):
    y = s * (W / 2 + 0.012)
    box(f"HandleF{s}", (0.16, 0.025, 0.035), (0.62, y, 1.34), M["Trim"], bevel=0.008)
    box(f"Marker{s}", (0.1, 0.02, 0.05), (2.55, s * (W / 2 + 0.006), 0.72), M["LampAmber"], bevel=0.006)
    box(f"MarkerR{s}", (0.1, 0.02, 0.05), (-2.6, s * (W / 2 + 0.006), 0.72), M["LampRed"], bevel=0.006)
    # 大きな四角い鏡（腕つき）
    box(f"MirrorArm{s}", (0.03, 0.22, 0.03), (1.5, s * (W / 2 + 0.1), 1.55), M["Trim"])
    box(f"Mirror{s}", (0.06, 0.17, 0.32), (1.5, s * (W / 2 + 0.21), 1.6), M["Trim"], bevel=0.02)
    # 後ろの縦長のランプ
    box(f"Tail{s}", (0.04, 0.16, 0.5), (-2.81, s * 0.86, 1.05), M["LampRed"], bevel=0.012)
box("HandleSlide", (0.16, 0.025, 0.035), (-0.72, -(W / 2 + 0.012), 1.3), M["Trim"], bevel=0.008)
box("HandleRear", (0.025, 0.14, 0.035), (-2.815, 0.08, 1.25), M["Trim"], bevel=0.008)

# ---------- タイヤ ----------
for x in (FRONT_AXLE, REAR_AXLE):
    for s in (-1, 1):
        y = s * 0.86
        cyl(f"Tire{x}{s}", WHEEL_R, 0.25, (x, y, WHEEL_Z), M["Tire"], verts=40, bevel=0.06, seg=4)
        cyl(f"Rim{x}{s}", 0.23, 0.02, (x, y + s * 0.122, WHEEL_Z), M["Rim"], verts=32, bevel=0.01)
        cyl(f"Hub{x}{s}", 0.1, 0.03, (x, y + s * 0.135, WHEEL_Z), M["Trim"], verts=24, bevel=0.008)
        for k in range(5):
            a = k * 2 * math.pi / 5
            cyl(f"Nut{x}{s}{k}", 0.018, 0.02, (x + 0.15 * math.cos(a), y + s * 0.135, WHEEL_Z + 0.15 * math.sin(a)), M["Trim"], verts=8)

# なめらかな面（車体は角の丸めで法線を整える）
for p in body.data.polygons:
    p.use_smooth = True

# 隠した切り抜き用の形は書き出さない
for o in list(scene.collection.objects):
    if o.hide_render:
        o.select_set(False)
for o in scene.collection.objects:
    o.select_set(not o.hide_render)

OUT.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("→", OUT, f"{OUT.stat().st_size // 1024} KB")
