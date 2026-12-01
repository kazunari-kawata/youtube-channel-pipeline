/**
 * 010 偽装誘拐（2016年、カリフォルニア州レディング）のイメージ映像：北カリフォルニアの外の場面。
 * 一覧と角度は episodes/010-papini/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   redding_hills（乾いた金色の丘と松）
 *     a 2016年11月の昼、丘と松に囲まれた郊外の舗装道路（人物・家なし）  c 昼の斜面を、間を空けて並んで歩く捜索の人たち（遠目、顔なし）
 *     d 11月の夕方の丘と松、冷たい青い空                                b 夕方、郊外の道を遠くから。家々の窓に灯り（特定できる家なし）
 *     j 夕方の丘の上から、遠くの町の灯りを見下ろす（カメラは止める）    h 冬の朝の乾いた丘と松
 *     i 夕方の丘と松を遠くから。空の色がゆっくり変わる
 *     k 昼の郊外の道を遠くへ走っていく本人の後ろ姿（28〜42m、顔なし。家は描かない）
 *     n 曇った昼、斜面の道ばたに止めた白い捜索の車（警光灯は消えた灰色）と、斜面を歩く3人（35m 以上）
 *   redding_roadside（夕方の道ばた。電話の画面は光ったまま、文字は読めない。ロゴ・ボタンの形なし。髪の毛は描かない）
 *     a 電話とイヤホンを斜め上から   b 少し離れて、草むらの中の小さな光   c 画面に寄る
 *   sheriff_office（低い役所の建物。看板・紋章・文字なし）
 *     a 2020年8月の昼、乾いた丘を背にした建物と駐車場の車   b 夕方の入口、窓の明かり   c 駐車場の端から引いて
 *     d 廊下の窓から見る昼の駐車場と丘（Scenes010a の GovHallShot）
 *   redding_town
 *     a 昼の郊外の通りの集合の郵便受け（名前・番地・文字なし）   b 昼の町の通り、遠くに乾いた丘（人物は遠目）
 *     c 役所の廊下の台車（Scenes010a の GovHallShot）          d 曇った昼の、連邦の役所の建物の前の歩道（人物は遠目）
 *     e 曇った日の、役所の建物の窓が並ぶ外壁（2017年）
 * 実在の店名・車名・ロゴ・ナンバー・読める文字・紋章は入れない。警光灯は描かない。人物は顔のないシルエットで遠目（20m 以上）。
 * チラつき対策：カメラはゆっくり前後に寄るだけ。遠い町の灯りはカメラを止める。木は形の大きいかたまりにする（細かい葉・電線は描かない）。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { PAPINI_16, SEARCHERS_16 } from "./People010";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { GovHallShot } from "./Scenes010a";
import { Lamp, Sedan06 } from "./Scenes011b";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sm = (d: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (d - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/* ---------- 空と光 ---------- */

export type Stops = [number, string][];
const skyTexCache = new Map<string, THREE.CanvasTexture>();
const skyTex = (stops: Stops) => {
  const key = JSON.stringify(stops);
  const hit = skyTexCache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = 8;
  cv.height = 512;
  const c = cv.getContext("2d")!;
  // 球の v は下の極(0)→上の極(1)。地平線は v=0.5（Scenes004 の SkyDome と同じ）
  const g = c.createLinearGradient(0, 512, 0, 0);
  g.addColorStop(0, stops[0][1]);
  stops.forEach(([p, col]) => g.addColorStop(0.5 + p * 0.5, col));
  c.fillStyle = g;
  c.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  skyTexCache.set(key, t);
  return t;
};

/** 空のドーム。to と mix を渡すと、2つの空を重ねてゆっくり移す（空の色が変わる場面） */
export const Sky010: React.FC<{ stops: Stops; to?: Stops; mix?: number; r?: number }> = ({ stops, to, mix = 0, r = 480 }) => (
  <group>
    <mesh renderOrder={-2}>
      <sphereGeometry args={[r, 32, 24]} />
      <meshBasicMaterial map={skyTex(stops)} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
    {to ? (
      <mesh renderOrder={-1}>
        <sphereGeometry args={[r * 0.99, 32, 24]} />
        <meshBasicMaterial map={skyTex(to)} side={THREE.BackSide} fog={false} depthWrite={false} transparent opacity={mix} />
      </mesh>
    ) : null}
  </group>
);

export type Look = {
  sky: Stops;
  bg: string;
  hemi: [string, string, number];
  sun: [string, number, V3];
  exp: number;
  fog: number;
  land: [string, string, string]; // 乾いた草の明るい色、暗い色、低い所の色
};

export const LOOK010: Record<"day" | "duskWarm" | "duskCold" | "winter" | "gray" | "nightfall", Look> = {
  day: { sky: [[0, "#dcdcd4"], [0.16, "#a9c1d9"], [1, "#5c86b6"]], bg: "#d6d8d4", hemi: ["#eef2f4", "#6a5a3e", 1.15], sun: ["#fff1d8", 2.3, [-140, 170, 90]], exp: 1.0, fog: 0.0024, land: ["#bd9f62", "#9a824f", "#857a4a"] },
  duskWarm: { sky: [[0, "#f0b88a"], [0.16, "#cc9e94"], [0.5, "#6f7ca2"], [1, "#2b3459"]], bg: "#d4ac90", hemi: ["#c8b0a8", "#3a2e24", 0.85], sun: ["#ffb57a", 1.3, [-260, 40, -200]], exp: 1.15, fog: 0.0022, land: ["#b8965e", "#8e744a", "#7a6c44"] },
  duskCold: { sky: [[0, "#c9b8b8"], [0.12, "#8e9ec2"], [0.5, "#5272aa"], [1, "#24386a"]], bg: "#b6acb2", hemi: ["#9eaccb", "#3a3026", 0.95], sun: ["#e8b896", 0.7, [-260, 25, -220]], exp: 1.2, fog: 0.0022, land: ["#a88e60", "#85704c", "#736a48"] },
  nightfall: { sky: [[0, "#6a5c70"], [0.25, "#33395a"], [1, "#0f1428"]], bg: "#4a4458", hemi: ["#6a78a0", "#1c1814", 0.8], sun: ["#c8a0a0", 0.25, [-260, 15, -220]], exp: 1.35, fog: 0.0016, land: ["#a88e60", "#85704c", "#736a48"] },
  winter: { sky: [[0, "#f2dcc2"], [0.28, "#cad1d7"], [1, "#8ea5bd"]], bg: "#e2d8c8", hemi: ["#f0ece4", "#6a5e4a", 1.05], sun: ["#ffd9ac", 2.0, [260, 55, 120]], exp: 1.0, fog: 0.0026, land: ["#ac9a6c", "#8a7a56", "#77744e"] },
  gray: { sky: [[0, "#c8cacb"], [1, "#9aa3ab"]], bg: "#c0c3c5", hemi: ["#e4e6e8", "#5a5650", 1.45], sun: ["#e8ecf0", 0.6, [40, 120, 60]], exp: 1.0, fog: 0.0028, land: ["#b0986a", "#907c54", "#7e764e"] },
};

export const Lights010: React.FC<{ look: Look; sunScale?: number }> = ({ look, sunScale = 1 }) => (
  <directionalLight position={look.sun[2]} intensity={look.sun[1] * sunScale} color={look.sun[0]} />
);

/* ---------- 丘（高さの関数・地面・木） ---------- */

/** 0 = 平ら、1 = 丘の高さそのまま */
export type Flat = (x: number, z: number) => number;
/** 道の中心（z に沿ってゆるく曲がる） */
export const roadX = (z: number) => 5 * Math.sin(z * 0.014);
export const roadFlat: Flat = (x, z) => sm(Math.abs(x - roadX(z)), 12, 75);
export const discFlat = (cx: number, cz: number, r0: number, r1: number): Flat => (x, z) => sm(Math.hypot(x - cx, z - cz), r0, r1);

