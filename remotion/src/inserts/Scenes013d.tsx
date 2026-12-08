/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（4）：丘の上の家、メキシコのカリブ海、逮捕の朝の通り、連邦の法廷。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   stone_house（丘の上の大きな石造りの家。実在の家に似せない。門と通りは出さない。人物なし）
 *     a 秋の昼（カメラはゆっくり寄る）  b 車寄せの新しい車2台と玄関の一部（止める）  c 冬の夜を遠くから（窓の明かり。止める）  d 夕暮れを遠くから（止める）
 *     e 秋の昼、玄関の木の扉と石の階段に寄る（番地・表札・門・通りなし。止める）  f 地下の広い部屋：ビリヤード台、革のソファ、壁の額（中身は描かない。止める）
 *   cancun_97（メキシコのカリブ海の町。ホテル・店の名前なし）
 *     a 昼の海辺とガントの遠い後ろ姿  b 昼のホテルの部屋の机の、口を折った紙袋と手元  c 夕暮れの通り：両手を後ろに回したガントと私服の男2人（F-030 の形。止める）
 *     d 昼の海辺のホテルの外観を遠くから（止める）  e 昼の小さな港：桟橋のヨットとダイビングの船、桟橋に立つガントの遠い後ろ姿（近くの水面は入れない。止める）
 *     f 夕方のホテルの部屋：窓辺に立つガントの後ろ姿と、机のコード付きの電話（窓の外は暮れていく海。止める）
 *   morning_street_98 a（1998年3月の朝の住宅地の通り。止まった無地のセダンの列、警光灯なし。家は木の影の中で遠く。人物は遠いシルエット）
 *     b 昼の駐車場：無地のセダンの開いた荷室に、ふたを閉じた段ボールの箱（遠くに捜査官の後ろ姿。止める）
 *     c 1990年代の昼、店の外の壁の公衆電話（押しボタン・受話器・金属のコード・小さな屋根。文字・しるしなし。人物なし。止める）
 *   courtroom_99（1999年の連邦の法廷。木の壁、判事の席、星条旗。判事は描かない。人は遠い後ろ姿だけ）  a 後ろの傍聴席から  b 横から
 *     c 裁判所の廊下：木の長椅子、高い窓、磨いた床（人物なし。止める）
 *     d 2001年の法廷を前の方から：弁護側の机と椅子、机の上の書類の束（人物なし。判事の席は遠く。止める。2026-12-03、F-124）
 *   airport_closed_97 b（メキシコの夜の小さな空港の駐機場：小型の旅客機のタラップへ歩く3人の遠い後ろ姿、照らされた管制塔、ヤシ。止める）
 *     a は Scenes013c の InsertAirportClosed013。registry は InsertAirport013（ここ）で角度を振り分ける
 * チラつき対策：水のある場面はカメラを止め、波の模様は淡く、ゆっくり流す。旗の縞は止めたカメラで遠くから。
 */
