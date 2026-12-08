"""人物の服を、種類を選んで Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08）

  python3 assets/models/outfit.py suit      # → assets/models/outfit_suit.glb（上着・白いシャツ・ネクタイ・ラペル）
  python3 assets/models/outfit.py polo      # → outfit_polo.glb（ポロシャツとジーンズ）
  python3 assets/models/outfit.py blouse    # → outfit_blouse.glb（女性。ブラウスとズボン、肩までの髪）

作業シャツ（outfit_workshirt.py）と同じ作り方。材質の名前：Shirt（いちばん外の服＝build.jacket）, ShirtTrim, InnerShirt, Tie, Lapel,
Trousers, Belt, Shoes, Skin, Hair, Button

作り方：人物のマネキン（remotion/public/figures/mannequin.glb、Quaternius CC0）の体の面を写して服にする。
写した面は体と同じ骨の重み（スキニング）を持つので、どの動き（歩く・座るなど）にもついてくる。
体の凹凸（筋肉）が出ないよう面をならしてから外へ押し出し、布の厚みと縁を付ける。襟・前立て・ボタン・胸ポケット・ベルト・裾は足した形。
顔は作らない（顔のないシルエット）。しるし・文字は入れない。
材質の名前（Shirt, Trousers, Belt, Shoes, Skin, Hair, Button）で、Remotion の側から回ごとに色を替える（build の色）。
"""
import math
from pathlib import Path

import bpy  # bmesh は bpy のあとでないと読めない
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "remotion" / "public" / "figures" / "mannequin.glb"
import sys
PRESET = sys.argv[-1] if sys.argv[-1] in ("suit", "polo", "blouse") else "suit"
OUT = Path(__file__).with_name(f"outfit_{PRESET}.glb")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(SRC))
scene = bpy.context.scene
rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
body = bpy.data.objects["Mannequin"]
for o in list(bpy.data.objects):
    if o.type == "MESH" and o is not body:
        bpy.data.objects.remove(o)        # 関節の球は使わない
rig.animation_data_clear()
rig.data.pose_position = "REST"


def srgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def mat(name, color, rough=0.85):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    return m


M = {
    "Shirt": mat("Shirt", "#2b3a55"), "Trousers": mat("Trousers", "#6b6b68"), "Belt": mat("Belt", "#2a2018", 0.6),
    "Shoes": mat("Shoes", "#231d18", 0.55), "Skin": mat("Skin", "#c8a58a", 0.95), "Hair": mat("Hair", "#2a2118", 0.9),
    "Button": mat("Button", "#d8d4c8", 0.5),
    "ShirtTrim": mat("ShirtTrim", "#1e2a3f"),   # 前立て・ポケットのふた・袖口・襟（遠目でも形が読めるよう、シャツより暗く）
    "InnerShirt": mat("InnerShirt", "#d5d1c7"), "Tie": mat("Tie", "#3a4562"), "Lapel": mat("Lapel", "#2c3346"),
}


# ---------- 服の種類ごとの決まり ----------
P = {
    "suit":   dict(sleeve="long", hem=0.87, tucked=False, top_off=0.02, female=False, collar=(70, 0.03, 0.05), hair="short"),
    "polo":   dict(sleeve="short", hem=0.91, tucked=False, top_off=0.017, female=False, collar=(30, 0.02, 0.055), hair="short"),
    "blouse": dict(sleeve="elbow", hem=0.93, tucked=False, top_off=0.014, female=True, collar=(40, 0.012, 0.035), hair="long"),
}[PRESET]

# ---------- 体つき（F-008、F-010）。女性は肩と腰を細く、胸と腰回りを出す（F-080） ----------
SLIM = {"DEF-upper_arm": 0.78, "DEF-forearm": 0.8, "DEF-hand": 0.92, "DEF-thigh": 0.86, "DEF-shin": 0.84, "DEF-neck": 0.85}
if P["female"]:
    SLIM = {"DEF-upper_arm": 0.66, "DEF-forearm": 0.7, "DEF-hand": 0.85, "DEF-thigh": 0.84, "DEF-shin": 0.78, "DEF-neck": 0.78}
