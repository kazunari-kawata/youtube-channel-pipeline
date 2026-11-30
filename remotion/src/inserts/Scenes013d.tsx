/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（4）：丘の上の家、メキシコのカリブ海、逮捕の朝の通り、連邦の法廷。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   stone_house（丘の上の大きな石造りの家。実在の家に似せない。門と通りは出さない。人物なし）
 *     a 秋の昼（カメラはゆっくり寄る）  b 車寄せの新しい車2台と玄関の一部（止める）  c 冬の夜を遠くから（窓の明かり。止める）  d 夕暮れを遠くから（止める）
 *   cancun_97（メキシコのカリブ海の町。ホテル・店の名前なし）
 *     a 昼の海辺とガントの遠い後ろ姿  b 昼のホテルの部屋の机の、口を折った紙袋と手元  c 夕暮れの通り：両手を後ろに回したガントと私服の男2人（F-030 の形。止める）
 *     d 昼の海辺のホテルの外観を遠くから（止める）
 *   morning_street_98 a（1998年3月の朝の住宅地の通り。止まった無地のセダンの列、警光灯なし。家は木の影の中で遠く。人物は遠いシルエット）
 *   courtroom_99（1999年の連邦の法廷。木の壁、判事の席、星条旗。判事は描かない。人は遠い後ろ姿だけ）  a 後ろの傍聴席から  b 横から
 * チラつき対策：水のある場面はカメラを止め、波の模様は淡く、ゆっくり流す。旗の縞は止めたカメラで遠くから。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, AGENT_97B, GHANTT_MX } from "./People013";
import { Forest } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Ranch010, Sky010, Stops } from "./Scenes010b";
import { Sedan06 } from "./Scenes011b";
import { LeafWood } from "./Scenes013c";
import { HANDS_BEHIND } from "./ScenesArrest";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);
const rep = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};
/** 後ろの男：左手を前へ出し、前に立つ人の腕に添える（002 の逮捕の場面と同じ形） */
const HOLD_ARM: Record<string, [number, number, number]> = { "DEF-upper_armL": [0.6, 0, -0.15], "DEF-forearmL": [0.45, 0, 0] };
/** メキシコの私服の男2人（制服・記章なし） */
const MX_MAN_A: Build = { shoulder: 0.94, width: 1.08, jacket: "#d6d0c0", trousers: "#4a4a44", shoes: "#2a2420", skin: "#16110e", hair: "#1a1410", suit: { shirt: "#16110e", lapel: "#ddd8c8" } };
const MX_MAN_B: Build = { shoulder: 0.92, width: 1.06, jacket: "#3e4a5c", trousers: "#2c2e34", shoes: "#1a1a1a", skin: "#16110e", hair: "#1a1410" };
/** 海辺の観光客（遠い人影。夏の明るい服） */
const TOURISTS: Build[] = [
  { shoulder: 0.9, width: 1.0, jacket: "#e8e2d0", trousers: "#5a7a9a", shoes: "#d8d0c0", skin: "#16110e", hair: "#6a4a2e" },
  { shoulder: 0.76, width: 0.84, jacket: "#d98a6a", trousers: "#e0d8c4", shoes: "#d8d0c0", skin: "#16110e", hair: "#3a2a1a", longHair: true, female: "blouse" },
  { shoulder: 0.88, width: 1.04, jacket: "#7a9a6a", trousers: "#c8b894", shoes: "#d8d0c0", skin: "#16110e", hair: "#2a2018" },
];
/** 法廷の人（遠い後ろ姿） */
const COURT_PEOPLE: Build[] = [
  { shoulder: 0.9, width: 1.04, jacket: "#3a3c42", trousers: "#2c2e34", shoes: "#111", skin: "#16110e", hair: "#3a2c20", suit: { shirt: "#d6d2c8", tie: "#3a3040" } },
  { shoulder: 0.76, width: 0.84, jacket: "#6a5a64", trousers: "#2a2a30", shoes: "#1a1816", skin: "#16110e", hair: "#5a3e28", longHair: true, female: "blouse" },
  { shoulder: 0.92, width: 1.08, jacket: "#5a5446", trousers: "#3a3832", shoes: "#151311", skin: "#16110e", hair: "#20180f" },
  { shoulder: 0.88, width: 1.0, jacket: "#2c3444", trousers: "#262a34", shoes: "#111", skin: "#16110e", hair: "#6a5a48", suit: { shirt: "#cfd3d6", tie: "#5a3a3a" } },
];

/* ---------- 質感 ---------- */

/** 積んだ石の壁（不ぞろいの石と目地。明暗の差は控えめ） */
const stoneTex = () =>
  canvasTex("stonewall013", 256, 256, (c) => {
    c.fillStyle = "#6e665a"; c.fillRect(0, 0, 256, 256);
    const tones = ["#a39a88", "#958b78", "#ab9f8a", "#8d8676", "#9e927c"];
    let y = 0, r = 0;
    while (y < 256) {
      const h = 22 + random(`sh${r}`) * 16;
      let x = -random(`so${r}`) * 30;
      let k = 0;
      while (x < 256) {
        const w = 30 + random(`sw${r}-${k}`) * 40;
        c.fillStyle = tones[Math.floor(random(`st${r}-${k}`) * tones.length)];
        c.beginPath(); c.roundRect(x + 2, y + 2, w - 4, h - 4, 6); c.fill();
        x += w; k++;
      }
      y += h; r++;
    }
  });
const grassTex = (tone: string) =>
  canvasTex(`grass013d-${tone}`, 256, 256, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { c.fillStyle = random(`gg${i}`) < 0.5 ? "rgba(40,50,25,0.22)" : "rgba(150,140,90,0.18)"; c.fillRect(random(`gx${i}`) * 256, random(`gy${i}`) * 256, 2, 3); }
  });
const sandTex = () =>
  canvasTex("sand013", 256, 256, (c) => {
    c.fillStyle = "#e9dfc8"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { c.fillStyle = random(`sn${i}`) < 0.5 ? "rgba(180,160,120,0.18)" : "rgba(255,255,250,0.2)"; c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 2, 2); }
  });
