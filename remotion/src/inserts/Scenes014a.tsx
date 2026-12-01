/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（1）：基地の外と荷積み場。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 * 基地（無地。看板・ロゴ・会社の塗り分けなし）：通りは x の向き（z 24〜36）。通りの北側（z=20）に高さ 3.6m のコンクリートの塀、
 * 塀の真ん中より東に鉄の引き戸の門（x 4〜14）、西に小さな鉄の扉（x=-20）。塀の中に平らな屋根のコンクリートの建物（x -35〜30、z -25〜6、高さ 8m）、
 * 建物の正面（+z）の東に荷積み場（巻き上げ扉3つ、床の高さ 1.2m）と、その前の白っぽいコンクリートの床。塀の西の外に従業員の駐車場。
 * 通りの向かい（南）は倉庫が並び、木の電柱に街灯（ナトリウム灯）と電線。遠くにヤシと中心街の高いビルの影（+x の向こう）。
 *
 *   dunbar_depot  a 真夜中の通りの先の基地（冒頭の1コマ目。カメラはゆっくり横へ）  b 強盗の朝の門の前の無地のセダン2台と捜査官2人
 *                 e 真夜中の横の塀と小さな鉄の扉を通りの向かいから（人なし）  f 夜明けの基地を高い所から  g 夜明け前に灯が1つずつ消える（結び）
 *   depot_lot     a 夕方の駐車場で車へ歩くペースの後ろ姿  b 夕方の塀の外の歩道を歩き去るペースを通りの向かいから（冒頭。F-022 の代わり）
 *   depot_dock    a 強盗の朝の荷積み場の床に落ちたかけら（冒頭。ゆっくり寄る）  b 夜に後ろを付けた無地の白い箱型トラックを遠くから（人なし）
 *                 c 朝の荷積み場で床を見下ろす捜査官2人  d かけらのそばにかがむ捜査官と透明の袋（低い位置から）  e 夕方の空のコンクリート（結び）
 *   la_industrial（基地とは別の通り。1990年代の工場街）
 *                 a 昼の通り（倉庫・電柱と電線・金網・止めた小型トラック。遠くに中心街とヤシ）  b 夜の金網の駐車場、セダンのそばに立つ男たち3人の遠いシルエット
 *                 e 1998年の昼のふだんの通り（遠くを歩く作業員）  f 夜の空き地のドラム缶（ふちに灰。炎は描かない）  g 昼の工場街を高い所から（締め）
 *
 * テールランプのかけら：角の割れた、透ける赤とだいだいのプラスチック（表に細かい筋）。光らせない。血だまりに見えないよう、形が分かる大きさと昼の光で見せる。
 * 赤い光は使わない（地面に赤を落とさない）。押し入る・縛る・銃の場面は作らない。車名・ナンバー・文字は入れない。
 * チラつき対策：カメラは止めるか、ゆっくり（a の横移動は約1.2m）。走る車は置かない。電線は太め。街灯の真下に小物を置かない。
 * 歩く人物は rate 0.85 で、カメラから約8m 以上離す（F-074）。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, AGENT_97B, WORKERS_97 } from "./People013";
import { GUESTS_97, PACE_97 } from "./People014";
import { ChainFence, Pickup97 } from "./Scenes013a";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010, Stops } from "./Scenes010b";
import { Sedan06 } from "./Scenes011b";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);
export const SODIUM014 = "#ffa24a";

/* ---------- 光の具合 ---------- */

export type Look014 = { sky: Stops; bg: string; hemi: [string, string, number]; sun: [string, number, V3]; exp: number; fog: number; lamp: number; ground: string };
export const LOOK014: Record<"night" | "morning" | "dusk" | "dawn" | "predawn" | "day", Look014> = {
  // 真夜中：空の低い所は街の灯りで少しだいだい（ロサンゼルスの夜）
  night: { sky: [[0, "#4a3430"], [0.07, "#2e2836"], [0.35, "#161b2e"], [1, "#080b16"]], bg: "#1c1a22", hemi: ["#5a6890", "#1c140e", 0.75], sun: ["#8a96b8", 0.12, [0, 60, 0]], exp: 1.55, fog: 0.0045, lamp: 1, ground: "#4a4a4c" },
  // 強盗の朝：乾いた明るい光、低い日差し（東から）
  morning: { sky: [[0, "#efe0c8"], [0.2, "#c9d2da"], [1, "#7c9cc0"]], bg: "#dcd8cf", hemi: ["#f2f0ea", "#6a5c44", 1.2], sun: ["#ffe6c4", 2.3, [160, 45, 60]], exp: 1.0, fog: 0.0028, lamp: 0, ground: "#6a6a6a" },
  // 夕方：西の低い日差し、長い影
  dusk: { sky: [[0, "#f2c08e"], [0.12, "#d6a898"], [0.45, "#7f8aac"], [1, "#2f3c66"]], bg: "#d8b298", hemi: ["#d8c4b8", "#4a3a2c", 1.25], sun: ["#ffb878", 1.9, [-200, 24, 90]], exp: 1.15, fog: 0.003, lamp: 0, ground: "#5c5a58" },
  // 夜明け：東の空が明るく、灯りは消えかけ
  dawn: { sky: [[0, "#f0c09a"], [0.1, "#b8a8b4"], [0.45, "#6276a0"], [1, "#24305a"]], bg: "#a89ca4", hemi: ["#a8b0cc", "#2a221c", 1.0], sun: ["#ffc9a0", 0.9, [220, 18, 40]], exp: 1.15, fog: 0.0026, lamp: 0.35, ground: "#545456" },
  // 夜明け前：空がうっすら青く、灯りはまだ点いている
  predawn: { sky: [[0, "#b08a8a"], [0.1, "#6a6a8a"], [0.45, "#2c3758"], [1, "#101830"]], bg: "#4c4c62", hemi: ["#8a98c0", "#1c1612", 1.15], sun: ["#d8b0a0", 0.3, [220, 10, 40]], exp: 1.4, fog: 0.0026, lamp: 1, ground: "#454548" },
  // 昼
  day: { sky: [[0, "#e4e0d2"], [0.16, "#b2c8dc"], [1, "#5e88b8"]], bg: "#d8d8d2", hemi: ["#f2f2ee", "#6e5e42", 1.15], sun: ["#fff2dc", 2.4, [-80, 120, 60]], exp: 1.0, fog: 0.0025, lamp: 0, ground: "#686868" },
};

/* ---------- 質感 ---------- */

/** コンクリートの塀・壁（立ち上げのパネル）。1枚＝幅 pw の1パネル。左の端に目地、むらは小さく */
const panelTex = (key: string, tone: string) =>
  canvasTex(`panel014${key}`, 256, 256, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 256, 256);
    // 細かいむら（大きな丸いしみは模様に見えたので、小さな点を多く。2026-12-01 の静止画で直した）
    for (let i = 0; i < 2600; i++) { const v = random(`pn${key}${i}`); c.fillStyle = v < 0.5 ? "rgba(60,52,44,0.06)" : "rgba(255,250,240,0.05)"; c.fillRect(random(`px${key}${i}`) * 256, random(`py${key}${i}`) * 256, 3, 3); }
    // 下のほうの雨じみ（縦に薄く）
    for (let i = 0; i < 10; i++) { c.fillStyle = "rgba(70,60,50,0.035)"; c.fillRect(random(`rs${key}${i}`) * 256, 170 + random(`rt${key}${i}`) * 50, 10, 86); }
    c.fillStyle = "rgba(40,36,32,0.45)"; c.fillRect(0, 0, 4, 256);
  });

/** アスファルト（細かいむらだけ） */
export const asphalt014 = () =>
  canvasTex("asphalt014", 256, 256, (c) => {
    c.fillStyle = "#808080"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 4000; i++) { const v = 100 + Math.floor(random(`as4${i}`) * 60); c.fillStyle = `rgba(${v},${v},${v},0.25)`; c.fillRect(random(`ax4${i}`) * 256, random(`ay4${i}`) * 256, 2, 2); }
    for (let i = 0; i < 12; i++) { c.fillStyle = `rgba(30,30,30,${0.06 + random(`ap4${i}`) * 0.08})`; c.beginPath(); c.ellipse(random(`apx4${i}`) * 256, random(`apy4${i}`) * 256, 20 + random(`apr4${i}`) * 30, 10 + random(`apq4${i}`) * 20, 0, 0, Math.PI * 2); c.fill(); }
  });

