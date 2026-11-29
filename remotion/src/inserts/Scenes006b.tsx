/**
 * 006 アルカトラズ脱獄（1962年6月）のイメージ映像：夜の岸・夜の湾・外海の浜・巡視艇・エンジェル島の捜索
 *   shore_night：島の北東の岸（a 夜の岩と黒い水と遠い島影、b 夜明けに上の道から見下ろす、c 水ぎわから暗い水面、d 水ぎわ。黒い水がゆっくり沖へ）
 *   bay_night：夜の湾（a 水面すれすれと遠い街の灯り、b 外海の方角の暗い水平線とうねり、c エンジェル島の岩場に打ちつける波）
 *   beach_day：曇りの午後の外海の浜（a 波打ち際と流木、b 灰色の水平線とうねり）
 *   patrol_boat：夜の湾の灰色の小型艇（a 横から遠景、探照灯はゆっくり、b 船尾から前を見る。乗員の後ろ姿）
 *   angel_search：エンジェル島の草の斜面を横切って捜す兵士たち（遠目。顔・武器・記章なし）
 *   swim_rescue：1962年に新聞社とテレビ局が試させた泳ぎの達人2人。エンジェル島の岩場は波が打ちつけ、手前に渦。岸に上がれず、付き添いの船に引き上げられる（F-070。曇りの昼）
 * いかだ・救命胴衣・櫂・遺体は描かない。泳ぐ人は swim_rescue の2人だけ（脱獄した3人ではない）。艇に標章・文字は入れない。
 * 動く光はゆっくり（探照灯は大きく振らない。速い明暗の変化はチラつきになる）。赤い光は使わない。
 * 方角は Scenes006a と同じ（北が -z）。空と遠くの丘は Scenes006a の BaySurround。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";

import { BayWater, BaySurround, BG, Cam006, ENV, fbm, Look } from "./Scenes006a";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type V3 = [number, number, number];
const sstep = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
const useP = () => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  return frame / Math.max(1, dur - 1);
};

/* ---------- 人物（顔のないシルエット。記章・文字・武器は付けない） ---------- */

/** 1962年の陸軍の兵士（作業服。帽子をかぶる）。遠目にしか映さない */
export const SOLDIER_62: Build = { shoulder: 0.92, width: 1.08, jacket: "#4d5239", trousers: "#474b35", shoes: "#1a1611", skin: "#16110e", hair: "none" };
/** 泳いだ2人（1962年、泳ぎの達人）。水から出るのは頭と肩だけ。暗い水着の色のシルエットで、髪は描かない（水泳帽の頭） */
export const SWIMMER_62: Build = { shoulder: 0.98, width: 1.0, jacket: "#2b2a2c", trousers: "#2b2a2c", shoes: "#1a1816", skin: "#16110e", hair: "none" };
/** 沿岸警備隊の艇の乗員（紺の上着と帽子）。後ろ姿だけ */
export const CREW_62: Build = { shoulder: 0.9, width: 1.0, jacket: "#1e2433", trousers: "#1b1e27", shoes: "#0e0e10", skin: "#16110e", hair: "none" };

/* ---------- 岩（球を乱数でゆがめた形。毎回同じ形） ---------- */

const rockGeoCache: Record<number, THREE.BufferGeometry> = {};
const rockGeo = (seed: number) => {
  if (rockGeoCache[seed]) return rockGeoCache[seed];
  const g = new THREE.IcosahedronGeometry(1, 3);
  const p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
    const n = fbm(v.x * 1.4 + seed * 3.1, v.y * 1.4 + v.z * 0.9 - seed);
    const k = 1 + (n - 0.5) * 0.7;
    p.setXYZ(i, v.x * k, v.y * k * 0.62, v.z * k);
  }
  g.computeVertexNormals();
  rockGeoCache[seed] = g;
  return g;
};

type Rock = { p: V3; s: V3; r: number; seed: number };
const Rocks: React.FC<{ items: Rock[]; dry: string; wet: string; waterY?: number }> = ({ items, dry, wet, waterY = 0 }) => {
  const mats = useMemo(() => ({
    dry: new THREE.MeshStandardMaterial({ color: dry, roughness: 0.92 }),
    wet: new THREE.MeshStandardMaterial({ color: wet, roughness: 0.38, metalness: 0.05 }),
  }), [dry, wet]);
  return (
    <group>
      {items.map((k, i) => (
        <mesh key={i} geometry={rockGeo(k.seed % 12)} material={k.p[1] < waterY + 0.4 ? mats.wet : mats.dry} position={k.p} scale={k.s} rotation={[0, k.r, 0]} castShadow receiveShadow />
      ))}
    </group>
  );
};

/** 水ぎわに沿って岩を並べる（z が負の側が海） */
const shoreRocks = (seed: string, n: number, x0: number, x1: number, z0: number, z1: number, smin: number, smax: number, hill = 16): Rock[] =>
  Array.from({ length: n }, (_, i) => {
    const s = smin + random(`rs${seed}${i}`) * (smax - smin);
    const z = z0 + random(`rz${seed}${i}`) * (z1 - z0), x = x0 + random(`rx${seed}${i}`) * (x1 - x0);
    return {
      p: [x, Math.max(-0.22 * s, shoreH(x, z, hill)) - s * 0.08, z] as V3,
      s: [s * (0.8 + random(`ra${seed}${i}`) * 0.6), s, s * (0.8 + random(`rb${seed}${i}`) * 0.6)] as V3,
      r: random(`rr${seed}${i}`) * 6.28,
      seed: Math.floor(random(`rk${seed}${i}`) * 1000),
    };
  });

/** 岸の地面の高さ：水ぎわ（z = 0）から陸（+z）へ上がる岩がちの斜面。hill で奥の高さ */
const shoreH = (x: number, z: number, hill: number) => {
  const n = fbm(x / 5 + 2, z / 5 - 3);
  let h = -0.5 + z * 0.28 + (n - 0.5) * 1.4;
  h += hill * sstep(14, 40, z) + (fbm(x / 18, z / 18) - 0.5) * 4 * sstep(10, 30, z);
  return Math.max(-2.5, h);
};
const ShoreGround: React.FC<{ hill?: number; color: string; size?: [number, number] }> = ({ hill = 14, color, size = [240, 120] }) => {
  const geo = useMemo(() => {
    const [W, D] = size, NX = 160, NZ = 90;
    const pos: number[] = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = -W / 2 + (W * i) / NX, z = -8 + (D * j) / NZ;
      pos.push(x, shoreH(x, z, hill), z);
    }
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [hill, size]);
  return (
    <mesh geometry={geo} receiveShadow>
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
  );
};

