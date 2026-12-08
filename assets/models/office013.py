"""事務所の家具を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08。013 の事務所・休憩室から）

  python3 assets/models/office013.py
    → swivel_chair90.glb（事務の回転椅子。座の上 0.53、背は -z の側。5本脚の台とキャスター。布は Fabric）
      stack_chair90.glb（休憩室の椅子。4本脚の鉄パイプと布の座・背。背は -z）
      break_table90.glb（0.8 角、天板の上 0.76。真ん中の1本脚と丸い台）
      vault_door90.glb（金庫の扉。幅 1.8・高さ 2.34。前は +z。枠と厚い扉、ちょうつがい、縦の取っ手。鍵・時計・警報は描かない）

向きは Remotion（three）、地面は 0。材質：Fabric, Metal, Plastic, Top, Steel, SteelDark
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
    for name, color, rough, metal in [("Fabric", "#34363a", 0.85, 0), ("Metal", "#7a7c80", 0.45, 0.6), ("Plastic", "#26272a", 0.55, 0),
                                      ("Top", "#c8c0ae", 0.5, 0), ("Steel", "#8d9194", 0.42, 0.35), ("SteelDark", "#4a4d50", 0.5, 0.4)]:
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


# ---------- 回転椅子 ----------
reset()
cushion("Seat", (0.48, 0.08, 0.46), (0, 0.49, 0.02), "Fabric", bevel=0.035)
box("SeatPan", (0.42, 0.03, 0.4), (0, 0.44, 0.02), "Plastic", bevel=0.01)
cushion("Back", (0.44, 0.48, 0.07), (0, 0.86, -0.22), "Fabric", rx=0.12, bevel=0.03)
box("BackShell", (0.4, 0.42, 0.02), (0, 0.86, -0.262), "Plastic", bevel=0.008).rotation_euler = (0.12, 0, 0)
box("Spine", (0.06, 0.3, 0.03), (0, 0.6, -0.22), "Plastic", bevel=0.01)
box("SpineFoot", (0.06, 0.03, 0.22), (0, 0.45, -0.12), "Plastic", bevel=0.01)
cyl("Column", 0.028, 0.3, (0, 0.27, 0), "Metal", axis="y", seg=14)
cyl("Hub", 0.05, 0.06, (0, 0.11, 0), "Plastic", axis="y", seg=14)
for i in range(5):
    a = 2 * math.pi * i / 5
    leg = box(f"Leg{i}", (0.05, 0.035, 0.3), (math.sin(a) * 0.15, 0.09, math.cos(a) * 0.15), "Plastic", bevel=0.01)
    leg.rotation_euler = (0, 0, a)
    cyl(f"Wheel{i}", 0.03, 0.03, (math.sin(a) * 0.29, 0.03, math.cos(a) * 0.29), "Plastic", axis="x", seg=12).rotation_euler = (0, math.pi / 2, a)
export("swivel_chair90")

# ---------- 休憩室の椅子 ----------
reset()
cushion("Seat", (0.44, 0.06, 0.42), (0, 0.5, 0.02), "Fabric", bevel=0.025)
cushion("Back", (0.42, 0.28, 0.05), (0, 0.83, -0.2), "Fabric", rx=0.1, bevel=0.02)
for sx in (-1, 1):
    x = sx * 0.2
    for z in (-0.17, 0.2):
        cyl(f"Leg{sx}{z}", 0.016, 0.47, (x, 0.235, z), "Metal", axis="y", seg=10)
    cyl(f"Rail{sx}", 0.014, 0.4, (x, 0.46, 0.015), "Metal", axis="z", seg=10)
    p = cyl(f"BackPost{sx}", 0.014, 0.5, (x, 0.71, -0.19), "Metal", axis="y", seg=10)
    p.rotation_euler = (-0.1, 0, 0)
cyl("Stretcher", 0.012, 0.4, (0, 0.15, -0.17), "Metal", axis="x", seg=8)
export("stack_chair90")

# ---------- 休憩室の机 ----------
reset()
box("Top", (0.8, 0.035, 0.8), (0, 0.742, 0), "Top", bevel=0.012)
box("Edge", (0.81, 0.02, 0.81), (0, 0.716, 0), "Plastic", bevel=0.006)
cyl("Column", 0.04, 0.66, (0, 0.38, 0), "Metal", axis="y", seg=16)
lathe("Base", [(0.0, 0.0), (0.3, 0.0), (0.3, 0.015), (0.22, 0.035), (0.06, 0.06), (0.0, 0.06)], (0, 0, 0), "Metal", seg=28)
box("Spider", (0.4, 0.03, 0.05), (0, 0.7, 0), "Metal")
box("Spider2", (0.05, 0.03, 0.4), (0, 0.7, 0), "Metal")
export("break_table90")

# ---------- 金庫の扉 ----------
reset()
box("Frame", (1.8, 2.34, 0.06), (0, 1.17, 0.03), "SteelDark", bevel=0.01)
box("Jamb", (1.5, 2.2, 0.08), (0, 1.1, 0.06), "SteelDark", bevel=0.02)
box("Door", (1.36, 2.08, 0.12), (0, 1.1, 0.12), "Steel", bevel=0.025)
box("Inset", (1.16, 1.88, 0.02), (0, 1.1, 0.185), "Steel", bevel=0.012)   # 扉の面の一段高い板
for y in (0.55, 1.65):
    box(f"Band{y}", (1.2, 0.04, 0.012), (0, y, 0.198), "SteelDark", bevel=0.004)
for y in (0.45, 1.1, 1.75):
    cyl(f"Hinge{y}", 0.05, 0.26, (-0.72, y, 0.16), "SteelDark", axis="y", seg=18)
    cyl(f"HingeCap{y}", 0.055, 0.02, (-0.72, y + 0.14, 0.16), "SteelDark", axis="y", seg=18)
cyl("Handle", 0.025, 0.5, (0.5, 1.1, 0.27), "SteelDark", axis="y", seg=14)
for y in (0.88, 1.32):
    cyl(f"HandlePost{y}", 0.02, 0.09, (0.5, y, 0.23), "SteelDark", axis="z", seg=12)
    cyl(f"HandleRose{y}", 0.04, 0.012, (0.5, y, 0.198), "SteelDark", axis="z", seg=16)
export("vault_door90")