/** 白っぽいコンクリートの床（荷積み場の前）。継ぎ目は 4m ごと、タイヤの跡を薄く */
const slab014 = () =>
  canvasTex("slab014", 256, 256, (c) => {
    c.fillStyle = "#b4b0a6"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { const v = 150 + Math.floor(random(`sl${i}`) * 50); c.fillStyle = `rgba(${v},${v - 4},${v - 10},0.18)`; c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 2, 2); }
    c.fillStyle = "rgba(50,46,40,0.22)"; c.fillRect(0, 0, 256, 2); c.fillRect(0, 0, 2, 256);
  });

/** 巻き上げ式の扉（横の段。段は太め：細かい横の並びは画素と干渉する） */
const roll014 = () =>
  canvasTex("roll014", 128, 256, (c) => {
    c.fillStyle = "#7a7e82"; c.fillRect(0, 0, 128, 256);
    for (let y = 0; y < 256; y += 21) { c.fillStyle = "rgba(0,0,0,0.22)"; c.fillRect(0, y, 128, 3); c.fillStyle = "rgba(255,255,255,0.07)"; c.fillRect(0, y + 3, 128, 3); }
    c.fillStyle = "rgba(40,40,40,0.5)"; c.fillRect(54, 236, 20, 8);
  });

/** テールランプのレンズの表（細かい筋とプリズムの四角）。色は材質の color で付けるので、ここは明暗だけ */
export const lensTex = () =>
  canvasTex("lens014", 128, 128, (c) => {
    c.fillStyle = "#d8d8d8"; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 6) { c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(0, y, 128, 2); c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, y + 3, 128, 1); }
    for (let x = 0; x < 128; x += 16) { c.fillStyle = "rgba(0,0,0,0.18)"; c.fillRect(x, 0, 1, 128); }
  });

/* ---------- 部品 ---------- */