/** 浅い海（ターコイズ。うねりの筋は淡く太め） */
const seaTex = () =>
  canvasTex("sea013", 256, 256, (c) => {
    c.fillStyle = "#3fa6b0"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${0.04 + random(`wv${i}`) * 0.05})`; c.fillRect(0, random(`wy${i}`) * 256, 256, 3 + random(`wh${i}`) * 5); }
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(20,90,110,${0.05 + random(`wd${i}`) * 0.05})`; c.fillRect(0, random(`wz${i}`) * 256, 256, 4 + random(`wk${i}`) * 6); }
  });
const asphaltTex = () =>
  canvasTex("asphalt013d", 256, 256, (c) => {
    c.fillStyle = "#5a5a5c"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { const v = 70 + Math.floor(random(`aa${i}`) * 60); c.fillStyle = `rgba(${v},${v},${v},0.25)`; c.fillRect(random(`ax${i}`) * 256, random(`ay${i}`) * 256, 2, 2); }
  });
const stuccoTex = (tone: string) =>
  canvasTex(`stucco013-${tone}`, 128, 128, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 800; i++) { c.fillStyle = random(`su${i}`) < 0.5 ? "rgba(0,0,0,0.05)" : "rgba(255,255,255,0.06)"; c.fillRect(random(`sx${i}`) * 128, random(`sy${i}`) * 128, 3, 3); }
  });
/** 星条旗を縦に吊るした形（縞は縦、青の地は左上。白い点は星の代わり。遠くから見る大きさで） */
const flagTex = () =>
  canvasTex("flag013v", 200, 380, (c) => {
    for (let k = 0; k < 13; k++) { c.fillStyle = k % 2 ? "#f0ece2" : "#9a2a2e"; c.fillRect((k * 200) / 13, 0, 200 / 13 + 1, 380); }
    c.fillStyle = "#2a3460"; c.fillRect(0, 0, (7 * 200) / 13, 152);
    c.fillStyle = "#e8e6e0";
    for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 4 : 5); k++) { c.beginPath(); c.arc(10 + k * 20 + (r % 2 ? 10 : 0), 10 + r * 15.5, 2.6, 0, Math.PI * 2); c.fill(); }
  });
