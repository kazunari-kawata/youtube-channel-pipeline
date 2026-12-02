/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（9）：模式図（escape_diagram・steam_pipe）と、郡の裁判所（court_ext_15・courtroom_15）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   escape_diagram a 3層の房の列の断面。背中合わせの2列の房のあいだの狭い点検用の通路と配管を赤く（下の地下道は描かない）
 *                  b 地下道の道筋を上から。3つの難所（配管の通り穴・れんがの壁・塀の基礎）を、ナレーションに合わせて順に赤く
 *                  c 塀の基礎の断面と、その下を外へ抜ける太い蒸気管。管を赤く
 *                  d 房の列から地下道、塀の下の管、村の道のマンホールまでの道筋を、一続きの赤い線で（a・b・c をつないだ全体）
 *   steam_pipe     a 横から見た太い管の、塀の内側の入り口と外側の出口を赤い輪で示す（切り方・寸法は描かない）
 *   court_ext_15   a 郡の古い裁判所の外観（れんがと白い柱、看板・文字なし）。6月の緑の木々。遠いシルエット
 *                  b 裁判所の入口の石の階段を下から。遠い後ろ姿
 *   courtroom_15   a 法廷を後ろの傍聴席から引いて（木の壁、判事の席、星条旗。遠い後ろ姿だけ）。013・014 の法廷と違う作り（暗い板壁と左の高い窓）
 *                  b 同じ法廷を横から。被告席の遠い後ろ姿と判事の席の端
 *
 * 模式図は灰色の地に、建物を淡い灰色の箱で、赤い所だけ色を付ける。右上に「模式図」、下に赤い所の説明（字幕の帯より上。文字は動かさない）。
 * 手順・切り方・寸法・道具は描かない（plan.md の「言い方の決まり」）。カメラは止める。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { FONT } from "../lib/font";
import { SUB_BAND, useSubsOn } from "../lib/subtitles";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010, Stops } from "./Scenes010b";
import { Box015, GRADE_15 } from "./Scenes015a";
import { Tree } from "./Scenes015f";
import { GUARDS_15, INMATES_15, MITCHELL_15, OFFICER_15 } from "./People015";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);
const RED = "#d23a2c", GREY = "#9aa0a4", GREY_D = "#6e7478";

/* ---------- 模式図の共通 ---------- */

/** 灰色の半透明の箱（建物） */
const GBox: React.FC<{ p: V3; s: V3; c?: string; o?: number }> = ({ p, s, c = GREY, o = 0.55 }) => (
  <mesh position={p}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} roughness={0.8} transparent opacity={o} depthWrite={o >= 0.99} />
  </mesh>
);
/** 赤くできる箱（hl：0〜1 で灰色から赤へ） */
const RBox: React.FC<{ p: V3; s: V3; hl: number; base?: string }> = ({ p, s, hl, base = GREY_D }) => {
  const c = new THREE.Color(base).lerp(new THREE.Color(RED), hl);
  return <mesh position={p}><boxGeometry args={s} /><meshStandardMaterial color={c} emissive={RED} emissiveIntensity={0.25 * hl} roughness={0.6} /></mesh>;
};
/** 赤い管・線（a → b のまっすぐな筒） */
const RTube: React.FC<{ a: V3; b: V3; r: number; hl: number; base?: string }> = ({ a, b, r, hl, base = GREY_D }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [a, b]);
  const c = new THREE.Color(base).lerp(new THREE.Color(RED), hl);
  return <mesh position={pos} quaternion={quat}><cylinderGeometry args={[r, r, len, 20]} /><meshStandardMaterial color={c} emissive={RED} emissiveIntensity={0.25 * hl} roughness={0.5} /></mesh>;
};

