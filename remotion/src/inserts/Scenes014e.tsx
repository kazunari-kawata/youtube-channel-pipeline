/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（5）：隠したお金（第4章）。郊外の新しい家、会社の書類と鍵、事務所ビル、ラスベガスの夜。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   suburb_house_97  a 昼、新しい家の車寄せに止めた新しい大きなセダンと小型トラック  b 昼、玄関の扉の前で家の鍵を持つ手元と腕だけ（体は見せない）
 *                    c 夕方、似た形の平屋が並ぶ通りを少し高い所から（窓に明かり）
 *   keys_papers      a 昼の窓の光、机の上の会社の書類の束とスタンプ台（ゆっくり寄る）  b 壁の鍵掛けの板の家の鍵の束と、机の上の名義の書類の束
 *   office_tower_97  a 1997年の昼、大通りの事務所ビルの外観（歩道のヤシ）  b 2000年の昼、入口と前に止まった無地のセダン、遠い人影
 *                    c 2000年の夕方、通りの向かいの右から引いて（車はない。遠い人影1人。2026-12-01 checks で足した）
 *   vegas_night_97   a 1990年代のラスベガスの夜の通り（店名・文字なし。ネオンは暗めの色の帯。歩道の遠いシルエット）
 *
 * 実在の家・ビル・店・通りに似せない。看板・ロゴ・読める文字・車名・ナンバーは入れない。
 * チラつき対策：カメラは止める（keys_papers a だけゆっくり寄る、約0.3m）。窓の桟の多い面・ネオンの前でカメラを動かさない。
 * ネオンは明るさを抑え（ブルームのしきい値より下）、細い線にしない（帯）。走る車は置かない。歩く人は遠くに。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { AGENT_97, AGENT_97B, WORKERS_97 } from "./People013";
import { GUESTS_97 } from "./People014";
import { Desk, PaperStack } from "./Props003";
import { Pickup97 } from "./Scenes013a";
import { LOOK014, Look014, Palm014, asphalt014 } from "./Scenes014a";
import { House014 } from "./Scenes014c";
import { KeyBoard014 } from "./Scenes014d";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010 } from "./Scenes010b";
import { Forearm } from "./Scenes011b";
import { Sedan90 } from "../lib/props/Sedan90";

type V3 = [number, number, number];

const SHADOW = { "shadow-mapSize": [2048, 2048], "shadow-camera-left": -50, "shadow-camera-right": 50, "shadow-camera-top": 50, "shadow-camera-bottom": -50, "shadow-camera-far": 600 } as const;

/* ---------- 郊外の新しい住宅地 ---------- */

/** 若い街路樹（細い幹と、丸い葉のかたまり） */
const YoungTree014: React.FC<{ position: V3; h?: number; color?: string }> = ({ position, h = 4.5, color = "#4e5e36" }) => (
  <group position={position}>
    <mesh position={[0, h * 0.35, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, h * 0.7, 8]} /><meshStandardMaterial color="#5a4836" roughness={1} /></mesh>
    <mesh position={[0, h * 0.75, 0]} scale={[1, 0.9, 1]} castShadow><sphereGeometry args={[h * 0.24, 14, 10]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
  </group>
);

/** 新しい家：House014 に、左の車庫（x -13〜-7、扉は +z）をつなぐ。屋根は素焼きの瓦の色 */
const NewHouse014: React.FC<{ position: V3; tone: string; roof: string; lit: number; seed: string }> = ({ position, tone, roof, lit, seed }) => {
  const garage = useMemo(() => new THREE.MeshStandardMaterial({ color: tone, roughness: 0.95 }), [tone]);
  const door = useMemo(() => {
    const t = canvasTex("garagedoor014", 128, 128, (c) => {
      c.fillStyle = "#e4e0d6"; c.fillRect(0, 0, 128, 128);
      for (let y = 0; y < 128; y += 32) { c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(0, y, 128, 3); }
      for (let x = 0; x < 128; x += 32) { c.fillStyle = "rgba(0,0,0,0.06)"; c.fillRect(x, 0, 2, 128); }
    });
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 });
  }, []);
  const roofM = useMemo(() => new THREE.MeshStandardMaterial({ color: roof, roughness: 0.9 }), [roof]);
  return (
    <group position={position}>
      <House014 position={[0, 0, 0]} tone={tone} roof={roof} lit={lit} seed={seed} />
      <mesh position={[-10.1, 1.5, -3.2]} material={garage} castShadow receiveShadow><boxGeometry args={[6.2, 3.0, 6.4]} /></mesh>
      <group position={[-10.1, 3.0 + 0.5, -3.2]} scale={[3.6, 1, 3.7]}>
        <mesh rotation={[0, Math.PI / 4, 0]} material={roofM} castShadow><coneGeometry args={[Math.SQRT2, 1.0, 4]} /></mesh>
      </group>
      <mesh position={[-10.1, 1.1, 0.03]} material={door}><planeGeometry args={[4.8, 2.2]} /></mesh>
    </group>
  );
};