/** 岩に寄せる白い泡（ゆっくり濃くなったり薄くなったりする。周期7秒） */
const foamTexCache: Record<string, THREE.CanvasTexture> = {};
const foamTex = (key: string) => {
  if (foamTexCache[key]) return foamTexCache[key];
  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 128;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, 512, 128);
  for (let i = 0; i < 900; i++) {
    const x = random(`fx${key}${i}`) * 512, y = 64 + (random(`fy${key}${i}`) - 0.5) * 90 * random(`fz${key}${i}`);
    const r = 3 + random(`fr${key}${i}`) * 9;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.5)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  foamTexCache[key] = t;
  return t;
};
const Foam: React.FC<{ t: number; z: number; w: number; d: number; k: number; period?: number; phase?: number; color?: string; y?: number }> = ({ t, z, w, d, k, period = 7, phase = 0, color = "#ffffff", y = 0.25 }) => {
  const tex = useMemo(() => {
    const x = foamTex("f").clone();
    x.repeat.set(w / 30, 1);
    x.needsUpdate = true;
    return x;
  }, [w]);
  const a = k * (0.55 + 0.45 * Math.sin(((t + phase) / period) * Math.PI * 2));
  // 泡が一部のコマで丸ごと消えた（006 の夜明けの岸、2コマ）。原因は、水面（16km 四方の大きな1枚）の深さの計算の粗さで、
  // 水面すれすれ（6cm 上）の泡がコマによって水面の下になったこと。泡は水面から25cm 上に置く（y の既定）。
  // 形を抜く描き方（alphaTest）は縁が硬く、夜の水面に白いしみのように見えたので、半透明のやわらかい描き方のまま
  return (
    <mesh position={[0, y, z]} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={tex} color={color} transparent opacity={a} depthWrite={false} />
    </mesh>
  );
};

/* ---------- 場面の共通：空・水面・光 ---------- */

const NightWorld: React.FC<{ look: Look; dim?: number; fog?: number; children: React.ReactNode; from: CamKey; to: CamKey; near?: number; hemi?: number; exposure?: number; lightZ?: number }> = ({
  look, dim = 1, fog = 0.0004, children, from, to, near = 0.3, hemi = 1, exposure = 1, lightZ = 700,
}) => {
  const night = look === "night";
  return (
    <Stage fog={fog} exposure={exposure} bloom={0} bg={BG[look]} hemi={night ? ["#69708a", "#18181c", 1.6 * hemi * dim] : [look === "dawn" ? "#b8b0aa" : "#cfd3d6", "#4a4a44", 1.05 * hemi * dim]}>
      <Cam006 from={from} to={to} near={near} far={9000} />
      {night ? (
        // 街の灯りが雲に映った、上からのぼんやりした光（低い角度にすると水面に月の道のような光の筋が出るので、高くする）
        <directionalLight position={[0, 1400, lightZ]} intensity={0.9 * dim} color="#d2c4b0" />
      ) : (
        <directionalLight position={[-300, 500, 400]} intensity={0.7 * dim} color={look === "dawn" ? "#e8d2c0" : "#eceef0"} />
      )}
      <BaySurround look={look} dim={dim} />
      {children}
    </Stage>
  );
};

/** 波の筋の向き（カメラの向きに対して横） */
const rotOf = (c: CamKey) => Math.atan2(c.target[0] - c.pos[0], -(c.target[2] - c.pos[2]));

/* ---------- 1. 島の北東の岸 ---------- */