import { GlbProp } from "../lib/props/GlbProp";
import { Sedan90 } from "../lib/props/Sedan90";
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { BrickMaterial, CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, AGENT_97B, GHANTT_MX } from "./People013";
import { Forest, Jet727 } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Ranch010, Sky010, Stops } from "./Scenes010b";
import { Sedan06 } from "./Scenes011b";
import { Phone97 } from "./Scenes013b";
import { concreteTex, Handset, InsertAirportClosed013, LeafWood, PoleLamp } from "./Scenes013c";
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
export const HOLD_ARM: Record<string, [number, number, number]> = { "DEF-upper_armL": [0.6, 0, -0.15], "DEF-forearmL": [0.45, 0, 0] };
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
export const woodPanelTex = (tone: string) =>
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
  return (
    <group>
      {/* 本体 */}
      <mesh position={[0, 3.5, 0]} castShadow receiveShadow><boxGeometry args={[14, 7, 10]} /><meshStandardMaterial color="#8d8676" roughness={0.9} /></mesh>
      <mesh position={[0, 3.5, 5.01]} material={stoneFront}><planeGeometry args={[14, 7]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 7.01, 3.5, 0]} rotation={[0, s * Math.PI / 2, 0]} material={stoneSide}><planeGeometry args={[10, 7]} /></mesh>)}
      {/* 右の平屋の棟 */}
      <mesh position={[10, 2.1, -0.5]} castShadow receiveShadow><boxGeometry args={[6, 4.2, 8]} /><meshStandardMaterial color="#8d8676" roughness={0.9} /></mesh>
      <mesh position={[10, 2.1, 3.51]} material={stoneWing}><planeGeometry args={[6, 4.2]} /></mesh>
      {/* 2026-12-08（F-127）：屋根・破風の石の壁・軒と破風の白い板・隅石・土台の帯・窓の台と楣・雨戸・煙突・玄関の切妻は Blender（assets/models/stone_house90.py） */}
      <GlbProp src="props/stone_house90.glb" position={[0, 0, 0]} editKey="stone" edit={(name, m) => {
        if (name === "Stone") m.map = rep(stoneTex(), 1, 1);
      }} />
      {/* 窓：2階に5つ、1階に4つ、棟に2つ */}
      {[-5.2, -2.6, 0, 2.6, 5.2].map((x) => <HouseWindow key={`u${x}`} position={[x, 5.1, 5.0]} lit={lit * (random(`hw${x}`) < 0.6 ? 1 : 0.15)} />)}
      {[-5.2, -2.6, 2.6, 5.2].map((x) => <HouseWindow key={`l${x}`} position={[x, 1.9, 5.0]} h={1.7} lit={lit * (random(`hl${x}`) < 0.75 ? 1 : 0.2)} />)}
      {[8.6, 11.4].map((x) => <HouseWindow key={`w${x}`} position={[x, 1.9, 3.5]} lit={lit * 0.8} />)}
      {/* 玄関（扉、小さな切妻のひさし、2本の柱、石段） */}
      <mesh position={[0, 1.25, 5.03]}><planeGeometry args={[1.3, 2.5]} /><meshStandardMaterial color="#3e2c20" roughness={0.6} /></mesh>
      {[-1.3, 1.3].map((x) => <mesh key={x} position={[x, 1.5, 7.3]} castShadow><cylinderGeometry args={[0.14, 0.16, 3.0, 12]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
      {[0, 1].map((k) => <mesh key={k} position={[0, 0.1 + k * 0.18 - 0.05, 7.0 + (1 - k) * 0.35]} receiveShadow><boxGeometry args={[3.4, 0.2, 1.4 - k * 0.5]} /><meshStandardMaterial color="#9a9284" roughness={0.9} /></mesh>)}
      {lit > 0 ? <pointLight position={[0, 2.6, 6.6]} intensity={8 * lit} distance={8} decay={1.6} color="#ffcf8e" /> : null}
    </group>
  );
};

/** 玄関の木の扉（e の寄りだけ。羽目板6枚、真ちゅうの取っ手、上の半円の明かり取り。番地・表札は付けない）。前が +z、下の端が y=0 */
const FrontDoor: React.FC = () => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#5a3a24"), 1, 2), roughness: 0.55 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4e321f", roughness: 0.5 }), []);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e6e2d8", roughness: 0.6 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8964e", roughness: 0.3, metalness: 0.7 }), []);
  return (
    <group>
      <mesh position={[0, 1.05, 0.04]} material={wood} castShadow receiveShadow><boxGeometry args={[1.1, 2.1, 0.06]} /></mesh>
      {/* 羽目板（2列×3段。少し前に出した板） */}
      {[-0.25, 0.25].flatMap((x) => [[0.4, 0.56], [1.1, 0.56], [1.7, 0.42]].map(([y, h]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.078]} material={panel} castShadow><boxGeometry args={[0.38, h, 0.025]} /></mesh>
      )))}
      {/* 取っ手と鍵穴の板 */}
      <mesh position={[0.42, 0.95, 0.095]} material={brass}><boxGeometry args={[0.05, 0.22, 0.012]} /></mesh>
      <mesh position={[0.42, 0.97, 0.13]} material={brass}><sphereGeometry args={[0.032, 16, 12]} /></mesh>
      {/* 白い枠と、上の半円の明かり取り（暗いガラス） */}
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.62, 1.1, 0.06]} material={trim} castShadow><boxGeometry args={[0.14, 2.2, 0.12]} /></mesh>)}
      <mesh position={[0, 2.18, 0.06]} material={trim}><boxGeometry args={[1.38, 0.12, 0.12]} /></mesh>
      <mesh position={[0, 2.24, 0.03]}><circleGeometry args={[0.5, 32, 0, Math.PI]} /><meshStandardMaterial color="#1e242c" roughness={0.15} metalness={0.4} /></mesh>
      <mesh position={[0, 2.24, 0.05]}><torusGeometry args={[0.55, 0.05, 8, 32, Math.PI]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>
      {[-0.28, 0, 0.28].map((x, k) => <mesh key={k} position={[x * 0.85, 2.24 + 0.18, 0.05]} rotation={[0, 0, -x * 1.6]}><boxGeometry args={[0.025, 0.38, 0.02]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
    </group>
  );
};

/** 地下の広い部屋（x -4〜4、z -3.5〜3.5、高さ 2.45）：下は木の腰板、上は淡い壁。ビリヤード台、革のソファ、壁の額、小さな高窓。人物なし */
const Basement: React.FC = () => {
  const felt = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2f6a46", roughness: 0.95 }), []);
  const rail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a3620", roughness: 0.4 }), []);
  const leather = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a5432", roughness: 0.45 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#7a5232"), 8 / 1.2, 1), roughness: 0.6 }), []);
  const panelSide = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#7a5232"), 7 / 1.2, 1), roughness: 0.6 }), []);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8cdb4", roughness: 0.9 }), []);
  const balls: [number, number, string][] = [[0.5, 0.12, "#e8e4d8"], [-0.4, -0.2, "#c8a23a"], [-0.62, 0.25, "#8a2a2a"], [0.2, 0.36, "#2a3a7a"], [-0.1, -0.38, "#1a1a1a"]];
  return (
    <group>
      {/* 床（じゅうたん）・天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#5a2e2e" roughness={1} /></mesh>
      <mesh position={[0, 2.45, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#e2dccc" roughness={1} /></mesh>
      {/* 壁：奥（z=-3.5）・左（x=-4）・右（x=4）。下 1.0m は腰板 */}
      <mesh position={[0, 0.5, -3.5]} material={panel} receiveShadow><planeGeometry args={[8, 1.0]} /></mesh>
      <mesh position={[0, 1.725, -3.5]} material={plaster} receiveShadow><planeGeometry args={[8, 1.45]} /></mesh>
      {[-4, 4].map((x) => (
        <group key={x} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} position={[x, 0, 0]}>
          <mesh position={[0, 0.5, 0]} material={panelSide} receiveShadow><planeGeometry args={[7, 1.0]} /></mesh>
          <mesh position={[0, 1.725, 0]} material={plaster} receiveShadow><planeGeometry args={[7, 1.45]} /></mesh>
        </group>
      ))}
      {[0, 1].map((k) => <mesh key={k} position={[0, 1.0, -3.49 + k * 0.001]}><boxGeometry args={[8, 0.05, 0.03]} /><meshStandardMaterial color="#4a2e1a" roughness={0.6} /></mesh>)}
      {/* 奥の壁の高窓（地面の高さの小さな窓。昼の光） */}
      <group position={[1.9, 2.05, -3.48]}>
        <mesh><planeGeometry args={[1.0, 0.42]} /><meshStandardMaterial color="#000" emissive="#e8ecdc" emissiveIntensity={1.0} /></mesh>
        {[-1, 1].map((sy) => <mesh key={sy} position={[0, sy * 0.24, 0.02]}><boxGeometry args={[1.1, 0.06, 0.05]} /><meshStandardMaterial color="#efece4" /></mesh>)}
        {[-1, 0, 1].map((sx) => <mesh key={sx} position={[sx * 0.52, 0, 0.02]}><boxGeometry args={[0.06, 0.48, 0.05]} /><meshStandardMaterial color="#efece4" /></mesh>)}
      </group>
      {/* 壁の額（金の枠と、中は無地の淡い色。中身は描かない） */}
      {[[-1.6, 1.62, 0.9, 0.66, "#6a7a68"], [-0.3, 1.66, 0.6, 0.8, "#8a7a62"]].map(([x, y, w, h, c], k) => (
        <group key={k} position={[x as number, y as number, -3.47]}>
          <mesh castShadow><boxGeometry args={[(w as number) + 0.1, (h as number) + 0.1, 0.04]} /><meshStandardMaterial color="#a88a48" roughness={0.35} metalness={0.5} /></mesh>
          <mesh position={[0, 0, 0.022]}><planeGeometry args={[w as number, h as number]} /><meshStandardMaterial color={c as string} roughness={0.8} /></mesh>
        </group>
      ))}
      {/* 革のソファ（奥の壁ぎわ。前は +z） */}
      <group position={[-1.0, 0, -2.95]}>
        <mesh position={[0, 0.24, 0.05]} material={leather} castShadow receiveShadow><boxGeometry args={[2.2, 0.32, 0.8]} /></mesh>
        <mesh position={[0, 0.45, 0.08]} material={leather} castShadow><boxGeometry args={[1.96, 0.14, 0.72]} /></mesh>
        <mesh position={[0, 0.66, -0.3]} material={leather} castShadow><boxGeometry args={[2.2, 0.62, 0.22]} /></mesh>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 1.04, 0.42, 0.05]} material={leather} castShadow><boxGeometry args={[0.2, 0.5, 0.82]} /></mesh>)}
      </group>
      {/* ビリヤード台（真ん中。木の枠と脚、緑の布、隅のポケット） */}
      <group position={[0.3, 0, 0.2]}>
        <mesh position={[0, 0.66, 0]} material={rail} castShadow receiveShadow><boxGeometry args={[2.5, 0.24, 1.42]} /></mesh>
        <mesh position={[0, 0.781, 0]} rotation={[-Math.PI / 2, 0, 0]} material={felt} receiveShadow><planeGeometry args={[2.26, 1.18]} /></mesh>
        {[-1, 1].map((sz) => <mesh key={`r${sz}`} position={[0, 0.8, sz * 0.65]} material={rail} castShadow><boxGeometry args={[2.5, 0.06, 0.12]} /></mesh>)}
        {[-1, 1].map((sx) => <mesh key={`e${sx}`} position={[sx * 1.19, 0.8, 0]} material={rail} castShadow><boxGeometry args={[0.12, 0.06, 1.42]} /></mesh>)}
        {[-1, 0, 1].flatMap((px) => [-1, 1].map((pz) => <mesh key={`p${px}${pz}`} position={[px * 1.11, 0.784, pz * 0.57]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.05, 16]} /><meshStandardMaterial color="#0e0e0e" roughness={0.9} /></mesh>))}
        {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`l${sx}${sz}`} position={[sx * 1.0, 0.27, sz * 0.52]} material={rail} castShadow><boxGeometry args={[0.16, 0.54, 0.16]} /></mesh>))}
        {balls.map(([x, z, c], k) => <mesh key={k} position={[x, 0.81, z]} castShadow><sphereGeometry args={[0.028, 16, 12]} /><meshStandardMaterial color={c} roughness={0.25} /></mesh>)}
        {/* キュー（台の上に1本） */}
        <mesh position={[0.1, 0.795, -0.42]} rotation={[0, 0.12, Math.PI / 2]} castShadow><cylinderGeometry args={[0.007, 0.014, 1.45, 10]} /><meshStandardMaterial color="#c8a878" roughness={0.4} /></mesh>
        {/* 台の上の吊り下げの灯り（長い笠。中だけ光る） */}
        <mesh position={[0, 1.78, 0]} castShadow><boxGeometry args={[1.3, 0.16, 0.36]} /><meshStandardMaterial color="#2e4a36" roughness={0.5} /></mesh>
        <mesh position={[0, 1.699, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.22, 0.3]} /><meshStandardMaterial color="#000" emissive="#ffe0b0" emissiveIntensity={1.4} side={THREE.DoubleSide} /></mesh>
        {[-0.45, 0.45].map((x) => <mesh key={x} position={[x, 2.12, 0]}><cylinderGeometry args={[0.012, 0.012, 0.52, 6]} /><meshStandardMaterial color="#2a2a2a" /></mesh>)}
        <pointLight position={[0, 1.55, 0]} intensity={9} distance={5} decay={1.6} color="#ffdcae" castShadow />
      </group>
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
    // 玄関の扉と石の階段に寄る（左前の斜めから。止める）
    e: [{ pos: [-0.9, HILL + 1.45, 11.6], target: [0.15, HILL + 1.3, 5.4], fov: 40 }, { pos: [-0.9, HILL + 1.45, 11.6], target: [0.15, HILL + 1.3, 5.4], fov: 40 }],
  };
  if (variant === "f") {
    // 地下の部屋：手前の隅から、ビリヤード台と奥のソファ・額へ（止める）
    const cf: CamKey = { pos: [3.3, 1.62, 2.9], target: [-0.6, 0.75, -1.6], fov: 46 };
    return (
      <Stage fog={0.01} exposure={1.2} bloom={0} bg="#3a2e26" hemi={["#f2e6d2", "#4a3a2a", 0.95]}>
        <Cam006 from={cf} to={cf} near={0.03} far={40} />
        <directionalLight position={[3, 6, -10]} intensity={0.5} color="#eef0e4" />
        <pointLight position={[-2.5, 2.2, 2.0]} intensity={4} distance={7} decay={1.6} color="#ffe6c4" />
        <pointLight position={[-1.0, 2.1, -2.0]} intensity={3} distance={4} decay={1.6} color="#ffe6c4" />
        <Basement />
      </Stage>
    );
  }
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
        {/* e：寄りの角度だけ、扉を細かく作り、鉢植えを置く（遠い角度の見た目は変えない） */}
        {variant === "e" ? (
          <>
            <group position={[0, 0, 5.02]}><FrontDoor /></group>
          </>
        ) : null}
        {/* 車寄せ（家の前の左。玄関の前で終わる。門と通りは出さない） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.6, 0.02, 10.0]} receiveShadow><planeGeometry args={[9, 5]} /><meshStandardMaterial color="#8a857a" roughness={0.9} /></mesh>
        {variant === "b" ? (
          <>
            <Sedan90 position={[-5.6, 0, 10.2]} rotationY={-Math.PI / 2 + 0.05} color="#2e3d34" />
            <Sedan90 position={[-2.6, 0, 10.4]} rotationY={-Math.PI / 2 - 0.04} color="#8e9196" />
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
      {/* 葉の冠（2026-12-08、F-127：Blender の羽の形の葉と実。assets/models/misc013.py）。大きさは高さに合わせる */}
      <GlbProp src="props/palm_crown.glb" position={top} rotationY={(h * 7.3) % (Math.PI * 2)} scale={Math.max(0.75, Math.min(1.3, h / 7))}
        colors={{ Leaf: leafColor }} />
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

