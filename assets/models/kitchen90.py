"""台所の家具を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08。013 の home_97 から）

  python3 assets/models/kitchen90.py
    → kitchen_table90.glb（1.1 x 0.8、天板の上 0.76。ろくろの脚と幕板）
      kitchen_chair90.glb（座 0.45。背は -z の側。縦の細い棒の背）
      sink_counter90.glb（幅 2.6・奥行 0.6・高さ 0.93。前は +z。扉と取っ手、天板、流しの穴と蛇口。流しは原点から x +0.1）
      wall_cabinet90.glb（0.8 x 0.7 x 0.34。前は +z。扉2枚と取っ手）

向きは Remotion（three）、地面は 0。材質：Wood, WoodDark, Top, Metal, Basin
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh

HERE = Path(__file__).resolve().parent


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global M
    M = {}
    for name, color, rough, metal in [("Wood", "#7a5636", 0.6, 0), ("WoodDark", "#5e4028", 0.6, 0), ("Top", "#cfc6ae", 0.5, 0),
                                      ("Metal", "#b8bcc0", 0.3, 0.8), ("Basin", "#8e9296", 0.35, 0.7)]:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*srgb(color), 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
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


def box(name, size, pos, mat, bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(size[0], size[2], size[1]), verts=bm.verts)
    o = link(name, bm, mat)
    o.location = T(pos)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = 2
    return o


def lathe(name, prof, pos, mat, seg=16):
    """縦の回転体。prof は (半径, 高さ) の並び（下から）"""
    bm = bmesh.new()
    rings = []
    for r, h in prof:
        ring = [bm.verts.new((r * math.cos(2 * math.pi * i / seg), r * math.sin(2 * math.pi * i / seg), h)) for i in range(seg)]
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            bm.faces.new((a[i], a[j], b[j], b[i]))
    bm.faces.new(list(reversed(rings[0])))
    bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = link(name, bm, mat)
    o.location = T(pos)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def cyl(name, r, length, pos, mat, axis="y", seg=12):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=length)
    o = link(name, bm, mat)
    o.location = T(pos)
    if axis == "x":
        o.rotation_euler = (0, math.pi / 2, 0)
    elif axis == "z":
        o.rotation_euler = (math.pi / 2, 0, 0)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def export(name):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


TURNED = [(0.022, 0), (0.02, 0.05), (0.016, 0.08), (0.02, 0.2), (0.026, 0.24), (0.02, 0.28), (0.022, 0.5), (0.03, 0.55), (0.03, 0.62), (0.03, 0.72)]

# ---------- テーブル ----------
reset()
box("Top", (1.1, 0.04, 0.8), (0, 0.74, 0), "Wood", bevel=0.012)
for sx in (-1, 1):
    box(f"ApronX{sx}", (0.03, 0.09, 0.66), (sx * 0.49, 0.675, 0), "WoodDark", bevel=0.004)
for sz in (-1, 1):
    box(f"ApronZ{sz}", (0.92, 0.09, 0.03), (0, 0.675, sz * 0.33), "WoodDark", bevel=0.004)
for x, z in [(-0.5, -0.35), (0.5, -0.35), (-0.5, 0.35), (0.5, 0.35)]:
    lathe(f"Leg{x}{z}", TURNED, (x, 0, z), "Wood")
export("kitchen_table90")

# ---------- 椅子（背は -z） ----------
reset()
box("Seat", (0.42, 0.04, 0.4), (0, 0.45, 0), "Wood", bevel=0.012)
for x, z in [(-0.18, -0.17), (0.18, -0.17), (-0.18, 0.17), (0.18, 0.17)]:
    lathe(f"Leg{x}{z}", [(0.017, 0), (0.015, 0.1), (0.02, 0.15), (0.016, 0.2), (0.019, 0.43)], (x, 0, z), "Wood", seg=12)
for z in (-0.17, 0.17):
    cyl(f"Rung{z}", 0.009, 0.36, (0, 0.16, z), "WoodDark", axis="x", seg=8)
for sx in (-1, 1):   # 背の柱（座の後ろの脚から上へ）
    lathe(f"Post{sx}", [(0.016, 0), (0.014, 0.4), (0.012, 0.52)], (sx * 0.18, 0.45, -0.18), "Wood", seg=10)
box("Crest", (0.44, 0.08, 0.035), (0, 0.95, -0.185), "Wood", bevel=0.012)
box("BackRail", (0.36, 0.03, 0.025), (0, 0.6, -0.18), "WoodDark", bevel=0.006)
for x in (-0.09, -0.03, 0.03, 0.09):
    cyl(f"Spindle{x}", 0.008, 0.3, (x, 0.765, -0.182), "Wood", axis="y", seg=8)
export("kitchen_chair90")

# ---------- 流しの台（幅 2.6、前は +z） ----------
reset()
W, D, H = 2.6, 0.6, 0.9
box("Body", (W, H - 0.08, D - 0.02), (0, 0.08 + (H - 0.08) / 2, -0.01), "Wood", bevel=0.004)
box("Toe", (W - 0.04, 0.08, D - 0.08), (0, 0.04, -0.04), "WoodDark")   # 足もとの引っ込み
n = 4
dw = (W - 0.06) / n
for i in range(n):
    x = -W / 2 + 0.03 + dw * (i + 0.5)
    box(f"Drawer{i}", (dw - 0.03, 0.14, 0.02), (x, 0.79, D / 2 - 0.01), "Wood", bevel=0.006)
    box(f"Door{i}", (dw - 0.03, 0.56, 0.02), (x, 0.42, D / 2 - 0.01), "Wood", bevel=0.006)
    box(f"Panel{i}", (dw - 0.13, 0.44, 0.01), (x, 0.42, D / 2 + 0.004), "WoodDark", bevel=0.004)   # 扉の鏡板の段
    cyl(f"Knob{i}", 0.012, 0.025, (x, 0.79, D / 2 + 0.012), "Metal", axis="z", seg=10)
    hx = x + (dw / 2 - 0.07) * (1 if i % 2 == 0 else -1)
    box(f"Pull{i}", (0.014, 0.1, 0.02), (hx, 0.6, D / 2 + 0.012), "Metal", bevel=0.005)
# 天板（流しの穴を切る）
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1.0)
bmesh.ops.scale(bm, vec=(W + 0.04, D + 0.04, 0.03), verts=bm.verts)
top = link("Top", bm, "Top")
top.location = T((0, H + 0.015, -0.01))
hole = box("Hole", (0.7, 0.2, 0.4), (0.1, H, 0.0), "Top")
m = top.modifiers.new("cut", "BOOLEAN")
m.object = hole
m.operation = "DIFFERENCE"
bpy.context.view_layer.objects.active = top
bpy.ops.object.modifier_apply(modifier="cut")
body = bpy.data.objects["Body"]
m = body.modifiers.new("cut", "BOOLEAN")
m.object = hole
m.operation = "DIFFERENCE"
hole.scale = (1.0, 1.0, 1.9)   # 槽の深さまで（Blender の z が上）
bpy.context.view_layer.objects.active = body
bpy.ops.object.modifier_apply(modifier="bevel")
bpy.ops.object.modifier_apply(modifier="cut")
bpy.data.objects.remove(hole)
box("Splash", (W + 0.04, 0.1, 0.02), (0, H + 0.08, -D / 2 + 0.0), "Top", bevel=0.004)
# 流しの槽（2つ）と蛇口
for sx in (-1, 1):
    cx = 0.1 + sx * 0.17
    box(f"BasinFloor{sx}", (0.32, 0.01, 0.36), (cx, H - 0.17, 0), "Basin")
    for wx in (-1, 1):
        box(f"BasinWallX{sx}{wx}", (0.01, 0.17, 0.36), (cx + wx * 0.16, H - 0.085, 0), "Basin")
    for wz in (-1, 1):
        box(f"BasinWallZ{sx}{wz}", (0.32, 0.17, 0.01), (cx, H - 0.085, wz * 0.18), "Basin")
    cyl(f"Drain{sx}", 0.03, 0.004, (cx, H - 0.163, 0), "Metal", axis="y", seg=12)
for wz in (-1, 1):   # 縁（真ん中は穴）
    box(f"RimZ{wz}", (0.72, 0.008, 0.02), (0.1, H + 0.034, wz * 0.2), "Basin", bevel=0.003)
for wx in (-1, 0, 1):
    box(f"RimX{wx}", (0.02, 0.008, 0.38), (0.1 + wx * 0.35 if wx else 0.1, H + 0.034, 0), "Basin", bevel=0.003)
cyl("FaucetBase", 0.025, 0.04, (0.1, H + 0.05, -0.24), "Metal", axis="y")
bm = bmesh.new()
pts = [(0.1, H + 0.07, -0.24), (0.1, H + 0.25, -0.24), (0.1, H + 0.28, -0.2), (0.1, H + 0.27, -0.1), (0.1, H + 0.22, -0.08)]
crv = bpy.data.curves.new("Spout", "CURVE")
crv.dimensions = "3D"
crv.bevel_depth = 0.012
crv.bevel_resolution = 3
sp = crv.splines.new("BEZIER")
sp.bezier_points.add(len(pts) - 1)
for bp, p in zip(sp.bezier_points, pts):
    bp.co = T(p)
    bp.handle_left_type = bp.handle_right_type = "AUTO"
co = bpy.data.objects.new("Spout", crv)
bpy.context.scene.collection.objects.link(co)
crv.materials.append(M["Metal"])
bpy.context.view_layer.objects.active = co
co.select_set(True)
bpy.ops.object.convert(target="MESH")
bm.free()
for sx in (-1, 1):
    cyl(f"Handle{sx}", 0.018, 0.05, (0.1 + sx * 0.1, H + 0.055, -0.24), "Metal", axis="y")
    box(f"Lever{sx}", (0.06, 0.012, 0.016), (0.1 + sx * 0.12, H + 0.085, -0.24), "Metal", bevel=0.004)
export("sink_counter90")

# ---------- 吊り戸棚（0.8 x 0.7 x 0.34、前は +z） ----------
reset()
box("Body", (0.8, 0.7, 0.32), (0, 0, -0.01), "Wood", bevel=0.004)
for sx in (-1, 1):
    x = sx * 0.2
    box(f"Door{sx}", (0.38, 0.66, 0.02), (x, 0, 0.16), "Wood", bevel=0.006)
    box(f"Panel{sx}", (0.28, 0.54, 0.01), (x, 0, 0.174), "WoodDark", bevel=0.004)
    box(f"Pull{sx}", (0.014, 0.1, 0.02), (sx * 0.03, -0.24, 0.182), "Metal", bevel=0.005)
box("Crown", (0.84, 0.04, 0.36), (0, 0.37, -0.005), "WoodDark", bevel=0.008)
export("wall_cabinet90")