const woodPanelTex = (tone: string) =>
  canvasTex(`panel013-${tone}`, 256, 256, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(40,25,15,${0.06 + random(`wg${i}`) * 0.06})`; c.lineWidth = 2; c.beginPath(); const x = random(`wx${i}`) * 256; c.moveTo(x, 0); c.bezierCurveTo(x + 10, 80, x - 10, 170, x + 6, 256); c.stroke(); }
    c.fillStyle = "rgba(30,18,10,0.35)"; c.fillRect(0, 0, 256, 5); c.fillRect(0, 0, 5, 256);
  });
const kraftTex = () =>
  canvasTex("kraft013", 128, 128, (c) => {
    c.fillStyle = "#a9875a"; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 600; i++) { c.fillStyle = random(`kr${i}`) < 0.5 ? "rgba(90,60,30,0.15)" : "rgba(220,190,150,0.15)"; c.fillRect(random(`kx${i}`) * 128, random(`ky${i}`) * 128, 3, 1); }
    c.strokeStyle = "rgba(80,55,30,0.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(20, 0); c.lineTo(30, 128); c.moveTo(90, 0); c.lineTo(84, 128); c.stroke();
  });

/* ---------- stone_house：丘の上の石造りの家 ---------- */

/** 丘の高さ（家の周り r<28m は平ら、その外はなだらかに下がる） */
const HILL = 5;
const hillH = (x: number, z: number) => {
  const r = Math.hypot(x, z - 2);
  const t = Math.min(1, Math.max(0, (r - 28) / 47));
  return HILL * (1 - t * t * (3 - 2 * t));
};
const Hill: React.FC<{ tone: string }> = ({ tone }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(400, 400, 160, 160);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, hillH(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(grassTex(tone), 100, 100), roughness: 1 }), [tone]);
  return <mesh geometry={geo} material={mat} receiveShadow />;
};

/** 窓（白い枠、暗いガラス。lit で明かり）。前が +z */
const HouseWindow: React.FC<{ position: V3; w?: number; h?: number; lit: number }> = ({ position, w = 1.0, h = 1.5, lit }) => (
  <group position={position}>
    <mesh position={[0, 0, 0.02]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#1a1f26" roughness={0.2} metalness={0.3} emissive="#ffcf8e" emissiveIntensity={lit} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.05), 0, 0.05]}><boxGeometry args={[0.1, h + 0.2, 0.08]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * (h / 2 + 0.05), 0.05]}><boxGeometry args={[w + 0.2, 0.1, 0.08]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
    <mesh position={[0, 0, 0.04]}><boxGeometry args={[0.05, h, 0.04]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>
    <mesh position={[0, 0.1, 0.04]}><boxGeometry args={[w, 0.05, 0.04]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>
  </group>
);

/** 切妻の屋根（x の向きに長い。幅 w、奥行き d、高さ h） */
const GableRoof: React.FC<{ position: V3; len: number; d: number; h: number; color: string }> = ({ position, len, d, h, color }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2 - 0.5, 0); s.lineTo(0, h); s.lineTo(d / 2 + 0.5, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len + 0.6, bevelEnabled: false });
    g.translate(0, 0, -(len + 0.6) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [len, d, h]);
  return <mesh position={position} geometry={geo} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.85} /></mesh>;
};

/** 大きな石造りの家（正面は +z。2階建ての本体と、右の平屋の棟、煙突、玄関の小さな屋根と柱） */
const StoneHouse: React.FC<{ lit: number }> = ({ lit }) => {
  const stoneFront = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex(), 14 / 1.4, 7 / 1.4), roughness: 0.9 }), []);
  const stoneSide = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex(), 10 / 1.4, 7 / 1.4), roughness: 0.9 }), []);
  const stoneWing = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex(), 6 / 1.4, 4.2 / 1.4), roughness: 0.9 }), []);
  const roof = "#3c3e44";
  return (
    <group>
      {/* 本体 */}
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow><boxGeometry args={[14, 7, 10]} /><meshStandardMaterial color="#8d8676" roughness={0.9} /></mesh>
      <mesh position={[0, 3.5, 5.01]} material={stoneFront}><planeGeometry args={[14, 7]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 7.01, 3.5, 0]} rotation={[0, s * Math.PI / 2, 0]} material={stoneSide}><planeGeometry args={[10, 7]} /></mesh>)}
      <GableRoof position={[0, 7, 0]} len={14} d={10} h={3.6} color={roof} />
      {/* 右の平屋の棟 */}
      <mesh position={[10, 2.1, -0.5]} castShadow receiveShadow><boxGeometry args={[6, 4.2, 8]} /><meshStandardMaterial color="#8d8676" roughness={0.9} /></mesh>
      <mesh position={[10, 2.1, 3.51]} material={stoneWing}><planeGeometry args={[6, 4.2]} /></mesh>
      <GableRoof position={[10, 4.2, -0.5]} len={6} d={8} h={2.4} color={roof} />
      {/* 煙突 */}
      <mesh position={[-5.2, 9.4, -1.5]} castShadow><boxGeometry args={[1.2, 4.0, 1.2]} /><meshStandardMaterial map={stoneWing.map} roughness={0.9} /></mesh>
      {/* 窓：2階に5つ、1階に4つ、棟に2つ */}
      {[-5.2, -2.6, 0, 2.6, 5.2].map((x) => <HouseWindow key={`u${x}`} position={[x, 5.1, 5.0]} lit={lit * (random(`hw${x}`) < 0.6 ? 1 : 0.15)} />)}
      {[-5.2, -2.6, 2.6, 5.2].map((x) => <HouseWindow key={`l${x}`} position={[x, 1.9, 5.0]} h={1.7} lit={lit * (random(`hl${x}`) < 0.75 ? 1 : 0.2)} />)}
      {[8.6, 11.4].map((x) => <HouseWindow key={`w${x}`} position={[x, 1.9, 3.5]} lit={lit * 0.8} />)}
      {/* 玄関（扉、小さな切妻のひさし、2本の柱、石段） */}
      <mesh position={[0, 1.25, 5.03]}><planeGeometry args={[1.3, 2.5]} /><meshStandardMaterial color="#3e2c20" roughness={0.6} /></mesh>
      <GableRoof position={[0, 3.0, 6.3]} len={3.2} d={2.6} h={1.0} color={roof} />
      {[-1.3, 1.3].map((x) => <mesh key={x} position={[x, 1.5, 7.3]} castShadow><cylinderGeometry args={[0.14, 0.16, 3.0, 12]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
      {[0, 1].map((k) => <mesh key={k} position={[0, 0.1 + k * 0.18 - 0.05, 7.0 + (1 - k) * 0.35]} receiveShadow><boxGeometry args={[3.4, 0.2, 1.4 - k * 0.5]} /><meshStandardMaterial color="#9a9284" roughness={0.9} /></mesh>)}
      {lit > 0 ? <pointLight position={[0, 2.6, 6.6]} intensity={8 * lit} distance={8} decay={1.6} color="#ffcf8e" /> : null}
    </group>
  );
};

type HouseLook = { sky: Stops; bg: string; hemi: [string, string, number]; sun: [string, number, V3]; exp: number; lit: number; grass: string; leaves: string[] };
const HOUSE: Record<string, HouseLook> = {
  autumn: { sky: [[0, "#e2dccc"], [0.15, "#b4c6d6"], [1, "#6a8cb4"]], bg: "#c8ccc8", hemi: ["#f0ece2", "#5a5038", 1.0], sun: ["#fff0d6", 2.3, [-30, 40, 40]], exp: 1.0, lit: 0, grass: "#5f6a3a", leaves: ["#b8742e", "#a85e28", "#c8963e", "#7a6a30"] },
  winterNight: { sky: [[0, "#2a3048"], [0.15, "#161c32"], [1, "#070a16"]], bg: "#10131c", hemi: ["#6a7898", "#14120e", 0.9], sun: ["#9aaacc", 0.7, [20, 40, 30]], exp: 1.35, lit: 1.1, grass: "#4a4a3e", leaves: ["#3a3a30"] },
  dusk: { sky: [[0, "#e8a274"], [0.1, "#a88ea0"], [0.45, "#56669a"], [1, "#27345e"]], bg: "#6a6478", hemi: ["#b0a8c0", "#3a3024", 0.8], sun: ["#ffae7a", 0.9, [-40, 8, 20]], exp: 1.2, lit: 0.9, grass: "#4e5634", leaves: ["#6a5a3a", "#5a4a32"] },
};

export const InsertStoneHouse013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 秋の昼：丘の下の芝から、ゆっくり寄る（約1.5m）
    a: [{ pos: [-10, 5.2, 42], target: [1, 5.6, 2], fov: 38 }, { pos: [-9.6, 5.2, 40.6], target: [1, 5.6, 2], fov: 38 }],
    // 車寄せの車2台と玄関の一部（止める）
    b: [{ pos: [-9.5, 6.4, 17], target: [-1.6, 6.0, 6.5], fov: 40 }, { pos: [-9.5, 6.4, 17], target: [-1.6, 6.0, 6.5], fov: 40 }],
    // 冬の夜を遠くから（止める）。2026-11-30 checks：真ん中の1コマの上位10%の明るさが 19 で、基準 18 すれすれだったので、月明かりと空の光を強めた
    c: [{ pos: [16, 3.4, 58], target: [2, 7, 0], fov: 34 }, { pos: [16, 3.4, 58], target: [2, 7, 0], fov: 34 }],
    // 夕暮れを遠くから（左の斜めから。止める）
    d: [{ pos: [-34, 2.6, 50], target: [2, 7, 0], fov: 34 }, { pos: [-34, 2.6, 50], target: [2, 7, 0], fov: 34 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = variant === "c" ? HOUSE.winterNight : variant === "d" ? HOUSE.dusk : HOUSE.autumn;
  const near = (x: number, z: number) => Math.abs(x) < 16 && z > -8 && z < 16;
  return (
    <Stage fog={0.004} exposure={look.exp} bloom={0} bg={look.bg} hemi={look.hemi}>
      <Cam006 from={from} to={to} near={0.1} far={900} />
      <Sky010 stops={look.sky} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <Hill tone={look.grass} />
      <group position={[0, HILL, 0]}>
        <StoneHouse lit={look.lit} />
        {/* 車寄せ（家の前の左。玄関の前で終わる。門と通りは出さない） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.6, 0.02, 10.0]} receiveShadow><planeGeometry args={[9, 5]} /><meshStandardMaterial color="#8a857a" roughness={0.9} /></mesh>
        {variant === "b" ? (
          <>
            <Sedan06 position={[-5.6, 0, 10.2]} rotationY={-Math.PI / 2 + 0.05} color="#2e3d34" />
            <Sedan06 position={[-2.6, 0, 10.4]} rotationY={-Math.PI / 2 - 0.04} color="#8e9196" />
          </>
        ) : null}
        <LeafWood seed={51} n={18} x={[-22, 24]} z={[-16, 22]} h={[8, 12]} colors={look.leaves} avoid={near} />
      </group>
      <Forest seed={52} n={90} x={[-160, 160]} z={[-150, -50]} h={[12, 18]} color={variant === "c" ? "#141a16" : "#26341f"} />
    </Stage>
  );
};

/* ---------- cancun_97：メキシコのカリブ海の町 ---------- */

/** ヤシ（曲がった幹と、垂れた葉）。leafColor は葉の色 */
const Palm: React.FC<{ position: V3; h: number; lean?: number; rotY?: number; leafColor?: string }> = ({ position, h, lean = 0.12, rotY = 0, leafColor = "#3e6a34" }) => {
  const trunk = useMemo(() => {
    const pts = [0, 0.33, 0.66, 1].map((u) => new THREE.Vector3(Math.sin(u * 1.2) * lean * h, u * h, 0));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.16, 8, false);
  }, [h, lean]);
  const top: V3 = [Math.sin(1.2) * lean * h, h, 0];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={trunk} castShadow><meshStandardMaterial color="#8a7a60" roughness={0.95} /></mesh>
      {Array.from({ length: 9 }, (_, k) => {
        const a = (k / 9) * Math.PI * 2;
        return (
          <group key={k} position={top} rotation={[0, a, 0]}>
            <mesh position={[0.95, -0.25, 0]} rotation={[0, 0, -0.5 - (k % 3) * 0.12]} scale={[1, 0.12, 0.42]} castShadow>
              <sphereGeometry args={[1.0, 10, 6]} />
              <meshStandardMaterial color={leafColor} roughness={0.9} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/** 白い低いホテル・家並み（窓の列は淡く。名前なし）。前が +z */
const WhiteBlock: React.FC<{ position: V3; w: number; h: number; d: number; tone?: string; rotY?: number; balconies?: boolean }> = ({ position, w, h, d, tone = "#eae6dc", rotY = 0, balconies = true }) => {
  const floors = Math.floor(h / 3);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w, h, d]} /><meshStandardMaterial color={tone} roughness={0.85} /></mesh>
      {balconies ? Array.from({ length: floors }, (_, k) => (
        <group key={k}>
          <mesh position={[0, 1.0 + k * 3, d / 2 + 0.6]} castShadow><boxGeometry args={[w - 0.6, 0.15, 1.2]} /><meshStandardMaterial color={tone} roughness={0.85} /></mesh>
          <mesh position={[0, 1.6 + k * 3, d / 2 + 0.02]}><planeGeometry args={[w - 1.2, 1.6]} /><meshStandardMaterial color="#5a7a88" roughness={0.3} metalness={0.3} /></mesh>
        </group>
      )) : null}
      <mesh position={[0, h + 0.2, 0]}><boxGeometry args={[w + 0.3, 0.4, d + 0.3]} /><meshStandardMaterial color="#d8d2c4" roughness={0.8} /></mesh>
    </group>
  );
};

/** 口を折った茶色の紙袋（中身は描かない）。少しふくらんでしわのある胴と、前へ折り下ろした口（2026-11-30 checks：菱形の胴に四角い帯がのって切り株に見えたので作り直した） */
const bagGeo = (w: number, h: number, d: number) => {
  const g = new THREE.BoxGeometry(w, h, d, 8, 10, 6);
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const u = (v.y + h / 2) / h;
    // 胴の真ん中がふくらむ。しわは位置で決まる小さなでこぼこ（面の境目で同じ点は同じだけ動くので割れない）
    const bulge = 1 + 0.05 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    const key = `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
    const n = (random(`bag${key}`) - 0.5) * 0.0025;
    pos.setXYZ(i, v.x * bulge + n, v.y + n * 0.5, v.z * bulge - n);
  }
  g.computeVertexNormals();
  return g;
};
const PaperBag: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: kraftTex(), roughness: 0.95 }), []);
  const flap = useMemo(() => new THREE.MeshStandardMaterial({ map: kraftTex(), color: "#e8dcc8", roughness: 0.95 }), []);
  const crease = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e5232", roughness: 0.95 }), []);
  const geo = useMemo(() => bagGeo(0.16, 0.2, 0.1), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.1, 0]} geometry={geo} material={mat} castShadow receiveShadow />
      {/* 口：上を平らに押さえ、前へ折り下ろした帯（帯の下の影の線で、折ってあると分かるように） */}
      <mesh position={[0, 0.204, 0.0]} material={mat} castShadow><boxGeometry args={[0.165, 0.012, 0.1]} /></mesh>
      <mesh position={[0, 0.183, 0.057]} rotation={[-0.08, 0, 0]} material={flap} castShadow><boxGeometry args={[0.168, 0.05, 0.008]} /></mesh>
      <mesh position={[0, 0.157, 0.058]}><boxGeometry args={[0.168, 0.004, 0.004]} /><meshStandardMaterial color="#5a4128" roughness={0.95} /></mesh>
      {/* 横のまちの折り目（縦の線と、上の V の字） */}
      {[-1, 1].map((sx) => (
        <group key={sx} position={[sx * 0.0865, 0, 0]}>
          <mesh position={[0, 0.085, 0]} material={crease}><boxGeometry args={[0.003, 0.14, 0.003]} /></mesh>
          {[-1, 1].map((sz) => <mesh key={sz} position={[0, 0.17, sz * 0.018]} rotation={[sz * 0.55, 0, 0]} material={crease}><boxGeometry args={[0.003, 0.045, 0.003]} /></mesh>)}
        </group>
      ))}
    </group>
  );
};

