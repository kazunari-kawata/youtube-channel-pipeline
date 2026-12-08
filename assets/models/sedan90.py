"""1990年代の4ドアのセダン（無地。会社のしるし・車名・ナンバーなし）を Blender（bpy）で作り、glb に書き出す

  python3 assets/models/sedan90.py      # → assets/models/sedan90.glb

2026-12-08（F-127）。寸法と向きは Sedan06（Scenes011b.tsx）に合わせる：前は +X、長さ約 4.85m、幅 1.8m、屋根 1.42m、
後ろのタイヤ x=-1.45・前 x=1.45、荷室のふたは x=-1.38〜-2.3、高さ 1.0（013d の OpenTrunk と合う）。地面は 0。
材質の名前 Paint で、Remotion の側から車体の色を替える。
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

OUT = Path(__file__).with_suffix(".glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def mat(name, color, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m


M = {
    "Paint": mat("Paint", "#5a5e66", 0.42, 0.3), "Glass": mat("Glass", "#2e3640", 0.12, 0.5),
    "Rubber": mat("Rubber", "#18191b", 0.8), "Trim": mat("Trim", "#2a2b2d", 0.65),
    "Chrome": mat("Chrome", "#a9aaa6", 0.4, 0.55), "Tire": mat("Tire", "#141414", 0.92),
    "Rim": mat("Rim", "#b9b8b2", 0.45, 0.4), "LampClear": mat("LampClear", "#c9c7bd", 0.3, 0.1),
    "LampAmber": mat("LampAmber", "#b8742a", 0.4), "LampRed": mat("LampRed", "#7a1814", 0.4),
    "Under": mat("Under", "#151515", 0.9),
}


def link(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(material)
    return o


def box(name, size, loc, material, bevel=0.0, seg=2, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = link(name, bm, material)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    return o


def cyl(name, r, depth, loc, material, verts=32, bevel=0.0, seg=3):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    o = link(name, bm, material)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def extrude_profile(name, pts, width, material, taper_above=None, taper=1.0):
    bm = bmesh.new()
    vs = [bm.verts.new((x, -width / 2, z)) for x, z in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, width, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
    if taper_above is not None:
        for v in bm.verts:
            if v.co.z > taper_above:
                k = 1 - (1 - taper) * min(1.0, (v.co.z - taper_above) / 0.4)
                v.co.y *= k
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(name, bm, material)


def apply_all(o):
    with bpy.context.temp_override(object=o, active_object=o):
        for m in list(o.modifiers):
            bpy.ops.object.modifier_apply(modifier=m.name)


W = 1.78
FA, RA, WR, WZ = 1.45, -1.45, 0.33, 0.34

# 下の車体（腰の線まで）
body = extrude_profile("Body", [
    (-2.38, 0.30), (2.28, 0.30), (2.40, 0.40), (2.43, 0.68), (2.32, 0.80), (1.30, 0.93),
    (-1.38, 1.00), (-2.26, 1.00), (-2.40, 0.90), (-2.43, 0.46)], W, M["Paint"])
for i, x in enumerate((FA, RA)):
    c = cyl(f"arch{i}", 0.41, W + 0.4, (x, 0, WZ + 0.02), M["Paint"], verts=48)
    c.hide_render = True
    b = body.modifiers.new(f"arch{i}", "BOOLEAN")
    b.operation = "DIFFERENCE"
    b.object = c
    b.solver = "EXACT"
rb = body.modifiers.new("round", "BEVEL")
rb.width = 0.06
rb.segments = 4
rb.limit_method = "ANGLE"
rb.angle_limit = math.radians(25)
rb.harden_normals = True
# 窓のある上の部分（上へ細くなる）
cabin = extrude_profile("Cabin", [
    (1.30, 0.93), (0.55, 1.37), (0.40, 1.42), (-0.75, 1.42), (-1.38, 1.00)], W - 0.06, M["Paint"], taper_above=0.95, taper=0.84)
rc = cabin.modifiers.new("round", "BEVEL")
rc.width = 0.05
rc.segments = 4
rc.limit_method = "ANGLE"
rc.angle_limit = math.radians(25)
for o in (body, cabin):
    for p in o.data.polygons:
        p.use_smooth = True
apply_all(body)
apply_all(cabin)

# 窓：形を外から面に当てて写す（上へ細くなる面に沿う）
deps = bpy.context.evaluated_depsgraph_get()
bm = bmesh.new()
bm.from_mesh(cabin.data)
tree = BVHTree.FromBMesh(bm)
bm.free()


def project(pts, direction, lift, name, material):
    """pts は外から見た面の上の目安の点。direction の向きから面へ光線を当てて、面の上に置く"""
    d = Vector(direction).normalized()
    bm = bmesh.new()
    vs = []
    for p in pts:
        origin = Vector(p) - d * 1.0
        hit = tree.ray_cast(origin, d)
        q = hit[0] - d * lift if hit[0] is not None else Vector(p)
        vs.append(bm.verts.new(q))
    bm.faces.new(vs)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(name, bm, material)
    s = o.modifiers.new("thick", "SOLIDIFY")
    s.thickness = 0.006
    s.offset = 1
    return o


for s in (-1, 1):
    side = (0, -s, 0)
    yy = s * 1.0
    for nm, poly in (("Front", [(1.12, 0.99), (-0.10, 1.01), (-0.10, 1.35), (0.50, 1.36)]),
                     ("Rear", [(-0.22, 1.01), (-1.18, 1.03), (-0.78, 1.36), (-0.22, 1.36)])):
        project([(x, yy, z) for x, z in poly], side, 0.004, f"Win{nm}{s}", M["Glass"])
        # 窓のまわりのゴム（少し大きく、面の近く）
        cx = sum(x for x, _ in poly) / 4
        cz = sum(z for _, z in poly) / 4
        big = [(cx + (x - cx) * 1.08, cz + (z - cz) * 1.12) for x, z in poly]
        project([(x, yy, z) for x, z in big], side, 0.002, f"WinRubber{nm}{s}", M["Rubber"])
# 前と後ろの窓（斜めの面に上から当てる）
project([(1.22, -0.66, 0.98), (1.22, 0.66, 0.98), (0.6, 0.56, 1.34), (0.6, -0.56, 1.34)], (-0.53, 0, -0.85), 0.004, "Windshield", M["Glass"])
project([(-0.82, -0.56, 1.39), (-0.82, 0.56, 1.39), (-1.32, 0.64, 1.04), (-1.32, -0.64, 1.04)], (0.55, 0, -0.84), 0.004, "RearWindow", M["Glass"])

# 合わせ目（浅い黒い線）と横の黒い帯、取っ手
for s in (-1, 1):
    y = s * (W / 2 + 0.003)
    for x in (1.15, -0.16, -1.25):
        box(f"Seam{x}{s}", (0.012, 0.006, 0.6), (x, y, 0.66), M["Trim"])
    box(f"Molding{s}", (3.2, 0.02, 0.05), (-0.05, s * (W / 2 + 0.008), 0.62), M["Trim"], bevel=0.008)
    for x in (0.86, -0.42):
        box(f"Handle{x}{s}", (0.13, 0.02, 0.025), (x, s * (W / 2 + 0.008), 0.88), M["Chrome"], bevel=0.006)
    box(f"Mirror{s}", (0.08, 0.13, 0.09), (1.12, s * (W / 2 + 0.06), 1.02), M["Trim"], bevel=0.02)
box("Under", (4.2, 1.6, 0.18), (0, 0, 0.3), M["Under"])

# 前：格子、横長のライト、角の方向指示器、バンパー
box("Grille", (0.04, 0.7, 0.16), (2.425, 0, 0.62), M["Trim"], bevel=0.01)
box("GrilleRim", (0.03, 0.74, 0.2), (2.415, 0, 0.62), M["Chrome"], bevel=0.01)
for s in (-1, 1):
    box(f"Head{s}", (0.05, 0.38, 0.12), (2.40, s * 0.6, 0.64), M["LampClear"], bevel=0.015)
    box(f"Turn{s}", (0.12, 0.06, 0.1), (2.36, s * 0.86, 0.6), M["LampAmber"], bevel=0.015)
    box(f"Tail{s}", (0.05, 0.52, 0.14), (-2.415, s * 0.55, 0.78), M["LampRed"], bevel=0.015)
box("FrontBumper", (0.16, W + 0.02, 0.16), (2.44, 0, 0.42), M["Trim"], bevel=0.05, seg=3)
box("RearBumper", (0.16, W + 0.02, 0.16), (-2.44, 0, 0.44), M["Trim"], bevel=0.05, seg=3)
box("PlateSpace", (0.01, 0.34, 0.12), (-2.426, 0, 0.66), M["Trim"])   # ナンバーの台だけ（文字・番号なし）

# タイヤ（外の面を車体の横の面より外へ）
for x in (FA, RA):
    for s in (-1, 1):
        y = s * 0.8
        cyl(f"Tire{x}{s}", WR, 0.22, (x, y, WZ), M["Tire"], verts=40, bevel=0.05, seg=4)
        cyl(f"Cap{x}{s}", 0.22, 0.02, (x, y + s * 0.108, WZ), M["Rim"], verts=32, bevel=0.012)
        cyl(f"Hub{x}{s}", 0.07, 0.02, (x, y + s * 0.118, WZ), M["Chrome"], verts=20)

for o in scene.collection.objects:
    o.select_set(not o.hide_render)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("→", OUT.name, f"{OUT.stat().st_size // 1024} KB")
