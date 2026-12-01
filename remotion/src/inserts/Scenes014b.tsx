/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（2）：基地の中と車庫。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   depot_inside（窓のない基地の中。金庫の区画の前の広間と、長い通路）
 *     a 夜明けの金庫の区画の外：厚い鉄の扉の前に空の2段のカートが2台（カメラはゆっくり奥へ、約0.8m）
 *     b 同じ扉の前の、色と帯だけの札束を積んだカート（左から。止める）
 *     c 昼の長い通路を奥へ歩くペースの後ろ姿を遠くから（止める）
 *     d 夜のだれもいない通路と、壁ぎわの空の椅子1脚（止める）
 *     e 夜、広間の隅の天井近くの防犯カメラと、その下の棚の録画機（差し込み口が空）（止める）
 *     f 夜明けに閉まった扉の前に空のカートが1台だけ（低い位置から。止める）
 *   depot_garage（基地の車庫。無地の灰色の箱型の装甲車が3台）
 *     a 昼の車庫に並ぶ装甲車3台（止める）  b 昼の壁ぎわの通路、赤い消火器の前に立つペースの後ろ姿（クリップボードは壁の掛け金の小物。止める）
 *     c 夕方、開いた扉から低い日が差し込み、装甲車の前の部分（ボンネットと前輪）に寄る（止める）
 *
 * 会社のロゴ・制服・装甲車の塗り分け・文字は入れない。紙幣は本物の図柄を写さない（色と帯だけ）。
 * 金庫の扉は鍵・ダイヤル・暗証の板を描かない（手順を描かない）。大きな蝶番と縦の取っ手と厚い枠だけ。録画機を壊す動き・人物は描かない。
 * 赤は消火器の色だけ（赤い光は使わない）。けが・血は描かない。
 * チラつき対策：カメラは止めるか、ゆっくり（depot_inside a の前進は約0.8m）。塗ったブロックの目地は描かず、のっぺりした塗り壁に腰の帯（目地の細かい並びは画素と干渉する：010 の聴取の部屋）。
 * 床の線は太め（0.1m 以上）。小さな光る点は置かない。歩く人物は rate 0.85 で、カメラから約8m 以上離す（F-074）。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { PACE_97 } from "./People014";
import { CeilingLights } from "./Props003";
import { BoxCam, CashPile } from "./Scenes013a";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";

type V3 = [number, number, number];

/* ---------- 質感 ---------- */

/** 塗った床（灰色のコンクリート。細かいむらと、かすかな油じみ）。目地・細かい線は描かない */
const floorTex014 = (key: string, base: string, stains: number) =>
  canvasTex(`floor014${key}`, 256, 256, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { const v = random(`fl${key}${i}`); c.fillStyle = v < 0.5 ? "rgba(40,38,34,0.07)" : "rgba(255,255,250,0.05)"; c.fillRect(random(`fx${key}${i}`) * 256, random(`fy${key}${i}`) * 256, 2, 2); }
    for (let i = 0; i < stains; i++) {
      c.fillStyle = `rgba(30,28,26,${0.05 + random(`fs${key}${i}`) * 0.07})`;
      c.beginPath(); c.ellipse(random(`fsx${key}${i}`) * 256, random(`fsy${key}${i}`) * 256, 14 + random(`fsr${key}${i}`) * 26, 8 + random(`fsq${key}${i}`) * 16, random(`fso${key}${i}`) * 3, 0, Math.PI * 2); c.fill();
    }
  });

/** 塗り壁（ごく小さなむらだけ） */
const paintTex014 = (key: string, tone: string) =>
  canvasTex(`paint014${key}`, 128, 128, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) { c.fillStyle = random(`pt${key}${i}`) < 0.5 ? "rgba(40,36,30,0.045)" : "rgba(255,255,250,0.04)"; c.fillRect(random(`ptx${key}${i}`) * 128, random(`pty${key}${i}`) * 128, 2, 2); }
  });

const wallMat = (key: string, tone: string, w: number, h: number) => {
  const t = paintTex014(key, tone).clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, h / 2); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.88 });
};

/* ---------- 部品 ---------- */

/** 壁1枚（長さ len、高さ h）。下 1.1m は濃い腰の帯、上は明るい塗り。同じ面に重ねず、上下に分けて貼る（F-001）。
 *  位置は壁の中心の足もと、rotY で向き（+z が表） */
const PaintedWall014: React.FC<{ position: V3; rotY?: number; len: number; h: number; upper?: string; lower?: string; band?: number }> = ({
  position, rotY = 0, len, h, upper = "#c9c4b6", lower = "#7c8288", band = 1.1,
}) => {
  const up = useMemo(() => wallMat(`u${upper}`, upper, len, h - band), [upper, len, h, band]);
  const lo = useMemo(() => wallMat(`l${lower}`, lower, len, band), [lower, len, band]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, band + (h - band) / 2, 0]} material={up} receiveShadow><planeGeometry args={[len, h - band]} /></mesh>
      <mesh position={[0, band / 2, 0]} material={lo} receiveShadow><planeGeometry args={[len, band]} /></mesh>
      {/* 帯の上の細い見切り（壁から2cm 前。太め） */}
      <mesh position={[0, band, 0.02]}><boxGeometry args={[len, 0.05, 0.03]} /><meshStandardMaterial color="#5a5f64" roughness={0.7} /></mesh>
    </group>
  );
};

/** 鉄の扉（通路の両わき）。幅 1m、高さ 2.15m。枠つき、取っ手は小さな箱。壁から 4cm 前 */
const SteelDoor014: React.FC<{ position: V3; rotY?: number; color?: string }> = ({ position, rotY = 0, color = "#4f5862" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 1.1, 0.03]}><boxGeometry args={[1.16, 2.24, 0.05]} /><meshStandardMaterial color="#3c4046" roughness={0.6} metalness={0.3} /></mesh>
    <mesh position={[0, 1.075, 0.06]}><boxGeometry args={[1.0, 2.15, 0.03]} /><meshStandardMaterial color={color} roughness={0.55} metalness={0.35} /></mesh>
    <mesh position={[0.38, 1.0, 0.1]}><boxGeometry args={[0.04, 0.18, 0.05]} /><meshStandardMaterial color="#25272a" roughness={0.4} metalness={0.6} /></mesh>
  </group>
);