export const InsertCancun013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = useInsertDur();
  const t = frame / fps;
  const p = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const sea = useMemo(() => {
    const tx = seaTex().clone();
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(30, 30); tx.needsUpdate = true;
    return tx;
  }, []);
  // 波の筋はごくゆっくり流す（チラつかないように淡く、遅く）
  sea.offset.y = t * 0.004;
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(sandTex(), 60, 30), roughness: 1 }), []);
  const dusk = variant === "c";
  const sky: Stops = dusk ? [[0, "#f0b07a"], [0.1, "#c08a98"], [0.45, "#5a6aa0"], [1, "#2a3a6a"]] : [[0, "#e8f0f0"], [0.12, "#9fd0e6"], [1, "#3f86c4"]];
  if (variant === "b") {
    // ホテルの部屋の机：紙袋。窓の外は海の光
    // 2026-11-30 checks：手は丸い塊に見えたので描かない。袋だけをゆっくり寄って見せる
    const cam: CamKey = { pos: [0.4, 1.16, 0.5], target: [-0.03, 0.87, -0.3], fov: 38 };
    const cam2: CamKey = { pos: [0.34, 1.12, 0.4], target: [-0.03, 0.87, -0.3], fov: 38 };
    return (
      <Stage fog={0.01} exposure={1.0} bloom={0} bg="#d8dcd8" hemi={["#f4f2ea", "#7a6a50", 1.0]}>
        <Cam006 from={cam} to={cam2} near={0.02} far={30} />
        <directionalLight position={[-2, 4, -5]} intensity={2.0} color="#fff4e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} />
        {/* 部屋（白い壁、タイルの床）と窓（外は海と空の光） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#d8cdb8" roughness={0.5} /></mesh>
        <mesh position={[0, 1.4, -1.2]} receiveShadow><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#ece6da" roughness={0.9} /></mesh>
        <group position={[-0.6, 1.55, -1.18]}>
          <mesh><planeGeometry args={[1.6, 1.3]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={canvasTex("seawin013", 16, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#9fd0e6"); g.addColorStop(0.55, "#d8eef2"); g.addColorStop(0.6, "#5ec0c8"); g.addColorStop(1, "#3fa6b0"); c.fillStyle = g; c.fillRect(0, 0, 16, 128); })} emissiveIntensity={1.0} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.82, 0, 0.03]}><boxGeometry args={[0.06, 1.4, 0.06]} /><meshStandardMaterial color="#f2eee4" /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * 0.67, 0.03]}><boxGeometry args={[1.7, 0.06, 0.06]} /><meshStandardMaterial color="#f2eee4" /></mesh>)}
          <mesh position={[0.92, -0.05, 0.08]}><boxGeometry args={[0.3, 1.45, 0.04]} /><meshStandardMaterial color="#d8b47a" roughness={0.9} /></mesh>
        </group>
        {/* 机 */}
        <mesh position={[0, 0.74, -0.35]} castShadow receiveShadow><boxGeometry args={[1.3, 0.04, 0.6]} /><meshStandardMaterial color="#8a6a48" roughness={0.6} /></mesh>
        {[[-0.6, -0.6], [0.6, -0.6], [-0.6, -0.1], [0.6, -0.1]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]}><boxGeometry args={[0.05, 0.72, 0.05]} /><meshStandardMaterial color="#6a4e34" /></mesh>)}
        <PaperBag position={[-0.02, 0.76, -0.3]} rotY={0.25} />
        {/* 机の端の鍵（部屋の鍵の札は無地）とグラス */}
        <mesh position={[0.42, 0.765, -0.42]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.03, 0.08]} /><meshStandardMaterial color="#c8a868" roughness={0.4} metalness={0.4} /></mesh>
        <mesh position={[-0.45, 0.81, -0.45]}><cylinderGeometry args={[0.035, 0.03, 0.1, 18]} /><meshStandardMaterial color="#d8e8ec" transparent opacity={0.45} roughness={0.05} /></mesh>
        <pointLight position={[0, 2.2, 1]} intensity={4} distance={6} decay={1.6} color="#fff6ea" />
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    // 昼の海辺：砂浜から海へ。前にガントの後ろ姿（止める）
    a: [{ pos: [-1.5, 1.7, 14], target: [1.5, 1.6, -20], fov: 42 }, { pos: [-1.5, 1.7, 14], target: [1.5, 1.6, -20], fov: 42 }],
    // 夕暮れの通り（止める）
    c: [{ pos: [1.8, 1.9, 12], target: [-0.2, 1.2, -4], fov: 38 }, { pos: [1.8, 1.9, 12], target: [-0.2, 1.2, -4], fov: 38 }],
    // 海辺のホテルを遠くから（砂浜の端から。止める）
    d: [{ pos: [-60, 2.0, 30], target: [20, 14, -20], fov: 40 }, { pos: [-60, 2.0, 30], target: [20, 14, -20], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={dusk ? 0.006 : 0.003} exposure={dusk ? 1.15 : 0.95} bloom={0} bg={dusk ? "#8a7a8a" : "#bcd6e2"} hemi={dusk ? ["#d8b8b0", "#3a3030", 0.9] : ["#f4f8f8", "#a89a7a", 1.1]}>
      <Cam006 from={from} to={to} near={0.1} far={1400} />
      <Sky010 stops={sky} r={1200} />
      <directionalLight position={dusk ? [60, 10, -40] : [-40, 70, 30]} intensity={dusk ? 1.0 : 2.6} color={dusk ? "#ffb07a" : "#fff6e4"} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-50} shadow-camera-right={50} shadow-camera-top={50} shadow-camera-bottom={-50} />
      {dusk ? (
        <group>
          {/* 夕暮れの通り（z に沿う）。左右に淡い色のしっくいの低い建物、店先の明かり、ヤシ */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial map={rep(asphaltTex(), 40, 40)} color="#8a8680" roughness={0.9} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} rotation={[-Math.PI / 2, 0, 0]} position={[s * 5.2, 0.12, -10]} receiveShadow><planeGeometry args={[3.0, 80]} /><meshStandardMaterial color="#c8bca8" roughness={0.9} /></mesh>)}
          {[-30, -20, -10, 0, 10].map((z, k) => [-1, 1].map((s) => (
            <group key={`${z}${s}`}>
              <mesh position={[s * 10.5, 3.5, z]} castShadow receiveShadow><boxGeometry args={[8, 7, 9.4]} /><meshStandardMaterial map={stuccoTex(["#e6c89a", "#d8a88a", "#e8dcc0", "#b8c8b0", "#e2b8a0"][(k + (s > 0 ? 2 : 0)) % 5])} roughness={0.9} /></mesh>
              <mesh position={[s * 6.48, 1.3, z]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[6, 2.2]} /><meshStandardMaterial color="#2a2018" emissive="#ffc884" emissiveIntensity={(k + (s > 0 ? 1 : 0)) % 2 ? 0.8 : 0.35} /></mesh>
              <mesh position={[s * 6.2, 2.75, z]} castShadow><boxGeometry args={[0.8, 0.12, 7]} /><meshStandardMaterial color="#6a5a4a" roughness={0.8} /></mesh>
              {(k + (s > 0 ? 1 : 0)) % 2 ? <pointLight position={[s * 5.8, 2.4, z]} intensity={10} distance={8} decay={1.6} color="#ffc884" /> : null}
            </group>
          )))}
          {[-26, -14, -2, 8].map((z, k) => <Palm key={z} position={[(k % 2 ? 1 : -1) * 4.4, 0.12, z]} h={6.5 + (k % 2) * 1.2} rotY={k * 1.3} leafColor="#2e4a2a" />)}
          {/* 立ち止まったガント（両手を後ろ）と、私服の男2人（1人は腕に手を添え、1人はそばで待つ） */}
          <Figure clip="Idle_Loop" position={[-0.3, 0.12, -2.0]} rotationY={Math.PI + 0.15} pose={HANDS_BEHIND} build={GHANTT_MX} glasses={false} />
          <Figure clip="Idle_Loop" position={[-0.65, 0.12, -1.55]} rotationY={Math.PI + 0.15} pose={HOLD_ARM} build={MX_MAN_A} glasses={false} timeOffset={0.8} />
          <Figure clip="Idle_Loop" position={[0.75, 0.12, -2.3]} rotationY={-2.2} build={MX_MAN_B} glasses={false} timeOffset={1.6} />
        </group>
      ) : (
        <group>
          {/* 砂浜（z > -10）と海（その先）。波打ち際は淡い白の帯 */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 40]} material={sand} receiveShadow><planeGeometry args={[600, 100]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -300]}><planeGeometry args={[1600, 620]} /><meshStandardMaterial map={sea} roughness={0.35} metalness={0.1} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -10.6]}><planeGeometry args={[600, 1.4]} /><meshStandardMaterial color="#f4f2ea" transparent opacity={0.55} roughness={0.8} depthWrite={false} /></mesh>
          {variant === "a" ? (
            <group>
              {[[-6.5, -1, 7.5, 0.5], [6.5, 1, 8.5, 2.2], [-13, -6, 7, 1.0], [12, -4, 9, 3.4], [-3, -8, 6.5, 4.6]].map(([x, z, h, r], k) => <Palm key={k} position={[x, 0, z]} h={h} rotY={r} />)}
              <WhiteBlock position={[-42, 0, -30]} w={24} h={12} d={12} rotY={0.6} />
              <WhiteBlock position={[44, 0, -34]} w={30} h={15} d={12} rotY={-0.7} tone="#efe8d8" />
              <Figure clip="Idle_Loop" position={[0.6, 0, 5.2]} rotationY={Math.PI + 0.08} build={GHANTT_MX} glasses={false} />
              <Figure clip="Walk_Loop" rate={0.7} path={(s) => [-14 + s * 0.8, 0, -6.5]} rotationY={Math.PI / 2} build={TOURISTS[0]} glasses={false} />
              <Figure clip="Idle_Loop" position={[9, 0, -7.5]} rotationY={2.6} build={TOURISTS[1]} glasses={false} />
              <Figure clip="Idle_Talking_Loop" position={[10, 0, -6.8]} rotationY={-1.9} build={TOURISTS[2]} glasses={false} timeOffset={0.6} />
            </group>
          ) : (
            <group>
              {/* d：海辺のホテル（高い白い建物。名前なし）とヤシの並び */}
              <WhiteBlock position={[20, 0, -12]} w={36} h={30} d={14} rotY={-0.15} />
              <WhiteBlock position={[52, 0, -6]} w={22} h={18} d={12} rotY={-0.35} tone="#efe8d8" />
              {[-6, 2, 10, 18, 26, 34].map((x, k) => <Palm key={x} position={[x, 0, 3 + (k % 2) * 2]} h={8 + (k % 3)} rotY={k * 1.1} />)}
            </group>
          )}
        </group>
      )}
    </Stage>
  );
};