TORSO = ("DEF-hips", "DEF-spine")
gname0 = {g.index: g.name for g in body.vertex_groups}
bones = {b.name: (rig.matrix_world @ b.head_local, rig.matrix_world @ b.tail_local) for b in rig.data.bones}


def axis_point(p, h, t):
    d = t - h
    k = max(0.0, min(1.0, (p - h).dot(d) / d.length_squared))
    return h + d * k


def smooth01(a, b, x):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


for v in body.data.vertices:
    best = max(v.groups, key=lambda g: g.weight, default=None)
    if not best:
        continue
    name = gname0[best.group]
    f = next((val for key, val in SLIM.items() if name.startswith(key)), None)
    if f is not None:
        h, t = bones[name]
        c = axis_point(v.co, h, t)
        v.co = c + (v.co - c) * f
    elif name.startswith(TORSO) or name.startswith("DEF-shoulder"):
        z = v.co.z
        if P["female"]:
            # 肩は細く、腰（くびれ）は細く、腰回りは少し広く
            kx = 0.80 + 0.06 * smooth01(1.30, 1.44, z)
            kx *= 1.0 - 0.10 * (smooth01(1.02, 1.08, z) - smooth01(1.12, 1.2, z))   # くびれ
            kx *= 1.0 + 0.12 * (1 - smooth01(0.95, 1.02, z))                          # 腰回り
            if name.startswith("DEF-shoulder"):
                kx = 0.84
            v.co.x *= kx
            v.co.y = 0.02 + (v.co.y - 0.02) * 0.9
            # 胸のふくらみ（体の表面を前へ押し出す。別の形を貼らない：F-080）
            if v.co.y < -0.02:
                bump = (smooth01(1.18, 1.27, z) - smooth01(1.31, 1.38, z)) * math.exp(-((abs(v.co.x) - 0.075) / 0.06) ** 2)
                v.co.y -= 0.045 * bump
            # お尻
            if v.co.y > 0.04:
                v.co.y += 0.03 * (smooth01(0.84, 0.9, z) - smooth01(0.98, 1.04, z))
        elif not name.startswith("DEF-shoulder"):
            k = 0.88 + 0.12 * max(0.0, min(1.0, (v.co.z - 1.30) / 0.14))
            v.co.x *= k
            v.co.y = 0.02 + (v.co.y - 0.02) * 0.93
body.data.update()

gname = {g.index: g.name for g in body.vertex_groups}
dom = []
for v in body.data.vertices:
    best = max(v.groups, key=lambda g: g.weight, default=None)
    dom.append(gname[best.group] if best else "root")
co = [body.matrix_world @ v.co for v in body.data.vertices]

BELT_TOP, BELT_BOT = 1.000, 0.962
HEM = P["hem"]


def region(i):
    g, p = dom[i], co[i]
    if g in ("DEF-head", "DEF-neck"):
        return {"skin"}
    if g.startswith("DEF-upper_arm"):
        t = (abs(p.x) - 0.192) / 0.274
        return {"top"} if (P["sleeve"] != "short" or t < 0.5) else {"skin"}
    if g.startswith("DEF-forearm"):
        t = (abs(p.x) - 0.466) / 0.273
        if P["sleeve"] == "long" and t < 0.88:
            return {"top"}
        if P["sleeve"] == "elbow" and t < 0.12:
            return {"top"}
        return {"skin"}
    if g.startswith(("DEF-hand", "DEF-f_", "DEF-thumb")):
        return {"skin"}
    if g.startswith(("DEF-foot", "DEF-toe")):
        return {"shoes"}
    if g.startswith("DEF-shin"):
        return {"shoes"} if p.z < 0.115 else {"pants"}
    if g.startswith("DEF-thigh"):
        return {"pants", "top"} if p.z >= HEM else {"pants"}
    s = set()
    if p.z >= HEM:
        s.add("top")
    # ズボンの上の端：裾を出して着る服は裾のすぐ上まで（腰の上まで伸ばすと、ふくらんだ前がシャツの外に出て、裾が丸く切れ上がって見えた）
    if p.z < (BELT_TOP + 0.012 if P["tucked"] else HEM + 0.035):
        s.add("pants")
    return s


