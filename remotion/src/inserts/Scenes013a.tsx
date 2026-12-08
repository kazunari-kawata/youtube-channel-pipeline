/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（1）：会社の施設の外と、金庫の中。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   loomis_lot（線路沿いのれんがと鉄板の倉庫、金網のフェンス、ナトリウム灯の駐車場。建物の正面は +z を向く。西の横に赤い小型トラック）
 *     a 日曜の夜明け（赤い小型トラック1台、消えかけた灯り。カメラはゆっくり横へ）  b 日曜の朝の別の角度（建物の角、無地のセダン2台、遠くに捜査官）
 *     c 土曜の夕暮れ（灯りが点き始める。赤い小型トラックと白いバン）  d 雨の夜の空の駐車場（引き）  e 昼の施設の外（白いバン2台、遠い作業員）
 *     f 昼の搬入口の白いバンを金網越しに  g 赤い小型トラックの運転席の扉に寄る  h 夜明け前の倉庫街を高くから（灯りが1つずつ消える）
 *   vault_97（窓のない金庫の部屋。塗ったコンクリートの壁、鉄の棚、色と帯だけの現金の束、台車、天井の小さな防犯カメラ）
 *     a 朝の空の棚（床に束が少し。カメラはゆっくり奥へ）  b 夜、棚の束を台車に載せる後ろ姿  d 台車に積み上がった束に寄る
 *     e 夜の空の棚と置き去りの台車（引き）  f 夜、台車を押して棚の間を奥へ歩く後ろ姿を遠目に（冒頭。F-022 の代わり）
 *     g 夜、右の壁の天井近くに付いた箱型の防犯カメラを下から見上げる（奥に棚と札束。2026-12-01 script で足した角度。カメラは止める）
 * 会社のロゴ・制服・装甲車の塗り分け、実在の車名・ナンバー、読める文字は入れない。紙幣は本物の図柄を写さない（色と帯だけ）。
 * 金庫の鍵・時計・警報は描かない（運び出しの手順を描かない）。赤い光は使わない（赤い車体の色はよい。光は地面に赤を落とさない）。
 * チラつき対策：カメラは止めるか、ゆっくり（a の横移動は約2m）。走る車は置かない。金網は太めの目で、遠くはぼける（ミップマップ）。
 * 棚の細かい並びの前でカメラを横へ流さない。灯りの点き消えはゆっくり（約1秒）。
 */
import { Sedan90 } from "../lib/props/Sedan90";
import { Van97 } from "../lib/props/Van97";
import { Pickup97 } from "../lib/props/Pickup97";
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { BrickMaterial, CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, AGENT_97B, GHANTT_97, WORKERS_97 } from "./People013";
import { CeilingLights, Forest } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010, Stops } from "./Scenes010b";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);
const SODIUM = "#ffa24a";

/* ---------- 質感（手続きで作るテクスチャ） ---------- */

/** 鉄板の壁（縦の波板）。明暗の差は小さく、目は太め（細かい縦の並びは画素と干渉する） */
const metalTex = (tint: string) =>
  canvasTex(`metal013${tint}`, 256, 256, (c) => {
    c.fillStyle = tint; c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 8; k++) {
      const g = c.createLinearGradient(k * 32, 0, k * 32 + 32, 0);
      g.addColorStop(0, "rgba(0,0,0,0.10)"); g.addColorStop(0.5, "rgba(255,255,255,0.07)"); g.addColorStop(1, "rgba(0,0,0,0.10)");
      c.fillStyle = g; c.fillRect(k * 32, 0, 32, 256);
    }
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(60,40,20,${random(`mr${i}`) * 0.08})`; c.fillRect(random(`mx${i}`) * 256, random(`my${i}`) * 256, 3, 6); }
  });

/** 巻き上げ式の扉（横の段） */
const rollTex = () =>
  canvasTex("roll013", 128, 256, (c) => {
    c.fillStyle = "#8d9094"; c.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 16) { c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(0, y, 128, 3); c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(0, y + 3, 128, 2); }
  });

/** 金網（ひし形の目。背景は透明）。1枚で 0.2m 四方、目は約0.07m（実物より少し大きめにして遠くで潰れないように） */
const fenceTex = () => {
  const t = canvasTex("fence013", 128, 128, (c) => {
    c.clearRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(160,162,160,0.85)"; c.lineWidth = 3.5;
    for (let k = -2; k <= 2; k++) {
      c.beginPath(); c.moveTo(k * 43, 0); c.lineTo(k * 43 + 128, 128); c.stroke();
      c.beginPath(); c.moveTo(k * 43 + 128, 0); c.lineTo(k * 43, 128); c.stroke();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/** アスファルト（細かいむらだけ） */
const asphaltTex = () => {
  const t = canvasTex("asphalt013", 256, 256, (c) => {
    c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) { const v = 100 + Math.floor(random(`as${i}`) * 60); c.fillStyle = `rgba(${v},${v},${v},0.25)`; c.fillRect(random(`ax${i}`) * 256, random(`ay${i}`) * 256, 2, 2); }
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(30,30,30,${0.08 + random(`ap${i}`) * 0.08})`; c.beginPath(); c.ellipse(random(`apx${i}`) * 256, random(`apy${i}`) * 256, 20 + random(`apr${i}`) * 30, 10 + random(`apq${i}`) * 20, 0, 0, Math.PI * 2); c.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};

/* ---------- 光の具合 ---------- */

