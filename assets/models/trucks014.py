"""1990年代の箱型の貸しトラックと装甲車を Blender（bpy）で作り、glb に書き出す（F-127、2026-12-09。014 から）

  python3 assets/models/trucks014.py
    → boxtruck97.glb：白い箱型の貸しトラック（荷台の長さ 4.3m、幅 2.3m、床 1.0、運転席の上に張り出し。ロゴ・文字なし）
      armored97.glb：無地の灰色の装甲車（箱の荷室 4.2 x 2.4、運転席とボンネット。ロゴ・文字・銃眼なし）

どちらも Blender の +X が前、後ろの端が x=0、地面は 0（Remotion では Y の回りに -90度回すと、前が +z・後ろの端が z=0 になる。
BoxTruck014・ArmoredTruck014 と同じ置き方）。
材質：Paint（車体の色）、Cab、Glass、Trim、Tire、Rim、Tail（後ろの赤いランプ。寄りの角度では Remotion で隠して別の部品を重ねる）、
Door（貸しトラックの巻き上げの扉。開いた口は Remotion で暗い色にする）、Seam、Lamp、Amber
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


def mat(name, color, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m




def link(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    me.materials.append(material)
    return o


def box(name, size, loc, material, bevel=0.0, seg=2, rot=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    o = link(name, bm, material)
    o.location = loc
    o.rotation_euler = rot
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    return o


def cyl(name, r, depth, loc, material, verts=32, bevel=0.0, seg=3):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=depth)
    o = link(name, bm, material)
    o.location = loc
    o.rotation_euler = (math.pi / 2, 0, 0)
    if bevel:
        m = o.modifiers.new("bevel", "BEVEL")
        m.width = bevel
        m.segments = seg
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def extrude_profile(name, pts, width, material):
    bm = bmesh.new()
    vs = [bm.verts.new((x, -width / 2, z)) for x, z in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, width, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(name, bm, material)


def cut(target, cutter):
    cutter.hide_render = True
    m = target.modifiers.new(cutter.name, "BOOLEAN")
    m.operation = "DIFFERENCE"
    m.object = cutter
    m.solver = "EXACT"


def round_edges(o, w=0.05, seg=3):
    b = o.modifiers.new("round", "BEVEL")
    b.width = w
    b.segments = seg
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(25)
    b.harden_normals = True
    for p in o.data.polygons:
        p.use_smooth = True




def reset(defs):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global M
    M = {k: mat(k, *v) for k, v in defs.items()}


def export(name):
    for o in bpy.context.scene.collection.objects:
        o.select_set(not o.hide_render)
    out = HERE / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB", use_selection=True, export_apply=True, export_yup=True)
    print("→", out.name, f"{out.stat().st_size // 1024} KB")


def wheel(x, y, r, w, dual=False):
    s = 1 if y > 0 else -1
    if dual:
        for k, dy in enumerate((-0.15, 0.15)):
            cyl(f"Tire{x}{y}{k}", r, w, (x, y + dy, r), M["Tire"], verts=40, bevel=0.05, seg=3)
    else:
        cyl(f"Tire{x}{y}", r, w, (x, y, r), M["Tire"], verts=40, bevel=0.05, seg=3)
    off = (0.3 if dual else w / 2) + 0.005
    cyl(f"Rim{x}{y}", r * 0.55, 0.02, (x, y + s * off, r), M["Rim"], verts=32, bevel=0.008)
    cyl(f"Hub{x}{y}", r * 0.2, 0.04, (x, y + s * (off + 0.02), r), M["Trim"], verts=20, bevel=0.008)
    for k in range(8 if dual else 6):
        a = 2 * math.pi * k / (8 if dual else 6)
        cyl(f"Nut{x}{y}{k}", 0.018, 0.03, (x + math.cos(a) * r * 0.32, y + s * (off + 0.012), r + math.sin(a) * r * 0.32), M["Trim"], verts=8)


def side_window(name, pts, y0, s, mat_):
    bm = bmesh.new()
    vs = [bm.verts.new((x, y0, z)) for x, z in pts]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    bmesh.ops.translate(bm, vec=(0, s * 0.012, 0), verts=[g for g in r["geom"] if isinstance(g, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return link(name, bm, mat_)


# ========== 貸しトラック ==========
reset({"Paint": ("#dedcd4", 0.5, 0.1), "Cab": ("#e2e0d8", 0.42, 0.2), "Glass": ("#36404a", 0.15, 0.5),
       "Trim": ("#2c2d30", 0.7), "Tire": ("#111111", 0.92), "Rim": ("#c2c0b8", 0.45, 0.4), "Tail": ("#7a1e1a", 0.35),
       "Door": ("#cfcdc6", 0.6), "Amber": ("#c07a2a", 0.4), "Lamp": ("#c9c7bd", 0.3, 0.1)})
BL, BW, BH, FL = 4.3, 2.3, 2.3, 1.0
body_ = box("Box", (BL, BW, BH), (BL / 2, 0, FL + BH / 2), M["Paint"])
round_edges(body_, 0.03, 2)
# 運転席の上の張り出し（前の角を丸める）
nose = box("Nose", (0.9, BW - 0.02, 0.75), (BL + 0.43, 0, FL + BH - 0.39), M["Paint"])
round_edges(nose, 0.16, 5)
# 荷台の縦の補強（外の細い柱）と上下の縁
for x in (0.9, 1.8, 2.7, 3.6):
    for s in (-1, 1):
        box(f"Post{x}{s}", (0.05, 0.02, BH - 0.1), (x, s * (BW / 2 + 0.008), FL + BH / 2), M["Paint"], bevel=0.008)
for s in (-1, 1):
    for z in (FL + 0.04, FL + BH - 0.03):
        box(f"Rail{s}{z}", (BL, 0.03, 0.06), (BL / 2, s * (BW / 2 + 0.012), z), M["Trim"], bevel=0.01)
# 後ろの枠と巻き上げの扉（横の段）
box("RearFrameT", (0.06, BW, 0.12), (-0.03, 0, FL + BH - 0.06), M["Trim"], bevel=0.01)
for s in (-1, 1):
    box(f"RearFrameS{s}", (0.06, 0.12, BH), (-0.03, s * (BW / 2 - 0.06), FL + BH / 2), M["Trim"], bevel=0.01)
dw, dh = BW - 0.24, BH - 0.14
n = 9
for k in range(n):
    z = FL + 0.02 + dh * (k + 0.5) / n
    box(f"Slat{k}", (0.03, dw, dh / n - 0.012), (-0.015, 0, z), M["Door"], bevel=0.006)
box("DoorHandle", (0.04, 0.3, 0.05), (-0.045, 0, FL + 0.2), M["Trim"], bevel=0.01)
box("RampSlot", (0.06, 1.2, 0.18), (-0.02, 0, FL - 0.16), M["Trim"], bevel=0.01)
box("RearBumper", (0.16, BW, 0.16), (-0.05, 0, FL - 0.33), M["Trim"], bevel=0.02)
for s in (-1, 1):
    box(f"Tail{s}", (0.03, 0.14, 0.26), (-0.03, s * (BW / 2 - 0.13), FL + 0.36), M["Tail"], bevel=0.01)
    for x in (0.15, BL - 0.15):
        box(f"Marker{s}{x}", (0.08, 0.015, 0.05), (x, s * (BW / 2 + 0.01), FL + BH - 0.18), M["Amber"], bevel=0.006)
# 台枠と荷台の下の箱
box("Frame", (BL + 2.0, 1.0, 0.22), (BL / 2 + 0.7, 0, FL - 0.15), M["Trim"])
for s in (-1, 1):
    box(f"Skirt{s}", (1.4, 0.04, 0.3), (2.6, s * 0.9, FL - 0.2), M["Trim"], bevel=0.01)
# 運転席（横から見た形）
CW = 2.1
cab = extrude_profile("CabBody", [
    (BL + 0.08, 0.5), (BL + 2.25, 0.5), (BL + 2.3, 0.7), (BL + 2.28, 1.12), (BL + 2.15, 1.2), (BL + 1.62, 1.3),
    (BL + 1.36, 2.02), (BL + 1.24, 2.12), (BL + 0.08, 2.12)], CW, M["Cab"])
for x in (BL + 1.6,):
    c = cyl("archF", 0.5, CW + 0.4, (x, 0, 0.42), M["Cab"], verts=48)
    cut(cab, c)
round_edges(cab, 0.06, 4)
wx0, wz0, wx1, wz1 = BL + 1.62, 1.3, BL + 1.36, 2.02
ang = math.atan2(wz1 - wz0, wx1 - wx0)
L = math.hypot(wx1 - wx0, wz1 - wz0)
mx, mz = (wx0 + wx1) / 2, (wz0 + wz1) / 2
nx, nz = math.sin(ang), -math.cos(ang)
box("Windshield", (L - 0.12, CW - 0.24, 0.012), (mx + nx * 0.01, 0, mz + nz * 0.01), M["Glass"], rot=(0, -ang, 0))
for s in (-1, 1):
    y0 = s * CW / 2
    side_window(f"SideGlass{s}", [(BL + 0.6, 1.36), (BL + 1.5, 1.36), (BL + 1.28, 1.96), (BL + 0.6, 1.96)], y0, s, M["Glass"])
    g = box(f"door{s}", (0.012, 0.03, 1.3), (BL + 0.5, y0, 1.3), M["Trim"]); cut(cab, g)
    box(f"Handle{s}", (0.14, 0.025, 0.035), (BL + 0.66, y0 + s * 0.012, 1.24), M["Trim"], bevel=0.008)
    box(f"MirrorArm{s}", (0.03, 0.2, 0.03), (BL + 1.3, s * (CW / 2 + 0.08), 1.75), M["Trim"])
    box(f"Mirror{s}", (0.06, 0.12, 0.34), (BL + 1.3, s * (CW / 2 + 0.2), 1.75), M["Trim"], bevel=0.015)
    box(f"Step{s}", (0.4, 0.12, 0.04), (BL + 0.6, s * (CW / 2 + 0.04), 0.45), M["Trim"])
box("Grille", (0.04, 1.0, 0.36), (BL + 2.3, 0, 0.92), M["Trim"], bevel=0.01)
for k in range(4):
    box(f"GrilleBar{k}", (0.02, 0.96, 0.025), (BL + 2.325, 0, 0.8 + k * 0.08), M["Rim"])
for s in (-1, 1):
    box(f"Head{s}", (0.04, 0.3, 0.18), (BL + 2.29, s * 0.72, 0.95), M["Lamp"], bevel=0.015)
    box(f"Turn{s}", (0.04, 0.12, 0.08), (BL + 2.28, s * 0.92, 0.75), M["Amber"], bevel=0.01)
box("FrontBumper", (0.18, CW + 0.04, 0.2), (BL + 2.36, 0, 0.55), M["Trim"], bevel=0.04, seg=3)
wheel(BL + 1.6, 0.92, 0.4, 0.28)
wheel(BL + 1.6, -0.92, 0.4, 0.28)
wheel(1.08, 0.86, 0.4, 0.26, dual=True)
wheel(1.08, -0.86, 0.4, 0.26, dual=True)
export("boxtruck97")

# ========== 装甲車 ==========
reset({"Paint": ("#838990", 0.5, 0.25), "Seam": ("#5b6066", 0.6, 0.2), "Glass": ("#2a3038", 0.35, 0.3),
       "Trim": ("#1c1d1f", 0.7), "Tire": ("#121212", 0.92), "Rim": ("#8a8c8e", 0.4, 0.6), "Lamp": ("#8e8d88", 0.42, 0.15),
       "Tail": ("#6a1e1a", 0.4), "Amber": ("#a8682a", 0.45)})
BL, BW, BY0, BH = 4.2, 2.4, 0.95, 2.2
hull = box("Hull", (BL, BW, BH), (BL / 2, 0, BY0 + BH / 2), M["Paint"])
round_edges(hull, 0.05, 3)
roof = box("RoofLip", (BL - 0.1, BW - 0.1, 0.08), (BL / 2, 0, BY0 + BH + 0.04), M["Paint"])
round_edges(roof, 0.03, 2)
box("Hatch", (0.7, 0.7, 0.1), (BL * 0.62, 0, BY0 + BH + 0.12), M["Seam"], bevel=0.02)
# 板の継ぎ目（縦と横の浅い溝を、板の縁として外に細く）
for s in (-1, 1):
    y = s * (BW / 2 + 0.004)
    for x in (0.7, 1.75, 2.45, 3.45):
        box(f"VSeam{s}{x}", (0.03, 0.012, BH - 0.2), (x, y, BY0 + BH / 2), M["Seam"])
    box(f"HSeam{s}", (BL - 0.2, 0.012, 0.03), (BL / 2, y, BY0 + 0.55), M["Seam"])
    for x in (1.2, 3.1):
        box(f"WinFrame{s}{x}", (0.48, 0.02, 0.32), (x, s * (BW / 2 + 0.006), 2.55), M["Seam"], bevel=0.01)
        box(f"Win{s}{x}", (0.4, 0.02, 0.24), (x, s * (BW / 2 + 0.014), 2.55), M["Glass"])
    for x in (0.12, BL - 0.12):
        box(f"Marker{s}{x}", (0.07, 0.015, 0.05), (x, s * (BW / 2 + 0.012), BY0 + BH - 0.12), M["Amber"], bevel=0.006)
# 右の横の扉（継ぎ目と蝶番、取っ手）
box("SideDoor", (0.95, 0.02, 1.85), (3.15, BW / 2 + 0.01, BY0 + 0.15 + 0.925), M["Paint"], bevel=0.012)
for z in (BY0 + 0.5, BY0 + 1.6):
    box(f"SideHinge{z}", (0.06, 0.04, 0.16), (3.6, BW / 2 + 0.02, z), M["Seam"], bevel=0.01)
box("SideHandle", (0.04, 0.04, 0.18), (2.78, BW / 2 + 0.03, BY0 + 1.0), M["Trim"], bevel=0.01)
# 後ろの観音扉
for s in (-1, 1):
    box(f"RearDoor{s}", (0.02, BW / 2 - 0.12, BH - 0.2), (-0.01, s * (BW / 4 - 0.02), BY0 + BH / 2), M["Paint"], bevel=0.012)
    box(f"RearHandle{s}", (0.04, 0.06, 0.2), (-0.035, s * 0.22, BY0 + 1.0), M["Trim"], bevel=0.01)
    for z in (BY0 + 0.4, BY0 + 1.75):
        box(f"RearHinge{s}{z}", (0.04, 0.06, 0.16), (-0.03, s * (BW / 2 - 0.08), z), M["Seam"], bevel=0.01)
    box(f"Tail{s}", (0.03, 0.12, 0.2), (-0.02, s * (BW / 2 - 0.12), BY0 + 0.3), M["Tail"], bevel=0.01)
box("RearBumper", (0.18, BW, 0.18), (-0.08, 0, BY0 - 0.18), M["Trim"], bevel=0.02)
box("Frame", (BL + 2.0, 1.1, 0.3), (BL / 2 + 0.8, 0, BY0 - 0.2), M["Trim"])
# 運転席とボンネット
CX = BL + 0.05
cab = box("Cab", (1.36, 2.3, 1.8), (CX + 0.68, 0, 1.8), M["Paint"])
round_edges(cab, 0.06, 3)
hood = extrude_profile("Hood", [(CX + 1.2, 0.9), (CX + 2.36, 0.9), (CX + 2.36, 1.68), (CX + 2.28, 1.77), (CX + 1.2, 1.79)], 2.1, M["Paint"])
round_edges(hood, 0.05, 3)
c = cyl("archF", 0.56, 2.6, (BL + 1.85, 0, 0.48), M["Paint"], verts=48)
cut(hood, c)
box("Windshield", (0.012, 1.95, 0.62), (CX + 1.372, 0, 2.25), M["Glass"], rot=(0, -0.12, 0))
for s in (-1, 1):
    box(f"SideWin{s}", (0.75, 0.012, 0.5), (CX + 0.75, s * 1.156, 2.2), M["Glass"])
    box(f"CabDoorSeam{s}", (0.03, 0.012, 1.3), (CX + 0.2, s * 1.157, 1.55), M["Seam"])
    box(f"MirrorArm{s}", (0.03, 0.16, 0.03), (CX + 1.25, s * 1.22, 2.15), M["Trim"])
    box(f"Mirror{s}", (0.14, 0.06, 0.34), (CX + 1.25, s * 1.3, 2.15), M["Trim"], bevel=0.015)
    box(f"Fender{s}", (1.1, 0.22, 0.12), (CX + 1.75, s * 1.06, 0.98), M["Trim"], bevel=0.03)
box("Grille", (0.02, 1.2, 0.5), (CX + 2.365, 0, 1.3), M["Trim"])
for y in (1.18, 1.3, 1.42):
    box(f"GrilleBar{y}", (0.02, 1.16, 0.05), (CX + 2.38, 0, y), M["Seam"])
for s in (-1, 1):
    cyl(f"HeadRing{s}", 0.14, 0.04, (CX + 2.37, s * 0.82, 1.32), M["Seam"], verts=28).rotation_euler = (0, math.pi / 2, 0)
    cyl(f"Head{s}", 0.11, 0.012, (CX + 2.395, s * 0.82, 1.32), M["Lamp"], verts=28).rotation_euler = (0, math.pi / 2, 0)
box("FrontBumper", (0.2, 2.3, 0.24), (CX + 2.45, 0, 0.78), M["Trim"], bevel=0.03)
wheel(BL + 1.85, 1.02, 0.48, 0.3)
wheel(BL + 1.85, -1.02, 0.48, 0.3)
wheel(1.1, 0.98, 0.48, 0.26, dual=True)
wheel(1.1, -0.98, 0.48, 0.26, dual=True)
export("armored97")