/** 金庫の区画の扉（厚い枠と、大きな蝶番の鉄の扉。鍵・ダイヤル・暗証の板は描かない）。position は壁の面の足もと中心、+z が表 */
const VaultDoor014: React.FC<{ position: V3 }> = ({ position }) => {
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5c6168", roughness: 0.45, metalness: 0.5 }), []);
  const leaf = useMemo(() => new THREE.MeshStandardMaterial({ color: "#848a92", roughness: 0.38, metalness: 0.55 }), []);
  const inset = useMemo(() => new THREE.MeshStandardMaterial({ color: "#737981", roughness: 0.42, metalness: 0.55 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2c30", roughness: 0.4, metalness: 0.6 }), []);
  const W = 2.4, H = 2.6, FW = 0.55, FD = 0.34;
  return (
    <group position={position}>
      {/* 枠：左右の柱と上の梁（壁から FD 前へ出る） */}
      {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + FW / 2), (H + 0.5) / 2, FD / 2]} material={frame} castShadow receiveShadow><boxGeometry args={[FW, H + 0.5, FD]} /></mesh>)}
      <mesh position={[0, H + 0.25, FD / 2]} material={frame} castShadow receiveShadow><boxGeometry args={[W, 0.5, FD]} /></mesh>
      {/* 扉の板（枠より 8cm 奥） */}
      <mesh position={[0, H / 2, FD - 0.14]} material={leaf} castShadow receiveShadow><boxGeometry args={[W - 0.02, H, 0.12]} /></mesh>
      {/* 扉の面の、ひと回り小さな平らな板（削り出しの段。3cm 前） */}
      <mesh position={[0, H / 2, FD - 0.065]} material={inset}><boxGeometry args={[W - 0.5, H - 0.5, 0.03]} /></mesh>
      {/* 横の継ぎ目の帯（太め） */}
      {[0.9, 1.75].map((y) => <mesh key={y} position={[0, y, FD - 0.045]} material={dark}><boxGeometry args={[W - 0.5, 0.05, 0.012]} /></mesh>)}
      {/* 大きな蝶番（左の端、2つ） */}
      {[0.6, 2.0].map((y) => (
        <group key={y} position={[-W / 2 + 0.02, y, FD - 0.04]}>
          <mesh material={dark} castShadow><cylinderGeometry args={[0.11, 0.11, 0.5, 20]} /></mesh>
          <mesh position={[0.16, 0, -0.02]} material={dark}><boxGeometry args={[0.3, 0.34, 0.05]} /></mesh>
        </group>
      ))}
      {/* 縦の取っ手（右の端。台座つき） */}
      {[1.0, 1.6].map((y) => <mesh key={y} position={[W / 2 - 0.3, y, FD - 0.02]} material={dark}><boxGeometry args={[0.08, 0.08, 0.1]} /></mesh>)}
      <mesh position={[W / 2 - 0.3, 1.3, FD + 0.06]} material={dark} castShadow><cylinderGeometry args={[0.035, 0.035, 0.78, 14]} /></mesh>
      {/* 床の段（敷居） */}
      <mesh position={[0, 0.025, FD / 2]} material={frame} receiveShadow><boxGeometry args={[W + 2 * FW, 0.05, FD + 0.1]} /></mesh>
    </group>
  );
};

/** 2段の鉄のカート（前は +x、押し手は -x の端）。load は札束を積む（上の段と下の段） */
const ShelfCart014: React.FC<{ position: V3; rotY?: number; load?: boolean; seed?: number }> = ({ position, rotY = 0, load = false, seed = 0 }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8b9096", roughness: 0.45, metalness: 0.5 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1b1c1e", roughness: 0.8 }), []);
  const L = 1.2, W = 0.66;
  const shelf = (y: number) => (
    <group position={[0, y, 0]}>
      <mesh material={steel} castShadow receiveShadow><boxGeometry args={[L, 0.03, W]} /></mesh>
      {/* 縁の立ち上がり（4cm） */}
      {[-1, 1].map((s) => <mesh key={`z${s}`} position={[0, 0.03, s * (W / 2 - 0.01)]} material={steel}><boxGeometry args={[L, 0.05, 0.02]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`x${s}`} position={[s * (L / 2 - 0.01), 0.03, 0]} material={steel}><boxGeometry args={[0.02, 0.05, W]} /></mesh>)}
    </group>
  );
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {shelf(0.3)}
      {shelf(0.86)}
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz], k) => (
        <group key={k}>
          <mesh position={[sx * (L / 2 - 0.02), 0.58, sz * (W / 2 - 0.02)]} material={steel}><boxGeometry args={[0.035, 0.62, 0.035]} /></mesh>
          <mesh position={[sx * (L / 2 - 0.08), 0.08, sz * (W / 2 - 0.08)]} rotation={[Math.PI / 2, 0, 0]} material={dark}><cylinderGeometry args={[0.07, 0.07, 0.05, 14]} /></mesh>
          <mesh position={[sx * (L / 2 - 0.08), 0.18, sz * (W / 2 - 0.08)]} material={steel}><boxGeometry args={[0.06, 0.12, 0.04]} /></mesh>
        </group>
      ))}
      {/* 押し手（-x の端。太め） */}
      {[-1, 1].map((s) => <mesh key={s} position={[-L / 2 - 0.03, 1.02, s * 0.26]} material={steel}><cylinderGeometry args={[0.02, 0.02, 0.34, 10]} /></mesh>)}
      <mesh position={[-L / 2 - 0.03, 1.19, 0]} rotation={[Math.PI / 2, 0, 0]} material={steel}><cylinderGeometry args={[0.024, 0.024, 0.58, 10]} /></mesh>
      {load ? (
        <>
          <CashPile position={[0, 0.315, 0]} cols={3} rows={3} layers={2} seed={60 + seed} />
          <CashPile position={[0, 0.875, 0]} cols={3} rows={3} layers={3} seed={70 + seed} band="#8e7a5a" />
        </>
      ) : null}
    </group>
  );
};