type Look013 = { sky: Stops; bg: string; hemi: [string, string, number]; sun: [string, number, V3]; exp: number; fog: number; lamp: number; ground: string; wet: boolean };
const LOOKS: Record<string, Look013> = {
  // 日曜の夜明け：東の空がうっすら明るく、灯りはまだ点いている（消えかけ）
  dawn: { sky: [[0, "#d9a98c"], [0.1, "#a59aae"], [0.45, "#56688f"], [1, "#1f2a4a"]], bg: "#8a8496", hemi: ["#8d98ba", "#2a2420", 0.95], sun: ["#ffc69a", 0.45, [80, 12, 30]], exp: 1.2, fog: 0.006, lamp: 0.45, ground: "#4a4b4f", wet: false },
  // 日曜の朝：低い日差し
  morning: { sky: [[0, "#efdcc6"], [0.22, "#c5cdd6"], [1, "#7d98b6"]], bg: "#d8d6d0", hemi: ["#eef0f2", "#5a5244", 1.2], sun: ["#ffe2c0", 2.0, [70, 28, 50]], exp: 1.0, fog: 0.004, lamp: 0, ground: "#55565a", wet: false },
  // 土曜の夕暮れ：灯りが点き始める
  dusk: { sky: [[0, "#d9b6a4"], [0.12, "#9b9cbc"], [0.5, "#4d6496"], [1, "#1e2c58"]], bg: "#8e8aa0", hemi: ["#8e9cc0", "#2a241e", 0.9], sun: ["#f0b48e", 0.5, [-90, 14, -40]], exp: 1.2, fog: 0.006, lamp: 1, ground: "#47484c", wet: false },
  // 雨の夜：濡れた路面にナトリウム灯がにじむ
  rain: { sky: [[0, "#3a3a46"], [0.3, "#1c2230"], [1, "#0a0d16"]], bg: "#1e222c", hemi: ["#6a7898", "#14100c", 1.0], sun: ["#9aa6c4", 0.15, [0, 50, 0]], exp: 1.6, fog: 0.014, lamp: 1, ground: "#2a2b2e", wet: true },
  // 昼
  day: { sky: [[0, "#dcdcd4"], [0.16, "#a9c1d9"], [1, "#5c86b6"]], bg: "#d2d6d6", hemi: ["#eef2f4", "#6a5a3e", 1.15], sun: ["#fff1d8", 2.3, [-60, 70, 50]], exp: 1.0, fog: 0.003, lamp: 0, ground: "#5d5e62", wet: false },
  // 夜明け前（倉庫街を高くから）
  predawn: { sky: [[0, "#a08a94"], [0.12, "#5a6488"], [0.5, "#2a3558"], [1, "#101830"]], bg: "#4a4c62", hemi: ["#8a98c0", "#1a1612", 1.2], sun: ["#d8b0a0", 0.35, [80, 10, 30]], exp: 1.45, fog: 0.003, lamp: 1, ground: "#3e3f44", wet: false },
};

/* ---------- 部品：車 ---------- */

/** 1990年代の小型のピックアップトラック（前は +X。無地、車名・ナンバーなし）。赤は暗めの赤（夜明けの光で明るく飛ばない） */
/** 前の箱の組み合わせのピックアップ（2026-12-08 まで）。いまは共通の Pickup97（src/lib/props、Blender） */
export const Pickup97Box: React.FC<{ position: V3; rotationY?: number; color?: string; doorSeam?: boolean }> = ({ position, rotationY = 0, color = "#7e1d1b", doorSeam = false }) => {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.25 }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a4450", roughness: 0.15, metalness: 0.55, emissive: "#0c1016", emissiveIntensity: 1 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2b2d", roughness: 0.7 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0d0d0d", roughness: 0.9 }), []);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a978e", roughness: 0.8 }), []);
  const cab = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0.12, 1.0); s.lineTo(1.62, 1.0); s.lineTo(1.16, 1.55); s.lineTo(0.16, 1.57); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.52, bevelEnabled: false });
    g.translate(0, 0, -0.76);
    return g;
  }, []);
  const W = 1.72, hw = W / 2;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 下の車体（ドアの下・荷台の下） */}
      <mesh position={[0, 0.72, 0]} material={paint} castShadow receiveShadow><boxGeometry args={[4.72, 0.56, W]} /></mesh>
      {/* ボンネット */}
      <mesh position={[1.99, 1.0, 0]} material={paint} castShadow><boxGeometry args={[0.74, 0.06, W - 0.04]} /></mesh>
      {/* 運転席（窓は暗いガラス、屋根と柱は車体の色） */}
      <mesh geometry={cab} material={glass} castShadow />
      <mesh position={[0.66, 1.575, 0]} material={paint} castShadow><boxGeometry args={[1.02, 0.04, 1.56]} /></mesh>
      <mesh position={[0.17, 1.29, 0]} material={paint}><boxGeometry args={[0.1, 0.58, 1.56]} /></mesh>
      {/* 荷台の壁（中は空） */}
      {[-1, 1].map((s) => <mesh key={s} position={[-1.12, 1.09, s * (hw - 0.04)]} material={paint} castShadow><boxGeometry args={[2.46, 0.2, 0.08]} /></mesh>)}
      <mesh position={[-2.32, 1.09, 0]} material={paint}><boxGeometry args={[0.08, 0.2, W]} /></mesh>
      <mesh position={[-1.12, 1.005, 0]} material={trim}><boxGeometry args={[2.36, 0.02, W - 0.16]} /></mesh>
      {/* バンパー・前の格子・ライト */}
      {[2.4, -2.4].map((x) => <mesh key={x} position={[x, 0.52, 0]} material={trim}><boxGeometry args={[0.12, 0.16, W + 0.04]} /></mesh>)}
      <mesh position={[2.365, 0.82, 0]} material={trim}><boxGeometry args={[0.02, 0.22, 0.8]} /></mesh>
      {[-0.62, 0.62].map((z) => <mesh key={z} position={[2.37, 0.84, z]} material={lamp}><boxGeometry args={[0.02, 0.14, 0.34]} /></mesh>)}
      {[-0.7, 0.7].map((z) => <mesh key={z} position={[-2.365, 0.92, z]} material={trim}><boxGeometry args={[0.02, 0.16, 0.14]} /></mesh>)}
      {/* タイヤ（外の面を車体の横の面より2cm 外へ。同じ面に重なると縞になる：2026-11-30 checks の g で172コマ） */}
      {[[1.5, 0.76], [1.5, -0.76], [-1.45, 0.76], [-1.45, -0.76]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]} material={tire}><cylinderGeometry args={[0.36, 0.36, 0.24, 20]} /></mesh>
      ))}
      {/* ドアの合わせ目と取っ手（寄りの角度 g のときだけ） */}
      {doorSeam
        ? [-1, 1].map((s) => (
            <group key={s}>
              {[0.16, 1.5].map((x) => <mesh key={x} position={[x, 0.74, s * (hw + 0.004)]} material={trim}><boxGeometry args={[0.012, 0.5, 0.004]} /></mesh>)}
              <mesh position={[0.42, 0.93, s * (hw + 0.01)]} material={trim}><boxGeometry args={[0.16, 0.035, 0.02]} /></mesh>
              <mesh position={[1.0, 1.08, s * (hw + 0.03)]} material={trim}><boxGeometry args={[0.12, 0.1, 0.06]} /></mesh>
            </group>
          ))
        : null}
    </group>
  );
};

/** バンは共通の小道具（src/lib/props/Van97.tsx、Blender で作った形）。ほかの 013 の場面のために、ここからも出す */
export { Van97, Pickup97 };