/** 丘の元の高さ（m、なめらかな波の重ね合わせ。細かい凹凸は入れない） */
const baseH = (x: number, z: number, seed: number) => {
  const a = Math.sin(x * 0.012 + 1.1 + seed) * Math.cos(z * 0.0105 + 0.3 + seed * 0.4);
  const b = Math.sin(x * 0.027 - z * 0.02 + 2.0 + seed * 0.7);
  const c = Math.cos(x * 0.058 + z * 0.044 + seed * 1.3);
  return 15 * (a * 0.5 + 0.5) + 7 * (b * 0.5 + 0.5) + 2.2 * (c * 0.5 + 0.5);
};
export const hillY = (x: number, z: number, flat: Flat, amp = 1, seed = 0) => flat(x, z) * amp * baseH(x, z, seed);

type HillProps = { flat: Flat; amp?: number; seed?: number; center?: [number, number]; size?: number; seg?: number; land: [string, string, string] };

/** 地面（頂点の色で、乾いた草の明るい所・暗い所をゆるやかに分ける） */
export const Hills: React.FC<HillProps> = ({ flat, amp = 1, seed = 0, center = [0, -200], size = 1000, seg = 200, land }) => {
  const geo = useMemo(() => {
    const n = seg + 1;
    const pos = new Float32Array(n * n * 3);
    const col = new Float32Array(n * n * 3);
    const c0 = new THREE.Color(land[0]), c1 = new THREE.Color(land[1]), c2 = new THREE.Color(land[2]);
    const tmp = new THREE.Color();
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = center[0] - size / 2 + (i / seg) * size;
        const z = center[1] - size / 2 + (j / seg) * size;
        const y = hillY(x, z, flat, amp, seed);
        const k = (j * n + i) * 3;
        pos[k] = x; pos[k + 1] = y; pos[k + 2] = z;
        const v = 0.5 + 0.5 * Math.sin(x * 0.021 + z * 0.017 + seed) * Math.cos(x * 0.009 - z * 0.013);
        tmp.copy(c0).lerp(c1, v * 0.8);
        tmp.lerp(c2, sm(y, 6, -1) * 0.6);
        col[k] = tmp.r; col[k + 1] = tmp.g; col[k + 2] = tmp.b;
      }
    }
    const idx: number[] = [];
    for (let j = 0; j < seg; j++) {
      for (let i = 0; i < seg; i++) {
        const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, amp, seed, center[0], center[1], size, seg, land[0], land[1], land[2]]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} />
    </mesh>
  );
};

/** 松とカシの木（形の大きいかたまり。インスタンスで描く） */
export const Forest: React.FC<{
  flat: Flat; amp?: number; seed?: number; area: [number, number, number, number]; n: number; key0: string;
  minFlat?: number; avoid?: (x: number, z: number) => boolean; pine?: number;
}> = ({ flat, amp = 1, seed = 0, area, n, key0, minFlat = 0.35, avoid, pine = 0.7 }) => {
  const objs = useMemo(() => {
    const trunkG = new THREE.CylinderGeometry(0.2, 0.3, 1, 7); trunkG.translate(0, 0.5, 0);
    const coneG = new THREE.ConeGeometry(1, 1, 9); coneG.translate(0, 0.5, 0);
    const blobG = new THREE.SphereGeometry(1, 12, 9);
    const trunkM = new THREE.MeshStandardMaterial({ color: "#4a3a2c", roughness: 1 });
    const pineM = new THREE.MeshStandardMaterial({ color: "#2f3a27", roughness: 1 });
    const oakM = new THREE.MeshStandardMaterial({ color: "#555834", roughness: 1 });
    type T = { x: number; y: number; z: number; s: number; pine: boolean; r: number };
    const trees: T[] = [];
    for (let k = 0; k < n * 8 && trees.length < n; k++) {
      const x = area[0] + random(`${key0}x${k}`) * (area[1] - area[0]);
      const z = area[2] + random(`${key0}z${k}`) * (area[3] - area[2]);
      if (flat(x, z) < minFlat) continue;
      if (avoid?.(x, z)) continue;
      // 木は林のかたまりに寄せる（まばらに一様に置くと、のっぺりした丘に見える）
      const patch = Math.sin(x * 0.031 + seed) * Math.cos(z * 0.027 + 0.8) + 0.6 * Math.sin(x * 0.07 - z * 0.05);
      if (patch < 0.15 && random(`${key0}q${k}`) > 0.22) continue;
      const isPine = random(`${key0}p${k}`) < pine;
      const s = isPine ? 11 + random(`${key0}s${k}`) * 8 : 6 + random(`${key0}s${k}`) * 3;
      trees.push({ x, z, y: hillY(x, z, flat, amp, seed) - 0.3, s, pine: isPine, r: random(`${key0}r${k}`) * 6.28 });
    }
    const pines = trees.filter((t) => t.pine), oaks = trees.filter((t) => !t.pine);
    const trunks = new THREE.InstancedMesh(trunkG, trunkM, trees.length);
    const lower = new THREE.InstancedMesh(coneG, pineM, pines.length);
    const upper = new THREE.InstancedMesh(coneG, pineM, pines.length);
    const blobA = new THREE.InstancedMesh(blobG, oakM, oaks.length);
    const blobB = new THREE.InstancedMesh(blobG, oakM, oaks.length);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3();
    trees.forEach((t, k) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.r);
      m.compose(p.set(t.x, t.y, t.z), q, sc.set(1, t.pine ? t.s * 0.45 : t.s * 0.4, 1));
      trunks.setMatrixAt(k, m);
    });
    pines.forEach((t, k) => {
      m.compose(p.set(t.x, t.y + t.s * 0.22, t.z), q, sc.set(t.s * 0.26, t.s * 0.55, t.s * 0.26));
      lower.setMatrixAt(k, m);
      m.compose(p.set(t.x, t.y + t.s * 0.52, t.z), q, sc.set(t.s * 0.19, t.s * 0.48, t.s * 0.19));
      upper.setMatrixAt(k, m);
    });
    oaks.forEach((t, k) => {
      m.compose(p.set(t.x, t.y + t.s * 0.55, t.z), q, sc.set(t.s * 0.42, t.s * 0.3, t.s * 0.42));
      blobA.setMatrixAt(k, m);
      m.compose(p.set(t.x + t.s * 0.22, t.y + t.s * 0.72, t.z + t.s * 0.1), q, sc.set(t.s * 0.3, t.s * 0.24, t.s * 0.3));
      blobB.setMatrixAt(k, m);
    });
    return [trunks, lower, upper, blobA, blobB];
    // 配列は毎回作り直されるので、中身で比べる（毎コマ作り直さない）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, amp, seed, area.join(","), n, key0, minFlat, avoid, pine]);
  return <group>{objs.map((o, k) => <primitive key={k} object={o} />)}</group>;
};