export const InsertShoreNight006: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const p = useP();
  const rocks = useMemo(() => [...shoreRocks("n1", 70, -60, 60, -6, 3, 0.5, 2.4), ...shoreRocks("n2", 40, -70, 70, 2, 14, 1.0, 3.6)], []);
  // 北東の岸から、北東（エンジェル島の右）の沖を見る。カメラは陸（+z）の側
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-2, 4.4, 9], target: [18, -9, -80], fov: 44 }, { pos: [1, 4.4, 8.4], target: [20, -9, -80], fov: 43 }],
    // 夜明け：上の道から見下ろす。明るくなっていく湾
    b: [{ pos: [-12, 36, 48], target: [6, 0, -14], fov: 46 }, { pos: [-9, 36, 46], target: [8, 0, -16], fov: 45 }],
    // 水ぎわから、暗い水面
    c: [{ pos: [3, 1.5, -0.5], target: [14, 0.0, -90], fov: 40 }, { pos: [3.6, 1.5, -0.8], target: [16, 0.0, -90], fov: 40 }],
    // 水ぎわ。黒い水がゆっくり沖へ
    d: [{ pos: [-4, 2.2, 3.5], target: [6, -0.6, -26], fov: 42 }, { pos: [-3.4, 2.2, 3.1], target: [6, -0.6, -26], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look: Look = variant === "b" ? "dawn" : "night";
  const dim = variant === "b" ? interpolate(p, [0, 1], [0.72, 1.0], clamp) : 1;
  const env = ENV[look];
  return (
    <NightWorld look={look} dim={dim} from={from} to={to} fog={variant === "b" ? 0.00035 : 0.0005} hemi={variant === "b" ? 1 : 1.1}>
      <ShoreGround hill={16} color={look === "night" ? "#3d3c38" : "#5a5850"} />
      <Rocks items={rocks} dry={look === "night" ? "#5d5b55" : "#6c6961"} wet={look === "night" ? "#34343a" : "#3e3d39"} />
      <BayWater t={t} color={look === "night" ? "#0c1011" : "#2a3331"} env={env} envK={dim} rot={rotOf(to)} drift={variant === "d" ? 1.6 : 1} />
      <Foam t={t} z={-1.2} w={140} d={2.6} k={look === "night" ? 0.35 : 0.4} color={look === "night" ? "#c4cad2" : "#ffffff"} />
      <Foam t={t} z={-3.4} w={140} d={2.0} k={look === "night" ? 0.2 : 0.24} phase={3} color={look === "night" ? "#c4cad2" : "#ffffff"} />
    </NightWorld>
  );
};

/* ---------- 2. 夜の湾 ---------- */

export const InsertBayNight006: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const cams: Record<string, [CamKey, CamKey]> = {
    // 水面すれすれから、南の街の灯り
    a: [{ pos: [0, 1.6, 0], target: [-120, 2, 1000], fov: 40 }, { pos: [6, 1.6, 2], target: [-80, 2, 1000], fov: 40 }],
    // 西（金門橋の向こうの外海の方角）。暗い水平線とうねり
    b: [{ pos: [0, 1.8, 0], target: [-1000, 0, 60], fov: 42 }, { pos: [0, 1.8, -4], target: [-1000, 0, 90], fov: 42 }],
    // エンジェル島の岩場：海の側から岸を見る
    c: [{ pos: [-4, 2.4, -26], target: [2, 3, 10], fov: 44 }, { pos: [-1, 2.4, -25], target: [4, 3, 10], fov: 43 }],
    // 北西（ゴールデンゲートの方角）の暗い水面。ゆっくり（結びの「64年間、そうした物が出たという発表は、ありません」。2026-11-29）
    d: [{ pos: [0, 1.9, 0], target: [-1000, 6, -520], fov: 42 }, { pos: [-1.5, 1.9, -2.5], target: [-1000, 6, -480], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  if (variant === "c") {
    const rocks = shoreRocks("ac", 90, -50, 50, -7, 6, 0.6, 3.2, 60);
    return (
      <NightWorld look="night" from={from} to={to} fog={0.0006} hemi={2.1} lightZ={-900}>
        <ShoreGround hill={60} color="#4a5444" />
        <Rocks items={rocks} dry="#5a5952" wet="#36363a" />
        <BayWater t={t} color="#0c1011" env={ENV.night} rot={rotOf(to)} drift={1.4} waves={0.45} />
        <Foam t={t} z={-1.6} w={120} d={3.2} k={0.5} color="#d0d6de" period={5.5} />
        <Foam t={t} z={-4.2} w={120} d={2.4} k={0.34} color="#d0d6de" period={6.5} phase={2.4} />
        <Foam t={t} z={-6.4} w={120} d={2.0} k={0.22} color="#d0d6de" period={7.5} phase={4.1} />
      </NightWorld>
    );
  }
  return (
    <NightWorld look="night" from={from} to={to} fog={0.00035}>
      <BayWater t={t} color="#0b0f10" env={ENV.night} rot={rotOf(to)} waves={variant === "b" || variant === "d" ? 0.55 : 0.4} tile={variant === "b" || variant === "d" ? 60 : 40} />
    </NightWorld>
  );
};

/* ---------- 3. 外海の浜（曇りの午後） ---------- */

let sandCache: THREE.CanvasTexture | null = null;
/** 明るい灰色がかった砂（外海の浜）。粒の点と、波が残した筋 */
const beachSand = () => {
  if (sandCache) return sandCache;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#b7ad97"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26000; i++) {
    const v = random(`bs${i}`);
    c.fillStyle = v < 0.5 ? "rgba(110,102,88,0.3)" : "rgba(214,206,188,0.3)";
    c.fillRect(random(`bsx${i}`) * 512, random(`bsy${i}`) * 512, 1 + v * 2, 1 + v * 2);
  }
  c.strokeStyle = "rgba(120,110,95,0.25)";
  for (let k = 0; k < 10; k++) {
    c.lineWidth = 3;
    c.beginPath();
    const y = random(`bsl${k}`) * 512;
    c.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) c.lineTo(x, y + Math.sin(x / 70 + k) * 8);
    c.stroke();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  sandCache = t;
  return t;
};

/** 流木：少し曲がった幹（細い管を曲線に沿わせる）と、折れた枝の付け根 */
const Log: React.FC<{ position: V3; len: number; r: number; rotY: number; bend?: number; seed: number }> = ({ position, len, r, rotY, bend = 0.25, seed }) => {
  const geo = useMemo(() => {
    const pts = [0, 0.33, 0.66, 1].map((k) => new THREE.Vector3((k - 0.5) * len, r * 0.6 + Math.sin(k * Math.PI) * bend * 0.3, Math.sin(k * Math.PI * 1.3 + seed) * bend));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 7, false);
  }, [len, r, bend, seed]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={geo} castShadow receiveShadow>
        <meshStandardMaterial color="#a29a8b" roughness={1} flatShading />
      </mesh>
      <mesh position={[len * 0.2, r * 1.3, 0]} rotation={[0.3, 0, 0.9]} castShadow>
        <cylinderGeometry args={[r * 0.15, r * 0.3, len * 0.18, 6]} />
        <meshStandardMaterial color="#958d7e" roughness={1} flatShading />
      </mesh>
    </group>
  );
};

export const InsertBeachDay006: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const sand = useMemo(() => {
    const tx = beachSand().clone();
    tx.repeat.set(60, 8);
    tx.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95, color: "#ffffff" });
  }, []);
  // 浜は x 方向に長く、海は -z（西）。波打ち際は z = 0
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-10, 1.4, 12], target: [8, 0.3, -6], fov: 42 }, { pos: [-8.8, 1.4, 11.2], target: [9, 0.3, -6], fov: 41 }],
    b: [{ pos: [0, 2.2, 6], target: [2, 1.5, -400], fov: 40 }, { pos: [0, 2.2, 5.4], target: [6, 1.5, -400], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  // 寄せる波の白い筋：沖から波打ち際へ、ゆっくり（1本9秒）
  const surf = [0, 3, 6].map((ph) => {
    const k = ((t + ph) % 9) / 9;
    return { z: -26 + k * 24, a: Math.sin(k * Math.PI) * 0.55 };
  });
  // 浜に上がる薄い水の膜
  const wash = 0.5 + 0.5 * Math.sin((t / 9) * Math.PI * 2 - 1.2);
  return (
    <Stage fog={0.0004} exposure={1.0} bloom={0} bg={BG.overcast} hemi={["#d2d6d9", "#5a564e", 1.15]}>
      <Cam006 from={from} to={to} near={0.3} far={9000} />
      <directionalLight position={[-200, 400, 300]} intensity={0.7} color="#eceef0" />
      <BaySurround look="overcast" ridges={false} />
      {/* 砂（波打ち際より陸側） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 40]} material={sand} receiveShadow>
        <planeGeometry args={[600, 80]} />
      </mesh>
      {/* 濡れた砂（水の下まで続く緩い斜面） */}
      <mesh rotation={[-Math.PI / 2 + 0.02, 0, 0]} position={[0, -0.12, -6]}>
        <planeGeometry args={[600, 12]} />
        <meshStandardMaterial color="#6a665d" roughness={0.3} metalness={0.1} />
      </mesh>
      <BayWater t={t} color="#2e3638" env={ENV.overcast} rot={rotOf(to)} waves={0.5} tile={50} drift={1.2} />
      {surf.map((s, i) => (
        <Foam key={i} t={0} z={s.z} w={300} d={4.5} k={Math.min(1, s.a * 2.2)} y={0.08} />
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, -1 + wash * 2.5]}>
        <planeGeometry args={[300, 4]} />
        <meshStandardMaterial color="#8a8e8c" roughness={0.15} metalness={0.1} transparent opacity={0.35 * wash} depthWrite={false} />
      </mesh>
      <Log position={[4, 0, 3.5]} len={4.2} r={0.17} rotY={0.35} seed={1} />
      <Log position={[11, 0, 6.5]} len={2.6} r={0.12} rotY={-0.7} seed={2} />
      <Log position={[0, 0, 7.5]} len={3.4} r={0.15} rotY={2.6} seed={3} />
      <Log position={[18, 0, 4.5]} len={3.6} r={0.15} rotY={0.1} seed={4} />
    </Stage>
  );
};

/* ---------- 4. 巡視艇（灰色の小型艇。標章・文字なし） ---------- */

const PatrolBoat: React.FC<{ beam: number; sweep: number; deck?: boolean }> = ({ beam, sweep, deck = false }) => {
  const gray = "#959aa0", dark = "#2a2d31";
  const spot = useMemo(() => {
    const l = new THREE.SpotLight("#f2efe4", 0, 220, 0.12, 0.6, 1.4);
    return l;
  }, []);
  spot.intensity = 0; // 水面を照らすと、明るい三角の板のように見えるので照らさない（光の筋だけ見せる）
  spot.penumbra = 0.85;
  const dir = new THREE.Vector3(Math.sin(sweep), -0.09, -Math.cos(sweep)).normalize();
  spot.position.set(0, 4.2, -1.4);
  spot.target.position.set(dir.x * 60, 4.2 + dir.y * 60, -1.4 + dir.z * 60);
  return (
    <group>
      {/* 船体：箱と、とがった舳先 */}
      <mesh position={[0, 0.7, 1]} castShadow>
        <boxGeometry args={[3.4, 1.6, 9]} />
        <meshStandardMaterial color={gray} roughness={0.7} />
      </mesh>
      {/* 舳先：45度回した箱の前半分が、とがって突き出る */}
      <mesh position={[0, 0.7, -3.5]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 1.45]}>
        <boxGeometry args={[2.4, 1.6, 2.4]} />
        <meshStandardMaterial color={gray} roughness={0.7} />
      </mesh>
      {/* 船室と窓 */}
      <mesh position={[0, 2.4, -0.6]} castShadow>
        <boxGeometry args={[2.6, 1.8, 3.2]} />
        <meshStandardMaterial color="#8d9298" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.7, -2.22]}>
        <planeGeometry args={[2.2, 0.6]} />
        <meshStandardMaterial color="#111" emissive="#e8d8b0" emissiveIntensity={0.25} />
      </mesh>
      {/* 船室の横の窓（中の灯りがうっすら） */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 1.31, 2.7, -0.6]} rotation={[0, sd * Math.PI / 2, 0]}>
          <planeGeometry args={[2.2, 0.5]} />
          <meshStandardMaterial color="#111" emissive="#e8d8b0" emissiveIntensity={0.45} />
        </mesh>
      ))}
      {/* 船べりの白っぽい縁 */}
      <mesh position={[0, 1.52, 1]}>
        <boxGeometry args={[3.5, 0.08, 9.1]} />
        <meshStandardMaterial color="#c8ccd0" roughness={0.6} />
      </mesh>
      {/* 船室の上の探照灯と細い柱 */}
      <mesh position={[0, 3.7, -1.4]}>
        <cylinderGeometry args={[0.22, 0.26, 0.5, 12]} />
        <meshStandardMaterial color={dark} emissive="#fff4dc" emissiveIntensity={beam * 1.5} />
      </mesh>
      <mesh position={[0, 4.6, 0.4]}>
        <cylinderGeometry args={[0.05, 0.05, 2.6, 6]} />
        <meshStandardMaterial color={dark} />
      </mesh>
      {/* 帆柱の灯り：小さく明るい点は遠くで瞬いて見えるので、少し大きく、明るさは控えめに */}
      <mesh position={[0, 5.9, 0.4]}>
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshBasicMaterial color={new THREE.Color("#fff6e6").multiplyScalar(0.95)} toneMapped={false} />
      </mesh>
      {/* 光の筋（霧に当たって見える）。ゆっくり振る */}
      <mesh position={[dir.x * 30, 3.7 + dir.y * 30, -1.4 + dir.z * 30]} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate())}>
        {/* 先のとがった円錐にすると、灯りの所で1画素より細くなってちらつくので、根元に太さを残す */}
        <cylinderGeometry args={[0.3, 6.5, 60, 24, 1, true]} />
        <meshBasicMaterial color="#f2eee2" transparent opacity={0.075 * beam} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* 甲板の細部（戸・手すり・甲板の灯り）は、船尾から見る b だけ。遠景では1画素より細くなってちらつく */}
      {deck ? <DeckDetail /> : null}
      <primitive object={spot} />
      <primitive object={spot.target} />
    </group>
  );
};

