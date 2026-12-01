/**
 * 010 偽装誘拐（2016年、カリフォルニア州レディング）のイメージ映像：部屋の中の場面。
 * 一覧と角度は episodes/010-papini/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   interview_room（2020年8月、保安官事務所の事情聴取の部屋。窓なし、塗ったブロックの壁、蛍光灯）
 *     a 戸口から。机に向かって座る本人のシルエット（顔なし、遠目）。向かいの椅子は空いている
 *     b 机の上の閉じたファイルと紙コップ、ペン          c 机の上に、裏返しの写真と書類が並ぶ
 *     d 机から少し引かれた、空いた椅子                  e 壁の時計と、閉じた扉
 *     f 部屋の外の廊下から、閉じた扉の小窓にもれる明かり  g 机の上の写真を真上から。1枚ずつ表に返される（中身はぼけて見えない）
 *     h 机をはさんだ2つの椅子を、横から低く。暖かい光が壁に
 *   gov_hall（役所の廊下。sheriff_office d と redding_town c はこの場面を角度で呼ぶ）
 *     sheriff_office d  廊下の窓から見る、昼の駐車場と乾いた丘     redding_town c  資料の箱を載せた台車
 *   sketch_desk  a 似顔絵の担当者の机（白い紙と鉛筆、鉛筆を持つ手元だけ。紙に顔は描かない）  b 掲示板の手配書（遠目、顔・文字は読めない）
 *   dna_lab（2020年、州の鑑識の研究所）
 *     a 試験管の列と、手袋をした手元   b 機械の画面の灰色の光   c 閉じた報告書のファイル   d 照合の結果の紙が機械から出てくる
 *     f 台の上の封をした証拠の紙袋（文字なし。手元は描かない：手袋の形が風船に見えた）   g パソコンの画面に家系図のような灰色の線（文字・名前なし。カメラは止める）
 *   prepaid_phone  a 昼の室内で、手に持った折りたたみの携帯電話の画面が光る（手元だけ）
 *   costa_window（ありふれた部屋。家の中が分かる物は描かない）  a 室内から、閉じたブラインドの窓（昼）  c 家具のない部屋と、閉じたブラインドの窓
 * 文字・数字・紋章・ロゴは描かない。人物は本人のシルエットだけ（interview_room a）。刑事・夫は描かない。
 * チラつき対策：カメラはゆっくり前後に寄るだけ。ブラインドの羽根の並びが映る角度はカメラを止める（細かい横の並びは画素と干渉する）。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { BrickMaterial, CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { PAPINI_20, SEAT_OFFSET } from "./People010";
import { CeilingLights, FileBox, PaperStack } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { FlipPhone, Forearm, Sedan06 } from "./Scenes011b";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const pick = (cams: Record<string, [CamKey, CamKey]>, variant: string, def: string) => cams[variant] ?? cams[def];

/* ---------- 共通の小物 ---------- */

/** 事務の椅子（座面の高さ 0.54m。前が +z。Sitting_Idle_Loop の人物は、椅子の位置から前へ 0.1m に置く：009 と同じ） */
export const OfficeChair: React.FC<{ position: V3; rotY?: number; color?: string }> = ({ position, rotY = 0, color = "#2c2e33" }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.7 }), [color]);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a7c80", roughness: 0.45, metalness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.505, 0.02]} material={mat} castShadow><boxGeometry args={[0.48, 0.07, 0.46]} /></mesh>
      <mesh position={[0, 0.82, -0.22]} rotation={[-0.12, 0, 0]} material={mat} castShadow><boxGeometry args={[0.46, 0.5, 0.06]} /></mesh>
      {/* 4本脚（太め：細い棒は遠くでチラつく） */}
      {[[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.2], [0.2, 0.2]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.24, z]} material={metal}><cylinderGeometry args={[0.018, 0.018, 0.48, 8]} /></mesh>
      ))}
    </group>
  );
};

/** 机（天板は明るい木目調の板、脚は金属）。天板の上面の高さ 0.76m */
const Table: React.FC<{ position: V3; w?: number; d?: number; top?: string }> = ({ position, w = 1.6, d = 0.8, top = "#b4a68e" }) => {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5c60", roughness: 0.5, metalness: 0.5 }), []);
  return (
    <group position={position}>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.04, d]} /><meshStandardMaterial color={top} roughness={0.55} /></mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], k) => (
        <mesh key={k} position={[sx * (w / 2 - 0.06), 0.36, sz * (d / 2 - 0.06)]} material={metal}><cylinderGeometry args={[0.022, 0.022, 0.72, 8]} /></mesh>
      ))}
    </group>
  );
};

/** 紙コップ（白、上が広い） */
const PaperCup: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.055, 0]} castShadow><cylinderGeometry args={[0.042, 0.032, 0.11, 20, 1, true]} /><meshStandardMaterial color="#e8e4da" roughness={0.6} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.032, 20]} /><meshStandardMaterial color="#d8d2c6" roughness={0.6} /></mesh>
  </group>
);

/** ペン（太めの軸。文字なし） */
const Pen: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.006, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.0055, 0.0055, 0.14, 10]} /><meshStandardMaterial color="#1c2a4a" roughness={0.4} /></mesh>
    <mesh position={[0.074, 0.006, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.0055, 0.014, 10]} /><meshStandardMaterial color="#c8c8c4" roughness={0.3} metalness={0.5} /></mesh>
  </group>
);

/** 閉じたファイル（厚紙の書類ばさみ。文字なし） */
const Folder: React.FC<{ position: V3; rotY?: number; color?: string; thick?: number }> = ({ position, rotY = 0, color = "#c9b07a", thick = 0.018 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, thick / 2, 0]} castShadow><boxGeometry args={[0.24, thick, 0.31]} /><meshStandardMaterial color="#efece4" roughness={0.8} /></mesh>
    <mesh position={[0, thick + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.245, 0.315]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
    {/* 見出しの耳（文字なし） */}
    <mesh position={[-0.06, thick + 0.001, -0.162]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.08, 0.018]} /><meshStandardMaterial color={color} roughness={0.85} /></mesh>
  </group>
);

/** ぼけた写真の表（中身は分からない。色のにじみだけ） */
const photoFaceTex = (seed: number) =>
  canvasTex(`photoface010-${seed}`, 128, 160, (c) => {
    // 裏（白）と表の明るさの差を小さくする（返すときに明暗が反転して、チラつきと判定された）
    const base = ["#cbc4b4", "#c2c6ca", "#d0c6b6", "#c0c4b6", "#cac2b6"][seed % 5];
    c.fillStyle = base; c.fillRect(0, 0, 128, 160);
    c.filter = "blur(14px)";
    for (let k = 0; k < 6; k++) {
      const v = random(`pf${seed}-${k}`);
      c.fillStyle = `rgba(${185 + Math.floor(v * 50)},${178 + Math.floor(v * 45)},${160 + Math.floor(v * 40)},0.7)`;
      c.fillRect(10 + random(`px${seed}-${k}`) * 90, 10 + random(`py${seed}-${k}`) * 120, 40, 50);
    }
    c.filter = "none";
    // 白い縁
    c.strokeStyle = "#f2efe8"; c.lineWidth = 10; c.strokeRect(0, 0, 128, 160);
  });