/** 模式図の舞台と文字（右上の「模式図」、下の説明。字幕があるときは字幕の帯より上へ） */
const Diagram: React.FC<{ cam: CamKey; legend: string; legendOn: number; children: React.ReactNode }> = ({ cam, legend, legendOn, children }) => {
  const { width } = useVideoConfig();
  const sx = width / 1280;
  const subs = useSubsOn();
  const bottom = subs ? SUB_BAND + 14 : 66;
  return (
    <AbsoluteFill>
      <Stage fog={0} exposure={1.05} bloom={0} bg="#22262a" grade="none" hemi={["#dfe5ec", "#2b2b2e", 1.3]}>
        <Cam006 from={cam} to={cam} near={0.1} far={400} />
        <directionalLight position={[-20, 30, 25]} intensity={1.1} color="#ffffff" />
        <directionalLight position={[25, 10, -20]} intensity={0.4} color="#dfe6ee" />
        {children}
      </Stage>
      <div style={{ position: "absolute", right: 56 * sx, top: 44 * sx, fontFamily: FONT, fontSize: 20 * sx, color: "#d9d4c8", letterSpacing: 2, opacity: 0.85 }}>模式図</div>
      <div style={{ position: "absolute", left: 60 * sx, bottom: bottom * sx, display: "flex", alignItems: "center", gap: 14 * sx, opacity: legendOn, fontFamily: FONT, fontSize: 24 * sx, color: "#efe4d0", background: "rgba(13,14,18,0.72)", padding: `${8 * sx}px ${16 * sx}px` }}>
        <div style={{ width: 22 * sx, height: 22 * sx, background: RED }} />
        {legend}
      </div>
    </AbsoluteFill>
  );
};

const useT = () => useCurrentFrame() / 30;

/** 房の列（3層、背中合わせの2列）の断面。cx：列のあいだの通路の真ん中、x の向きが断面の向き */
const CellRows: React.FC<{ hl: number }> = ({ hl }) => {
  const TIER = 2.85, D = 2.4, CW = 0.95;
  return (
    <group>
      {[-1, 1].map((s) => [0, 1, 2].map((t) => (
        <group key={`${s}${t}`}>
          {/* 房（奥行き2.4m、高さ2.4m）と床の厚み。手前の面を少し開けて見せる */}
          <GBox p={[0, t * TIER + 1.2, s * (CW / 2 + D / 2)]} s={[6, 2.4, D]} o={0.42} />
          <GBox p={[0, t * TIER + 2.62, s * (CW / 2 + D / 2)]} s={[6, 0.45, D]} c={GREY_D} o={0.7} />
          {/* 外側の通路と手すり */}
          <GBox p={[0, t * TIER - 0.06, s * (CW / 2 + D + 0.64)]} s={[6, 0.12, 1.28]} c={GREY_D} o={0.7} />
        </group>
      )))}
      {/* 房の裏の点検用の通路（3層を通して縦に）と、その中の配管（赤） */}
      <RBox p={[0, 4.0, 0]} s={[6, 8.6, CW - 0.05]} hl={hl * 0.55} base="#7a8084" />
      {[-0.25, 0.0, 0.22].map((z, k) => <RTube key={k} a={[-2.6 + k * 0.4, -0.2, z]} b={[-2.6 + k * 0.4, 8.4, z]} r={0.06} hl={hl} />)}
      {[1.2, 2.2].map((x) => <RTube key={x} a={[x, -0.2, -0.15]} b={[x, 8.4, -0.15]} r={0.05} hl={hl} />)}
      {/* 地面 */}
      <GBox p={[0, -0.25, 0]} s={[8, 0.3, 12]} c="#55595c" o={0.95} />
    </group>
  );
};