/** コンクリートの塀（x0〜x1、z、高さ h。上に笠木）。rotY で向きを変える（+z が表） */
const Wall014: React.FC<{ x0: number; x1: number; z: number; h?: number; rotY?: number; gap?: [number, number] }> = ({ x0, x1, z, h = 3.6, rotY = 0, gap }) => {
  const parts: [number, number][] = gap ? [[x0, gap[0]], [gap[1], x1]] : [[x0, x1]];
  return (
    <group rotation={[0, rotY, 0]}>
      {parts.map(([a, b], i) => {
        const w = b - a;
        const t = panelTex("wall", "#b8b0a2").clone();
        t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 6, 1); t.needsUpdate = true;
        return (
          <group key={i}>
            <mesh position={[(a + b) / 2, h / 2, z]} castShadow receiveShadow>
              <boxGeometry args={[w, h, 0.3]} />
              <meshStandardMaterial map={t} roughness={0.92} />
            </mesh>
            <mesh position={[(a + b) / 2, h + 0.06, z]} castShadow><boxGeometry args={[w + 0.06, 0.12, 0.42]} /><meshStandardMaterial color="#9c968a" roughness={0.9} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 鉄の引き戸の門（x0〜x1、z、高さ 3.4m）。無地の濃い灰色の板と横の桟（太め）、上のレール */
const Gate014: React.FC<{ x0: number; x1: number; z: number }> = ({ x0, x1, z }) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5e6268", roughness: 0.55, metalness: 0.4 }), []);
  const rail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3c40", roughness: 0.5, metalness: 0.55 }), []);
  return (
    <group>
      <mesh position={[cx, 1.75, z]} material={steel} castShadow receiveShadow><boxGeometry args={[w, 3.3, 0.08]} /></mesh>
      {[0.5, 1.75, 3.0].map((y) => <mesh key={y} position={[cx, y, z + 0.07]} material={rail}><boxGeometry args={[w, 0.14, 0.06]} /></mesh>)}
      {/* 門の両わきの太い柱 */}
      {[x0 - 0.25, x1 + 0.25].map((x) => <mesh key={x} position={[x, 2.0, z]} castShadow><boxGeometry args={[0.5, 4.0, 0.5]} /><meshStandardMaterial color="#a8a194" roughness={0.9} /></mesh>)}
    </group>
  );
};

/** 塀の小さな鉄の扉（幅 1m、高さ 2.1m）と、上の壁の灯り（ナトリウム灯の箱。on で点く） */
const SideDoor014: React.FC<{ x: number; z: number; on: number }> = ({ x, z, on }) => (
  <group>
    <mesh position={[x, 1.07, z + 0.17]}><boxGeometry args={[1.05, 2.14, 0.05]} /><meshStandardMaterial color="#5a5048" roughness={0.6} metalness={0.4} /></mesh>
    <mesh position={[x, 2.18, z + 0.18]}><boxGeometry args={[1.25, 0.08, 0.06]} /><meshStandardMaterial color="#3a3632" roughness={0.7} /></mesh>
    <mesh position={[x + 0.36, 1.0, z + 0.22]}><boxGeometry args={[0.04, 0.16, 0.04]} /><meshStandardMaterial color="#2a2826" metalness={0.5} roughness={0.4} /></mesh>
    <mesh position={[x, 3.0, z + 0.26]}><boxGeometry args={[0.4, 0.26, 0.22]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={2.4 * on} /></mesh>
    {on > 0.02 ? <pointLight position={[x, 2.7, z + 1.4]} intensity={45 * on} distance={11} decay={1.6} color={SODIUM014} /> : null}
  </group>
);

/** 敷地の中の灯り（柱の上の横長の灯具、ナトリウム灯）。on は 0〜1。light=false で光を出さない（遠くの灯り） */
export const YardLamp014: React.FC<{ x: number; z: number; on: number; armDir?: number; light?: boolean; h?: number }> = ({ x, z, on, armDir = 1, light = true, h = 9 }) => {
  const headX = x + armDir * 1.2;
  const spot = useMemo(() => {
    const l = new THREE.SpotLight(SODIUM014, 0, 0, 0.9, 0.6, 2);
    l.position.set(headX, h - 0.2, z);
    l.target.position.set(headX, 0, z);
    return l;
  }, [headX, z, h]);
  spot.intensity = 1500 * on;
  return (
    <group>
      <mesh position={[x, h / 2, z]} castShadow><cylinderGeometry args={[0.11, 0.14, h, 10]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[x + armDir * 0.6, h, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 1.2, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[headX, h - 0.08, z]}><boxGeometry args={[0.72, 0.18, 0.4]} /><meshStandardMaterial color="#3a3a3a" emissive={SODIUM014} emissiveIntensity={3.0 * on} /></mesh>
      {light && on > 0.01 ? <primitive object={spot} /> : null}
      {light && on > 0.01 ? <primitive object={spot.target} /> : null}
    </group>
  );
};

/** 木の電柱と、通りの側へ腕を出した街灯（コブラの頭の形、ナトリウム灯）。armDir は腕の向き（z） */
export const UtilityPole014: React.FC<{ x: number; z: number; on: number; armDir?: number; light?: boolean }> = ({ x, z, on, armDir = -1, light = true }) => {
  const headZ = z + armDir * 2.2;
  const spot = useMemo(() => {
    const l = new THREE.SpotLight(SODIUM014, 0, 0, 0.95, 0.6, 2);
    l.position.set(x, 7.6, headZ);
    l.target.position.set(x, 0, headZ - armDir * 1.5);
    return l;
  }, [x, headZ, armDir]);
  spot.intensity = 1200 * on;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a4836", roughness: 0.95 }), []);
  return (
    <group>
      <mesh position={[x, 5.8, z]} material={wood} castShadow><cylinderGeometry args={[0.13, 0.17, 11.6, 9]} /></mesh>
      {/* 上の横木（電線を掛ける） */}
      <mesh position={[x, 10.9, z]} material={wood}><boxGeometry args={[0.16, 0.14, 2.4]} /></mesh>
      {/* 街灯の腕と灯具 */}
      <mesh position={[x, 7.9, z + armDir * 1.1]} rotation={[Math.PI / 2 + armDir * 0.12, 0, 0]}><cylinderGeometry args={[0.05, 0.05, 2.2, 8]} /><meshStandardMaterial color="#6a6c70" metalness={0.4} roughness={0.5} /></mesh>
      <mesh position={[x, 7.75, headZ]}><boxGeometry args={[0.36, 0.2, 0.8]} /><meshStandardMaterial color="#7a7c80" metalness={0.3} roughness={0.5} emissive={SODIUM014} emissiveIntensity={0.25 * on} /></mesh>
      <mesh position={[x, 7.63, headZ]}><boxGeometry args={[0.28, 0.04, 0.6]} /><meshStandardMaterial color="#3a3a3a" emissive={SODIUM014} emissiveIntensity={3.0 * on} /></mesh>
      {light && on > 0.01 ? <primitive object={spot} /> : null}
      {light && on > 0.01 ? <primitive object={spot.target} /> : null}
    </group>
  );
};

/** 電柱の間の電線（x の並びの柱の頂を結ぶ。細い線は遠くで1画素より細くなるので、太め：チラつき） */
export const Wires014: React.FC<{ xs: number[]; z: number }> = ({ xs, z }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1a1c", roughness: 0.8 }), []);
  return (
    <group>
      {xs.slice(0, -1).flatMap((x, i) => {
        const x1 = xs[i + 1], len = x1 - x;
        return [-0.9, 0.0, 0.9].map((o) => (
          <mesh key={`${i}${o}`} position={[(x + x1) / 2, 10.92 - 0.25, z + o]} rotation={[0, 0, Math.PI / 2]} material={mat}><cylinderGeometry args={[0.035, 0.035, len, 5]} /></mesh>
        ));
      })}
    </group>
  );
};

/** 平らな屋根の倉庫（正面は +z。x0〜x1、z は正面、奥行き d、高さ h）。docks は巻き上げ扉の x、glow は壁の灯り */
const Block014: React.FC<{ x0: number; x1: number; z: number; d: number; h: number; tone: string; docks?: number[]; glow?: number; rotY?: number; key0: string }> = ({
  x0, x1, z, d, h, tone, docks = [], glow = 0, rotY = 0, key0,
}) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const mat = useMemo(() => {
    const t = panelTex(key0, tone).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 8, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  }, [w, tone, key0]);
  const side = useMemo(() => {
    const t = panelTex(key0, tone).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(d / 8, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  }, [d, tone, key0]);
  return (
    <group rotation={[0, rotY, 0]}>
      <mesh position={[cx, h / 2, z - d / 2]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color="#7c766c" roughness={0.9} /></mesh>
      <mesh position={[cx, h / 2, z + 0.02]} material={mat}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[x0 - 0.02, h / 2, z - d / 2]} rotation={[0, -Math.PI / 2, 0]} material={side}><planeGeometry args={[d, h]} /></mesh>
      <mesh position={[x1 + 0.02, h / 2, z - d / 2]} rotation={[0, Math.PI / 2, 0]} material={side}><planeGeometry args={[d, h]} /></mesh>
      {/* 屋根のへり（パラペット） */}
      <mesh position={[cx, h + 0.4, z - 0.12]}><boxGeometry args={[w, 0.8, 0.24]} /><meshStandardMaterial color="#8e887c" roughness={0.9} /></mesh>
      <mesh position={[cx, h + 0.02, z - d / 2]}><boxGeometry args={[w - 0.2, 0.04, d - 0.2]} /><meshStandardMaterial color="#6e6a64" roughness={0.95} /></mesh>
      {docks.map((x) => (
        <group key={x}>
          <mesh position={[x, 2.0, z + 0.05]}><planeGeometry args={[3.6, 4.0]} /><meshStandardMaterial color="#7c8084" roughness={0.6} metalness={0.3} /></mesh>
          {glow > 0 ? <mesh position={[x, 4.7, z + 0.2]}><boxGeometry args={[0.32, 0.22, 0.24]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={2.2 * glow} /></mesh> : null}
        </group>
      ))}
    </group>
  );
};

/** ワシントンヤシ（細く高い幹と、上の葉のかたまり）。遠くのシルエットに使う */
export const Palm014: React.FC<{ position: V3; h: number; seed: number; color?: string }> = ({ position, h, seed, color = "#2e3a26" }) => {
  const lean = (random(`pl${seed}`) - 0.5) * 0.06;
  return (
    <group position={position} rotation={[0, 0, lean]}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.22, 0.32, h, 7]} /><meshStandardMaterial color="#4a3e32" roughness={1} /></mesh>
      {/* 枯れ葉のスカート（幹の頂の下） */}
      <mesh position={[0, h - 0.9, 0]}><cylinderGeometry args={[0.55, 0.42, 1.6, 8]} /><meshStandardMaterial color="#5a4c3a" roughness={1} /></mesh>
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2 + random(`pa${seed}${k}`) * 0.3;
        const droop = 0.55 + random(`pd${seed}${k}`) * 0.5;
        return (
          <group key={k} position={[0, h, 0]} rotation={[0, a, 0]}>
            <mesh position={[0, -0.2, 1.3]} rotation={[Math.PI / 2 + droop, 0, 0]} scale={[1, 1, 0.25]}>
              <coneGeometry args={[0.55, 2.8, 6]} />
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 中心街の高いビルの影（遠く。+x の向こう）。窓の灯りは点にせず、うっすらした帯（遠くの細かい点はチラつく） */
const Skyline014: React.FC<{ glow: number; x?: number }> = ({ glow, x = 520 }) => {
  // 中心街は約2.5km 先。ここでは 520m 先に、高さを縮めて置く（大きく見えすぎないように）
  const towers: [number, number, number, number][] = [[-50, 14, 18, 52], [-24, 16, 16, 66], [-2, 13, 14, 46], [22, 18, 16, 74], [46, 12, 13, 40], [70, 15, 15, 58], [-78, 11, 12, 34]];
  const winTex = useMemo(() => canvasTex(`skywin014`, 64, 256, (c) => {
    c.fillStyle = "#000"; c.fillRect(0, 0, 64, 256);
    for (let y = 8; y < 256; y += 12) { c.fillStyle = `rgba(255,200,140,${0.35 + random(`sw${y}`) * 0.35})`; c.fillRect(6, y, 52, 4); }
  }), []);
  return (
    <group position={[x, 0, -40]}>
      {towers.map(([z, w, d, h], i) => (
        <mesh key={i} position={[random(`tx${i}`) * 30, h / 2, z]}>
          <boxGeometry args={[d, h, w]} />
          <meshStandardMaterial color="#2a2c34" roughness={0.9} emissiveMap={winTex} emissive="#ffffff" emissiveIntensity={0.18 * glow} />
        </mesh>
      ))}
    </group>
  );
};

/** 割れていないテールランプ（灰色の枠に、上は赤・下はだいだいのレンズ。表に細かい筋。光らせない）。後ろは -z。position は荷台の後ろの面 */
export const TailLamp014: React.FC<{ position: V3 }> = ({ position }) => {
  const housing = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3c3c3e", roughness: 0.5, metalness: 0.1 }), []);
  const mk = (color: string) => {
    const t = lensTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 2); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.18, metalness: 0.08 });
  };
  const red = useMemo(() => mk("#a8261e"), []);
  const amber = useMemo(() => mk("#cf7a26"), []);
  return (
    <group position={position}>
      <mesh position={[0, 0, -0.025]} material={housing} castShadow><boxGeometry args={[0.2, 0.36, 0.05]} /></mesh>
      <mesh position={[0, 0.055, -0.053]} rotation={[0, Math.PI, 0]} material={red}><planeGeometry args={[0.16, 0.2]} /></mesh>
      <mesh position={[0, -0.11, -0.053]} rotation={[0, Math.PI, 0]} material={amber}><planeGeometry args={[0.16, 0.1]} /></mesh>
    </group>
  );
};

/** 1990年代の白い箱型の貸しトラック（長さ約4.3m の荷台。ロゴ・文字なし）。前は +z。後ろの端が z=0 */
/** tailDetail：寄って映す角度用に、テールランプを枠つきの赤とだいだいのレンズ（表の筋）にする（光らせない。truck_lot_97 b） */
export const BoxTruck014: React.FC<{ position: V3; rotationY?: number; doorOpen?: boolean; tailDetail?: boolean }> = ({ position, rotationY = 0, doorOpen = false, tailDetail = false }) => {
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dedcd4", roughness: 0.55, metalness: 0.1 }), []);
  const cabPaint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e2e0d8", roughness: 0.45, metalness: 0.2 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#36404a", roughness: 0.15, metalness: 0.55, emissive: "#0c1016", emissiveIntensity: 1 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c2d30", roughness: 0.7 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0d0d0d", roughness: 0.9 }), []);
  // テールランプ（点いていない赤いプラスチック。光らせない）
  const tail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a1e1a", roughness: 0.35 }), []);
  const BOX_L = 4.3, BOX_W = 2.3, BOX_H = 2.3, FLOOR = 1.0;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 荷台 */}
      <mesh position={[0, FLOOR + BOX_H / 2, BOX_L / 2]} material={white} castShadow receiveShadow><boxGeometry args={[BOX_W, BOX_H, BOX_L]} /></mesh>
      {/* 後ろの扉（巻き上げの段）か、開いた口（暗い） */}
      {doorOpen ? (
        <mesh position={[0, FLOOR + BOX_H / 2 - 0.05, -0.012]}><planeGeometry args={[BOX_W - 0.24, BOX_H - 0.2]} /><meshStandardMaterial color="#0a0a0c" roughness={1} side={THREE.DoubleSide} /></mesh>
      ) : (
        <mesh position={[0, FLOOR + BOX_H / 2 - 0.05, -0.012]} rotation={[0, Math.PI, 0]}><planeGeometry args={[BOX_W - 0.24, BOX_H - 0.2]} /><meshStandardMaterial color="#cfcdc6" roughness={0.6} /></mesh>
      )}
      {/* 後ろのバンパーと、角のテールランプ（点けない） */}
      <mesh position={[0, FLOOR - 0.25, 0.05]} material={trim}><boxGeometry args={[BOX_W, 0.16, 0.14]} /></mesh>
      {tailDetail ? [-1, 1].map((s) => <TailLamp014 key={s} position={[s * (BOX_W / 2 - 0.13), FLOOR + 0.36, -0.01]} />)
        : [-1, 1].map((s) => <mesh key={s} position={[s * (BOX_W / 2 - 0.1), FLOOR + 0.35, -0.015]} material={tail}><boxGeometry args={[0.14, 0.24, 0.03]} /></mesh>)}
      {/* 荷台の下の台枠 */}
      <mesh position={[0, FLOOR - 0.15, BOX_L / 2 + 0.6]} material={trim}><boxGeometry args={[1.0, 0.2, BOX_L + 1.4]} /></mesh>
      {/* 運転席（前は +z） */}
      <group position={[0, 0, BOX_L + 0.08]}>
        <mesh position={[0, 1.45, 0.75]} material={cabPaint} castShadow><boxGeometry args={[2.1, 1.3, 1.5]} /></mesh>
        <mesh position={[0, 0.85, 1.75]} material={cabPaint} castShadow><boxGeometry args={[2.0, 0.7, 0.9]} /></mesh>
        <mesh position={[0, 1.75, 1.505]} rotation={[-0.35, 0, 0]} material={glass}><planeGeometry args={[1.8, 0.62]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 1.055, 1.72, 0.85]} rotation={[0, s * Math.PI / 2, 0]} material={glass}><planeGeometry args={[0.9, 0.5]} /></mesh>)}
        <mesh position={[0, 0.55, 2.22]} material={trim}><boxGeometry args={[2.1, 0.2, 0.12]} /></mesh>
      </group>
      {/* タイヤ（後ろは2つずつ） */}
      {[[1.0, BOX_L * 0.25], [-1.0, BOX_L * 0.25], [1.0, BOX_L + 1.6], [-1.0, BOX_L + 1.6]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.4, z]} rotation={[0, 0, Math.PI / 2]} material={tire}><cylinderGeometry args={[0.4, 0.4, 0.28, 18]} /></mesh>
      ))}
    </group>
  );
};

