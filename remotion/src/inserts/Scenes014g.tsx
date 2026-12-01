/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（7）：逮捕と裁判（第5〜6章）。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   arrest_street_00 a（2000年3月の朝の住宅地の通り。止めた無地のセダン2台、両手を後ろに回した遠い男と腕に手を添える捜査官、車のそばで待つ捜査官。F-030 の形）
 *     だれが逮捕されたかは決めない（6人のうちのだれか）。手錠をかける動き・もみ合い・警光灯は描かない。家は遠く、特定できない形（平屋の漆喰の家、表札・番地なし）
 *   courtroom_la01（2001年の連邦の法廷。明るい木の板の壁、紺のじゅうたん、高い判事の席、右の壁に高い窓。紋章・文字なし。004 の courtroom_fed・013 の courtroom_99 と別の作り・角度）
 *     a 後ろの傍聴席の左の隅から引いて  b 証言台を右の壁の側から（証言する人の遠い後ろ姿）  c 陪審席を左の壁の後ろから斜めに（陪審員の遠い後ろ姿）
 *     d 判事の席を傍聴席の中ほどから（判事の遠い姿）  e 被告席に立つペースの遠い後ろ姿（濃い色のスーツ）と遠くの判事の席
 *     f だれもいない法廷を判事の席の横から（夕方の窓の光）
 *     （2026-12-01 checks で足した）g 評決：被告席に座ってうつむくペースの後ろ姿を傍聴席の後ろから  h ボイドの父の証言：証言台の年配の男を陪審席の側から斜めに
 *     i 言い渡し：判事の席を、被告席に立つペース（緑の上着）の肩越しに  j ペースの証言：証言台の男（濃い色のスーツ）を傍聴席の右の側から
 *     e と i の言い渡しの日のペースは、記録の服装（緑の上着：PACE_GREEN）
 *   court_ext_01（連邦の裁判所の外観。石の基壇と幅の広い階段、角柱の並ぶ正面、星条旗。実在の建物に似せない、看板・文字・紋章なし）
 *     a 2月の昼、前の広場から見上げる  b 6月の夕方、東の斜め前から（西日の長い影）
 *
 * チラつき対策：カメラは止める。窓の桟は太く少なく、ブラインドは描かない。柱の並びは太く。人は遠く（歩かせない）。ブルームは使わない。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { AGENT_97, AGENT_97B } from "./People013";
import { FATHER_01, HILL_97, PACE_GREEN, PACE_SUIT } from "./People014";
import { HANDS_BEHIND } from "./ScenesArrest";
import { Flag, HOLD_ARM, Pew, woodPanelTex } from "./Scenes013d";
import { LOOK014, Palm014, UtilityPole014, Wires014, asphalt014 } from "./Scenes014a";
import { House014 } from "./Scenes014c";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010 } from "./Scenes010b";
import { Sedan06 } from "./Scenes011b";

type V3 = [number, number, number];

const SHADOW = { "shadow-mapSize": [2048, 2048], "shadow-camera-left": -45, "shadow-camera-right": 45, "shadow-camera-top": 45, "shadow-camera-bottom": -45, "shadow-camera-far": 600 } as const;

const rep = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};

/** 法廷の人（遠い後ろ姿。2001年のスーツ・普段着） */
const COURT_01: Build[] = [
  { shoulder: 0.9, width: 1.04, jacket: "#3c3e44", trousers: "#2c2e34", shoes: "#111", skin: "#16110e", hair: "#3a2c20", suit: { shirt: "#d6d2c8", tie: "#2e3a50" } },
  { shoulder: 0.76, width: 0.84, jacket: "#5a6070", trousers: "#2a2a30", shoes: "#1a1816", skin: "#16110e", hair: "#4a3424", longHair: true, female: "blouse" },
  { shoulder: 0.92, width: 1.08, jacket: "#6a6254", trousers: "#3a3832", shoes: "#151311", skin: "#16110e", hair: "#20180f" },
  { shoulder: 0.88, width: 1.0, jacket: "#2a3040", trousers: "#262a34", shoes: "#111", skin: "#16110e", hair: "#6a5a48", suit: { shirt: "#cfd3d6", tie: "#4a3a3a" } },
  { shoulder: 0.78, width: 0.86, jacket: "#7a5a50", trousers: "#2c2a2a", shoes: "#2a2420", skin: "#16110e", hair: "#2e2018", longHair: true, female: "coat" },
];
/** 判事（黒い法服。顔なし） */
const JUDGE_01: Build = { shoulder: 0.92, width: 1.12, jacket: "#151518", trousers: "#151518", shoes: "#0c0c0c", skin: "#16110e", hair: "#a8a29a", suit: { shirt: "#d8d4cc", lapel: "#1c1c20" } };

/* ---------- arrest_street_00：2000年3月の朝の住宅地の通り ---------- */