/** 写真1枚（10×12.5cm）。flip 0 で裏（白）、1 で表（ぼけた中身）。縦の向きは z。
 *  表に返すのは、回転させずに表の絵をゆっくり重ねて出す（回すと面の明暗が反転して、チラつきと判定された：g で32コマ→6コマ） */
const Photo: React.FC<{ position: V3; rotY?: number; flip?: number; seed: number }> = ({ position, rotY = 0, flip = 0, seed }) => {
  const face = photoFaceTex(seed);
  return (
    <group position={[position[0], position[1] + 0.002, position[2]]} rotation={[0, rotY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.1, 0.125]} /><meshStandardMaterial color="#ece9e2" roughness={0.7} /></mesh>
      {flip > 0 ? (
        <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.1, 0.125]} /><meshStandardMaterial map={face} roughness={0.5} transparent opacity={flip} depthWrite={false} /></mesh>
      ) : null}
    </group>
  );
};

/** 手袋をした手元（青い手袋と白衣の袖）。原点は手首、腕は -z 方向へ */
const GlovedHand: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => {
  const glove = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a7ab8", roughness: 0.55 }), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.055, 0.4, 14]} /><meshStandardMaterial color="#e6e6e2" roughness={0.85} /></mesh>
      {/* 手のひら（平たい）と、少し曲げた4本の指、親指（丸い塊だけだと風船に見えた：2026-12-01） */}
      <mesh position={[0, 0, 0.04]} scale={[1, 0.42, 1.1]} material={glove} castShadow><sphereGeometry args={[0.046, 16, 12]} /></mesh>
      {[-0.027, -0.009, 0.009, 0.027].map((x, k) => (
        <mesh key={x} position={[x, -0.008, 0.1 + (k === 1 || k === 2 ? 0.006 : 0)]} rotation={[Math.PI / 2 + 0.35, 0, 0]} material={glove} castShadow>
          <capsuleGeometry args={[0.0095, 0.045 + (k === 1 || k === 2 ? 0.008 : 0), 4, 8]} />
        </mesh>
      ))}
      <mesh position={[-0.05, -0.004, 0.045]} rotation={[Math.PI / 2, 0, 0.7]} material={glove} castShadow><capsuleGeometry args={[0.011, 0.035, 4, 8]} /></mesh>
    </group>
  );
};

/** 時計（白い文字盤に太い目盛り。数字は描かない）。壁に掛ける。針は太く、長針だけゆっくり進む */
const WallClock: React.FC<{ position: V3; rotY?: number; minute?: number }> = ({ position, rotY = 0, minute = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.17, 0.17, 0.04, 40]} /><meshStandardMaterial color="#2a2a2c" roughness={0.5} /></mesh>
    <mesh position={[0, 0, 0.021]}><circleGeometry args={[0.15, 40]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
    {Array.from({ length: 12 }, (_, k) => (
      <mesh key={k} position={[Math.sin((k / 12) * Math.PI * 2) * 0.125, Math.cos((k / 12) * Math.PI * 2) * 0.125, 0.023]} rotation={[0, 0, -(k / 12) * Math.PI * 2]}>
        <planeGeometry args={[0.012, k % 3 === 0 ? 0.035 : 0.022]} /><meshStandardMaterial color="#2a2a2c" />
      </mesh>
    ))}
    {/* 短針（4時ごろ）と長針 */}
    <mesh position={[0, 0, 0.026]} rotation={[0, 0, -2.2]}><planeGeometry args={[0.014, 0.16]} /><meshStandardMaterial color="#1a1a1c" /></mesh>
    <mesh position={[0, 0, 0.028]} rotation={[0, 0, -minute * Math.PI * 2]}>
      <group position={[0, 0.05, 0]}><mesh><planeGeometry args={[0.01, 0.12]} /><meshStandardMaterial color="#1a1a1c" /></mesh></group>
    </mesh>
    <mesh position={[0, 0, 0.03]}><circleGeometry args={[0.012, 16]} /><meshStandardMaterial color="#1a1a1c" /></mesh>
  </group>
);

/** 扉（木目調の板、細長い小窓、取っ手）。前が +z。window は小窓の明るさ（廊下の光） */
const Door: React.FC<{ position: V3; rotY?: number; window?: number; color?: string }> = ({ position, rotY = 0, window = 0.15, color = "#8c7a62" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* 枠（扉より少し後ろ。同じ深さに重ねない：F-001） */}
    <mesh position={[0, 1.06, -0.01]}><planeGeometry args={[1.04, 2.16]} /><meshStandardMaterial color="#6a6c70" roughness={0.5} metalness={0.3} /></mesh>
    <mesh position={[0, 1.03, 0.0]}><planeGeometry args={[0.9, 2.04]} /><meshStandardMaterial color={color} roughness={0.6} /></mesh>
    <mesh position={[0.22, 1.45, 0.006]}><planeGeometry args={[0.14, 0.42]} /><meshStandardMaterial color="#20242a" emissive="#e8eef2" emissiveIntensity={window} roughness={0.2} /></mesh>
    <mesh position={[-0.34, 1.02, 0.04]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.018, 0.018, 0.13, 10]} /><meshStandardMaterial color="#b8b8b4" roughness={0.3} metalness={0.7} /></mesh>
  </group>
);

/* ---------- interview_room：事情聴取の部屋 ---------- */