/** テールランプのレンズのかけら（赤とだいだいの透けるプラスチック）。床に寝かせて置く。光らせない。
 *  血だまりに見えないよう、厚み（面取り）・表の筋・つやで「硬いプラスチックの破片」と分かるようにする。いちばん大きなかけらには、灰色の枠（ランプの縁）の一部が付いたまま */
export const LensShards014: React.FC<{ position: V3; rotY?: number; scale?: number; seed?: number }> = ({ position, rotY = 0, scale = 1, seed = 1 }) => {
  const shards = useMemo(() => {
    const out: { geo: THREE.ExtrudeGeometry; pos: V3; rot: V3; amber: boolean; r: number }[] = [];
    // [x, z, 大きさ(m), だいだいか, 傾き（隣のかけらに乗る）]
    const spec: [number, number, number, boolean, number][] = [[0, 0, 0.085, false, 0], [0.13, 0.05, 0.055, false, 0.28], [-0.11, 0.09, 0.05, true, 0], [0.05, -0.12, 0.042, true, 0], [-0.08, -0.07, 0.03, false, 0.18], [0.18, -0.07, 0.028, true, 0], [-0.17, -0.01, 0.018, false, 0], [0.09, 0.14, 0.016, false, 0]];
    spec.forEach(([x, z, r, amber, tilt], i) => {
      const n = 5 + Math.floor(random(`ln${seed}${i}`) * 3);
      const sh = new THREE.Shape();
      for (let k = 0; k < n; k++) {
        const a = (k / n) * Math.PI * 2 + random(`la${seed}${i}${k}`) * 0.6;
        const rr = r * (0.55 + random(`lr${seed}${i}${k}`) * 0.6);
        const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
        if (k === 0) sh.moveTo(px, py); else sh.lineTo(px, py);
      }
      sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 1 });
      // 表の筋（テクスチャ）がかけらの大きさに合うように UV を広げる
      const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 9, uv.getY(k) * 9);
      out.push({ geo: g, pos: [x, 0.004 + tilt * r * 0.6, z], rot: [-Math.PI / 2 + tilt, 0, random(`lo${seed}${i}`) * Math.PI], amber, r });
    });
    return out;
  }, [seed]);
  const mk = (color: string) => {
    const t = lensTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color, map: t, roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.8 });
  };
  const red = useMemo(() => mk("#a8261e"), []);
  const amber = useMemo(() => mk("#cf7a26"), []);
  const housing = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3c3c3e", roughness: 0.5, metalness: 0.1 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {shards.map((s, i) => (
        <mesh key={i} geometry={s.geo} material={s.amber ? amber : red} position={s.pos} rotation={s.rot} castShadow />
      ))}
      {/* いちばん大きなかけらの縁に残った、灰色のランプの枠（L 字の細いかけら） */}
      <group position={[0.0, 0.004, 0.0]} rotation={[0, 0.35, 0]}>
        <mesh position={[-0.01, 0.007, 0.052]} material={housing} castShadow><boxGeometry args={[0.1, 0.012, 0.01]} /></mesh>
        <mesh position={[0.042, 0.007, 0.03]} material={housing} castShadow><boxGeometry args={[0.01, 0.012, 0.05]} /></mesh>
      </group>
    </group>
  );
};

/** 透明の証拠の袋（小さなポリ袋。床に寝かせる）。中にかけらが1つ。文字は書かない */
export const EvidenceBag014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[0.16, 0.22]} />
      <meshStandardMaterial color="#e8eef2" roughness={0.15} metalness={0.05} transparent opacity={0.35} depthWrite={false} />
    </mesh>
    {/* 口のジッパー（白い帯） */}
    <mesh position={[0, 0.008, -0.1]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.16, 0.012]} /><meshStandardMaterial color="#f2f2ee" roughness={0.6} /></mesh>
    <LensShards014 position={[0.01, 0.0, 0.03]} scale={0.6} seed={7} />
  </group>
);

/* ---------- 基地の一式 ---------- */

/** 灯りの位置：0〜2 敷地の中、3〜6 通りの向かいの電柱、7 小さな扉の上、8〜10 遠くの倉庫の壁の灯り */
const YARD: [number, number][] = [[-14, 13], [6, 13], [22, 14]];
const POLES = [-90, -60, -30, 0, 30, 60, 90];