/** 住宅地の通り（x の向き、z 10〜18）。北に新しい家が並ぶ（x = 間隔 22m）。南の歩道に若い街路樹 */
const Suburb014: React.FC<{ look: Look014; lit: number }> = ({ look, lit }) => {
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 2); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#6a6a6e", roughness: 0.9 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b4b0a6", roughness: 0.92 }), []);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: lit > 0.5 ? "#55603c" : "#6a7a44", roughness: 1 }), [lit]);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c2beb4", roughness: 0.9 }), []);
  const xs = [-66, -44, -22, 0, 22, 44, 66];
  const tones = ["#e2d8c4", "#dccfb6", "#e6dccb", "#d8ccb8"];
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={lawn}><planeGeometry args={[1200, 1200]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 14]} receiveShadow material={road}><planeGeometry args={[600, 8]} /></mesh>
      <mesh position={[0, 0.06, 9.25]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      <mesh position={[0, 0.06, 18.75]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      {xs.map((x, k) => (
        <group key={x}>
          <NewHouse014 position={[x, 0, 0]} tone={tones[k % 4]} roof={k % 2 ? "#9a5a3e" : "#a8664a"} lit={lit * (0.5 + random(`sl${k}`) * 0.5)} seed={`sb${k % 4}`} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 10.1, 0.02, 4.3]} receiveShadow material={concrete}><planeGeometry args={[5.4, 8.6]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 1.7, 0.021, 4.4]} receiveShadow material={concrete}><planeGeometry args={[0.9, 8.4]} /></mesh>
          <YoungTree014 position={[x + 6, 0, 19.9]} h={4.2 + random(`yt${k}`) * 0.8} />
          <YoungTree014 position={[x + 4.5, 0, 6.5]} h={3.6} color="#566a3a" />
        </group>
      ))}
      {/* 向かいの家（通りの南。背を向けた形で、屋根と壁だけ） */}
      {xs.map((x, k) => (
        <group key={`s${x}`} position={[x + 11, 0, 28]} rotation={[0, Math.PI, 0]}>
          <NewHouse014 position={[0, 0, 0]} tone={tones[(k + 2) % 4]} roof={k % 2 ? "#a8664a" : "#9a5a3e"} lit={lit * 0.6} seed={`sb${(k + 2) % 4}`} />
        </group>
      ))}
      {[[-30, 0, -14, 15], [14, 0, -16, 17], [52, 0, -12, 14]].map(([x, y, z, h], i) => <Palm014 key={i} position={[x, y, z]} h={h} seed={80 + i} color="#3a4a30" />)}
    </group>
  );
};