export const InsertEscapeDiagram015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const dur = useInsertDur() / 30;
  if (variant === "a") {
    const hl = interpolate(t, [1.6, 2.8], [0, 1], { ...clamp, easing: ease });
    return (
      <Diagram cam={{ pos: [14, 9.5, 11], target: [0, 3.6, 0], fov: 36 }} legend="赤：房の裏の点検用の通路" legendOn={hl}>
        <CellRows hl={hl} />
      </Diagram>
    );
  }
  if (variant === "b") {
    // 上から：2つの監房棟（左上と右上）、地下道（灰色の帯）、3つの難所を順に赤く（ナレーションの順）
    const h1 = interpolate(t, [dur * 0.36, dur * 0.46], [0, 1], { ...clamp, easing: ease });
    const h2 = interpolate(t, [dur * 0.55, dur * 0.65], [0, 1], { ...clamp, easing: ease });
    const h3 = interpolate(t, [dur * 0.74, dur * 0.84], [0, 1], { ...clamp, easing: ease });
    return (
      <Diagram cam={{ pos: [0.5, 34, 9], target: [0.5, 0, -1], fov: 38 }} legend="赤：地下の3つの壁" legendOn={interpolate(t, [dur * 0.3, dur * 0.36], [0, 1], clamp)}>
        {/* 監房棟2つ（地下道はその下を通る） */}
        <GBox p={[-7, 0.5, -9]} s={[9, 1, 5]} o={0.5} />
        <GBox p={[6, 0.5, -9]} s={[9, 1, 5]} o={0.5} />
        {/* 地下道（灰色の帯） */}
        <GBox p={[-7, -0.3, -6.2]} s={[8, 0.3, 1.0]} c={GREY_D} o={0.95} />
        <GBox p={[-0.5, -0.3, -6.2]} s={[5, 0.3, 1.0]} c={GREY_D} o={0.95} />
        <GBox p={[2.5, -0.3, -1.5]} s={[1.0, 0.3, 10.4]} c={GREY_D} o={0.95} />
        {/* 塀（下の横長の帯）と塀の外 */}
        <GBox p={[0, 0.6, 4.6]} s={[26, 1.2, 1.2]} c="#7e8488" o={0.9} />
        {/* 1 配管の通り穴（2つの監房棟のあいだ）、2 れんがの壁、3 塀の基礎 */}
        <RBox p={[-2.9, 0.1, -6.2]} s={[0.5, 0.9, 1.3]} hl={h1} />
        <RBox p={[2.5, 0.1, -1.0]} s={[1.4, 0.9, 0.45]} hl={h2} />
        <RBox p={[2.5, 0.1, 3.8]} s={[1.6, 0.9, 0.6]} hl={h3} />
      </Diagram>
    );
  }
  if (variant === "c") {
    // 塀の基礎の断面（横から）と、その下を内から外へ抜ける太い管（赤）
    const hl = interpolate(t, [1.6, 2.8], [0, 1], { ...clamp, easing: ease });
    return (
      <Diagram cam={{ pos: [16, 2.5, 0.5], target: [0, -1.0, 0], fov: 36 }} legend="赤：塀の下を通る蒸気管（直径約46センチ）" legendOn={hl}>
        {/* 地面（断面）と塀・基礎 */}
        <GBox p={[0, -2.5, 0]} s={[2, 5, 18]} c="#6a5e50" o={0.55} />
        <GBox p={[0, 4.5, 0]} s={[1.4, 9, 1.0]} c="#8e9498" o={0.95} />
        <GBox p={[0, -1.4, 0]} s={[1.6, 2.8, 2.1]} c="#7a8084" o={0.95} />
        {/* 地下道（内と外） */}
        <GBox p={[0, -1.6, -5.5]} s={[1.6, 2.2, 7]} c="#3e4245" o={0.8} />
        <GBox p={[0, -1.6, 5.5]} s={[1.6, 2.2, 7]} c="#3e4245" o={0.8} />
        <RTube a={[0, -2.35, -8.5]} b={[0, -2.35, 8.5]} r={0.23} hl={hl} />
      </Diagram>
    );
  }
  // d：全体の道筋（房の列 → 点検用の通路を下へ → 地下道 → 塀の下の管 → 塀の外の地下道 → 村の道のマンホール）
  const pts: V3[] = [[-9, 6.0, -10], [-9, -1.5, -10], [-9, -1.5, -6.2], [-0.5, -1.5, -6.2], [2.5, -1.5, -6.2], [2.5, -1.5, 3.0], [2.5, -2.0, 4.6], [2.5, -1.5, 6.2], [2.5, -1.5, 10.5], [2.5, 0.2, 10.5]];
  const k = interpolate(t, [0.8, dur * 0.75], [0, 1], { ...clamp, easing: ease });
  const nSeg = pts.length - 1;
  return (
    <Diagram cam={{ pos: [22, 20, 22], target: [-2, -0.5, 0], fov: 36 }} legend="赤：房から村の道のマンホールまでの道筋" legendOn={interpolate(t, [0.6, 1.2], [0, 1], clamp)}>
      <GBox p={[-9, 4, -10]} s={[7, 9, 5]} o={0.35} />
      <GBox p={[5, 4, -10]} s={[7, 9, 5]} o={0.35} />
      <GBox p={[0, 4.5, 4.6]} s={[30, 9, 1.0]} c="#8e9498" o={0.55} />
      <GBox p={[0, -0.2, 0]} s={[32, 0.2, 30]} c="#55595c" o={0.5} />
      {/* マンホール（村の道の丸） */}
      <mesh position={[2.5, 0.0, 10.5]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.6, 24]} /><meshStandardMaterial color="#3a3e42" /></mesh>
      {pts.slice(0, -1).map((a, i) => {
        const b = pts[i + 1];
        const segK = Math.min(1, Math.max(0, k * nSeg - i));
        if (segK <= 0) return null;
        const e: V3 = [a[0] + (b[0] - a[0]) * segK, a[1] + (b[1] - a[1]) * segK, a[2] + (b[2] - a[2]) * segK];
        return <RTube key={i} a={a} b={e} r={0.28} hl={1} />;
      })}
    </Diagram>
  );
};