const Depot014: React.FC<{ look: Look014; lamps: (k: number) => number; lot?: boolean; dockOpen?: boolean; skyline?: boolean }> = ({ look, lamps, lot = true, dockOpen = false, skyline = true }) => {
  const ground = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(80, 80); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: look.ground, roughness: 0.92 });
  }, [look.ground]);
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 3); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#6a6a6e", roughness: 0.9 });
  }, []);
  const slab = useMemo(() => {
    const t = slab014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(24 / 4, 12 / 4); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a29e96", roughness: 0.92 }), []);
  const rollMat = useMemo(() => new THREE.MeshStandardMaterial({ map: roll014(), roughness: 0.6, metalness: 0.3 }), []);
  const glow = look.lamp;
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={ground}><planeGeometry args={[1400, 1400]} /></mesh>
      {/* 通り（z 24〜36）と、両側の歩道（縁石の高さ 0.12m） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 30]} receiveShadow material={road}><planeGeometry args={[700, 12]} /></mesh>
      {[-0.12, 0.12].map((o) => <mesh key={o} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 30 + o]}><planeGeometry args={[700, 0.12]} /><meshStandardMaterial color="#a8883a" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.06, 22.1]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 3.8]} /></mesh>
      <mesh position={[0, 0.06, 37.9]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 3.8]} /></mesh>
      {/* 荷積み場の前の白っぽいコンクリートの床（x 2〜26、z 6〜18） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, 0.02, 12]} receiveShadow material={slab}><planeGeometry args={[24, 12]} /></mesh>

      {/* 塀（通りの側に門と小さな扉、両わきと奥） */}
      <Wall014 x0={-45} x1={45} z={20} gap={[4, 14]} />
      <Gate014 x0={4} x1={14} z={20.05} />
      <SideDoor014 x={-20} z={20} on={lamps(7)} />
      {/* 門の両わきの柱の上の灯り（夜に門が見えるように） */}
      {[3.75, 14.25].map((x) => <mesh key={x} position={[x, 4.15, 20.3]}><boxGeometry args={[0.34, 0.24, 0.24]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={2.4 * glow} /></mesh>)}
      {glow > 0.02 ? <pointLight position={[9, 4.2, 22.5]} intensity={90 * glow} distance={16} decay={1.6} color={SODIUM014} /> : null}
      <group position={[-45, 0, -5]} rotation={[0, Math.PI / 2, 0]}><Wall014 x0={-25} x1={25} z={0} /></group>
      <group position={[45, 0, -5]} rotation={[0, -Math.PI / 2, 0]}><Wall014 x0={-25} x1={25} z={0} /></group>
      <Wall014 x0={-45} x1={45} z={30} rotY={Math.PI} />

      {/* 基地の建物（窓の少ないコンクリートの箱、平らな屋根）。正面の東に荷積み場の扉3つ */}
      <Block014 x0={-35} x1={30} z={6} d={31} h={8} tone="#b2ab9e" key0="depot" />
      {/* 荷積み場：扉（床の高さ 1.2m）、黒いゴムの当て、上の小さな庇 */}
      {[8, 14, 20].map((x) => (
        <group key={x}>
          {dockOpen && x === 14 ? (
            <mesh position={[x, 2.9, 6.06]}><planeGeometry args={[3.0, 3.4]} /><meshStandardMaterial color="#0c0c0e" roughness={1} /></mesh>
          ) : (
            <mesh position={[x, 2.9, 6.06]} material={rollMat}><planeGeometry args={[3.0, 3.4]} /></mesh>
          )}
          <mesh position={[x, 2.9, 6.05]}><planeGeometry args={[3.4, 3.7]} /><meshStandardMaterial color="#3a3836" roughness={0.8} /></mesh>
          {[-1.45, 1.45].map((o) => <mesh key={o} position={[x + o, 0.95, 6.15]}><boxGeometry args={[0.28, 0.42, 0.22]} /><meshStandardMaterial color="#111" roughness={0.9} /></mesh>)}
          <mesh position={[x, 1.2, 6.12]}><boxGeometry args={[3.0, 0.08, 0.16]} /><meshStandardMaterial color="#4a4a48" roughness={0.6} metalness={0.4} /></mesh>
          <mesh position={[x, 5.1, 6.6]}><boxGeometry args={[4.0, 0.1, 1.2]} /><meshStandardMaterial color="#8a857c" roughness={0.9} /></mesh>
          {glow > 0 ? <mesh position={[x, 4.85, 6.3]}><boxGeometry args={[0.3, 0.2, 0.22]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={2.0 * glow} /></mesh> : null}
        </group>
      ))}
      {/* 事務所の入口（正面の西。暗いガラスの扉と小さな窓2つ） */}
      <mesh position={[-28, 1.1, 6.05]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#14171c" roughness={0.3} metalness={0.3} /></mesh>
      {[-24.5, -22.5].map((x) => <mesh key={x} position={[x, 2.0, 6.05]}><planeGeometry args={[1.0, 0.7]} /><meshStandardMaterial color="#14171c" roughness={0.3} metalness={0.3} /></mesh>)}
      {/* 屋根の上の機械（空調の箱） */}
      {[[-20, -6], [-4, -12], [12, -4]].map(([x, z], k) => <mesh key={k} position={[x, 8.7, z]} castShadow><boxGeometry args={[3.2, 1.4, 2.4]} /><meshStandardMaterial color="#9a968e" roughness={0.7} metalness={0.2} /></mesh>)}

      {/* 敷地の中の灯り */}
      {YARD.map(([x, z], k) => <YardLamp014 key={k} x={x} z={z} on={lamps(k)} armDir={k === 2 ? -1 : 1} />)}

      {/* 通りの向かい（南）の倉庫と、両どなり */}
      <group rotation={[0, Math.PI, 0]}>
        <Block014 x0={-40} x1={6} z={-42} d={28} h={8.5} tone="#b4ad9f" docks={[-30, -22, -14]} glow={glow * 0.8} key0="s2" />
        <Block014 x0={12} x1={60} z={-42} d={24} h={6.5} tone="#9e9686" docks={[30, 40]} glow={glow * 0.8} key0="s3" />
        <Block014 x0={66} x1={120} z={-42} d={30} h={9} tone="#aca494" key0="s4" />
        <Block014 x0={-120} x1={-46} z={-42} d={26} h={7.5} tone="#a39a8a" docks={[-80]} glow={glow * 0.8} key0="s5" />
      </group>
      <Block014 x0={52} x1={110} z={18} d={40} h={7.5} tone="#a8a092" docks={[64, 76]} glow={glow * 0.8} key0="e1" />
      <Block014 x0={-150} x1={-100} z={18} d={36} h={6.5} tone="#9e978a" key0="w1" />
      <Block014 x0={-100} x1={-50} z={-12} d={30} h={7} tone="#aaa293" docks={[-88, -78]} glow={glow * 0.8} key0="w2" />
      <Block014 x0={120} x1={190} z={16} d={40} h={10} tone="#b0a898" key0="e2" />
      <Block014 x0={130} x1={200} z={70} d={30} h={8} tone="#a49c8c" key0="e3" rotY={0} />

      {/* 西の外の従業員の駐車場（白い線）と車 */}
      {lot ? (
        <group>
          {[-80, -76, -72, -68, -64, -60, -56].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015, -3]}><planeGeometry args={[0.12, 5.2]} /><meshStandardMaterial color="#c8c4b6" roughness={0.9} /></mesh>)}
          <Sedan06 position={[-66, 0, -3]} rotationY={Math.PI / 2} color="#5a6470" />
          <Sedan06 position={[-74, 0, -3]} rotationY={Math.PI / 2} color="#7a6a58" />
          <Sedan06 position={[-58, 0, -3.2]} rotationY={-Math.PI / 2} color="#3c3e44" />
        </group>
      ) : null}

      {/* 電柱と街灯（通りの向かいの歩道）と電線 */}
      {POLES.map((x, k) => <UtilityPole014 key={x} x={x} z={38.6} on={lamps(3 + Math.min(3, Math.abs(k - 3)))} armDir={-1} light={Math.abs(k - 3) <= 2} />)}
      <Wires014 xs={POLES} z={38.6} />

      {/* 遠くのヤシと中心街の影 */}
      {[[150, 0, 90, 19], [176, 0, 58, 17], [230, 0, 110, 21], [-130, 0, 60, 18], [-160, 0, -60, 20], [260, 0, -20, 18], [300, 0, 64, 22]].map(([x, y, z, h], i) => (
        <Palm014 key={i} position={[x, y, z]} h={h} seed={i} color={look.lamp > 0.5 ? "#1a2016" : "#3a4a30"} />
      ))}
      {skyline ? <Skyline014 glow={look.lamp} /> : null}
    </group>
  );
};