/** 玄関の扉（白い板の扉に、真ちゅうの丸い握りと補助錠。左右に漆喰の壁）。表は +z、扉の真ん中が x=0 */
const FrontDoor014: React.FC = () => {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8964e", roughness: 0.3, metalness: 0.85 }), []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e8e4da", roughness: 0.55 }), []);
  const stucco = useMemo(() => {
    const t = canvasTex("stucco014door", 128, 128, (c) => {
      c.fillStyle = "#dccfb6"; c.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 1400; i++) { c.fillStyle = random(`sd${i}`) < 0.5 ? "rgba(60,50,40,0.07)" : "rgba(255,250,240,0.07)"; c.fillRect(random(`sdx${i}`) * 128, random(`sdy${i}`) * 128, 2, 2); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  }, []);
  return (
    <group>
      <mesh position={[0, 1.5, -0.1]} material={stucco} receiveShadow><boxGeometry args={[4, 3, 0.2]} /></mesh>
      {/* 扉（4枚の浅い羽目板）と枠 */}
      <mesh position={[0, 1.05, 0.02]} material={paint} castShadow receiveShadow><boxGeometry args={[0.92, 2.1, 0.05]} /></mesh>
      {[[-0.2, 1.55], [0.2, 1.55], [-0.2, 0.6], [0.2, 0.6]].map(([x, y], k) => <mesh key={k} position={[x, y, 0.05]} material={paint}><boxGeometry args={[0.3, k < 2 ? 0.7 : 0.8, 0.012]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, 1.08, 0.03]} material={paint}><boxGeometry args={[0.08, 2.2, 0.08]} /></mesh>)}
      <mesh position={[0, 2.2, 0.03]} material={paint}><boxGeometry args={[1.08, 0.08, 0.08]} /></mesh>
      {/* 丸い握りと、その上の補助錠（鍵穴は暗い小さな形） */}
      <mesh position={[0.34, 0.98, 0.08]} rotation={[Math.PI / 2, 0, 0]} material={brass}><cylinderGeometry args={[0.03, 0.03, 0.06, 18]} /></mesh>
      <mesh position={[0.34, 0.98, 0.12]} material={brass}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
      <mesh position={[0.34, 1.2, 0.055]} rotation={[Math.PI / 2, 0, 0]} material={brass}><cylinderGeometry args={[0.03, 0.03, 0.02, 18]} /></mesh>
      <mesh position={[0.34, 1.2, 0.066]}><boxGeometry args={[0.006, 0.02, 0.002]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      {/* 足もとの玄関マット（無地） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.45]}><planeGeometry args={[0.8, 0.5]} /><meshStandardMaterial color="#6a5a46" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 1]}><planeGeometry args={[4, 2.2]} /><meshStandardMaterial color="#b8b4aa" roughness={0.9} /></mesh>
    </group>
  );
};

/** 家の鍵（真ちゅう。頭と刃）。前は +z（刃の先） */
const HouseKey014: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => {
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c0a058", roughness: 0.28, metalness: 0.85 }), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh material={brass}><cylinderGeometry args={[0.014, 0.014, 0.003, 16]} /></mesh>
      <mesh position={[0, 0, 0.032]} material={brass}><boxGeometry args={[0.008, 0.0025, 0.04]} /></mesh>
    </group>
  );
};

export const InsertSuburbHouse014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 昼、通りの向かいの歩道から新しい家と、車寄せの新しいセダンと小型トラック
    a: [{ pos: [-2.5, 1.6, 19.2], target: [-6.5, 1.5, 1.5], fov: 42 }, { pos: [-2.5, 1.6, 19.2], target: [-6.5, 1.5, 1.5], fov: 42 }],
    // 玄関の扉の前（扉の正面より少し左、約2m から。右から伸びた腕の手元が、鍵を補助錠に近づける。手は画面の小さな一部、腕の切り口は画面の外：visuals.md）
    b: [{ pos: [-0.35, 1.45, 1.9], target: [0.15, 1.08, 0], fov: 40 }, { pos: [-0.35, 1.45, 1.9], target: [0.15, 1.08, 0], fov: 40 }],
    // 夕方、似た家が並ぶ通りを少し高い所から（東から西へ）
    c: [{ pos: [40, 9.5, 24], target: [-10, 1.5, 6], fov: 44 }, { pos: [40, 9.5, 24], target: [-10, 1.5, 6], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = variant === "c" ? LOOK014.dusk : LOOK014.day;
  const lit = variant === "c" ? 1 : 0;
  if (variant === "b") {
    return (
      <Stage fog={0.004} exposure={1.0} bg="#d8d4cc" hemi={["#f2f0ea", "#6a5c44", 1.1]} bloom={0}>
        <Cam006 from={from} to={to} near={0.02} far={40} />
        <directionalLight position={[-6, 8, 9]} intensity={2.0} color="#fff2dc" castShadow shadow-mapSize={[1024, 1024]} />
        <FrontDoor014 />
        {/* 右から伸びた腕（袖は無地のシャツ）と、指先の家の鍵。体は画面の外 */}
        <Forearm position={[0.5, 1.2, 0.17]} rotation={[0, -2.36, 0]} sleeve="#3a4256" />
        {/* 袖の続き（腕の切り口が画面の中に見えないよう、画面の外まで伸ばす） */}
        <group position={[0.5, 1.2, 0.17]} rotation={[0, -2.36, 0]}>
          <mesh position={[0, 0, -0.8]} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.05, 0.058, 0.8, 14]} /><meshStandardMaterial color="#3a4256" roughness={0.85} /></mesh>
        </group>
        <group position={[0.43, 1.2, 0.1]} scale={1.5}><HouseKey014 position={[0, 0, 0]} rotation={[0, -2.356, Math.PI / 2]} /></group>
      </Stage>
    );
  }
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={lit ? 0.3 : 0}>
      <Cam006 from={from} to={to} near={0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow {...SHADOW} />
      <Suburb014 look={look} lit={lit} />
      {/* a：車寄せの新しい大きなセダンと小型トラック（車名・ナンバーなし） */}
      {variant === "a" ? (
        <>
          <Sedan90 position={[-11.3, 0, 4.6]} rotationY={Math.PI / 2} color="#2e3a4c" />
          <Pickup97 position={[-8.7, 0, 4.4]} rotationY={Math.PI / 2} color="#cfcac0" />
        </>
      ) : null}
    </Stage>
  );
};

/* ---------- 会社の書類と鍵 ---------- */

/** スタンプ台（平らな缶に、暗い紺のインク。赤は使わない）と、木の柄のゴム印 */
const StampSet014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.008, 0]} castShadow><boxGeometry args={[0.15, 0.016, 0.1]} /><meshStandardMaterial color="#3c3e42" roughness={0.4} metalness={0.5} /></mesh>
    <mesh position={[0, 0.0165, 0]}><boxGeometry args={[0.13, 0.002, 0.08]} /><meshStandardMaterial color="#1c2438" roughness={0.9} /></mesh>
    <group position={[0.16, 0, 0.02]}>
      <mesh position={[0, 0.012, 0]} castShadow><boxGeometry args={[0.07, 0.024, 0.04]} /><meshStandardMaterial color="#6a4a2e" roughness={0.6} /></mesh>
      <mesh position={[0, 0.055, 0]} castShadow><cylinderGeometry args={[0.012, 0.016, 0.06, 12]} /><meshStandardMaterial color="#6a4a2e" roughness={0.6} /></mesh>
      <mesh position={[0, 0.09, 0]}><sphereGeometry args={[0.02, 12, 10]} /><meshStandardMaterial color="#6a4a2e" roughness={0.6} /></mesh>
    </group>
  </group>
);