REG = [region(i) for i in range(len(co))]


def is_hair(i):
    p = co[i]
    if dom[i] != "DEF-head":
        return False
    if P["hair"] == "long":
        return p.z > 1.64 or (p.y > -0.005 and p.z > 1.56) or (abs(p.x) > 0.055 and p.y > -0.05 and p.z > 1.58)
    return p.z > 1.655 or (p.y > 0.015 and p.z > 1.585) or (abs(p.x) > 0.062 and p.z > 1.63 and p.y > -0.03)

def copy_part(name, keep, material):
    """体を写して、keep(頂点番号) が真の頂点だけでできた面を残す"""
    o = body.copy()
    o.data = body.data.copy()
    o.name = name
    scene.collection.objects.link(o)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.verts.ensure_lookup_table()
    drop = [f for f in bm.faces if not all(keep(v.index) for v in f.verts)]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    loose = [v for v in bm.verts if not v.link_faces]
    bmesh.ops.delete(bm, geom=loose, context="VERTS")
    bm.to_mesh(o.data)
    bm.free()
    o.data.materials.clear()
    o.data.materials.append(material)
    return o


def apply_mod(o, m):
    with bpy.context.temp_override(object=o, active_object=o):
        bpy.ops.object.modifier_apply(modifier=m.name)


def wrap(o, offset, voxel=0.013, smooth=8, extra=None):
    """写した面（マネキンは胸・膝などの部品の組み合わせで、割れ目がある）を外へ押し出し、厚みを付けてから
    リメッシュで1枚のつながった面に包み直し、ならして筋肉の凹凸を消す"""
    for m in list(o.modifiers):
        o.modifiers.remove(m)
    o.vertex_groups.clear()
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bm.normal_update()
    for v in bm.verts:
        v.co += v.normal * (offset + (extra(v.co) if extra else 0.0))
    bm.to_mesh(o.data)
    bm.free()
    s = o.modifiers.new("vol", "SOLIDIFY")
    s.thickness = 0.03
    s.offset = -1
    apply_mod(o, s)
    r = o.modifiers.new("remesh", "REMESH")
    r.mode = "VOXEL"
    r.voxel_size = voxel
    r.adaptivity = 0.0
    apply_mod(o, r)
    if smooth:
        sm = o.modifiers.new("smooth", "LAPLACIANSMOOTH")
        sm.iterations = smooth
        sm.lambda_factor = 0.6
        sm.use_volume_preserve = True
        apply_mod(o, sm)
    dec = o.modifiers.new("dec", "DECIMATE")
    dec.ratio = 0.35
    apply_mod(o, dec)
    for p in o.data.polygons:
        p.use_smooth = True
    give_weights(o)


def give_weights(o):
    """体の骨の重みを、いちばん近い面から写して、骨で動くようにする"""
    o.parent = rig
    o.matrix_parent_inverse.identity()
    for g in body.vertex_groups:
        if g.name not in o.vertex_groups:
            o.vertex_groups.new(name=g.name)
    dt = o.modifiers.new("weights", "DATA_TRANSFER")
    dt.object = body
    dt.use_vert_data = True
    dt.data_types_verts = {"VGROUP_WEIGHTS"}
    dt.vert_mapping = "POLYINTERP_NEAREST"
    dt.layers_vgroup_select_src = "ALL"
    dt.layers_vgroup_select_dst = "NAME"
    while o.modifiers.find("weights") > 0:
        o.modifiers.move(o.modifiers.find("weights"), 0)
    apply_mod(o, dt)
    if not any(m.type == "ARMATURE" for m in o.modifiers):
        a = o.modifiers.new("Armature", "ARMATURE")
        a.object = rig