/* ---------- morning_street_98：1998年3月の朝の住宅地の通り ---------- */

export const InsertMorningStreet013: React.FC<SceneProps> = () => {
  const cam: CamKey = { pos: [-7.5, 1.7, 9], target: [6, 1.0, -2.5], fov: 40 };
  const sky: Stops = [[0, "#f2dcc4"], [0.15, "#c4ccd6"], [1, "#7c98b8"]];
  const lawnClear = (x: number, z: number) => z > -8 && z < 6;
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#c8c4bc" hemi={["#eef0f2", "#5a5244", 0.95]}>
      <Cam006 from={cam} to={cam} near={0.1} far={700} />
      <Sky010 stops={sky} />
      <directionalLight position={[60, 18, -30]} intensity={2.0} color="#ffe2c0" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={rep(grassTex("#6a6a44"), 100, 100)} roughness={1} /></mesh>
      {/* 道（x に沿う）と縁石・歩道 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} receiveShadow><planeGeometry args={[160, 7]} /><meshStandardMaterial map={rep(asphaltTex(), 40, 2)} roughness={0.9} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, 0.07, s * 3.6]} receiveShadow><boxGeometry args={[160, 0.14, 0.2]} /><meshStandardMaterial color="#b8b4aa" roughness={0.9} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`w${s}`} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, s * 5.2]} receiveShadow><planeGeometry args={[160, 1.4]} /><meshStandardMaterial color="#c4c0b6" roughness={0.9} /></mesh>)}
      {/* 止まった無地のセダンの列（警光灯なし、車名・ナンバーなし） */}
      {[[-1.5, "#3a3e46"], [4.0, "#5a5e62"], [9.5, "#2c3038"], [15.0, "#4a4e44"]].map(([x, c], k) => (
        <Sedan06 key={k} position={[x as number, 0, -2.5]} rotationY={0.02 * (k % 2 ? 1 : -1)} color={c as string} />
      ))}
      {/* 家は木の影の中で遠く（形だけ） */}
      <Ranch010 position={[-6, 0, -30]} color="#b8ad98" />
      <Ranch010 position={[14, 0, -32]} color="#a8a090" />
      <Ranch010 position={[34, 0, -30]} color="#c0b49c" />
      <LeafWood seed={61} n={50} x={[-40, 60]} z={[-45, -9]} h={[9, 14]} colors={["#6a7a44", "#58663a", "#4a4a3a", "#7a8650"]} avoid={lawnClear} />
      <LeafWood seed={62} n={24} x={[-10, 60]} z={[9, 34]} h={[9, 14]} colors={["#6a7a44", "#58663a", "#4a4a3a"]} avoid={(x, z) => Math.hypot(x + 7.5, z - 9) < 14} />
      <Forest seed={63} n={60} x={[-150, 150]} z={[-140, -60]} h={[12, 18]} color="#2a3622" />
      {/* 遠いシルエット（車の向こうに2人） */}
      <Figure clip="Idle_Loop" position={[12.5, 0.14, -4.6]} rotationY={-0.4} build={AGENT_97} glasses={false} />
      <Figure clip="Idle_Talking_Loop" position={[13.4, 0.14, -4.9]} rotationY={-1.9} build={AGENT_97B} glasses={false} timeOffset={0.7} />
    </Stage>
  );
};