/** 茶色の紙ばさみ（中に書類。無地） */
const Folder014: React.FC<{ position: V3; rotY?: number; seed: number }> = ({ position, rotY = 0, seed }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.004, 0]} castShadow><boxGeometry args={[0.24, 0.008, 0.31]} /><meshStandardMaterial color="#c8a96e" roughness={0.85} /></mesh>
    <PaperStack position={[0.004, 0.008, 0.008]} rotY={0} seed={seed} n={3} />
    <mesh position={[0, 0.024, -0.005]} castShadow><boxGeometry args={[0.24, 0.004, 0.3]} /><meshStandardMaterial color="#cfb07a" roughness={0.85} /></mesh>
  </group>
);

/** 事務所の机の一式（壁は z=-1.2。左に昼の窓、窓の光） */
const Office014: React.FC<{ wallTone: string }> = ({ wallTone }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial color="#5e5a52" roughness={0.9} /></mesh>
    <mesh position={[0, 1.5, -1.2]} receiveShadow><planeGeometry args={[8, 3]} /><meshStandardMaterial color={wallTone} roughness={0.9} /></mesh>
    {/* 左の壁の窓（外は明るい昼。ブラインドは描かない） */}
    <mesh position={[-1.6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[6, 3]} /><meshStandardMaterial color={wallTone} roughness={0.9} /></mesh>
    <mesh position={[-1.59, 1.6, -0.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.6, 1.2]} /><meshStandardMaterial color="#eef2f4" emissive="#e8eef2" emissiveIntensity={0.9} /></mesh>
    <directionalLight position={[-6, 4.5, -0.3]} intensity={2.2} color="#fff2dc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
  </group>
);

export const InsertKeysPapers014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 机の上の書類の束とスタンプ台に、斜め上からゆっくり寄る（約0.3m）
    a: [{ pos: [0.45, 1.42, 0.85], target: [0.0, 0.76, -0.15], fov: 40 }, { pos: [0.36, 1.3, 0.62], target: [0.0, 0.76, -0.15], fov: 40 }],
    // 壁の鍵掛けの板（家の鍵の束）と、手前の机の名義の書類の束
    b: [{ pos: [0.35, 1.35, 1.15], target: [0.05, 1.32, -1.1], fov: 42 }, { pos: [0.35, 1.35, 1.15], target: [0.05, 1.32, -1.1], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={0.01} exposure={1.2} bg="#2a2824" hemi={["#e4e2da", "#2c2a26", 0.95]} bloom={0}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      <pointLight position={[0.3, 2.4, 0.4]} intensity={5} distance={6} decay={1.5} color="#f2eee4" />
      <Office014 wallTone={variant === "b" ? "#c8bca4" : "#d2cbbc"} />
      <Desk position={[0, 0, -0.35]} w={1.6} />
      {variant === "a" ? (
        <group>
          {/* 書類の束（紙ばさみと、ひもでまとめた束）とスタンプ台 */}
          <Folder014 position={[-0.15, 0.76, -0.2]} rotY={0.15} seed={41} />
          <Folder014 position={[-0.12, 0.79, -0.22]} rotY={0.05} seed={42} />
          <PaperStack position={[0.25, 0.76, -0.3]} rotY={-0.2} seed={43} n={8} />
          <StampSet014 position={[0.3, 0.76, -0.1]} rotY={-0.3} />
          <PaperStack position={[-0.45, 0.76, 0.0]} rotY={0.4} seed={44} n={3} />
        </group>
      ) : (
        <group>
          {/* 壁の鍵掛けの板（家の鍵の束。数は数えられない程度に多く）と、机の上の名義の書類の束 */}
          <KeyBoard014 position={[0.05, 1.62, -1.18]} cols={8} rows={5} fill={0.85} brass tone="#c8b48a" />
          <Folder014 position={[-0.25, 0.76, -0.15]} rotY={0.1} seed={51} />
          <Folder014 position={[-0.22, 0.79, -0.18]} rotY={-0.05} seed={52} />
          <Folder014 position={[-0.24, 0.82, -0.14]} rotY={0.18} seed={53} />
          <PaperStack position={[0.3, 0.76, -0.25]} rotY={-0.15} seed={54} n={6} />
        </group>
      )}
    </Stage>
  );
};

/* ---------- 大通りの事務所ビル ---------- */

/** 事務所ビル（10階建て。横に連なる窓の帯と、コンクリートの腰の帯。縦の桟は描かない：細かい縦の並びは画素と干渉する）。正面は +z */
const Tower014: React.FC<{ position: V3; w: number; d: number; floors: number; tone: string; glass: string }> = ({ position, w, d, floors, tone, glass }) => {
  const FH = 3.6;
  const H = floors * FH + 5;
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: tone, roughness: 0.85 }), [tone]);
  const glassM = useMemo(() => new THREE.MeshStandardMaterial({ color: glass, roughness: 0.18, metalness: 0.55 }), [glass]);
  return (
    <group position={position}>
      <mesh position={[0, H / 2, -d / 2]} material={concrete} castShadow receiveShadow><boxGeometry args={[w, H, d]} /></mesh>
      {/* 窓の帯（正面と両横。壁から 3cm 前） */}
      {Array.from({ length: floors }, (_, f) => 5 + f * FH + 1.6).map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.03]} material={glassM}><planeGeometry args={[w - 1.2, 1.9]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.03), y, -d / 2]} rotation={[0, s * Math.PI / 2, 0]} material={glassM}><planeGeometry args={[d - 1.2, 1.9]} /></mesh>)}
        </group>
      ))}
      {/* 1階の入口（暗いガラスの面と、上の張り出し） */}
      <mesh position={[0, 2.2, 0.03]} material={glassM}><planeGeometry args={[w * 0.6, 4.0]} /></mesh>
      <mesh position={[0, 4.6, 1.6]} castShadow><boxGeometry args={[w * 0.5, 0.35, 3.2]} /><meshStandardMaterial color="#8a8680" roughness={0.7} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * w * 0.22, 2.3, 3.0]} castShadow><cylinderGeometry args={[0.2, 0.2, 4.6, 14]} /><meshStandardMaterial color="#b8b2a6" roughness={0.7} /></mesh>)}
      <mesh position={[0, H + 0.4, -d / 2]}><boxGeometry args={[w - 4, 0.8, d - 4]} /><meshStandardMaterial color="#8a8680" roughness={0.8} /></mesh>
    </group>
  );
};