/** 部屋は x -2〜2、z -1.8〜1.8、高さ 2.6。扉は手前の壁（z=1.8）の x=1.1。机は真ん中、本人の席は奥（z=-0.75） */
const InterviewRoom: React.FC<{ variant: string; t: number; dur: number; frame: number }> = ({ variant, t, frame, dur }) => {
  const wall = "#c8c2b2";
  // 写真はゆっくり返す（1枚 約1.5秒。速く返すと面の明暗が急に変わる）
  const flip = (k: number) => interpolate(frame, [dur * (0.08 + k * 0.17), dur * (0.08 + k * 0.17) + 44], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[4.2, 3.8]} /><meshStandardMaterial color="#6f6a60" roughness={0.85} /></mesh>
      {/* 塗ったブロックの壁（4面）と天井 */}
      <mesh position={[0, 1.3, -1.8]} receiveShadow><planeGeometry args={[4.2, 2.6]} /><BrickMaterial w={4.2} h={2.6} tint={wall} painted /></mesh>
      <mesh position={[-2, 1.3, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[3.8, 2.6]} /><BrickMaterial w={3.8} h={2.6} tint={wall} painted /></mesh>
      <mesh position={[2, 1.3, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow><planeGeometry args={[3.8, 2.6]} /><BrickMaterial w={3.8} h={2.6} tint={wall} painted /></mesh>
      <mesh position={[0, 1.3, 1.8]} rotation={[0, Math.PI, 0]} receiveShadow><planeGeometry args={[4.2, 2.6]} /><BrickMaterial w={4.2} h={2.6} tint={wall} painted /></mesh>
      <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[4.2, 3.8]} /><meshStandardMaterial color="#d6d6d0" roughness={0.95} /></mesh>
      {/* 床の巾木（壁の下の濃い帯。壁より 1cm 前） */}
      {[[0, -1.79, 0], [-1.99, 0, Math.PI / 2], [1.99, 0, -Math.PI / 2]].map(([x, z, r], k) => (
        <mesh key={k} position={[x, 0.05, z]} rotation={[0, r, 0]}><planeGeometry args={[k ? 3.8 : 4.2, 0.1]} /><meshStandardMaterial color="#3a3836" roughness={0.6} /></mesh>
      ))}
      <CeilingLights y={2.58} xs={[-0.8, 0.8]} zs={[0]} glow={variant === "h" ? 0.5 : 0.95} d={1.2} />
      <pointLight position={[0, 2.4, 0]} intensity={variant === "h" ? 3 : 7} distance={8} color="#eef2f0" />
      {/* 天井の隅の小さなカメラ（黒い半球。録画の機械だと分かる形だけ） */}
      <group position={[-1.85, 2.5, -1.65]}>
        <mesh><boxGeometry args={[0.12, 0.06, 0.12]} /><meshStandardMaterial color="#d8d6d0" roughness={0.5} /></mesh>
        <mesh position={[0.02, -0.06, 0.02]}><sphereGeometry args={[0.055, 16, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#141416" roughness={0.2} metalness={0.3} /></mesh>
      </group>
      {/* 扉（手前の壁の内側）と時計（扉の左上） */}
      <Door position={[1.1, 0, 1.79]} rotY={Math.PI} window={variant === "f" ? 0.9 : 0.25} />
      <WallClock position={[0.1, 2.0, 1.78]} rotY={Math.PI} minute={0.35 + t * 0.0008} />
      <Table position={[0, 0, -0.2]} />
      {/* 奥の2つの椅子（本人と、その隣。前が +z）と、手前の2つ（刑事の側。前が -z） */}
      {/* h（横から低く）は、机をはさんだ2つだけ（カメラのそばの椅子は置かない） */}
      {variant !== "h" ? <OfficeChair position={[-0.35, 0, -0.85]} /> : null}
      <OfficeChair position={[0.35, 0, -0.85]} />
      {variant !== "h" ? <OfficeChair position={[-0.35, 0, variant === "d" ? 0.78 : 0.48]} rotY={Math.PI + (variant === "d" ? 0.35 : 0)} /> : null}
      <OfficeChair position={[0.4, 0, 0.48]} rotY={Math.PI} />
      {variant === "a" ? <Figure clip="Sitting_Idle_Loop" position={[-0.35, 0, -0.85 + SEAT_OFFSET]} rotationY={0} build={PAPINI_20} glasses={false} /> : null}
      {/* 机の上の物 */}
      {variant !== "g" ? (
        <group>
          <Folder position={[0.38, 0.76, -0.12]} rotY={0.08} />
          <Folder position={[0.4, 0.778, -0.1]} rotY={-0.04} color="#bfa36c" thick={0.012} />
          <PaperCup position={[-0.05, 0.76, -0.38]} />
          <Pen position={[0.12, 0.76, -0.02]} rotY={0.5} />
        </group>
      ) : null}
      {variant === "c" || variant === "a" ? (
        <group>
          {[0, 1, 2, 3, 4].map((k) => (
            <Photo key={k} position={[-0.55 + k * 0.13, 0.76, 0.02 + (k % 2) * 0.03]} rotY={(random(`ph${k}`) - 0.5) * 0.2} seed={k} />
          ))}
          <PaperStack position={[-0.6, 0.76, -0.3]} rotY={0.1} seed={3} n={3} />
        </group>
      ) : null}
      {variant === "g" ? (
        <group>
          {[0, 1, 2, 3, 4].map((k) => (
            <Photo key={k} position={[-0.3 + k * 0.15, 0.76, -0.12]} flip={flip(k)} seed={k + 2} />
          ))}
        </group>
      ) : null}
      {variant === "h" ? <pointLight position={[1.6, 1.2, -1.2]} intensity={2.2} distance={4} color="#ffb070" /> : null}
    </group>
  );
};

/** 部屋の外の廊下（f）。扉の外側は部屋の手前の壁（z=1.8）の外 */
const InterviewCorridor: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2.7]}><planeGeometry args={[8, 1.8]} /><meshStandardMaterial color="#5e5a54" roughness={0.85} /></mesh>
    <mesh position={[0, 1.3, 1.82]}><planeGeometry args={[8, 2.6]} /><BrickMaterial w={8} h={2.6} tint="#bdb7a6" painted /></mesh>
    <mesh position={[0, 1.3, 3.6]} rotation={[0, Math.PI, 0]}><planeGeometry args={[8, 2.6]} /><BrickMaterial w={8} h={2.6} tint="#bdb7a6" painted /></mesh>
    <mesh position={[0, 2.6, 2.7]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[8, 1.8]} /><meshStandardMaterial color="#cfcfc8" roughness={0.95} /></mesh>
    {/* 廊下の両端の壁（開いたままだと背景の色が白く見える） */}
    {[-4, 4].map((x) => (
      <mesh key={x} position={[x, 1.3, 2.7]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[1.8, 2.6]} /><meshStandardMaterial color="#a8a294" roughness={0.9} /></mesh>
    ))}
    <Door position={[1.1, 0, 1.83]} window={0.95} />
    <CeilingLights y={2.58} xs={[-2.5]} zs={[2.7]} glow={0.4} d={1.0} />
    <pointLight position={[-2.5, 2.3, 2.7]} intensity={1.6} distance={6} color="#dfe4e2" />
    {/* 小窓からもれる光（扉の前の床） */}
    <pointLight position={[1.32, 1.45, 2.0]} intensity={0.9} distance={2.2} color="#eef2f2" />
  </group>
);