/** 舗装の道（roadX に沿う2車線。中央の黄色い2本線と、端の白い線。線は太め） */
export const Road010: React.FC<{ z0: number; z1: number; w?: number; lines?: boolean; xFn?: (z: number) => number }> = ({ z0, z1, w = 7.4, lines = true, xFn = roadX }) => {
  const geos = useMemo(() => {
    const strip = (off: number, ww: number, y: number) => {
      const pts: number[] = [], idx: number[] = [];
      const steps = Math.ceil(Math.abs(z1 - z0) / 2);
      for (let k = 0; k <= steps; k++) {
        const z = z0 + ((z1 - z0) * k) / steps;
        const x = xFn(z) + off;
        pts.push(x - ww / 2, y, z, x + ww / 2, y, z);
        if (k < steps) { const a = k * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      return g;
    };
    return {
      shoulder: strip(0, w + 2.6, 0.02),
      road: strip(0, w, 0.04),
      y1: strip(-0.14, 0.11, 0.06), y2: strip(0.14, 0.11, 0.06),
      e1: strip(-w / 2 + 0.25, 0.13, 0.06), e2: strip(w / 2 - 0.25, 0.13, 0.06),
    };
  }, [z0, z1, w, xFn]);
  return (
    <group>
      <mesh geometry={geos.shoulder} receiveShadow><meshStandardMaterial color="#8c826e" roughness={1} side={THREE.DoubleSide} /></mesh>
      <mesh geometry={geos.road} receiveShadow><meshStandardMaterial color="#4a4a4c" roughness={0.92} side={THREE.DoubleSide} /></mesh>
      {lines ? (
        <group>
          <mesh geometry={geos.y1}><meshStandardMaterial color="#c9a43a" roughness={0.8} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={geos.y2}><meshStandardMaterial color="#c9a43a" roughness={0.8} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={geos.e1}><meshStandardMaterial color="#d8d6ce" roughness={0.8} side={THREE.DoubleSide} /></mesh>
          <mesh geometry={geos.e2}><meshStandardMaterial color="#d8d6ce" roughness={0.8} side={THREE.DoubleSide} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

/* ---------- 家・車（よくある形。どこの家か分からない） ---------- */

/** 平屋の家（板張りか漆喰の壁、低い切妻屋根）。lit で窓が暖かく光る。前が +z */
export const Ranch010: React.FC<{ position: V3; rotY?: number; w?: number; d?: number; color: string; roof?: string; lit?: number; stucco?: boolean }> = ({ position, rotY = 0, w = 13, d = 9, color, roof = "#4a4440", lit = 0, stucco = false }) => {
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2 - 0.7, 0); s.lineTo(0, stucco ? 1.3 : 1.8); s.lineTo(d / 2 + 0.7, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: w + 1.0, bevelEnabled: false });
    g.translate(0, 0, -(w + 1.0) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [w, d, stucco]);
  const winM = useMemo(() => new THREE.MeshStandardMaterial({ color: lit ? "#3a3020" : "#2a3038", roughness: 0.35, emissive: "#ffc98a", emissiveIntensity: lit }), [lit]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.4, 0]} castShadow receiveShadow><boxGeometry args={[w, 2.8, d]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
      <mesh position={[0, 2.8, 0]} geometry={roofGeo} castShadow><meshStandardMaterial color={roof} roughness={0.95} /></mesh>
      {/* 窓（前の面から 3cm 前。F-001）と、車庫の扉 */}
      {[-w * 0.3, -w * 0.08].map((x) => (
        <mesh key={x} position={[x, 1.45, d / 2 + 0.03]} material={winM}><planeGeometry args={[1.5, 1.15]} /></mesh>
      ))}
      <mesh position={[w * 0.28, 1.1, d / 2 + 0.03]}><planeGeometry args={[3.6, 2.2]} /><meshStandardMaterial color="#d8d2c4" roughness={0.8} /></mesh>
      <mesh position={[w * 0.06, 1.05, d / 2 + 0.03]}><planeGeometry args={[0.95, 2.1]} /><meshStandardMaterial color="#6a5a48" roughness={0.7} /></mesh>
    </group>
  );
};

/** 2010年代の車（車名・ロゴ・ナンバーなし）。kind: coupe＝2ドアの低い車、suv＝背の高い車。前が +X */
export const Car10: React.FC<{ position: V3; rotationY?: number; color: string; kind: "coupe" | "suv" }> = ({ position, rotationY = 0, color, kind }) => {
  const geo = useMemo(() => {
    const suv = kind === "suv";
    const body = new THREE.Shape();
    const top = suv ? 1.22 : 0.96, bot = suv ? 0.4 : 0.3, L = suv ? 2.35 : 2.25, wr = suv ? 0.4 : 0.35, wx = suv ? 1.42 : 1.38;
    body.moveTo(-L, bot);
    body.lineTo(-L - 0.02, top - 0.32);
    body.quadraticCurveTo(-L, top, -L + 0.3, top);
    body.lineTo(L - 0.75, top - 0.02);
    body.quadraticCurveTo(L, top - (suv ? 0.12 : 0.18), L, top - 0.45);
    body.lineTo(L - 0.04, bot);
    body.lineTo(wx + wr + 0.06, bot);
    body.absarc(wx, bot + 0.04, wr + 0.04, 0, Math.PI, false);
    body.lineTo(-wx + wr + 0.04, bot);
    body.absarc(-wx, bot + 0.04, wr + 0.04, 0, Math.PI, false);
    body.closePath();
    const cab = new THREE.Shape();
    if (suv) {
      cab.moveTo(-2.25, top - 0.02); cab.lineTo(-2.18, 1.86); cab.lineTo(0.55, 1.88); cab.quadraticCurveTo(1.05, 1.62, 1.35, top - 0.02); cab.closePath();
    } else {
      cab.moveTo(-1.45, top - 0.02); cab.quadraticCurveTo(-0.85, 1.36, -0.35, 1.38); cab.lineTo(0.2, 1.38); cab.quadraticCurveTo(0.75, 1.3, 1.15, top - 0.02); cab.closePath();
    }
    const ex = (sh: THREE.Shape, depth: number, bevel: number) => {
      const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 14 });
      g.translate(0, 0, -(depth - 2 * bevel) / 2);
      return g;
    };
    return { body: ex(body, suv ? 1.9 : 1.82, 0.08), cab: ex(cab, suv ? 1.7 : 1.5, 0.05), wx, wr, bot, suv };
  }, [kind]);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.35 }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a323c", roughness: 0.25, metalness: 0.4, emissive: "#0c1016", emissiveIntensity: 1 }), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo.body} material={paint} castShadow />
      <mesh geometry={geo.cab} material={glass} castShadow />
      {geo.suv ? <mesh position={[-0.82, 1.89, 0]} material={paint}><boxGeometry args={[2.7, 0.05, 1.62]} /></mesh> : <mesh position={[-0.1, 1.39, 0]} material={paint}><boxGeometry args={[0.6, 0.04, 1.4]} /></mesh>}
      {[[geo.wx, 0.86], [geo.wx, -0.86], [-geo.wx, 0.86], [-geo.wx, -0.86]].map(([x, z], k) => (
        <mesh key={k} position={[x, geo.bot + 0.04, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[geo.wr, geo.wr, 0.24, 18]} /><meshStandardMaterial color="#0d0d0d" roughness={0.9} /></mesh>
      ))}
    </group>
  );
};

/* ---------- redding_hills ---------- */

const HILL_CAMS: Record<string, [CamKey, CamKey]> = {
  a: [{ pos: [3.6, 1.6, 30], target: [roadX(-60), 3, -60], fov: 44 }, { pos: [3.4, 1.6, 26], target: [roadX(-64), 3, -64], fov: 43.5 }],
  d: [{ pos: [-40, 0, 20], target: [30, 10, -260], fov: 46 }, { pos: [-40, 0, 17], target: [30, 10, -262], fov: 45.5 }],
  h: [{ pos: [6, 1.7, 22], target: [-40, 12, -220], fov: 46 }, { pos: [6, 1.7, 19], target: [-40, 12, -222], fov: 45.5 }],
  i: [{ pos: [-60, 0, 60], target: [20, 14, -300], fov: 40 }, { pos: [-60, 0, 58], target: [20, 14, -300], fov: 39.8 }],
};

/** 捜索の人たちの道（斜面を -z へ、間を空けて並ぶ） */
const searchAvoid = (x: number, z: number) => x > -14 && x < 42 && z > -40 && z < 20;
const SEARCH_X = [15, 19.5, 24, 28.5, 33];
const searchPath = (k: number) => (t: number): V3 => {
  const x = SEARCH_X[k] + Math.sin(t * 0.2 + k) * 0.3;
  const z = 2 - k * 1.2 - 0.62 * t;
  return [x, hillY(x, z, roadFlat) - 0.04, z];
};