/** 床に塗った黄色の線の四角（扉の前の「物を置かない」区画。線は 12cm） */
const FloorBox014: React.FC<{ cx: number; cz: number; w: number; d: number }> = ({ cx, cz, w, d }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8a050", roughness: 0.75 }), []);
  const t = 0.12;
  return (
    <group>
      {[-1, 1].map((s) => <mesh key={`a${s}`} rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.004, cz + s * (d / 2 - t / 2)]} material={m}><planeGeometry args={[w, t]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`b${s}`} rotation={[-Math.PI / 2, 0, 0]} position={[cx + s * (w / 2 - t / 2), 0.005, cz]} material={m}><planeGeometry args={[t, d - 2 * t]} /></mesh>)}
    </group>
  );
};

/** 1990年代の録画機（ビデオデッキ。幅 0.43、高さ 0.095、奥行き 0.32）。前は +x。差し込み口は空（暗い口）。文字・光る表示は付けない */
const Vcr014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a4c50", roughness: 0.45, metalness: 0.25 }), []);
  // 前の面は銀色（1990年代の形。暗い差し込み口が見分けられるように）
  const face = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a4a6a8", roughness: 0.4, metalness: 0.35 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.0475, 0]} material={body} castShadow receiveShadow><boxGeometry args={[0.32, 0.095, 0.43]} /></mesh>
      <mesh position={[0.161, 0.0475, 0]} material={face}><boxGeometry args={[0.004, 0.085, 0.42]} /></mesh>
      {/* 差し込み口（空いている：奥まで暗い） */}
      <mesh position={[0.164, 0.062, -0.07]}><boxGeometry args={[0.004, 0.034, 0.2]} /><meshStandardMaterial color="#050506" roughness={1} /></mesh>
      {/* 口のふち（明るめの細い枠。口が分かるように） */}
      <mesh position={[0.165, 0.081, -0.07]}><boxGeometry args={[0.004, 0.004, 0.21]} /><meshStandardMaterial color="#d0d2d4" roughness={0.4} metalness={0.5} /></mesh>
      {/* 消えた表示窓とボタンの列（文字なし） */}
      <mesh position={[0.164, 0.06, 0.11]}><boxGeometry args={[0.004, 0.026, 0.12]} /><meshStandardMaterial color="#101214" roughness={0.2} /></mesh>
      {[0.07, 0.1, 0.13, 0.16].map((z) => <mesh key={z} position={[0.166, 0.027, z]}><boxGeometry args={[0.006, 0.012, 0.022]} /><meshStandardMaterial color="#55575b" roughness={0.5} /></mesh>)}
    </group>
  );
};

/** 小さなブラウン管のモニター（前は +x。画面は消えた暗い灰色。映像は描かない） */
const SmallCrt014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[-0.02, 0.17, 0]} castShadow><boxGeometry args={[0.36, 0.34, 0.38]} /><meshStandardMaterial color="#9c9a92" roughness={0.6} /></mesh>
    <mesh position={[0.162, 0.18, 0]}><boxGeometry args={[0.01, 0.25, 0.29]} /><meshStandardMaterial color="#1e2326" roughness={0.15} metalness={0.3} /></mesh>
  </group>
);

/** 壁の棚（壁は -x の側、棚は +x へ張り出す）。2段の鉄の棚板と、腕木 */
const WallShelf014: React.FC<{ position: V3; len: number; ys: number[] }> = ({ position, len, ys }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a2a6ab", roughness: 0.5, metalness: 0.4 }), []);
  return (
    <group position={position}>
      {ys.map((y) => (
        <group key={y}>
          <mesh position={[0.22, y, 0]} material={steel} castShadow receiveShadow><boxGeometry args={[0.44, 0.03, len]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[0.12, y - 0.12, s * (len / 2 - 0.08)]} material={steel}><boxGeometry args={[0.24, 0.22, 0.03]} /></mesh>)}
        </group>
      ))}
      {/* 縦の支柱（壁に付く） */}
      {[-1, 1].map((s) => <mesh key={s} position={[0.015, (ys[0] + ys[ys.length - 1]) / 2, s * (len / 2 - 0.08)]} material={steel}><boxGeometry args={[0.03, ys[ys.length - 1] - ys[0] + 0.5, 0.05]} /></mesh>)}
    </group>
  );
};

/** 灰色の鉄のロッカー（前は +x） */
const Locker014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.95, 0]} castShadow receiveShadow><boxGeometry args={[0.5, 1.9, 0.92]} /><meshStandardMaterial color="#868b8e" roughness={0.55} metalness={0.3} /></mesh>
    <mesh position={[0.252, 0.95, 0]}><boxGeometry args={[0.004, 1.86, 0.02]} /><meshStandardMaterial color="#3e4246" /></mesh>
    {[-0.12, 0.12].map((z) => <mesh key={z} position={[0.26, 1.05, z]}><boxGeometry args={[0.02, 0.14, 0.03]} /><meshStandardMaterial color="#2c2e30" metalness={0.5} roughness={0.4} /></mesh>)}
  </group>
);

/** 壁ぎわの椅子（灰色の成形の座面と、鉄の脚。前は +x） */
const Chair014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8f99a4", roughness: 0.55 }), []);
  const leg = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9bcbf", roughness: 0.35, metalness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.45, 0]} material={shell} castShadow receiveShadow><boxGeometry args={[0.44, 0.04, 0.44]} /></mesh>
      {/* 背もたれ（-x の側。少し後ろへ傾ける。座面と接する） */}
      <mesh position={[-0.215, 0.7, 0]} rotation={[0, 0, -0.1]} material={shell} castShadow><boxGeometry args={[0.04, 0.46, 0.42]} /></mesh>
      {[[0.18, 0.18], [0.18, -0.18], [-0.18, 0.18], [-0.18, -0.18]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.215, z]} material={leg}><cylinderGeometry args={[0.012, 0.012, 0.43, 8]} /></mesh>
      ))}
    </group>
  );
};

/* ---------- 金庫の区画の前の広間（x -6〜6、z -12〜2、高さ 3.6m） ---------- */

const LOBBY_H = 3.6;

