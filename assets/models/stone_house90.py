"""013 の石造りの家（2階建ての本体と右の平屋の棟）の屋根と飾りを Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08）

  python3 assets/models/stone_house90.py      # → assets/models/stone_house90.glb

外壁（石の模様の板）・窓・扉・柱・石段は Scenes013d.tsx の StoneHouse のまま。ここで作るのは：
軒の出た切妻の屋根（本体・棟・玄関）、破風の石の三角壁、軒の白い鼻隠しと破風板、角の隅石、土台の帯、
窓の石の台と楣、雨戸、煙突（石と笠）。実在の家に似せない（F-016）。
座標は Remotion（three）で書く：正面は +z、本体の正面の壁が z=5、地面は 0。材質の名前：Roof, Stone（Remotion で石の模様を貼る。
UV は 1m=1/1.4）, Trim, Quoin, Plinth, Shutter, Sill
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
for name, color, rough in [("Roof", "#3c3e44", 0.85), ("Stone", "#8d8676", 0.9), ("Trim", "#e6e2d8", 0.6),
                           ("Quoin", "#a39a88", 0.85), ("Plinth", "#6f6a60", 0.9), ("Shutter", "#2f4134", 0.6),
                           ("Sill", "#b9b1a1", 0.8)]:
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    M[name] = m


def T(p):
    """three の (x, y, z) → Blender (x, -z, y)"""
    return (p[0], -p[2], p[1])


def link(name, bm, mat):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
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


def poly(name, pts, mat, thick=0.0, uv_axes=None):
    """three の座標の多角形（板）。uv_axes=(i, j)：UV に使う three の軸（石の模様を 1.4m ごとに）"""
    bm = bmesh.new()
    vs = [bm.verts.new(T(p)) for p in pts]
    f = bm.faces.new(vs)
    if thick:
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        n = f.normal.copy()
        bmesh.ops.translate(bm, vec=-n * thick, verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    if uv_axes:
        uv = bm.loops.layers.uv.new("UVMap")
        for fa in bm.faces:
            for l in fa.loops:
                c3 = (l.vert.co.x, l.vert.co.z, -l.vert.co.y)
                l[uv].uv = (c3[uv_axes[0]] / 1.4, c3[uv_axes[1]] / 1.4)
    return link(name, bm, mat)


def gable_roof(name, cx, cz, y0, length, depth, h, over_eave=0.45, over_gable=0.35, along="x", front_gable=False):
    """切妻の屋根：2枚の屋根板（厚み 0.16）、軒の鼻隠し、破風板、棟の笠"""
    hl = length / 2 + over_gable
    hd = depth / 2
    slope = math.atan2(h, hd)
    ext = over_eave / math.cos(slope)
    for s in (-1, 1):
        # 屋根板の4つの角（軒の先は壁より over_eave 外、少し下がる）
        e_out = hd + over_eave
        e_y = y0 - over_eave * math.tan(slope)
        if along == "x":
            pts = [(cx - hl, e_y, cz + s * e_out), (cx + hl, e_y, cz + s * e_out), (cx + hl, y0 + h, cz), (cx - hl, y0 + h, cz)]
        else:
            pts = [(cx + s * e_out, e_y, cz - hl), (cx + s * e_out, e_y, cz + hl), (cx, y0 + h, cz + hl), (cx, y0 + h, cz - hl)]
        o = poly(f"{name}Roof{s}", [(p[0], p[1] + 0.16, p[2]) for p in pts], "Roof", thick=0.16)
        # 軒の鼻隠し（白い板）
        if along == "x":
            box(f"{name}Fascia{s}", (2 * hl, 0.2, 0.05), (cx, e_y + 0.06, cz + s * (e_out + 0.02)), "Trim")
        else:
            box(f"{name}Fascia{s}", (0.05, 0.2, 2 * hl), (cx + s * (e_out + 0.02), e_y + 0.06, cz), "Trim")
    # 破風板（白い板を斜めに）と石の三角壁
    for g in (-1, 1):
        for s in (-1, 1):
            L = math.hypot(hd + over_eave, h + over_eave * math.tan(slope))
            if along == "x":
                x = cx + g * (hl + 0.02)
                mid = (x, y0 + h / 2 + 0.05 - over_eave * math.tan(slope) / 2, cz + s * (hd + over_eave) / 2)
                o = box(f"{name}Rake{g}{s}", (0.06, 0.22, L), mid, "Trim")
                o.rotation_euler = (s * slope, 0, 0)
            else:
                z = cz + g * (hl + 0.02)
                mid = (cx + s * (hd + over_eave) / 2, y0 + h / 2 + 0.05 - over_eave * math.tan(slope) / 2, z)
                o = box(f"{name}Rake{g}{s}", (L, 0.22, 0.06), mid, "Trim")
                o.rotation_euler = (0, s * slope, 0)
        if along == "x":
            x = cx + g * length / 2
            poly(f"{name}Gable{g}", [(x, y0, cz - hd), (x, y0, cz + hd), (x, y0 + h, cz)], "Stone", thick=0.3, uv_axes=(2, 1))
        elif front_gable:
            z = cz + g * length / 2
            poly(f"{name}Gable{g}", [(cx - hd, y0, z), (cx + hd, y0, z), (cx, y0 + h, z)], "Trim", thick=0.08)
    # 棟の笠
    if along == "x":
        box(f"{name}Ridge", (2 * hl + 0.02, 0.1, 0.24), (cx, y0 + h + 0.2, cz), "Roof", bevel=0.03)
    else:
        box(f"{name}Ridge", (0.24, 0.1, 2 * hl + 0.02), (cx, y0 + h + 0.2, cz), "Roof", bevel=0.03)


# ---------- 屋根 ----------
gable_roof("Main", 0, 0, 7.0, 14, 10, 3.6)
gable_roof("Wing", 10, -0.5, 4.2, 6, 8, 2.4, over_gable=0.3)
# 玄関：正面へ向いた切妻（棟は z の向き。壁 z=5 から柱 z=7.3 の先まで）
gable_roof("Porch", 0, 6.3, 3.0, 2.8, 3.2, 1.0, over_eave=0.25, over_gable=0.25, along="z", front_gable=True)
box("PorchBeam", (3.0, 0.24, 0.2), (0, 2.95, 7.45), "Trim")

# ---------- 軒の下の帯、土台の帯、角の隅石 ----------
box("Frieze", (14.02, 0.28, 0.06), (0, 6.82, 5.03), "Trim")
box("WingFrieze", (6.02, 0.24, 0.06), (10, 4.04, 3.53), "Trim")
for (x0, x1, z) in ((-7, 7, 5.0), (7, 13, 3.5)):
    box(f"Plinth{z}", (x1 - x0 + 0.12, 0.5, 0.1), ((x0 + x1) / 2, 0.25, z + 0.04), "Plinth", bevel=0.02)
for x in (-7, 7):
    box(f"PlinthSide{x}", (0.1, 0.5, 10.12), (x + (0.04 if x > 0 else -0.04), 0.25, 0), "Plinth", bevel=0.02)
box("PlinthWingSide", (0.1, 0.5, 8.12), (13.04, 0.25, -0.5), "Plinth", bevel=0.02)
for (x, z, top) in ((-7, 5, 7.0), (7, 5, 7.0), (13, 3.5, 4.2)):
    k = 0
    y = 0.5
    while y + 0.32 < top:
        long_ = k % 2 == 0
        sx = 1 if x > 0 else -1
        box(f"QuoinF{x}{k}", (0.55 if long_ else 0.32, 0.3, 0.05), (x - sx * ((0.55 if long_ else 0.32) / 2 - 0.02), y + 0.15, z + 0.025), "Quoin", bevel=0.012)
        box(f"QuoinS{x}{k}", (0.05, 0.3, 0.32 if long_ else 0.55), (x + sx * 0.025, y + 0.15, z - ((0.32 if long_ else 0.55) / 2 - 0.02)), "Quoin", bevel=0.012)
        y += 0.34
        k += 1

# ---------- 窓の台・楣・雨戸（窓の位置は StoneHouse と同じ） ----------
wins = [(x, 5.1, 5.0, 1.5) for x in (-5.2, -2.6, 0, 2.6, 5.2)] + [(x, 1.9, 5.0, 1.7) for x in (-5.2, -2.6, 2.6, 5.2)] + [(x, 1.9, 3.5, 1.5) for x in (8.6, 11.4)]
for k, (x, y, z, h) in enumerate(wins):
    box(f"Sill{k}", (1.4, 0.09, 0.16), (x, y - h / 2 - 0.16, z + 0.08), "Sill", bevel=0.015)
    box(f"Lintel{k}", (1.4, 0.2, 0.06), (x, y + h / 2 + 0.2, z + 0.03), "Sill", bevel=0.012)
    for s in (-1, 1):
        box(f"Shutter{k}{s}", (0.42, h + 0.16, 0.04), (x + s * 0.83, y, z + 0.05), "Shutter", bevel=0.008)
        for j, (yy, hh) in enumerate(((y + (h + 0.16) / 4, (h + 0.16) / 2 - 0.16), (y - (h + 0.16) / 4, (h + 0.16) / 2 - 0.16))):
            box(f"ShutterPanel{k}{s}{j}", (0.3, hh, 0.012), (x + s * 0.83, yy, z + 0.074), "Shutter", bevel=0.004)

# ---------- 煙突 ----------
poly("Chimney", [(-5.8, 7.0, -0.9), (-4.6, 7.0, -0.9), (-4.6, 11.4, -0.9), (-5.8, 11.4, -0.9)], "Stone", thick=1.2, uv_axes=(0, 1))
box("ChimneyBand", (1.32, 0.12, 1.32), (-5.2, 10.9, -1.5), "Quoin")
box("ChimneyCap", (1.42, 0.16, 1.42), (-5.2, 11.48, -1.5), "Quoin", bevel=0.02)
for dx in (-0.25, 0.25):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.12, radius2=0.1, depth=0.35)
    o = link(f"Pot{dx}", bm, "Plinth")
    o.location = T((-5.2 + dx, 11.73, -1.5))
    o.rotation_euler = (0, 0, 0)

for o in scene.collection.objects:
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
print("→", OUT.name, f"{OUT.stat().st_size // 1024} KB")