/** 大きく育った街路樹（太い幹と、丸い葉のかたまり3つ） */
const StreetTree014: React.FC<{ position: V3; h?: number; seed: number }> = ({ position, h = 7, seed }) => (
  <group position={position}>
    <mesh position={[0, h * 0.3, 0]} castShadow><cylinderGeometry args={[0.16, 0.22, h * 0.6, 10]} /><meshStandardMaterial color="#4e4034" roughness={1} /></mesh>
    {[[0, 0.72, 0, 0.3], [0.9, 0.62, 0.4, 0.22], [-0.8, 0.64, -0.3, 0.24]].map(([x, y, z, r], k) => (
      <mesh key={k} position={[x * (0.8 + random(`st${seed}${k}`) * 0.4), h * y, z]} scale={[1, 0.8, 1]} castShadow>
        <sphereGeometry args={[h * r, 14, 10]} />
        <meshStandardMaterial color={["#4a5a34", "#56663c", "#44522e"][k]} roughness={1} />
      </mesh>
    ))}
  </group>
);

export const InsertArrestStreet00014: React.FC<SceneProps> = () => {
  const look = LOOK014.morning;
  // 通りの向かいの歩道から、遠くの人物を少し望遠で（止める）
  const cam: CamKey = { pos: [4.2, 1.7, 19.2], target: [-2.6, 1.15, 9.4], fov: 34 };
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 2); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#a2a2a6", roughness: 0.9 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c0bcb2", roughness: 0.92 }), []);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5e6a40", roughness: 1 }), []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b4b0a6", roughness: 0.9 }), []);
  // 男：歩道の上で、前に止めたセダン（-x）のほうを向く。捜査官は男の右うしろ（家の側）に立ち、左手を男の右腕に添える（002 の arrest と同じ形）
  const face = -Math.PI / 2 + 0.2;
  const fwd: [number, number] = [Math.sin(face), Math.cos(face)];
  const right: [number, number] = [-Math.cos(face), Math.sin(face)];
  const me: [number, number] = [-2.4, 9.6];
  const off: [number, number] = [me[0] - 0.5 * fwd[0] + 0.3 * right[0], me[1] - 0.5 * fwd[1] + 0.3 * right[1]];
  const poles = [-50, -14, 22, 58];
  return (
    <Stage fog={look.fog} exposure={1.15} bg={look.bg} hemi={look.hemi} bloom={0}>
      <Cam006 from={cam} to={cam} near={0.2} far={1800} />
      <directionalLight position={[120, 70, 90]} intensity={look.sun[1]} color={look.sun[0]} castShadow {...SHADOW} />
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={lawn}><planeGeometry args={[1200, 1200]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 14]} receiveShadow material={road}><planeGeometry args={[600, 8]} /></mesh>
      <mesh position={[0, 0.06, 9.25]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      <mesh position={[0, 0.06, 18.75]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      {/* 通りの北の平屋の家（淡い色の漆喰。表札・番地なし）と車寄せ */}
      {[-40, -20, 0, 20, 40].map((x, k) => (
        <group key={x}>
          <House014 position={[x, 0, -1.5]} tone={["#d6d0b4", "#c8d0c0", "#e0d4bc", "#d0c4b0", "#cdd2c2"][k]} roof={["#6a5a4c", "#5a5650", "#7a5e48", "#5e544a", "#6c6052"][k]} lit={0} seed={`as${k}`} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 5.2, 0.02, 3.6]} receiveShadow material={concrete}><planeGeometry args={[3.2, 10]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 1.7, 0.021, 3.8]} receiveShadow material={concrete}><planeGeometry args={[0.9, 9.6]} /></mesh>
        </group>
      ))}
      {/* 通りの南の家（背の低い屋根だけが遠くに。カメラの後ろ） */}
      {[-30, -10, 10, 30].map((x, k) => <House014 key={x} position={[x, 0, 32]} rotY={Math.PI} tone={["#d8ccb4", "#cfc8b8", "#dccfb8", "#d0c8b6"][k]} roof="#5e564c" lit={0} seed={`an${k}`} />)}
      {/* 街路樹（北の歩道ぞい。人物の手前にはかからない所） */}
      {[[-14, 7.6, 7.5], [11, 7.6, 8], [-31, 7.6, 7], [28, 7.6, 7.5]].map(([x, z, h], i) => <StreetTree014 key={i} position={[x, 0, z]} h={h} seed={i} />)}
      {[[-24, 0, -14, 15], [16, 0, -16, 17]].map(([x, y, z, h], i) => <Palm014 key={i} position={[x, y, z]} h={h} seed={60 + i} color="#3a4a30" />)}
      {poles.map((x) => <UtilityPole014 key={x} x={x} z={19.6} on={0} armDir={-1} light={false} />)}
      <Wires014 xs={poles} z={19.6} />
      {/* 止めた無地のセダン（警光灯なし、車名・ナンバーなし）。男の前に1台、うしろに1台 */}
      <Sedan06 position={[-8.2, 0, 11.3]} rotationY={Math.PI} color="#3a3e46" />
      <Sedan06 position={[4.6, 0, 11.3]} rotationY={Math.PI} color="#4e5258" />
      {/* 人物：男（両手を後ろ）、うしろの捜査官（腕に手を添える）、前のセダンのそばで待つ捜査官 */}
      <Figure clip="Idle_Loop" position={[me[0], 0.12, me[1]]} rotationY={face} pose={HANDS_BEHIND} build={HILL_97} glasses={false} />
      <Figure clip="Idle_Loop" position={[off[0], 0.12, off[1]]} rotationY={face} pose={HOLD_ARM} build={AGENT_97} glasses={false} timeOffset={0.8} />
      <Figure clip="Idle_Loop" position={[-5.6, 0.12, 10.0]} rotationY={1.2} build={AGENT_97B} glasses={false} timeOffset={1.7} />
    </Stage>
  );
};