/* ---------- 場面 ---------- */

const SUN_SHADOW = { "shadow-mapSize": [2048, 2048], "shadow-camera-left": -70, "shadow-camera-right": 70, "shadow-camera-top": 70, "shadow-camera-bottom": -70, "shadow-camera-far": 600 } as const;

export const InsertDunbarDepot014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const cams: Record<string, [CamKey, CamKey]> = {
    // 通りの先の基地（西から東を見る。右に塀と門、左に向かいの倉庫、奥に中心街の影）。ゆっくり横へ約1.2m
    a: [{ pos: [-74, 2.3, 32.6], target: [6, 3.2, 21], fov: 42 }, { pos: [-74, 2.3, 31.4], target: [6, 3.2, 20.4], fov: 42 }],
    // 強盗の朝の門の前（西の歩道寄りから。セダン2台と捜査官2人）
    b: [{ pos: [26, 1.9, 35.5], target: [5, 1.5, 22], fov: 40 }, { pos: [26, 1.9, 35.5], target: [5, 1.5, 22], fov: 40 }],
    // 真夜中の塀と小さな扉を、通りの向かいの歩道から
    e: [{ pos: [-11, 1.7, 39.2], target: [-21, 1.9, 20], fov: 40 }, { pos: [-11, 1.7, 39.2], target: [-21, 1.9, 20], fov: 40 }],
    // 夜明けの基地を高い所から（南東から）
    f: [{ pos: [70, 48, 95], target: [-2, 0, -2], fov: 42 }, { pos: [70, 48, 95], target: [-2, 0, -2], fov: 42 }],
    // 夜明け前の工場街を高い所から（南西から。f と別の角度）
    g: [{ pos: [-85, 40, 92], target: [4, 0, 0], fov: 46 }, { pos: [-85, 40, 92], target: [4, 0, 0], fov: 46 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = { a: LOOK014.night, b: LOOK014.morning, e: LOOK014.night, f: LOOK014.dawn, g: LOOK014.predawn }[variant] ?? LOOK014.night;
  // g：灯りを1つずつ消す（0.15〜0.85 の間に、11本を順に。1本は約1秒かけて）
  const lamps = (k: number) => {
    if (variant === "g") {
      const order = [3, 0, 8, 5, 1, 7, 4, 9, 2, 6, 10];
      const i = order.indexOf(k);
      const t0 = dur * (0.12 + Math.max(0, i) * 0.065);
      return 1 - interpolate(frame, [t0, t0 + fps], [0, 1], { ...clamp, easing: ease });
    }
    return look.lamp;
  };
  const day = variant === "b";
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={look.lamp > 0 ? 0.45 : 0}>
      <Cam006 from={from} to={to} near={variant === "f" || variant === "g" ? 1 : 0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow={day || variant === "f"} {...SUN_SHADOW} />
      <Depot014 look={look} lamps={lamps} />
      {/* b：門の前に止まった無地のセダン2台（警光灯なし）と、門のそばの捜査官2人（遠い姿、顔なし） */}
      {variant === "b" ? (
        <>
          <Sedan06 position={[-2.5, 0, 26.2]} rotationY={0} color="#3c4048" />
          <Sedan06 position={[-9.5, 0, 26.4]} rotationY={0.04} color="#5e5a52" />
          <Figure clip="Idle_Loop" position={[8.4, 0.12, 22.7]} rotationY={Math.PI * 0.78} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[9.7, 0.12, 23.5]} rotationY={-Math.PI * 0.8} build={AGENT_97B} glasses={false} timeOffset={0.7} />
        </>
      ) : null}
    </Stage>
  );
};

export const InsertDepotLot014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const look = LOOK014.dusk;
  const cams: Record<string, [CamKey, CamKey]> = {
    // 駐車場の中から、車へ歩く後ろ姿（西を見る。夕日に向かって歩く。影はこちらへ）
    a: [{ pos: [-55.0, 2.1, 17.5], target: [-64.5, 1.0, -2], fov: 40 }, { pos: [-55.0, 2.1, 17.5], target: [-64.5, 1.0, -2], fov: 40 }],
    // 通りの向かいの歩道から、塀に沿って西へ歩き去る後ろ姿（約20m 先）
    b: [{ pos: [9, 1.7, 39.4], target: [-13, 1.5, 21], fov: 38 }, { pos: [9, 1.7, 39.4], target: [-13, 1.5, 21], fov: 38 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  // a：駐車場の入口（-58, 9）から、車（-66, -3）の手前へ。b：歩道（z=22）を西へ
  const walkA = (s: number): V3 => {
    const d = Math.min(s * 0.98, 8.5);
    return [-60.5 - d * 0.5, 0, 6.5 - d * 0.866];
  };
  const walkB = (s: number): V3 => [-4 - s * 0.98, 0.12, 21.6];
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={0}>
      <Cam006 from={from} to={to} near={0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow {...SUN_SHADOW} />
      <Depot014 look={look} lamps={() => 0} />
      {variant === "b" ? (
        <Figure clip="Walk_Loop" rate={0.85} path={walkB} rotationY={-Math.PI / 2} build={PACE_97} glasses={false} />
      ) : (
        <Figure clip="Walk_Loop" rate={0.85} path={walkA} rotationY={Math.atan2(-0.5, -0.866)} build={PACE_97} glasses={false} />
      )}
    </Stage>
  );
};

export const InsertDepotDock014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 床のかけらに低い位置からゆっくり寄る（約1m 先。主役は画面の真ん中より上：字幕 F-105）
    a: [{ pos: [14.95, 0.5, 9.5], target: [14.2, 0.0, 8.5], fov: 40 }, { pos: [14.78, 0.42, 9.24], target: [14.2, 0.0, 8.5], fov: 40 }],
    // 夜の荷積み場の白い箱型トラックを、敷地の西の端から遠くに
    b: [{ pos: [1.5, 2.4, 9.5], target: [14, 1.8, 8.6], fov: 42 }, { pos: [1.5, 2.4, 9.5], target: [14, 1.8, 8.6], fov: 42 }],
    // 朝の荷積み場で床を見下ろす捜査官2人（約13m）
    c: [{ pos: [18.5, 1.65, 18.6], target: [14.0, 0.9, 8.6], fov: 38 }, { pos: [18.5, 1.65, 18.6], target: [14.0, 0.9, 8.6], fov: 38 }],
    // かけらのそばにかがむ捜査官と透明の袋を、低い位置から横に（約3m）
    d: [{ pos: [13.72, 0.46, 7.8], target: [14.16, 0.0, 8.5], fov: 40 }, { pos: [13.72, 0.46, 7.8], target: [14.16, 0.0, 8.5], fov: 40 }],
    // 夕方の空のコンクリートを引いて（東から西を見る。長い影）
    e: [{ pos: [33, 1.8, 17.5], target: [11, 0.8, 6], fov: 42 }, { pos: [33, 1.8, 17.5], target: [11, 0.8, 6], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = { a: LOOK014.morning, b: LOOK014.night, c: LOOK014.morning, d: LOOK014.morning, e: LOOK014.dusk }[variant] ?? LOOK014.morning;
  const shards = variant === "a" || variant === "c" || variant === "d";
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={look.lamp > 0 ? 0.45 : 0}>
      <Cam006 from={from} to={to} near={variant === "a" || variant === "d" ? 0.03 : 0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow={variant !== "b"} {...SUN_SHADOW} />
      <Depot014 look={look} lamps={() => look.lamp} dockOpen={variant === "b"} />
      {shards ? <LensShards014 position={[14.2, 0.02, 8.5]} rotY={0.4} seed={1} /> : null}
      {/* b：荷積み場に後ろを付けた白い箱型トラック（扉は開いて中は暗い。人は描かない） */}
      {variant === "b" ? <BoxTruck014 position={[14, 0, 6.35]} doorOpen /> : null}
      {variant === "c" ? (
        <>
          <Figure clip="Idle_Loop" position={[13.1, 0.02, 9.9]} rotationY={Math.PI * 0.9} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[15.5, 0.02, 10.2]} rotationY={-Math.PI * 0.82} build={AGENT_97B} glasses={false} timeOffset={0.6} />
        </>
      ) : null}
      {variant === "d" ? (
        <>
          {/* かがんだ捜査官は画面の上の奥に、膝と手の先だけが入る（手が主役の寄りにしない：visuals.md） */}
          <Figure clip="Crouch_Idle_Loop" position={[14.78, 0.02, 9.62]} rotationY={Math.atan2(-0.58, -0.84)} build={AGENT_97} glasses={false} />
          <EvidenceBag014 position={[13.98, 0.02, 8.86]} rotY={0.5} />
        </>
      ) : null}
    </Stage>
  );
};

/* ---------- la_industrial：1990年代の工場街（基地とは別の通り） ---------- */

/**
 * 通りは x の向き（z -6〜6）。北（-z）と南（+z）に平らな屋根の倉庫と工場（看板・文字なし）。
 * 南の x -14〜18 は金網で囲んだ駐車場（b）、x 24〜46 は空き地（f。ドラム缶）。北の歩道に木の電柱と電線。遠く +x の向こうに中心街の影とヤシ。
 */
const dirt014 = () =>
  canvasTex("dirt014", 256, 256, (c) => {
    c.fillStyle = "#7c705e"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3500; i++) { const v = random(`dt${i}`); c.fillStyle = v < 0.5 ? "rgba(50,42,32,0.12)" : "rgba(200,190,170,0.08)"; c.fillRect(random(`dx${i}`) * 256, random(`dy${i}`) * 256, 2, 2); }
    for (let i = 0; i < 10; i++) { c.fillStyle = "rgba(60,52,40,0.10)"; c.beginPath(); c.ellipse(random(`dpx${i}`) * 256, random(`dpy${i}`) * 256, 24 + random(`dpr${i}`) * 30, 14 + random(`dpq${i}`) * 18, 0, 0, Math.PI * 2); c.fill(); }
  });

/** 鉄のドラム缶（さびた暗い色。輪の帯2本、上のふち）。ash で中に灰と、ふちに少しの灰（炎・光は描かない） */
const Drum014: React.FC<{ position: V3; ash?: boolean }> = ({ position, ash = false }) => {
  const rust = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e5644", roughness: 0.85, metalness: 0.2 }), []);
  const scorch = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3c322b", roughness: 0.95, metalness: 0.1 }), []);
  const ashM = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8680", roughness: 1 }), []);
  const R = 0.29, H = 0.88;
  return (
    <group position={position}>
      <mesh position={[0, H * 0.33, 0]} material={rust} castShadow receiveShadow><cylinderGeometry args={[R, R, H * 0.66, 24, 1, true]} /></mesh>
      {/* 上の3分の1は、焼けて黒ずんだ色 */}
      <mesh position={[0, H * 0.83, 0]} material={scorch} castShadow><cylinderGeometry args={[R, R, H * 0.34, 24, 1, true]} /></mesh>
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} material={rust}><circleGeometry args={[R, 24]} /></mesh>
      {/* 内側（暗い） */}
      <mesh position={[0, H / 2, 0]}><cylinderGeometry args={[R - 0.012, R - 0.012, H - 0.02, 24, 1, true]} /><meshStandardMaterial color="#141210" roughness={1} side={THREE.BackSide} /></mesh>
      {[H * 0.33, H * 0.66].map((y) => <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={rust}><torusGeometry args={[R + 0.008, 0.012, 6, 28]} /></mesh>)}
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]} material={scorch}><torusGeometry args={[R, 0.014, 6, 28]} /></mesh>
      {ash ? (
        <>
          {/* 中の灰（ふちの少し下の平らな面と、ふちから少しのぞく山） */}
          <mesh position={[0, H - 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]} material={ashM}><circleGeometry args={[R - 0.015, 24]} /></mesh>
          <mesh position={[0.03, H - 0.06, -0.02]} scale={[1, 0.3, 1]} material={ashM}><sphereGeometry args={[0.22, 16, 8]} /></mesh>
          {/* ふちと、足もとに落ちた灰（なめらかな薄い塊） */}
          {[[0.2, H + 0.01, 0.17, 0.05], [-0.24, H + 0.008, 0.12, 0.04], [0.42, 0.01, -0.12, 0.09], [0.36, 0.008, 0.24, 0.06]].map(([x, y, z, r], k) => (
            <mesh key={k} position={[x, y, z]} scale={[1, 0.25, 1]} material={ashM}><sphereGeometry args={[r, 12, 6]} /></mesh>
          ))}
        </>
      ) : null}
    </group>
  );
};