export const InsertInterviewRoom010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.45, 1.62, 1.55], target: [-0.35, 0.85, -0.6], fov: 42 }, { pos: [1.38, 1.6, 1.42], target: [-0.35, 0.85, -0.6], fov: 41.5 }],
    b: [{ pos: [0.62, 1.12, 0.42], target: [0.15, 0.77, -0.15], fov: 36 }, { pos: [0.58, 1.1, 0.36], target: [0.15, 0.77, -0.15], fov: 35.5 }],
    c: [{ pos: [-0.15, 1.32, 0.62], target: [-0.3, 0.76, -0.05], fov: 38 }, { pos: [-0.15, 1.3, 0.55], target: [-0.3, 0.76, -0.05], fov: 37.5 }],
    d: [{ pos: [-1.35, 1.05, 1.45], target: [-0.3, 0.55, 0.7], fov: 40 }, { pos: [-1.3, 1.04, 1.38], target: [-0.3, 0.55, 0.7], fov: 39.5 }],
    e: [{ pos: [-0.9, 1.45, -1.1], target: [0.65, 1.55, 1.8], fov: 42 }, { pos: [-0.85, 1.45, -1.0], target: [0.65, 1.55, 1.8], fov: 41.5 }],
    f: [{ pos: [-0.9, 1.5, 3.3], target: [1.1, 1.25, 1.83], fov: 44 }, { pos: [-0.8, 1.5, 3.25], target: [1.1, 1.25, 1.83], fov: 43.5 }],
    g: [{ pos: [0.0, 1.5, 0.08], target: [0.0, 0.76, -0.12], fov: 40 }, { pos: [0.0, 1.47, 0.07], target: [0.0, 0.76, -0.12], fov: 39.5 }],
    h: [{ pos: [-1.85, 0.62, -0.2], target: [0.6, 0.62, -0.15], fov: 40 }, { pos: [-1.8, 0.62, -0.18], target: [0.6, 0.62, -0.15], fov: 39.5 }],
  };
  const [from, to0] = pick(cams, variant, "a");
  // 壁を正面や横から大きく写す角度（時計と扉 e、廊下 f、横から低く h）はカメラを止める。
  // 塗ったブロックの目地が細く、少しでも動かすと画素と干渉してチラつきと判定された（e で181コマ）
  const to = variant === "e" || variant === "f" || variant === "h" ? from : to0;
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#8e8c86" hemi={["#eef0ee", "#4a4844", 0.9]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      {variant === "f" ? <InterviewCorridor /> : <InterviewRoom variant={variant} t={frame / fps} frame={frame} dur={dur} />}
    </Stage>
  );
};

/* ---------- gov_hall：役所の廊下（sheriff_office d、redding_town c） ---------- */

/** 窓の外：昼の駐車場と乾いた丘（低い丸い丘を重ねる。地面は乾いた金色） */
const OutsideLot: React.FC = () => {
  const hills = useMemo(() => Array.from({ length: 7 }, (_, k) => ({ x: -60 + k * 22 + random(`ohx${k}`) * 8, z: -95 - random(`ohz${k}`) * 30, r: 30 + random(`ohr${k}`) * 22, h: 0.28 + random(`ohh${k}`) * 0.18 })), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -40]}><planeGeometry args={[260, 120]} /><meshStandardMaterial color="#b49a62" roughness={1} /></mesh>
      {/* 駐車場（アスファルト）と白線（太め） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -12]}><planeGeometry args={[40, 16]} /><meshStandardMaterial color="#4a4a4c" roughness={0.9} /></mesh>
      {Array.from({ length: 7 }, (_, k) => (
        <mesh key={k} rotation={[-Math.PI / 2, 0, 0]} position={[-9 + k * 3, 0.01, -13]}><planeGeometry args={[0.15, 5]} /><meshStandardMaterial color="#d8d6ce" roughness={0.8} /></mesh>
      ))}
      <Sedan06 position={[-7.5, 0, -13]} rotationY={Math.PI / 2} color="#7a7e84" />
      <Sedan06 position={[1.5, 0, -13]} rotationY={Math.PI / 2} color="#e2e2de" />
      <Sedan06 position={[4.5, 0, -13]} rotationY={Math.PI / 2} color="#3a3e46" />
      {hills.map((h, k) => (
        <mesh key={k} position={[h.x, 0, h.z]} scale={[1, h.h, 0.6]}><sphereGeometry args={[h.r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={k % 2 ? "#a88e58" : "#9c8452"} roughness={1} /></mesh>
      ))}
      {/* 丘の松（点々と） */}
      {Array.from({ length: 26 }, (_, k) => {
        const x = -70 + random(`opx${k}`) * 140, z = -70 - random(`opz${k}`) * 40, s = 4 + random(`ops${k}`) * 3;
        return (
          <mesh key={k} position={[x, s * 0.55, z]}><coneGeometry args={[s * 0.35, s * 1.1, 7]} /><meshStandardMaterial color="#3a4428" roughness={1} /></mesh>
        );
      })}
    </group>
  );
};

/** 台車と資料の箱（文字なし） */
const Cart: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e7074", roughness: 0.45, metalness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.16, 0]} material={metal} castShadow><boxGeometry args={[0.95, 0.04, 0.6]} /></mesh>
      {[[-0.4, -0.25], [0.4, -0.25], [-0.4, 0.25], [0.4, 0.25]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.06, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.055, 0.055, 0.04, 14]} /><meshStandardMaterial color="#1a1a1a" roughness={0.8} /></mesh>
      ))}
      {/* 取っ手（太め） */}
      <mesh position={[-0.47, 0.55, 0]} material={metal}><boxGeometry args={[0.035, 0.8, 0.035]} /></mesh>
      <mesh position={[-0.47, 0.95, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}><cylinderGeometry args={[0.02, 0.02, 0.55, 8]} /></mesh>
      <FileBox position={[-0.2, 0.18, -0.13]} rotY={0.04} seed={21} lid />
      <FileBox position={[0.22, 0.18, -0.13]} rotY={-0.03} seed={22} lid />
      <FileBox position={[0.0, 0.18, 0.15]} rotY={0.02} seed={23} lid />
      <FileBox position={[0.02, 0.48, 0.0]} rotY={0.06} seed={24} lid />
    </group>
  );
};