/* ---------- courtroom_la01：2001年の連邦の法廷 ---------- */

/** 椅子（布張りの事務用。前は +z） */
const CourtChair014: React.FC<{ position: V3; rotY?: number; color?: string }> = ({ position, rotY = 0, color = "#2a3448" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.48, 0]} castShadow><boxGeometry args={[0.5, 0.08, 0.48]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
    <mesh position={[0, 0.88, -0.22]} castShadow><boxGeometry args={[0.48, 0.66, 0.08]} /><meshStandardMaterial color={color} roughness={0.8} /></mesh>
    <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4, 10]} /><meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.4} /></mesh>
  </group>
);

/** 2001年の連邦の法廷（x -7〜7、z -7.5〜9、高さ 5）。判事の席は奥（z=-6）、証言台は判事の右手前（x=+3.3）、陪審席は左の壁ぎわ、右の壁に高い窓3つ。
 *  people：傍聴席・弁護人の机の人。evening：窓の外を夕方の色に */
const Courtroom014: React.FC<{ people: boolean; gallery: boolean; judge: boolean; witness: boolean; jurors: boolean; evening: boolean; defendant: boolean;
  witnessBuild?: Build; defendantBuild?: Build; headDown?: boolean }> = ({ people, gallery, judge, witness, jurors, evening, defendant, witnessBuild, defendantBuild = PACE_SUIT, headDown = false }) => {
  const woodTone = "#a27c50";
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: woodTone, roughness: 0.5 }), []);
  const woodDark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7e5c3a", roughness: 0.5 }), []);
  const panelBack = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#b08858"), 14 / 1.4, 3.6 / 1.8), roughness: 0.55 }), []);
  const panelSide = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(woodPanelTex("#b08858"), 16.5 / 1.4, 3.6 / 1.8), roughness: 0.55 }), []);
  const plaster = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e4dccb", roughness: 0.9 }), []);
  const carpet = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2e3a52", roughness: 1 }), []);
  const glow = useMemo(() => canvasTex(`courtwin014-${evening ? "e" : "d"}`, 16, 128, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 128);
    if (evening) { g.addColorStop(0, "#e8b07a"); g.addColorStop(1, "#f8d8a8"); } else { g.addColorStop(0, "#cfe0ee"); g.addColorStop(1, "#f2efe6"); }
    c.fillStyle = g; c.fillRect(0, 0, 16, 128);
  }), [evening]);
  const Z0 = -7.5, Z1 = 9, L = Z1 - Z0, CZ = (Z0 + Z1) / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, CZ]} material={carpet} receiveShadow><planeGeometry args={[14, L]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, CZ]}><planeGeometry args={[14, L]} /><meshStandardMaterial color="#e6e0d4" roughness={1} /></mesh>
      {/* 奥の壁（判事の席の後ろ）：木の板の壁と、真ん中の濃い木の縦長の板（紋章は描かない） */}
      <mesh position={[0, 1.8, Z0]} material={panelBack} receiveShadow><planeGeometry args={[14, 3.6]} /></mesh>
      <mesh position={[0, 4.3, Z0]} material={plaster}><planeGeometry args={[14, 1.4]} /></mesh>
      <mesh position={[0, 2.6, Z0 + 0.03]} material={woodDark}><boxGeometry args={[2.6, 3.6, 0.06]} /></mesh>
      {[-1.45, 1.45].map((x) => <mesh key={x} position={[x, 2.4, Z0 + 0.06]} material={wood}><boxGeometry args={[0.3, 4.4, 0.12]} /></mesh>)}
      {/* 左の壁（陪審席の側）：木の板と漆喰 */}
      <mesh position={[-7, 1.8, CZ]} rotation={[0, Math.PI / 2, 0]} material={panelSide} receiveShadow><planeGeometry args={[L, 3.6]} /></mesh>
      <mesh position={[-7, 4.3, CZ]} rotation={[0, Math.PI / 2, 0]} material={plaster}><planeGeometry args={[L, 1.4]} /></mesh>
      {/* 右の壁：下は木の板、上に高い窓3つ（光る面。太い枠、桟は横1本） */}
      <group position={[7, 0, CZ]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.65, 0]} material={panelSide}><planeGeometry args={[L, 1.3]} /></mesh>
        {/* 窓のまわりの壁（窓は z = -3, 1, 5 → この面の x = -(z - CZ)） */}
        {(() => {
          const xs = [-3, 1, 5].map((z) => -(z - CZ)).sort((a, b) => a - b);
          const W = 1.5, y0 = 1.3, y1 = 4.0;
          const pieces: [number, number][] = [];
          let prev = -L / 2;
          xs.forEach((x) => { pieces.push([prev, x - W / 2]); prev = x + W / 2; });
          pieces.push([prev, L / 2]);
          return (
            <group>
              {pieces.map(([a, b], k) => <mesh key={k} position={[(a + b) / 2, (y0 + 5) / 2, 0]} material={plaster}><planeGeometry args={[b - a, 5 - y0]} /></mesh>)}
              <mesh position={[0, (y1 + 5) / 2, -0.001]} material={plaster}><planeGeometry args={[L, 5 - y1]} /></mesh>
              {xs.map((x) => (
                <group key={x} position={[x, (y0 + y1) / 2, 0]}>
                  <mesh position={[0, 0, -0.3]}><planeGeometry args={[W, y1 - y0]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={glow} emissiveIntensity={evening ? 1.1 : 1.0} /></mesh>
                  {[-1, 1].map((s) => <mesh key={s} position={[s * (W / 2 + 0.05), 0, 0.04]} material={woodDark}><boxGeometry args={[0.12, y1 - y0 + 0.2, 0.1]} /></mesh>)}
                  {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * ((y1 - y0) / 2 + 0.05), 0.04]} material={woodDark}><boxGeometry args={[W + 0.2, 0.12, 0.1]} /></mesh>)}
                  <mesh position={[0, 0.35, 0.04]} material={woodDark}><boxGeometry args={[W, 0.08, 0.08]} /></mesh>
                </group>
              ))}
            </group>
          );
        })()}
      </group>
      {/* 後ろの壁 */}
      <mesh position={[0, 2.5, Z1]} rotation={[0, Math.PI, 0]} material={panelSide}><planeGeometry args={[14, 5]} /></mesh>
      {/* 判事の席：一段高い台と、前の板、背の高い革の椅子 */}
      <mesh position={[0, 0.3, -6.3]} material={wood} receiveShadow><boxGeometry args={[6.0, 0.6, 2.2]} /></mesh>
      <mesh position={[0, 1.25, -5.35]} material={wood} castShadow receiveShadow><boxGeometry args={[5.0, 1.3, 0.3]} /></mesh>
      <mesh position={[0, 1.93, -5.5]} material={woodDark}><boxGeometry args={[5.2, 0.07, 0.75]} /></mesh>
      {[-1.6, 0, 1.6].map((x) => <mesh key={x} position={[x, 1.25, -5.19]} material={woodDark}><boxGeometry args={[1.3, 0.9, 0.02]} /></mesh>)}
      <mesh position={[0, 1.85, -6.85]} castShadow><boxGeometry args={[0.8, 1.9, 0.16]} /><meshStandardMaterial color="#6a4632" roughness={0.45} /></mesh>
      {/* 判事の前の書記官の机（一段低く） */}
      <mesh position={[0, 0.55, -4.6]} material={wood} castShadow receiveShadow><boxGeometry args={[3.6, 1.1, 0.5]} /></mesh>
      {/* 星条旗（判事の席の左、奥の角） */}
      <Flag position={[-3.6, 0, -6.9]} rotY={0.3} />
      {/* 証言台（判事の右手前。前の板と、中の椅子） */}
      <group position={[3.4, 0, -4.3]}>
        <mesh position={[0, 0.2, 0]} material={wood} receiveShadow><boxGeometry args={[1.6, 0.4, 1.4]} /></mesh>
        <mesh position={[-0.78, 0.85, 0]} material={wood} castShadow><boxGeometry args={[0.06, 0.9, 1.4]} /></mesh>
        <mesh position={[0, 0.85, 0.68]} material={wood} castShadow><boxGeometry args={[1.6, 0.9, 0.06]} /></mesh>
        <mesh position={[-0.74, 1.32, 0]} material={woodDark}><boxGeometry args={[0.16, 0.05, 1.44]} /></mesh>
        <CourtChair014 position={[0.15, 0.4, -0.1]} rotY={-Math.PI / 2 + 0.25} />
        {witness ? <Figure clip="Sitting_Idle_Loop" position={[-0.14, 0.38, -0.03]} rotationY={-Math.PI / 2 + 0.25} build={witnessBuild ?? COURT_01[2]} glasses={false} /> : null}
      </group>
      {/* 陪審席（左の壁ぎわ、2列。前の板の手すり。前は +x） */}
      <group position={[-5.6, 0, -2.2]}>
        <mesh position={[0, 0.12, 0]} material={wood} receiveShadow><boxGeometry args={[2.4, 0.24, 5.2]} /></mesh>
        <mesh position={[-0.45, 0.32, 0]} material={wood} receiveShadow><boxGeometry args={[1.0, 0.2, 5.2]} /></mesh>
        <mesh position={[1.22, 0.55, 0]} material={wood} castShadow><boxGeometry args={[0.08, 1.1, 5.2]} /></mesh>
        <mesh position={[1.22, 1.12, 0]} material={woodDark}><boxGeometry args={[0.18, 0.06, 5.3]} /></mesh>
        {Array.from({ length: 12 }, (_, i) => {
          const back = i >= 6;
          const x = back ? -0.55 : 0.45, y = back ? 0.42 : 0.24, z = -2.0 + (i % 6) * 0.8;
          const sit = jurors && random(`ju${i}`) < 0.85;
          return (
            <group key={i}>
              <CourtChair014 position={[x, y, z]} rotY={Math.PI / 2} color="#3a3448" />
              {sit ? <Figure clip="Sitting_Idle_Loop" position={[x + 0.3, y - 0.02, z]} rotationY={Math.PI / 2} build={COURT_01[(i * 3) % COURT_01.length]} glasses={false} timeOffset={i * 0.37} /> : null}
            </group>
          );
        })}
      </group>
      {/* 弁護人と検察の机（2つ）と、真ん中の演台 */}
      {[-2.0, 2.2].map((x, k) => (
        <group key={x} position={[x, 0, -1.6]}>
          <mesh position={[0, 0.76, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[2.4, 0.05, 0.95]} /></mesh>
          <mesh position={[0, 0.4, -0.44]} material={wood}><boxGeometry args={[2.3, 0.7, 0.04]} /></mesh>
          {[-1.15, 1.15].map((dx) => <mesh key={dx} position={[dx, 0.37, 0]} material={wood}><boxGeometry args={[0.06, 0.74, 0.9]} /></mesh>)}
          {/* 机の上の書類の束と水差し（読めない紙） */}
          <mesh position={[-0.5, 0.8, 0.05]} castShadow><boxGeometry args={[0.32, 0.05, 0.26]} /><meshStandardMaterial color="#e6dfcd" roughness={0.95} /></mesh>
          <mesh position={[0.6, 0.86, -0.1]}><cylinderGeometry args={[0.05, 0.06, 0.18, 14]} /><meshStandardMaterial color="#d8dcdc" roughness={0.2} metalness={0.3} /></mesh>
          {[-0.6, 0.6].map((dx) => <CourtChair014 key={dx} position={[dx, 0, 0.75]} rotY={Math.PI} />)}
          {people ? <Figure clip="Sitting_Idle_Loop" position={[k === 0 ? 0.6 : -0.6, -0.02, 0.45]} rotationY={Math.PI} build={COURT_01[k === 0 ? 0 : 3]} glasses={false} timeOffset={k * 0.9} /> : null}
          {people && k === 1 ? <Figure clip="Sitting_Idle_Loop" position={[0.6, -0.02, 0.45]} rotationY={Math.PI} build={COURT_01[1]} glasses={false} timeOffset={1.4} /> : null}
          {people && k === 0 && !defendant ? <Figure clip="Sitting_Idle_Loop" position={[-0.6, -0.02, 0.45]} rotationY={Math.PI} build={PACE_SUIT} glasses={false} timeOffset={0.5}
            pose={headDown ? HEAD_DOWN : undefined} /> : null}
        </group>
      ))}
      <group position={[0.1, 0, -2.9]}>
        <mesh position={[0, 0.55, 0]} material={wood} castShadow><boxGeometry args={[0.6, 1.1, 0.45]} /></mesh>
        <mesh position={[0, 1.13, 0.02]} rotation={[0.25, 0, 0]} material={woodDark}><boxGeometry args={[0.66, 0.05, 0.5]} /></mesh>
      </group>
      {/* 被告席に立つペース（e。濃い色のスーツの後ろ姿） */}
      {defendant ? <Figure clip="Idle_Loop" position={[-2.0, 0, -0.68]} rotationY={Math.PI + 0.05} build={defendantBuild} glasses={false} /> : null}
      {/* 仕切りの手すり（太く、柱は少なく。真ん中に開き戸の切れ目） */}
      {[[-4.2, 5.6], [4.2, 5.6]].map(([x, w], k) => (
        <group key={k}>
          <mesh position={[x, 0.98, 0.8]} material={wood}><boxGeometry args={[w, 0.1, 0.12]} /></mesh>
          <mesh position={[x, 0.45, 0.8]} material={wood}><boxGeometry args={[w, 0.9, 0.05]} /></mesh>
        </group>
      ))}
      {[-1.4, 1.4].map((x) => <mesh key={x} position={[x, 0.5, 0.8]} material={woodDark}><boxGeometry args={[0.14, 1.0, 0.14]} /></mesh>)}
      {/* 傍聴席（長いす5列。まばらに人） */}
      {[2.4, 3.7, 5.0, 6.3, 7.6].map((z, r) => [-3.6, 3.6].map((x, c) => (
        <group key={`${z}${x}`}>
          <Pew position={[x, 0, z]} w={4.6} wood={wood} />
          {gallery ? [[-1.4, 0], [0.2, 1], [1.5, 2]].filter((_, k) => random(`gl${r}${c}${k}`) < 0.42).map(([dx, b], k) => (
            <Figure key={k} clip="Sitting_Idle_Loop" position={[x + dx, -0.09, z - 0.3]} rotationY={Math.PI} build={COURT_01[(b + r + c * 2) % COURT_01.length]} glasses={false} timeOffset={k * 0.7 + r} />
          )) : null}
        </group>
      )))}
      {/* 判事（d・e。席に座る遠い姿） */}
      {judge ? <Figure clip="Sitting_Idle_Loop" position={[0, 1.08, -6.3]} rotationY={0} build={JUDGE_01} glasses={false} /> : null}
      {/* 天井の四角い照明（埋め込み）。光の数はクラウドの CPU で描ける数に抑える（12灯では1コマ30秒を超えた） */}
      {[-3.8, 0, 3.8].flatMap((x) => [-4.5, -0.5, 3.5, 7.0].map((z) => (
        <mesh key={`${x}_${z}`} position={[x, 4.98, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.8, 0.8]} /><meshStandardMaterial color="#000" emissive="#fff6e8" emissiveIntensity={evening ? 0.35 : 0.8} side={THREE.DoubleSide} /></mesh>
      )))}
      {[[-3.2, -3.0], [3.2, -3.0], [-3.2, 4.5], [3.2, 4.5]].map(([x, z], k) => <pointLight key={k} position={[x, 4.3, z]} intensity={evening ? 7 : 15} distance={12} decay={1.6} color="#f6efe4" />)}
    </group>
  );
};

