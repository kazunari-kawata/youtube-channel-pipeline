"""法廷の家具を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08。013 の courtroom_99 から）

  python3 assets/models/court013.py
    → judge_bench90.glb（判事の席。原点は台の真ん中の床。台 5.2 x 2.0 x 0.5、前の机は +z に 0.8、上の天板 1.72。鏡板のある木の腰板、背の高い革の椅子）
      witness_box90.glb（証言台。1.3 x 1.24 x 1.0。鏡板と手すりの縁）
      counsel_table90.glb（弁護人・検察の机。2.2 x 0.9、天板の上 0.79。両端の板の脚と幕板）
      court_chair90.glb（革の肘掛け椅子。座 0.52、背は -z）

向きは Remotion（three）、地面は 0。材質：Wood, WoodDark, Leather, Metal（色は Remotion で替えられる）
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
    for name, color, rough, metal in [("Wood", "#7a5232", 0.55, 0), ("WoodDark", "#5c3c22", 0.55, 0), ("Leather", "#3a2a22", 0.6, 0),
                                      ("Metal", "#8a7a5a", 0.4, 0.6)]:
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




def cushion(name, size, pos, mat, rx=0.0, bevel=0.03):
    o = box(name, size, pos, mat, bevel=bevel)
    o.modifiers["bevel"].segments = 4
    o.rotation_euler = (rx, 0, 0)
    for f in o.data.polygons:
        f.use_smooth = True
    return o


def panels_front(prefix, w, h, x0, y0, z, n, mat="WoodDark", m=0.08):
    """+z を向く面に、横に n 枚の鏡板（一段出した板と縁）"""
    pw = (w - m * (n + 1)) / n
    for i in range(n):
        x = x0 - w / 2 + m + pw / 2 + i * (pw + m)
        box(f"{prefix}P{i}", (pw, h - 2 * m, 0.02), (x, y0, z + 0.01), mat, bevel=0.008)
        box(f"{prefix}Q{i}", (pw - 0.06, h - 2 * m - 0.06, 0.012), (x, y0, z + 0.024), mat, bevel=0.006)


def panels_side(prefix, d, h, x, y0, z0, n, sx, mat="WoodDark", m=0.08):
    """±x を向く面に n 枚の鏡板"""
    pw = (d - m * (n + 1)) / n
    for i in range(n):
        z = z0 - d / 2 + m + pw / 2 + i * (pw + m)
        box(f"{prefix}P{i}", (0.02, h - 2 * m, pw), (x + sx * 0.01, y0, z), mat, bevel=0.008)


# ---------- 判事の席 ----------
reset()
box("Platform", (5.2, 0.5, 2.0), (0, 0.25, 0), "Wood", bevel=0.01)
box("Step", (5.24, 0.06, 2.04), (0, 0.5, 0), "WoodDark", bevel=0.01)
box("Front", (4.2, 1.2, 0.5), (0, 1.1, 0.8), "Wood", bevel=0.012)
panels_front("F", 4.2, 1.2, 0, 1.1, 1.05, 5)
panels_front("Pl", 5.2, 0.5, 0, 0.25, 1.0, 6, m=0.06)
for sx in (-1, 1):
    panels_side(f"S{sx}", 0.5, 1.2, sx * 2.1, 1.1, 0.8, 1, sx)
box("Top", (4.4, 0.06, 0.7), (0, 1.72, 0.7), "WoodDark", bevel=0.015)
box("Cornice", (4.3, 0.08, 0.56), (0, 1.67, 0.8), "Wood", bevel=0.01)
box("Writing", (4.0, 0.04, 0.5), (0, 1.3, 0.45), "Wood", bevel=0.008)   # 判事の手もとの低い机（前の板の内側）
# 背の高い革の椅子
cushion("ChairBack", (0.72, 1.0, 0.16), (0, 1.55, -0.42), "Leather", rx=-0.08, bevel=0.06)
cushion("ChairSeat", (0.66, 0.14, 0.6), (0, 1.0, -0.15), "Leather", bevel=0.05)
for sx in (-1, 1):
    cushion(f"ChairArm{sx}", (0.1, 0.1, 0.5), (sx * 0.38, 1.22, -0.15), "Leather", bevel=0.04)
    box(f"ChairArmPost{sx}", (0.06, 0.2, 0.06), (sx * 0.38, 1.1, 0.02), "Metal", bevel=0.01)
cyl("ChairColumn", 0.035, 0.36, (0, 0.74, -0.15), "Metal", axis="y")
for i in range(5):
    a = 2 * math.pi * i / 5
    leg = box(f"ChairLeg{i}", (0.06, 0.04, 0.34), (math.sin(a) * 0.17, 0.56, -0.15 + math.cos(a) * 0.17), "Metal", bevel=0.01)
    leg.rotation_euler = (0, 0, a)
export("judge_bench90")

# ---------- 証言台 ----------
reset()
box("Body", (1.3, 1.16, 1.0), (0, 0.58, 0), "Wood", bevel=0.01)
box("Cap", (1.38, 0.06, 1.08), (0, 1.19, 0), "WoodDark", bevel=0.015)
box("Base", (1.36, 0.1, 1.06), (0, 0.05, 0), "WoodDark", bevel=0.01)
panels_front("F", 1.3, 1.0, 0, 0.63, 0.5, 2)
for sx in (-1, 1):
    panels_side(f"S{sx}", 1.0, 1.0, sx * 0.65, 0.63, 0, 2, sx)
export("witness_box90")

# ---------- 弁護人・検察の机 ----------
reset()
box("Top", (2.2, 0.06, 0.9), (0, 0.76, 0), "Wood", bevel=0.015)
box("Apron", (1.9, 0.14, 0.03), (0, 0.66, 0.38), "WoodDark", bevel=0.006)
box("Modesty", (1.84, 0.42, 0.025), (0, 0.48, -0.36), "WoodDark", bevel=0.006)   # 奥の幕板
for sx in (-1, 1):
    box(f"End{sx}", (0.07, 0.73, 0.8), (sx * 0.95, 0.365, 0), "Wood", bevel=0.012)
    box(f"EndPanel{sx}", (0.02, 0.55, 0.62), (sx * 0.95 + sx * 0.04, 0.38, 0), "WoodDark", bevel=0.006)
    box(f"Foot{sx}", (0.1, 0.04, 0.86), (sx * 0.95, 0.02, 0), "WoodDark", bevel=0.01)
export("counsel_table90")

# ---------- 革の肘掛け椅子（背は -z） ----------
reset()
cushion("Seat", (0.5, 0.1, 0.48), (0, 0.48, 0.02), "Leather", bevel=0.04)
cushion("Back", (0.5, 0.62, 0.1), (0, 0.86, -0.22), "Leather", rx=0.1, bevel=0.045)
for sx in (-1, 1):
    cushion(f"Arm{sx}", (0.07, 0.06, 0.36), (sx * 0.28, 0.68, 0.0), "Leather", bevel=0.025)
    box(f"ArmPost{sx}", (0.04, 0.2, 0.04), (sx * 0.28, 0.57, 0.12), "Metal", bevel=0.01)
cyl("Column", 0.03, 0.3, (0, 0.27, 0), "Metal", axis="y")
for i in range(5):
    a = 2 * math.pi * i / 5
    leg = box(f"Leg{i}", (0.05, 0.035, 0.3), (math.sin(a) * 0.15, 0.08, math.cos(a) * 0.15), "Metal", bevel=0.01)
    leg.rotation_euler = (0, 0, a)
export("court_chair90")