/** 遠くの街区（高い所から見たとき、通りの外が空き地に見えないように）。無地の箱だけ（細かい模様なし） */
const Filler014: React.FC<{ tone: string }> = ({ tone }) => {
  const boxes = useMemo(() => {
    const out: [number, number, number, number, number, string][] = [];
    const tones = ["#a39c90", "#b0a898", "#958e82", "#aaa395"];
    for (let x = -260; x <= 320; x += 46) {
      for (const z of [-72, -116, 70, 112]) {
        if (random(`fb${x}${z}`) < 0.18) continue;
        const w = 26 + random(`fw${x}${z}`) * 16, d = 22 + random(`fd${x}${z}`) * 14, h = 5 + random(`fh${x}${z}`) * 6;
        out.push([x + (random(`fo${x}${z}`) - 0.5) * 8, z, w, d, h, tones[Math.floor(random(`ft${x}${z}`) * 4)]]);
      }
    }
    return out;
  }, []);
  return (
    <group>
      {boxes.map(([x, z, w, d, h, c], k) => (
        <mesh key={k} position={[x, h / 2, z]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={tone === "#4a4744" ? "#4a4744" : c} roughness={0.92} /></mesh>
      ))}
    </group>
  );
};

const Industrial014: React.FC<{ look: Look014; lamps: number }> = ({ look, lamps }) => {
  const ground = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(80, 80); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: look.ground, roughness: 0.92 });
  }, [look.ground]);
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 3); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#6a6a6e", roughness: 0.9 });
  }, []);
  const dirt = useMemo(() => {
    const t = dirt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(22 / 6, 22 / 6); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 1 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a29e96", roughness: 0.92 }), []);
  const roofBox = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a968e", roughness: 0.7, metalness: 0.2 }), []);
  const poles = [-90, -60, -30, 0, 30, 60, 90];
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={ground}><planeGeometry args={[1400, 1400]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow material={road}><planeGeometry args={[700, 12]} /></mesh>
      {[-0.12, 0.12].map((o) => <mesh key={o} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, o]}><planeGeometry args={[700, 0.12]} /><meshStandardMaterial color="#a8883a" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.06, -7.9]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 3.8]} /></mesh>
      <mesh position={[0, 0.06, 7.9]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 3.8]} /></mesh>
      {/* 北の倉庫と工場 */}
      <Block014 x0={-96} x1={-52} z={-10} d={30} h={7} tone="#aaa293" docks={[-80, -66]} glow={lamps * 0.8} key0="i1" />
      <Block014 x0={-48} x1={-6} z={-10} d={34} h={9} tone="#b4ad9f" docks={[-36, -26, -16]} glow={lamps * 0.8} key0="i2" />
      <Block014 x0={-2} x1={40} z={-10} d={26} h={6.5} tone="#9e9686" docks={[10, 22]} glow={lamps * 0.8} key0="i3" />
      <Block014 x0={44} x1={92} z={-10} d={32} h={8} tone="#a8a092" docks={[58, 70]} glow={lamps * 0.8} key0="i4" />
      <Block014 x0={96} x1={160} z={-10} d={30} h={10} tone="#b0a898" key0="i5" />
      {/* 南の倉庫（向きを反対に。x は鏡になる：world x = -local x） */}
      <group rotation={[0, Math.PI, 0]}>
        <Block014 x0={18} x1={84} z={-10} d={28} h={8} tone="#a39a8a" docks={[30, 44]} glow={lamps * 0.8} key0="i6" />
        <Block014 x0={-100} x1={-50} z={-10} d={30} h={7.5} tone="#aca494" docks={[-80]} glow={lamps * 0.8} key0="i7" />
        <Block014 x0={-160} x1={-104} z={-10} d={26} h={9} tone="#b4ad9f" key0="i8" />
        {/* 駐車場と空き地の奥の建物（z=33 に正面。world の x -16〜48） */}
        <Block014 x0={-48} x1={16} z={-33} d={24} h={7} tone="#a8a092" docks={[-40]} glow={lamps * 0.8} key0="i9" />
      </group>
      {/* 駐車場と空き地の間の低い建物（x 18〜24） */}
      <group rotation={[0, Math.PI, 0]}><Block014 x0={-24} x1={-18} z={-10} d={22} h={5} tone="#9e978a" key0="i10" /></group>
      {/* 屋根の上の機械（高い所から見る g） */}
      {[[-30, -22], [-70, -20], [16, -18], [66, -22], [120, -24], [-60, 22], [60, 20], [0, 40], [30, 40]].map(([x, z], k) => (
        <mesh key={k} position={[x, 9.8, z]} castShadow material={roofBox}><boxGeometry args={[3.2, 1.4, 2.4]} /></mesh>
      ))}
      {/* 南の駐車場（x -14〜18）：金網と門、白い線、柱の灯り */}
      <ChainFence x0={-14} x1={18} z={9.9} gap={[-2, 4]} />
      <group rotation={[0, Math.PI / 2, 0]}><ChainFence x0={-33} x1={-9.9} z={-14} /></group>
      {[-8, -4, 0, 4, 8, 12].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.015, 27]}><planeGeometry args={[0.12, 5]} /><meshStandardMaterial color="#c8c4b6" roughness={0.9} /></mesh>)}
      <YardLamp014 x={8} z={23.5} on={lamps} armDir={-1} h={8} />
      {/* 南の空き地（x 24〜46）：土、雑草、奥の壁の灯り */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[35, 0.03, 21.5]} receiveShadow material={dirt}><planeGeometry args={[22, 23]} /></mesh>
      <ChainFence x0={24} x1={46} z={9.9} gap={[29, 33]} />
      <mesh position={[38, 4.0, 32.8]}><boxGeometry args={[0.36, 0.24, 0.24]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={1.5 * lamps} /></mesh>
      {lamps > 0.02 ? <pointLight position={[38, 3.7, 31.4]} intensity={50 * lamps} distance={18} decay={1.5} color={SODIUM014} /> : null}
      {/* 空き地の手前（金網のそば）の柱の灯り。ドラム缶の前の面を照らす（真上には置かない） */}
      <YardLamp014 x={29.4} z={11.2} on={lamps} armDir={1} h={7} light={false} />
      {lamps > 0.02 ? <pointLight position={[30.8, 6.4, 11.6]} intensity={75 * lamps} distance={22} decay={1.5} color={SODIUM014} /> : null}
      {/* 北の歩道の電柱と街灯、電線 */}
      {poles.map((x, k) => <UtilityPole014 key={x} x={x} z={-8.6} on={lamps} armDir={1} light={Math.abs(k - 3) <= 2} />)}
      <Wires014 xs={poles} z={-8.6} />
      {/* 遠くのヤシと中心街の影 */}
      {[[170, 0, 40, 19], [196, 0, -30, 17], [240, 0, 70, 21], [-150, 0, 50, 18], [-170, 0, -70, 20], [280, 0, 10, 18], [320, 0, -60, 22], [60, 0, 70, 18], [-40, 0, 80, 20]].map(([x, y, z, h], i) => (
        <Palm014 key={i} position={[x, y, z]} h={h} seed={20 + i} color={look.lamp > 0.5 ? "#1a2016" : "#3a4a30"} />
      ))}
      <Skyline014 glow={look.lamp} />
      <Filler014 tone={look.lamp > 0.5 ? "#4a4744" : "#a39c90"} />
    </group>
  );
};