const DeckDetail: React.FC = () => (
    <group>
      {/* 船室の中の灯りが甲板を照らす */}
      <pointLight position={[0, 3.6, 2.6]} intensity={5} distance={8} decay={1.6} color="#f0dcb8" />
      {/* 船室の後ろの戸（暗い板） */}
      <mesh position={[0, 2.3, 1.02]}>
        <planeGeometry args={[0.8, 1.4]} />
        <meshStandardMaterial color="#2a2c30" roughness={0.6} />
      </mesh>
      {/* 手すり */}
      {[-1.62, 1.62].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.3, 2.6]}>
            <boxGeometry args={[0.05, 0.05, 6]} />
            <meshStandardMaterial color="#5a5e64" roughness={0.6} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} position={[x, 1.9, 0 + k * 1.8]}>
              <boxGeometry args={[0.04, 0.8, 0.04]} />
              <meshStandardMaterial color="#5a5e64" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
);

let wakeCache: THREE.CanvasTexture | null = null;
/** 航跡の絵：艇に近いほど白く、離れるほど薄れて消える */
const wakeTex = () => {
  if (wakeCache) return wakeCache;
  const cv = document.createElement("canvas");
  cv.width = 1024; cv.height = 128;
  const c = cv.getContext("2d")!;
  for (let i = 0; i < 1600; i++) {
    const x = random(`wx${i}`) * 1024, spread = 10 + (x / 1024) * 50;
    const y = 64 + (random(`wy${i}`) - 0.5) * spread * 2;
    const r = 3 + random(`wr${i}`) * 8;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.globalCompositeOperation = "destination-in";
  const m = c.createLinearGradient(0, 0, 1024, 0);
  m.addColorStop(0, "rgba(0,0,0,1)"); m.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = m; c.fillRect(0, 0, 1024, 128);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  wakeCache = t;
  return t;
};

/** 艇の後ろの白い航跡 */
const Wake: React.FC<{ len: number; k: number }> = ({ len, k }) => {
  const tex = wakeTex();
  return (
    <mesh position={[0, 0.05, 5.5 + len / 2]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]}>
      <planeGeometry args={[len, 8]} />
      <meshBasicMaterial map={tex} color="#c8ccd2" transparent opacity={k} depthWrite={false} />
    </mesh>
  );
};