/** 前の箱の組み合わせのバン（2026-12-08 まで）。比べるために残す */
export const Van97Box: React.FC<{ position: V3; rotationY?: number; color?: string }> = ({ position, rotationY = 0, color = "#d6d5cf" }) => {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15 }), [color]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#36404a", roughness: 0.15, metalness: 0.55, emissive: "#0c1016", emissiveIntensity: 1 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c2d30", roughness: 0.7 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0d0d0d", roughness: 0.9 }), []);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a29f96", roughness: 0.8 }), []);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.8, 0.5); s.lineTo(2.75, 0.5); s.lineTo(2.8, 1.2); s.lineTo(2.25, 1.3); s.lineTo(1.55, 2.05); s.lineTo(1.4, 2.15); s.lineTo(-2.8, 2.15); s.closePath();
    const body = new THREE.ExtrudeGeometry(s, { depth: 1.92, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    body.translate(0, 0, -0.96);
    const w = new THREE.Shape();
    w.moveTo(1.45, 1.4); w.lineTo(2.1, 1.4); w.lineTo(1.62, 1.93); w.lineTo(1.45, 1.93); w.closePath();
    const side = new THREE.ExtrudeGeometry(w, { depth: 0.02, bevelEnabled: false });
    return { body, side };
  }, []);
  const slope = Math.atan2(2.05 - 1.3, 1.55 - 2.25);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo.body} material={paint} castShadow receiveShadow />
      {/* 前の窓（斜めの面の上に暗いガラス） */}
      <mesh position={[1.9 + 0.73 * 0.05, 1.675 + 0.68 * 0.05, 0]} rotation={[0, 0, slope]} material={glass}><boxGeometry args={[0.98, 0.02, 1.78]} /></mesh>
      {/* 運転席の横の窓 */}
      {[-1, 1].map((s) => <mesh key={s} geometry={geo.side} material={glass} position={[0, 0, s > 0 ? 1.0 : -1.02]} />)}
      {/* 荷室の横の扉の合わせ目、後ろの扉の合わせ目 */}
      {[-1, 1].flatMap((s) => [0.25, -1.05].map((x) => <mesh key={`${s}${x}`} position={[x, 1.3, s * 1.003]} material={trim}><boxGeometry args={[0.014, 1.5, 0.004]} /></mesh>))}
      <mesh position={[-2.843, 1.3, 0]} material={trim}><boxGeometry args={[0.004, 1.55, 0.014]} /></mesh>
      {/* バンパー・格子・ライト */}
      {[2.86, -2.86].map((x) => <mesh key={x} position={[x, 0.6, 0]} material={trim}><boxGeometry args={[0.12, 0.2, 2.04]} /></mesh>)}
      <mesh position={[2.825, 0.95, 0]} material={trim}><boxGeometry args={[0.02, 0.28, 0.9]} /></mesh>
      {[-0.7, 0.7].map((z) => <mesh key={z} position={[2.83, 0.97, z]} material={lamp}><boxGeometry args={[0.02, 0.16, 0.3]} /></mesh>)}
      {[-0.82, 0.82].map((z) => <mesh key={z} position={[-2.845, 1.05, z]} material={trim}><boxGeometry args={[0.02, 0.3, 0.16]} /></mesh>)}
      {[[1.9, 0.86], [1.9, -0.86], [-1.9, 0.86], [-1.9, -0.86]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.38, z]} rotation={[Math.PI / 2, 0, 0]} material={tire}><cylinderGeometry args={[0.38, 0.38, 0.26, 20]} /></mesh>
      ))}
    </group>
  );
};

/* ---------- 部品：施設 ---------- */