/** 廊下（x に沿う。北側 z=-1.4 に窓の並び、南側 z=1.4 は壁と扉）。窓の外は OutsideLot */
const GovHall: React.FC<{ variant: string }> = ({ variant }) => {
  const wall = "#d2ccbe";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[16, 2.8]} /><meshStandardMaterial color="#8a8478" roughness={0.6} /></mesh>
      <mesh position={[0, 2.7, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[16, 2.8]} /><meshStandardMaterial color="#dedcd4" roughness={0.95} /></mesh>
      <mesh position={[0, 1.35, 1.4]} rotation={[0, Math.PI, 0]}><planeGeometry args={[16, 2.7]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      {/* 北の壁：腰壁と、窓の間の柱（窓は大きく少なく：細かい並びは画素と干渉する） */}
      <mesh position={[0, 0.45, -1.4]}><planeGeometry args={[16, 0.9]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      <mesh position={[0, 2.45, -1.4]}><planeGeometry args={[16, 0.5]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      {[-7, -3.5, 0, 3.5, 7].map((x) => (
        <mesh key={x} position={[x, 1.35, -1.4]}><boxGeometry args={[0.5, 2.7, 0.12]} /><meshStandardMaterial color={wall} roughness={0.9} /></mesh>
      ))}
      {/* 窓枠（濃い灰色、太め） */}
      {[-5.25, -1.75, 1.75, 5.25].map((x) => (
        <mesh key={x} position={[x, 0.92, -1.38]}><boxGeometry args={[3.0, 0.06, 0.08]} /><meshStandardMaterial color="#4a4c50" roughness={0.5} /></mesh>
      ))}
      <CeilingLights y={2.68} xs={[-5, 0, 5]} zs={[0]} glow={0.8} d={1.0} />
      <pointLight position={[0, 2.4, 0.3]} intensity={4} distance={9} color="#eef0ee" />
      {/* 外の昼の光 */}
      <directionalLight position={[10, 30, -30]} intensity={2.0} color="#fff2dc" />
      <OutsideLot />
      {variant === "c" ? <Cart position={[0.6, 0, 0.55]} rotY={0.2} /> : null}
      {variant === "c" ? (
        // 南の壁の扉（閉じている）
        <Door position={[2.6, 0, 1.39]} rotY={Math.PI} window={0.2} color="#7a6a54" />
      ) : null}
    </group>
  );
};

/** sheriff_office d、redding_town c から呼ぶ */
export const GovHallShot: React.FC<{ variant: "d" | "c" }> = ({ variant }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    d: [{ pos: [-3.6, 1.55, 1.1], target: [0.8, 1.1, -8], fov: 50 }, { pos: [-3.4, 1.55, 1.0], target: [0.8, 1.1, -8], fov: 49.5 }],
    c: [{ pos: [-2.4, 1.45, -0.6], target: [0.6, 0.45, 0.5], fov: 42 }, { pos: [-2.25, 1.44, -0.55], target: [0.6, 0.45, 0.5], fov: 41.5 }],
  };
  // 台車の角度（c）はカメラを止める（窓の桟と外の駐車場の白線が、動かすと画素と干渉してチラついた）
  const [from, to0] = cams[variant];
  const to = variant === "c" ? from : to0;
  return (
    <Stage fog={0.004} exposure={1.0} bloom={0} bg="#c6ccd0" hemi={["#f2f0ea", "#5a5448", 1.1]}>
      <Cam006 from={from} to={to} near={0.05} far={300} />
      <GovHall variant={variant} />
    </Stage>
  );
};

/* ---------- sketch_desk：似顔絵の担当者の机と、掲示板（2017年） ---------- */

/** 白い紙（顔は描かない。薄い下書きの線が数本だけ） */
const sketchPaperTex = () =>
  canvasTex("sketch010", 384, 512, (c) => {
    c.fillStyle = "#f2f0ea"; c.fillRect(0, 0, 384, 512);
    c.strokeStyle = "rgba(90,90,96,0.35)"; c.lineWidth = 2;
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      const x = 120 + random(`sk${k}`) * 140, y = 140 + random(`sky${k}`) * 220;
      c.moveTo(x, y); c.quadraticCurveTo(x + 30, y - 20 + k * 6, x + 60 + k * 4, y + 6);
      c.stroke();
    }
  });

/** 手配書の紙（灰色の四角と帯だけ。顔・文字は描かない） */
const posterTex = (seed: number) =>
  canvasTex(`poster010-${seed}`, 192, 256, (c) => {
    c.fillStyle = "#ece8de"; c.fillRect(0, 0, 192, 256);
    c.fillStyle = "#3a3a3e"; c.fillRect(20, 14, 152, 16);
    c.fillStyle = "#9a9894"; c.fillRect(24, 44, 66, 80); c.fillRect(102, 44, 66, 80);
    c.fillStyle = "#bdbab2";
    for (let r = 0; r < 6; r++) c.fillRect(22, 140 + r * 16, 80 + random(`pl${seed}${r}`) * 70, 7);
  });

const corkTex = () =>
  canvasTex("cork010", 256, 256, (c) => {
    c.fillStyle = "#9a7650"; c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 2500; k++) {
      const v = random(`ck${k}`);
      c.fillStyle = `rgba(${90 + Math.floor(v * 60)},${60 + Math.floor(v * 40)},${30 + Math.floor(v * 30)},0.6)`;
      c.fillRect(random(`cx${k}`) * 256, random(`cy${k}`) * 256, 2, 2);
    }
  });

const SketchOffice: React.FC<{ variant: string; frame: number; dur: number }> = ({ variant, frame, dur }) => {
  const paper = sketchPaperTex();
  const cork = corkTex();
  const t = frame / 30;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#4e4e52" roughness={0.95} /></mesh>
      <mesh position={[0, 1.4, -1.6]}><planeGeometry args={[8, 2.8]} /><meshStandardMaterial color="#c7c8c4" roughness={0.9} /></mesh>
      <mesh position={[-2.4, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#bfc0bc" roughness={0.9} /></mesh>
      <CeilingLights y={2.78} xs={[-1, 1.2]} zs={[0]} glow={0.85} />
      <pointLight position={[0, 2.5, 0.5]} intensity={6} distance={9} color="#eef0f0" />
      {/* 机と白い紙、鉛筆、消しゴム、手元 */}
      <group position={[0, 0, -0.6]}>
        <Table position={[0, 0, 0]} w={1.5} d={0.75} top="#8a8a86" />
        <mesh position={[0, 0.762, 0.05]} rotation={[-Math.PI / 2, 0, 0.06]}><planeGeometry args={[0.28, 0.37]} /><meshStandardMaterial map={paper} roughness={0.85} /></mesh>
        <mesh position={[0.26, 0.772, 0.12]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.05, 0.018, 0.022]} /><meshStandardMaterial color="#d8c4b4" roughness={0.8} /></mesh>
        <mesh position={[-0.3, 0.765, 0.08]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.17, 6]} /><meshStandardMaterial color="#c8a44a" roughness={0.6} /></mesh>
        {variant === "a" ? (
          // 鉛筆を持つ手元。紙の上でゆっくり小さく動く（線は描き足さない）
          <group position={[0.06 + Math.sin(t * 0.9) * 0.012, 0.8, 0.12 + Math.cos(t * 0.7) * 0.01]} rotation={[0.25, Math.PI + 0.5, 0]}>
            <Forearm position={[0, 0, 0]} sleeve="#4a5060" />
            <mesh position={[-0.01, -0.025, 0.1]} rotation={[0.9, 0, 0.3]}><cylinderGeometry args={[0.005, 0.005, 0.16, 6]} /><meshStandardMaterial color="#c8a44a" roughness={0.6} /></mesh>
          </group>
        ) : null}
      </group>
      {/* 奥の壁の掲示板と手配書 */}
      <group position={[0.6, 1.55, -1.58]}>
        <mesh><planeGeometry args={[2.0, 1.2]} /><meshStandardMaterial map={cork} roughness={0.95} /></mesh>
        <mesh position={[0, 0, -0.01]}><planeGeometry args={[2.08, 1.28]} /><meshStandardMaterial color="#5a4a36" roughness={0.7} /></mesh>
        {[[-0.62, 0.2], [-0.15, 0.24], [0.32, 0.18], [0.72, -0.18], [-0.4, -0.3], [0.1, -0.26]].map(([x, y], k) => (
          <mesh key={k} position={[x, y, 0.004 + k * 0.001]} rotation={[0, 0, (random(`pr${k}`) - 0.5) * 0.06]}><planeGeometry args={[0.3, 0.4]} /><meshStandardMaterial map={posterTex(k)} roughness={0.85} /></mesh>
        ))}
      </group>
    </group>
  );
};