/** 夕方の郊外の道：道の両側に平屋の家、窓に灯り（特定できる家なし） */
const suburbFlat: Flat = (x, z) => sm(Math.abs(x - roadX(z)), 30, 70);
const SuburbEvening: React.FC = () => (
  <group>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Ranch010 key={`e${i}`} position={[roadX(-10 - i * 20) + 16, 0, -10 - i * 20]} rotY={-Math.PI / 2} color={["#c9c2b2", "#9aa2a4", "#b8a88e", "#d2cdc2", "#a8a48e", "#c4bcb0"][i]} lit={[0.9, 0, 1.1, 0.7, 0, 1.0][i]} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <Ranch010 key={`w${i}`} position={[roadX(-20 - i * 21) - 16, 0, -20 - i * 21]} rotY={Math.PI / 2} color={["#a8b0a6", "#d0c8b6", "#8e8a80", "#bcb4a2", "#c4c8c8"][i]} lit={[0, 1.0, 0.8, 0, 1.1][i]} />
    ))}
    {/* 道の街灯（街灯と街灯の間を見る。光は弱め） */}
    {[-30, -80].map((z) => <Lamp key={z} x={roadX(z) + 5.2} z={z} armDir={-1} intensity={420} />)}
    <Sedan06 position={[roadX(-48) + 9.5, 0, -48]} rotationY={0.1} color="#7f868c" />
  </group>
);

/** 遠くの町の灯り（谷の平らな所。小さな点。カメラは止める） */
const TownLights: React.FC<{ glow: number }> = ({ glow }) => {
  const mats = useMemo(() => [new THREE.MeshStandardMaterial({ color: "#000", emissive: "#ffc88a" }), new THREE.MeshStandardMaterial({ color: "#000", emissive: "#e8eef4" })], []);
  const objs = useMemo(() => {
    const g = new THREE.BoxGeometry(1.1, 0.8, 1.1);
    const n = 2400;
    const warm = new THREE.InstancedMesh(g, mats[0], n);
    const white = new THREE.InstancedMesh(g, mats[1], n);
    const m = new THREE.Matrix4();
    let a = 0, b = 0;
    // 町の灯りは通りに沿って並ぶ（南北と東西の通り。少し傾けて、間引く）。真ん中ほど密に、白い灯り（店・通り）が多い
    const rot = 0.35, c = Math.cos(rot), sn = Math.sin(rot);
    for (let k = 0; k < n; k++) {
      const street = Math.floor(random(`tls${k}`) * 20) - 10;
      const along = (random(`tla${k}`) - 0.5) * 460;
      const ns = random(`tld${k}`) < 0.5;
      const u = ns ? street * 22 : along, v = ns ? along : street * 22;
      const x = u * c - v * sn + (random(`tjx${k}`) - 0.5) * 3;
      const z = -470 + (u * sn + v * c) * 0.8 + (random(`tjz${k}`) - 0.5) * 3;
      const d = Math.hypot(x, (z + 470) * 1.2);
      if (d > 230 || random(`tlk${k}`) < d / 300) continue;
      m.makeTranslation(x, 0.9, z);
      if (random(`tlc${k}`) < (d < 80 ? 0.45 : 0.8)) warm.setMatrixAt(a++, m);
      else white.setMatrixAt(b++, m);
    }
    warm.count = a; white.count = b;
    return [warm, white];
  }, [mats]);
  mats[0].emissiveIntensity = glow;
  mats[1].emissiveIntensity = glow * 0.8;
  return <group>{objs.map((o, k) => <primitive key={k} object={o} />)}</group>;
};
const valleyFlat: Flat = (x, z) => sm(Math.hypot(x, (z + 470) * 1.1), 250, 340);
/** 丘の上のカメラ（z=-60）のまわりと、谷への見通しには木を置かない */
const jAvoid = (x: number, z: number) => Math.hypot(x, z + 60) < 35;

export const InsertReddingHills010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const m = interpolate(frame, [0, dur - 1], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });

  if (variant === "j") {
    // 丘の上から谷の町を見下ろす。カメラは止め、空が夕方から夜へゆっくり移り、町の灯りが強くなる
    const L = LOOK010.duskWarm, N = LOOK010.nightfall;
    const cam: CamKey = { pos: [0, hillY(0, -60, valleyFlat, 2.2) + 26, -60], target: [0, 0, -470], fov: 42 };
    return (
      <Stage fog={0.0011} exposure={interpolate(m, [0, 1], [L.exp, N.exp])} bloom={0} bg={L.bg} hemi={[L.hemi[0], L.hemi[1], 0.8]}>
        <Cam006 from={cam} to={cam} near={0.5} far={2600} />
        <Sky010 stops={L.sky} to={N.sky} mix={m} r={1100} />
        <Lights010 look={L} sunScale={1 - m * 0.75} />
        <Hills flat={valleyFlat} amp={2.2} center={[0, -400]} size={1800} seg={200} land={L.land} />
        <Forest flat={valleyFlat} amp={2.2} area={[-300, 300, -260, 40]} n={260} key0="jv" avoid={jAvoid} />
        <TownLights glow={interpolate(m, [0, 1], [0.7, 1.6])} />
      </Stage>
    );
  }

  if (variant === "b") {
    const L = LOOK010.duskWarm;
    const cam: [CamKey, CamKey] = [{ pos: [-34, 9, 46], target: [roadX(-40), 1.5, -40], fov: 38 }, { pos: [-33, 9, 43], target: [roadX(-42), 1.5, -42], fov: 37.7 }];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <Hills flat={suburbFlat} land={L.land} />
        <Road010 z0={60} z1={-420} />
        <SuburbEvening />
        <Forest flat={suburbFlat} area={[-320, 320, -480, 50]} n={200} key0="hb" />
      </Stage>
    );
  }

  if (variant === "c") {
    // 昼、道のわきのゆるい斜面を並んで歩く捜索の人たち。カメラは道の向かい側から、22〜38m 離れて横から見る。歩く速さはゆっくり
    const L = LOOK010.day;
    const cam: [CamKey, CamKey] = [{ pos: [roadX(-8) - 6, 1.7, -8], target: [26, hillY(26, -14, roadFlat) + 1.4, -14], fov: 40 }, { pos: [roadX(-9) - 6, 1.7, -9.5], target: [26, hillY(26, -15.5, roadFlat) + 1.4, -15.5], fov: 39.6 }];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <Hills flat={roadFlat} land={L.land} />
        <Road010 z0={80} z1={-420} />
        <Forest flat={roadFlat} area={[-300, 300, -480, 60]} n={420} key0="hc" minFlat={0.15} avoid={searchAvoid} />
        {SEARCH_X.map((_, k) => (
          <Figure key={k} clip="Walk_Loop" path={searchPath(k)} rotationY={Math.PI} timeOffset={k * 0.37} rate={0.6} build={SEARCHERS_16[k]} glasses={false} />
        ))}
      </Stage>
    );
  }

  if (variant === "k") {
    // 昼、郊外の舗装道路を遠くへ走っていく本人の後ろ姿（28〜42m。家は描かない）。走る速さは毎秒1.8m、動きは0.7倍
    const L = LOOK010.day;
    const run = (t: number): V3 => {
      const z = -6 - 1.8 * t;
      return [roadX(z) + 2.4, 0.02, z];
    };
    const cam: [CamKey, CamKey] = [{ pos: [roadX(14) + 1.2, 1.6, 14], target: [roadX(-30) + 2.2, 1.3, -30], fov: 32 }, { pos: [roadX(12.5) + 1.2, 1.6, 12.5], target: [roadX(-34) + 2.2, 1.3, -34], fov: 31.6 }];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <Hills flat={roadFlat} land={L.land} seed={0.3} />
        <Road010 z0={80} z1={-420} />
        <Forest flat={roadFlat} seed={0.3} area={[-320, 320, -480, 70]} n={480} key0="hk" minFlat={0.15} />
        <Figure clip="Jog_Fwd_Loop" rate={0.7} rotationY={Math.PI} path={run} build={PAPINI_16} glasses={false} />
      </Stage>
    );
  }

  if (variant === "n") {
    // 曇った昼、丘の斜面の道ばたに止めた白い捜索の車（屋根の警光灯は消えた灰色。文字・しるしなし）と、斜面を遠くへ歩く3人（35m 以上）
    const L = LOOK010.gray;
    const cz = -26;
    const walk = (k: number) => (t: number): V3 => {
      const x = 34 + k * 4.5 + Math.sin(t * 0.2 + k) * 0.3;
      const z = -40 - k * 1.5 - 0.55 * t;
      return [x, hillY(x, z, roadFlat) - 0.04, z];
    };
    const avoid = (x: number, z: number) => (x > 26 && x < 52 && z > -70 && z < -30) || (Math.abs(x - roadX(z)) < 14 && z > -50 && z < 20);
    const cam: [CamKey, CamKey] = [{ pos: [roadX(2) - 1.6, 1.7, 2], target: [roadX(cz) + 9, 2.4, cz - 8], fov: 42 }, { pos: [roadX(0.5) - 1.6, 1.7, 0.5], target: [roadX(cz) + 9, 2.4, cz - 9], fov: 41.6 }];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <Hills flat={roadFlat} land={L.land} seed={1.1} />
        <Road010 z0={80} z1={-420} />
        <Forest flat={roadFlat} seed={1.1} area={[-320, 320, -480, 60]} n={460} key0="hn" minFlat={0.15} avoid={avoid} />
        <group>
          <Car10 position={[roadX(cz) + 5.4, 0.02, cz]} rotationY={Math.PI / 2 + 0.05} color="#e4e4e0" kind="suv" />
          {/* 屋根の警光灯（消えたまま。灰色のふた） */}
          <mesh position={[roadX(cz) + 5.4, 1.98, cz + 0.6]} rotation={[0, 0.05, 0]}><boxGeometry args={[1.3, 0.1, 0.26]} /><meshStandardMaterial color="#8e9296" roughness={0.4} metalness={0.3} /></mesh>
        </group>
        {[0, 1, 2].map((k) => (
          <Figure key={k} clip="Walk_Loop" path={walk(k)} rotationY={Math.PI} timeOffset={k * 0.41} rate={0.6} build={SEARCHERS_16[k + 1]} glasses={false} />
        ))}
      </Stage>
    );
  }

  const look = variant === "d" ? LOOK010.duskCold : variant === "h" ? LOOK010.winter : variant === "i" ? LOOK010.duskWarm : LOOK010.day;
  const [from, to] = HILL_CAMS[variant] ?? HILL_CAMS.a;
  // 丘の上に立つ角度（d・i）は、足もとの丘の高さにカメラを合わせる
  const lift = (k: CamKey): CamKey => (k.pos[1] === 0 ? { ...k, pos: [k.pos[0], hillY(k.pos[0], k.pos[2], roadFlat) + 3, k.pos[2]] } : k);
  const skyTo = variant === "i" ? LOOK010.duskCold.sky : undefined;
  return (
    <Stage fog={look.fog} exposure={look.exp} bloom={0} bg={look.bg} hemi={look.hemi}>
      <Cam006 from={lift(from)} to={lift(to)} near={0.3} far={1200} />
      <Sky010 stops={look.sky} to={skyTo} mix={m} />
      <Lights010 look={look} sunScale={variant === "i" ? 1 - m * 0.5 : 1} />
      <Hills flat={roadFlat} land={look.land} seed={variant === "h" ? 1.7 : 0} />
      <Road010 z0={80} z1={-420} />
      <Forest flat={roadFlat} seed={variant === "h" ? 1.7 : 0} area={[-320, 320, -480, 70]} n={480} key0={`h${variant}`} minFlat={0.15} />
    </Stage>
  );
};