def cloth(o, thick=0.006):
    """布の厚みと縁（骨の動きより前に付ける）"""
    s = o.modifiers.new("cloth", "SOLIDIFY")
    s.thickness = thick
    s.offset = -1
    s.use_rim = True
    s.use_even_offset = True
    while o.modifiers.find("cloth") > 0:
        o.modifiers.move(o.modifiers.find("cloth"), o.modifiers.find("cloth") - 1)



# ---------- 肌 ----------
head = copy_part("SkinHead", lambda i: dom[i] in ("DEF-head", "DEF-neck"), M["Skin"])
wrap(head, 0.002, voxel=0.008, smooth=6)
if any("skin" in REG[i] and dom[i].startswith(("DEF-upper_arm", "DEF-forearm")) for i in range(len(co))):
    arms = copy_part("SkinArms", lambda i: "skin" in REG[i] and dom[i].startswith(("DEF-upper_arm", "DEF-forearm")), M["Skin"])
    wrap(arms, 0.003, voxel=0.008, smooth=8)
hands = copy_part("SkinHands", lambda i: dom[i].startswith(("DEF-hand", "DEF-f_", "DEF-thumb")), M["Skin"])
for p_ in hands.data.polygons:
    p_.use_smooth = True

# ---------- 上の服（シャツの外に出す。裾はズボンの外） ----------
top = copy_part("Shirt", lambda i: "top" in REG[i], M["Shirt"])
# 腰回りの詰め物：マネキンは腰の部品と太ももの部品の間（股のあたり）にすき間があり、シャツがそこへ食い込んで裾が丸く切れ上がった。
# 腰の高さに平たい楕円の塊を足してから包み直し、裾がまっすぐ下がるようにする
bm = bmesh.new()
bm.from_mesh(top.data)
r = bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=12, radius=1.0)
for v in r["verts"]:
    v.co = Vector((v.co.x * (0.155 if not P["female"] else 0.165), 0.0 + v.co.y * 0.125, (HEM + 1.0) / 2 + v.co.z * ((1.0 - HEM) / 2 + 0.05)))
bm.to_mesh(top.data)
bm.free()
wrap(top, P["top_off"], smooth=14, extra=lambda p: (-0.006 if abs(p.x) > 0.17 and p.z > 1.3 else 0.0) + (0.008 if p.z < 1.0 else 0.0))
# 裾：包み直してならすと、下の縁が丸く切れ上がって体にぴったりした水着の形になった。決めた高さで水平に切り落とす
bm = bmesh.new()
bm.from_mesh(top.data)
bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, HEM + 0.012), plane_no=(0, 0, 1), clear_inner=True)
bm.to_mesh(top.data)
bm.free()
cl = top.modifiers.new("hemthick", "SOLIDIFY")
cl.thickness = 0.006
cl.offset = -1
cl.use_rim = True
while top.modifiers.find("hemthick") > 0:
    top.modifiers.move(top.modifiers.find("hemthick"), top.modifiers.find("hemthick") - 1)
pants = copy_part("Trousers", lambda i: "pants" in REG[i], M["Trousers"])
wrap(pants, 0.014, smooth=14, extra=lambda p: 0.012 if p.z < 0.55 else 0.003)
shoes = copy_part("Shoes", lambda i: "shoes" in REG[i], M["Shoes"])
wrap(shoes, 0.01, voxel=0.01, smooth=4)