/** 板張りの桟橋の床（横の板目。明暗の差は小さく、板は太め） */
const deckTex = () =>
  canvasTex("deck013", 128, 128, (c) => {
    c.fillStyle = "#9a8466"; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) { c.fillStyle = `rgba(60,45,30,${0.18})`; c.fillRect(0, y, 128, 2); c.fillStyle = `rgba(${random(`dk${y}`) < 0.5 ? "120,100,80" : "170,150,120"},0.18)`; c.fillRect(0, y + 2, 128, 14); }
  });

/** 小さな船（前は +x。白い船体、細い青の帯、操舵室。mast で帆柱。船名は書かない） */
const SmallBoat: React.FC<{ position: V3; rotY?: number; len?: number; mast?: boolean; cabin?: string; stripe?: string }> = ({ position, rotY = 0, len = 8, mast = false, cabin = "#f2efe8", stripe = "#2e5a8a" }) => {
  const hull = useMemo(() => {
    const w = len * 0.32;
    const sh = new THREE.Shape();
    sh.moveTo(-len / 2, -w / 2); sh.lineTo(len * 0.22, -w / 2); sh.quadraticCurveTo(len * 0.45, -w * 0.3, len / 2, 0); sh.quadraticCurveTo(len * 0.45, w * 0.3, len * 0.22, w / 2); sh.lineTo(-len / 2, w / 2); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    return { g, w };
  }, [len]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh geometry={hull.g} position={[0, -0.35, 0]} castShadow receiveShadow><meshStandardMaterial color="#f0ede6" roughness={0.45} /></mesh>
      <mesh position={[-len * 0.02, 0.42, hull.w / 2 + 0.035]}><boxGeometry args={[len * 0.68, 0.1, 0.02]} /><meshStandardMaterial color={stripe} roughness={0.5} /></mesh>
      <mesh position={[-len * 0.02, 0.42, -hull.w / 2 - 0.035]}><boxGeometry args={[len * 0.68, 0.1, 0.02]} /><meshStandardMaterial color={stripe} roughness={0.5} /></mesh>
      {/* 甲板と操舵室（窓は暗い帯） */}
      <mesh position={[-len * 0.05, 0.61, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[len * 0.8, hull.w * 0.86]} /><meshStandardMaterial color="#d8cfbc" roughness={0.8} /></mesh>
      <mesh position={[-len * 0.08, 1.05, 0]} castShadow><boxGeometry args={[len * 0.3, 0.85, hull.w * 0.62]} /><meshStandardMaterial color={cabin} roughness={0.5} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[-len * 0.08, 1.18, sd * (hull.w * 0.31 + 0.005)]}><planeGeometry args={[len * 0.26, 0.26]} /><meshStandardMaterial color="#26323c" roughness={0.2} metalness={0.4} side={THREE.DoubleSide} /></mesh>)}
      {/* 帆柱（太め。帆はたたんだ形の筒） */}
      {mast ? (
        <group position={[len * 0.08, 0.6, 0]}>
          <mesh position={[0, 3.6, 0]} castShadow><cylinderGeometry args={[0.07, 0.09, 7.2, 10]} /><meshStandardMaterial color="#d8d6d0" roughness={0.4} metalness={0.3} /></mesh>
          <mesh position={[-len * 0.2, 1.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.12, 0.12, len * 0.4, 10]} /><meshStandardMaterial color="#e8e0cc" roughness={0.8} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

/** 小さな港（桟橋は z に沿って、x=0 から沖の -z へ。陸は z > -2。陸と桟橋の床は高さ 0.6） */
const Harbor: React.FC<{ sea: THREE.Texture }> = ({ sea }) => {
  const deck = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(deckTex(), 1, 26), roughness: 0.85 }), []);
  const quay = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(sandTex(), 40, 8), color: "#e8e2d6", roughness: 0.9 }), []);
  return (
    <group>
      {/* 海（遠く）と陸（手前のコンクリートの岸） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, -300]}><planeGeometry args={[1600, 620]} /><meshStandardMaterial map={sea} roughness={0.35} metalness={0.1} /></mesh>
      <mesh position={[0, 0.3, 30]} material={quay} receiveShadow><boxGeometry args={[400, 0.7, 64]} /></mesh>
      {/* 岸のふちの低い縁石 */}
      <mesh position={[0, 0.7, -1.9]}><boxGeometry args={[400, 0.12, 0.25]} /><meshStandardMaterial color="#e2dccc" roughness={0.8} /></mesh>
      {/* 桟橋（幅3m、長さ 40m）と杭 */}
      <mesh position={[0, 0.55, -22]} material={deck} castShadow receiveShadow><boxGeometry args={[3, 0.14, 40]} /></mesh>
      {Array.from({ length: 11 }, (_, k) => -4 - k * 3.8).flatMap((z) => [-1.5, 1.5].map((x) => (
        <mesh key={`${x}${z}`} position={[x, 0.3, z]} castShadow><cylinderGeometry args={[0.13, 0.13, 1.3, 10]} /><meshStandardMaterial color="#6a5a46" roughness={0.9} /></mesh>
      )))}
      {/* 桟橋の両側の船（止めて置く。揺らさない） */}
      <SmallBoat position={[-3.6, 0.0, -9]} rotY={Math.PI / 2 + 0.03} len={9} mast />
      <SmallBoat position={[3.4, 0.0, -11]} rotY={Math.PI / 2 - 0.02} len={7.5} cabin="#e8e2d4" stripe="#2a6a6a" />
      <SmallBoat position={[-3.8, 0.0, -20]} rotY={Math.PI / 2 - 0.04} len={8} stripe="#8a3a2a" />
      <SmallBoat position={[3.7, 0.0, -24]} rotY={Math.PI / 2 + 0.05} len={10} mast />
      <SmallBoat position={[-3.6, 0.0, -31]} rotY={Math.PI / 2} len={8.5} mast stripe="#2a4a6a" />
      <SmallBoat position={[3.5, 0.0, -36]} rotY={Math.PI / 2 - 0.03} len={7} stripe="#2a6a6a" />
      {/* 湾の向こうの岸（遠い砂浜の帯と、白いホテル。名前なし） */}
      <mesh position={[-120, 0.3, -160]} rotation={[0, 0.35, 0]}><boxGeometry args={[260, 0.8, 30]} /><meshStandardMaterial color="#e6dcc4" roughness={1} /></mesh>
      <WhiteBlock position={[-110, 0.6, -170]} w={40} h={22} d={14} rotY={0.35} />
      <WhiteBlock position={[-60, 0.6, -190]} w={30} h={15} d={12} rotY={0.3} tone="#efe8d8" />
      <WhiteBlock position={[-160, 0.6, -150]} w={26} h={12} d={12} rotY={0.4} />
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
  if (variant === "f") {
    // 夕方のホテルの部屋：窓辺に立つガントの後ろ姿、手前の机のコード付きの電話（受話器は置いたまま）。窓の外は暮れていく海
    const cf: CamKey = { pos: [1.55, 1.42, 2.05], target: [-0.35, 1.08, -1.2], fov: 44 };
    const k = interpolate(p, [0, 1], [0, 1], clamp);
    const dusk = canvasTex("duskwin013", 16, 128, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 128);
      g.addColorStop(0, "#4a4e86"); g.addColorStop(0.35, "#b0809a"); g.addColorStop(0.55, "#f0b27e"); g.addColorStop(0.6, "#3a6a7a"); g.addColorStop(1, "#1e3a4a");
      c.fillStyle = g; c.fillRect(0, 0, 16, 128);
    });
    return (
      <Stage fog={0.01} exposure={1.1} bloom={0} bg="#2a2630" hemi={["#e8d8d0", "#4a3a30", 0.75]}>
        <Cam006 from={cf} to={cf} near={0.02} far={30} />
        {/* 部屋（白い壁、タイルの床）と大きな窓（奥の壁） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 7]} /><meshStandardMaterial color="#c8bca6" roughness={0.5} /></mesh>
        <mesh position={[0, 1.4, -1.9]} receiveShadow><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#e6dfd2" roughness={0.9} /></mesh>
        <mesh position={[-2.6, 1.4, 0.5]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color="#e2dbcc" roughness={0.9} /></mesh>
        <mesh position={[0, 2.8, 0.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#eee8dc" roughness={1} /></mesh>
        <group position={[-0.5, 1.45, -1.88]}>
          <mesh><planeGeometry args={[2.0, 1.6]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={dusk} emissiveIntensity={1.0 - 0.25 * k} /></mesh>
          {[-1, 0, 1].map((sx) => <mesh key={sx} position={[sx * 1.02, 0, 0.03]}><boxGeometry args={[0.07, 1.7, 0.06]} /><meshStandardMaterial color="#f2eee4" /></mesh>)}
          {[-1, 1].map((sy) => <mesh key={`h${sy}`} position={[0, sy * 0.82, 0.03]}><boxGeometry args={[2.12, 0.07, 0.06]} /><meshStandardMaterial color="#f2eee4" /></mesh>)}
          {/* 両わきのカーテン（無地） */}
          {[-1, 1].map((sx) => <mesh key={`c${sx}`} position={[sx * 1.2, -0.08, 0.1]}><boxGeometry args={[0.34, 1.9, 0.05]} /><meshStandardMaterial color="#c89a68" roughness={0.9} /></mesh>)}
        </group>
        {/* 窓の外の光（夕方の暖かい色）と部屋の灯り */}
        <directionalLight position={[-1, 2.5, -8]} intensity={1.0} color="#ffc08e" />
        <pointLight position={[1.4, 1.3, 0.3]} intensity={3.5} distance={4} decay={1.6} color="#ffd9a8" />
        {/* 手前の机（右）と、コード付きの電話、卓上灯 */}
        <group position={[1.1, 0, 0.45]}>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.1, 0.04, 0.55]} /><meshStandardMaterial color="#7a5a3e" roughness={0.6} /></mesh>
          {[[-0.5, -0.22], [0.5, -0.22], [-0.5, 0.22], [0.5, 0.22]].map(([x, z], i) => <mesh key={i} position={[x, 0.36, z]}><boxGeometry args={[0.05, 0.72, 0.05]} /><meshStandardMaterial color="#5e4430" /></mesh>)}
          <Phone97 position={[-0.18, 0.76, 0.02]} rotY={0.55} />
          <group position={[0.32, 0.76, -0.12]}>
            <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.025, 0.06, 0.32, 14]} /><meshStandardMaterial color="#c8b088" roughness={0.5} /></mesh>
            <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.09, 0.14, 0.18, 18, 1, true]} /><meshStandardMaterial color="#f2e6cc" emissive="#ffdcae" emissiveIntensity={0.6} side={THREE.DoubleSide} /></mesh>
          </group>
        </group>
        {/* 窓辺に立つガント（後ろ姿。顔なし） */}
        <Figure clip="Idle_Loop" position={[-0.45, 0, -1.05]} rotationY={Math.PI + 0.12} build={GHANTT_MX} glasses={false} />
      </Stage>
    );
  }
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
    // 昼の小さな港：岸から桟橋の先へ（近くの水面が画面の下に入らないよう、岸の上の高めから。止める）
    e: [{ pos: [-1.0, 2.3, 5.0], target: [0.6, 0.9, -24], fov: 40 }, { pos: [-1.0, 2.3, 5.0], target: [0.6, 0.9, -24], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  if (variant === "e") {
    return (
      <Stage fog={0.003} exposure={0.95} bloom={0} bg="#bcd6e2" hemi={["#f4f8f8", "#a89a7a", 1.1]}>
        <Cam006 from={from} to={to} near={0.1} far={1400} />
        <Sky010 stops={sky} r={1200} />
        <directionalLight position={[-40, 70, 30]} intensity={2.6} color="#fff6e4" castShadow
          shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
        <Harbor sea={sea} />
        {/* 岸のヤシと白い低い建物（名前なし） */}
        {/* 湾の向こうの岸のヤシ（遠く） */}
        {[[-96, -150, 13], [-80, -158, 12], [-130, -138, 14], [-48, -176, 12]].map(([x, z, h], k) => <Palm key={k} position={[x, 0.7, z]} h={h} rotY={k * 1.7} leafColor="#3a5a30" />)}
        {/* 桟橋の先の方に立つガント（後ろ姿）。岸に遠い観光客 */}
        <Figure clip="Idle_Loop" position={[0.35, 0.62, -12.5]} rotationY={Math.PI + 0.2} build={GHANTT_MX} glasses={false} />
        <Figure clip="Idle_Talking_Loop" position={[-8.2, 0.65, -1.1]} rotationY={2.2} build={TOURISTS[0]} glasses={false} timeOffset={0.4} />
        <Figure clip="Idle_Loop" position={[-9.0, 0.65, -0.7]} rotationY={-2.4} build={TOURISTS[1]} glasses={false} />
        <Figure clip="Idle_Loop" position={[1.0, 0.62, -27]} rotationY={-2.8} build={TOURISTS[2]} glasses={false} timeOffset={1.1} />
      </Stage>
    );
  }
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

/** 段ボールの箱（ふたを閉じ、上に茶色のテープ。中身は描かない） */
export const CardBox: React.FC<{ position: V3; rotY?: number; size?: V3 }> = ({ position, rotY = 0, size = [0.46, 0.34, 0.36] }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color="#b48c5a" roughness={0.9} /></mesh>
    <mesh position={[0, size[1] + 0.0015, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[size[0] + 0.002, 0.05]} /><meshStandardMaterial color="#8a6a40" roughness={0.6} /></mesh>
    <mesh position={[0, size[1] + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.004, size[2]]} /><meshStandardMaterial color="#7a5a34" roughness={0.9} /></mesh>
  </group>
);

/** セダン（Sedan90。前は +x）の荷室を開けた形：暗い荷室の口、上へ開いた荷室のふた、荷室に並べた段ボールの箱 */
const OpenTrunk: React.FC<{ color: string }> = ({ color }) => {
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.3 }), [color]);
  return (
    <group>
      {/* 荷室の口（車体の上の面より少し上に、暗い面） */}
      <mesh position={[-1.84, 1.008, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.86, 1.46]} /><meshStandardMaterial color="#151517" roughness={0.9} /></mesh>
      {/* 箱（底は車体の中。上の部分だけが口から出る） */}
      {[[-1.62, -0.42, 0.05], [-1.62, 0.1, -0.04], [-2.02, -0.3, 0.08], [-2.0, 0.28, -0.06], [-1.66, 0.55, 0.1]].map(([x, z, r], k) => (
        <CardBox key={k} position={[x, 0.74 + (k % 2) * 0.03, z]} rotY={r} size={[0.38, 0.4, 0.42]} />
      ))}
      {/* 開いた荷室のふた（後ろの窓の下の付け根から、上へ） */}
      <group position={[-1.38, 1.0, 0]} rotation={[0, 0, -1.25]}>
        <mesh position={[-0.47, 0.02, 0]} material={paint} castShadow><boxGeometry args={[0.94, 0.04, 1.62]} /></mesh>
        <mesh position={[-0.47, -0.005, 0]}><boxGeometry args={[0.88, 0.01, 1.5]} /><meshStandardMaterial color="#2a2a2c" roughness={0.8} /></mesh>
      </group>
    </group>
  );
};