/** rental_car c：乾いた丘と松の道ばたに止まった銀色の車を、遠くから */
const carAvoid = (x: number, z: number) => Math.abs(x - roadX(z)) < 40 && z > -60 && z < 40;
export const HillsRoadCar: React.FC = () => {
  const L = LOOK010.day;
  const cz = -40;
  const cam: [CamKey, CamKey] = [{ pos: [roadX(30) - 2, 2.4, 30], target: [roadX(cz) + 4.6, 0.9, cz], fov: 34 }, { pos: [roadX(27) - 2, 2.4, 27], target: [roadX(cz) + 4.6, 0.9, cz], fov: 33.7 }];
  return (
    <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
      <Sky010 stops={L.sky} />
      <Lights010 look={L} />
      <Hills flat={roadFlat} land={L.land} seed={0.6} />
      <Road010 z0={80} z1={-420} />
      <Forest flat={roadFlat} seed={0.6} area={[-320, 320, -480, 60]} n={480} key0="rc" minFlat={0.15} avoid={carAvoid} />
      <Car10 position={[roadX(cz) + 5.0, 0.02, cz]} rotationY={Math.PI / 2 + 0.06} color="#b8bcc0" kind="coupe" />
    </Stage>
  );
};

/* ---------- redding_roadside：道ばたの携帯電話 ---------- */

const dryGrassTex = () =>
  canvasTex("drygrass010", 512, 512, (c) => {
    c.fillStyle = "#a88f5c"; c.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 2600; k++) {
      const v = random(`dg${k}`);
      c.strokeStyle = `rgba(${130 + Math.floor(v * 80)},${110 + Math.floor(v * 60)},${60 + Math.floor(v * 40)},0.55)`;
      c.lineWidth = 2;
      const x = random(`dgx${k}`) * 512, y = random(`dgy${k}`) * 512, a = (random(`dga${k}`) - 0.5) * 1.2;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 18, y - Math.cos(a) * 18); c.stroke();
    }
  });

/** 道ばたの乾いた草のかたまり（カメラのそばだけ。細い葉は遠くに置かない） */
const Tufts: React.FC<{ area: [number, number, number, number]; n: number }> = ({ area, n }) => {
  const obj = useMemo(() => {
    const g = new THREE.ConeGeometry(0.009, 1, 4); g.translate(0, 0.5, 0);
    const mat = new THREE.MeshStandardMaterial({ color: "#b8a070", roughness: 1 });
    const per = 9;
    const im = new THREE.InstancedMesh(g, mat, n * per);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let k = 0; k < n; k++) {
      const x = area[0] + random(`tfx${k}`) * (area[1] - area[0]);
      const z = area[2] + random(`tfz${k}`) * (area[3] - area[2]);
      // 電話のまわり（半径 25cm）とカメラの手前には置かない
      const nearPhone = Math.hypot(x - PHONE[0], z - PHONE[1]) < 0.25 || (z > -0.3 && x > PHONE[0] - 0.2) || x < -1.5;
      for (let b = 0; b < per; b++) {
        const h = 0.1 + random(`tfh${k}-${b}`) * 0.14;
        e.set((random(`tfa${k}-${b}`) - 0.5) * 0.9, random(`tfr${k}-${b}`) * 6.28, (random(`tfc${k}-${b}`) - 0.5) * 0.9);
        q.setFromEuler(e);
        m.compose(new THREE.Vector3(x + (random(`tfo${k}-${b}`) - 0.5) * 0.06, 0, z + (random(`tfp${k}-${b}`) - 0.5) * 0.06), q, new THREE.Vector3(1, h, 1));
        if (nearPhone) m.makeScale(0, 0, 0);
        im.setMatrixAt(k * per + b, m);
      }
    }
    return im;
  }, [area, n]);
  return <primitive object={obj} />;
};

/** 画面の中身（文字なし）。music：四角い絵の枠と、太い進みの帯、丸いボタン3つ　note：通知の吹き出し1つ */
const screenTex = (kind: "music" | "note") =>
  canvasTex(`phonescreen010${kind}`, 128, 256, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, "#3a4c6a"); g.addColorStop(1, "#1c2436");
    c.fillStyle = g; c.fillRect(0, 0, 128, 256);
    c.fillStyle = "rgba(230,236,246,0.85)";
    const rr = (x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    if (kind === "music") {
      c.fillStyle = "rgba(200,180,150,0.9)"; rr(20, 40, 88, 88, 6);
      c.fillStyle = "rgba(230,236,246,0.5)"; rr(16, 156, 96, 6, 3);
      c.fillStyle = "rgba(230,236,246,0.95)"; rr(16, 156, 40, 6, 3);
      [34, 64, 94].map((x, k) => { c.beginPath(); c.arc(x, 196, k === 1 ? 11 : 8, 0, Math.PI * 2); c.fill(); });
    } else {
      rr(10, 70, 108, 40, 9);
    }
  });