const VaultLobby014: React.FC<{ night: boolean }> = ({ night }) => {
  const floor = useMemo(() => {
    const t = floorTex014("lobby", "#8e8b84", 6).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3.5); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.04 });
  }, []);
  const lights: V3[] = night ? [[-2.8, 3.55, -9.5], [2.8, 3.55, -1.5]] : [[-2.8, 3.55, -1.5], [2.8, 3.55, -5.5], [-2.8, 3.55, -9.5], [2.8, 3.55, -9.5], [-2.8, 3.55, -5.5]];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} material={floor} receiveShadow><planeGeometry args={[12, 14]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, LOBBY_H, -5]}><planeGeometry args={[12, 14]} /><meshStandardMaterial color="#b6b3aa" roughness={0.95} /></mesh>
      {/* 奥の壁（扉の左右と上に分けて貼る：扉の枠と重ねない） */}
      <PaintedWall014 position={[-4.35, 0, -12]} len={3.3} h={LOBBY_H} />
      <PaintedWall014 position={[4.35, 0, -12]} len={3.3} h={LOBBY_H} />
      <mesh position={[0, 3.35, -12]}><planeGeometry args={[5.4, 0.5]} /><meshStandardMaterial color="#c9c4b6" roughness={0.9} /></mesh>
      <VaultDoor014 position={[0, 0, -12]} />
      {/* 左の壁、右の壁（右は通路への口 z -4.2〜-1.8 を空ける）、手前の壁 */}
      <PaintedWall014 position={[-6, 0, -5]} rotY={Math.PI / 2} len={14} h={LOBBY_H} />
      <PaintedWall014 position={[6, 0, -8.1]} rotY={-Math.PI / 2} len={7.8} h={LOBBY_H} />
      <PaintedWall014 position={[6, 0, 0.1]} rotY={-Math.PI / 2} len={3.8} h={LOBBY_H} />
      <mesh position={[6, 2.95, -3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.3]} /><meshStandardMaterial color="#c9c4b6" roughness={0.9} /></mesh>
      <PaintedWall014 position={[0, 0, 2]} rotY={Math.PI} len={12} h={LOBBY_H} />
      {/* 通路への口の向こう（暗めの通路の壁） */}
      <mesh position={[8.5, 1.5, -3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.4, 3]} /><meshStandardMaterial color="#6e6c66" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.3, 0.001, -3]}><planeGeometry args={[2.6, 2.4]} /><meshStandardMaterial color="#7a7770" roughness={0.7} /></mesh>
      {/* 扉の前の黄色い区画 */}
      <FloorBox014 cx={0} cz={-10.4} w={4.0} d={2.6} />
      {/* 天井ぎわの配管（太め） */}
      <mesh position={[5.85, 3.25, -8.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.04, 0.04, 7.6, 10]} /><meshStandardMaterial color="#8a8e90" roughness={0.5} metalness={0.4} /></mesh>
      {/* 左の壁のロッカー2つ */}
      <Locker014 position={[-5.72, 0, -6.2]} />
      <Locker014 position={[-5.72, 0, -7.2]} />
      {/* 左の奥の隅：天井近くの防犯カメラと、その下の棚（録画機3台と小さなモニター） */}
      {/* 字幕（F-105）の帯にかからないよう、棚は目の高さ、カメラは天井の近く */}
      <group scale={1.3}><BoxCam position={[-5.97 / 1.3, 3.2 / 1.3, -11.35 / 1.3]} rotY={-0.75} tilt={-0.42} /></group>
      <WallShelf014 position={[-6, 0, -10.55]} len={1.5} ys={[1.6, 2.05]} />
      <Vcr014 position={[-5.75, 1.618, -11.05]} />
      <Vcr014 position={[-5.75, 1.618, -10.56]} />
      <Vcr014 position={[-5.75, 1.618, -10.07]} />
      <SmallCrt014 position={[-5.72, 2.068, -10.85]} />
      <Vcr014 position={[-5.75, 2.068, -10.3]} />
      {/* 蛍光灯（夜は2つだけ） */}
      <CeilingLights y={LOBBY_H - 0.02} xs={[-2.8, 2.8]} zs={night ? [] : [-1.5, -5.5, -9.5]} w={0.55} d={1.25} glow={1.3} />
      {night ? <CeilingLights y={LOBBY_H - 0.02} xs={[-2.8]} zs={[-9.5]} w={0.55} d={1.25} glow={1.3} /> : null}
      {night ? <CeilingLights y={LOBBY_H - 0.02} xs={[2.8]} zs={[-1.5]} w={0.55} d={1.25} glow={1.3} /> : null}
      {night ? <CeilingLights y={LOBBY_H - 0.02} xs={[-2.8, 2.8]} zs={[-5.5]} w={0.55} d={1.25} glow={0.08} /> : null}
      {night ? <CeilingLights y={LOBBY_H - 0.02} xs={[2.8]} zs={[-9.5]} w={0.55} d={1.25} glow={0.08} /> : null}
      {night ? <CeilingLights y={LOBBY_H - 0.02} xs={[-2.8]} zs={[-1.5]} w={0.55} d={1.25} glow={0.08} /> : null}
      {lights.map((p, k) => <pointLight key={k} position={[p[0], p[1] - 0.4, p[2]]} intensity={night ? 7 : 6.5} distance={13} decay={1.5} color="#eef3e4" />)}
      {/* 夜：左の奥の隅（棚と防犯カメラ）が暗く沈まないよう、弱い灯り */}
      {night ? <pointLight position={[-4.2, 2.8, -9.6]} intensity={2.4} distance={4.5} decay={1.6} color="#eef3e4" /> : null}
    </group>
  );
};

/* ---------- 長い通路（x -1.6〜1.6、z 3〜-40、高さ 3.0m） ---------- */

const HALL_H = 3.0;