# ---------- 髪 ----------
hair = copy_part("Hair", is_hair, M["Hair"])
if P["hair"] == "long":
    # 肩までの髪：頭の後ろから首の後ろ・肩の上へ下がる、平たい楕円の塊を足して一緒に包む
    bm = bmesh.new()
    bm.from_mesh(hair.data)
    for (cx, cy, cz, sx, sy, sz) in ((0.0, 0.05, 1.53, 0.095, 0.06, 0.1), (0.075, 0.02, 1.56, 0.03, 0.05, 0.09), (-0.075, 0.02, 1.56, 0.03, 0.05, 0.09)):
        r = bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1.0)
        for v in r["verts"]:
            v.co = Vector((cx + v.co.x * sx, cy + v.co.y * sy, cz + v.co.z * sz))
    bm.to_mesh(hair.data)
    bm.free()
    wrap(hair, 0.01, voxel=0.01, smooth=8)
else:
    wrap(hair, 0.008, voxel=0.01, smooth=6, extra=lambda p: 0.006 if p.z > 1.69 else 0.0)

deps = bpy.context.evaluated_depsgraph_get()
def bvh_of(o):
    e = o.evaluated_get(deps)
    m = e.to_mesh()
    bm = bmesh.new()
    bm.from_mesh(m)
    bm.transform(o.matrix_world)
    t = BVHTree.FromBMesh(bm)
    bm.free()
    e.to_mesh_clear()
    return t


def front_point(tree, x, z, lift=0.003):
    """前（-Y）から光線を当てて、面の上の点を返す"""
    hit = tree.ray_cast(Vector((x, -1.0, z)), Vector((0, 1, 0)))
    if hit[0] is None:
        return None
    return hit[0] + hit[1] * lift


def surface_strip(name, tree, xs, zs, material, lift=0.003, thick=0.004):
    """xs×zs の格子を面に沿わせた板（前立て・ポケット）"""
    bm = bmesh.new()
    grid = []
    for z in zs:
        row = []
        for x in xs:
            p = front_point(tree, x, z, lift)
            row.append(bm.verts.new(p) if p else None)
        grid.append(row)
    for r in range(len(zs) - 1):
        for c in range(len(xs) - 1):
            q = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]]
            if all(q):
                bm.faces.new(q)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(material)
    for p in me.polygons:
        p.use_smooth = True
    s = o.modifiers.new("thick", "SOLIDIFY")
    s.thickness = thick
    s.offset = 1
    return o


def lin(a, b, n):
    return [a + (b - a) * k / (n - 1) for k in range(n)]



top_bvh = bvh_of(top)
details = []


def strip_rows(name, tree, rows, material, lift):
    """rows：[(z, x0, x1), ...] を面に沿わせた板（ラペル・V の白いシャツ・ネクタイ）"""
    bm = bmesh.new()
    grid = []
    for z, x0, x1 in rows:
        row = []
        for x in lin(x0, x1, 4):
            p = front_point(tree, x, z, lift)
            row.append(bm.verts.new(p) if p else None)
        grid.append(row)
    for r in range(len(rows) - 1):
        for c in range(3):
            q = [grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]]
            if all(q):
                bm.faces.new(q)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(material)
    for p in me.polygons:
        p.use_smooth = True
    s = o.modifiers.new("thick", "SOLIDIFY")
    s.thickness = 0.004
    s.offset = 1
    return o


def button(k, x, z, lift=0.009, r=0.0065):
    p = front_point(top_bvh, x, z, lift)
    if p:
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=0.004, location=p, rotation=(math.pi / 2, 0, 0))
        b = bpy.context.active_object
        b.name = f"Button{k}"
        b.data.materials.append(M["Button"])
        details.append(b)