/** 駐車場の灯り（柱の上に横長の灯具、ナトリウム灯）。on は 0〜1（点き始め・消えかけ） */
const LotLamp: React.FC<{ x: number; z: number; on: number; armDir?: number; light?: boolean; h?: number }> = ({ x, z, on, armDir = 1, light = true, h = 8 }) => {
  const headX = x + armDir * 1.2;
  const spot = useMemo(() => {
    const l = new THREE.SpotLight(SODIUM, 0, 0, 0.85, 0.6, 2);
    l.position.set(headX, h - 0.2, z);
    l.target.position.set(headX, 0, z);
    return l;
  }, [headX, z, h]);
  spot.intensity = 1300 * on;
  return (
    <group>
      <mesh position={[x, h / 2, z]} castShadow><cylinderGeometry args={[0.1, 0.13, h, 10]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[x + armDir * 0.6, h, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 1.2, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[headX, h - 0.08, z]}>
        <boxGeometry args={[0.7, 0.18, 0.38]} />
        <meshStandardMaterial color="#3a3a3a" emissive={SODIUM} emissiveIntensity={3.2 * on} />
      </mesh>
      {light ? <primitive object={spot} /> : null}
      {light ? <primitive object={spot.target} /> : null}
    </group>
  );
};

/** 倉庫（下はれんが、上は鉄板。正面は +z、x0〜x1、奥行き d、高さ h）。docks は搬入口の x の並び */
const Warehouse: React.FC<{ x0: number; x1: number; z: number; d: number; h: number; docks?: number[]; door?: boolean; wallLamps?: number; tint?: string; rotY?: number; brickH?: number; roof?: string; wallLight?: boolean }> = ({
  x0, x1, z, d, h, docks = [], door = false, wallLamps = 0, tint = "#9a9488", rotY = 0, brickH = 3.0, roof = "#4a4844", wallLight = false,
}) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const metal = useMemo(() => {
    const t = metalTex(tint).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(w / 2.0, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.2 });
  }, [w, tint]);
  const metalSide = useMemo(() => {
    const t = metalTex(tint).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(d / 2.0, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.2 });
  }, [d, tint]);
  const roll = useMemo(() => new THREE.MeshStandardMaterial({ map: rollTex(), roughness: 0.6, metalness: 0.3 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#14171c", roughness: 0.3, metalness: 0.3 }), []);
  const wallLamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c2c2c", emissive: SODIUM, emissiveIntensity: 2.6 * wallLamps }), [wallLamps]);
  return (
    <group rotation={[0, rotY, 0]}>
      {/* 箱（上は鉄板） */}
      <mesh position={[cx, h / 2, z - d / 2]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#6e6a64" roughness={0.85} />
      </mesh>
      <mesh position={[cx, (brickH + h) / 2, z + 0.02]} material={metal}><planeGeometry args={[w, h - brickH]} /></mesh>
      <mesh position={[x0 - 0.02, (brickH + h) / 2, z - d / 2]} rotation={[0, -Math.PI / 2, 0]} material={metalSide}><planeGeometry args={[d, h - brickH]} /></mesh>
      <mesh position={[x1 + 0.02, (brickH + h) / 2, z - d / 2]} rotation={[0, Math.PI / 2, 0]} material={metalSide}><planeGeometry args={[d, h - brickH]} /></mesh>
      {/* 下のれんが（正面と両わき） */}
      <mesh position={[cx, brickH / 2, z + 0.03]}><planeGeometry args={[w, brickH]} /><BrickMaterial w={w} h={brickH} tint="#9a7c6c" /></mesh>
      <mesh position={[x0 - 0.03, brickH / 2, z - d / 2]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[d, brickH]} /><BrickMaterial w={d} h={brickH} tint="#9a7c6c" /></mesh>
      <mesh position={[x1 + 0.03, brickH / 2, z - d / 2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[d, brickH]} /><BrickMaterial w={d} h={brickH} tint="#9a7c6c" /></mesh>
      {/* 屋根のふち */}
      <mesh position={[cx, h + 0.15, z - d / 2]}><boxGeometry args={[w + 0.2, 0.3, d + 0.2]} /><meshStandardMaterial color={roof} roughness={0.8} /></mesh>
      {/* 搬入口：床の高さ 1.2m の巻き上げ扉と、黒いゴムの当て */}
      {docks.map((x) => (
        <group key={x}>
          <mesh position={[x, 1.2 + 1.6, z + 0.06]} material={roll}><planeGeometry args={[3.0, 3.2]} /></mesh>
          <mesh position={[x, 1.2 + 1.6, z + 0.05]}><planeGeometry args={[3.3, 3.45]} /><meshStandardMaterial color="#3a3836" roughness={0.8} /></mesh>
          {[-1.35, 1.35].map((o) => <mesh key={o} position={[x + o, 0.95, z + 0.12]}><boxGeometry args={[0.25, 0.4, 0.2]} /><meshStandardMaterial color="#111" roughness={0.9} /></mesh>)}
          {wallLamps > 0 ? <mesh position={[x, 4.9, z + 0.2]} material={wallLamp}><boxGeometry args={[0.32, 0.22, 0.25]} /></mesh> : null}
          {/* 壁の灯りの光（夜の建物が見えるように。地面と扉を照らす） */}
          {wallLamps > 0 && wallLight ? <pointLight position={[x, 4.6, z + 1.2]} intensity={60 * wallLamps} distance={14} decay={1.6} color={SODIUM} /> : null}
        </group>
      ))}
      {/* 事務所の入口（正面の左の端。ガラスの扉と小さなひさし、窓2つ） */}
      {door ? (
        <group>
          <mesh position={[x0 + 3.0, 1.1, z + 0.07]} material={dark}><planeGeometry args={[1.0, 2.2]} /></mesh>
          <mesh position={[x0 + 3.0, 2.45, z + 0.6]}><boxGeometry args={[2.0, 0.12, 1.2]} /><meshStandardMaterial color="#3e3c3a" roughness={0.8} /></mesh>
          {[5.2, 7.0].map((o) => <mesh key={o} position={[x0 + o, 1.6, z + 0.07]} material={dark}><planeGeometry args={[1.2, 0.9]} /></mesh>)}
        </group>
      ) : null}
    </group>
  );
};

/** 金網のフェンス（x0〜x1、z。高さ 2.4m。柱は太め、上の横棒つき）。gap は門の開いた所 [x0, x1] */
export const ChainFence: React.FC<{ x0: number; x1: number; z: number; gap?: [number, number] }> = ({ x0, x1, z, gap }) => {
  const mat = useMemo(() => {
    const t = fenceTex().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }, []);
  const parts: [number, number][] = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  const pole = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8c8e", roughness: 0.5, metalness: 0.5 }), []);
  return (
    <group>
      {parts.map(([a, b], i) => {
        const w = b - a;
        const tex = mat.clone();
        tex.repeat.set(w / 0.2, 2.4 / 0.2); tex.needsUpdate = true;
        return (
          <group key={i}>
            <mesh position={[(a + b) / 2, 1.2, z]}>
              <planeGeometry args={[w, 2.4]} />
              <meshStandardMaterial map={tex} transparent alphaTest={0.05} depthWrite={false} side={THREE.DoubleSide} roughness={0.6} metalness={0.4} />
            </mesh>
            <mesh position={[(a + b) / 2, 2.4, z]} rotation={[0, 0, Math.PI / 2]} material={pole}><cylinderGeometry args={[0.035, 0.035, w, 8]} /></mesh>
            {Array.from({ length: Math.floor(w / 3) + 1 }, (_, k) => a + Math.min(w, k * 3)).map((x) => (
              <mesh key={x} position={[x, 1.25, z]} material={pole}><cylinderGeometry args={[0.045, 0.045, 2.5, 8]} /></mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
};

/** 線路（x に沿って。枕木の並びは遠くで画素と干渉しないよう、色の差を小さく） */
const Rails: React.FC<{ z: number; x0?: number; x1?: number }> = ({ z, x0 = -120, x1 = 120 }) => {
  const ties = useMemo(() => {
    const g = new THREE.BoxGeometry(0.22, 0.12, 2.5);
    const m = new THREE.MeshStandardMaterial({ color: "#3a3430", roughness: 0.95 });
    const n = Math.floor((x1 - x0) / 0.65);
    const im = new THREE.InstancedMesh(g, m, n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(x0 + i * 0.65, 0.12, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.instanceMatrix.needsUpdate = true;
    return im;
  }, [z, x0, x1]);
  return (
    <group>
      {/* バラスト（砂利の盛り土） */}
      <mesh position={[(x0 + x1) / 2, 0.06, z]}><boxGeometry args={[x1 - x0, 0.12, 3.6]} /><meshStandardMaterial color="#5a5550" roughness={1} /></mesh>
      <primitive object={ties} />
      {[-0.72, 0.72].map((o) => (
        <mesh key={o} position={[(x0 + x1) / 2, 0.25, z + o]}><boxGeometry args={[x1 - x0, 0.12, 0.08]} /><meshStandardMaterial color="#5e5a56" roughness={0.5} metalness={0.6} /></mesh>
      ))}
    </group>
  );
};

/** 駐車場の地面（アスファルト）と白い線。wet は濡れた路面 */
const Lot: React.FC<{ look: Look013; lines?: number[] }> = ({ look, lines = [] }) => {
  const mat = useMemo(() => {
    const t = asphaltTex().clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: look.ground, roughness: look.wet ? 0.28 : 0.92, metalness: look.wet ? 0.1 : 0.05 });
  }, [look.ground, look.wet]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={mat}><planeGeometry args={[400, 400]} /></mesh>
      {/* 建物の前のコンクリートの帯 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.5]} receiveShadow><planeGeometry args={[60, 3]} /><meshStandardMaterial color="#77746e" roughness={look.wet ? 0.3 : 0.9} /></mesh>
      {lines.map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.012, 7.5]}><planeGeometry args={[0.12, 5]} /><meshStandardMaterial color="#c8c4b6" roughness={0.9} /></mesh>
      ))}
    </group>
  );
};

/** 線路の向こうの低い倉庫と、遠くの木立（背景） */
const Backdrop: React.FC<{ look: Look013 }> = ({ look }) => {
  // 松の木立（ノースカロライナの低い松林）。夜は暗い色
  const pine = look.wet || look.lamp > 0.5 ? "#141a16" : look.lamp > 0 ? "#26302a" : "#2e3a2c";
  return (
    <group>
      <Warehouse x0={-60} x1={-18} z={52} d={20} h={6} tint="#7e7a72" rotY={Math.PI} brickH={2.2} />
      <Warehouse x0={-10} x1={40} z={50} d={18} h={7.5} tint="#8a8680" rotY={Math.PI} brickH={2.2} />
      {/* 西どなりの倉庫（地平線が空かないように） */}
      <Warehouse x0={-82} x1={-46} z={10} d={30} h={6.5} tint="#86827a" brickH={2.4} />
      <Warehouse x0={34} x1={70} z={6} d={26} h={6} tint="#7e7a72" brickH={2.4} />
      <Forest seed={13} n={70} x={[-150, 150]} z={[-110, -62]} h={[11, 17]} color={pine} />
      <Forest seed={14} n={50} x={[-150, 150]} z={[66, 100]} h={[10, 15]} color={pine} />
      <Forest seed={15} n={30} x={[-150, -88]} z={[-50, 60]} h={[10, 16]} color={pine} />
    </group>
  );
};

/** 施設の一式（倉庫・フェンス・線路・灯り）。lampOn は灯りごとの点き具合 */
const Facility: React.FC<{ look: Look013; lampOn: number[]; lines?: boolean; hide?: number[] }> = ({ look, lampOn, lines = true, hide = [] }) => (
  <group>
    <Sky010 stops={look.sky} />
    <Lot look={look} lines={lines ? [-6, -3, 0] : []} />
    <Warehouse x0={-24} x1={24} z={0} d={32} h={7.5} docks={[4, 9.5, 15]} door wallLamps={look.lamp} wallLight={look.lamp > 0.5} />
    <ChainFence x0={-40} x1={40} z={24} gap={[13, 19]} />
    <Rails z={31} />
    <Backdrop look={look} />
    {/* 灯り：駐車場の2本と、建物の西の横の1本 */}
    {hide.includes(0) ? null : <LotLamp x={-9} z={12} on={lampOn[0] ?? 0} />}
    {hide.includes(1) ? null : <LotLamp x={9} z={12} on={lampOn[1] ?? 0} />}
    {hide.includes(2) ? null : <LotLamp x={-31} z={-1} on={lampOn[2] ?? 0} armDir={1} />}
  </group>
);

/** 赤い小型トラックの置き場所：建物の西の角の横（壁は x=-24、正面は z=0）。前は +z（通りの方）。運転席の側（+x）が建物を向く */
const PICKUP: { position: V3; rotationY: number } = { position: [-27.0, 0, 0.5], rotationY: -Math.PI / 2 };

export const InsertLoomisLot013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const cams: Record<string, [CamKey, CamKey]> = {
    // 駐車場から、西の建物の角と赤い小型トラックへ。ゆっくり横へ約2m（約27m 先なので動きは小さい）
    a: [{ pos: [-5.5, 2.2, 16.5], target: [-26, 1.6, -1], fov: 40 }, { pos: [-7.5, 2.2, 16.8], target: [-26.5, 1.6, -1.3], fov: 40 }],
    // 西の横から、建物の角と赤い小型トラック、セダン2台、遠い捜査官
    b: [{ pos: [-40, 1.75, 16], target: [-25, 1.4, -4], fov: 40 }, { pos: [-39.8, 1.75, 15.6], target: [-25, 1.4, -4.2], fov: 40 }],
    // 門の外から、夕暮れの駐車場（白いバンと、奥の赤い小型トラック）
    c: [{ pos: [16.5, 1.9, 30], target: [-6, 2.2, 0], fov: 42 }, { pos: [16.5, 1.9, 29.6], target: [-6, 2.2, -0.3], fov: 42 }],
    // 雨の夜の空の駐車場を高めから引いて
    d: [{ pos: [21, 5.0, 22], target: [-8, 1.5, -2], fov: 46 }, { pos: [21, 5.0, 22], target: [-8, 1.5, -2], fov: 46 }],
    // 昼の施設の外（白いバン2台、遠い作業員）
    e: [{ pos: [24, 1.8, 21], target: [-2, 2.8, -1], fov: 40 }, { pos: [24, 1.8, 21], target: [-2, 2.8, -1], fov: 40 }],
    // 金網越しに搬入口の白いバン
    f: [{ pos: [9.5, 1.6, 26.6], target: [9.5, 1.7, 3], fov: 26 }, { pos: [9.5, 1.6, 26.6], target: [9.5, 1.7, 3], fov: 26 }],
    // 赤い小型トラックの運転席の扉（トラックと壁の間から。止める：2026-11-30 checks で、わずかに寄る動きでも奥のれんがの目地がチラついた（172コマ））
    g: [{ pos: [-23.75, 1.4, 2.25], target: [-26.15, 1.05, 1.25], fov: 40 }, { pos: [-23.75, 1.4, 2.25], target: [-26.15, 1.05, 1.25], fov: 40 }],
    // 夜明け前の倉庫街を高くから
    h: [{ pos: [46, 32, 70], target: [-6, 0, 0], fov: 42 }, { pos: [46, 32, 70], target: [-6, 0, 0], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = { a: LOOKS.dawn, b: LOOKS.morning, c: LOOKS.dusk, d: LOOKS.rain, e: LOOKS.day, f: LOOKS.day, g: LOOKS.morning, h: LOOKS.predawn }[variant] ?? LOOKS.dawn;
  // 灯りの点き具合。c は点き始め（はじめの4割でゆっくり）、h は1つずつ消える
  const lampOn = (k: number) => {
    if (variant === "c") return interpolate(frame, [dur * 0.05 + k * 8, dur * 0.4 + k * 8], [0.15, 1], { ...clamp, easing: ease });
    if (variant === "h") return 1 - interpolate(frame, [dur * (0.2 + k * 0.1), dur * (0.2 + k * 0.1) + fps], [0, 1], { ...clamp, easing: ease });
    return look.lamp;
  };
  const lamps = [0, 1, 2].map(lampOn);
  if (variant === "h") {
    // 倉庫街：同じ倉庫を少しずつ変えて並べ、灯り（8本）を1つずつ消す。灯りの光は近い5本だけ（光の数を抑える）
    const blocks: [number, number, number, number, number][] = [[-24, 24, 0, 32, 7.5], [-70, -34, 4, 26, 6.5], [32, 70, 2, 30, 8], [-70, -30, -50, 22, 6], [-20, 30, -52, 24, 7], [40, 80, -48, 26, 6.5]];
    const poles: [number, number][] = [[-9, 12], [9, 12], [-31, -1], [-50, 12], [50, 12], [-45, -20], [10, -22], [60, -20]];
    return (
      <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={0.35}>
        <Cam006 from={from} to={to} near={0.5} far={900} />
        <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} />
        <Sky010 stops={look.sky} />
        <Lot look={look} />
        {blocks.map(([x0, x1, z, d, h], i) => <Warehouse key={i} x0={x0} x1={x1} z={z} d={d} h={h} tint={i % 2 ? "#7e7a72" : "#8e8a82"} docks={i === 0 ? [4, 9.5, 15] : []} brickH={2.6} roof={i % 2 ? "#77746e" : "#85827a"} />)}
        <Forest seed={16} n={80} x={[-160, 160]} z={[-130, -80]} h={[11, 17]} color="#1e2620" />
        <Rails z={31} />
        <Rails z={-14} />
        {poles.map(([x, z], k) => (
          <LotLamp key={k} x={x} z={z} on={1 - interpolate(frame, [dur * (0.12 + k * 0.09), dur * (0.12 + k * 0.09) + fps], [0, 1], { ...clamp, easing: ease })} light={k < 5} />
        ))}
      </Stage>
    );
  }
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={look.lamp > 0 ? 0.45 : 0}>
      <Cam006 from={from} to={to} near={0.1} far={900} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow={variant === "b" || variant === "e" || variant === "f"} shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={50} shadow-camera-bottom={-50} />
      <Facility look={look} lampOn={lamps} lines={variant !== "d"} hide={variant === "a" ? [0] : variant === "f" ? [1] : []} />
      {/* 赤い小型トラック（d の空の駐車場と、h 以外） */}
      {variant !== "d" ? <Pickup97 {...PICKUP} doorSeam={variant === "g"} /> : null}
      {/* 白いバン：c は搬入口に1台、e は2台、f は搬入口の1台 */}
      {variant === "c" ? <Van97 position={[9.5, 0, 3.6]} rotationY={-Math.PI / 2} /> : null}
      {variant === "e" ? <><Van97 position={[4, 0, 3.6]} rotationY={-Math.PI / 2} /><Van97 position={[15, 0, 3.6]} rotationY={-Math.PI / 2} /></> : null}
      {variant === "f" ? <Van97 position={[9.5, 0, 3.6]} rotationY={-Math.PI / 2} /> : null}
      {/* b：無地のセダン2台（警光灯なし）と、建物の角の近くに立つ捜査官2人（後ろ姿、遠目） */}
      {variant === "b" ? (
        <>
          <Sedan90 position={[-34.5, 0, 1.5]} rotationY={-Math.PI / 2 + 0.2} color="#3c4048" />
          <Sedan90 position={[-38.5, 0, -1.0]} rotationY={-Math.PI / 2 + 0.1} color="#5a5650" />
          <Figure clip="Idle_Loop" position={[-30.2, 0, 3.6]} rotationY={2.34} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[-31.2, 0, 4.5]} rotationY={2.5} build={AGENT_97B} glasses={false} timeOffset={0.7} />
        </>
      ) : null}
      {/* e：遠い作業員2人（搬入口の前をゆっくり歩く。カメラから約20m 以上） */}
      {variant === "e" ? (
        <>
          <Figure clip="Walk_Loop" rate={0.8} path={(s) => [7 - s * 0.92, 0, 1.8]} rotationY={-Math.PI / 2} build={WORKERS_97[0]} glasses={false} />
          <Figure clip="Idle_Loop" position={[12.2, 0, 2.0]} rotationY={0.4} build={WORKERS_97[1]} glasses={false} />
        </>
      ) : null}
    </Stage>
  );
};

/* ---------- vault_97：金庫の中 ---------- */

/** 現金の束（ラップで包んだ塊。色と帯だけ）。1つ 0.34×0.16×0.2m */
const brickTex = (band: string) =>
  canvasTex(`cash013${band}`, 128, 64, (c) => {
    c.fillStyle = "#8a9378"; c.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(40,50,30,${0.12 + random(`cb${i}`) * 0.1})`; c.fillRect(0, i * 3.6, 128, 1); }
    c.fillStyle = band; c.fillRect(54, 0, 20, 64);
    c.fillStyle = "rgba(255,255,255,0.10)"; c.fillRect(0, 0, 128, 10);
  });
const BRICK: V3 = [0.34, 0.16, 0.2];

/** 束を積んだ山（n 段、cols×rows）。instanced で数を抑える */
export const CashPile: React.FC<{ position: V3; cols: number; rows: number; layers: number; rotY?: number; seed?: number; band?: string }> = ({ position, cols, rows, layers, rotY = 0, seed = 0, band = "#b59a52" }) => {
  const mesh = useMemo(() => {
    const g = new THREE.BoxGeometry(...BRICK);
    const m = new THREE.MeshStandardMaterial({ map: brickTex(band), roughness: 0.45, metalness: 0.05 });
    const n = cols * rows * layers;
    const im = new THREE.InstancedMesh(g, m, n);
    const o = new THREE.Object3D();
    let i = 0;
    for (let l = 0; l < layers; l++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const j = (random(`cp${seed}-${i}`) - 0.5) * 0.015;
      o.position.set((c - (cols - 1) / 2) * (BRICK[0] + 0.01) + j, BRICK[1] / 2 + l * BRICK[1], (r - (rows - 1) / 2) * (BRICK[2] + 0.01) - j);
      o.rotation.set(0, (random(`cr${seed}-${i}`) - 0.5) * 0.04, 0);
      o.updateMatrix(); im.setMatrixAt(i++, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
    im.castShadow = true; im.receiveShadow = true;
    return im;
  }, [cols, rows, layers, seed, band]);
  return <primitive object={mesh} position={position} rotation={[0, rotY, 0]} />;
};

/** 鉄の棚（長さ len、奥行き 0.6、高さ 2.2、5段）。fill は段ごとの束の量（0〜1） */
const Rack: React.FC<{ position: V3; rotY?: number; len?: number; fill?: number[]; seed: number }> = ({ position, rotY = 0, len = 2.4, fill = [], seed }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7c8086", roughness: 0.55, metalness: 0.45 }), []);
  const levels = [0.12, 0.6, 1.08, 1.56, 2.04];
  const perRow = Math.floor(len / (BRICK[0] + 0.01));
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-len / 2, len / 2].flatMap((x) => [-0.28, 0.28].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 1.1, z]} material={steel}><boxGeometry args={[0.05, 2.2, 0.05]} /></mesh>
      )))}
      {levels.map((y, k) => (
        <group key={k}>
          <mesh position={[0, y, 0]} material={steel} receiveShadow><boxGeometry args={[len + 0.04, 0.03, 0.6]} /></mesh>
          {(fill[k] ?? 0) > 0 ? (
            <CashPile position={[-(len - Math.max(1, Math.round(perRow * (fill[k] ?? 0))) * (BRICK[0] + 0.01)) / 2, y + 0.015, 0]} cols={Math.max(1, Math.round(perRow * (fill[k] ?? 0)))} rows={2} layers={2} seed={seed * 10 + k} band={k % 2 ? "#b59a52" : "#8e7a5a"} />
          ) : null}
        </group>
      ))}
    </group>
  );
};

/** 平台の台車（前は +X、押し手は -X の端）。load は積んだ束の段数 */
const Cart: React.FC<{ position: V3; rotY?: number; load?: number }> = ({ position, rotY = 0, load = 0 }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5d6166", roughness: 0.5, metalness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.24, 0]} material={steel} castShadow receiveShadow><boxGeometry args={[1.2, 0.05, 0.7]} /></mesh>
      {[[0.5, 0.28], [0.5, -0.28], [-0.5, 0.28], [-0.5, -0.28]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.09, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.08, 0.08, 0.05, 14]} /><meshStandardMaterial color="#1a1a1a" roughness={0.8} /></mesh>
      ))}
      {/* 押し手（U の字。太め） */}
      {[-0.3, 0.3].map((z) => <mesh key={z} position={[-0.6, 0.62, z]} material={steel}><cylinderGeometry args={[0.022, 0.022, 0.76, 8]} /></mesh>)}
      <mesh position={[-0.6, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}><cylinderGeometry args={[0.022, 0.022, 0.64, 8]} /></mesh>
      {load > 0 ? <CashPile position={[0.04, 0.265, 0]} cols={3} rows={3} layers={load} seed={7} /> : null}
    </group>
  );
};

/** 台車の押し手を握る腕（手首は前へ約0.34m、高さ約1.04m、左右に約0.25m。arm_pose.mjs Walk_Loop 0.3） */
const PUSH_ARMS: Record<string, [number, number, number]> = {
  "DEF-upper_armR": [0.458, -0.534, 2.078], "DEF-forearmR": [0.296, -0.001, 0.004],
  "DEF-upper_armL": [0.553, 0.379, -2.281], "DEF-forearmL": [0.246, -0.002, 0.035],
};

/** 天井の小さなドーム型の防犯カメラ */
const DomeCam: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, -0.02, 0]}><cylinderGeometry args={[0.1, 0.1, 0.04, 20]} /><meshStandardMaterial color="#d0cec8" roughness={0.6} /></mesh>
    <mesh position={[0, -0.04, 0]}><sphereGeometry args={[0.075, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#202226" roughness={0.2} metalness={0.4} /></mesh>
  </group>
);

/**
 * 壁の腕木に付けた箱型の防犯カメラ（1990年代の形：日よけの付いた横長の箱と、前の丸いレンズ）。前は +x の向き。
 * 文字・赤い灯は付けない（g の角度だけで使う。ほかの角度の天井のドーム型はそのまま）
 */
export const BoxCam: React.FC<{ position: V3; rotY?: number; tilt?: number }> = ({ position, rotY = 0, tilt = -0.32 }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9c7c0", roughness: 0.5, metalness: 0.2 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#26282c", roughness: 0.45, metalness: 0.4 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 壁の板と腕木（壁は -x の側） */}
      <mesh position={[-0.02, 0, 0]} material={dark}><boxGeometry args={[0.03, 0.16, 0.12]} /></mesh>
      <mesh position={[0.1, -0.02, 0]} rotation={[0, 0, -0.35]} material={dark}><cylinderGeometry args={[0.018, 0.018, 0.24, 10]} /></mesh>
      {/* 首（上下に傾ける所） */}
      <group position={[0.2, -0.06, 0]} rotation={[0, 0, tilt]}>
        <mesh position={[0.0, 0.03, 0]} material={dark}><boxGeometry args={[0.05, 0.05, 0.05]} /></mesh>
        {/* 箱（長さ 0.36、幅 0.13、高さ 0.12）と、少し前へ出た日よけ */}
        <mesh position={[0.16, 0.1, 0]} material={body} castShadow><boxGeometry args={[0.36, 0.12, 0.13]} /></mesh>
        <mesh position={[0.2, 0.17, 0]} material={body}><boxGeometry args={[0.44, 0.015, 0.16]} /></mesh>
        {/* 前の面（暗い枠）とレンズ */}
        <mesh position={[0.342, 0.1, 0]} material={dark}><boxGeometry args={[0.006, 0.1, 0.11]} /></mesh>
        <mesh position={[0.35, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.032, 0.032, 0.02, 20]} /><meshStandardMaterial color="#0c0e12" roughness={0.1} metalness={0.6} /></mesh>
        {/* 後ろのコード */}
        <mesh position={[-0.04, 0.08, 0]} rotation={[0, 0, Math.PI / 2]} material={dark}><cylinderGeometry args={[0.008, 0.008, 0.08, 6]} /></mesh>
      </group>
    </group>
  );
};

/** 金庫の部屋（x -4.5〜4.5、z -11〜1、高さ 3m）。棚は左右の壁と真ん中の列。full は棚の束の量（0 なら空） */
const VaultRoom: React.FC<{ full: number; night: boolean }> = ({ full, night }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a6a59e", roughness: 0.9 }), []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6f6d67", roughness: 0.55, metalness: 0.05 }), []);
  const fills = (seed: number) => [0.9, 0.7, 0.8, 0.6, 0.4].map((f, k) => (full > 0 ? Math.min(1, f * full * (0.8 + random(`vf${seed}${k}`) * 0.4)) : 0));
  const rackZ = [-2.4, -5.0, -7.6];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} material={floor} receiveShadow><planeGeometry args={[9, 12]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, -5]}><planeGeometry args={[9, 12]} /><meshStandardMaterial color="#8e8d88" roughness={0.95} /></mesh>
      <mesh position={[0, 1.5, -11]} material={wall}><planeGeometry args={[9, 3]} /></mesh>
      <mesh position={[-4.5, 1.5, -5]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[12, 3]} /></mesh>
      <mesh position={[4.5, 1.5, -5]} rotation={[0, -Math.PI / 2, 0]} material={wall}><planeGeometry args={[12, 3]} /></mesh>
      <mesh position={[0, 1.5, 1]} rotation={[0, Math.PI, 0]} material={wall}><planeGeometry args={[9, 3]} /></mesh>
      {/* 床の黄色い線（通路の印） */}
      {[-1.25, 1.25].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -5]}><planeGeometry args={[0.08, 11]} /><meshStandardMaterial color="#b39a46" roughness={0.8} /></mesh>)}
      {/* 棚：左右の壁ぎわ（横向き）と、真ん中の列 */}
      {rackZ.map((z, i) => <Rack key={`l${i}`} position={[-4.1, 0, z]} rotY={Math.PI / 2} fill={fills(i)} seed={i} />)}
      {rackZ.map((z, i) => <Rack key={`r${i}`} position={[4.1, 0, z]} rotY={-Math.PI / 2} fill={fills(10 + i)} seed={10 + i} />)}
      <Rack position={[0, 0, -10.6]} len={3.6} fill={fills(20)} seed={20} />
      {/* 蛍光灯（夜は半分だけ） */}
      <CeilingLights y={2.98} xs={[-2.2, 2.2]} zs={night ? [-2, -8] : [-2, -5, -8]} w={0.3} d={1.8} glow={1.4} />
      {(night ? [[-2.2, -2], [2.2, -8]] : [[-2.2, -2], [2.2, -2], [-2.2, -8], [2.2, -8], [0, -5]]).map(([x, z], k) => (
        <pointLight key={k} position={[x, 2.7, z]} intensity={night ? 9 : 8} distance={12} decay={1.6} color="#eef4e6" />
      ))}
      <DomeCam position={[3.8, 3.0, -0.5]} />
    </group>
  );
};

export const InsertVault013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cams: Record<string, [CamKey, CamKey]> = {
    // 朝の空の棚：入口の近くから奥へゆっくり（前へ約0.8m）
    a: [{ pos: [0.3, 1.65, 0.4], target: [0, 1.2, -10], fov: 50 }, { pos: [0.3, 1.65, -0.4], target: [0, 1.2, -10.5], fov: 50 }],
    // 夜、棚の束を台車に載せる後ろ姿（右の棚の前。カメラは止める）
    b: [{ pos: [0.4, 1.6, -0.6], target: [3.0, 1.0, -5.3], fov: 44 }, { pos: [0.4, 1.6, -0.65], target: [3.0, 1.0, -5.3], fov: 44 }],
    // 台車に積み上がった束に寄る（人物は画面の外）
    d: [{ pos: [1.25, 1.15, -3.0], target: [2.55, 0.5, -4.6], fov: 34 }, { pos: [1.3, 1.12, -3.08], target: [2.55, 0.5, -4.6], fov: 33.5 }],
    // 夜の空の棚と置き去りの台車を引いて
    e: [{ pos: [-0.4, 2.2, 0.6], target: [0.4, 0.8, -9], fov: 52 }, { pos: [-0.4, 2.2, 0.6], target: [0.4, 0.8, -9], fov: 52 }],
    // 夜、台車を押して奥へ歩く後ろ姿を、ふつうの目の高さから遠目に
    f: [{ pos: [-0.2, 1.6, 0.5], target: [0.2, 1.0, -9], fov: 44 }, { pos: [-0.2, 1.6, 0.5], target: [0.2, 1.0, -9], fov: 44 }],
    // 夜、右の壁の天井近くの防犯カメラを、棚の間の床に近い所から見上げる（奥に右の壁の棚と札束。止める。カメラの側から見た画にしない）
    g: [{ pos: [1.5, 1.6, -3.4], target: [4.0, 2.4, -6.4], fov: 38 }, { pos: [1.5, 1.6, -3.4], target: [4.0, 2.4, -6.4], fov: 38 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant !== "a";
  const full = variant === "a" || variant === "e" ? 0 : 0.85;
  // f：台車を押して奥へ（毎秒0.44m、4.4m 先で止まる）。押す人は台車のうしろ 0.95m。歩く動きは同じ速さに落とす（Walk_Loop は毎秒約1.15m）
  const pushZ = -4.2 - Math.min(4.4, t * 0.44);
  return (
    <Stage fog={0.01} exposure={night ? 1.05 : 1.15} bg="#22231f" hemi={["#c8ccc4", "#2a2824", night ? 0.45 : 0.75]} bloom={0.2}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      <VaultRoom full={full} night={night} />
      {/* a：床に残った束が少し */}
      {variant === "a" ? <><CashPile position={[1.6, 0, -6.2]} cols={2} rows={1} layers={1} seed={41} rotY={0.4} /><CashPile position={[-2.6, 0, -4.1]} cols={1} rows={1} layers={1} seed={42} rotY={-0.3} /></> : null}
      {/* b・d：右の棚の前の台車（束を4段積んだ所）。b は棚に向かう後ろ姿 */}
      {variant === "d" ? <Cart position={[2.55, 0, -4.4]} rotY={Math.PI / 2} load={4} /> : null}
      {variant === "b" ? <Cart position={[2.4, 0, -6.1]} rotY={Math.PI / 2} load={4} /> : null}
      {/* 棚へ伸ばす手が明るい札束の前で折り返す所が、チラつきの検査で2コマ（24画素）出たので、動きを0.65倍に（2026-11-30 checks） */}
      {variant === "b" ? <Figure clip="Interact" position={[3.15, 0, -4.3]} rotationY={Math.PI / 2 + 0.3} build={GHANTT_97} glasses={false} rate={0.65} /> : null}
      {/* e：置き去りの空の台車 */}
      {variant === "e" ? <Cart position={[0.5, 0, -4.2]} rotY={0.5} load={0} /> : null}
      {/* g：右の壁（x=4.5）の天井近く、棚と棚の間に箱型の防犯カメラ。部屋の奥の方を向き、少し下を見る。近くを弱い灯りで照らす（形が分かるように） */}
      {variant === "g" ? (
        <>
          <group scale={1.3}><BoxCam position={[4.47 / 1.3, 2.78 / 1.3, -6.3 / 1.3]} rotY={Math.PI + 0.4} /></group>
          <pointLight position={[3.0, 2.6, -5.0]} intensity={2.2} distance={4} decay={1.6} color="#eef4e6" />
        </>
      ) : null}
      {/* f：台車を押して奥へ */}
      {variant === "f" ? (
        <>
          <Cart position={[0.1, 0, pushZ]} rotY={Math.PI / 2} load={3} />
          <Figure clip="Walk_Loop" rate={0.38} path={() => [0.1, 0, pushZ + 0.95]} rotationY={Math.PI} build={GHANTT_97} glasses={false} fixed={PUSH_ARMS} />
        </>
      ) : null}
    </Stage>
  );
};
