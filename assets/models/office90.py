"""1990年代の事務所の小道具を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08。013 の FBI の事務所から）

  python3 assets/models/office90.py   # → assets/models/steel_desk90.glb, computer90.glb, keyboard90.glb

寸法と向きは、いままでのコードの部品（Scenes013b.tsx の SteelDesk・Computer97）に合わせる。
Remotion（three）の前（+z）は、Blender では -Y。地面は 0。しるし・文字・実在の型の名前は入れない。
材質の名前：Top, Steel, Trim, Chrome, Shell, Screen, ScreenFrame, Key, Dark（Screen は Remotion の側で画面の絵と光を付ける）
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
        ("Top", "#b8ae98", 0.6, 0.0), ("Steel", "#7b7f7a", 0.5, 0.3), ("Trim", "#3a3b3c", 0.6, 0.1),
        ("Chrome", "#c4c6c1", 0.3, 0.6), ("Shell", "#cfc6ad", 0.55, 0.0), ("Screen", "#1c1f22", 0.25, 0.0),
        ("ScreenFrame", "#2a2926", 0.6, 0.0), ("Key", "#d8d0b9", 0.6, 0.0), ("Dark", "#3a3833", 0.8, 0.0),
        ("SteelLight", "#868a85", 0.45, 0.3),
    ]:
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = (*srgb(color), 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        M[name] = m


def box(name, size, loc, mat, bevel=0.0, seg=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    me.materials.append(M[mat])
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
        m.limit_method = "ANGLE"
    return o


def cyl(name, r1, r2, depth, loc, mat, verts=32, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r1, radius2=r2, depth=depth)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    me.materials.append(M[mat])
    for p in me.polygons:
        p.use_smooth = True
    return o


def export(name):
    for o in bpy.context.scene.objects:
        o.select_set(True)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


# ---------- 鉄の事務机（幅 1.5m、奥行き 0.76m、天板の上面 0.758m。右に引き出しの袖） ----------
reset()
W = 1.5
box("TopTrim", (W + 0.006, 0.766, 0.028), (0, 0, 0.731), "Trim", bevel=0.006)          # 天板の縁のゴム
box("Top", (W - 0.01, 0.75, 0.02), (0, 0, 0.748), "Top", bevel=0.003)                 # 化粧板（上面 0.758）
PX = W / 2 - 0.24
box("Pedestal", (0.44, 0.70, 0.70), (PX, 0, 0.37), "Steel", bevel=0.006)
box("Kick", (0.40, 0.62, 0.05), (PX, 0.02, 0.025), "Trim")
for k, (z0, z1) in enumerate([(0.53, 0.705), (0.34, 0.515), (0.065, 0.325)]):
    zc = (z0 + z1) / 2
    box(f"Drawer{k}", (0.42, 0.014, z1 - z0), (PX, -0.357, zc), "SteelLight", bevel=0.004)
    box(f"Pull{k}", (0.15, 0.012, 0.016), (PX, -0.378, z1 - 0.035), "Chrome", bevel=0.003)
    for sx in (-0.065, 0.065):
        box(f"Post{k}{sx}", (0.012, 0.02, 0.012), (PX + sx, -0.37, z1 - 0.035), "Chrome")
    box(f"Label{k}", (0.07, 0.006, 0.03), (PX, -0.366, z1 - 0.07), "Chrome", bevel=0.002)   # 名札の枠（文字なし）
box("SidePanel", (0.04, 0.70, 0.70), (-W / 2 + 0.03, 0, 0.37), "Steel", bevel=0.006)
box("Modesty", (W - 0.5, 0.02, 0.56), (-0.2, 0.33, 0.44), "Steel", bevel=0.004)
box("CenterDrawer", (W - 0.56, 0.014, 0.05), (-0.23, -0.357, 0.69), "SteelLight", bevel=0.003)
box("CenterPull", (0.18, 0.01, 0.012), (-0.23, -0.367, 0.685), "Dark", bevel=0.002)
for x in (-W / 2 + 0.03, PX - 0.2, PX + 0.2):
    for y in (-0.33, 0.33):
        box(f"Foot{x}{y}", (0.04, 0.04, 0.012), (x, y, 0.006), "Trim")
export("steel_desk90")

# ---------- ブラウン管とパソコンの本体（前は -Y。本体の底が 0） ----------
reset()
box("Case", (0.44, 0.40, 0.13), (0, 0, 0.065), "Shell", bevel=0.008)
box("BayPanel", (0.16, 0.006, 0.05), (-0.08, -0.202, 0.08), "Shell", bevel=0.002)
box("Floppy", (0.1, 0.004, 0.012), (0.1, -0.203, 0.08), "Dark")
box("FloppyBtn", (0.016, 0.006, 0.008), (0.16, -0.203, 0.06), "Shell")
box("Power", (0.03, 0.008, 0.02), (0.17, -0.203, 0.03), "Key", bevel=0.003)
for k in range(5):
    box(f"Vent{k}", (0.12, 0.004, 0.004), (-0.08, -0.2025, 0.03 + k * 0.007), "Dark")
# 画面の台（回る台）
cyl("Swivel", 0.14, 0.12, 0.04, (0, 0.02, 0.15), "Shell")
# 前の枠（角を丸めた箱）と、後ろへ細くなる箱
box("Bezel", (0.40, 0.10, 0.36), (0, -0.04, 0.36), "Shell", bevel=0.02, seg=3)
bm = bmesh.new()
f_ = [bm.verts.new(v) for v in [(-0.17, 0.0, 0.20), (0.17, 0.0, 0.20), (0.17, 0.0, 0.52), (-0.17, 0.0, 0.52)]]
b_ = [bm.verts.new(v) for v in [(-0.11, 0.29, 0.25), (0.11, 0.29, 0.25), (0.11, 0.29, 0.47), (-0.11, 0.29, 0.47)]]
for i in range(4):
    j = (i + 1) % 4
    bm.faces.new([f_[i], f_[j], b_[j], b_[i]])
bm.faces.new(list(reversed(f_)))
bm.faces.new(b_)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("Hood")
bm.to_mesh(me)
bm.free()
hood = bpy.data.objects.new("Hood", me)
bpy.context.scene.collection.objects.link(hood)
me.materials.append(M["Shell"])
bv = hood.modifiers.new("bevel", "BEVEL")
bv.width = 0.012
bv.segments = 2
for k in range(6):
    box(f"HoodVent{k}", (0.16, 0.012, 0.003), (0, 0.08 + k * 0.03, 0.517 - k * 0.008), "Dark")
# 画面のくぼみと、少しふくらんだ画面（Screen）
box("ScreenFrame", (0.34, 0.006, 0.27), (0, -0.088, 0.37), "ScreenFrame", bevel=0.004)
bm = bmesh.new()
nx, nz = 12, 10
grid = []
for j in range(nz + 1):
    row = []
    for i in range(nx + 1):
        u, v = i / nx - 0.5, j / nz - 0.5
        bulge = 0.008 * (1 - (2 * u) ** 2) * (1 - (2 * v) ** 2)
        row.append(bm.verts.new((u * 0.31, -0.092 - bulge, 0.37 + v * 0.24)))
    grid.append(row)
for j in range(nz):
    for i in range(nx):
        bm.faces.new([grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]])
uv = bm.loops.layers.uv.new("UVMap")
for f in bm.faces:
    for l in f.loops:
        l[uv].uv = (l.vert.co.x / 0.31 + 0.5, (l.vert.co.z - 0.37) / 0.24 + 0.5)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("Screen")
bm.to_mesh(me)
bm.free()
sc = bpy.data.objects.new("Screen", me)
bpy.context.scene.collection.objects.link(sc)
me.materials.append(M["Screen"])
for p in me.polygons:
    p.use_smooth = True
# 正面の下の小さなつまみ（文字なし）
for k, x in enumerate((0.1, 0.13, 0.16)):
    cyl(f"Knob{k}", 0.008, 0.008, 0.008, (x, -0.092, 0.205), "Dark", verts=12, rot=(math.pi / 2, 0, 0))
export("computer90")

# ---------- キーボード（前は -Y。底が 0、中心が原点。奥が少し高い） ----------
reset()
bm = bmesh.new()
pts = [(-0.23, -0.085, 0.0), (0.23, -0.085, 0.0), (0.23, 0.085, 0.0), (-0.23, 0.085, 0.0),
       (-0.23, -0.085, 0.018), (0.23, -0.085, 0.018), (0.23, 0.085, 0.034), (-0.23, 0.085, 0.034)]
v = [bm.verts.new(p) for p in pts]
for q in [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)]:
    bm.faces.new([v[i] for i in q])
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
me = bpy.data.meshes.new("KbBase")
bm.to_mesh(me)
bm.free()
kb = bpy.data.objects.new("KbBase", me)
bpy.context.scene.collection.objects.link(kb)
me.materials.append(M["Shell"])
bv = kb.modifiers.new("bevel", "BEVEL")
bv.width = 0.004
bv.segments = 2
# キー：5段。左の大きな区画、右に矢印と数字の区画（1つの面にまとめる）
bm = bmesh.new()
KS = 0.0175


def key(x, y, w=1.0):
    t = 0.018 + (y + 0.085) / 0.17 * 0.016
    bmesh.ops.create_cube(bm, size=1.0, matrix=__import__("mathutils").Matrix.LocRotScale(
        (x, y, t + 0.004), None, (KS * w - 0.003, KS - 0.003, 0.008)))


for r in range(5):
    y = -0.06 + r * 0.021
    x = -0.215
    widths = [1.5] + [1.0] * 11 + [1.5] if r < 4 else [1.3, 1.3, 6.5, 1.3, 1.3]
    if r == 0:
        widths = [1.3, 1.3, 7.2, 1.3, 1.3]
    for wk in widths:
        key(x + KS * wk / 2, y, wk)
        x += KS * wk
    for c in range(3 if r in (0, 3, 4) else 0):
        key(0.06 + c * KS, y)
    for c in range(4):
        key(0.135 + c * KS, y)
me = bpy.data.meshes.new("Keys")
bm.to_mesh(me)
bm.free()
keys = bpy.data.objects.new("Keys", me)
bpy.context.scene.collection.objects.link(keys)
me.materials.append(M["Key"])
export("keyboard90")