/** 店の外の壁の公衆電話（金属の箱、押しボタン、受話器、金属の外装のコード、小さな屋根。文字・会社のしるしなし）。壁は -z の側、前は +z */
const Payphone: React.FC<{ position: V3 }> = ({ position }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9adb1", roughness: 0.35, metalness: 0.7 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c2f33", roughness: 0.5, metalness: 0.4 }), []);
  const hood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8e9296", roughness: 0.45, metalness: 0.5 }), []);
  const cord = useMemo(() => {
    const pts = [new THREE.Vector3(-0.07, -0.22, 0.11), new THREE.Vector3(-0.1, -0.36, 0.14), new THREE.Vector3(-0.17, -0.38, 0.15), new THREE.Vector3(-0.2, -0.2, 0.14), new THREE.Vector3(-0.19, -0.1, 0.13)];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.009, 8, false);
  }, []);
  return (
    <group position={position}>
      {/* 小さな屋根（両わきの板と上の板。前は開いている） */}
      <mesh position={[0, 0.44, 0.17]} material={hood} castShadow><boxGeometry args={[0.66, 0.03, 0.36]} /></mesh>
      {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.33, 0.04, 0.17]} material={hood} castShadow><boxGeometry args={[0.02, 0.82, 0.36]} /></mesh>)}
      <mesh position={[0, 0.04, 0.005]} material={hood}><boxGeometry args={[0.66, 0.82, 0.01]} /></mesh>
      {/* 本体（金属の箱） */}
      <mesh position={[0.03, 0, 0.07]} material={steel} castShadow><boxGeometry args={[0.22, 0.5, 0.12]} /></mesh>
      {/* 上の札の枠（無地）と、硬貨の口 */}
      <mesh position={[0.03, 0.2, 0.131]}><planeGeometry args={[0.17, 0.05]} /><meshStandardMaterial color="#d8dadc" roughness={0.5} /></mesh>
      <mesh position={[0.1, 0.13, 0.133]} material={dark}><boxGeometry args={[0.03, 0.01, 0.004]} /></mesh>
      {/* 押しボタン（4段×3列。大きめの四角） */}
      {Array.from({ length: 12 }, (_, k) => (
        <mesh key={k} position={[-0.0 + (k % 3) * 0.04, 0.07 - Math.floor(k / 3) * 0.04, 0.134]}><boxGeometry args={[0.028, 0.028, 0.008]} /><meshStandardMaterial color="#d6d6d2" roughness={0.4} metalness={0.3} /></mesh>
      ))}
      {/* 硬貨の戻り口（下） */}
      <mesh position={[0.06, -0.17, 0.13]} material={dark}><boxGeometry args={[0.07, 0.05, 0.01]} /></mesh>
      {/* 受話器を掛ける台（左の側面）と、黒い受話器 */}
      <mesh position={[-0.095, 0.06, 0.1]} material={dark}><boxGeometry args={[0.03, 0.08, 0.05]} /></mesh>
      <group position={[-0.13, 0.0, 0.11]} rotation={[0, Math.PI / 2, 0]} scale={1.1}>
        <Handset />
      </group>
      {/* 金属の外装のコード（受話器の下から本体の下へ） */}
      <mesh geometry={cord} material={steel} castShadow />
    </group>
  );
};

