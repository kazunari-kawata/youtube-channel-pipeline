/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（6）：刑務所の外（塀・塔・発電所・村の道）と、塀の中の運動場。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   wall_dusk a 夜。高い灰色のコンクリートの塀と見張りの塔を塀の外の下から。塔の窓は暗い。ナトリウム灯のオレンジ（カメラはゆっくり上へ、約0.8m）
 *             b 夕方。塀と塔を村の側から引いた画。塔の窓に灯り（止める）
 *             c 夜明け。村の外の丘から引いて、塀と塔、坂の下の村の屋根。6月の霧（止める）
 *   tower     a 夜。見張りの塔を塀の外の下から。塔の窓は暗い。手前に木々の影（止める）
 *             b 昼。塔の窓から見下ろす眺め。手前の木々の茂りで、その先の道は見えない（家は描かない。止める）
 *   yard      a 昼。広い運動場を塀の上から引いた画。受刑者は遠い小さな姿（けんかは描かない）。塀の影（止める）
 *   power_plant a 朝。村の発電所の高いれんがの煙突から白い蒸気 → ゆっくり細くなって消える（F-071。止める）
 *               b 夜明け。発電所の屋根の上の古いサイレン（ラッパの形、さび）を下から。煙突の蒸気はない（止める）
 *   village_night a 真夜中の村の細い道。坂の上に塀と灯り、道の真ん中のマンホール。顔のないシルエット2人（がっしりした1人、ギターケースを持つ痩せた1人）
 *                 b 同じ道を別の角度から。画面の外の車のヘッドライトの光が道を照らす（走る車は描かない）。家の裏の暗がりへ走る遠いシルエット
 *                 e 家の車寄せに止まった車のヘッドライト（車名・ナンバーなし）と、道に立つ痩せたシルエットとギターケース
 *                 c だれも来ない真夜中の道と遠くの街灯、坂の上の塀の灯り（人も車もいない）
 *                 d 村の外れの道が暗い森へ続く。遠ざかる2つの小さなシルエット。月の薄明かり
 *                 f 夜明けの静かな村の屋根と、坂の上の刑務所の塀（家は特定できない遠さ）
 *
 * 座標：塀は z = 0（外の面）に沿って x の向き。塀の中は z < 0、村は z > 0 で南へ下る坂（地面の高さは groundY）。
 * マンホールは塀の1ブロック南の交差点（x = 0, z = 45。報告書と TIGER の Barker St と Bouck St。通りの名前は出さない）。発電所は塀の南西。
 * 家は形と色を変えた木造の切妻（実在の家に似せない。番地・郵便受けの文字なし）。車は2010年代の無地のセダン（車名・ナンバーなし。走らせない）。
 * 人物は顔のないシルエット（マット MATT_15、スウェット SWEAT_15U）。撃つ・もみ合い・親しげな場面は描かない。
 */
import React, { useMemo, useRef } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { PoleLamp } from "./Scenes013c";
import { Sky010, Stops } from "./Scenes010b";
import { Box015, GRADE_15, ss015 } from "./Scenes015a";
import { INMATES_15, MATT_15, SWEAT_15U } from "./People015";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const WALL_H = 9, TOWER_X = 40, X_INT = 0, Z_INT = 45;
const PLANT: V3 = [-70, 0, 95];

/** 地面の高さ：塀の中は平ら、塀の外は南へ下る坂（村）、その先の谷から丘へ上る */
export const groundY = (z: number) => (z <= 2 ? 0 : z <= 170 ? -0.05 * (z - 2) : -8.4 + 0.12 * (z - 170));

type Look = "night" | "dusk" | "dawn" | "day" | "morning";
const LOOKS: Record<Look, { sky: Stops; hemi: [string, string, number]; exposure: number; fog: number; sun?: { pos: V3; color: string; i: number }; lamps: boolean }> = {
  night: { sky: [[0, "#06080c"], [0.5, "#1a2230"], [0.62, "#0e141e"], [1, "#05070b"]], hemi: ["#4a5a7a", "#141210", 0.62], exposure: 1.4, fog: 0.005, lamps: true },
  dusk: { sky: [[0, "#2a2420"], [0.5, "#e4a66c"], [0.58, "#9a8aa0"], [1, "#3c4a6a"]], hemi: ["#c4a88c", "#2a2420", 0.7], exposure: 1.05, fog: 0.004, sun: { pos: [-120, 18, 60], color: "#f0a060", i: 1.0 }, lamps: true },
  dawn: { sky: [[0, "#3a3e44"], [0.5, "#c8ccd0"], [0.6, "#a8b4c4"], [1, "#6a7a92"]], hemi: ["#b8c2cc", "#3a3a36", 0.75], exposure: 1.05, fog: 0.0045, sun: { pos: [120, 14, 40], color: "#e8d8c8", i: 0.45 }, lamps: false },
  day: { sky: [[0, "#5a5e58"], [0.5, "#d8e2ea"], [0.65, "#9fb8d4"], [1, "#6a8cb8"]], hemi: ["#dfe8f0", "#4a4a40", 0.95], exposure: 0.95, fog: 0.002, sun: { pos: [-60, 90, 80], color: "#fff6e6", i: 1.3 }, lamps: false },
  morning: { sky: [[0, "#4a4e4c"], [0.5, "#a8b8c8"], [0.56, "#6f8fb8"], [1, "#3c5c8c"]], hemi: ["#d4dce4", "#46443c", 0.85], exposure: 0.95, fog: 0.0025, sun: { pos: [100, 30, 60], color: "#fff0dc", i: 1.0 }, lamps: false },
};

