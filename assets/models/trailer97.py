"""1990年代のトレーラーハウス（長さ 18m、幅 4.2m、壁の高さ 2.6m、床 0.7m）を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08）

  python3 assets/models/trailer97.py      # → assets/models/trailer97.glb

寸法と向きは Scenes013c.tsx の TrailerHome と同じ：中心が原点、長い向きが x、扉のある正面が +z、地面は 0。
材質の名前：Siding（Remotion で横板の模様を貼る。UV は 1m=1/2）, Stripe, Roof, Skirt, Trim, Glass（Remotion で明かり）,
Door, Wood, Metal, Tank。会社のしるし・文字は入れない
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


M = {}
for name, color, rough, metal in [("Siding", "#d9d2bf", 0.7, 0.0), ("Stripe", "#7a5a3c", 0.7, 0.0), ("Roof", "#9a9890", 0.6, 0.2),
                                  ("Skirt", "#8a8470", 0.9, 0.0), ("Trim", "#a9a59a", 0.5, 0.3), ("Glass", "#1c2228", 0.2, 0.4),
                                  ("Door", "#8c8676", 0.6, 0.0), ("Wood", "#7a6248", 0.9, 0.0), ("Metal", "#b8b6ae", 0.45, 0.4),
                                  ("Tank", "#d8d6ce", 0.5, 0.2)]:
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
    scene.collection.objects.link(o)
    me.materials.append(M[mat])
    return o


def box(name, size, pos, mat, bevel=0.0, seg=2, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(size[0], size[2], size[1]), verts=bm.verts)
    o = link(name, bm, mat)
    o.location = T(pos)
    o.rotation_euler = rot
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    return o


def cyl(name, r, h, pos, mat, axis="y", verts=24):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    o = link(name, bm, mat)
    o.location = T(pos)
    if axis == "x":
        o.rotation_euler = (0, math.pi / 2, 0)
    for p in o.data.polygons:
        p.use_smooth = True
    return o


L, W, H, BASE = 18.0, 4.2, 2.6, 0.7

# 箱（外壁は Siding。UV を 1m=1/2 で付けて、Remotion で横板の模様を貼る）
body = box("Body", (L, H, W), (0, BASE + H / 2, 0), "Siding", bevel=0.05, seg=3)
me = body.data
bm = bmesh.new()
bm.from_mesh(me)
uv = bm.loops.layers.uv.new("UVMap")
for f in bm.faces:
    n = f.normal
    for l in f.loops:
        c = l.vert.co
        x3, y3, z3 = c.x, c.z + BASE + H / 2, -c.y
        if abs(n.x) > 0.5:
            l[uv].uv = (z3 / 2, y3 / 2)
        else:
            l[uv].uv = (x3 / 2, y3 / 2)
bm.to_mesh(me)
bm.free()
# 屋根：少し山なりの金属の板（端は丸めて垂らす）
bm = bmesh.new()
nx, nz = 2, 12
grid = []
for j in range(nz + 1):
    z = -W / 2 - 0.08 + (W + 0.16) * j / nz
    y = BASE + H + 0.04 + 0.1 * (1 - (2 * z / (W + 0.16)) ** 2)
    grid.append([bm.verts.new(T((x, y, z))) for x in (-L / 2 - 0.08, L / 2 + 0.08)])
for j in range(nz):
    bm.faces.new([grid[j][0], grid[j][1], grid[j + 1][1], grid[j + 1][0]])
roof = link("Roof", bm, "Roof")
s = roof.modifiers.new("t", "SOLIDIFY")
s.thickness = 0.05
for p in roof.data.polygons:
    p.use_smooth = True
for sz in (-1, 1):
    box(f"Drip{sz}", (L + 0.16, 0.08, 0.03), (0, BASE + H + 0.02, sz * (W / 2 + 0.07)), "Metal")
# 茶色の帯（正面と裏）
for sz in (-1, 1):
    box(f"Stripe{sz}", (L - 0.02, 0.22, 0.012), (0, BASE + 0.55, sz * (W / 2 + 0.006)), "Stripe")
# 下の囲い（縦の板をすこしずつ前後させて、板張りに見せる）
for sz in (-1, 1):
    for k in range(36):
        x = -L / 2 + 0.25 + k * 0.5
        box(f"Skirt{sz}{k}", (0.49, BASE, 0.03), (x, BASE / 2, sz * (W / 2 - 0.08) + sz * (0.008 if k % 2 else 0.0)), "Skirt")
for sx in (-1, 1):
    box(f"SkirtEnd{sx}", (0.03, BASE, W - 0.16), (sx * (L / 2 - 0.08), BASE / 2, 0), "Skirt")

# 窓（枠・ガラス・上の金属のひさし）。窓の位置は TrailerHome と同じ
for k, x in enumerate((-7, -4.6, -1.2, 3.2, 6.4)):
    yc = BASE + 1.45
    box(f"Glass{k}", (1.0, 0.85, 0.02), (x, yc, W / 2 + 0.012), "Glass")
    box(f"FrameT{k}", (1.12, 0.06, 0.05), (x, yc + 0.455, W / 2 + 0.03), "Trim", bevel=0.01)
    box(f"FrameB{k}", (1.12, 0.06, 0.07), (x, yc - 0.455, W / 2 + 0.04), "Trim", bevel=0.01)
    for sx in (-1, 1):
        box(f"FrameS{k}{sx}", (0.06, 0.96, 0.05), (x + sx * 0.53, yc, W / 2 + 0.03), "Trim", bevel=0.01)
    box(f"Mullion{k}", (0.03, 0.85, 0.03), (x, yc, W / 2 + 0.03), "Trim")
    # ひさし：前へ傾いた板と両脇の三角
    aw = box(f"Awning{k}", (1.3, 0.03, 0.42), (x, yc + 0.62, W / 2 + 0.2), "Metal", bevel=0.005)
    aw.rotation_euler = (math.radians(-28), 0, 0)
    for sx in (-1, 1):
        bm = bmesh.new()
        vs = [bm.verts.new(T(p)) for p in ((x + sx * 0.65, yc + 0.72, W / 2 + 0.01), (x + sx * 0.65, yc + 0.72, W / 2 + 0.38), (x + sx * 0.65, yc + 0.52, W / 2 + 0.01))]
        bm.faces.new(vs)
        o = link(f"AwnSide{k}{sx}", bm, "Metal")
        sd = o.modifiers.new("t", "SOLIDIFY")
        sd.thickness = 0.01

# 扉（枠・小窓・取っ手）
DX = 1.0
box("Door", (0.85, 2.0, 0.03), (DX, BASE + 1.0, W / 2 + 0.015), "Door", bevel=0.008)
box("DoorGlass", (0.4, 0.35, 0.012), (DX, BASE + 1.45, W / 2 + 0.034), "Glass")
for sx in (-1, 1):
    box(f"DoorFrame{sx}", (0.06, 2.08, 0.05), (DX + sx * 0.455, BASE + 1.02, W / 2 + 0.03), "Trim")
box("DoorFrameT", (0.97, 0.06, 0.05), (DX, BASE + 2.04, W / 2 + 0.03), "Trim")
box("Knob", (0.05, 0.05, 0.05), (DX + 0.32, BASE + 0.98, W / 2 + 0.06), "Metal", bevel=0.015)
# 木の段と手すり
box("Landing", (1.4, 0.1, 0.9), (DX, 0.55, W / 2 + 0.45), "Wood", bevel=0.01)
for k, y in enumerate((0.18, 0.36)):
    box(f"Step{k}", (1.0, 0.08, 0.3), (DX, y, W / 2 + 0.95 + (1 - k) * 0.25), "Wood", bevel=0.008)
for sx in (-1, 1):
    for z in (W / 2 + 0.1, W / 2 + 0.85, W / 2 + 1.3):
        yb = 0.6 if z < W / 2 + 1.0 else 0.2
        box(f"Post{sx}{z}", (0.06, 0.95 - (0.4 if yb < 0.5 else 0.0) + (0.4 if yb < 0.5 else 0.0), 0.06), (DX + sx * 0.66, yb + 0.45, z), "Wood")
    box(f"Rail{sx}", (0.05, 0.05, 1.25), (DX + sx * 0.66, 1.42, W / 2 + 0.7), "Wood")

# 端の連結部（三角の鉄骨）とプロパンのボンベ2本
for sz in (-1, 1):
    o = box(f"Tongue{sz}", (1.6, 0.08, 0.08), (L / 2 + 0.75, 0.45, sz * 0.45), "Metal")
    o.rotation_euler = (0, sz * math.radians(16), 0)
box("Coupler", (0.2, 0.12, 0.14), (L / 2 + 1.55, 0.45, 0), "Metal")
box("Jack", (0.06, 0.45, 0.06), (L / 2 + 1.3, 0.22, 0), "Metal")
for k, z in enumerate((-0.25, 0.25)):
    cyl(f"Tank{k}", 0.18, 0.9, (L / 2 + 0.35, 0.45, z), "Tank")
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=8, radius=0.18)
    o = link(f"TankTop{k}", bm, "Tank")
    o.location = T((L / 2 + 0.35, 0.9, z))
# 窓につけるエアコン（裏の側）
box("AC", (0.65, 0.42, 0.55), (-4.6, BASE + 1.3, -W / 2 - 0.25), "Tank", bevel=0.02)

for o in scene.collection.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("→", OUT.name, f"{OUT.stat().st_size // 1024} KB")