/** 1990年代の店の外の壁（れんが。大きなガラスの窓と扉。看板・文字なし）。前は +z、壁の面は z=0 */
const Storefront: React.FC = () => (
  <group>
    <mesh position={[0, 2.0, -0.15]} castShadow receiveShadow><boxGeometry args={[14, 4.0, 0.3]} /><meshStandardMaterial color="#8a6a58" roughness={0.9} /></mesh>
    <mesh position={[0, 2.0, 0.005]} receiveShadow><planeGeometry args={[14, 4.0]} /><BrickMaterial w={14} h={4.0} tint="#c8a08a" /></mesh>
    {/* 大きな窓（暗いガラスに空の映り込み）と扉 */}
    <mesh position={[-2.6, 1.5, 0.02]}><planeGeometry args={[3.2, 1.9]} /><meshStandardMaterial color="#2c3640" roughness={0.12} metalness={0.5} /></mesh>
    <mesh position={[-2.6, 1.5, 0.03]}><boxGeometry args={[3.36, 2.06, 0.02]} /><meshStandardMaterial color="#5a5e62" roughness={0.5} metalness={0.4} transparent opacity={0.0} /></mesh>
    {[[-2.6, 2.48, 3.36, 0.08], [-2.6, 0.52, 3.36, 0.08]].map(([x, y, w, h], k) => <mesh key={k} position={[x, y, 0.04]}><boxGeometry args={[w, h, 0.05]} /><meshStandardMaterial color="#6a6e72" roughness={0.5} metalness={0.4} /></mesh>)}
    {[-4.24, -0.96, -2.6].map((x) => <mesh key={x} position={[x, 1.5, 0.04]}><boxGeometry args={[0.08, 2.0, 0.05]} /><meshStandardMaterial color="#6a6e72" roughness={0.5} metalness={0.4} /></mesh>)}
    <mesh position={[-0.1, 1.08, 0.02]}><planeGeometry args={[0.95, 2.1]} /><meshStandardMaterial color="#2a323a" roughness={0.12} metalness={0.5} /></mesh>
    <mesh position={[-0.1, 1.08, 0.035]}><boxGeometry args={[1.05, 2.18, 0.03]} /><meshStandardMaterial color="#6a6e72" roughness={0.5} metalness={0.4} transparent opacity={0.0} /></mesh>
    {/* 歩道（コンクリート）と縁石 */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2.0]} receiveShadow><planeGeometry args={[14, 4]} /><meshStandardMaterial map={rep(concreteTex(), 6, 2)} color="#d8d2c6" roughness={0.9} /></mesh>
    <mesh position={[0, 0.07, 4.05]}><boxGeometry args={[14, 0.14, 0.2]} /><meshStandardMaterial color="#b8b4aa" roughness={0.9} /></mesh>
    {/* 店の上の、文字のない日よけ（布の色だけ） */}
    <mesh position={[-1.6, 2.95, 0.55]} rotation={[0.55, 0, 0]} castShadow><boxGeometry args={[5.4, 0.04, 1.2]} /><meshStandardMaterial color="#3e5a4a" roughness={0.8} /></mesh>
  </group>
);