const Boulevard014: React.FC<{ look: Look014 }> = ({ look }) => {
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 4); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#6a6a6e", roughness: 0.9 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b2aea4", roughness: 0.92 }), []);
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#7a7870" roughness={0.95} /></mesh>
      {/* 大通り（z 8〜30、真ん中に細い中央分離帯）と、両側の歩道 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 19]} receiveShadow material={road}><planeGeometry args={[700, 22]} /></mesh>
      <mesh position={[0, 0.1, 19]} receiveShadow><boxGeometry args={[700, 0.2, 1.4]} /><meshStandardMaterial color="#a8a49a" roughness={0.9} /></mesh>
      <mesh position={[0, 0.06, 5.5]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 5]} /></mesh>
      <mesh position={[0, 0.06, 32.5]} receiveShadow material={walk}><boxGeometry args={[700, 0.12, 5]} /></mesh>
      {/* 事務所ビル（真ん中）と両どなりの低いビル */}
      <Tower014 position={[0, 0, 0]} w={34} d={26} floors={10} tone="#c8c0b0" glass="#3a4654" />
      <Tower014 position={[-44, 0, 0]} w={30} d={24} floors={5} tone="#b4aea2" glass="#465260" />
      <Tower014 position={[42, 0, -2]} w={26} d={22} floors={7} tone="#d0c8b8" glass="#3e4a58" />
      <Tower014 position={[-10, 0, 66]} w={40} d={24} floors={6} tone="#bdb5a6" glass="#424e5c" />
      {/* 歩道のヤシ（並木） */}
      {[-60, -40, -20, 20, 40, 60, 80, -80].map((x, i) => <Palm014 key={x} position={[x, 0, 7.4]} h={15 + random(`bp${i}`) * 4} seed={100 + i} color="#3a4a30" />)}
      {[-50, -25, 0, 25, 50].map((x, i) => <Palm014 key={`m${x}`} position={[x, 0, 19]} h={13 + random(`bm${i}`) * 3} seed={120 + i} color="#3a4a30" />)}
    </group>
  );
};