/** 2016年のスマートフォン（黒い板。ロゴ・ボタン・文字なし）。glow で画面が光る（文字のない中身） */
export const Smartphone: React.FC<{ position: V3; rotation?: V3; glow?: number; screen?: "music" | "note" }> = ({ position, rotation = [0, 0, 0], glow = 0, screen = "music" }) => {
  const geo = useMemo(() => {
    const w = 0.068, l = 0.138, r = 0.009;
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -l / 2);
    s.lineTo(w / 2 - r, -l / 2); s.quadraticCurveTo(w / 2, -l / 2, w / 2, -l / 2 + r);
    s.lineTo(w / 2, l / 2 - r); s.quadraticCurveTo(w / 2, l / 2, w / 2 - r, l / 2);
    s.lineTo(-w / 2 + r, l / 2); s.quadraticCurveTo(-w / 2, l / 2, -w / 2, l / 2 - r);
    s.lineTo(-w / 2, -l / 2 + r); s.quadraticCurveTo(-w / 2, -l / 2, -w / 2 + r, -l / 2);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  const tex = glow > 0 ? screenTex(screen) : null;
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={geo} castShadow><meshStandardMaterial color="#141416" roughness={0.45} metalness={0.2} /></mesh>
      <mesh position={[0, 0.0075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.06, 0.122]} />
        {tex ? <meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={glow} roughness={0.3} /> : <meshStandardMaterial color="#0b0c0e" roughness={0.3} />}
      </mesh>
    </group>
  );
};

/** 白いイヤホン（耳に入れる2つと、細いコード）。電話のそばに輪になって落ちている */
const Earbuds: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    // 電話の下の端（-z）から出て、草の上でゆるい輪を描き、2本に分かれる手前まで
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, a = u * Math.PI * 1.6;
      pts.push(new THREE.Vector3(0.09 * Math.sin(a) + u * 0.06, 0.004, -0.05 - 0.11 * (1 - Math.cos(a)) * 0.6 - u * 0.05));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.0016, 6, false);
  }, []);
  const end = new THREE.Vector3(0.09 * Math.sin(Math.PI * 1.6) + 0.06, 0.004, -0.05 - 0.11 * (1 - Math.cos(Math.PI * 1.6)) * 0.6 - 0.05);
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eeeeea", roughness: 0.35 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo} material={white} />
      {[[-0.035, -0.04], [0.03, -0.055]].map(([dx, dz], k) => (
        <group key={k} position={[end.x + dx, 0.008, end.z + dz]} rotation={[0, k * 1.9 + 0.4, 0.3]}>
          <mesh material={white} castShadow scale={[1, 0.8, 1]}><sphereGeometry args={[0.009, 14, 10]} /></mesh>
          <mesh position={[0.016, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={white}><capsuleGeometry args={[0.0035, 0.02, 4, 8]} /></mesh>
        </group>
      ))}
    </group>
  );
};

const roadsideFlat: Flat = (x) => sm(x, 40, 120);
/** 電話の位置（道の白い線から約1.3m、草の中） */
const PHONE: [number, number] = [-1.2, -0.06];
/** 道ばたの夕方（a・b・c。第1章：夕方、夫が位置を探して見つけた。画面は光ったまま、曲が流れていた） */
const ROADSIDE_DUSK: Look = { ...LOOK010.duskWarm, hemi: ["#c8c0c4", "#4a3e32", 1.1], exp: 1.05 };
export const InsertReddingRoadside010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const L = ROADSIDE_DUSK;
  const tex = useMemo(() => {
    const t = dryGrassTex().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(10, 10);
    t.needsUpdate = true;
    return t;
  }, []);
  // 道は x=-1.6 より左。電話は草の中、道から 1.3m。イヤホンは電話の下の端から出て輪になる
  // a：電話とイヤホンを斜め上から（約0.7m）　b：少し離れて（約3m、道と草むらの中の小さな光）　c：画面に寄る（文字は読めない）
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-0.72, 0.5, 0.5], target: [-1.36, 0.02, -0.2], fov: 38 }, { pos: [-0.75, 0.47, 0.44], target: [-1.36, 0.02, -0.2], fov: 37.6 }],
    b: [{ pos: [1.1, 1.25, 2.4], target: [-1.3, 0.05, -0.3], fov: 40 }, { pos: [1.0, 1.22, 2.2], target: [-1.3, 0.05, -0.3], fov: 39.6 }],
    c: [{ pos: [-1.05, 0.22, 0.12], target: [-1.2, 0.02, -0.06], fov: 36 }, { pos: [-1.06, 0.21, 0.1], target: [-1.2, 0.02, -0.06], fov: 35.7 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={0.02} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.02} far={300} />
      <Sky010 stops={L.sky} />
      <directionalLight position={[-9, 3.5, -6]} intensity={1.0} color="#ffcf9e" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3, 0, -10]} receiveShadow><planeGeometry args={[30, 40]} /><meshStandardMaterial map={tex} roughness={1} /></mesh>
      {/* 砂利の路肩と道（白い端の線は太め） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.95, 0.005, -10]}><planeGeometry args={[0.8, 40]} /><meshStandardMaterial color="#8e8472" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-5.0, 0.008, -10]}><planeGeometry args={[5.4, 40]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.55, 0.011, -10]}><planeGeometry args={[0.12, 40]} /><meshStandardMaterial color="#d8d6ce" roughness={0.8} /></mesh>
      <Tufts area={[-1.4, 1.6, -2.2, 0.2]} n={70} />
      <Smartphone position={[PHONE[0], 0.02, PHONE[1]]} rotation={[0.04, 0.5, 0.03]} glow={0.85} screen="music" />
      <Earbuds position={[PHONE[0], 0.02, PHONE[1]]} rotY={0.5} />
      {/* 遠くの丘と松（ぼんやり） */}
      {/* 丘の地面は草の板（x 3±15）と重ならない所から始める（同じ高さの板が重なると縞になる：F-001） */}
      <Hills flat={roadsideFlat} center={[330, -150]} size={600} seg={100} land={L.land} />
    </Stage>
  );
};

/* ---------- sheriff_office：低い役所の建物 ---------- */

const officeFlat = discFlat(0, -30, 90, 170);