/** 評決を聞く被告の首と背を少し前へ（うつむく。g だけ） */
const HEAD_DOWN: Record<string, [number, number, number]> = { "DEF-spine002": [0.12, 0, 0], "DEF-spine003": [0.1, 0, 0], "DEF-neck": [0.45, 0, 0] };

export const InsertCourtroomLa01014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, CamKey> = {
    // a：後ろの傍聴席の左の隅から引いて
    a: { pos: [-5.2, 2.3, 8.5], target: [1.0, 1.4, -6.0], fov: 48 },
    // b：証言台を右の壁の側から（証言する人の後ろ姿の向こうに陪審席。判事の席は左に遠く）
    b: { pos: [6.5, 1.95, 0.6], target: [-2.2, 1.1, -4.2], fov: 42 },
    // c：陪審席を左の壁の後ろから斜めに
    c: { pos: [-6.6, 2.3, 3.6], target: [-0.4, 0.95, -3.0], fov: 44 },
    // d：判事の席を傍聴席の中ほどから
    d: { pos: [1.6, 1.55, 4.6], target: [-0.2, 2.0, -6.4], fov: 32 },
    // e：被告席に立つペースを、左の斜め後ろから（遠くに判事の席）
    e: { pos: [-4.6, 1.7, 3.4], target: [-0.4, 1.6, -6.0], fov: 40 },
    // f：だれもいない法廷を、判事の席の右の横から傍聴席へ（夕方の窓の光）
    f: { pos: [-3.4, 2.6, -6.4], target: [3.2, 0.9, 4.5], fov: 50 },
    // g：評決。被告席（左の机）に座ってうつむくペースの後ろ姿を、傍聴席の後ろから少し高く（奥に判事の席）
    g: { pos: [-2.9, 2.05, 3.3], target: [-1.6, 0.95, -3.2], fov: 38 },
    // h：ボイドの父の証言。証言台の年配の男を、陪審席の前の手すりの後ろから斜めに
    h: { pos: [-4.7, 1.85, -0.6], target: [3.25, 1.2, -4.3], fov: 22 },
    // i：言い渡し。判事の席を、被告席に立つペース（緑の上着）の右の肩越しに見上げる
    i: { pos: [-1.6, 1.75, 1.7], target: [-1.0, 1.9, -6.3], fov: 38 },
    // j：ペースの証言。証言台の男（濃い色のスーツ）を、傍聴席の右の側から（手前に傍聴席の背もたれ）
    j: { pos: [4.5, 1.6, 3.05], target: [3.15, 1.2, -4.3], fov: 21 },
  };
  const cam = cams[variant] ?? cams.a;
  const evening = variant === "f";
  return (
    <Stage fog={0.006} exposure={evening ? 1.1 : 1.05} bloom={0} bg="#2a2622" hemi={evening ? ["#f0d8bc", "#4a3a2a", 1.1] : ["#f0ece2", "#4a4238", 1.35]}>
      <Cam006 from={cam} to={cam} near={0.05} far={60} />
      {/* 窓（右）からの光：昼は白く高く、夕方は低くだいだい */}
      <directionalLight position={evening ? [16, 3.2, 2] : [14, 10, 1]} intensity={evening ? 2.2 : 1.0} color={evening ? "#ffb87a" : "#fff4e2"} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
      <Courtroom014 people={variant !== "f" && variant !== "h" && variant !== "i"} gallery={variant === "a" || variant === "d" || variant === "e" || variant === "g" || variant === "j"}
        judge={variant === "d" || variant === "e" || variant === "g" || variant === "i" || variant === "j"} witness={variant === "b" || variant === "h" || variant === "j"}
        jurors={variant === "c" || variant === "b" || variant === "g"} evening={evening} defendant={variant === "e" || variant === "i"}
        witnessBuild={variant === "h" ? FATHER_01 : variant === "j" ? PACE_SUIT : undefined}
        defendantBuild={variant === "e" || variant === "i" ? PACE_GREEN : PACE_SUIT} headDown={variant === "g"} />
    </Stage>
  );
};