export const InsertOfficeTower014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 1997年の昼、大通りの向かいの歩道から見上げる（ヤシの並木）
    a: [{ pos: [-26, 1.7, 33.5], target: [2, 14, -2], fov: 46 }, { pos: [-26, 1.7, 33.5], target: [2, 14, -2], fov: 46 }],
    // 2000年の昼、入口の前の歩道から（無地のセダンと、入口の遠い人影）
    b: [{ pos: [16, 1.65, 9.6], target: [-2, 2.3, 2.5], fov: 42 }, { pos: [16, 1.65, 9.6], target: [-2, 2.3, 2.5], fov: 42 }],
    // c（2026-12-01 checks）：2000年の夕方、通りの向かいの歩道の右から引いて（入口の前に車はない。止める）
    c: [{ pos: [24, 1.8, 34], target: [-3, 7, 0], fov: 44 }, { pos: [24, 1.8, 34], target: [-3, 7, 0], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = variant === "c" ? LOOK014.dusk : LOOK014.day;
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={0}>
      <Cam006 from={from} to={to} near={0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow {...SHADOW} />
      <Boulevard014 look={look} />
      {variant === "b" ? (
        <>
          <Sedan90 position={[-3.5, 0, 9.6]} rotationY={Math.PI / 2} color="#3a3e46" />
          <Figure clip="Idle_Loop" position={[-1.2, 0.12, 4.2]} rotationY={0.3} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[-2.3, 0.12, 4.6]} rotationY={1.2} build={AGENT_97B} glasses={false} timeOffset={0.6} />
        </>
      ) : variant === "c" ? (
        <Figure clip="Idle_Loop" position={[6.5, 0.12, 5.2]} rotationY={0.6} build={AGENT_97B} glasses={false} />
      ) : (
        <Pickup97 position={[30, 0, 9.4]} rotationY={0} color="#6a7480" />
      )}
    </Stage>
  );
};