export const InsertPatrolBoat006: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const p = useP();
  const sweep = 0.35 * Math.sin((t / 9) * Math.PI * 2); // 探照灯：9秒で1往復、振れ幅は約20度
  const roll = 0.012 * Math.sin((t / 5) * Math.PI * 2), pitch = 0.008 * Math.sin((t / 6.5) * Math.PI * 2 + 1);
  if (variant === "b") {
    // 船尾から前を見る。艇は止めて、水面の模様を後ろへ流す（進んでいるように見せる）
    const from: CamKey = { pos: [0.3, 3.9, 10.5], target: [0, 1.8, -40], fov: 46 };
    const to: CamKey = { pos: [0.2, 3.9, 10.3], target: [-0.6, 1.8, -40], fov: 45 };
    return (
      <NightWorld look="night" from={from} to={to} fog={0.0008} near={0.2} hemi={1.3}>
        <group rotation={[pitch, 0, roll]}>
          <PatrolBoat beam={1} sweep={sweep * 0.6} deck />
          {/* 甲板（乗員が立つ所） */}
          <mesh position={[0, 1.52, 3.4]}>
            <boxGeometry args={[3.2, 0.06, 4.2]} />
            <meshStandardMaterial color="#4a4e54" roughness={0.85} />
          </mesh>
          <Figure clip="Idle_Loop" position={[-0.7, 1.55, 2.6]} rotationY={Math.PI} build={CREW_62} hat={CREW_62.jacket} glasses={false} />
          <Figure clip="Idle_Loop" position={[0.75, 1.55, 3.4]} rotationY={Math.PI + 0.25} build={CREW_62} hat={CREW_62.jacket} glasses={false} timeOffset={1.3} />
        </group>
        <BayWater t={t} color="#0b0f10" env={ENV.night} rot={0} drift={-6} waves={0.45} />
      </NightWorld>
    );
  }
  // a：夜の湾を行く艇を、横から遠景で。艇はゆっくり（毎秒4m）左から右へ
  const x = -22 + p * 30;
  const from: CamKey = { pos: [-12, 3.5, 58], target: [-14, 2.2, 0], fov: 28 };
  const to: CamKey = { pos: [-4, 3.5, 58], target: [2, 2.2, 0], fov: 28 };
  return (
    <NightWorld look="night" from={from} to={to} fog={0.00045} hemi={1.2}>
      <group position={[x, 0, 0]} rotation={[pitch, -Math.PI / 2, roll]}>
        <PatrolBoat beam={1} sweep={sweep} />
        <Wake len={40} k={0.35} />
      </group>
      <BayWater t={t} color="#0b0f10" env={ENV.night} rot={rotOf(to)} />
    </NightWorld>
  );
};

/* ---------- 5. エンジェル島の捜索（草の斜面を横切る兵士たち。遠目） ---------- */

/** 草の斜面の高さ：奥（-z）と右（+x）が高く、左の奥は湾へ下りる */
const slopeH = (x: number, z: number) => 16 + 0.12 * x - 0.2 * z + (fbm(x / 22 + 4, z / 22) - 0.5) * 5;

/** 低い茂み（小さな球の集まり）と、カシの木（幹と丸い葉のかたまり） */
const Shrub: React.FC<{ p: V3; s: number; seed: number }> = ({ p, s, seed }) => (
  <group position={p}>
    {[0, 1, 2, 3].map((k) => (
      <mesh key={k} position={[(random(`sh${seed}${k}`) - 0.5) * s * 1.4, s * 0.3, (random(`sz${seed}${k}`) - 0.5) * s * 1.2]} scale={s * (0.45 + random(`ss${seed}${k}`) * 0.3)} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#4d5737" roughness={1} />
      </mesh>
    ))}
  </group>
);
const Oak: React.FC<{ p: V3; s: number; seed: number }> = ({ p, s, seed }) => (
  <group position={p}>
    <mesh position={[0, s * 0.45, 0]} castShadow>
      <cylinderGeometry args={[s * 0.05, s * 0.08, s * 0.9, 7]} />
      <meshStandardMaterial color="#3b332a" roughness={1} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <mesh key={k} position={[(random(`ok${seed}${k}`) - 0.5) * s * 1.1, s * (0.85 + random(`oy${seed}${k}`) * 0.35), (random(`oz${seed}${k}`) - 0.5) * s * 1.0]} scale={s * (0.38 + random(`os${seed}${k}`) * 0.22)} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#3f4a31" roughness={1} />
      </mesh>
    ))}
  </group>
);