/* ---------- court_ext_01：連邦の裁判所の外観 ---------- */

/** 石の質感（淡い石灰岩の色。目地は淡く太め、大きな石の段だけ） */
const limestoneTex = () =>
  canvasTex("lime014", 256, 256, (c) => {
    c.fillStyle = "#d8cdb6"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2200; i++) { c.fillStyle = random(`ls${i}`) < 0.5 ? "rgba(120,100,70,0.06)" : "rgba(255,250,236,0.06)"; c.fillRect(random(`lx${i}`) * 256, random(`ly${i}`) * 256, 3, 3); }
    c.fillStyle = "rgba(110,94,70,0.22)"; c.fillRect(0, 0, 256, 5);
    c.fillStyle = "rgba(110,94,70,0.14)"; c.fillRect(0, 128, 256, 4);
  });

/** 横向きの星条旗（縞は横、青の地は左上。白い点は星の代わり） */
const flagHTex = () =>
  canvasTex("flag014h", 380, 200, (c) => {
    for (let k = 0; k < 13; k++) { c.fillStyle = k % 2 ? "#f0ece2" : "#9a2a2e"; c.fillRect(0, (k * 200) / 13, 380, 200 / 13 + 1); }
    c.fillStyle = "#2a3460"; c.fillRect(0, 0, 152, (7 * 200) / 13);
    c.fillStyle = "#e8e6e0";
    for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { c.beginPath(); c.arc(10 + k * 25 + (r % 2 ? 12 : 0), 9 + r * 11.5, 2.4, 0, Math.PI * 2); c.fill(); }
  });