def collar(open_deg, band, flap, material, z0=1.44):
    neck_pts = [co[i] for i in range(len(co)) if dom[i] == "DEF-neck" and 1.47 < co[i].z < 1.51]
    ncx = sum(p.x for p in neck_pts) / len(neck_pts)
    ncy = sum(p.y for p in neck_pts) / len(neck_pts)
    rx = max(abs(p.x - ncx) for p in neck_pts) + 0.016
    ry = max(abs(p.y - ncy) for p in neck_pts) + 0.016
    bm = bmesh.new()
    N = 28
    rings = []
    for (dr, z) in ((0.0, z0), (0.006, z0 + band + 0.035), (flap + 0.02, z0 + 0.01)):
        ring = []
        for k in range(N + 1):
            a_ = math.radians(-90 + open_deg / 2 + k * (360 - open_deg) / N)
            ring.append(bm.verts.new((ncx + (rx + dr) * math.cos(a_), ncy + (ry + dr) * math.sin(a_), z)))
        rings.append(ring)
    for r in range(2):
        for k in range(N):
            bm.faces.new([rings[r][k], rings[r][k + 1], rings[r + 1][k + 1], rings[r + 1][k]])
    me = bpy.data.meshes.new("Collar")
    bm.to_mesh(me)
    bm.free()
    col = bpy.data.objects.new("Collar", me)
    scene.collection.objects.link(col)
    me.materials.append(material)
    for p in me.polygons:
        p.use_smooth = True
    sd = col.modifiers.new("thick", "SOLIDIFY")
    sd.thickness = 0.008
    details.append(col)


if PRESET == "suit":
    VZ0, VZ1 = 1.14, 1.44            # V の下と上
    w = lambda z: 0.004 + 0.085 * (z - VZ0) / (VZ1 - VZ0)
    zs = lin(VZ1, VZ0, 10)
    details.append(strip_rows("ShirtV", top_bvh, [(z, -w(z), w(z)) for z in zs], M["InnerShirt"], 0.004))
    details.append(strip_rows("Tie", top_bvh, [(z, -0.016 - 0.006 * (VZ1 - z) / 0.27, 0.016 + 0.006 * (VZ1 - z) / 0.27) for z in lin(1.43, VZ0 + 0.01, 8)], M["Tie"], 0.009))
    for s in (-1, 1):
        # ラペル：V の縁から外へ、上は広く（約6cm）下は細く（約2cm）
        lw = lambda z: 0.02 + 0.04 * (z - VZ0) / (VZ1 - VZ0)
        rows = [((z, w(z), w(z) + lw(z)) if s > 0 else (z, -(w(z) + lw(z)), -w(z))) for z in zs]
        details.append(strip_rows(f"Lapel{s}", top_bvh, rows, M["Lapel"], 0.007))
        details.append(strip_rows(f"HipPocket{s}", top_bvh, [(z, s * 0.07 if s > 0 else -0.17, 0.17 if s > 0 else -0.07) for z in (0.965, 0.945)], M["Lapel"], 0.006))
        details.append(strip_rows(f"Breast{s}", top_bvh, [(z, 0.07, 0.14) for z in (1.31, 1.295)] if s < 0 else [(z, -0.14, -0.07) for z in (1.31, 1.295)], M["Lapel"], 0.006))
    for k, z in enumerate((1.12, 1.03)):
        button(k, 0.012, z, 0.011, 0.008)
    collar(70, 0.02, 0.05, M["Lapel"])
elif PRESET == "polo":
    details.append(surface_strip("Placket", top_bvh, lin(-0.016, 0.016, 3), lin(1.43, 1.3, 6), M["ShirtTrim"], lift=0.004))
    for k, z in enumerate((1.39, 1.33)):
        button(k, 0.0, z)
    collar(30, 0.015, 0.06, M["ShirtTrim"])
else:   # blouse
    details.append(surface_strip("Placket", top_bvh, lin(-0.012, 0.012, 3), lin(1.42, HEM + 0.02, 12), M["ShirtTrim"], lift=0.004))
    for k, z in enumerate(lin(1.38, 1.0, 5)):
        button(k, 0.0, z, 0.008, 0.005)
    collar(40, 0.008, 0.035, M["ShirtTrim"])

for o in details:
    for m in list(o.modifiers):
        apply_mod(o, m)
    give_weights(o)

bpy.data.objects.remove(body)
for o in scene.objects:
    o.select_set(o.type in ("MESH", "ARMATURE"))
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True,
                          export_skins=True, export_animations=False, export_yup=True)
print("→", OUT, f"{OUT.stat().st_size // 1024} KB")