const Corridor014: React.FC<{ night: boolean; chair?: boolean }> = ({ night, chair = false }) => {
  const floor = useMemo(() => {
    const t = floorTex014("hall", "#8a8780", 4).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 12); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.04 });
  }, []);
  const line = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b39c4e", roughness: 0.75 }), []);
  const zs = [0, -4, -8, -12, -16, -20, -24, -28, -32, -36];
  const on = (k: number) => !night || k % 3 === 1;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -18.5]} material={floor} receiveShadow><planeGeometry args={[3.2, 43]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H, -18.5]}><planeGeometry args={[3.2, 43]} /><meshStandardMaterial color="#b0ada4" roughness={0.95} /></mesh>
      {/* 歩く所の黄色い線（両わき、太め） */}
      {[-1.25, 1.25].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, -18.5]} material={line}><planeGeometry args={[0.1, 43]} /></mesh>)}
      <PaintedWall014 position={[-1.6, 0, -18.5]} rotY={Math.PI / 2} len={43} h={HALL_H} upper="#c6c1b3" lower="#7a8086" />
      <PaintedWall014 position={[1.6, 0, -18.5]} rotY={-Math.PI / 2} len={43} h={HALL_H} upper="#c6c1b3" lower="#7a8086" />
      <PaintedWall014 position={[0, 0, -40]} len={3.2} h={HALL_H} upper="#c6c1b3" lower="#7a8086" />
      <PaintedWall014 position={[0, 0, 3]} rotY={Math.PI} len={3.2} h={HALL_H} />
      {/* 両わきの鉄の扉と、奥の両開きの扉 */}
      {[-6, -18, -30].map((z) => <SteelDoor014 key={`l${z}`} position={[-1.6, 0, z]} rotY={Math.PI / 2} />)}
      {[-11, -24].map((z) => <SteelDoor014 key={`r${z}`} position={[1.6, 0, z]} rotY={-Math.PI / 2} />)}
      <SteelDoor014 position={[-0.52, 0, -40]} />
      <SteelDoor014 position={[0.52, 0, -40]} />
      {/* 右の天井ぎわの配管 */}
      <mesh position={[1.45, 2.78, -18.5]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.045, 0.045, 43, 10]} /><meshStandardMaterial color="#8a8e90" roughness={0.5} metalness={0.4} /></mesh>
      {/* 蛍光灯（夜は3つに1つ） */}
      {zs.map((z, k) => <CeilingLights key={z} y={HALL_H - 0.02} xs={[0]} zs={[z]} w={0.36} d={1.5} glow={on(k) ? 1.25 : 0.06} />)}
      {zs.filter((_, k) => (night ? k % 3 === 1 : k % 2 === 0)).map((z) => (
        <pointLight key={z} position={[0, HALL_H - 0.35, z]} intensity={night ? 5 : 5.5} distance={night ? 9 : 11} decay={1.5} color="#eef3e4" />
      ))}
      {/* d：左の壁ぎわの空の椅子（2つ目の灯りの下より少し手前。街灯の真下にしない） */}
      {chair ? <Chair014 position={[-1.3, 0, -4.9]} rotY={0} /> : null}
    </group>
  );
};

/* ---------- 車庫（x -16〜16、z -18〜6、高さ 6.5m） ---------- */

/** 無地の灰色の箱型の装甲車（1990年代の形。運転席の後ろに箱の荷室。ロゴ・文字・塗り分けなし）。前は +z、後ろの端が z=0 */
const ArmoredTruck014: React.FC<{ position: V3; rotationY?: number }> = ({ position, rotationY = 0 }) => {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#838990", roughness: 0.5, metalness: 0.25 }), []);
  const seam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b6066", roughness: 0.6, metalness: 0.2 }), []);
  // 窓（つやを強くすると蛍光灯が白く映り込み、前照灯が点いて見えたので、つやを抑える）
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a3038", roughness: 0.35, metalness: 0.3 }), []);
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c1d1f", roughness: 0.7 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#121212", roughness: 0.9 }), []);
  const hub = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8c8e", roughness: 0.4, metalness: 0.6 }), []);
  // 前照灯のガラス（点けない。白くつやを出すと点いて見えたので、灰色でつやを抑える）
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8e8d88", roughness: 0.42, metalness: 0.15 }), []);
  const BL = 4.2, BW = 2.4, BY0 = 0.95, BH = 2.2;
  const wheel = (x: number, z: number, k: string, dual = false) => (
    <group key={k} position={[x, 0.48, z]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={tire} castShadow><cylinderGeometry args={[0.48, 0.48, dual ? 0.56 : 0.3, 24]} /></mesh>
      <mesh position={[Math.sign(x) * (dual ? 0.285 : 0.155), 0, 0]} rotation={[0, 0, Math.PI / 2]} material={hub}><cylinderGeometry args={[0.24, 0.24, 0.02, 20]} /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* 荷室（箱）と屋根の縁 */}
      <mesh position={[0, BY0 + BH / 2, BL / 2]} material={paint} castShadow receiveShadow><boxGeometry args={[BW, BH, BL]} /></mesh>
      <mesh position={[0, BY0 + BH + 0.05, BL / 2]} material={paint} castShadow><boxGeometry args={[BW - 0.12, 0.1, BL - 0.12]} /></mesh>
      <mesh position={[0, BY0 + BH + 0.16, BL * 0.62]} material={seam}><boxGeometry args={[0.7, 0.12, 0.7]} /></mesh>
      {/* 荷室の横の小さな厚い窓（左右2つずつ） */}
      {[-1, 1].flatMap((s) => [1.2, 3.1].map((z) => <mesh key={`${s}${z}`} position={[s * (BW / 2 + 0.006), 2.55, z]} rotation={[0, s * Math.PI / 2, 0]} material={glass}><planeGeometry args={[0.4, 0.24]} /></mesh>))}
      {/* 右の横の扉の継ぎ目（太めの暗い線） */}
      {[[2.7, 0.04, 1.85], [3.6, 0.04, 1.85]].map(([z, w, h], k) => <mesh key={k} position={[BW / 2 + 0.008, BY0 + 0.15 + h / 2, z]} rotation={[0, Math.PI / 2, 0]} material={seam}><planeGeometry args={[w, h]} /></mesh>)}
      <mesh position={[BW / 2 + 0.008, BY0 + 2.02, 3.15]} rotation={[0, Math.PI / 2, 0]} material={seam}><planeGeometry args={[0.94, 0.04]} /></mesh>
      {/* 後ろの観音扉の継ぎ目と取っ手、バンパー */}
      <mesh position={[0, BY0 + BH / 2, -0.008]} rotation={[0, Math.PI, 0]} material={seam}><planeGeometry args={[0.04, BH - 0.2]} /></mesh>
      {[-0.22, 0.22].map((x) => <mesh key={x} position={[x, BY0 + 1.0, -0.03]} material={black}><boxGeometry args={[0.06, 0.2, 0.04]} /></mesh>)}
      <mesh position={[0, BY0 - 0.18, -0.08]} material={black}><boxGeometry args={[BW, 0.18, 0.18]} /></mesh>
      {/* 荷室の下の台枠 */}
      <mesh position={[0, BY0 - 0.2, BL / 2 + 0.8]} material={black}><boxGeometry args={[1.1, 0.3, BL + 2.0]} /></mesh>
      {/* 運転席（前は +z） */}
      <group position={[0, 0, BL + 0.05]}>
        <mesh position={[0, 1.8, 0.68]} material={paint} castShadow receiveShadow><boxGeometry args={[2.3, 1.8, 1.36]} /></mesh>
        {/* 前の窓（少し寝かせる）と横の窓 */}
        <mesh position={[0, 2.25, 1.372]} rotation={[-0.12, 0, 0]} material={glass}><planeGeometry args={[1.95, 0.62]} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 1.156, 2.2, 0.75]} rotation={[0, s * Math.PI / 2, 0]} material={glass}><planeGeometry args={[0.75, 0.5]} /></mesh>)}
        {/* 運転席の扉の継ぎ目 */}
        {[-1, 1].map((s) => <mesh key={`d${s}`} position={[s * 1.157, 1.55, 0.2]} rotation={[0, s * Math.PI / 2, 0]} material={seam}><planeGeometry args={[0.04, 1.3]} /></mesh>)}
        {/* ボンネット */}
        <mesh position={[0, 1.33, 1.85]} material={paint} castShadow receiveShadow><boxGeometry args={[2.1, 0.86, 1.0]} /></mesh>
        <mesh position={[0, 1.775, 1.85]} material={paint}><boxGeometry args={[2.0, 0.03, 0.96]} /></mesh>
        {/* 前の格子（暗い板と、太い横の桟）と丸い前照灯（点けない） */}
        <mesh position={[0, 1.3, 2.355]} material={black}><boxGeometry args={[1.2, 0.5, 0.02]} /></mesh>
        {[1.18, 1.3, 1.42].map((y) => <mesh key={y} position={[0, y, 2.37]} material={seam}><boxGeometry args={[1.16, 0.05, 0.02]} /></mesh>)}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * 0.82, 1.32, 2.36]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={seam}><cylinderGeometry args={[0.14, 0.14, 0.04, 20]} /></mesh>
            <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]} material={lamp}><cylinderGeometry args={[0.11, 0.11, 0.01, 20]} /></mesh>
          </group>
        ))}
        {/* 前のバンパー */}
        <mesh position={[0, 0.78, 2.45]} material={black} castShadow><boxGeometry args={[2.3, 0.24, 0.2]} /></mesh>
        {/* 前輪の上の泥よけ */}
        {[-1, 1].map((s) => <mesh key={`f${s}`} position={[s * 1.06, 0.98, 1.75]} material={black}><boxGeometry args={[0.22, 0.12, 1.1]} /></mesh>)}
        {/* 横の鏡（腕と箱） */}
        {[-1, 1].map((s) => (
          <group key={`m${s}`} position={[s * 1.28, 2.15, 1.25]}>
            <mesh material={black}><boxGeometry args={[0.06, 0.34, 0.14]} /></mesh>
            <mesh position={[-s * 0.08, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={black}><cylinderGeometry args={[0.015, 0.015, 0.16, 8]} /></mesh>
          </group>
        ))}
      </group>
      {/* 車輪（前は1つずつ、後ろは2つずつ） */}
      {wheel(1.02, BL + 1.85, "fr")}
      {wheel(-1.02, BL + 1.85, "fl")}
      {wheel(0.98, 1.1, "rr", true)}
      {wheel(-0.98, 1.1, "rl", true)}
    </group>
  );
};