export const InsertMorningStreet013: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    // 昼の駐車場：開いた荷室の段ボールの箱（車の斜め後ろから。遠くに捜査官の後ろ姿。止める）
    const cb: CamKey = { pos: [-5.6, 1.85, 2.6], target: [-1.6, 0.95, -0.2], fov: 40 };
    return (
      <Stage fog={0.006} exposure={1.15} bloom={0} bg="#c8ccd0" hemi={["#eef0f2", "#5a5244", 1.0]}>
        <Cam006 from={cb} to={cb} near={0.1} far={700} />
        <Sky010 stops={[[0, "#e8e6de"], [0.15, "#bccad8"], [1, "#6e8cb2"]]} />
        <directionalLight position={[-30, 50, 25]} intensity={2.2} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={rep(asphaltTex(), 80, 80)} color="#9a9a9c" roughness={0.9} /></mesh>
        {[-3.0, 3.0, 6.0].map((z) => <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, z - 1.5]}><planeGeometry args={[5.2, 0.12]} /><meshStandardMaterial color="#d8d4c8" roughness={0.9} /></mesh>)}
        <Sedan90 position={[0, 0, 0]} rotationY={0} color="#5a5e66" />
        <group><OpenTrunk color="#5a5e66" /></group>
        <Sedan90 position={[0.3, 0, -3.1]} rotationY={0.02} color="#8e9196" />
        <Sedan90 position={[-0.2, 0, 6.2]} rotationY={-0.03} color="#5a4e44" />
        {/* 遠くの低い事務所の建物（れんが。名前なし）と木立 */}
        <mesh position={[30, 4, -6]} castShadow receiveShadow><boxGeometry args={[12, 8, 40]} /><meshStandardMaterial color="#8a6a58" roughness={0.9} /></mesh>
        {[-12, -4, 4, 12].map((z) => <mesh key={z} position={[23.98, 4.2, z - 6]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[5, 1.2]} /><meshStandardMaterial color="#2c3640" roughness={0.15} metalness={0.4} /></mesh>)}
        <LeafWood seed={64} n={30} x={[10, 60]} z={[-60, -20]} h={[9, 13]} colors={["#6a7a44", "#58663a", "#4a5a34"]} />
        <Forest seed={65} n={60} x={[-150, 150]} z={[-160, -70]} h={[12, 18]} color="#2a3622" />
        <Figure clip="Idle_Loop" position={[11.5, 0, -1.2]} rotationY={Math.PI / 2 + 0.2} build={AGENT_97} glasses={false} />
      </Stage>
    );
  }
  if (variant === "c") {
    // 店の外の壁の公衆電話（斜め前から。止める）
    const cc: CamKey = { pos: [2.65, 1.45, 1.85], target: [1.42, 1.18, 0.0], fov: 40 };
    return (
      <Stage fog={0.004} exposure={1.15} bloom={0} bg="#c8ccd0" hemi={["#eef0f2", "#6a6050", 1.25]}>
        <Cam006 from={cc} to={cc} near={0.05} far={400} />
        <Sky010 stops={[[0, "#e8e6de"], [0.15, "#bccad8"], [1, "#6e8cb2"]]} />
        <directionalLight position={[10, 22, 30]} intensity={2.2} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial map={rep(asphaltTex(), 40, 40)} roughness={0.9} /></mesh>
        <Storefront />
        <Payphone position={[1.55, 1.3, 0.0]} />
      </Stage>
    );
  }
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
        <Sedan90 key={k} position={[x as number, 0, -2.5]} rotationY={0.02 * (k % 2 ? 1 : -1)} color={c as string} />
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
export const Flag: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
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
export const Pew: React.FC<{ position: V3; w: number; wood: THREE.Material }> = ({ position, w, wood }) => (
  <group position={position}>
    <mesh position={[0, 0.45, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[w, 0.07, 0.48]} /></mesh>
    <mesh position={[0, 0.86, 0.23]} material={wood} castShadow><boxGeometry args={[w, 0.74, 0.06]} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2), 0.5, 0.0]} material={wood}><boxGeometry args={[0.07, 1.0, 0.55]} /></mesh>)}
  </group>
);

/** 傍聴席の長椅子（2026-12-08、F-127。Blender の座と背を幅 w に伸ばし、端の板を両側に。assets/models/misc013.py）。013 の法廷だけ。
 *  前の Pew は 010・014 が使うので残す */
export const Pew90: React.FC<{ position: V3; w: number; wood?: THREE.Material }> = ({ position, w }) => (
  <group position={position}>
    <GlbProp src="props/pew90_mid.glb" position={[0, 0, 0]} scale={[w, 1, 1]} />
    {[-1, 1].map((s) => <GlbProp key={s} src="props/pew90_end.glb" position={[s * (w / 2), 0, 0]} />)}
  </group>
);

/** 磨いた石の床（淡い地に小さな粒。目地は淡く太め） */
export const terrazzoTex = () =>
  canvasTex("terrazzo013", 256, 256, (c) => {
    c.fillStyle = "#cfc6b4"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2500; i++) { c.fillStyle = ["rgba(120,100,80,0.25)", "rgba(240,236,226,0.3)", "rgba(90,90,90,0.18)"][i % 3]; c.fillRect(random(`tz${i}`) * 256, random(`ty${i}`) * 256, 2, 2); }
    c.fillStyle = "rgba(110,96,76,0.3)"; c.fillRect(0, 0, 256, 4); c.fillRect(0, 0, 4, 256);
  });