/* ---------- courtroom_99：1999年の連邦の法廷 ---------- */

/** 吊るした星条旗（ひだのある布）と旗竿 */
const Flag: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.9, 1.5, 24, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 0.45) * 14) * 0.035); }
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.025, 0.03, 2.8, 10]} /><meshStandardMaterial color="#8a6a3a" roughness={0.5} metalness={0.3} /></mesh>
      <mesh position={[0, 2.86, 0]}><sphereGeometry args={[0.06, 12, 10]} /><meshStandardMaterial color="#b8964e" roughness={0.3} metalness={0.6} /></mesh>
      <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.18, 0.2, 0.06, 18]} /><meshStandardMaterial color="#5a4a36" roughness={0.6} /></mesh>
      <mesh geometry={geo} position={[0.47, 2.0, 0]}><meshStandardMaterial map={flagTex()} roughness={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** 長いす（傍聴席。前は -z）。座る人は y を下げる（座面 0.45m） */
const Pew: React.FC<{ position: V3; w: number; wood: THREE.Material }> = ({ position, w, wood }) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[w, 0.07, 0.48]} /></mesh>
    <mesh position={[0, 0.86, 0.23]} material={wood} castShadow><boxGeometry args={[w, 0.74, 0.06]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2), 0.5, 0.0]} material={wood}><boxGeometry args={[0.07, 1.0, 0.55]} /></mesh>)}
  </group>
);