/** 低い役所の建物（漆喰の壁、横に長い窓の帯、入口のひさし）。前が +z、建物の前の面は z=-40 */
const LowOffice: React.FC<{ lit: number }> = ({ lit }) => {
  const winM = useMemo(() => new THREE.MeshStandardMaterial({ color: lit ? "#2e2a22" : "#34404c", roughness: 0.2, metalness: 0.4, emissive: "#ffd6a0", emissiveIntensity: lit }), [lit]);
  const wall = "#cdbd9e";
  return (
    <group position={[0, 0, -48]}>
      <mesh position={[0, 3.6, 0]} castShadow receiveShadow><boxGeometry args={[52, 7.2, 16]} /><meshStandardMaterial color={wall} roughness={0.95} /></mesh>
      {/* 屋上の縁（パラペット） */}
      <mesh position={[0, 7.45, 0]}><boxGeometry args={[52.4, 0.5, 16.4]} /><meshStandardMaterial color="#b9a98a" roughness={0.95} /></mesh>
      {/* 窓の帯（1階・2階。窓は大きく少なく） */}
      {[1.7, 5.0].map((y) => [-21, -15, -9, 9, 15, 21].map((x) => (
        <mesh key={`${x}${y}`} position={[x, y, 8.03]} material={winM}><planeGeometry args={[4.6, 1.7]} /></mesh>
      )))}
      {/* 入口：濃いガラスの扉と、ひさし、2本の柱 */}
      <mesh position={[0, 1.5, 8.03]}><planeGeometry args={[6, 3.0]} /><meshStandardMaterial color={lit ? "#3a3428" : "#2a323a"} roughness={0.2} metalness={0.4} emissive="#ffe0b0" emissiveIntensity={lit * 1.1} /></mesh>
      <mesh position={[0, 3.55, 10.2]} castShadow><boxGeometry args={[9, 0.35, 4.6]} /><meshStandardMaterial color="#bfae8e" roughness={0.9} /></mesh>
      {[-4, 4].map((x) => <mesh key={x} position={[x, 1.7, 12.1]}><boxGeometry args={[0.5, 3.4, 0.5]} /><meshStandardMaterial color="#c9b897" roughness={0.9} /></mesh>)}
      {/* 入口の前の歩道と、低い植え込み */}
      <mesh position={[0, 0.03, 14]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 12]} /><meshStandardMaterial color="#b8b2a6" roughness={0.95} /></mesh>
      {[-12, -18, 12, 18].map((x) => <mesh key={x} position={[x, 0.45, 9.6]} scale={[2.2, 0.55, 0.9]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#4e5a34" roughness={1} /></mesh>)}
      {lit ? <pointLight position={[0, 3.2, 11]} intensity={30} distance={12} color="#ffd8a8" /> : null}
    </group>
  );
};

/** 駐車場（白線は太め）と止めた車 */
const Lot: React.FC = () => (
  <group>
    <mesh position={[0, 0.02, -14]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[70, 28]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
    {Array.from({ length: 14 }, (_, k) => (
      <mesh key={k} position={[-26 + k * 4, 0.03, -21]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 5.4]} /><meshStandardMaterial color="#d8d6ce" roughness={0.8} /></mesh>
    ))}
    {[[-24, "#7a7e84"], [-16, "#e2e2de"], [-12, "#3a3e46"], [4, "#8a2e2a"], [8, "#c8c8c4"], [20, "#5a6470"]].map(([x, c]) => (
      <Sedan06 key={x as number} position={[(x as number) + 2, 0.02, -21]} rotationY={Math.PI / 2} color={c as string} />
    ))}
  </group>
);

export const InsertSheriffOffice010: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "d") return <GovHallShot variant="d" />;
  const L = variant === "b" ? LOOK010.duskWarm : LOOK010.day;
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-16, 2.2, 22], target: [2, 4, -48], fov: 46 }, { pos: [-15, 2.2, 19], target: [2, 4, -48], fov: 45.5 }],
    b: [{ pos: [7.5, 1.6, -26.5], target: [0, 2.4, -40], fov: 46 }, { pos: [7.0, 1.6, -27.5], target: [0, 2.4, -40], fov: 45.6 }],
    c: [{ pos: [38, 3.0, 26], target: [-4, 4, -50], fov: 50 }, { pos: [37, 3.0, 24], target: [-4, 4, -50], fov: 49.6 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.3} far={1200} />
      <Sky010 stops={L.sky} />
      <Lights010 look={L} />
      <Hills flat={officeFlat} amp={1.5} land={L.land} />
      <Forest flat={officeFlat} amp={1.5} area={[-320, 320, -480, 80]} n={200} key0="so" minFlat={0.5} />
      <mesh position={[0, 0.01, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 120]} /><meshStandardMaterial color="#9a8a62" roughness={1} /></mesh>
      <LowOffice lit={variant === "b" ? 0.42 : 0} />
      <Lot />
      {/* 敷地の木（植えた木。形の大きいかたまり） */}
      {[[-34, -30], [32, -32], [-30, 2], [30, 4]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.18, 0.24, 3.2, 8]} /><meshStandardMaterial color="#4a3a2c" roughness={1} /></mesh>
          <mesh position={[0, 4.2, 0]} scale={[2.6, 2.2, 2.6]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color="#4e5834" roughness={1} /></mesh>
        </group>
      ))}
    </Stage>
  );
};

/* ---------- redding_town ---------- */

/** 集合の郵便受け（台の上の箱。小さな扉の並びと、丸い鍵穴。名前・番地・文字なし）。前が +z */
const MailboxUnit: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#bdb8aa", roughness: 0.55, metalness: 0.3 }), []);
  const door = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9c4b6", roughness: 0.5, metalness: 0.3 }), []);
  const lock = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a6a66", roughness: 0.4, metalness: 0.7 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 台（太い脚） */}
      <mesh position={[0, 0.3, 0]} material={body}><boxGeometry args={[0.3, 0.6, 0.3]} /></mesh>
      <mesh position={[0, 1.25, 0]} material={body} castShadow><boxGeometry args={[0.62, 1.3, 0.44]} /></mesh>
      {/* 斜めの屋根 */}
      <mesh position={[0, 1.95, -0.02]} rotation={[-0.25, 0, 0]} material={body}><boxGeometry args={[0.68, 0.06, 0.5]} /></mesh>
      {/* 扉：3列 × 4段（前の面から 5mm 前） */}
      {[0, 1, 2].map((c) => [0, 1, 2, 3].map((r) => (
        <group key={`${c}${r}`} position={[-0.19 + c * 0.19, 0.74 + r * 0.25, 0.225]}>
          <mesh material={door}><planeGeometry args={[0.175, 0.23]} /></mesh>
          <mesh position={[0.06, 0.07, 0.004]} rotation={[Math.PI / 2, 0, 0]} material={lock}><cylinderGeometry args={[0.009, 0.009, 0.008, 12]} /></mesh>
        </group>
      )))}
    </group>
  );
};

/** 町の低い建物（漆喰・れんが色の箱、1階の店の窓、無地の日よけ。看板なし）。前が +x（通りは x=0 のまわり） */
const Block: React.FC<{ position: V3; rotY: number; w: number; h: number; color: string; awning: string }> = ({ position, rotY, w, h, color, awning }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[10, h, w]} /><meshStandardMaterial color={color} roughness={0.95} /></mesh>
    <mesh position={[5.03, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[w - 2, 2.2]} /><meshStandardMaterial color="#2e3640" roughness={0.2} metalness={0.4} /></mesh>
    <mesh position={[5.8, 3.0, 0]} rotation={[0, 0, -0.35]}><boxGeometry args={[1.6, 0.06, w - 1.6]} /><meshStandardMaterial color={awning} roughness={0.9} /></mesh>
    {h > 6 ? [-w / 4, w / 4].map((z) => (
      <mesh key={z} position={[5.03, h - 2.0, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.2, 1.6]} /><meshStandardMaterial color="#34404a" roughness={0.3} metalness={0.3} /></mesh>
    )) : null}
  </group>
);

/** 遠目の通行人（ありふれた服。制服にしない） */
const TOWN_PEOPLE: Build[] = [
  { shoulder: 0.9, width: 1.04, jacket: "#5a6470", trousers: "#2e3036", shoes: "#2a2420", skin: "#16110e", hair: "#3a2c20" },
  { shoulder: 0.8, width: 0.9, jacket: "#8a6a52", trousers: "#33363c", shoes: "#2a2420", skin: "#16110e", hair: "#5a4430", longHair: true },
];

const mainStFlat: Flat = (x, z) => sm(-z, 140, 240) * sm(Math.abs(x), 0, 30);
const townFlat: Flat = (x, z) => sm(Math.hypot(x * 0.6, z + 60), 140, 230);

/** 窓の並ぶ外壁の建物（3〜8階。窓は大きく、桟は太く少なく） */
const OfficeTower: React.FC<{ position: V3; floors: number; cols: number; w: number; color: string }> = ({ position, floors, cols, w, color }) => {
  const h = floors * 3.6 + 0.6;
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, 20]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      {Array.from({ length: floors }, (_, f) =>
        Array.from({ length: cols }, (_, c) => (
          <mesh key={`${f}-${c}`} position={[-w / 2 + (w / cols) * (c + 0.5), 1.0 + f * 3.6 + 1.1, 10.03]}>
            <planeGeometry args={[(w / cols) * 0.62, 1.9]} />
            <meshStandardMaterial color="#4a5664" roughness={0.18} metalness={0.5} />
          </mesh>
        )),
      )}
      {/* 屋上の縁 */}
      <mesh position={[0, h + 0.2, 0]}><boxGeometry args={[w + 0.4, 0.4, 20.4]} /><meshStandardMaterial color="#9a9890" roughness={0.9} /></mesh>
    </group>
  );
};