/** 裁判所の廊下（z に沿う。幅 4.4m、高さ 4.6m）：左の壁に木の長椅子と法廷の両開きの扉、右の壁に高い窓。人物なし */
const CourtCorridor: React.FC = () => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(terrazzoTex(), 2.2, 10), roughness: 0.18, metalness: 0.15 }), []);
  const wainscot = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#7a5434"), 24 / 1.2, 1), roughness: 0.55 }), []);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e0d6c2", roughness: 0.9 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a4628", roughness: 0.45 }), []);
  const winGlow = useMemo(() => canvasTex("corrwin013", 16, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, "#cfe0ee"); g.addColorStop(1, "#f2efe6"); c.fillStyle = g; c.fillRect(0, 0, 16, 128); }), []);
  const L = 24;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -L / 2 + 4]} material={floor} receiveShadow><planeGeometry args={[4.4, L]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4.6, -L / 2 + 4]}><planeGeometry args={[4.4, L]} /><meshStandardMaterial color="#e8e2d4" roughness={1} /></mesh>
      {/* 左の壁（x=-2.2）：下は木の腰板、上は漆喰 */}
      <group position={[-2.2, 0, -L / 2 + 4]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.6, 0]} material={wainscot} receiveShadow><planeGeometry args={[L, 1.2]} /></mesh>
        <mesh position={[0, 2.9, 0]} material={plaster} receiveShadow><planeGeometry args={[L, 3.4]} /></mesh>
      </group>
      {/* 右の壁（x=2.2）：腰板の上に高い窓が並ぶ（光る面。桟は太く少なく） */}
      <group position={[2.2, 0, -L / 2 + 4]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.6, 0]} material={wainscot} receiveShadow><planeGeometry args={[L, 1.2]} /></mesh>
        <mesh position={[0, 2.9, -0.002]} material={plaster}><planeGeometry args={[L, 3.4]} /></mesh>
        {[-8, -4, 0, 4, 8].map((z) => (
          <group key={z} position={[z, 2.75, 0.01]}>
            <mesh><planeGeometry args={[1.5, 2.7]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={winGlow} emissiveIntensity={1.05} /></mesh>
            {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.78, 0, 0.04]}><boxGeometry args={[0.1, 2.85, 0.08]} /><meshStandardMaterial color="#5a3c24" roughness={0.5} /></mesh>)}
            {[-1, 1].map((sy) => <mesh key={`h${sy}`} position={[0, sy * 1.4, 0.04]}><boxGeometry args={[1.66, 0.1, 0.08]} /><meshStandardMaterial color="#5a3c24" roughness={0.5} /></mesh>)}
            <mesh position={[0, 0.45, 0.04]}><boxGeometry args={[1.5, 0.07, 0.06]} /><meshStandardMaterial color="#5a3c24" roughness={0.5} /></mesh>
            <mesh position={[0, -1.47, 0.12]}><boxGeometry args={[1.7, 0.06, 0.24]} /><meshStandardMaterial color="#6a4628" roughness={0.5} /></mesh>
          </group>
        ))}
      </group>
      {/* 突き当たりの壁 */}
      <mesh position={[0, 2.3, -L + 4]}><planeGeometry args={[4.4, 4.6]} /><meshStandardMaterial color="#d8cebc" roughness={0.9} /></mesh>
      {/* 左の壁の法廷の両開きの扉（木、真ちゅうの取っ手。文字なし） */}
      <group position={[-2.17, 0, -9.0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.4, 0.02]} material={wood} castShadow><boxGeometry args={[1.9, 2.8, 0.06]} /></mesh>
        <mesh position={[0, 1.4, 0.055]}><boxGeometry args={[0.02, 2.8, 0.01]} /><meshStandardMaterial color="#2a1a10" /></mesh>
        {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 0.12, 1.25, 0.08]}><boxGeometry args={[0.04, 0.3, 0.03]} /><meshStandardMaterial color="#b8964e" roughness={0.3} metalness={0.7} /></mesh>)}
        <mesh position={[0, 2.95, 0.04]} material={wood}><boxGeometry args={[2.2, 0.2, 0.1]} /></mesh>
      </group>
      {/* 左の壁ぎわの木の長椅子2つ（背もたれつき。前は +x） */}
      {[-2.2, -5.4].map((z) => (
        <group key={z} position={[-1.78, 0, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.45, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[2.4, 0.07, 0.46]} /></mesh>
          <mesh position={[0, 0.84, -0.22]} rotation={[-0.12, 0, 0]} material={wood} castShadow><boxGeometry args={[2.4, 0.62, 0.05]} /></mesh>
          {[-1, 1].map((sx) => <mesh key={sx} position={[sx * 1.18, 0.4, 0]} material={wood} castShadow><boxGeometry args={[0.07, 0.8, 0.5]} /></mesh>)}
        </group>
      ))}
      {/* 天井の吊り下げの灯り（白い球） */}
      {[-1, -6, -11, -16].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[0, 4.25, 0]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#3a3a3a" /></mesh>
          <mesh position={[0, 3.82, 0]}><sphereGeometry args={[0.2, 18, 14]} /><meshStandardMaterial color="#000" emissive="#fff2dc" emissiveIntensity={1.0} /></mesh>
          <pointLight position={[0, 3.5, 0]} intensity={6} distance={7} decay={1.6} color="#fff2dc" />
        </group>
      ))}
    </group>
  );
};