export const InsertCourtroom013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 後ろの傍聴席から引いて（止める）
    a: [{ pos: [1.4, 1.95, 9.4], target: [-0.2, 1.45, -5], fov: 46 }, { pos: [1.4, 1.95, 9.4], target: [-0.2, 1.45, -5], fov: 46 }],
    // 横から（右の壁ぎわ。止める）
    b: [{ pos: [6.5, 2.1, 1.7], target: [-2.4, 1.1, -2.6], fov: 44 }, { pos: [6.5, 2.1, 1.7], target: [-2.4, 1.1, -2.6], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5636", roughness: 0.55 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#8a6440"), 14 / 1.2, 3.2 / 1.6), roughness: 0.6 }), []);
  const panelSide = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#8a6440"), 16 / 1.2, 3.2 / 1.6), roughness: 0.6 }), []);
  const leather = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.5 }), []);
  const sitY = -0.09;
  return (
    <Stage fog={0.006} exposure={1.05} bloom={0} bg="#2a2420" hemi={["#f0e6d4", "#4a3a2a", 1.2]}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      {/* 床（じゅうたん）、壁（下は木の板、上は淡い漆喰）、天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow><planeGeometry args={[14, 16]} /><meshStandardMaterial color="#4a3e3a" roughness={1} /></mesh>
      <mesh position={[0, 1.6, -6]} material={panel} receiveShadow><planeGeometry args={[14, 3.2]} /></mesh>
      <mesh position={[0, 4.0, -6]}><planeGeometry args={[14, 1.6]} /><meshStandardMaterial color="#d8ccb4" roughness={0.9} /></mesh>
      {[-7, 7].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.6, 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} material={panelSide} receiveShadow><planeGeometry args={[16, 3.2]} /></mesh>
          <mesh position={[x, 4.0, 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[16, 1.6]} /><meshStandardMaterial color="#d8ccb4" roughness={0.9} /></mesh>
        </group>
      ))}
      <mesh position={[0, 2.4, 10]} rotation={[0, Math.PI, 0]}><planeGeometry args={[14, 4.8]} /><meshStandardMaterial color="#8a6440" roughness={0.6} /></mesh>
      <mesh position={[0, 4.8, 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[14, 16]} /><meshStandardMaterial color="#e2dacb" roughness={1} /></mesh>
      {/* 判事の席（一段高い台と机、背の高い椅子。判事は描かない） */}
      <mesh position={[0, 0.25, -5.0]} material={wood} receiveShadow><boxGeometry args={[5.2, 0.5, 2.0]} /></mesh>
      <mesh position={[0, 1.1, -4.2]} material={wood} castShadow receiveShadow><boxGeometry args={[4.2, 1.2, 0.5]} /></mesh>
      <mesh position={[0, 1.72, -4.3]} material={wood}><boxGeometry args={[4.4, 0.06, 0.7]} /></mesh>
      <mesh position={[0, 1.5, -5.4]} material={leather} castShadow><boxGeometry args={[0.7, 1.5, 0.15]} /></mesh>
      {/* 証言台（左）と、陪審席（右。2列の椅子、空） */}
      <mesh position={[-3.4, 0.62, -3.6]} material={wood} castShadow><boxGeometry args={[1.3, 1.24, 1.0]} /></mesh>
      <mesh position={[4.9, 0.5, -1.4]} material={wood}><boxGeometry args={[0.15, 1.0, 5.0]} /></mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <group key={i} position={[5.5 + (i >= 6 ? 0.9 : 0), i >= 6 ? 0.2 : 0, -3.4 + (i % 6) * 0.78]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0, 0.48, 0]} material={leather}><boxGeometry args={[0.5, 0.08, 0.5]} /></mesh>
          <mesh position={[0, 0.85, -0.23]} material={leather}><boxGeometry args={[0.5, 0.7, 0.08]} /></mesh>
        </group>
      ))}
      {/* 星条旗（判事の席の左） */}
      <Flag position={[-2.9, 0.5, -5.3]} rotY={0.25} />
      {/* 仕切りの手すり（太く、柱は少なく） */}
      <mesh position={[0, 0.95, 1.2]} material={wood}><boxGeometry args={[11, 0.1, 0.12]} /></mesh>
      {[-5.4, -3.6, -1.8, 1.8, 3.6, 5.4].map((x) => <mesh key={x} position={[x, 0.47, 1.2]} material={wood}><boxGeometry args={[0.12, 0.95, 0.12]} /></mesh>)}
      <mesh position={[0, 0.3, 1.2]} material={wood}><boxGeometry args={[11, 0.6, 0.05]} /></mesh>
      {/* 弁護人と検察の机（人は後ろ姿で座る） */}
      {[-1.8, 1.8].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.76, -1.2]} material={wood} castShadow receiveShadow><boxGeometry args={[2.2, 0.06, 0.9]} /></mesh>
          {[-0.95, 0.95].map((dx) => <mesh key={dx} position={[x + dx, 0.37, -1.2]} material={wood}><boxGeometry args={[0.07, 0.74, 0.8]} /></mesh>)}
          {[-0.5, 0.5].map((dx) => (
            <group key={dx} position={[x + dx, 0, -0.45]}>
              <mesh position={[0, 0.5, 0]} material={leather}><boxGeometry args={[0.5, 0.08, 0.5]} /></mesh>
              <mesh position={[0, 0.85, 0.23]} material={leather}><boxGeometry args={[0.5, 0.7, 0.08]} /></mesh>
            </group>
          ))}
        </group>
      ))}
      <Figure clip="Sitting_Idle_Loop" position={[-2.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[0]} glasses={false} />
      <Figure clip="Sitting_Idle_Loop" position={[-1.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[3]} glasses={false} timeOffset={0.9} />
      <Figure clip="Sitting_Idle_Loop" position={[1.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[2]} glasses={false} timeOffset={1.7} />
      {/* 傍聴席（長いす4列。まばらに人） */}
      {[3.0, 4.3, 5.6, 6.9].map((z, r) => [-3.4, 3.4].map((x, c) => (
        <group key={`${z}${x}`}>
          <Pew position={[x, 0, z]} w={4.4} wood={wood} />
          {[[-1.2, 0], [0.4, 1], [1.5, 2]].filter((_, k) => random(`pw${r}${c}${k}`) < 0.45 && !(variant === "b" && c === 1)).map(([dx, b], k) => (
            <Figure key={k} clip="Sitting_Idle_Loop" position={[x + dx, sitY, z - 0.3]} rotationY={Math.PI} build={COURT_PEOPLE[(b + r + c) % COURT_PEOPLE.length]} glasses={false} timeOffset={k * 0.7 + r} />
          ))}
        </group>
      )))}
      {/* 天井の照明 */}
      {[-3.5, 0, 3.5].flatMap((x) => [-3, 1.5, 6].map((z) => (
        <group key={`${x}_${z}`}>
          <mesh position={[x, 4.78, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.6]} /><meshStandardMaterial color="#000" emissive="#fff4e2" emissiveIntensity={0.7} side={THREE.DoubleSide} /></mesh>
          <pointLight position={[x, 4.3, z]} intensity={9} distance={9} decay={1.6} color="#f6efe4" />
        </group>
      )))}
    </Stage>
  );
};
