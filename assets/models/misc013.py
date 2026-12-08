"""013 の場面の小物を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08）

  python3 assets/models/misc013.py
    → pew90_mid.glb（法廷の傍聴席の長椅子の座と背。幅 1m。Remotion で横に伸ばす）
      pew90_end.glb（長椅子の端の板。上が丸い腕木）
      palm_crown.glb（ヤシの葉の冠。原点が幹の先。羽の形の葉が垂れる。実つき）

向きは Remotion（three）：長椅子は座る人が +z を向かない（背は +z の側。いままでの Pew と同じ）、地面は 0。
材質の名前：Wood, WoodDark, Leaf, LeafDark, Nut
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh
from mathutils import Vector

HERE = Path(__file__).resolve().parent


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global M
    M = {}
    for name, color, rough in [("Wood", "#7a5438", 0.5), ("WoodDark", "#5a3c26", 0.55), ("Leaf", "#3e6a34", 0.85),
                               ("LeafDark", "#2f5428", 0.85), ("Nut", "#5a4a2e", 0.8)]:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*srgb(color), 1)
        b.inputs["Roughness"].default_value = rough
        M[name] = m


def T(p):
    return (p[0], -p[2], p[1])


def link(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(M[mat])
    return o


def box(name, size, pos, mat, bevel=0.0, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(size[0], size[2], size[1]), verts=bm.verts)
    o = link(name, bm, mat)
    o.location = T(pos)
    o.rotation_euler = rot
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 2
    return o


def export(name):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


# ---------- 長椅子の座と背（幅 1m） ----------
reset()
box("Seat", (1.0, 0.06, 0.46), (0, 0.45, -0.01), "Wood", bevel=0.02)
box("SeatFront", (1.0, 0.05, 0.03), (0, 0.42, -0.23), "WoodDark", bevel=0.01)
back = box("Back", (1.0, 0.62, 0.05), (0, 0.84, 0.22), "Wood", bevel=0.012)
back.rotation_euler = (math.radians(-8), 0, 0)       # 背は少し後ろへ倒す
box("BackRail", (1.0, 0.07, 0.09), (0, 1.18, 0.265), "WoodDark", bevel=0.02)
box("BackRib", (1.0, 0.04, 0.02), (0, 0.72, 0.2), "WoodDark")
box("Shelf", (1.0, 0.03, 0.12), (0, 0.78, 0.31), "WoodDark", bevel=0.008)   # 背の後ろの棚（後ろの列の人の前）
box("Stretcher", (1.0, 0.06, 0.04), (0, 0.12, 0.05), "WoodDark")
export("pew90_mid")

# ---------- 長椅子の端の板（横から見た形：前は低く、背の所で高い。上に丸い腕木） ----------
reset()
prof = [(-0.27, 0.0), (0.28, 0.0), (0.33, 1.2), (0.22, 1.24), (0.16, 0.66), (-0.2, 0.62), (-0.27, 0.56)]
bm = bmesh.new()
vs = [bm.verts.new(T((0.0, y, z))) for z, y in prof]
f = bm.faces.new(vs)
r = bmesh.ops.extrude_face_region(bm, geom=[f])
bmesh.ops.translate(bm, vec=(0.07, 0, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
bmesh.ops.translate(bm, vec=(-0.035, 0, 0), verts=bm.verts)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
o = link("EndPanel", bm, "Wood")
m = o.modifiers.new("bevel", "BEVEL")
m.width = 0.015
m.segments = 3
# 腕木（前の上の丸い端）と、下の台
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=0.05, radius2=0.05, depth=0.09)
o = link("ArmRoll", bm, "WoodDark")
o.location = T((0.0, 0.64, -0.24))
o.rotation_euler = (0, math.pi / 2, 0)
for p in o.data.polygons:
    p.use_smooth = True
box("Foot", (0.1, 0.05, 0.6), (0, 0.025, 0.0), "WoodDark", bevel=0.01)
export("pew90_end")

# ---------- ヤシの葉の冠 ----------
reset()
rand = __import__("random").Random(13)
for k in range(12):
    a = 2 * math.pi * k / 12 + rand.uniform(-0.15, 0.15)
    length = rand.uniform(1.7, 2.3)
    up = rand.uniform(0.25, 0.6)          # 付け根の上向き
    droop = rand.uniform(1.1, 1.6)        # 先の垂れ
    bm = bmesh.new()
    n = 14
    rows = []
    for i in range(n + 1):
        u = i / n
        # 葉の軸：付け根から外へ、上がってから垂れる
        r_ = length * u
        y = up * u * 1.6 - droop * u * u
        width = 0.42 * math.sin(math.pi * min(1.0, u * 1.1)) * (1 - 0.3 * u) + 0.02
        cx, cz = math.cos(a) * r_, math.sin(a) * r_
        px, pz = -math.sin(a), math.cos(a)            # 葉の幅の向き
        fold = 0.12 * width                           # 葉は軸で少し折れて下がる（羽の形）
        rows.append([bm.verts.new(T((cx + px * s * width, y - fold * abs(s), cz + pz * s * width))) for s in (-1, 0, 1)])
    for i in range(n):
        for j in range(2):
            bm.faces.new([rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]])
    o = link(f"Frond{k}", bm, "Leaf" if k % 3 else "LeafDark")
    s = o.modifiers.new("t", "SOLIDIFY")
    s.thickness = 0.015
    for p in o.data.polygons:
        p.use_smooth = True
# 付け根の芯と実
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.2)
link("Core", bm, "LeafDark").location = T((0, 0.02, 0))
for k in range(5):
    a = 2 * math.pi * k / 5
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.09)
    o = link(f"Nut{k}", bm, "Nut")
    o.location = T((math.cos(a) * 0.16, -0.14, math.sin(a) * 0.16))
    for p in o.data.polygons:
        p.use_smooth = True
export("palm_crown")

# ---------- 長距離バスの座席（1人分。前は -z：座る人は -z を向く。いままでの座席と同じ位置：座面 0.46、背 z=0.22） ----------
reset()
for name, color, rough in [("Fabric", "#3a4458", 0.95), ("Cover", "#d8d4c8", 0.9), ("Frame", "#3a3a3c", 0.5)]:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    M[name] = m
box("SeatCushion", (0.42, 0.13, 0.46), (0, 0.46, -0.01), "Fabric", bevel=0.04)
bk = box("Back", (0.42, 0.8, 0.12), (0, 0.87, 0.22), "Fabric", bevel=0.045)
bk.rotation_euler = (math.radians(-7), 0, 0)
cv = box("HeadCover", (0.38, 0.2, 0.135), (0, 1.2, 0.26), "Cover", bevel=0.02)
cv.rotation_euler = (math.radians(-7), 0, 0)
box("BackShell", (0.42, 0.7, 0.02), (0, 0.84, 0.29), "Frame", bevel=0.008)     # 背の後ろの硬い殻
for sx in (-1, 1):
    box(f"Arm{sx}", (0.05, 0.05, 0.36), (sx * 0.235, 0.66, 0.02), "Frame", bevel=0.015)
    box(f"ArmPost{sx}", (0.03, 0.16, 0.03), (sx * 0.235, 0.57, 0.15), "Frame")
box("Leg", (0.05, 0.4, 0.05), (0.18, 0.2, 0.05), "Frame")
box("LegFoot", (0.05, 0.03, 0.4), (0.18, 0.015, 0.05), "Frame")
export("coach_seat90")