/* ---------- ラスベガスの夜の通り ---------- */

/** 1990年代の通りの大きな建物の前面（色の帯のネオン。文字・店名なし。明るさは抑える） */
const NeonFront014: React.FC<{ position: V3; w: number; h: number; colors: string[]; seed: number; rotY?: number }> = ({ position, w, h, colors, seed, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, -6]} castShadow receiveShadow><boxGeometry args={[w, h, 12]} /><meshStandardMaterial color="#2a2830" roughness={0.8} /></mesh>
    {/* 横の帯（太め）と、角の縦の帯 */}
    {colors.map((c, k) => (
      <mesh key={k} position={[0, 4 + k * (h - 6) / Math.max(1, colors.length - 1), 0.05]}><planeGeometry args={[w - 2, 0.5]} /><meshStandardMaterial color="#111" emissive={c} emissiveIntensity={0.85} /></mesh>
    ))}
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 - 0.6), h / 2, 0.06]}><planeGeometry args={[0.6, h - 2]} /><meshStandardMaterial color="#111" emissive={colors[(seed + (s > 0 ? 1 : 0)) % colors.length]} emissiveIntensity={0.7} /></mesh>)}
    {/* 入口の明るいひさし（暖色。にじまない明るさ） */}
    <mesh position={[0, 3.2, 1.5]}><boxGeometry args={[w * 0.5, 0.3, 3]} /><meshStandardMaterial color="#3a3026" emissive="#ffd8a0" emissiveIntensity={0.6} /></mesh>
    <pointLight position={[0, 2.6, 3.5]} intensity={22} distance={14} decay={1.5} color="#ffd8a0" />
  </group>
);

/** 縦長の看板の柱（色の面だけ。文字なし） */
const Pylon014: React.FC<{ position: V3; h: number; colors: [string, string] }> = ({ position, h, colors }) => (
  <group position={position}>
    <mesh position={[0, h / 2, 0]} castShadow><boxGeometry args={[0.8, h, 0.8]} /><meshStandardMaterial color="#3a3a40" roughness={0.6} /></mesh>
    <mesh position={[0, h - 4, 0]}><boxGeometry args={[3.2, 7, 0.6]} /><meshStandardMaterial color="#111" emissive={colors[0]} emissiveIntensity={0.8} /></mesh>
    <mesh position={[0, h - 9.5, 0]}><boxGeometry args={[2.6, 3, 0.6]} /><meshStandardMaterial color="#111" emissive={colors[1]} emissiveIntensity={0.7} /></mesh>
  </group>
);

