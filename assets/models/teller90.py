"""銀行の窓口のカウンター1区画（幅 1.5m）を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08。013 の銀行）

  python3 assets/models/teller90.py      # → assets/models/teller90.glb, teller90_post.glb

形：木の腰板（枠と一段高い鏡板、下の幅木）、大理石の天板、ガラスの仕切りとその上の真ちゅうの横木。
区画の左の端に真ちゅうの柱（右の端の柱は隣の区画のもの。並びの最後は teller90_post.glb を置く）。
向き：Remotion（three）で、区画の左の端が x=0、右が x=1.5、客の側（前）が +z。カウンターの前の面が z=0、奥は z=-0.6。地面は 0。
材質の名前：Wood, WoodPanel, Base, Marble, Brass, Glass（Glass は Remotion の側で透明にする）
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
    for name, color, rough, metal in [
        ("Wood", "#6a4a32", 0.55, 0.0), ("WoodPanel", "#7a573c", 0.5, 0.0), ("Base", "#3a2a1e", 0.6, 0.0),
        ("Marble", "#d6cfc2", 0.28, 0.0), ("Brass", "#a8894f", 0.35, 0.5), ("Glass", "#cfdde2", 0.05, 0.3),
    ]:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*srgb(color), 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        M[name] = m


def box(name, size, loc, mat, bevel=0.0, seg=2):
    """loc と size は three の向き（x, 高さ, z）で受けて、Blender（x, -z, 高さ）に直す"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(size[0], size[2], size[1]), verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = (loc[0], -loc[2], loc[1])
    me.materials.append(M[mat])
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    return o


def cyl(name, r, h, loc, mat, verts=24):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = (loc[0], -loc[2], loc[1])
    me.materials.append(M[mat])
    for p in me.polygons:
        p.use_smooth = True
    return o


def sphere(name, r, loc, mat):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=r)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = (loc[0], -loc[2], loc[1])
    me.materials.append(M[mat])
    for p in me.polygons:
        p.use_smooth = True
    return o


def post(x):
    """真ちゅうの柱（台座・柱・上の玉）。カウンターの奥寄り（z=-0.5）"""
    cyl(f"PostBase{x}", 0.04, 0.03, (x, 1.095, -0.5), "Brass")
    cyl(f"Post{x}", 0.022, 0.66, (x, 1.42, -0.5), "Brass")
    sphere(f"PostCap{x}", 0.032, (x, 1.77, -0.5), "Brass")


def export(name):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


# ---------- 1区画 ----------
reset()
S = 1.5
box("Body", (S, 1.0, 0.58), (S / 2, 0.54, -0.31), "Wood")
box("Plinth", (S, 0.1, 0.56), (S / 2, 0.05, -0.29), "Base")                    # 下の幅木（少し引っ込める）
# 腰板：枠（外の木）と一段高い鏡板、上下の細い繰形
box("FrameTop", (S, 0.06, 0.03), (S / 2, 0.97, 0.0), "Wood", bevel=0.008)
box("FrameBot", (S, 0.06, 0.03), (S / 2, 0.15, 0.0), "Wood", bevel=0.008)
for x in (0.04, S - 0.04):
    box(f"Stile{x}", (0.08, 0.82, 0.03), (x, 0.56, 0.0), "Wood", bevel=0.008)
box("Panel", (S - 0.3, 0.62, 0.02), (S / 2, 0.56, 0.012), "WoodPanel", bevel=0.02, seg=3)
box("PanelMold", (S - 0.22, 0.7, 0.012), (S / 2, 0.56, 0.003), "Base", bevel=0.004)
# 天板：大理石（前へ張り出し、角を丸める）
box("Top", (S + 0.002, 0.045, 0.7), (S / 2, 1.06, -0.3), "Marble", bevel=0.012, seg=3)
box("TopEdge", (S + 0.002, 0.02, 0.02), (S / 2, 1.03, 0.045), "Base", bevel=0.005)
# ガラスの仕切り（柱の間）と上の真ちゅうの横木、下の細い金具
box("Glass", (S - 0.05, 0.54, 0.008), (S / 2, 1.5, -0.5), "Glass")
box("Rail", (S, 0.035, 0.045), (S / 2, 1.785, -0.5), "Brass", bevel=0.01)
box("Sill", (S - 0.05, 0.02, 0.04), (S / 2, 1.235, -0.5), "Brass", bevel=0.005)
# 窓口のくぐり（ガラスの下の半月の切り欠きの代わりに、天板の上の低い受け皿）
box("Tray", (0.36, 0.012, 0.16), (S / 2, 1.088, -0.48), "Brass", bevel=0.004)
post(0.0)
export("teller90")

# ---------- 並びの最後の柱 ----------
reset()
post(0.0)
export("teller90_post")