/* ---------- テクスチャ ---------- */

/** 塀のコンクリート（灰色のむらと、3m ごとの太い継ぎ目、雨のしみ） */
export const wallTex = () =>
  canvasTex("extwall015", 256, 256, (c) => {
    c.fillStyle = "#8d8b84"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 700; i++) {
      c.fillStyle = `rgba(${random(`ew${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${random(`ea${i}`) * 0.06})`;
      c.fillRect(random(`ex${i}`) * 256, random(`ey${i}`) * 256, 4 + random(`ez${i}`) * 14, 3 + random(`eh${i}`) * 12);
    }
    for (let i = 0; i < 5; i++) { c.fillStyle = `rgba(40,40,36,${0.03 + random(`es${i}`) * 0.05})`; c.fillRect(random(`ek${i}`) * 256, 0, 20 + random(`el${i}`) * 30, 90 + random(`em${i}`) * 80); }
    c.fillStyle = "rgba(40,40,36,0.45)"; c.fillRect(0, 0, 5, 256);
  });

/** 家の板張り（太めの横の板目。細い線は遠くでちらつくので幅を取る） */
const sidingTex = (key: string, base: string) =>
  canvasTex(`siding015-${key}`, 128, 128, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) { c.fillStyle = "rgba(0,0,0,0.16)"; c.fillRect(0, y + 12, 128, 4); c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(0, y, 128, 3); }
  });

/** れんが（発電所。太めの目地） */
const brickTex = () =>
  canvasTex("plantbrick015", 128, 128, (c) => {
    c.fillStyle = "#7a4636"; c.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
      c.fillStyle = `rgba(${random(`pb${r}${k}`) > 0.5 ? "255,220,200" : "0,0,0"},${random(`pq${r}${k}`) * 0.1})`;
      c.fillRect(((k * 32 + (r % 2) * 16) % 128) + 2, r * 16 + 2, 28, 12);
    }
    c.fillStyle = "rgba(60,50,44,0.55)";
    for (let r = 0; r < 8; r++) { c.fillRect(0, r * 16, 128, 3); for (let k = 0; k < 4; k++) c.fillRect((k * 32 + (r % 2) * 16) % 128, r * 16, 3, 16); }
  });

/** 蒸気・霧の丸いぼかし */
export const puffTex = () =>
  canvasTex("puff015", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, "rgba(240,240,236,0.8)"); g.addColorStop(0.6, "rgba(240,240,236,0.35)"); g.addColorStop(1, "rgba(240,240,236,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  });

const repT = (t: THREE.Texture, rx: number, ry: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };

/* ---------- 地面・塀・塔 ---------- */

const Ground: React.FC<{ look: Look }> = ({ look }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(700, 560, 140, 112);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, 160);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const color = look === "day" || look === "morning" ? "#5e6a48" : look === "dawn" ? "#55604a" : "#3a4034";
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color={color} roughness={1} /></mesh>;
};

/** 道（地面より4cm 上の帯。坂に沿う）。axis：x の向きか z の向き */
const Road: React.FC<{ axis: "x" | "z"; at: number; from: number; to: number; w?: number }> = ({ axis, at, from, to, w = 7 }) => {
  const geo = useMemo(() => {
    const L = to - from, n = Math.max(2, Math.round(L / 2));
    const g = new THREE.PlaneGeometry(axis === "x" ? L : w, axis === "x" ? w : L, axis === "x" ? n : 1, axis === "x" ? 1 : n);
    g.rotateX(-Math.PI / 2);
    g.translate(axis === "x" ? (from + to) / 2 : at, 0, axis === "x" ? at : (from + to) / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, groundY(p.getZ(i)) + 0.04);
    g.computeVertexNormals();
    return g;
  }, [axis, at, from, to, w]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color="#3e3e3c" roughness={0.9} /></mesh>;
};

/** 塀（外の面は z = 0、厚さ1m、高さ9m）と、上の縁 */
const Wall: React.FC = () => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(wallTex(), 400 / 3, 1), roughness: 0.95 }), []);
  return (
    <group>
      <mesh position={[0, WALL_H / 2, -0.5]} material={mat} castShadow receiveShadow><boxGeometry args={[400, WALL_H, 1]} /></mesh>
      <Box015 p={[0, WALL_H + 0.12, -0.5]} s={[400, 0.24, 1.3]} color="#7c7a73" rough={0.9} />
    </group>
  );
};

/** 見張りの塔（塀から外へ張り出した四角い柱と、上の窓の部屋）。lit：窓の灯り（0〜1） */
const Tower: React.FC<{ x: number; lit: number }> = ({ x, lit }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(wallTex(), 1, 3), roughness: 0.95 }), []);
  const win = lit > 0 ? "#f0c070" : "#1a1e24";
  return (
    <group position={[x, 0, 0.8]}>
      <mesh position={[0, 6.2, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[3.6, 12.4, 3.6]} /></mesh>
      {/* 窓の部屋（4面に横長の窓）と、張り出した屋根 */}
      <Box015 p={[0, 12.5, 0]} s={[4.4, 0.25, 4.4]} color="#6e6c66" rough={0.9} />
      <Box015 p={[0, 13.7, 0]} s={[4.0, 2.2, 4.0]} color="#7d7b74" rough={0.9} />
      {[0, 1, 2, 3].map((k) => (
        <group key={k} rotation={[0, (k * Math.PI) / 2, 0]}>
          <mesh position={[0, 13.85, 2.02]}><planeGeometry args={[3.0, 1.1]} /><meshStandardMaterial color={win} emissive={win} emissiveIntensity={lit * 0.9} roughness={0.4} /></mesh>
          {[-0.75, 0.75].map((d) => <Box015 key={d} p={[d, 13.85, 2.04]} s={[0.1, 1.1, 0.06]} color="#5a5852" cast={false} />)}
        </group>
      ))}
      <Box015 p={[0, 14.95, 0]} s={[4.8, 0.3, 4.8]} color="#4a4844" rough={0.9} />
      <Box015 p={[0, 15.35, 0]} s={[3.2, 0.5, 3.2]} color="#4a4844" rough={0.9} />
      {lit > 0 ? <pointLight position={[0, 13.6, 2.6]} intensity={6 * lit} distance={14} decay={1.4} color="#f0c070" /> : null}
    </group>
  );
};

/** 塀の中の古い監房棟の屋根の線（外から塀越しに見える。れんがの箱と窓の列） */
const Blocks: React.FC<{ look: Look }> = ({ look }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(brickTex(), 30, 6), color: "#a89a8e", roughness: 0.95 }), []);
  const lit = look === "night" || look === "dusk";
  return (
    <group>
      {[[-55, -40, 70, 16], [30, -45, 60, 15], [-5, -95, 90, 18]].map(([x, z, w, h], i) => (
        <group key={i}>
          <mesh position={[x, h / 2, z]} material={mat} castShadow receiveShadow><boxGeometry args={[w, h, 18]} /></mesh>
          <Box015 p={[x, h + 0.6, z]} s={[w + 0.6, 1.2, 18.6]} color="#4e4a46" rough={0.95} />
          {/* 外向きの面の窓の列（灯りは弱く） */}
          {Array.from({ length: Math.floor(w / 4) }, (_, k) => x - w / 2 + 2 + k * 4).map((wx) => (
            <mesh key={wx} position={[wx, h * 0.72, z + 9.02]}><planeGeometry args={[1.2, 2.4]} /><meshStandardMaterial color={lit ? "#c8a86a" : "#2a2e34"} emissive={lit ? "#c8a86a" : "#000"} emissiveIntensity={lit ? 0.35 : 0} roughness={0.5} /></mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

/** 塀の中の灯り（塀の上から外へこぼれるオレンジの光。柱は塀の陰で見えない） */
const WallGlow: React.FC = () => (
  <group>
    {[-90, -50, -15, 20, 60, 100].map((x) => (
      <group key={x}>
        <pointLight position={[x, WALL_H + 3.5, -6]} intensity={30} distance={40} decay={1.5} color="#ffab55" />
        <mesh position={[x, WALL_H + 3.2, -6]}><boxGeometry args={[0.8, 0.25, 0.4]} /><meshStandardMaterial color="#333" emissive="#ffab55" emissiveIntensity={2.0} /></mesh>
        <mesh position={[x, (WALL_H + 3.2) / 2, -6.2]}><cylinderGeometry args={[0.15, 0.2, WALL_H + 3.2, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.7} /></mesh>
      </group>
    ))}
  </group>
);

/** 塀の外の面を照らす灯り（塀の上の縁に、外向きのナトリウム灯。25m ごと） */
const WallLamps: React.FC = () => (
  <group>
    {Array.from({ length: 13 }, (_, k) => -150 + k * 25).map((x) => (
      <group key={x}>
        <mesh position={[x, WALL_H + 0.45, 0.35]}><boxGeometry args={[0.5, 0.22, 0.4]} /><meshStandardMaterial color="#333" emissive="#ffab55" emissiveIntensity={1.6} /></mesh>
        <pointLight position={[x, WALL_H + 0.2, 1.6]} intensity={42} distance={34} decay={1.45} color="#ffab55" />
      </group>
    ))}
  </group>
);

/* ---------- 村 ---------- */

/** 木造の切妻の家（実在の家に似せない）。正面は +x か −x（face）。lit：窓の灯り */
const House: React.FC<{ x: number; z: number; w: number; d: number; h: number; color: string; roof: string; face: 1 | -1; lit?: number; seed: string }> = ({ x, z, w, d, h, color, roof, face, lit = 0, seed }) => {
  const y = groundY(z);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(sidingTex(seed, color), w / 2, h / 2), roughness: 0.9 }), [seed, color, w, h]);
  const roofGeo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.4, 0); sh.lineTo(d / 2 + 0.4, 0); sh.lineTo(0, d * 0.42); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: w + 0.6, bevelEnabled: false }); g.translate(0, 0, -(w + 0.6) / 2); return g;
  }, [d, w]);
  const win = lit > 0 ? "#f2c27a" : "#22262c";
  return (
    <group position={[x, y - 0.3, z]}>
      <mesh position={[0, h / 2, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
      {/* 屋根（切妻。棟は x の向き） */}
      <mesh geometry={roofGeo} position={[0, h, 0]} rotation={[0, Math.PI / 2, 0]} castShadow><meshStandardMaterial color={roof} roughness={0.95} /></mesh>
      {/* 正面の窓2つと戸（壁から3cm 前） */}
      {[-w * 0.28, w * 0.28].map((wx, k) => (
        <group key={k}>
          <mesh position={[wx, h * 0.62, face * (d / 2 + 0.03)]} rotation={[0, face > 0 ? 0 : Math.PI, 0]}><planeGeometry args={[1.0, 1.3]} /><meshStandardMaterial color={win} emissive={win} emissiveIntensity={lit * (random(`hl${seed}${k}`) > 0.5 ? 0.8 : 0)} roughness={0.4} /></mesh>
          <Box015 p={[wx, h * 0.62 - 0.72, face * (d / 2 + 0.05)]} s={[1.15, 0.08, 0.08]} color="#d8d2c4" cast={false} />
        </group>
      ))}
    </group>
  );
};

/** 村の家々（交差点の周り。家は道から下がった所。交差点のすぐ角には建てない） */
const Village: React.FC<{ lit: number }> = ({ lit }) => {
  const houses = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; h: number; color: string; roof: string; face: 1 | -1; seed: string }[] = [];
    const colors = ["#b9b2a0", "#8e9aa0", "#c4b48c", "#9a8a78", "#a8b0a0", "#d0ccc0", "#7e8a7a"];
    const roofs = ["#3a3634", "#4a3e38", "#2e3236", "#53483e"];
    // 南北の道（x = 0）の両側
    for (let i = 0; i < 10; i++) for (const s of [-1, 1] as const) {
      const z = Z_INT + 18 + i * 13 + (random(`vz${i}${s}`) - 0.5) * 3;
      out.push({ x: s * (14 + random(`vx${i}${s}`) * 3), z, w: 8 + random(`vw${i}${s}`) * 3, d: 7 + random(`vd${i}${s}`) * 2, h: 5 + random(`vh${i}${s}`) * 2, color: colors[(i * 2 + (s > 0 ? 1 : 0)) % colors.length], roof: roofs[(i + (s > 0 ? 1 : 0)) % roofs.length], face: (s > 0 ? -1 : 1) as 1 | -1, seed: `n${i}${s}` });
    }
    // 東西の道（z = Z_INT）の南側（塀の側には建てない）
    for (let i = 0; i < 8; i++) for (const s of [-1, 1] as const) {
      const x = s * (22 + i * 13 + (random(`ex${i}${s}`) - 0.5) * 3);
      out.push({ x, z: Z_INT + 13 + random(`ez${i}${s}`) * 2, w: 8 + random(`ew${i}${s}`) * 3, d: 8, h: 5.5 + random(`eh${i}${s}`) * 1.5, color: colors[(i + 3 + (s > 0 ? 2 : 0)) % colors.length], roof: roofs[(i + 2) % roofs.length], face: 1, seed: `e${i}${s}` });
    }
    return out;
  }, []);
  return <group>{houses.map((h) => <House key={h.seed} {...h} face={h.face} lit={lit} />)}</group>;
};

/** 道の真ん中のマンホールのふた（鉄の丸。道より1cm 上） */
const Manhole: React.FC = () => (
  <group position={[X_INT, groundY(Z_INT) + 0.05, Z_INT]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.36, 32]} /><meshStandardMaterial color="#2a2826" roughness={0.55} metalness={0.5} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]}><ringGeometry args={[0.3, 0.33, 32]} /><meshStandardMaterial color="#3a3734" roughness={0.6} metalness={0.4} /></mesh>
  </group>
);

/** 木（広葉樹と針葉樹）。y は地面の高さに合わせる */
export const Tree: React.FC<{ x: number; z: number; h: number; pine?: boolean; color: string; seed: string; y?: number }> = ({ x, z, h, pine = false, color, seed, y }) => (
  <group position={[x, y ?? groundY(z), z]}>
    <mesh position={[0, h * 0.3, 0]} castShadow><cylinderGeometry args={[h * 0.025, h * 0.04, h * 0.6, 7]} /><meshStandardMaterial color="#3e3228" roughness={1} /></mesh>
    {pine
      ? [0, 1, 2].map((k) => (
          <mesh key={k} position={[0, h * (0.45 + k * 0.2), 0]} castShadow><coneGeometry args={[h * (0.26 - k * 0.06), h * 0.38, 9]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
        ))
      : [0, 1, 2].map((k) => (
          <mesh key={k} position={[(random(`t${seed}${k}`) - 0.5) * h * 0.3, h * (0.62 + k * 0.12), (random(`u${seed}${k}`) - 0.5) * h * 0.3]} castShadow>
            <sphereGeometry args={[h * (0.26 - k * 0.04), 10, 8]} />
            <meshStandardMaterial color={color} roughness={1} />
          </mesh>
        ))}
  </group>
);

export const Woods: React.FC<{ seed: string; n: number; x: [number, number]; z: [number, number]; h: [number, number]; pine?: number; colors: string[]; avoid?: (x: number, z: number) => boolean; ground?: (x: number, z: number) => number }> = ({ seed, n, x, z, h, pine = 0.4, colors, avoid, ground }) => {
  const trees = useMemo(() => {
    const out: { x: number; z: number; h: number; pine: boolean; color: string; s: string }[] = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) {
      const px = x[0] + random(`wx${seed}${i}`) * (x[1] - x[0]), pz = z[0] + random(`wz${seed}${i}`) * (z[1] - z[0]);
      if (avoid?.(px, pz)) continue;
      out.push({ x: px, z: pz, h: h[0] + random(`wh${seed}${i}`) * (h[1] - h[0]), pine: random(`wp${seed}${i}`) < pine, color: colors[Math.floor(random(`wc${seed}${i}`) * colors.length)], s: `${seed}${i}` });
    }
    return out;
  }, [seed, n, x, z, h, pine, colors, avoid]);
  return <group>{trees.map((t) => <Tree key={t.s} x={t.x} z={t.z} h={t.h} pine={t.pine} color={t.color} seed={t.s} y={ground ? ground(t.x, t.z) : undefined} />)}</group>;
};

/** 発電所（れんがの建物と高い煙突、屋根のサイレン）。steam：煙突の蒸気の濃さ（0〜1） */
const PowerPlant: React.FC<{ steam: number }> = ({ steam }) => {
  const frame = useCurrentFrame();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(brickTex(), 6, 3), roughness: 0.95 }), []);
  const chim = useMemo(() => new THREE.MeshStandardMaterial({ map: repT(brickTex(), 3, 12), roughness: 0.95 }), []);
  const puff = useMemo(() => puffTex(), []);
  const [px, , pz] = PLANT;
  const y0 = groundY(pz);
  return (
    <group position={[px, y0, pz]}>
      <mesh position={[0, 4.5, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[22, 9, 12]} /></mesh>
      <Box015 p={[0, 9.15, 0]} s={[22.6, 0.3, 12.6]} color="#3e3a36" rough={0.95} />
      {/* 正面の高い窓（灯りなし） */}
      {[-7, -2.3, 2.3, 7].map((x) => <mesh key={x} position={[x, 4.6, 6.02]}><planeGeometry args={[2, 4.6]} /><meshStandardMaterial color="#2a2c30" roughness={0.5} /></mesh>)}
      {/* 煙突 */}
      <mesh position={[7, 15, -2]} material={chim} castShadow><cylinderGeometry args={[1.0, 1.4, 30, 20]} /></mesh>
      <Box015 p={[7, 30.2, -2]} s={[2.4, 0.5, 2.4]} color="#3a3632" rough={0.95} />
      {/* 屋根の上の古いサイレン（柱とラッパ形の口2つ。さびの色） */}
      <group position={[-5, 9.3, 4.6]}>
        <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.12, 0.14, 2.4, 10]} /><meshStandardMaterial color="#5a4436" roughness={0.8} metalness={0.4} /></mesh>
        <mesh position={[0, 2.55, 0]}><cylinderGeometry args={[0.35, 0.35, 0.5, 16]} /><meshStandardMaterial color="#6a4a36" roughness={0.8} metalness={0.4} /></mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.75, 2.55, 0]} rotation={[0, 0, (s * Math.PI) / 2]}>
            <cylinderGeometry args={[0.16, 0.46, 1.0, 20, 1, true]} />
            <meshStandardMaterial color="#7a5038" roughness={0.75} metalness={0.45} side={THREE.DoubleSide} />
          </mesh>
        ))}
      </group>
      {/* 蒸気（ゆっくり上へ。steam で濃さが変わる） */}
      {steam > 0.001
        ? Array.from({ length: 10 }, (_, k) => k).map((k) => {
            const ph = ((frame / 30) * 0.12 + k / 10) % 1;
            return (
              <mesh key={k} position={[7 + ph * 4, 31 + ph * 16, -2 + (random(`sp${k}`) - 0.5) * 2]} scale={3.5 + ph * 9}>
                <planeGeometry args={[1, 1]} />
                <meshBasicMaterial map={puff} color="#f4f4f2" transparent opacity={steam * Math.min(1, 1.6 * Math.sin(Math.PI * Math.min(1, ph * 1.2)))} depthWrite={false} fog={false} />
              </mesh>
            );
          })
        : null}
    </group>
  );
};

/** 2010年代の無地のセダン（車名・ロゴ・ナンバーなし。走らせない）。前は +x。lights：ヘッドライト */
export const Sedan15: React.FC<{ position: V3; rotY?: number; color?: string; lights?: boolean }> = ({ position, rotY = 0, color = "#5a5e64", lights = false }) => {
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.4, 0.3); s.lineTo(-2.42, 0.8); s.quadraticCurveTo(-2.2, 0.95, -1.4, 1.0); s.lineTo(-0.9, 1.45); s.quadraticCurveTo(0.2, 1.52, 0.9, 1.4); s.lineTo(1.5, 1.0);
    s.quadraticCurveTo(2.35, 0.92, 2.42, 0.62); s.lineTo(2.4, 0.3); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); g.translate(0, 0, -0.9); return g;
  }, []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={body} castShadow><meshStandardMaterial color={color} roughness={0.45} metalness={0.3} /></mesh>
      {/* 窓（暗いガラス。車体から外へ） */}
      <mesh position={[0.0, 1.22, 0]} scale={[1, 1, 1]}><boxGeometry args={[2.1, 0.36, 1.86]} /><meshStandardMaterial color="#1a1d22" roughness={0.2} metalness={0.4} /></mesh>
      {[[-1.45, -0.9], [-1.45, 0.9], [1.45, -0.9], [1.45, 0.9]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.34, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.34, 0.34, 0.24, 18]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>
      ))}
      {[-0.6, 0.6].map((z) => (
        <mesh key={z} position={[2.44, 0.72, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.36, 0.14]} /><meshStandardMaterial color="#e8e4d8" emissive="#fff2d8" emissiveIntensity={lights ? 1.6 : 0} /></mesh>
      ))}
      {lights ? <spotLight position={[2.6, 0.75, 0]} target-position={[12, 0, 0]} angle={0.45} penumbra={0.6} intensity={60} distance={30} decay={1.4} color="#fff2d8" castShadow /> : null}
    </group>
  );
};

/** ギターケース（持つ手の横に下げる形。ケースだけ） */
const GuitarCase: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.0, 0]} scale={[0.12, 0.46, 0.17]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#1c1c1e" roughness={0.6} /></mesh>
    <mesh position={[0, 0.42, 0]} scale={[0.08, 0.3, 0.1]} castShadow><sphereGeometry args={[1, 12, 10]} /><meshStandardMaterial color="#1c1c1e" roughness={0.6} /></mesh>
  </group>
);

/** 画面の外の車のヘッドライトが道を照らす（光だけ。ゆっくり動く） */
const PassingBeam: React.FC<{ p0: V3; p1: V3; dir: V3 }> = ({ p0, p1, dir }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const u = frame / Math.max(1, dur - 1);
  const k = ss015(0.0, 1.0, u);
  const fade = interpolate(u, [0, 0.12, 0.9, 1], [0, 1, 1, 0.6], clamp);
  const ref = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const pos: V3 = [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k];
  target.position.set(pos[0] + dir[0], pos[1] + dir[1], pos[2] + dir[2]);
  target.updateMatrixWorld();
  return (
    <group>
      <primitive object={target} />
      {[-0.65, 0.65].map((d) => (
        <spotLight key={d} ref={d < 0 ? ref : undefined} target={target} position={[pos[0] + d * 0.2, pos[1], pos[2] + d]} angle={0.42} penumbra={0.6} intensity={45 * fade} distance={40} decay={1.4} color="#fff2d8" />
      ))}
    </group>
  );
};

/* ---------- 舞台 ---------- */

const World: React.FC<{ look: Look; cam: [CamKey, CamKey]; towerLit?: number; steam?: number; village?: boolean; houseLit?: number; children?: React.ReactNode; fogMul?: number; plant?: boolean; inside?: boolean; clearHill?: boolean; clear?: (x: number, z: number) => boolean }> = ({
  look, cam, towerLit = 0, steam = 0, village = true, houseLit = 0, children, fogMul = 1, plant = true, inside = false, clearHill = false, clear,
}) => {
  const L = LOOKS[look];
  const avoidRoads = (x: number, z: number) => Math.abs(x) < 12 || Math.abs(z - Z_INT) < 10 || z < 6;
  return (
    <Stage fog={L.fog * fogMul} exposure={L.exposure} bloom={0.12} bg={L.sky[1][1]} grade={GRADE_15} hemi={L.hemi}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.1} far={900} />
      <Sky010 stops={L.sky} />
      {L.sun ? (
        <directionalLight position={L.sun.pos} intensity={L.sun.i} color={L.sun.color} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
          shadow-camera-left={-120} shadow-camera-right={120} shadow-camera-top={120} shadow-camera-bottom={-120} shadow-camera-far={500} />
      ) : null}
      {look === "night" ? <directionalLight position={[-40, 60, 120]} intensity={0.45} color="#8fa2c8" /> : null}
      <Ground look={look} />
      <Wall />
      <Tower x={TOWER_X} lit={towerLit} />
      <Tower x={-TOWER_X} lit={towerLit} />
      <Tower x={-120} lit={towerLit} />
      <Blocks look={look} />
      {L.lamps ? <WallGlow /> : null}
      {L.lamps && !inside ? <WallLamps /> : null}
      {inside ? null : (
        <group>
          <Road axis="x" at={Z_INT} from={-200} to={200} />
          <Road axis="z" at={X_INT} from={Z_INT} to={240} w={6} />
          <Road axis="x" at={10} from={-200} to={200} w={6} />
          <Manhole />
          {village ? <Village lit={houseLit} /> : null}
          {plant ? <PowerPlant steam={steam} /> : null}
          <Woods seed="near" n={60} x={[-160, 160]} z={[6, 160]} h={[9, 15]} pine={0.35} colors={look === "day" || look === "morning" ? ["#3e5a32", "#4a6638", "#34502e"] : ["#2a3a26", "#33442c", "#243020"]} avoid={(x, z) => avoidRoads(x, z) || (Math.abs(x) < 30 && z < 160 && z > 50) || (x > -95 && x < -45 && z > 80 && z < 140) || (clear?.(x, z) ?? false)} />
          <Woods seed="far" n={90} x={[-260, 260]} z={[175, 320]} h={[12, 20]} pine={0.65} colors={["#1f2e1c", "#2a3a24", "#22301e"]} avoid={(x, z) => (clearHill && Math.abs(x + 25) < 40 && z > 190) || (clear?.(x, z) ?? false)} />
          {/* 街灯（まばら） */}
          {L.lamps ? (
            <group>
              <PoleLamp position={[-4.2, groundY(Z_INT + 6), Z_INT + 6]} h={7} intensity={420} armDir={1} />
              <PoleLamp position={[4.5, groundY(Z_INT + 70), Z_INT + 70]} h={7} intensity={380} armDir={-1} />
              <PoleLamp position={[48, groundY(Z_INT - 4), Z_INT - 4]} h={7} intensity={380} armDir={-1} />
            </group>
          ) : null}
        </group>
      )}
      {children}
    </Stage>
  );
};

const still = (pos: V3, target: V3, fov: number): [CamKey, CamKey] => [{ pos, target, fov }, { pos, target, fov }];

export const InsertWallDusk015: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") return <World look="dusk" cam={still([6, groundY(Z_INT + 2) + 1.7, Z_INT + 2], [TOWER_X, 9, 0], 42)} towerLit={1} houseLit={0.6} />;
  if (variant === "c") return <World look="dawn" cam={still([-30, groundY(250) + 14, 250], [10, 4, 0], 30)} houseLit={0} clearHill />;
  // a：塀の外の下から、塔と塀を見上げる（ゆっくり上へ）
  const y = groundY(16);
  return <World look="night" cam={[{ pos: [24, y + 1.5, 16], target: [TOWER_X, 9.5, 0], fov: 50 }, { pos: [24, y + 2.3, 16], target: [TOWER_X, 10.6, 0], fov: 50 }]} village={false} />;
};

export const InsertTower015: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    // 昼：塔の窓の部屋の中から、窓枠ごしに見下ろす。手前の木々の茂りで道は見えない
    return (
      <World look="day" cam={still([TOWER_X - 0.3, 14.15, 1.3], [TOWER_X - 22, 3, 30], 56)} village={false}>
        <Woods seed="tw" n={70} x={[2, TOWER_X - 2]} z={[6, 42]} h={[12, 16]} pine={0.15} colors={["#3e5a32", "#4a6638", "#34502e", "#52703c"]} />
        {/* 窓の部屋の内側（窓枠・下の壁・天井。カメラの近く） */}
        <group position={[TOWER_X, 0, 0.8]}>
          <Box015 p={[0, 13.15, 1.95]} s={[4.0, 0.9, 0.1]} color="#6a6862" cast={false} />
          <Box015 p={[0, 14.55, 1.95]} s={[4.0, 0.5, 0.1]} color="#6a6862" cast={false} />
          {[-1.75, -0.75, 0.75, 1.75].map((d) => <Box015 key={d} p={[d, 13.85, 1.96]} s={[0.12, 1.3, 0.12]} color="#4e4c48" cast={false} />)}
          <Box015 p={[0, 13.62, 1.7]} s={[3.8, 0.05, 0.5]} color="#5a5852" cast={false} />
        </group>
      </World>
    );
  }
  // a：夜の塔を塀の外の下から。手前に木々のシルエット
  const z = 22, y = groundY(z);
  return (
    <World look="night" cam={still([TOWER_X - 9, y + 1.6, z], [TOWER_X, 12.5, 0.8], 46)} village={false}>
      <Tree x={TOWER_X - 12.5} z={z - 4} h={13} color="#1c2618" seed="ta1" />
      <Tree x={TOWER_X - 4} z={z - 3} h={11} pine color="#1a2416" seed="ta2" />
    </World>
  );
};

export const InsertYard015: React.FC<SceneProps> = () => {
  // 塀の中の運動場（塀の上から北へ。南の日差しで塀の影が手前に落ちる）。受刑者は遠い小さな姿
  const people: V3[] = useMemo(() => Array.from({ length: 22 }, (_, k) => [-30 + random(`yx${k}`) * 60, 0, -14 - random(`yz${k}`) * 22] as V3), []);
  return (
    <World look="day" cam={still([0, 10.6, -0.2], [0, 0, -28], 50)} inside>
      {/* 運動場の土（地面より2cm 上）と、奥の建物の前の金網の柵は描かない（細い線のちらつき） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -22]} receiveShadow><planeGeometry args={[80, 40]} /><meshStandardMaterial color="#8a7c64" roughness={1} /></mesh>
      {people.map((p, k) => <Figure key={k} clip={k % 4 === 0 ? "Walk_Loop" : "Idle_Loop"} position={p} rotationY={random(`yr${k}`) * Math.PI * 2} timeOffset={k * 0.37} build={INMATES_15[k % INMATES_15.length]} glasses={false} />)}
    </World>
  );
};

export const InsertPowerPlant015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const [px, , pz] = PLANT;
  if (variant === "b") {
    // 夜明け：屋根の上のサイレンを下から。蒸気はない
    return <World look="dawn" cam={still([px - 9, groundY(pz + 32) + 1.6, pz + 32], [px - 5, groundY(pz) + 11.4, pz + 4.6], 22)} />;
  }
  // a：朝。煙突の蒸気が、区間の中でゆっくり細くなって消える（F-071：変化が一目で分かるように）
  const steam = interpolate(frame / Math.max(1, dur - 1), [0.0, 0.25, 0.85], [1, 1, 0], clamp);
  return <World look="morning" cam={still([px - 22, groundY(pz + 40) + 1.6, pz + 40], [px + 7, groundY(pz) + 26, pz - 2], 46)} steam={steam} />;
};

export const InsertVillageNight015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const yI = groundY(Z_INT);
  if (variant === "f") return <World look="dawn" cam={still([0, groundY(195) + 10, 195], [0, 4, 0], 30)} houseLit={0} clear={(x, z) => Math.abs(x) < 26 && z > 168 && z < 230} />;
  if (variant === "c") return <World look="night" cam={still([1.2, groundY(Z_INT + 26) + 1.6, Z_INT + 26], [0, yI + 3.0, 0], 44)} houseLit={0.25} />;
  if (variant === "d") {
    // 村の外れ：道が暗い森へ。遠ざかる2つの小さなシルエット（月の薄明かり）
    // 2026-12-02（checks）：月明かりだけでは真ん中の1コマの明るさ p90 が13で、何の場所か分からなかった（F-052、基準18）。
    // 村の外れの最後の街灯を、2人の少し先（2人はその手前までしか歩かない：街灯の真下で脚が明滅しないように）に置き、道の光の輪に2人の影絵を重ねる
    const z0 = 190;
    return (
      <World look="night" cam={still([1.0, groundY(z0 - 22) + 1.6, z0 - 22], [0, groundY(z0 + 30) + 2.5, z0 + 30], 40)} houseLit={0.15}>
        <PoleLamp position={[3.4, groundY(z0 + 16), z0 + 16]} h={7} intensity={420} armDir={-1} />
        {/* 月の明かりを強めに（道と森の端の形が見える程度。街灯だけでは p90 が12のままだった） */}
        <ambientLight intensity={0.5} color="#7486a8" />
        <directionalLight position={[-40, 60, 120]} intensity={1.1} color="#9fb0d0" />
        <Figure clip="Walk_Loop" rate={0.8} path={(s) => [-0.6, groundY(z0 + s * 0.9), z0 + s * 0.9]} rotationY={0} build={MATT_15} glasses={false} />
        <Figure clip="Walk_Loop" rate={0.8} path={(s) => [0.7, groundY(z0 + 2 + s * 0.9), z0 + 2 + s * 0.9]} rotationY={0} timeOffset={0.4} build={SWEAT_15U} glasses={false} />
      </World>
    );
  }
  if (variant === "b") {
    // 別の角度（交差点の西から）。画面の外の車の光が道を照らす。家の裏の暗がりへ走る遠いシルエット
    return (
      <World look="night" cam={still([-22, groundY(Z_INT + 4) + 1.7, Z_INT + 4], [4, yI + 1.2, Z_INT + 6], 44)} houseLit={0.3}>
        <PassingBeam p0={[30, yI + 0.75, Z_INT + 1.5]} p1={[24, yI + 0.75, Z_INT + 1.5]} dir={[-14, -0.7, 0]} />
        {/* 2026-12-02（checks）：動画の真ん中の1コマの p90 が13で暗すぎた（F-052、基準18）。d と同じ月明かりを足す */}
        <ambientLight intensity={0.5} color="#7486a8" />
        <directionalLight position={[-40, 60, 120]} intensity={1.1} color="#9fb0d0" />
        <Figure clip="Jog_Fwd_Loop" rate={0.7} path={(s) => [3 + s * 0.4, groundY(Z_INT + 4 + s * 2.2), Z_INT + 4 + s * 2.2]} rotationY={0.18} build={MATT_15} glasses={false} />
      </World>
    );
  }
  if (variant === "e") {
    // 家の車寄せに止まった車のヘッドライトと、道に立つ痩せたシルエットとギターケース
    const cz = Z_INT + 9; // 道と家の間の車寄せ（家の中に入らない位置）
    return (
      <World look="night" cam={still([-9, groundY(Z_INT - 2) + 1.7, Z_INT - 2], [6, yI + 0.9, Z_INT + 4], 40)} houseLit={0.4}>
        <Sedan15 position={[9, groundY(cz) + 0.02, cz]} rotY={2.25} color="#4e535a" lights />
        <Figure clip="Idle_Loop" position={[2.5, yI, Z_INT + 1.2]} rotationY={Math.PI / 2 + 0.6} build={SWEAT_15U} glasses={false} />
        <GuitarCase position={[2.5 + 0.05, yI + 0.55, Z_INT + 1.2 + 0.3]} rotY={0.6} />
      </World>
    );
  }
  // a：真夜中の交差点。坂の上に塀の灯り。マンホールのそばに2人（がっしりした1人、ギターケースの痩せた1人）
  return (
    <World look="night" cam={still([5.5, groundY(Z_INT + 18) + 1.7, Z_INT + 18], [0, yI + 2.6, 0], 44)} houseLit={0.25}>
      <Figure clip="Idle_Loop" position={[-1.1, yI, Z_INT + 1.0]} rotationY={Math.PI - 0.3} build={MATT_15} glasses={false} />
      <Figure clip="Idle_Loop" position={[1.0, yI, Z_INT + 0.6]} rotationY={Math.PI + 0.4} timeOffset={0.9} build={SWEAT_15U} glasses={false} />
      <GuitarCase position={[1.0 + 0.32, yI + 0.55, Z_INT + 0.6 + 0.05]} rotY={0.4} />
    </World>
  );
};