/** 壁の赤い消火器（壁は -x の側。掛け金と黒い管と取っ手）。赤は物の色だけ（光は出さない） */
const Extinguisher014: React.FC<{ position: V3 }> = ({ position }) => {
  const red = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a52a22", roughness: 0.35, metalness: 0.15 }), []);
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.6 }), []);
  return (
    <group position={position}>
      {/* 壁の掛け金 */}
      <mesh position={[0.02, 0.62, 0]} material={black}><boxGeometry args={[0.04, 0.1, 0.12]} /></mesh>
      {/* 本体（下の端が y=0） */}
      <mesh position={[0.13, 0.27, 0]} material={red} castShadow><cylinderGeometry args={[0.085, 0.085, 0.54, 22]} /></mesh>
      <mesh position={[0.13, 0.54, 0]} material={red}><sphereGeometry args={[0.085, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
      {/* 頭の金具と取っ手 */}
      <mesh position={[0.13, 0.66, 0]} material={black}><cylinderGeometry args={[0.03, 0.035, 0.08, 12]} /></mesh>
      <mesh position={[0.13, 0.72, 0.03]} rotation={[0.2, 0, 0]} material={black}><boxGeometry args={[0.03, 0.02, 0.16]} /></mesh>
      {/* 首に下げた点検の札（白い厚紙。文字なし） */}
      <mesh position={[0.225, 0.56, -0.02]} rotation={[0, Math.PI / 2, 0.08]}><planeGeometry args={[0.055, 0.1]} /><meshStandardMaterial color="#e6e2cf" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      {/* 黒い管（本体の横を下へ） */}
      <mesh position={[0.13, 0.42, 0.1]} material={black}><cylinderGeometry args={[0.014, 0.014, 0.42, 8]} /></mesh>
      <mesh position={[0.13, 0.2, 0.1]} material={black}><cylinderGeometry args={[0.022, 0.018, 0.06, 8]} /></mesh>
    </group>
  );
};

/** 壁のクリップボード（壁は -x の側。掛け金に吊った茶色の板と、白い紙。紙の線は読めない太い灰色の帯） */
const Clipboard014: React.FC<{ position: V3 }> = ({ position }) => {
  const paper = useMemo(() => canvasTex("clip014", 64, 96, (c) => {
    c.fillStyle = "#e8e6de"; c.fillRect(0, 0, 64, 96);
    for (let y = 22; y < 90; y += 9) { c.fillStyle = "rgba(90,90,96,0.35)"; c.fillRect(8, y, 30 + random(`cl${y}`) * 18, 3); }
    c.fillStyle = "rgba(90,90,96,0.5)"; c.fillRect(8, 10, 40, 5);
  }), []);
  return (
    <group position={position}>
      <mesh position={[0.012, 0, 0]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[0.23, 0.32, 0.008]} /><meshStandardMaterial color="#7c5e3e" roughness={0.7} /></mesh>
      <mesh position={[0.018, -0.015, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.21, 0.27]} /><meshStandardMaterial map={paper} roughness={0.9} /></mesh>
      <mesh position={[0.024, 0.14, 0]}><boxGeometry args={[0.018, 0.035, 0.1]} /><meshStandardMaterial color="#9a9ca0" roughness={0.35} metalness={0.7} /></mesh>
      {/* 吊る釘 */}
      <mesh position={[0.01, 0.18, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.03, 6]} /><meshStandardMaterial color="#555" metalness={0.6} roughness={0.4} /></mesh>
    </group>
  );
};

const GARAGE_H = 6.5;

const Garage014: React.FC<{ dusk: boolean; frontWall: boolean }> = ({ dusk, frontWall }) => {
  const floor = useMemo(() => {
    const t = floorTex014("garage", "#86837c", 18).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.72, metalness: 0.03 });
  }, []);
  const panel = (key: string, w: number) => {
    const t = paintTex014(key, "#b4aea2").clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, 3); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  };
  const backMat = useMemo(() => panel("gb", 32), []);
  const sideMat = useMemo(() => panel("gs", 24), []);
  const line = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b49c4c", roughness: 0.75 }), []);
  const beam = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5c6064", roughness: 0.6, metalness: 0.4 }), []);
  const roll = useMemo(() => {
    const t = canvasTex("roll014b", 128, 256, (c) => {
      c.fillStyle = "#858a8e"; c.fillRect(0, 0, 128, 256);
      for (let y = 0; y < 256; y += 22) { c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(0, y, 128, 3); c.fillStyle = "rgba(255,255,255,0.07)"; c.fillRect(0, y + 3, 128, 3); }
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, metalness: 0.3 });
  }, []);
  const glow = dusk ? 0.85 : 1.25;
  const fixtures: [number, number][] = [];
  for (const x of [-8, 0, 8]) for (const z of [-13, -7, -1]) fixtures.push([x, z]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} material={floor} receiveShadow><planeGeometry args={[32, 24]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, GARAGE_H, -6]}><planeGeometry args={[32, 24]} /><meshStandardMaterial color="#8c8b86" roughness={0.95} /></mesh>
      {/* 壁（奥・左右。手前は frontWall のときだけ：夕方の角度では日を入れるため描かない） */}
      <mesh position={[0, GARAGE_H / 2, -18]} material={backMat} receiveShadow><planeGeometry args={[32, GARAGE_H]} /></mesh>
      <mesh position={[-16, GARAGE_H / 2, -6]} rotation={[0, Math.PI / 2, 0]} material={sideMat} receiveShadow><planeGeometry args={[24, GARAGE_H]} /></mesh>
      <mesh position={[16, GARAGE_H / 2, -6]} rotation={[0, -Math.PI / 2, 0]} material={sideMat} receiveShadow><planeGeometry args={[24, GARAGE_H]} /></mesh>
      {/* 壁の腰の濃い帯（壁から 2cm 前） */}
      <mesh position={[0, 0.6, -17.98]}><planeGeometry args={[32, 1.2]} /><meshStandardMaterial color="#6e7378" roughness={0.85} /></mesh>
      <mesh position={[-15.98, 0.6, -6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[24, 1.2]} /><meshStandardMaterial color="#6e7378" roughness={0.85} /></mesh>
      <mesh position={[15.98, 0.6, -6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[24, 1.2]} /><meshStandardMaterial color="#6e7378" roughness={0.85} /></mesh>
      {/* 高い所の明かり取り（すりガラスの帯。昼はうっすら明るい） */}
      {[-10, 0, 10].map((x) => <mesh key={x} position={[x, 5.4, -17.97]}><planeGeometry args={[6, 0.8]} /><meshStandardMaterial color="#8a9098" emissive={dusk ? "#d8a878" : "#d8e0e8"} emissiveIntensity={dusk ? 0.35 : 0.55} roughness={0.5} /></mesh>)}
      {frontWall ? (
        <group>
          <mesh position={[0, GARAGE_H / 2, 6]} rotation={[0, Math.PI, 0]} material={sideMat}><planeGeometry args={[32, GARAGE_H]} /></mesh>
          {[-6.4, 0, 6.4].map((x) => <mesh key={x} position={[x, 2.2, 5.97]} rotation={[0, Math.PI, 0]} material={roll}><planeGeometry args={[3.6, 4.4]} /></mesh>)}
        </group>
      ) : null}
      {/* 屋根の梁（横向き、太め） */}
      {[-15, -9, -3, 3].map((z) => <mesh key={z} position={[0, GARAGE_H - 0.25, z]} material={beam}><boxGeometry args={[32, 0.45, 0.22]} /></mesh>)}
      {/* 駐める所の黄色い線と、左の壁ぞいの歩く所の線 */}
      {[-9.6, -3.2, 3.2, 9.6].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.004, -8.5]} material={line}><planeGeometry args={[0.12, 11]} /></mesh>)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-14.6, 0.004, -6]} material={line}><planeGeometry args={[0.12, 23]} /></mesh>
      {/* 吊った蛍光灯（長い箱。下の面が光る） */}
      {fixtures.map(([x, z]) => (
        <group key={`${x}${z}`}>
          <mesh position={[x, 5.25, z]}><boxGeometry args={[0.36, 0.12, 2.6]} /><meshStandardMaterial color="#c8c6c0" roughness={0.6} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[x, 5.65, z + s * 1.0]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#555" /></mesh>)}
        </group>
      ))}
      <CeilingLights y={5.185} xs={[-8, 0, 8]} zs={[-13, -7, -1]} w={0.3} d={2.5} glow={glow} />
      {[[-8, -10], [8, -10], [0, -4], [-8, 1], [8, 1]].map(([x, z], k) => (
        <pointLight key={k} position={[x, 4.9, z]} intensity={dusk ? 9 : 16} distance={20} decay={1.4} color="#eef3e4" />
      ))}
      {/* 左の壁の、赤い消火器とクリップボード。壁の工具箱（灰色）とロッカー */}
      <Extinguisher014 position={[-16, 0.75, -4.0]} />
      <Clipboard014 position={[-16, 1.45, -3.4]} />
      <Locker014 position={[-15.72, 0, -9.5]} />
      <Locker014 position={[-15.72, 0, -10.5]} />
      <mesh position={[-15.6, 0.55, -7.3]} castShadow><boxGeometry args={[0.7, 1.1, 1.4]} /><meshStandardMaterial color="#5e646a" roughness={0.55} metalness={0.3} /></mesh>
      {/* 装甲車3台（前は +z） */}
      {[-6.4, 0, 6.4].map((x) => <ArmoredTruck014 key={x} position={[x, 0, -14.2]} />)}
    </group>
  );
};