/** 旗竿の旗（風でゆるく波打つ形。動かさない）。竿の高さ h */
const FlagPole014: React.FC<{ position: V3; h: number; rotY?: number }> = ({ position, h, rotY = 0 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(3.0, 1.6, 30, 6);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin((x + 1.5) * 2.4) * 0.12 * ((x + 1.5) / 3)); }
    g.computeVertexNormals();
    return g;
  }, []);
  const tex = flagHTex();
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.07, 0.1, h, 12]} /><meshStandardMaterial color="#c8c8c4" roughness={0.35} metalness={0.6} /></mesh>
      <mesh position={[0, h + 0.12, 0]}><sphereGeometry args={[0.14, 12, 10]} /><meshStandardMaterial color="#b8964e" roughness={0.3} metalness={0.6} /></mesh>
      <mesh geometry={geo} position={[1.55, h - 0.95, 0]} castShadow><meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.5, 0.6, 0.6, 16]} /><meshStandardMaterial color="#bcb2a0" roughness={0.8} /></mesh>
    </group>
  );
};

/** 裁判所の建物（正面は +z。幅 64m、高さ 24m。真ん中に基壇と幅の広い階段、角柱10本の並ぶ正面、奥まった入口） */
const Courthouse014: React.FC = () => {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(limestoneTex(), 16, 6), roughness: 0.85 }), []);
  const stoneB = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfc3aa", roughness: 0.85 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a5864", roughness: 0.25, metalness: 0.35 }), []);
  const PODIUM = 2.4, STEPS = 12, RISE = PODIUM / STEPS, RUN = 0.42;
  return (
    <group>
      {/* 本体（正面は z=-6。柱の並ぶ真ん中は奥まり、両翼は z=-0.5 まで前に出す） */}
      <mesh position={[0, 12, -18]} material={stone} castShadow receiveShadow><boxGeometry args={[64, 24, 24]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 24, 11.5, -3.25]} material={stone} castShadow receiveShadow><boxGeometry args={[16, 23, 5.5]} /></mesh>)}
      {/* 両翼の窓（縦長の暗いガラス。桟は描かない） */}
      {[-1, 1].flatMap((s) => [-5, 0, 5].flatMap((dx) => [6, 11.5, 17].map((y) => (
        <mesh key={`${s}${dx}${y}`} position={[s * 24 + dx, y, -0.48]} material={glass}><planeGeometry args={[2.0, 3.6]} /></mesh>
      ))))}
      {/* 上の帯（文字は彫らない） */}
      <mesh position={[0, 21.8, -3.3]} material={stoneB} castShadow><boxGeometry args={[32, 2.4, 5.4]} /></mesh>
      <mesh position={[0, 23.3, -3.2]} material={stoneB} castShadow><boxGeometry args={[66, 0.6, 6.0]} /></mesh>
      {/* 基壇と幅の広い階段（正面の真ん中） */}
      <mesh position={[0, PODIUM / 2, -3.5]} material={stoneB} receiveShadow castShadow><boxGeometry args={[32, PODIUM, 5]} /></mesh>
      {Array.from({ length: STEPS }, (_, k) => (
        <mesh key={k} position={[0, RISE * (k + 0.5), -1.0 + ((STEPS - k) * RUN) / 2]} material={stoneB} receiveShadow castShadow>
          <boxGeometry args={[28, RISE, RUN * (STEPS - k)]} />
        </mesh>
      ))}
      {/* 角柱10本（基壇の上） */}
      {Array.from({ length: 10 }, (_, k) => -13.5 + k * 3.0).map((x) => (
        <group key={x} position={[x, PODIUM, -2.2]}>
          <mesh position={[0, 9.0, 0]} material={stone} castShadow receiveShadow><boxGeometry args={[1.3, 18, 1.3]} /></mesh>
          <mesh position={[0, 0.25, 0]} material={stoneB}><boxGeometry args={[1.7, 0.5, 1.7]} /></mesh>
          <mesh position={[0, 17.8, 0]} material={stoneB}><boxGeometry args={[1.6, 0.4, 1.6]} /></mesh>
        </group>
      ))}
      {/* 柱の奥（本体の正面）の入口の扉（暗いガラスと青銅の色の枠） */}
      {[-4.5, 0, 4.5].map((x) => (
        <group key={x} position={[x, PODIUM, -5.94]}>
          <mesh position={[0, 2.4, 0]} material={glass}><planeGeometry args={[2.6, 4.8]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 1.35, 2.4, 0.04]}><boxGeometry args={[0.14, 5.0, 0.1]} /><meshStandardMaterial color="#5a4a32" roughness={0.5} metalness={0.5} /></mesh>)}
          <mesh position={[0, 4.9, 0.04]}><boxGeometry args={[2.84, 0.14, 0.1]} /><meshStandardMaterial color="#5a4a32" roughness={0.5} metalness={0.5} /></mesh>
          {/* 扉の上の縦長の窓（暗いガラス） */}
          <mesh position={[0, 9.5, 0]} material={glass}><planeGeometry args={[2.0, 6.0]} /></mesh>
        </group>
      ))}
    </group>
  );
};

