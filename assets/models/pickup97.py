"""1990年代の小型のピックアップ（無地。会社のしるし・車名・ナンバーなし）を Blender（bpy）で作り、glb に書き出す

  python3 assets/models/pickup97.py      # → assets/models/pickup97.glb

2026-12-08（F-127）。いままでの Pickup97（Scenes013a.tsx、箱の組み合わせ）と同じ寸法・向き：前は +X、長さ約 4.9m、幅 1.72m、
屋根 1.6m、地面は 0。材質の名前 Paint で、Remotion の側から車体の色を替える（013 のチェンバースの赤など）。
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh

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
    "Paint": mat("Paint", "#7e1d1b", 0.42, 0.25), "Glass": mat("Glass", "#2e3640", 0.12, 0.5),
    "Rubber": mat("Rubber", "#1a1b1d", 0.8), "Trim": mat("Trim", "#2a2b2d", 0.65),
    "Bumper": mat("Bumper", "#9a9a96", 0.45, 0.55), "Tire": mat("Tire", "#141414", 0.92),
    "Rim": mat("Rim", "#b9b8b2", 0.45, 0.4), "LampClear": mat("LampClear", "#c9c7bd", 0.3, 0.1),
    "LampAmber": mat("LampAmber", "#b8742a", 0.4), "LampRed": mat("LampRed", "#7a1814", 0.4),
    "Under": mat("Under", "#151515", 0.9), "BedLiner": mat("BedLiner", "#262626", 0.9),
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


def extrude_profile(name, pts, width, material):
    bm = bmesh.new()
    vs = [bm.verts.new((x, -width / 2, z)) for x, z in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, width, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(name, bm, material)


def cut(target, cutter):
    cutter.hide_render = True
    m = target.modifiers.new(cutter.name, "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.object = cutter
    m.solver = "EXACT"


def round_edges(o, w=0.05, seg=3):
    b = o.modifiers.new("round", "BEVEL")
    b.width = w
    b.segments = seg
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(25)
    b.harden_normals = True
    for p in o.data.polygons:
        p.use_smooth = True


W = 1.72
FA, RA, WR, WZ = 1.5, -1.45, 0.36, 0.36

# 運転席とボンネットと前の車体（横から見た形）
cabin = extrude_profile("Cabin", [
    (0.10, 0.44), (2.30, 0.44), (2.38, 0.56), (2.40, 0.98), (2.30, 1.04), (1.62, 1.09),
    (1.18, 1.57), (1.05, 1.61), (0.20, 1.61), (0.12, 1.56), (0.10, 1.02)], W, M["Paint"])
# 荷台（外の箱から中をくり抜く。床は 0.72）
bed = box("Bed", (2.40, W, 0.76), (-1.16, 0, 0.82), M["Paint"])
inner = box("BedIn", (2.28, W - 0.12, 0.8), (-1.16, 0, 1.12), M["Paint"])
cut(bed, inner)
for i, x in enumerate((FA, RA)):
    c = cyl(f"arch{i}", 0.45, W + 0.4, (x, 0, WZ + 0.03), M["Paint"], verts=48)
    cut(cabin if x > 0 else bed, c)
round_edges(cabin, 0.06, 4)
round_edges(bed, 0.03, 3)
box("BedFloor", (2.27, W - 0.13, 0.02), (-1.16, 0, 0.725), M["BedLiner"])
# 合わせ目（浅い溝）
for s in (-1, 1):
    y = s * W / 2
    for nm, size, loc in ((f"door_f{s}", (0.012, 0.03, 0.62), (1.62, y, 0.76)),
                          (f"door_r{s}", (0.012, 0.03, 1.05), (0.2, y, 1.0))):
        g = box(nm, size, loc, M["Trim"])
        cut(cabin, g)
g = box("tailgate", (0.03, W - 0.1, 0.012), (-2.36, 0, 0.6), M["Trim"])
cut(bed, g)
box("Under", (4.2, 1.5, 0.2), (0.0, 0, 0.36), M["Under"])

# 窓
wx0, wz0, wx1, wz1 = 1.62, 1.09, 1.18, 1.57
ang = math.atan2(wz1 - wz0, wx1 - wx0)
L = math.hypot(wx1 - wx0, wz1 - wz0)
mx, mz = (wx0 + wx1) / 2, (wz0 + wz1) / 2
nx, nz = math.sin(ang), -math.cos(ang)
box("WinRubber", (L - 0.08, W - 0.14, 0.012), (mx + nx * 0.006, 0, mz + nz * 0.006), M["Rubber"], rot=(0, -ang, 0))
box("Windshield", (L - 0.14, W - 0.24, 0.012), (mx + nx * 0.012, 0, mz + nz * 0.012), M["Glass"], rot=(0, -ang, 0))
for s in (-1, 1):
    y0 = s * (W / 2)
    for nm, pts, off, m_ in (("SideRubber", [(0.22, 1.12), (1.56, 1.12), (1.16, 1.53), (0.22, 1.53)], 0.0, M["Rubber"]),
                             ("SideGlass", [(0.27, 1.15), (1.49, 1.15), (1.14, 1.5), (0.27, 1.5)], 0.004, M["Glass"])):
        bm = bmesh.new()
        vs = [bm.verts.new((x, y0 + s * off, z)) for x, z in pts]
        f = bm.faces.new(vs)
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(0, s * 0.012, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        link(f"{nm}{s}", bm, m_)
box("RearRubber", (0.012, 1.24, 0.34), (0.094, 0, 1.33), M["Rubber"])
box("RearGlass", (0.012, 1.14, 0.28), (0.088, 0, 1.33), M["Glass"])

# 前
box("Grille", (0.04, 0.82, 0.26), (2.40, 0, 0.82), M["Trim"], bevel=0.01)
for k in range(3):
    box(f"GrilleBar{k}", (0.02, 0.8, 0.024), (2.425, 0, 0.75 + k * 0.07), M["Bumper"])
for s in (-1, 1):
    box(f"Head{s}", (0.04, 0.26, 0.16), (2.405, s * 0.6, 0.84), M["LampClear"], bevel=0.012)
    box(f"Turn{s}", (0.04, 0.1, 0.07), (2.40, s * 0.79, 0.68), M["LampAmber"], bevel=0.01)
box("FrontBumper", (0.16, W + 0.04, 0.18), (2.46, 0, 0.53), M["Bumper"], bevel=0.04, seg=3)
box("RearBumper", (0.16, W + 0.04, 0.16), (-2.42, 0, 0.52), M["Bumper"], bevel=0.04, seg=3)

# 横と後ろの小物
for s in (-1, 1):
    y = s * (W / 2 + 0.012)
    box(f"Handle{s}", (0.15, 0.025, 0.035), (0.42, y, 0.93), M["Trim"], bevel=0.008)
    box(f"MirrorArm{s}", (0.03, 0.12, 0.03), (1.48, s * (W / 2 + 0.05), 1.16), M["Trim"])
    box(f"Mirror{s}", (0.05, 0.11, 0.16), (1.48, s * (W / 2 + 0.12), 1.2), M["Trim"], bevel=0.015)
    box(f"Tail{s}", (0.04, 0.12, 0.34), (-2.37, s * 0.78, 0.86), M["LampRed"], bevel=0.012)
    box(f"Marker{s}", (0.08, 0.02, 0.04), (2.15, s * (W / 2 + 0.006), 0.7), M["LampAmber"], bevel=0.006)
box("TailHandle", (0.025, 0.2, 0.04), (-2.375, 0, 1.06), M["Trim"], bevel=0.008)
box("FuelDoor", (0.12, 0.01, 0.1), (-0.5, W / 2 + 0.004, 0.95), M["Paint"], bevel=0.01)

# タイヤ（外の面を車体の横の面より外へ。同じ面に重なると縞になる：2026-11-30 checks の g）
for x in (FA, RA):
    for s in (-1, 1):
        y = s * 0.76
        cyl(f"Tire{x}{s}", WR, 0.24, (x, y, WZ), M["Tire"], verts=40, bevel=0.06, seg=4)
        cyl(f"Rim{x}{s}", 0.22, 0.02, (x, y + s * 0.118, WZ), M["Rim"], verts=32, bevel=0.01)
        cyl(f"Hub{x}{s}", 0.09, 0.03, (x, y + s * 0.13, WZ), M["Trim"], verts=24, bevel=0.008)

for o in scene.collection.objects:
    o.select_set(not o.hide_render)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("→", OUT.name, f"{OUT.stat().st_size // 1024} KB")