export const InsertSketchDesk010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.72, 1.0, -0.05], target: [0.02, 0.8, -0.52], fov: 34 }, { pos: [0.68, 0.99, -0.1], target: [0.02, 0.8, -0.52], fov: 33.6 }],
    b: [{ pos: [-0.6, 1.5, 2.2], target: [0.6, 1.5, -1.6], fov: 34 }, { pos: [-0.55, 1.5, 2.05], target: [0.6, 1.5, -1.6], fov: 33.5 }],
  };
  const [from, to] = pick(cams, variant, "a");
  return (
    <Stage fog={0.008} exposure={1.0} bloom={0} bg="#9ea2a4" hemi={["#eef0f2", "#4a4a48", 0.9]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      <SketchOffice variant={variant} frame={frame} dur={dur} />
    </Stage>
  );
};

/* ---------- dna_lab：州の鑑識の研究所（2020年） ---------- */

const TubeRack: React.FC<{ position: V3; n?: number }> = ({ position, n = 10 }) => {
  const caps = ["#3a6aa8", "#d8b24a", "#6aa86a", "#e6e4de"];
  return (
    <group position={position}>
      <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.032 * n + 0.04, 0.06, 0.07]} /><meshStandardMaterial color="#e8e8e4" roughness={0.6} /></mesh>
      {Array.from({ length: n }, (_, k) => (
        <group key={k} position={[-(n - 1) * 0.016 + k * 0.032, 0.09, 0]}>
          <mesh><cylinderGeometry args={[0.0075, 0.0075, 0.1, 12]} /><meshStandardMaterial color="#dfe8ee" roughness={0.15} transparent opacity={0.75} /></mesh>
          <mesh position={[0, 0.056, 0]}><cylinderGeometry args={[0.009, 0.009, 0.014, 12]} /><meshStandardMaterial color={caps[k % caps.length]} roughness={0.5} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** 分析の機械（灰色の箱、前に画面。画面は灰色の光だけで文字なし） */
const Analyzer: React.FC<{ position: V3; rotY?: number; glow?: number }> = ({ position, rotY = 0, glow = 0.6 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.25, 0]} castShadow><boxGeometry args={[0.7, 0.5, 0.55]} /><meshStandardMaterial color="#d6d8d8" roughness={0.5} /></mesh>
    <mesh position={[0, 0.52, -0.05]}><boxGeometry args={[0.6, 0.06, 0.4]} /><meshStandardMaterial color="#b8bcbe" roughness={0.5} /></mesh>
    <mesh position={[0.12, 0.3, 0.276]}><planeGeometry args={[0.32, 0.2]} /><meshStandardMaterial color="#20262c" emissive="#9aa8b4" emissiveIntensity={glow} roughness={0.3} /></mesh>
    <mesh position={[-0.22, 0.3, 0.276]}><planeGeometry args={[0.12, 0.2]} /><meshStandardMaterial color="#8a8e92" roughness={0.5} /></mesh>
  </group>
);

/** 結果を出す機械（小さな印刷機。紙が前へ出てくる） */
const Printer: React.FC<{ position: V3; out: number }> = ({ position, out }) => (
  <group position={position}>
    {/* 機械は灰色、紙は白（白い機械の上の白い紙は見分けられなかった） */}
    <mesh position={[0, 0.11, 0]} castShadow><boxGeometry args={[0.42, 0.22, 0.36]} /><meshStandardMaterial color="#7e8286" roughness={0.5} /></mesh>
    <mesh position={[0, 0.2, 0.17]}><boxGeometry args={[0.32, 0.015, 0.05]} /><meshStandardMaterial color="#2a2a2c" roughness={0.6} /></mesh>
    {/* 出てくる紙（文字は読めない灰色の帯）。前へ少し垂れる */}
    <group position={[0, 0.2, 0.18 + out * 0.2]} rotation={[0.3, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.21, 0.24]} /><meshStandardMaterial color="#f4f2ec" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      {[0, 1, 2, 3].map((r) => (
        <mesh key={r} position={[-0.02, 0.001, -0.07 + r * 0.03]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.12 + random(`pp${r}`) * 0.04, 0.006]} /><meshStandardMaterial color="#b4b2ac" /></mesh>
      ))}
    </group>
  </group>
);

/** 紙袋の面（茶色のクラフト紙。大きくやわらかいしわの濃淡。文字なし） */
const kraftTex = () =>
  canvasTex("kraft010", 256, 360, (c) => {
    c.fillStyle = "#a8814e"; c.fillRect(0, 0, 256, 360);
    for (let k = 0; k < 14; k++) {
      const x = random(`kx${k}`) * 256, y = random(`ky${k}`) * 360, r = 40 + random(`kr${k}`) * 60;
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      const d = random(`kd${k}`) < 0.5;
      g.addColorStop(0, d ? "rgba(70,48,24,0.16)" : "rgba(255,230,190,0.14)"); g.addColorStop(1, "rgba(0,0,0,0)");
      c.fillStyle = g; c.fillRect(0, 0, 256, 360);
    }
  });

/** 封をした証拠の紙袋（茶色の紙、口を折り返して無地のテープで封。文字・しるしなし）。台の上に平らに寝かせる */
const EvidenceBag: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const kraft = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a8814e", roughness: 0.95 }), []);
  const face = useMemo(() => new THREE.MeshStandardMaterial({ map: kraftTex(), roughness: 0.95 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 平らな袋（厚さ 2.5cm）。上の面にしわの濃淡 */}
      <mesh position={[0, 0.0125, 0]} material={kraft} castShadow receiveShadow><boxGeometry args={[0.27, 0.025, 0.38]} /></mesh>
      <mesh position={[0, 0.0252, 0]} rotation={[-Math.PI / 2, 0, 0]} material={face}><planeGeometry args={[0.27, 0.38]} /></mesh>
      {/* 折り返した口（-z の端）と、それを留める無地の白いテープ */}
      <mesh position={[0, 0.029, -0.15]} material={kraft} castShadow><boxGeometry args={[0.27, 0.007, 0.08]} /></mesh>
      <mesh position={[0, 0.0335, -0.15]}><boxGeometry args={[0.285, 0.002, 0.036]} /><meshStandardMaterial color="#ece8de" roughness={0.5} /></mesh>
    </group>
  );
};

/** 家系図のような線の画面（灰色の四角を線でつなぐ。文字・名前なし） */
const familyTreeTex = () =>
  canvasTex("familytree010", 640, 384, (c) => {
    c.fillStyle = "#1e252e"; c.fillRect(0, 0, 640, 384);
    c.strokeStyle = "#8a96a4"; c.lineWidth = 5; c.fillStyle = "#c4ccd4";
    const box = (x: number, y: number, hl = false) => { c.fillStyle = hl ? "#e4e8ec" : "#9aa4ae"; c.beginPath(); c.roundRect(x - 34, y - 18, 68, 36, 6); c.fill(); };
    const line = (pts: [number, number][]) => { c.beginPath(); c.moveTo(...pts[0]); pts.slice(1).forEach((p) => c.lineTo(...p)); c.stroke(); };
    // 1代目の夫婦 → 2代目の4人 → 3代目
    line([[250, 60], [390, 60]]); line([[320, 60], [320, 120], [110, 120], [110, 170]]); line([[320, 120], [530, 120], [530, 170]]); line([[250, 120], [250, 170]]); line([[390, 120], [390, 170]]);
    line([[250, 190], [250, 260], [190, 260], [190, 300]]); line([[250, 260], [310, 260], [310, 300]]); line([[530, 190], [530, 300]]); line([[110, 190], [110, 300]]);
    [[250, 60], [390, 60], [110, 180], [250, 180], [390, 180], [530, 180], [110, 310], [190, 310], [530, 310]].forEach(([x, y]) => box(x, y));
    box(310, 310, true);
  });

/** 台の上のパソコンの画面（灰色の枠、画面に家系図のような線）。前が +z */
const LabMonitor: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.01, 0]}><boxGeometry args={[0.22, 0.02, 0.16]} /><meshStandardMaterial color="#3a3c40" roughness={0.5} /></mesh>
    <mesh position={[0, 0.14, -0.03]}><boxGeometry args={[0.05, 0.24, 0.03]} /><meshStandardMaterial color="#3a3c40" roughness={0.5} /></mesh>
    <mesh position={[0, 0.3, 0]} castShadow><boxGeometry args={[0.6, 0.37, 0.035]} /><meshStandardMaterial color="#26282c" roughness={0.45} /></mesh>
    <mesh position={[0, 0.305, 0.0185]}><planeGeometry args={[0.56, 0.336]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={familyTreeTex()} emissiveIntensity={0.85} /></mesh>
    {/* キーボード（キーの細かい並びは描かない：無地の板） */}
    <mesh position={[0, 0.012, 0.26]} rotation={[0.06, 0, 0]}><boxGeometry args={[0.44, 0.018, 0.14]} /><meshStandardMaterial color="#2c2e32" roughness={0.6} /></mesh>
  </group>
);

