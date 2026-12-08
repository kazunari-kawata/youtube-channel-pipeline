"""013 の金庫の部屋の台車と鉄の棚を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08）

  python3 assets/models/vault013.py
    → cart90.glb（平台の台車。前は +X、押し手は -X の端。台の上面 0.265）
      rack90_post.glb（棚の柱：L 字の鉄の柱と台座。高さ 2.2）
      rack90_level.glb（棚の1段：前後の段付きの梁と板。長さ 1m・奥行き 0.6。Remotion で横に伸ばす。上面 y=0.015）

寸法は Scenes013a.tsx の Cart・Rack と同じ。材質の名前：Steel, Beam, Deck, Rubber, Wheel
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
    for name, color, rough, metal in [("Steel", "#7c8086", 0.5, 0.45), ("Beam", "#5d6670", 0.5, 0.4), ("Deck", "#8a8e93", 0.55, 0.35),
                                      ("Rubber", "#2a2a2a", 0.9, 0.0), ("Wheel", "#1a1a1a", 0.8, 0.0)]:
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


def tube(name, pts, r, mat, seg=10):
    """three の点を通る丸い管（角は点を増やして丸める）"""
    from mathutils import Vector
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts):
        sp.points[i].co = (*T(p), 1)
    cu.bevel_depth = r
    cu.bevel_resolution = 3
    o = bpy.data.objects.new(name + "Curve", cu)
    bpy.context.scene.collection.objects.link(o)
    # glb には曲線のまま書き出せないので、面に直す
    deps = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    bpy.data.objects.remove(o)
    m_ = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(m_)
    me.materials.clear()
    me.materials.append(M[mat])
    for poly in me.polygons:
        poly.use_smooth = True
    return m_


def export(name):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


# ---------- 台車 ----------
reset()
box("Deck", (1.2, 0.05, 0.7), (0, 0.24, 0), "Steel", bevel=0.01)
box("Mat", (1.14, 0.012, 0.64), (0, 0.271, 0), "Rubber", bevel=0.004)
for k in range(9):                                   # 滑り止めの筋（ゴムの上の低い畝）
    box(f"Rib{k}", (1.1, 0.004, 0.012), (0, 0.279, -0.28 + k * 0.07), "Rubber")
for x in (0.5, -0.5):
    for z in (0.28, -0.28):
        box(f"Fork{x}{z}", (0.05, 0.1, 0.07), (x, 0.17, z), "Steel", bevel=0.005)
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=18, radius1=0.08, radius2=0.08, depth=0.05)
        o = link(f"Wheel{x}{z}", bm, "Wheel")
        o.location = T((x, 0.09, z))
        o.rotation_euler = (0, 0, 0)          # three の z の向きの軸（Blender の -Y）
        o.rotation_euler = (math.pi / 2, 0, 0)
        for p in o.data.polygons:
            p.use_smooth = True
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=0.03, radius2=0.03, depth=0.056)
        o = link(f"Hub{x}{z}", bm, "Steel")
        o.location = T((x, 0.09, z))
        o.rotation_euler = (math.pi / 2, 0, 0)
# 押し手：角を丸めた U の字（台の後ろの端から立ち上がる）
r = 0.06
pts = [(-0.6, 0.26, -0.3), (-0.6, 1.0 - r, -0.3), (-0.6, 1.0 - r * 0.3, -0.3 + r * 0.3), (-0.6, 1.0, -0.3 + r),
       (-0.6, 1.0, 0.3 - r), (-0.6, 1.0 - r * 0.3, 0.3 - r * 0.3), (-0.6, 1.0 - r, 0.3), (-0.6, 0.26, 0.3)]
tube("Handle", pts, 0.022, "Steel")
for z in (-0.3, 0.3):
    box(f"HandleFoot{z}", (0.08, 0.03, 0.06), (-0.58, 0.27, z), "Steel")
export("cart90")

# ---------- 棚の柱（L 字の鉄の柱と台座。前後に2本で1組にしない：1本ずつ置く） ----------
reset()
box("PostA", (0.05, 2.2, 0.008), (0, 1.1, 0.021), "Steel")
box("PostB", (0.008, 2.2, 0.05), (0.021, 1.1, 0), "Steel")
box("FootPlate", (0.1, 0.012, 0.1), (0.01, 0.006, 0.01), "Steel", bevel=0.003)
box("Cap", (0.06, 0.01, 0.06), (0.005, 2.205, 0.005), "Steel")
export("rack90_post")

# ---------- 棚の1段（長さ 1m。前後に段付きの梁、間に板） ----------
reset()
for z in (-0.29, 0.29):
    box(f"Beam{z}", (1.0, 0.06, 0.03), (0, -0.02, z), "Beam", bevel=0.004)
    box(f"Step{z}", (1.0, 0.012, 0.02), (0, 0.004, z - 0.02 * (1 if z > 0 else -1)), "Beam")
box("Deck", (1.0, 0.018, 0.56), (0, 0.006, 0), "Deck")
for k in range(4):
    box(f"Support{k}", (0.03, 0.02, 0.56), (-0.375 + k * 0.25, -0.012, 0), "Beam")
export("rack90_level")