export const InsertCourtExt01014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const evening = variant === "b";
  const look = evening ? LOOK014.dusk : LOOK014.day;
  const cams: Record<string, CamKey> = {
    // a：2月の昼、前の広場の左寄りから見上げる
    a: { pos: [-15, 1.7, 36], target: [1, 10, -2], fov: 46 },
    // b：6月の夕方、東の斜め前から（西日で柱の長い影が正面に落ちる）
    b: { pos: [34, 2.2, 30], target: [-2, 9, -3], fov: 44 },
  };
  const cam = cams[variant] ?? cams.a;
  const plaza = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c4bcaa", roughness: 0.9 }), []);
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(70, 4); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#6a6a6e", roughness: 0.9 });
  }, []);
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={0}>
      <Cam006 from={cam} to={cam} near={0.3} far={1800} />
      {/* 昼は南の高い日、夕方は西の低い日 */}
      <directionalLight position={evening ? [-160, 26, 70] : [-60, 110, 90]} intensity={evening ? 2.0 : 2.3} color={evening ? "#ffb878" : "#fff2dc"} castShadow {...SHADOW} />
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[1400, 1400]} /><meshStandardMaterial color="#7a7870" roughness={0.95} /></mesh>
      {/* 前の広場（石の床）と、その先の通り */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 12]} material={plaza} receiveShadow><planeGeometry args={[90, 26]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 36]} material={road} receiveShadow><planeGeometry args={[700, 18]} /></mesh>
      <Courthouse014 />
      {/* 広場の植え込みの箱とヤシ */}
      {[-24, -12, 12, 24].map((x) => (
        <group key={x} position={[x, 0, 14]}>
          <mesh position={[0, 0.4, 0]} castShadow receiveShadow><boxGeometry args={[5, 0.8, 3]} /><meshStandardMaterial color="#b4aa96" roughness={0.85} /></mesh>
          <mesh position={[0, 0.85, 0]}><boxGeometry args={[4.6, 0.12, 2.6]} /><meshStandardMaterial color="#4a5a34" roughness={1} /></mesh>
        </group>
      ))}
      {/* ヤシ（b はカメラの近くの1本を外す：幹が画面の真ん中を縦に切った） */}
      {[[-30, 0, 18, 15], [30, 0, 18, 16], [-40, 0, 8, 17], [40, 0, 9, 14]].map(([x, y, z, h], i) => (evening && i === 1 ? null : <Palm014 key={i} position={[x, y, z]} h={h} seed={160 + i} color="#3a4a30" />))}
      {/* 旗竿（広場の真ん中の右寄り） */}
      <FlagPole014 position={[7, 0, 16]} h={14} rotY={evening ? -0.6 : 0.2} />
      {/* 遠い人影（階段と広場。歩かせない） */}
      <Figure clip="Idle_Loop" position={[-6, 1.2, 1.9]} rotationY={0.4} build={COURT_01[0]} glasses={false} />
      <Figure clip="Idle_Talking_Loop" position={[-5.2, 1.2, 2.2]} rotationY={-2.4} build={COURT_01[1]} glasses={false} timeOffset={0.6} />
      <Figure clip="Idle_Loop" position={[9, 0.02, 11]} rotationY={2.6} build={COURT_01[3]} glasses={false} timeOffset={1.1} />
    </Stage>
  );
};