export const InsertSteamPipe015: React.FC<SceneProps> = () => {
  const t = useT();
  const hl = interpolate(t, [1.2, 2.4], [0, 1], { ...clamp, easing: ease });
  // 横から見た太い管（白い覆い）。塀の内側と外側に、入り口と出口を示す赤い輪
  return (
    <Diagram cam={{ pos: [9, 1.2, 0.5], target: [0, -1.6, 0], fov: 40 }} legend="赤い輪：管に入った所と出た所（塀の内側と外側）" legendOn={hl}>
      <GBox p={[0, 4.5, 0]} s={[1.4, 9, 1.0]} c="#8e9498" o={0.95} />
      <GBox p={[0, -1.4, 0]} s={[1.6, 2.8, 2.1]} c="#7a8084" o={0.95} />
      <GBox p={[0, -2.6, 0]} s={[2, 0.4, 16]} c="#6a5e50" o={0.6} />
      <RTube a={[0, -2.1, -7]} b={[0, -2.1, 7]} r={0.23} hl={0} base="#cfcabd" />
      {[-2.6, 2.6].map((z) => (
        <mesh key={z} position={[0, -2.1, z]}>
          {/* 輪は管を囲む向き（輪の軸は管と同じ z の向き） */}
          <torusGeometry args={[0.3, 0.04, 12, 36]} />
          <meshStandardMaterial color={RED} emissive={RED} emissiveIntensity={0.3} transparent opacity={hl} />
        </mesh>
      ))}
    </Diagram>
  );
};

/* ---------- 郡の裁判所 ---------- */

const brickTex = () =>
  canvasTex("court015brick", 128, 128, (c) => {
    c.fillStyle = "#8a4a38"; c.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
      c.fillStyle = `rgba(${random(`cb${r}${k}`) > 0.5 ? "255,220,200" : "0,0,0"},${random(`cq${r}${k}`) * 0.1})`;
      c.fillRect(((k * 32 + (r % 2) * 16) % 128) + 2, r * 16 + 2, 28, 12);
    }
    c.fillStyle = "rgba(70,60,52,0.5)";
    for (let r = 0; r < 8; r++) c.fillRect(0, r * 16, 128, 3);
  });

const SKY: Stops = [[0, "#5a5e58"], [0.5, "#d4dde4"], [0.6, "#9ab4d0"], [1, "#5a7aa8"]];

/** 玄関の三角の破風（三角の板を押し出した形） */
const Pediment: React.FC = () => {
  const geo = useMemo(() => {
    const sh = new THREE.Shape(); sh.moveTo(-4.7, 0); sh.lineTo(4.7, 0); sh.lineTo(0, 1.8); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }); g.translate(0, 0, -0.3); return g;
  }, []);
  return <mesh geometry={geo} position={[0, 7.7, 4.6]} castShadow><meshStandardMaterial color="#e8e4da" roughness={0.8} /></mesh>;
};