/* ---------- 場面 ---------- */

export const InsertDepotInside014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夜明けの扉の前の空のカート2台：広間の手前から扉へゆっくり（前へ約0.8m）
    a: [{ pos: [0.5, 1.65, -2.2], target: [0, 1.25, -12], fov: 46 }, { pos: [0.5, 1.62, -3.0], target: [0, 1.2, -12], fov: 46 }],
    // 札束を積んだカートを左の斜め前から（扉が奥に）
    b: [{ pos: [-3.3, 1.6, -5.6], target: [0.2, 0.85, -9.9], fov: 40 }, { pos: [-3.3, 1.6, -5.6], target: [0.2, 0.85, -9.9], fov: 40 }],
    // 昼の通路を奥へ歩く後ろ姿（通路の手前から、ふつうの目の高さ）
    c: [{ pos: [0.25, 1.62, 2.4], target: [0, 1.25, -30], fov: 42 }, { pos: [0.25, 1.62, 2.4], target: [0, 1.25, -30], fov: 42 }],
    // 夜のだれもいない通路と、壁ぎわの空の椅子（右の壁寄りから斜めに）
    d: [{ pos: [1.05, 1.5, 1.6], target: [-1.0, 0.75, -10], fov: 42 }, { pos: [1.05, 1.5, 1.6], target: [-1.0, 0.75, -10], fov: 42 }],
    // 夜、左の奥の隅の防犯カメラと棚の録画機を、少し下から
    e: [{ pos: [-3.2, 1.8, -8.85], target: [-5.85, 2.3, -10.9], fov: 46 }, { pos: [-3.2, 1.8, -8.85], target: [-5.85, 2.3, -10.9], fov: 46 }],
    // 夜明けに閉まった扉の前の空のカート1台を、床に近い所から（右の斜め前）
    f: [{ pos: [1.9, 0.45, -6.4], target: [-0.1, 1.05, -11.2], fov: 44 }, { pos: [1.9, 0.45, -6.4], target: [-0.1, 1.05, -11.2], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const hall = variant === "c" || variant === "d";
  const night = variant === "d" || variant === "e";
  // c：奥へ歩く（毎秒0.98m、rate 0.85。z -5.5 から）
  const walk = (s: number): V3 => [0.05, 0, -5.5 - s * 0.98];
  return (
    <Stage fog={hall ? 0.012 : 0.008} exposure={night ? 1.05 : 1.12} bg="#22231f" hemi={["#c8ccc4", "#2a2824", night ? 0.42 : 0.7]} bloom={0.2}>
      <Cam006 from={from} to={to} near={0.05} far={80} />
      {hall ? <Corridor014 night={night} chair={variant === "d"} /> : <VaultLobby014 night={night} />}
      {/* a：扉の前の空のカート2台 */}
      {variant === "a" ? (
        <>
          <ShelfCart014 position={[-1.35, 0, -8.2]} rotY={Math.PI / 2 + 0.12} />
          <ShelfCart014 position={[1.25, 0, -8.5]} rotY={Math.PI / 2 - 0.2} />
        </>
      ) : null}
      {/* b：札束を積んだカート（扉の前の黄色い区画の手前） */}
      {variant === "b" ? <ShelfCart014 position={[0.2, 0, -8.6]} rotY={Math.PI / 2 + 0.35} load /> : null}
      {/* f：空のカートが1台だけ */}
      {variant === "f" ? <ShelfCart014 position={[0.4, 0, -9.0]} rotY={Math.PI / 2 - 0.3} /> : null}
      {variant === "c" ? <Figure clip="Walk_Loop" rate={0.85} path={() => walk(t)} rotationY={Math.PI} build={PACE_97} glasses={false} /> : null}
    </Stage>
  );
};

export const InsertDepotGarage014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 昼の車庫に並ぶ装甲車3台を、手前の右寄りから少し高く
    a: [{ pos: [7.0, 2.3, 0.8], target: [-1.8, 1.4, -11.2], fov: 44 }, { pos: [7.0, 2.3, 0.8], target: [-1.8, 1.4, -11.2], fov: 44 }],
    // 左の壁ぞいの通路、消火器の前に立つ後ろ姿（右の後ろから）
    b: [{ pos: [-12.0, 1.7, 1.2], target: [-15.8, 1.2, -4.6], fov: 38 }, { pos: [-12.0, 1.7, 1.2], target: [-15.8, 1.2, -4.6], fov: 38 }],
    // 夕方、真ん中の装甲車の前（ボンネットと右の前輪）に寄る
    c: [{ pos: [2.3, 1.1, -4.9], target: [0.4, 1.05, -8.6], fov: 40 }, { pos: [2.3, 1.1, -4.9], target: [0.4, 1.05, -8.6], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const dusk = variant === "c";
  return (
    <Stage fog={0.006} exposure={dusk ? 1.08 : 1.1} bg="#2a2a28" hemi={dusk ? ["#d8c4b0", "#2a2420", 0.5] : ["#d0d4cc", "#2c2a26", 0.75]} bloom={0.2}>
      <Cam006 from={from} to={to} near={0.05} far={120} />
      {/* 夕方：開いた扉（手前、+z）から低い日が差し込む */}
      {dusk ? (
        <directionalLight position={[-40, 9, 60]} intensity={2.6} color="#ffb070" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} shadow-camera-far={200} />
      ) : null}
      <Garage014 dusk={dusk} frontWall={!dusk} />
      {variant === "b" ? <Figure clip="Idle_Loop" position={[-14.75, 0, -3.4]} rotationY={-2.06} build={PACE_97} glasses={false} /> : null}
    </Stage>
  );
};