export const InsertLaIndustrial014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cams: Record<string, [CamKey, CamKey]> = {
    // 昼の通りを、南の歩道から東へ（右に金網の駐車場、奥に中心街の影）
    a: [{ pos: [-38, 1.7, 7.2], target: [0, 3.2, -3.5], fov: 44 }, { pos: [-38, 1.7, 7.2], target: [0, 3.2, -3.5], fov: 44 }],
    // 夜の金網の中の駐車場：灯りの下から少し離れたセダンと男たち3人を、駐車場の西の端から
    b: [{ pos: [-11, 1.75, 14.5], target: [3.0, 1.2, 21.5], fov: 40 }, { pos: [-11, 1.75, 14.5], target: [3.0, 1.2, 21.5], fov: 40 }],
    // 1998年の昼のふだんの通り：北の歩道から西へ（止めた小型トラック、遠くを歩く作業員）
    e: [{ pos: [36, 1.6, -7.4], target: [-8, 2.2, 1.8], fov: 42 }, { pos: [36, 1.6, -7.4], target: [-8, 2.2, 1.8], fov: 42 }],
    // 夜の空き地のドラム缶（低めの目の高さから斜めに）
    f: [{ pos: [32.6, 1.6, 18.0], target: [34.25, 0.5, 20.45], fov: 42 }, { pos: [32.6, 1.6, 18.0], target: [34.25, 0.5, 20.45], fov: 42 }],
    // 昼の工場街を高い所から（南西から。dunbar_depot f・g とは別の通り）
    g: [{ pos: [-72, 44, 64], target: [12, 0, -4], fov: 44 }, { pos: [-72, 44, 64], target: [12, 0, -4], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant === "b" || variant === "f";
  const look = night ? LOOK014.night : LOOK014.day;
  // e：遠くの南の歩道を西へ歩く作業員（毎秒0.98m、rate 0.85）
  const walkE = (s: number): V3 => [-2 - s * 0.98, 0.12, 7.7];
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={night ? 0.45 : 0}>
      <Cam006 from={from} to={to} near={variant === "g" ? 1 : 0.1} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow={!night} {...SUN_SHADOW} />
      <Industrial014 look={look} lamps={look.lamp} />
      {/* 止めた車（車名・ナンバーなし） */}
      <Pickup97 position={[6, 0, -4.7]} rotationY={0} color="#5d6a76" />
      <Sedan06 position={[-20, 0, -4.8]} rotationY={Math.PI / 2} color="#8a7a62" />
      <Pickup97 position={[52, 0, 4.7]} rotationY={Math.PI} color="#8c8272" />
      {/* b：駐車場のセダンと、そのそばに立つ男たち3人（顔なし。手に物を持たない） */}
      {variant === "b" ? (
        <>
          <Sedan06 position={[3.2, 0, 22.4]} rotationY={0.25} color="#4a4e58" />
          <Figure clip="Idle_Loop" position={[1.0, 0, 20.3]} rotationY={0.9} build={PACE_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[2.6, 0, 19.6]} rotationY={-0.4} build={GUESTS_97[0]} glasses={false} timeOffset={0.5} />
          <Figure clip="Idle_Loop" position={[2.2, 0, 21.0]} rotationY={-2.4} build={GUESTS_97[2]} glasses={false} timeOffset={1.1} />
        </>
      ) : null}
      {/* b：奥の倉庫の壁の灯り（壁を薄く照らして、何の場所か分かるように。F-052） */}
      {variant === "b" ? (
        <>
          <mesh position={[-7, 4.4, 32.9]}><boxGeometry args={[0.36, 0.24, 0.24]} /><meshStandardMaterial color="#2c2c2c" emissive={SODIUM014} emissiveIntensity={1.5} /></mesh>
          <pointLight position={[-7, 4.1, 31.6]} intensity={45} distance={16} decay={1.5} color={SODIUM014} />
        </>
      ) : null}
      {variant === "f" ? <Drum014 position={[34.2, 0.03, 20.4]} ash /> : null}
      {variant === "e" ? <Figure clip="Walk_Loop" rate={0.85} path={() => walkE(t)} rotationY={-Math.PI / 2} build={WORKERS_97[0]} glasses={false} /> : null}
    </Stage>
  );
};