export const InsertReddingTown010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (variant === "c") return <GovHallShot variant="c" />;
  if (variant === "a") {
    const L = LOOK010.day;
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={{ pos: [2.3, 1.45, 2.6], target: [-0.2, 1.15, -0.2], fov: 38 }} to={{ pos: [2.15, 1.44, 2.35], target: [-0.2, 1.15, -0.2], fov: 37.6 }} near={0.05} far={1200} />
        <Sky010 stops={L.sky} />
        <directionalLight position={[-30, 40, 30]} intensity={2.2} color="#fff1d8" castShadow />
        <Hills flat={townFlat} land={L.land} />
        <Forest flat={townFlat} area={[-320, 320, -480, 40]} n={200} key0="ta" />
        {/* 歩道の角のコンクリートの台と、2つの郵便受け */}
        <mesh position={[0, 0.06, 0]}><boxGeometry args={[2.6, 0.12, 1.6]} /><meshStandardMaterial color="#b4b0a6" roughness={0.95} /></mesh>
        <MailboxUnit position={[-0.4, 0.12, 0]} />
        <MailboxUnit position={[0.36, 0.12, 0]} />
        {/* 通り（x に沿う）と、向こう側の平屋 */}
        <mesh position={[0, 0.03, -6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[140, 8]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[140, 4]} /><meshStandardMaterial color="#9c8c64" roughness={1} /></mesh>
        {[-26, -8, 12, 30].map((x, k) => <Ranch010 key={x} position={[x, 0, -20]} color={["#c9c2b2", "#b8a88e", "#d2cdc2", "#a8a48e"][k]} />)}
      </Stage>
    );
  }
  if (variant === "b") {
    // 昼の町の通り（z に沿う）。両側に低い建物、奥に乾いた丘。遠くを歩く2人（20m 以上）
    const L = LOOK010.day;
    const cam: [CamKey, CamKey] = [{ pos: [-3, 1.7, 26], target: [0, 4, -160], fov: 44 }, { pos: [-3, 1.7, 23], target: [0, 4, -160], fov: 43.6 }];
    const blocks = [0, 1, 2, 3, 4, 5, 6];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <Hills flat={mainStFlat} amp={1.6} land={L.land} />
        <Forest flat={mainStFlat} amp={1.6} area={[-320, 320, -480, -150]} n={160} key0="tb" />
        <mesh position={[0, 0.01, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 260]} /><meshStandardMaterial color="#9a9488" roughness={1} /></mesh>
        <mesh position={[0, 0.02, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[14, 260]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
        {blocks.map((i) => (
          <Block key={`e${i}`} position={[17, 0, -i * 16]} rotY={Math.PI} w={15} h={[5, 8, 6, 9, 5, 7, 6][i]} color={["#c8b8a0", "#9a6a52", "#d2c8b4", "#a88a6e", "#bfb2a0", "#8a5e4a", "#cfc4ae"][i]} awning={["#5a6a5a", "#7a4a3a", "#4a5a6a", "#6a5a4a", "#5a5a5a", "#4e6050", "#6a4a40"][i]} />
        ))}
        {blocks.map((i) => (
          <Block key={`w${i}`} position={[-17, 0, -8 - i * 16]} rotY={0} w={15} h={[7, 5, 9, 6, 8, 5, 6][i]} color={["#a88a6e", "#d2c8b4", "#8a5e4a", "#c8b8a0", "#bfb2a0", "#9a6a52", "#cfc4ae"][i]} awning={["#4a5a6a", "#6a5a4a", "#5a6a5a", "#7a4a3a", "#4e6050", "#5a5a5a", "#6a4a40"][i]} />
        ))}
        {[-10, -40, -70].map((z) => <Lamp key={`l${z}`} x={8.2} z={z} armDir={-1} day />)}
        {[-10, -40, -70].map((z) => <Lamp key={`r${z}`} x={-8.2} z={z - 15} armDir={1} day />)}
        {[[5.4, -18, "#c8c8c4"], [5.4, -46, "#3a3e46"], [-5.4, -30, "#7a7e84"], [-5.4, -64, "#e2e2de"]].map(([x, z, c]) => (
          <Sedan06 key={`${x}${z}`} position={[x as number, 0.02, z as number]} rotationY={-Math.PI / 2} color={c as string} />
        ))}
        {TOWN_PEOPLE.map((b, k) => (
          <Figure key={k} clip="Walk_Loop" path={(s) => [k ? -9.6 : 9.8, 0.02, (k ? -34 : -26) + (k ? 1 : -1) * 0.85 * s]} rotationY={k ? 0 : Math.PI} timeOffset={k * 0.4} rate={0.75} build={b} glasses={false} />
        ))}
        <group visible={t >= 0} />
      </Stage>
    );
  }
  // d：曇った昼の、連邦の役所の建物の前の歩道　e：曇った日の、役所の建物の窓が並ぶ外壁（2017年）
  const L = LOOK010.gray;
  if (variant === "e") {
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={{ pos: [-8, 1.7, 22], target: [4, 7, -10], fov: 44 }} to={{ pos: [-7.6, 1.7, 20.8], target: [4, 7, -10], fov: 43.7 }} near={0.3} far={1200} />
        <Sky010 stops={L.sky} />
        <Lights010 look={L} />
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#8e8a82" roughness={1} /></mesh>
        <OfficeTower position={[4, 0, -20]} floors={3} cols={7} w={40} color="#b8b2a4" />
        <mesh position={[0, 0.02, 4]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[80, 12]} /><meshStandardMaterial color="#a8a49c" roughness={0.95} /></mesh>
      </Stage>
    );
  }
  return (
    <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={{ pos: [-14, 1.7, 30], target: [6, 9, -10], fov: 46 }} to={{ pos: [-13.4, 1.7, 28], target: [6, 9, -10], fov: 45.6 }} near={0.3} far={1200} />
      <Sky010 stops={L.sky} />
      <Lights010 look={L} />
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#8a8680" roughness={1} /></mesh>
      <OfficeTower position={[6, 0, -22]} floors={8} cols={9} w={46} color="#c4bba8" />
      {/* 広い歩道、植え込みの箱、若い木 */}
      <mesh position={[0, 0.02, 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 14]} /><meshStandardMaterial color="#b4b0a8" roughness={0.95} /></mesh>
      <mesh position={[0, 0.015, 13]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[120, 9]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
      {[-18, -6, 6, 18].map((x) => (
        <group key={x} position={[x, 0, -3]}>
          <mesh position={[0, 0.3, 0]}><boxGeometry args={[3, 0.6, 1.4]} /><meshStandardMaterial color="#a8a298" roughness={0.9} /></mesh>
          <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.1, 0.13, 2.6, 8]} /><meshStandardMaterial color="#4a3a2c" roughness={1} /></mesh>
          <mesh position={[0, 3.6, 0]} scale={[1.5, 1.4, 1.5]}><sphereGeometry args={[1, 12, 9]} /><meshStandardMaterial color="#56603c" roughness={1} /></mesh>
        </group>
      ))}
      {TOWN_PEOPLE.map((b, k) => (
        <Figure key={k} clip="Walk_Loop" path={(s) => [(k ? -16 : 22) + (k ? 1 : -1) * 0.85 * s, 0.02, k ? 4.5 : 1.0]} rotationY={k ? Math.PI / 2 : -Math.PI / 2} timeOffset={k * 0.4} rate={0.75} build={b} glasses={false} />
      ))}
      <group visible={t >= 0} />
    </Stage>
  );
};
