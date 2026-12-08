"""人物の服（半袖のワークシャツ・作業ズボン・ベルト・靴・短い髪）を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-08 のテスト）

  python3 assets/models/outfit_workshirt.py      # → assets/models/outfit_workshirt.glb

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
OUT = Path(__file__).with_suffix(".glb")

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
}

# ---------- 体つき：マネキンの筋肉質な体を、中くらいの体つきに細める（F-008、F-010） ----------
# 骨はそのまま、面だけを骨の軸へ寄せる（重みは変えないので、動きは同じ）。胴は横幅と厚みを縮める
SLIM = {"DEF-upper_arm": 0.78, "DEF-forearm": 0.8, "DEF-hand": 0.92, "DEF-thigh": 0.86, "DEF-shin": 0.84, "DEF-neck": 0.85}
TORSO = ("DEF-hips", "DEF-spine")
gname0 = {g.index: g.name for g in body.vertex_groups}
bones = {b.name: (rig.matrix_world @ b.head_local, rig.matrix_world @ b.tail_local) for b in rig.data.bones}


def axis_point(p, h, t):
    d = t - h
    k = max(0.0, min(1.0, (p - h).dot(d) / d.length_squared))
    return h + d * k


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
    elif name.startswith(TORSO):
        # 胸と腰は横幅を縮める。肩に近い高さ（脇から上）は縮めを弱めて、腕の付け根となめらかにつなぐ
        k = 0.88 + 0.12 * max(0.0, min(1.0, (v.co.z - 1.30) / 0.14))
        v.co.x *= k
        v.co.y = 0.02 + (v.co.y - 0.02) * 0.93
body.data.update()

# ---------- 頂点ごとに、いちばん重みの大きい骨と位置 ----------
gname = {g.index: g.name for g in body.vertex_groups}
dom = []
for v in body.data.vertices:
    best = max(v.groups, key=lambda g: g.weight, default=None)
    dom.append(gname[best.group] if best else "root")
co = [body.matrix_world @ v.co for v in body.data.vertices]

BELT_TOP, BELT_BOT = 1.000, 0.962
SHIRT_BOT = 0.975          # シャツはズボンに入れる（ベルトが見える）


def region(i):
    g, p = dom[i], co[i]
    if g in ("DEF-head", "DEF-neck"):
        return {"skin"}
    if g.startswith("DEF-upper_arm"):
        t = (abs(p.x) - 0.192) / 0.274
        return {"shirt"} if t < 0.5 else {"skin"}
    if g.startswith(("DEF-forearm", "DEF-hand", "DEF-f_", "DEF-thumb")):
        return {"skin"}
    if g.startswith(("DEF-foot", "DEF-toe")):
        return {"shoes"}
    if g.startswith("DEF-shin"):
        return {"shoes"} if p.z < 0.115 else {"pants"}
    if g.startswith("DEF-thigh"):
        return {"pants"}
    # 胴（腰・背骨・肩）：ベルトの高さで分け、重なる帯を両方に入れる
    s = set()
    if p.z >= SHIRT_BOT + 0.01:          # 裾はベルトの帯の中で終える（下まで伸ばすと、腰の横で裾がとがって外に出た）
        s.add("shirt")
    if p.z < BELT_TOP + 0.012:
        s.add("pants")
    return s


REG = [region(i) for i in range(len(co))]


def is_hair(i):
    p = co[i]
    if dom[i] != "DEF-head":
        return False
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


# ---------- 肌（服に隠れる所は消す。少し内側に残して、服とのすき間に穴が見えないように） ----------
# 頭と首：包み直して、なめらかな顔のない頭にする（F-008：マネキンの継ぎ目と筋肉を見せない）
head = copy_part("SkinHead", lambda i: dom[i] in ("DEF-head", "DEF-neck"), M["Skin"])
wrap(head, 0.002, voxel=0.008, smooth=6)
# 腕と手：半袖から出る所だけ。指はまとめて、遠目で手と分かる形にする
arms = copy_part("SkinArms", lambda i: "skin" in REG[i] and not dom[i].startswith(("DEF-head", "DEF-neck", "DEF-hand", "DEF-f_", "DEF-thumb")), M["Skin"])
wrap(arms, 0.003, voxel=0.008, smooth=8)
# 手と指は写したまま（重みと骨の動きもそのまま持っている）。指の形が残るので、遠目でも手と分かる
hands = copy_part("SkinHands", lambda i: dom[i].startswith(("DEF-hand", "DEF-f_", "DEF-thumb")), M["Skin"])
for p_ in hands.data.polygons:
    p_.use_smooth = True

# ---------- シャツ ----------
shirt = copy_part("Shirt", lambda i: "shirt" in REG[i], M["Shirt"])
wrap(shirt, 0.016, smooth=14, extra=lambda p: -0.008 if abs(p.x) > 0.17 else 0.0)
# ---------- ズボン（腰の上の帯はシャツより外：シャツを入れた形） ----------
pants = copy_part("Trousers", lambda i: "pants" in REG[i], M["Trousers"])
wrap(pants, 0.016, smooth=14, extra=lambda p: 0.012 if p.z > SHIRT_BOT - 0.02 else (0.012 if p.z < 0.55 else 0.004))
# ---------- 靴 ----------
shoes = copy_part("Shoes", lambda i: "shoes" in REG[i], M["Shoes"])
wrap(shoes, 0.01, voxel=0.01, smooth=4)
# ---------- 髪（短い暗い色。頭頂と後ろ、耳の上まで） ----------
hair = copy_part("Hair", is_hair, M["Hair"])
wrap(hair, 0.008, voxel=0.01, smooth=6, extra=lambda p: 0.006 if p.z > 1.69 else 0.0)

# ---------- 足した形：体の面に沿わせる（光線を当てて面の位置を取る） ----------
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


shirt_bvh = bvh_of(shirt)
pants_bvh = bvh_of(pants)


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


details = []
details.append(surface_strip("Placket", shirt_bvh, lin(-0.018, 0.018, 3), lin(1.43, SHIRT_BOT + 0.02, 14), M["ShirtTrim"], lift=0.004))
for s in (-1, 1):
    x0, x1 = (0.05, 0.15) if s > 0 else (-0.15, -0.05)
    details.append(surface_strip(f"Pocket{s}", shirt_bvh, lin(x0, x1, 5), lin(1.37, 1.27, 6), M["Shirt"], lift=0.005))
    details.append(surface_strip(f"PocketFlap{s}", shirt_bvh, lin(x0 - 0.005, x1 + 0.005, 5), lin(1.385, 1.35, 3), M["ShirtTrim"], lift=0.01))
# 袖口：袖の端に、暗い色の帯を巻く（光線を腕の軸から外へ当てて輪を取る）
for sx in (-1, 1):
    bm = bmesh.new()
    rings = []
    for x in (0.305, 0.33):
        ring = []
        for k in range(32):
            a_ = 2 * math.pi * k / 32
            d = Vector((0, math.cos(a_), math.sin(a_)))
            c_ = Vector((sx * x, 0.065, 1.441))
            hit = shirt_bvh.ray_cast(c_ + d * 0.3, -d)
            q = hit[0] if hit[0] is not None else c_ + d * 0.06
            ring.append(bm.verts.new(q + d * 0.003))
        rings.append(ring)
    for k in range(32):
        bm.faces.new([rings[0][k], rings[0][(k + 1) % 32], rings[1][(k + 1) % 32], rings[1][k]])
    me = bpy.data.meshes.new(f"Cuff{sx}")
    bm.to_mesh(me)
    bm.free()
    cf = bpy.data.objects.new(f"Cuff{sx}", me)
    scene.collection.objects.link(cf)
    me.materials.append(M["ShirtTrim"])
    for p_ in me.polygons:
        p_.use_smooth = True
    sd_ = cf.modifiers.new("thick", "SOLIDIFY")
    sd_.thickness = 0.004
    sd_.offset = 1
    details.append(cf)
# ボタン
for k, z in enumerate(lin(1.40, 1.02, 6)):
    p = front_point(shirt_bvh, 0.0, z, 0.009)
    if p:
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.0065, depth=0.004, location=p, rotation=(math.pi / 2, 0, 0))
        b = bpy.context.active_object
        b.name = f"Button{k}"
        b.data.materials.append(M["Button"])
        details.append(b)

# ベルト：ズボンの面に、腰の中心から外へ光線を当てて輪を取り、なめらかな帯にする
bm = bmesh.new()
N = 48
ring_cy = 0.03
rings = []
for z in (BELT_BOT, BELT_TOP):
    ring = []
    for k in range(N):
        a_ = 2 * math.pi * k / N
        d = Vector((math.cos(a_), math.sin(a_), 0))
        o_ = Vector((0, ring_cy, z))
        hit = pants_bvh.ray_cast(o_ + d * 0.6, -d)
        p_ = hit[0] if hit[0] is not None else o_ + d * 0.17
        ring.append(bm.verts.new(p_ + d * 0.008))
    rings.append(ring)
for k in range(N):
    bm.faces.new([rings[0][k], rings[0][(k + 1) % N], rings[1][(k + 1) % N], rings[1][k]])
me = bpy.data.meshes.new("Belt")
bm.to_mesh(me)
bm.free()
belt = bpy.data.objects.new("Belt", me)
scene.collection.objects.link(belt)
me.materials.append(M["Belt"])
for p in me.polygons:
    p.use_smooth = True
s_ = belt.modifiers.new("thick", "SOLIDIFY")
s_.thickness = 0.006
s_.offset = 1
details.append(belt)
p = front_point(pants_bvh, 0.0, (BELT_TOP + BELT_BOT) / 2, 0.016)
if p:
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    bk = bpy.context.active_object
    bk.name = "Buckle"
    bk.scale = (0.045, 0.006, 0.032)
    bk.data.materials.append(M["Button"])
    details.append(bk)

# 襟：首の付け根を囲む帯を立て、外へ折り返す（前は V に開ける）
neck_pts = [co[i] for i in range(len(co)) if dom[i] == "DEF-neck" and 1.47 < co[i].z < 1.51]
ncx = sum(p.x for p in neck_pts) / len(neck_pts)
ncy = sum(p.y for p in neck_pts) / len(neck_pts)
rx = max(abs(p.x - ncx) for p in neck_pts) + 0.016
ry = max(abs(p.y - ncy) for p in neck_pts) + 0.016
bm = bmesh.new()
N = 28
rings = []
for (dr, z) in ((0.0, 1.44), (0.006, 1.505), (0.075, 1.45)):
    ring = []
    for k in range(N + 1):
        a_ = math.radians(-90 + 22 + k * (360 - 44) / N)   # 前（-Y）の 44 度を開ける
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
me.materials.append(M["ShirtTrim"])
for p in me.polygons:
    p.use_smooth = True
sd = col.modifiers.new("thick", "SOLIDIFY")
sd.thickness = 0.008
details.append(col)

# 足した形（厚みの面は先に付けてから）に、体の骨の重みを写す
for o in details:
    for m in list(o.modifiers):
        apply_mod(o, m)
    give_weights(o)

# 元のマネキンは書き出さない（肌は Skin に写した）
bpy.data.objects.remove(body)

for o in scene.objects:
    o.select_set(o.type in ("MESH", "ARMATURE"))
bpy.ops.export_scene.gltf(filepath=str(OUT), export_format="GLB", use_selection=True, export_apply=True,
                          export_skins=True, export_animations=False, export_yup=True)
print("→", OUT, f"{OUT.stat().st_size // 1024} KB")