export const InsertCourtroom013: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "c") {
    // 廊下：手前から奥へ（右の窓の光、左の長椅子と法廷の扉。止める）
    const cc: CamKey = { pos: [0.9, 1.6, 3.2], target: [-0.7, 1.15, -9], fov: 48 };
    return (
      <Stage fog={0.012} exposure={1.0} bloom={0} bg="#cfc6b4" hemi={["#f2ece0", "#6a5a46", 1.0]}>
        <Cam006 from={cc} to={cc} near={0.05} far={60} />
        <directionalLight position={[12, 9, -2]} intensity={0.9} color="#fff4e2" />
        <CourtCorridor />
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    // 後ろの傍聴席から引いて（止める）
    a: [{ pos: [1.4, 1.95, 9.4], target: [-0.2, 1.45, -5], fov: 46 }, { pos: [1.4, 1.95, 9.4], target: [-0.2, 1.45, -5], fov: 46 }],
    // 横から（右の壁ぎわ。止める）
    b: [{ pos: [6.5, 2.1, 1.7], target: [-2.4, 1.1, -2.6], fov: 44 }, { pos: [6.5, 2.1, 1.7], target: [-2.4, 1.1, -2.6], fov: 44 }],
    // 前の方から、弁護側の机（人物なし。判事の席は奥に遠く。止める。2026-12-03）
    d: [{ pos: [0.6, 1.45, 0.75], target: [-2.0, 0.9, -1.6], fov: 42 }, { pos: [0.6, 1.45, 0.75], target: [-2.0, 0.9, -1.6], fov: 42 }],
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
      {variant !== "d" ? (
        <>
          <Figure clip="Sitting_Idle_Loop" position={[-2.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[0]} glasses={false} />
          <Figure clip="Sitting_Idle_Loop" position={[-1.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[3]} glasses={false} timeOffset={0.9} />
          <Figure clip="Sitting_Idle_Loop" position={[1.3, -0.02, -0.75]} rotationY={Math.PI} build={COURT_PEOPLE[2]} glasses={false} timeOffset={1.7} />
        </>
      ) : (
        <group>
          {/* d：弁護側の机の上の書類の束（文字は読めない。名前なし）とフォルダー */}
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[-2.15 + k * 0.32, 0.795 + k * 0.004, -1.25 + (k % 2) * 0.06]} rotation={[-Math.PI / 2, 0, (k - 1) * 0.08]} receiveShadow>
              <planeGeometry args={[0.22, 0.29]} /><meshStandardMaterial color="#f0ece2" roughness={0.95} />
            </mesh>
          ))}
          <mesh position={[-1.25, 0.81, -1.3]} rotation={[0, 0.1, 0]} castShadow><boxGeometry args={[0.32, 0.04, 0.25]} /><meshStandardMaterial color="#b89a6a" roughness={0.85} /></mesh>
        </group>
      )}
      {/* 傍聴席（長いす4列。まばらに人） */}
      {[3.0, 4.3, 5.6, 6.9].map((z, r) => [-3.4, 3.4].map((x, c) => (
        <group key={`${z}${x}`}>
          <Pew90 position={[x, 0, z]} w={4.4} wood={wood} />
          {[[-1.2, 0], [0.4, 1], [1.5, 2]].filter((_, k) => random(`pw${r}${c}${k}`) < 0.45 && !(variant === "b" && c === 1) && variant !== "d").map(([dx, b], k) => (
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

/* ---------- airport_closed_97 b：メキシコの夜の小さな空港の駐機場 ---------- */

/** 移動式のタラップ（車輪の付いた台と、両側の手すり）。上の端は +x・高い方 */
const StairTruck: React.FC<{ position: V3; rotY?: number; rise: number; run: number }> = ({ position, rotY = 0, rise, run }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d6d0", roughness: 0.5, metalness: 0.3 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3c40", roughness: 0.6 }), []);
  const len = Math.hypot(rise, run), ang = Math.atan2(rise, run);
  const n = Math.round(rise / 0.2);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 台車（下の箱と車輪） */}
      <mesh position={[run / 2, 0.35, 0]} material={steel} castShadow><boxGeometry args={[run + 0.4, 0.3, 1.3]} /></mesh>
      {[0.2, run - 0.2].flatMap((x) => [-0.6, 0.6].map((z) => <mesh key={`${x}${z}`} position={[x, 0.2, z]} rotation={[Math.PI / 2, 0, 0]} material={dark}><cylinderGeometry args={[0.2, 0.2, 0.14, 14]} /></mesh>))}
      {/* 段（斜めの板に段の箱を並べる） */}
      <group position={[0, 0.5, 0]}>
        <mesh position={[run / 2, rise / 2, 0]} rotation={[0, 0, ang]} material={dark} castShadow><boxGeometry args={[len, 0.06, 1.0]} /></mesh>
        {Array.from({ length: n }, (_, k) => <mesh key={k} position={[(k + 0.5) * (run / n), (k + 0.5) * (rise / n) + 0.04, 0]} material={steel}><boxGeometry args={[run / n, 0.04, 0.96]} /></mesh>)}
        {/* 上の踊り場 */}
        <mesh position={[run + 0.35, rise, 0]} material={steel} castShadow><boxGeometry args={[0.7, 0.06, 1.0]} /></mesh>
        {/* 手すり（太め）と柱 */}
        {[-1, 1].map((sz) => (
          <group key={sz}>
            <mesh position={[run / 2, rise / 2 + 0.85, sz * 0.5]} rotation={[0, 0, ang]} material={steel}><boxGeometry args={[len, 0.06, 0.06]} /></mesh>
            {[0.1, 0.5, 0.9].map((u) => <mesh key={u} position={[u * run, u * rise + 0.43, sz * 0.5]} material={steel}><boxGeometry args={[0.05, 0.86, 0.05]} /></mesh>)}
            <mesh position={[run + 0.35, rise + 0.5, sz * 0.5]} material={steel}><boxGeometry args={[0.7, 0.05, 0.05]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  );
};

const AirportNight013: React.FC = () => {
  const asphalt = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 60, 60), color: "#6a6a6c", roughness: 0.9 }), []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d6d0c2", roughness: 0.85 }), []);
  const sky: Stops = [[0, "#2e3450"], [0.15, "#161c34"], [1, "#05070f"]];
  // 旅客機（003 の 727 の形。塗装・文字なし）。人がそばを歩くので、a の 0.55 倍より大きい 0.85 倍（小型の旅客機の胴の太さ）。
  // 機首は -x、左の側面（扉のある側）が +z（カメラ）を向く。前の扉は x=-6
  const S = 0.85, R = 1.9 * S, CY = 2.95 * S;
  const jet: V3 = [-6 + 13 * S, CY, -6];
  const doorX = -6, doorZ = jet[2] + R;
  const doorBottom = CY - 0.55, doorH = 1.6;
  const rise = doorBottom - 0.5, run = 2.6;
  // 3人：タラップの下へ、ゆっくり歩く（後ろ姿。動きは0.7倍、進む速さも同じ割合）。真ん中がガント
  const v = 1.15 * 0.7;
  const walk = (x: number, z0: number) => (t: number): V3 => [x, 0, z0 - t * v];
  return (
    <Stage fog={0.005} exposure={1.3} bloom={0.3} bg="#0a0c14" hemi={["#5a6684", "#14110e", 0.6]}>
      <Cam006 from={{ pos: [1.5, 1.9, 19], target: [-4.6, 2.4, -3], fov: 46 }} to={{ pos: [1.5, 1.9, 19], target: [-4.6, 2.4, -3], fov: 46 }} near={0.1} far={900} />
      <Sky010 stops={sky} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={asphalt} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
      {/* 駐機場の黄色い線 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.01, 2.5]}><planeGeometry args={[40, 0.16]} /><meshStandardMaterial color="#b89a3a" roughness={0.9} /></mesh>
      <Jet727 position={jet} rotation={[0, Math.PI, 0]} scale={S} lights={0.4} cabin={0.5} gear />
      {/* 開いた前の扉（中の明かり） */}
      <mesh position={[doorX, doorBottom + doorH / 2, doorZ + 0.03]}><planeGeometry args={[0.8, doorH]} /><meshStandardMaterial color="#000" emissive="#ffdcae" emissiveIntensity={1.1} /></mesh>
      <pointLight position={[doorX, doorBottom + 1.0, doorZ + 1.2]} intensity={6} distance={5} decay={1.6} color="#ffdcae" />
      <StairTruck position={[doorX, 0, doorZ + 0.4 + run]} rotY={Math.PI / 2} rise={rise} run={run} />
      {/* 低いターミナル（白い壁、窓に明かり。名前なし）と照明塔 */}
      <group position={[-26, 0, -22]}>
        <mesh position={[0, 2.6, 0]} material={concrete} castShadow receiveShadow><boxGeometry args={[30, 5.2, 12]} /></mesh>
        {[-12, -8, -4, 0, 4, 8, 12].map((x) => <mesh key={x} position={[x, 2.4, 6.02]}><planeGeometry args={[2.6, 1.6]} /><meshStandardMaterial color="#1a1a1a" emissive="#ffd6a0" emissiveIntensity={x % 8 === 0 ? 0.25 : 0.9} /></mesh>)}
        <mesh position={[0, 5.4, 6.6]}><boxGeometry args={[30, 0.3, 1.6]} /><meshStandardMaterial color="#b8b0a0" roughness={0.8} /></mesh>
        {[-10, 0, 10].map((x) => <pointLight key={x} position={[x, 4.8, 8]} intensity={20} distance={12} decay={1.6} color="#ffd6a0" />)}
      </group>
      {/* 管制塔（照らされた柱と、外へ傾いた窓の部屋） */}
      <group position={[12, 0, -78]}>
        <mesh position={[0, 3, 0]} material={concrete} castShadow><boxGeometry args={[7, 6, 7]} /></mesh>
        <mesh position={[0, 12, 0]} material={concrete} castShadow><cylinderGeometry args={[1.1, 1.3, 24, 12]} /></mesh>
        <mesh position={[0, 24.3, 0]}><cylinderGeometry args={[2.4, 2.0, 0.6, 8]} /><meshStandardMaterial color="#8a8780" roughness={0.7} /></mesh>
        <mesh position={[0, 25.8, 0]}><cylinderGeometry args={[2.9, 2.3, 2.4, 8]} /><meshStandardMaterial color="#16201e" emissive="#7fb0a0" emissiveIntensity={0.45} roughness={0.15} metalness={0.4} /></mesh>
        {Array.from({ length: 8 }, (_, k) => (
          <mesh key={k} position={[Math.cos((k + 0.5) * Math.PI / 4) * 2.62, 25.8, Math.sin((k + 0.5) * Math.PI / 4) * 2.62]} rotation={[0, -(k + 0.5) * Math.PI / 4, 0]}><boxGeometry args={[0.12, 2.4, 0.12]} /><meshStandardMaterial color="#3a3c3c" roughness={0.6} /></mesh>
        ))}
        <mesh position={[0, 27.25, 0]}><cylinderGeometry args={[3.2, 3.0, 0.5, 8]} /><meshStandardMaterial color="#6a6a66" roughness={0.6} /></mesh>
        <pointLight position={[0, 16, 9]} intensity={220} distance={40} decay={1.6} color="#ffd9a8" />
      </group>
      {/* ヤシ（ターミナルの前と駐機場のふち） */}
      {[[-34, -14, 8], [-28, -15, 9], [-20, -14, 7.5], [6, -18, 8.5], [12, -20, 9]].map(([x, z, h], k) => <Palm key={k} position={[x, 0, z]} h={h} rotY={k * 1.3} leafColor="#2a4228" />)}
      {/* 照明塔（駐機場を照らす） */}
      <PoleLamp position={[-12, 0, 4]} h={12} intensity={2600} color="#ffdcb0" armDir={1} />
      {/* 機体のそばは、灯りの柱を画面に入れず光だけ（灯具のにじみが機体にかからないように） */}
      <spotLight position={[2, 14, 6]} target-position={[-4, 0, -3]} angle={0.7} penumbra={0.6} intensity={900} decay={2} distance={0} color="#ffdcb0" />
      {/* カメラの後ろの照明塔（画面の外）：歩く3人の背中を照らす */}
      <PoleLamp position={[-6, 0, 23]} h={12} intensity={2200} color="#ffdcb0" armDir={1} />
      {/* タラップへ歩く3人（後ろ姿。手錠・制服・記章なし） */}
      <Figure clip="Walk_Loop" rate={0.7} path={walk(doorX - 0.75, 9.6)} rotationY={Math.PI} build={AGENT_97} glasses={false} />
      <Figure clip="Walk_Loop" rate={0.7} path={walk(doorX + 0.05, 9.9)} rotationY={Math.PI} build={GHANTT_MX} glasses={false} timeOffset={0.35} />
      <Figure clip="Walk_Loop" rate={0.7} path={walk(doorX + 0.85, 9.7)} rotationY={Math.PI} build={AGENT_97B} glasses={false} timeOffset={0.7} />
    </Stage>
  );
};

/** airport_closed_97 の角度の振り分け（a は Scenes013c、b はここ） */
export const InsertAirport013: React.FC<SceneProps> = ({ variant = "a" }) => (variant === "b" ? <AirportNight013 /> : <InsertAirportClosed013 variant={variant} />);