export const InsertVegasNight014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const look = LOOK014.night;
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夜の通りを、歩道から斜めに（右に建物の前面のネオンの帯、奥に看板の柱。止める）
    a: [{ pos: [-30, 1.8, 26], target: [10, 8, -2], fov: 46 }, { pos: [-30, 1.8, 26], target: [10, 8, -2], fov: 46 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const road = useMemo(() => {
    const tx = asphalt014().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(70, 4); tx.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: tx, color: "#4a4a50", roughness: 0.85 });
  }, []);
  // 歩道の遠い人影（毎秒0.98m、rate 0.85。カメラから 25m 以上）
  const walker = (x0: number, dir: number, z: number) => (s: number): V3 => [x0 + dir * s * 0.98, 0.12, z];
  return (
    <Stage fog={0.004} exposure={1.45} bg="#141222" hemi={["#5a5a80", "#1a1218", 0.7]} bloom={0.35}>
      <Cam006 from={from} to={to} near={0.2} far={1800} />
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#2c2a2c" roughness={0.95} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 18]} receiveShadow material={road}><planeGeometry args={[700, 20]} /></mesh>
      <mesh position={[0, 0.06, 5.5]} receiveShadow><boxGeometry args={[700, 0.12, 5]} /><meshStandardMaterial color="#6a6660" roughness={0.9} /></mesh>
      <mesh position={[0, 0.06, 30.5]} receiveShadow><boxGeometry args={[700, 0.12, 5]} /><meshStandardMaterial color="#6a6660" roughness={0.9} /></mesh>
      {/* 通りの北の大きな建物の前面（色の帯）と看板の柱 */}
      <NeonFront014 position={[-12, 0, 0]} w={34} h={18} colors={["#c0408a", "#3aa0c0", "#d0a040"]} seed={0} />
      <NeonFront014 position={[28, 0, -4]} w={40} h={24} colors={["#d0a040", "#8a50c0", "#40a080", "#c0408a"]} seed={1} />
      <NeonFront014 position={[70, 0, -2]} w={30} h={14} colors={["#3aa0c0", "#d0a040"]} seed={2} />
      <Pylon014 position={[8, 0, 6.6]} h={22} colors={["#d0a040", "#c0408a"]} />
      <Pylon014 position={[50, 0, 6.6]} h={26} colors={["#3aa0c0", "#8a50c0"]} />
      {/* 南の建物（暗い壁。遠くで低い帯） */}
      <NeonFront014 position={[10, 0, 36]} w={50} h={12} colors={["#40a080", "#d0a040"]} seed={3} rotY={Math.PI} />
      {[[-40, 0, 7.4, 15], [-20, 0, 7.4, 14], [90, 0, 7.4, 16], [-60, 0, 29, 15]].map(([x, y, z, h], i) => <Palm014 key={i} position={[x, y, z]} h={h} seed={140 + i} color="#141a12" />)}
      {/* 歩道の遠い人影 */}
      <Figure clip="Walk_Loop" rate={0.85} path={walker(-7, -1, 5.0)} rotationY={-Math.PI / 2} build={GUESTS_97[0]} glasses={false} />
      <Figure clip="Walk_Loop" rate={0.85} path={walker(-5.5, -1, 5.8)} rotationY={-Math.PI / 2} build={GUESTS_97[1]} glasses={false} timeOffset={0.4} />
      <Figure clip="Walk_Loop" rate={0.85} path={walker(-20, 1, 5.3)} rotationY={Math.PI / 2} build={WORKERS_97[1]} glasses={false} timeOffset={0.8} />
      {/* 歩道ぞいの街灯（光だけ。柱は暗い） */}
      {[-30, -6, 18, 42].map((x) => (
        <group key={x}>
          <mesh position={[x, 4.5, 8.2]}><cylinderGeometry args={[0.12, 0.14, 9, 10]} /><meshStandardMaterial color="#2a2a2e" roughness={0.6} /></mesh>
          <pointLight position={[x, 8.6, 7.4]} intensity={60} distance={18} decay={1.5} color="#ffd2a0" />
        </group>
      ))}
    </Stage>
  );
};