/** 傍聴の人・通りの人（私服。緑の刑務所のズボンにしない） */
const CIVILIANS = INMATES_15.map((b, k) => ({ ...b, trousers: ["#2a2c32", "#3a3632", "#2e3440", "#4a4640"][k % 4] }));

/** 郡の古い裁判所（れんがの2階建て、白い柱の玄関、石の階段。看板・文字・しるしなし）。正面は +z */
const Courthouse: React.FC = () => {
  const brick = useMemo(() => { const t = brickTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); }, []);
  return (
    <group>
      <mesh position={[0, 5, 0]} material={brick} castShadow receiveShadow><boxGeometry args={[24, 10, 14]} /></mesh>
      <Box015 p={[0, 10.3, 0]} s={[24.8, 0.6, 14.8]} color="#e0dcd0" rough={0.8} />
      {/* 窓（白い枠、2段） */}
      {[-9, -5.5, 5.5, 9].map((x) => [2.8, 7.0].map((y) => (
        <group key={`${x}${y}`} position={[x, y, 7.02]}>
          <mesh><planeGeometry args={[1.4, 2.4]} /><meshStandardMaterial color="#2c3036" roughness={0.3} /></mesh>
          <Box015 p={[0, 0, 0.02]} s={[1.6, 0.12, 0.06]} color="#ece8de" cast={false} />
          <Box015 p={[0, 1.25, 0.04]} s={[1.7, 0.16, 0.1]} color="#ece8de" cast={false} />
        </group>
      )))}
      {/* 玄関：張り出した屋根（三角の破風）と白い柱4本、扉 */}
      <group position={[0, 0, 7]}>
        <Box015 p={[0, 7.4, 2.4]} s={[9, 0.6, 5]} color="#ece8de" rough={0.8} />
        {[-3.3, -1.1, 1.1, 3.3].map((x) => <mesh key={x} position={[x, 3.6, 4.4]} castShadow><cylinderGeometry args={[0.34, 0.38, 7.2, 20]} /><meshStandardMaterial color="#f0ece2" roughness={0.7} /></mesh>)}
        <Pediment />
        <mesh position={[0, 1.6, 0.03]}><planeGeometry args={[1.8, 3.0]} /><meshStandardMaterial color="#4a3426" roughness={0.6} /></mesh>
        {/* 石の階段（5段） */}
        {[0, 1, 2, 3, 4].map((k) => <Box015 key={k} p={[0, 0.09 + k * 0.18 - 0.9, 5.4 + (4 - k) * 0.38 - 0.9]} s={[9 + (4 - k) * 0.4, 0.18, 0.4 + (4 - k) * 0.76]} color="#c8c4b8" rough={0.9} />)}
      </group>
    </group>
  );
};

export const InsertCourtExt15: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cam: CamKey = variant === "b" ? { pos: [2.2, 0.8, 20.5], target: [0.2, 4.0, 10.8], fov: 46 } : { pos: [16, 1.7, 34], target: [0, 5, 4], fov: 40 };
  return (
    <Stage fog={0.004} exposure={1.0} bloom={0.05} bg="#d4dde4" grade={GRADE_15} hemi={["#e4ecf2", "#4a4a40", 0.9]}>
      <Cam006 from={cam} to={cam} near={0.1} far={600} />
      <Sky010 stops={SKY} />
      <directionalLight position={[-30, 50, 40]} intensity={1.2} color="#fff4e2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#5a6e40" roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.88, 20]} receiveShadow><planeGeometry args={[4, 26]} /><meshStandardMaterial color="#b8b4a8" roughness={0.9} /></mesh>
      <group position={[0, -0.9, 0]}><Courthouse /></group>
      {[[-16, 12, 13], [17, 14, 12], [-22, 4, 15], [24, 2, 14], [-10, 24, 10]].map(([x, z, h], k) => <Tree key={k} x={x} z={z} h={h} color={["#3e5a32", "#4a6638", "#34502e"][k % 3]} seed={`ct${k}`} y={-0.9} />)}
      {variant === "a" ? (
        <group>
          <Figure clip="Walk_Loop" rate={0.75} path={(s) => [-1.2, -0.9, 22 - s * 0.7]} rotationY={Math.PI} build={CIVILIANS[0]} glasses={false} />
          <Figure clip="Idle_Loop" position={[4.5, -0.9, 18]} rotationY={Math.PI - 0.3} build={GUARDS_15[0]} glasses={false} />
        </group>
      ) : (
        <Figure clip="Walk_Loop" rate={0.7} path={(s) => [0.6, -0.9 + Math.min(0.9, s * 0.18), 15.5 - s * 0.6]} rotationY={Math.PI} build={CIVILIANS[2]} glasses={false} />
      )}
    </Stage>
  );
};