const Lab: React.FC<{ variant: string; frame: number; dur: number }> = ({ variant, frame, dur }) => {
  const t = frame / 30;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#9a9c9a" roughness={0.6} /></mesh>
      <mesh position={[0, 1.4, -1.0]}><planeGeometry args={[8, 2.8]} /><meshStandardMaterial color="#e4e6e4" roughness={0.9} /></mesh>
      {/* 壁の上の棚（白い扉の戸棚） */}
      <mesh position={[0, 1.95, -0.83]}><boxGeometry args={[4, 0.7, 0.34]} /><meshStandardMaterial color="#eef0ee" roughness={0.6} /></mesh>
      {[-1.5, -0.5, 0.5, 1.5].map((x) => (
        <mesh key={x} position={[x, 1.95, -0.658]}><planeGeometry args={[0.96, 0.66]} /><meshStandardMaterial color="#f6f6f4" roughness={0.5} /></mesh>
      ))}
      {/* 実験台（黒い天板、白い下の箱） */}
      <mesh position={[0, 0.45, -0.55]}><boxGeometry args={[4, 0.9, 0.85]} /><meshStandardMaterial color="#e2e4e2" roughness={0.6} /></mesh>
      <mesh position={[0, 0.915, -0.55]} receiveShadow><boxGeometry args={[4.02, 0.03, 0.88]} /><meshStandardMaterial color="#2a2c30" roughness={0.45} /></mesh>
      <CeilingLights y={2.78} xs={[-1, 1]} zs={[0]} glow={1.0} />
      <pointLight position={[0, 2.4, 0.4]} intensity={7} distance={8} color="#f2f6f8" />
      <TubeRack position={[-0.2, 0.93, -0.5]} />
      <TubeRack position={[0.25, 0.93, -0.62]} n={8} />
      {variant === "a" ? (
        // 手袋の手元：1本の試験管を持ち、ゆっくり傾ける
        <group>
          <GlovedHand position={[0.02, 1.06, -0.32]} rotation={[0.35, Math.PI - 0.3 + Math.sin(t * 0.6) * 0.04, 0]} />
          <mesh position={[-0.02, 1.08 + Math.sin(t * 0.6) * 0.004, -0.27]} rotation={[0.2, 0, 0.25]}><cylinderGeometry args={[0.0075, 0.0075, 0.1, 12]} /><meshStandardMaterial color="#dfe8ee" roughness={0.15} transparent opacity={0.8} /></mesh>
        </group>
      ) : null}
      <Analyzer position={[1.2, 0.93, -0.6]} rotY={-0.2} glow={variant === "b" ? interpolate(frame, [0, dur], [0.45, 0.7], clamp) : 0.5} />
      {variant === "c" ? <Folder position={[-0.9, 0.93, -0.4]} rotY={0.12} color="#9aa4ae" thick={0.02} /> : null}
      <Printer position={[-1.3, 0.93, -0.6]} out={variant === "d" ? interpolate(frame, [dur * 0.1, dur * 0.85], [0, 1], clamp) : 0.4} />
      {variant === "f" ? (
        <EvidenceBag position={[-0.62, 0.93, -0.46]} rotY={0.18} />
      ) : null}
      {variant === "g" ? <LabMonitor position={[0.62, 0.93, -0.72]} rotY={-0.12} /> : null}
    </group>
  );
};