const GrassSlope: React.FC = () => {
  const geo = useMemo(() => {
    const W = 520, D = 360, NX = 170, NZ = 120;
    const pos: number[] = [], col: number[] = [];
    // 6月のカリフォルニアの草：乾いた黄土色に、緑の残るところ
    const a = new THREE.Color("#a39a6a"), b = new THREE.Color("#7f8452"), dry = new THREE.Color("#b6aa7c");
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = -W / 2 - 60 + (W * i) / NX, z = -D + 60 + (D * j) / NZ;
      pos.push(x, slopeH(x, z), z);
      const c = a.clone().lerp(b, fbm(x / 12, z / 12) * 0.9).lerp(dry, fbm(x / 30 + 7, z / 30) * 0.6);
      col.push(c.r, c.g, c.b);
    }
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const q = j * (NX + 1) + i, r = q + 1, s2 = q + NX + 1, u = s2 + 1;
      idx.push(q, s2, r, r, s2, u);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const plants = useMemo(() => {
    const out: { p: V3; s: number; oak: boolean; seed: number }[] = [];
    for (let i = 0; i < 140; i++) {
      const x = -200 + random(`gbx${i}`) * 300, z = -220 + random(`gbz${i}`) * 260;
      if (x > -20 && x < 50 && z > -30 && z < 30) continue; // 兵士が歩く所は空ける
      const h = slopeH(x, z);
      if (h < 1) continue;
      const oak = random(`gbo${i}`) < 0.35;
      out.push({ p: [x, h - 0.2, z], s: oak ? 5 + random(`gbs${i}`) * 4 : 0.8 + random(`gbs${i}`) * 1.4, oak, seed: i });
    }
    return out;
  }, []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      {plants.map((b) => (b.oak ? <Oak key={b.seed} p={b.p} s={b.s} seed={b.seed} /> : <Shrub key={b.seed} p={b.p} s={b.s} seed={b.seed} />))}
    </group>
  );
};

export const InsertAngelSearch006: React.FC<SceneProps> = () => {
  const t = useT();
  // 兵士6人が間をあけて並び、斜面を奥（-z）へ上りながら捜す（毎秒1m）。カメラは右の高い所から、左下の湾の方を見下ろす
  const men = [0, 1, 2, 3, 4, 5].map((i) => ({ x: -6 + i * 6.5, z0: 14 + (random(`mz${i}`) - 0.5) * 3, off: i * 0.37 }));
  const from: CamKey = { pos: [46, slopeH(46, 24) + 5, 24], target: [-40, slopeH(-40, -4) + 4, -4], fov: 32 };
  const to: CamKey = { pos: [46, slopeH(46, 20) + 5, 20], target: [-40, slopeH(-40, -8) + 4, -8], fov: 32 };
  return (
    <Stage fog={0.0011} exposure={1.0} bloom={0} bg={BG.overcast} hemi={["#d2d6d9", "#5a564e", 1.15]}>
      <Cam006 from={from} to={to} near={0.3} far={9000} />
      <directionalLight position={[-200, 300, 200]} intensity={0.75} color="#eceef0" castShadow />
      <BaySurround look="overcast" />
      <BayWater t={t} color="#53605b" env={ENV.overcast} rot={rotOf(to)} />
      <GrassSlope />
      {men.map((m, i) => (
        <Figure key={i} clip="Walk_Loop" build={SOLDIER_62} hat={SOLDIER_62.jacket} glasses={false} timeOffset={m.off} rotationY={Math.PI}
          path={(s) => { const z = m.z0 - s * 1.0; return [m.x, slopeH(m.x, z), z]; }} />
      ))}
    </Stage>
  );
};

/* ---------- 6. 泳いだ2人（1962年。新聞社とテレビ局の試み） ---------- */
// FBI本部の要約メモ（1962年6月）：泳ぎの達人2人がエンジェル島まで53分。渦と、岩に打ちつける波のため、船で水から引き上げられた。
// 曇りの昼。海の側（-z）から、エンジェル島の岩場（z = 0 から陸）を見る。手前に付き添いの船と2人、その先に渦、奥の岩に白い波。
// 泳ぐ人は、白い水泳帽の頭と、水から出た肩だけ（顔は描かない）。腕を速く回すと小さな物の明暗が入れ替わってちらつくので、腕はゆっくり

/** 付き添いの小さな船の船体：船尾（-x）から舳先（+x）へ、U字の断面を並べる。内側も見えるように両面で描く */
const launchHull = (L: number, B: number, D: number, sheer: number) => {
  const N = 14, pos: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N, x = -L / 2 + s * L;
    const w = (B / 2) * (s < 0.55 ? 1 : Math.sqrt(Math.max(0, 1 - ((s - 0.55) / 0.45) ** 2)));
    const top = sheer + 0.18 * s * s; // 舳先へ少し反り上がる
    const keel = -D * (s < 0.8 ? 1 : 1 - (s - 0.8) / 0.2 * 0.7);
    // 左の船べり、左の角、竜骨、右の角、右の船べり
    pos.push(x, top, -w, x, keel * 0.35, -w * 0.88, x, keel, 0, x, keel * 0.35, w * 0.88, x, top, w);
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) {
    const a = i * 5 + k, b = a + 1, c = a + 5, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  // 船尾の板（扇形にふさぐ）
  idx.push(0, 1, 2, 0, 2, 3, 0, 3, 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const Launch: React.FC<{ roll: number; pitch: number }> = ({ roll, pitch }) => {
  const hull = useMemo(() => launchHull(7.2, 2.5, 0.75, 0.55), []);
  return (
    <group rotation={[roll, 0, pitch]}>
      <mesh geometry={hull} castShadow receiveShadow>
        <meshStandardMaterial color="#d6d3ca" roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
      {/* 床 */}
      <mesh position={[-0.6, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.2, 2.1]} />
        <meshStandardMaterial color="#8a7d68" roughness={0.9} />
      </mesh>
      {/* 小さな操舵室（船の中ほど）。窓は暗いガラス */}
      <mesh position={[0.4, 0.75, 0]} castShadow>
        <boxGeometry args={[1.5, 1.2, 1.7]} />
        <meshStandardMaterial color="#c9c5bb" roughness={0.65} />
      </mesh>
      <mesh position={[1.16, 0.95, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.4, 0.45]} />
        <meshStandardMaterial color="#2c3034" roughness={0.2} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[0.4, 0.95, sd * 0.86]} rotation={[0, sd > 0 ? 0 : Math.PI, 0]}>
          <planeGeometry args={[1.1, 0.42]} />
          <meshStandardMaterial color="#2c3034" roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
};

/** 渦：らせんの泡の模様を、水面の上でゆっくり回す（1周約50秒。速く回すと筋がちらつく） */
let swirlCache: THREE.CanvasTexture | null = null;
const swirlTex = () => {
  if (swirlCache) return swirlCache;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const c = cv.getContext("2d")!;
  c.clearRect(0, 0, 512, 512);
  for (let arm = 0; arm < 3; arm++) {
    for (let i = 0; i < 700; i++) {
      const u = random(`sw${arm}_${i}`);
      const r = 18 + u * 230;
      const a = arm * ((Math.PI * 2) / 3) + u * 5.2 + (random(`swj${arm}_${i}`) - 0.5) * 0.5;
      const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r;
      const rr = 4 + random(`swr${arm}_${i}`) * 10;
      const fade = Math.sin(Math.min(1, u * 1.15) * Math.PI);
      const g = c.createRadialGradient(x, y, 0, x, y, rr);
      g.addColorStop(0, `rgba(255,255,255,${0.42 * fade})`); g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
  }
  swirlCache = new THREE.CanvasTexture(cv);
  swirlCache.colorSpace = THREE.SRGBColorSpace;
  return swirlCache;
};
const Whirl: React.FC<{ t: number; x: number; z: number; r: number; k: number }> = ({ t, x, z, r, k }) => (
  <mesh position={[x, 0.27, z]} rotation={[-Math.PI / 2, 0, -t * 0.12]} frustumCulled={false}>
    <circleGeometry args={[r, 48]} />
    <meshBasicMaterial map={swirlTex()} color="#eef1f2" transparent opacity={k} depthWrite={false} />
  </mesh>
);

/** 岩に打ちつけて上がる白いしぶき（縦の板。ゆっくり高くなって消える。周期5〜6秒） */
let sprayCache: THREE.CanvasTexture | null = null;
const sprayTex = () => {
  if (sprayCache) return sprayCache;
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 256;
  const c = cv.getContext("2d")!;
  // 下が濃く広く、上ほど細く薄い（岩に当たって立ち上がるしぶき）。縁はぼかす
  for (let i = 0; i < 900; i++) {
    const v = random(`sp${i}`) ** 1.6;
    const y = 250 - v * 230;
    const spread = 95 * (1 - v * 0.55) * (0.6 + 0.4 * random(`sps${i}`));
    const x = 128 + (random(`spx${i}`) - 0.5) * spread * 2;
    const rr = 7 + random(`spr${i}`) * 16 * (1 - v * 0.5);
    const g = c.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, `rgba(255,255,255,${0.32 * (1 - v * 0.7)})`); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  sprayCache = new THREE.CanvasTexture(cv);
  sprayCache.colorSpace = THREE.SRGBColorSpace;
  return sprayCache;
};
const Spray: React.FC<{ x: number; z: number; w: number; hMax: number; t: number; period: number; phase: number; face: number }> = ({ x, z, w, hMax, t, period, phase, face }) => {
  const k = (((t + phase) % period) + period) % period / period;
  const up = sstep(0, 0.35, k) * (1 - sstep(0.45, 1, k));
  const h = 0.6 + hMax * sstep(0, 0.4, k);
  return (
    <mesh position={[x, 0.3 + h / 2, z]} rotation={[0, face, 0]} frustumCulled={false}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={sprayTex()} color="#f4f6f7" transparent opacity={0.85 * up} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  );
};

/** 泳ぐ人のまわりの白い波（小さな輪） */
let ringCache: THREE.CanvasTexture | null = null;
const ringTex = () => {
  if (ringCache) return ringCache;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const c = cv.getContext("2d")!;
  for (let i = 0; i < 260; i++) {
    const a = random(`rg${i}`) * Math.PI * 2, r = 70 + (random(`rgr${i}`) - 0.5) * 50;
    const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, rr = 5 + random(`rgs${i}`) * 9;
    const g = c.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, "rgba(255,255,255,0.45)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  ringCache = new THREE.CanvasTexture(cv);
  ringCache.colorSpace = THREE.SRGBColorSpace;
  return ringCache;
};
const SwimRing: React.FC<{ x: number; z: number; t: number; phase: number }> = ({ x, z, t, phase }) => (
  <mesh position={[x, 0.26, z]} rotation={[-Math.PI / 2, 0, 0]} frustumCulled={false}>
    <planeGeometry args={[1.1, 1.1]} />
    <meshBasicMaterial map={ringTex()} transparent opacity={0.4 + 0.15 * Math.sin(((t + phase) / 2.6) * Math.PI * 2)} depthWrite={false} />
  </mesh>
);

/** エンジェル島の岸の斜面（swim_rescue）：水ぎわの岩の灰色から、上の乾いた草の黄土色と緑へ。カシの木と茂み */
const ISLAND_HILL = 22;
/** 岸から尾根（約18m）へ上がり、その先で下がる。尾根の上に空が見えるように（shoreH のままだと奥へ上がり続け、画面の上を斜面が埋めて空と見分けがつかなかった） */
const islandH = (x: number, z: number) => {
  const base = -0.5 + 0.28 * Math.min(z, 8) + (fbm(x / 5 + 2, z / 5 - 3) - 0.5) * 1.4;
  const ridge = (16 + (fbm(x / 26 + 5, 1.7) - 0.5) * 10) * sstep(6, 34, z) * (1 - sstep(48, 80, z));
  return Math.max(-2.5, base + ridge + (fbm(x / 14, z / 14) - 0.5) * 3 * sstep(8, 24, z));
};
const IslandSlope: React.FC = () => {
  const geo = useMemo(() => {
    const W = 240, D = 120, NX = 160, NZ = 90;
    const pos: number[] = [], col: number[] = [];
    const rock = new THREE.Color("#5f5d57"), a = new THREE.Color("#8d8858"), b = new THREE.Color("#58603a"), dry = new THREE.Color("#a59b6c"), shade = new THREE.Color("#3a4128");
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = -W / 2 + (W * i) / NX, z = -8 + (D * j) / NZ;
      pos.push(x, islandH(x, z), z);
      const grass = a.clone().lerp(b, fbm(x / 12, z / 12) * 0.9).lerp(dry, fbm(x / 30 + 7, z / 30) * 0.6);
      // 木の下の暗い所をまだらに（明るい一枚の面だと、空と見分けがつかなかった）
      grass.lerp(shade, sstep(0.45, 0.7, fbm(x / 9 + 3, z / 9 - 2)) * 0.8);
      const c = rock.clone().lerp(grass, sstep(4, 12, z + (fbm(x / 8, 3) - 0.5) * 6));
      col.push(c.r, c.g, c.b);
    }
    const idx: number[] = [];
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const q = j * (NX + 1) + i, r = q + 1, s2 = q + NX + 1, u = s2 + 1;
      idx.push(q, s2, r, r, s2, u);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  const plants = useMemo(() => Array.from({ length: 170 }, (_, i) => {
    const x = -90 + random(`isx${i}`) * 180, z = 10 + random(`isz${i}`) * 34;
    const oak = random(`iso${i}`) < 0.55;
    return { p: [x, islandH(x, z) - 0.2, z] as V3, s: oak ? 3.5 + random(`iss${i}`) * 3 : 1 + random(`iss${i}`) * 1.4, oak, seed: i + 500 };
  }), []);
  return (
    <group>
      <mesh geometry={geo} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} />
      </mesh>
      {plants.map((b) => (b.oak ? <Oak key={b.seed} p={b.p} s={b.s} seed={b.seed} /> : <Shrub key={b.seed} p={b.p} s={b.s} seed={b.seed} />))}
    </group>
  );
};

export const InsertSwimRescue006: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const rocks = useMemo(() => shoreRocks("sr", 90, -50, 50, -7, 6, 0.6, 3.2, ISLAND_HILL), []);
  // 海の側の少し高い所（もう1隻の付き添いの船の上の高さ）から、船と2人、その先の渦と岩場を見る。カメラはほとんど動かさない
  const cams: Record<string, [CamKey, CamKey]> = {
    // 船と2人を画面の下3分の1、岩場の白い波を真ん中、尾根と空を上に
    a: [{ pos: [-4.5, 3.3, -46], target: [1.2, 3.4, -31.5], fov: 34 }, { pos: [-4.1, 3.3, -45.8], target: [1.4, 3.4, -31.5], fov: 34 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const face = Math.atan2(to.pos[0], to.pos[2]);
  const roll = 0.03 * Math.sin((t / 4.2) * Math.PI * 2), pitch = 0.015 * Math.sin((t / 5.3) * Math.PI * 2 + 0.8);
  // 船は岩場の手前約23m。2人は船のこちら側の水の中。1人は船べりの下で、乗員がかがんで手を伸ばしている
  const boat: V3 = [3, 0, -30];
  const by = 0.25;
  const local = (lx: number, lz: number): [number, number] => [boat[0] + lx * Math.cos(by) + lz * Math.sin(by), boat[2] - lx * Math.sin(by) + lz * Math.cos(by)];
  const [s1x, s1z] = local(-1.3, -1.75);
  // 岩の手前で白く立ち上がる波（低く広く。ゆっくり）
  const sprays = [-30, -21, -12, -4, 5, 13, 22, 31].map((x, i) => ({ x, z: -8 - (i % 2) * 0.8, w: 8 + (i % 3) * 1.5, h: 1.3 + (i % 3) * 0.6, period: 5 + (i % 3) * 0.7, phase: i * 1.7 }));
  const bob = (ph: number) => 0.05 * Math.sin(((t + ph) / 2.6) * Math.PI * 2);
  return (
    <NightWorld look="overcast" from={from} to={to} fog={0.0005} hemi={1.15}>
      {/* 岸の斜面を海の側から照らす（後ろからの光だけでは斜面が黒くつぶれた） */}
      <directionalLight position={[180, 420, -700]} intensity={0.85} color="#eceef0" />
      <IslandSlope />
      <Rocks items={rocks} dry="#77746c" wet="#47474a" />
      <BayWater t={t} color="#2c3536" env={ENV.overcast} rot={rotOf(to)} drift={1.4} waves={0.5} />
      {/* 岩に打ちつける波：岩の手前の白い帯と、ゆっくり立ち上がるしぶき */}
      <Foam t={t} z={-8.2} w={120} d={3.6} k={0.85} period={5.0} />
      <Foam t={t} z={-11.0} w={120} d={2.8} k={0.55} period={6.0} phase={2.1} />
      {sprays.map((sp, i) => <Spray key={i} x={sp.x} z={sp.z} w={sp.w} hMax={sp.h} t={t} period={sp.period} phase={sp.phase} face={face} />)}
      {/* 渦（船と岩場の間） */}
      <Whirl t={t} x={-6} z={-18} r={6.5} k={0.8} />
      <group position={boat} rotation={[0, by, 0]}>
        <Launch roll={roll} pitch={pitch} />
        {/* 乗員：こちら側の船べりでかがむ人と、立って見ている人（顔なし） */}
        <group rotation={[roll, 0, pitch]}>
          <Figure clip="Crouch_Idle_Loop" position={[-1.3, 0.04, -0.7]} rotationY={Math.PI} build={CREW_62} glasses={false} />
          <Figure clip="Idle_Loop" position={[-2.6, 0.04, 0.35]} rotationY={Math.PI + 0.5} build={CREW_62} glasses={false} timeOffset={0.7} />
        </group>
      </group>
      {/* 泳いだ2人：立ち泳ぎ。肩から下は水の中 */}
      <Figure clip="Swim_Idle_Loop" position={[s1x, -1.38 + bob(0), s1z]} rotationY={by} build={SWIMMER_62} glasses={false} />
      <SwimRing x={s1x} z={s1z} t={t} phase={0} />
      <Figure clip="Swim_Idle_Loop" position={[-1.2, -1.38 + bob(1.3), -34.2]} rotationY={0.6} build={SWIMMER_62} glasses={false} timeOffset={0.9} />
      <SwimRing x={-1.2} z={-34.2} t={t} phase={1.3} />
    </NightWorld>
  );
};