/** 星条旗（縞と、左上の青の地の白い点。旗竿に掛けて垂らした形） */
const flagTex = () =>
  canvasTex("usflag015", 190, 100, (c) => {
    for (let k = 0; k < 13; k++) { c.fillStyle = k % 2 ? "#f2efe8" : "#b8322c"; c.fillRect(0, (k * 100) / 13, 190, 100 / 13 + 1); }
    c.fillStyle = "#2a3a6a"; c.fillRect(0, 0, 76, 54);
    c.fillStyle = "#f2efe8"; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) c.fillRect(5 + k * 12 + (r % 2) * 6, 4 + r * 5.5, 2.4, 2.4);
  });

const panelTex = () =>
  canvasTex("court015panel", 128, 128, (c) => {
    c.fillStyle = "#4a3222"; c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(20,12,8,0.6)"; c.lineWidth = 4; c.strokeRect(8, 8, 112, 112);
    c.strokeStyle = "rgba(255,220,180,0.08)"; c.lineWidth = 3; c.strokeRect(14, 14, 100, 100);
  });

export const InsertCourtroom15: React.FC<SceneProps> = ({ variant = "a" }) => {
  const panel = useMemo(() => { const t = panelTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 2); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }); }, []);
  const flag = useMemo(() => new THREE.MeshStandardMaterial({ map: flagTex(), roughness: 0.9, side: THREE.DoubleSide }), []);
  const cam: CamKey = variant === "b" ? { pos: [-5.6, 1.5, -1.0], target: [1.5, 1.0, -4.6], fov: 42 } : { pos: [0.8, 1.9, 9.5], target: [0, 1.3, -6], fov: 40 };
  return (
    <Stage fog={0.01} exposure={1.05} bloom={0.06} bg="#4a3a2e" grade={GRADE_15} hemi={["#e8dcc8", "#3a2a20", 0.75]}>
      <Cam006 from={cam} to={cam} near={0.05} far={80} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[14, 22]} /><meshStandardMaterial color="#5a4a3a" roughness={0.7} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 5, 0]}><planeGeometry args={[14, 22]} /><meshStandardMaterial color="#d8d0c0" roughness={0.95} /></mesh>
      {/* 板壁（奥・右）と、左の高い窓の壁（クリームの壁に縦長の窓） */}
      <mesh position={[0, 2.5, -8]} material={panel} receiveShadow><planeGeometry args={[14, 5]} /></mesh>
      <mesh position={[7, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]} material={panel} receiveShadow><planeGeometry args={[22, 5]} /></mesh>
      <mesh position={[-7, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[22, 5]} /><meshStandardMaterial color="#d8cfba" roughness={0.9} /></mesh>
      {[-5, 0, 5].map((z) => (
        <mesh key={z} position={[-6.98, 3.0, z]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.4, 2.8]} /><meshStandardMaterial color="#e6ecee" emissive="#e6ecee" emissiveIntensity={0.7} /></mesh>
      ))}
      <directionalLight position={[-14, 7, 2]} intensity={0.9} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={8} shadow-camera-bottom={-8} />
      {[-4, 0, 4].map((z) => <pointLight key={z} position={[0, 4.6, z]} intensity={6} distance={10} decay={1.4} color="#f4eadc" />)}
      {/* 判事の席（高い木の台）と、その右の星条旗 */}
      <Box015 p={[0, 0.65, -6.6]} s={[4.2, 1.3, 1.2]} color="#5a3a26" rough={0.6} />
      <Box015 p={[0, 1.32, -6.6]} s={[4.4, 0.06, 1.3]} color="#6a4630" rough={0.6} />
      <Box015 p={[0, 1.7, -7.5]} s={[1.0, 1.4, 0.2]} color="#3a2a20" rough={0.6} />
      <group position={[2.9, 0, -7.4]}>
        <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.025, 0.025, 2.8, 10]} /><meshStandardMaterial color="#c8a858" metalness={0.6} roughness={0.4} /></mesh>
        <mesh position={[0.32, 2.15, 0.02]} rotation={[0, 0, -0.04]} material={flag}><planeGeometry args={[0.6, 1.1]} /></mesh>
      </group>
      {/* 証人の席、原告と被告の机、仕切りの柵（太め）、傍聴席の長椅子 */}
      <Box015 p={[-3.2, 0.5, -6.0]} s={[1.4, 1.0, 1.0]} color="#5a3a26" rough={0.6} />
      {[-2.2, 2.2].map((x) => <Box015 key={x} p={[x, 0.76, -3.2]} s={[2.6, 0.06, 1.0]} color="#6a4630" rough={0.6} />)}
      {[-2.2, 2.2].map((x) => <Box015 key={`d${x}`} p={[x, 0.38, -3.2]} s={[2.5, 0.72, 0.06]} color="#5a3a26" rough={0.6} />)}
      <Box015 p={[0, 0.9, -1.2]} s={[12, 0.08, 0.1]} color="#5a3a26" rough={0.6} />
      {Array.from({ length: 9 }, (_, k) => -5.6 + k * 1.4).map((x) => <Box015 key={x} p={[x, 0.45, -1.2]} s={[0.09, 0.9, 0.09]} color="#5a3a26" rough={0.6} />)}
      {[0.6, 2.2, 3.8, 5.4].map((z) => [-1, 1].map((s) => (
        <group key={`${z}${s}`} position={[s * 3.2, 0, z]}>
          <Box015 p={[0, 0.45, 0]} s={[4.6, 0.06, 0.5]} color="#6a4630" rough={0.6} />
          <Box015 p={[0, 0.8, 0.24]} s={[4.6, 0.7, 0.06]} color="#5a3a26" rough={0.6} />
        </group>
      )))}
      {/* 人（遠い後ろ姿だけ）：判事の席の人（背もたれで隠れる形）、被告と弁護人、傍聴席の数人 */}
      {[1.4, 2.4].map((x) => <Box015 key={`ch${x}`} p={[x, 0.24, -2.42]} s={[0.46, 0.48, 0.44]} color="#3a2a20" rough={0.7} />)}
      {/* 被告：a はミッチェル、b はパーマー（私服の上着、灰色の髪。制服にしない） */}
      <Figure clip="Sitting_Idle_Loop" position={[2.4, 0, -2.75]} rotationY={Math.PI} build={variant === "a" ? MITCHELL_15 : { ...OFFICER_15, jacket: "#3a3e46", trousers: "#2c2e34", suit: { shirt: "#e8e6e0", tie: "#3a3a4a", lapel: "#40444c" } }} glasses={false} />
      <Figure clip="Sitting_Idle_Loop" position={[1.4, 0, -2.75]} rotationY={Math.PI} timeOffset={0.7} build={{ ...GUARDS_15[0], jacket: "#2e3440", trousers: "#2a2c32", hair: "#3a3028", suit: { shirt: "#e8e6e0", tie: "#5a2a2a", lapel: "#363c48" } }} glasses={false} />
      {[[-2.4, 2.2 + 0.33], [-4.0, 3.8 + 0.33], [3.6, 3.8 + 0.33]].map(([x, z], k) => (
        <Figure key={k} clip="Sitting_Idle_Loop" position={[x, 0, z - 0.6]} rotationY={Math.PI} timeOffset={k * 0.5} build={CIVILIANS[(k + 1) % CIVILIANS.length]} glasses={false} />
      ))}
    </Stage>
  );
};