export const InsertDnaLab010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.32, 1.28, 0.25], target: [-0.02, 1.0, -0.45], fov: 38 }, { pos: [0.3, 1.26, 0.2], target: [-0.02, 1.0, -0.45], fov: 37.5 }],
    b: [{ pos: [0.3, 1.38, 0.85], target: [1.1, 1.12, -0.45], fov: 40 }, { pos: [0.35, 1.37, 0.76], target: [1.1, 1.12, -0.45], fov: 39.6 }],
    c: [{ pos: [-0.55, 1.4, 0.2], target: [-0.9, 0.93, -0.4], fov: 38 }, { pos: [-0.57, 1.38, 0.15], target: [-0.9, 0.93, -0.4], fov: 37.5 }],
    d: [{ pos: [-0.85, 1.32, 0.25], target: [-1.3, 1.07, -0.45], fov: 38 }, { pos: [-0.87, 1.31, 0.2], target: [-1.3, 1.07, -0.45], fov: 37.5 }],
    // f：台の上の封をした紙袋に、斜め上から少し寄る
    f: [{ pos: [-0.35, 1.42, 0.32], target: [-0.6, 0.94, -0.46], fov: 38 }, { pos: [-0.37, 1.39, 0.26], target: [-0.6, 0.94, -0.46], fov: 37.6 }],
    // g：画面の家系図のような線（細い線が並ぶのでカメラは止める）
    g: [{ pos: [0.42, 1.27, 0.12], target: [0.6, 1.22, -0.72], fov: 40 }, { pos: [0.42, 1.27, 0.12], target: [0.6, 1.22, -0.72], fov: 40 }],
  };
  const [from, to] = pick(cams, variant, "a");
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#b6bcbe" hemi={["#f4f6f6", "#585a5a", 1.0]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      <Lab variant={variant} frame={frame} dur={dur} />
    </Stage>
  );
};

/* ---------- prepaid_phone a、costa_window a・c：昼のありふれた部屋 ---------- */

/** ブラインドの窓（羽根は閉じている。外の昼の光が羽根の間からにじむ）。前が +z */
const Blinds: React.FC<{ position: V3; rotY?: number; w?: number; h?: number; glow?: number }> = ({ position, rotY = 0, w = 1.4, h = 1.3, glow = 1.0 }) => {
  const n = Math.round(h / 0.075);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.03]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#000" emissive="#fff4e2" emissiveIntensity={glow} /></mesh>
      {Array.from({ length: n }, (_, k) => (
        <mesh key={k} position={[0, -h / 2 + 0.04 + k * 0.075, 0]} rotation={[0.25, 0, 0]}><planeGeometry args={[w - 0.04, 0.072]} /><meshStandardMaterial color="#cfc8b8" roughness={0.7} emissive="#fff0d8" emissiveIntensity={glow * 0.12} side={THREE.DoubleSide} /></mesh>
      ))}
      {/* 窓枠（白、太め） */}
      {[[0, h / 2 + 0.03, w + 0.12, 0.06], [0, -h / 2 - 0.03, w + 0.12, 0.06]].map(([x, y, ww, hh], k) => (
        <mesh key={k} position={[x, y, 0.01]}><planeGeometry args={[ww, hh]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 + 0.03), 0, 0.01]}><planeGeometry args={[0.06, h + 0.12]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
      ))}
    </group>
  );
};

/** 家具のない部屋（カーペット、白い壁、ブラインドの窓）。x -2.5〜2.5、z -2〜2 */
const PlainRoom: React.FC<{ glow: number }> = ({ glow }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5, 4]} /><meshStandardMaterial color="#9a9284" roughness={1} /></mesh>
    <mesh position={[0, 1.3, -2]}><planeGeometry args={[5, 2.6]} /><meshStandardMaterial color="#d8d2c4" roughness={0.95} /></mesh>
    <mesh position={[-2.5, 1.3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4, 2.6]} /><meshStandardMaterial color="#d2ccbe" roughness={0.95} /></mesh>
    <mesh position={[2.5, 1.3, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[4, 2.6]} /><meshStandardMaterial color="#d2ccbe" roughness={0.95} /></mesh>
    <mesh position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5, 4]} /><meshStandardMaterial color="#e4e0d6" roughness={0.95} /></mesh>
    {/* 巾木（白、壁より 1cm 前） */}
    <mesh position={[0, 0.05, -1.99]}><planeGeometry args={[5, 0.1]} /><meshStandardMaterial color="#efece4" roughness={0.6} /></mesh>
    <Blinds position={[0.4, 1.45, -1.97]} glow={glow} />
    {/* 窓からの光 */}
    <pointLight position={[0.4, 1.45, -0.9]} intensity={glow * 1.4} distance={5} color="#fff0da" />
  </group>
);

export const InsertCostaWindow010Inside: React.FC<{ variant: "a" | "c" }> = ({ variant }) => {
  // ブラインドの羽根が映るので、カメラは止める（細かい横の並びは画素と干渉する）。光だけゆっくり変える
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const glow = interpolate(frame, [0, dur], [0.5, 0.6], clamp);
  const cam: CamKey = variant === "a" ? { pos: [-0.2, 1.4, 0.4], target: [0.4, 1.42, -2], fov: 40 } : { pos: [1.9, 1.5, 1.6], target: [-0.4, 0.9, -1.6], fov: 50 };
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#b8b2a6" hemi={["#f4efe4", "#5a5246", 0.9]}>
      <Cam006 from={cam} to={cam} near={0.05} far={40} />
      <PlainRoom glow={glow} />
    </Stage>
  );
};

export const InsertPrepaidPhone010: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sway = Math.sin(t * 0.6) * 0.008;
  // 昼の室内（家の中が分かる物は描かない。白い壁とブラインドの光だけ）。手に持った開いた電話の画面が光る
  return (
    <Stage fog={0} exposure={1.0} bg="#c8c2b6" hemi={["#f2eee6", "#5a5248", 1.1]} bloom={0}>
      <Cam006 from={{ pos: [0.3, 1.14, 0.38], target: [0.0, 0.98, -0.05], fov: 40 }} to={{ pos: [0.28, 1.13, 0.34], target: [0.0, 0.98, -0.05], fov: 39.5 }} near={0.02} far={20} />
      <mesh position={[0, 1.4, -1.4]}><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#d6d0c2" roughness={0.95} /></mesh>
      <Blinds position={[-0.5, 1.3, -1.38]} glow={0.9} />
      <directionalLight position={[-1, 2.5, 1.5]} intensity={1.2} color="#fff4e4" />
      <group position={[0, 0.98 + sway, -0.02]} rotation={[0.55, 0.25, 0]}>
        <FlipPhone position={[0, 0, 0]} open={1} glow={0.9} s={1.4} light={0} />
        <Forearm position={[0, -0.045, 0.2]} rotation={[-0.25, Math.PI, 0]} sleeve="#5a6272" />
      </group>
    </Stage>
  );
};
