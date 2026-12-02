/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（3）：優良棟の3層の房の列（honor_block）。カメラはすべて止める（細い格子が並ぶので：Scenes015a の注）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   honor_block a 昼。3層目の手すりの前に並んで立つ2人（マット：太め・灰色のトレーナー、スウェット：痩せ型・紺のシャツ）を1層目から見上げる（F-022 の代わり。顔なし）
 *               b 昼。3層の房の列と手すり、蛍光灯、房の前のホットプレートや扇風機。遠くの受刑者の小さな姿（引いた画）
 *               c 昼。3層目の隣り合う2つの房の格子の扉を、通路の端から遠く（人物なし。房の中は暗い）
 *               d 昼。3層目の通路を、毛布と私物の箱を抱えて歩く痩せた受刑者の後ろ姿（スウェット）
 *               e 夕方。1層目の広い所を、窓の方へ歩いていく受刑者たちの遠い後ろ姿と、3層目のだれもいない手すり（3層目から見下ろす）
 *               f 夜。3層目の通路の奥へ、手すりに沿って遠ざかる懐中電灯の光（人は描かない）。房の中は暗い
 *               g 夜。3層目の通路の端から、房の上の壁の何も付いていない金具と、格子・手すりの並び（カメラは描かない。2026-12-02 checks で天井の隅だけの角度から替えた）
 *               h 明け方前。3層目の隣り合う2つの房の格子から、壁ごしに差し出された小さな手鏡（人の顔・手は描かない。袖の先だけ）
 *               i 夜。3層目の隣り合う2つの暗い房と、遠ざかる看守の懐中電灯の光（f と反対の端から、低い位置で）
 *               j 夜明け。3層目の2つの房の前に集まる看守たちの遠い後ろ姿（1層目から見上げる）
 *               m 昼。3層目の端の通路の扉の前に立つ看守とスウェットの後ろ姿（通路の反対の端から遠く。道具は小さく描かない）
 *
 * 座標：房の正面（格子）は z = 0、房の中は z < 0（奥行き 2.4m）、通路は z 0〜1.28（手すり z = 1.24）、1層目の広い所は z > 0 で奥の窓の壁は z = FAR。
 * 層 t（0〜2）の床は y = t × TIER。房は x の向きに N 部屋。マットとスウェットの房は3層目（t = 2）の i = 6（マット）と i = 5（スウェット）。
 * 房の作りと色は Scenes015a と同じ（壁は下が淡い緑・上がクリーム、緑の格子）。006（アルカトラズ）の白い格子・赤い手すりとは見分けがつく。
 */
import React, { useMemo, useRef } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { BAR_GREEN, Box015, CELL_D, CELL_H, CELL_PITCH, CELL_W, CREAM_WALL, GRADE_15, GREEN_WALL, paintTex015, ss015 } from "./Scenes015a";
import { GUARDS_15, INMATES_15, MATT_15, OFFICER_15, SWEAT_15 } from "./People015";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const N = 12, P = CELL_PITCH, TIER = 2.85, GAL = 1.28, RAIL_Z = 1.24, FAR = 9.5;
const XS = (i: number) => (i - (N - 1) / 2) * P;
const X_END = (N * P) / 2 + 0.9; // 端の壁
const CEIL = 3 * TIER + 1.7;
const WAINSCOT = 1.15;
const SWEAT_I = 5, MATT_I = 6;
const Y3 = 2 * TIER; // 3層目の床

type Look = "day" | "dusk" | "night" | "dawn";
const LOOKS: Record<Look, { bg: string; hemi: [string, string, number]; exposure: number; win: string; wi: number; lamp: number; cell: number; sun?: { pos: V3; color: string; i: number } }> = {
  day: { bg: "#7d817f", hemi: ["#d8dcd6", "#4a463e", 0.9], exposure: 1.0, win: "#e2e9ee", wi: 0.8, lamp: 1, cell: 1, sun: { pos: [-6, 14, 30], color: "#eef0ea", i: 0.7 } },
  dusk: { bg: "#4f4a44", hemi: ["#c8b49a", "#2e2822", 0.75], exposure: 1.05, win: "#e8b47c", wi: 0.7, lamp: 0.9, cell: 0.9, sun: { pos: [-14, 6, 30], color: "#f0a868", i: 0.9 } },
  // F-052：夜でも静止画1コマで房の列と分かる明るさ（通路の常夜灯と高い天井の蛍光灯）
  night: { bg: "#0b0e13", hemi: ["#4a5a78", "#121014", 0.45], exposure: 1.25, win: "#1b2433", wi: 0.15, lamp: 0.3, cell: 0.25 },
  dawn: { bg: "#4a5056", hemi: ["#9aa8ba", "#24221f", 0.7], exposure: 1.15, win: "#8ea0b4", wi: 0.4, lamp: 0.8, cell: 0.45, sun: { pos: [6, 10, 30], color: "#a9b8cc", i: 0.35 } },
};

/* ---------- 房の列 ---------- */

/** 全部の房の格子の縦の棒（1つの InstancedMesh）。open：扉を引いた房の [層, 番号] */
const AllBars: React.FC = () => {
  const mesh = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ color: BAR_GREEN, roughness: 0.55, metalness: 0.35 });
    const per = 15;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, CELL_H - 0.06, 0.026), mat, per * N * 3);
    const o = new THREE.Object3D();
    let k = 0;
    for (let t = 0; t < 3; t++)
      for (let i = 0; i < N; i++)
        for (let b = 0; b < per; b++) {
          o.position.set(XS(i) - CELL_W / 2 + 0.1 + (b * (CELL_W - 0.2)) / (per - 1), t * TIER + (CELL_H - 0.06) / 2, 0);
          o.updateMatrix(); m.setMatrixAt(k++, o.matrix);
        }
    m.instanceMatrix.needsUpdate = true; m.castShadow = true; m.receiveShadow = true;
    return m;
  }, []);
  return <primitive object={mesh} />;
};

/** 1つの層の房の列（中の壁・床・天井・仕切り・ベッドの形、横の帯、扉の枠、房の上の壁）。lit：房の中の明るさ（0〜1） */
const TierRow: React.FC<{ t: number; lit: number }> = ({ t, lit }) => {
  const y0 = t * TIER;
  const col = (c: string, k: number) => new THREE.Color(c).multiplyScalar(k).getStyle();
  const g = 0.45 + 0.55 * lit;
  const green = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hg", GREEN_WALL), color: col("#ffffff", g), roughness: 0.9 }), [g]);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hc", CREAM_WALL), color: col("#ffffff", g), roughness: 0.9 }), [g]);
  const divider = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hg", GREEN_WALL), color: col("#ffffff", g * 0.92), roughness: 0.9, side: THREE.DoubleSide }), [g]);
  const XL = XS(0) - P / 2, XR = XS(N - 1) + P / 2, LEN = XR - XL;
  return (
    <group position={[0, y0, 0]}>
      {/* 奥の壁（下が緑、上がクリーム）。列全体で1枚ずつ */}
      <mesh position={[0, WAINSCOT / 2, -CELL_D]} material={green} receiveShadow><planeGeometry args={[LEN, WAINSCOT]} /></mesh>
      <mesh position={[0, WAINSCOT + (CELL_H - WAINSCOT) / 2, -CELL_D]} material={cream} receiveShadow><planeGeometry args={[LEN, CELL_H - WAINSCOT]} /></mesh>
      <mesh position={[0, 0.002, -CELL_D / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[LEN, CELL_D]} /><meshStandardMaterial color={col("#6c6a63", g)} roughness={0.9} /></mesh>
      <mesh position={[0, CELL_H, -CELL_D / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[LEN, CELL_D]} /><meshStandardMaterial color={col("#b9b3a2", g)} roughness={0.95} /></mesh>
      {Array.from({ length: N }, (_, i) => (
        <group key={i} position={[XS(i), 0, 0]}>
          {/* 仕切りの壁（房と房の間。両面） */}
          <mesh position={[-P / 2, CELL_H / 2, -CELL_D / 2]} rotation={[0, Math.PI / 2, 0]} material={divider}><planeGeometry args={[CELL_D, CELL_H]} /></mesh>
          {/* 格子の横の柱 */}
          <Box015 p={[-P / 2, CELL_H / 2, -0.02]} s={[0.15, CELL_H, 0.08]} color="#8d9f88" />
          {/* ベッド（左の壁ぎわ）と毛布、右の棚（形だけ） */}
          <Box015 p={[-CELL_W / 2 + 0.38, 0.45, -1.43]} s={[0.74, 0.12, 1.9]} color={col("#5a6472", g)} rough={0.95} />
          <Box015 p={[CELL_W / 2 - 0.14, 1.6, -1.2]} s={[0.26, 0.03, 1.2]} color={col("#6a7468", g)} rough={0.6} metal={0.25} />
          <Box015 p={[CELL_W / 2 - 0.27, 0.76, -1.05]} s={[0.52, 0.035, 0.95]} color={col("#6a7468", g)} rough={0.6} metal={0.25} />
          {/* 扉の枠 */}
          <Box015 p={[0.32, CELL_H / 2, 0.005]} s={[0.05, CELL_H, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.35} />
        </group>
      ))}
      <Box015 p={[XR, CELL_H / 2, -0.02]} s={[0.15, CELL_H, 0.08]} color="#8d9f88" />
      <mesh position={[XR, CELL_H / 2, -CELL_D / 2]} rotation={[0, Math.PI / 2, 0]} material={divider}><planeGeometry args={[CELL_D, CELL_H]} /></mesh>
      {/* 格子の横の帯（列全体で1本ずつ） */}
      {[0.06, 1.05, 2.05, CELL_H - 0.04].map((y) => <Box015 key={y} p={[0, y, 0]} s={[LEN, y > 2.2 ? 0.08 : 0.05, 0.045]} color={BAR_GREEN} rough={0.55} metal={0.35} />)}
      {/* 房の上の壁（次の層の床の厚み） */}
      <Box015 p={[0, CELL_H + (TIER - CELL_H) / 2, -0.06]} s={[LEN + 1.8, TIER - CELL_H, 0.12]} color="#8d9f88" />
    </group>
  );
};

/** 2層目・3層目の通路（床の板、手すり、柱）と、通路の下の蛍光灯 */
const Galleries: React.FC<{ lamp: number }> = ({ lamp }) => {
  const XL = -X_END + 0.05, XR = X_END - 0.05, LEN = XR - XL;
  return (
    <group>
      {[1, 2].map((t) => {
        const y = t * TIER;
        return (
          <group key={t}>
            <Box015 p={[0, y - 0.08, GAL / 2]} s={[LEN, 0.16, GAL]} color="#5e5d58" />
            <Box015 p={[0, y - 0.2, GAL - 0.04]} s={[LEN, 0.1, 0.08]} color="#4a4943" />
            <Box015 p={[0, y + 1.05, RAIL_Z]} s={[LEN, 0.05, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.3} />
            <Box015 p={[0, y + 0.55, RAIL_Z]} s={[LEN, 0.035, 0.035]} color={BAR_GREEN} rough={0.55} metal={0.3} />
            {Array.from({ length: 19 }, (_, k) => -X_END + 0.6 + k * ((2 * X_END - 1.2) / 18)).map((x) => (
              <Box015 key={x} p={[x, y + 0.53, RAIL_Z]} s={[0.05, 1.06, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.3} />
            ))}
          </group>
        );
      })}
      {/* 通路の下の蛍光灯（1層目・2層目の上）と、3層目の房の上の壁につけた蛍光灯：房2つごと */}
      {[1, 2, 3].map((t) =>
        Array.from({ length: N / 2 }, (_, k) => XS(2 * k) + P / 2).map((x) => (
          <mesh key={`${t}-${x}`} position={t === 3 ? [x, 3 * TIER + 0.25, 0.02] : [x, t * TIER - 0.19, 0.7]}>
            <boxGeometry args={[1.2, 0.04, 0.12]} />
            <meshStandardMaterial color="#e6eee8" emissive="#e6eee8" emissiveIntensity={0.85 * lamp} />
          </mesh>
        )),
      )}
    </group>
  );
};

/** 建物：1層目の床、奥の窓の壁、端の壁（+x の3層目の端には通路の扉）、高い天井と吊り下げの蛍光灯、天井の隅の金具 */
const Hall: React.FC<{ look: Look }> = ({ look }) => {
  const L = LOOKS[look];
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hf", "#77756d"), roughness: 0.85 }), []);
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hw", CREAM_WALL), roughness: 0.92 }), []);
  const greenMat = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("hg2", GREEN_WALL), roughness: 0.92 }), []);
  const W2 = 2 * X_END, DEPTH = FAR + CELL_D + 0.2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, FAR / 2]} material={floor} receiveShadow><planeGeometry args={[W2, FAR]} /></mesh>
      {/* 3層目の房の上の壁（天井まで） */}
      <mesh position={[0, (3 * TIER + CEIL) / 2, -0.12]} material={wallMat}><planeGeometry args={[W2, CEIL - 3 * TIER]} /></mesh>
      {/* 奥の窓の壁（下が緑、上がクリーム）と縦長の窓 */}
      <mesh position={[0, 1.0, FAR]} rotation={[0, Math.PI, 0]} material={greenMat}><planeGeometry args={[W2, 2.0]} /></mesh>
      <mesh position={[0, 2.0 + (CEIL - 2.0) / 2, FAR]} rotation={[0, Math.PI, 0]} material={wallMat}><planeGeometry args={[W2, CEIL - 2.0]} /></mesh>
      {[-9, -4.5, 0, 4.5, 9].map((x) => (
        <group key={x}>
          <mesh position={[x, 5.6, FAR - 0.03]} rotation={[0, Math.PI, 0]}>
            <planeGeometry args={[1.5, 6.2]} />
            <meshStandardMaterial color={L.win} emissive={L.win} emissiveIntensity={L.wi} roughness={1} />
          </mesh>
          {/* 窓の格子（太めの横の桟。カメラは止める） */}
          {[3.4, 4.9, 6.4, 7.9].map((y) => <Box015 key={y} p={[x, y, FAR - 0.06]} s={[1.5, 0.06, 0.04]} color="#4a4f4b" cast={false} />)}
          <Box015 p={[x, 5.6, FAR - 0.06]} s={[0.06, 6.2, 0.04]} color="#4a4f4b" cast={false} />
        </group>
      ))}
      {/* 端の壁 */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * X_END, CEIL / 2, (FAR - CELL_D) / 2]} rotation={[0, -s * Math.PI / 2, 0]} material={wallMat} receiveShadow>
          <planeGeometry args={[DEPTH, CEIL]} />
        </mesh>
      ))}
      {/* 3層目の端（+x）の通路の扉（閉じた鉄の扉。壁から4cm 前） */}
      <group position={[X_END - 0.04, Y3, 0.62]} rotation={[0, -Math.PI / 2, 0]}>
        <Box015 p={[0, 1.04, 0]} s={[0.9, 2.08, 0.05]} color="#3f4a42" rough={0.6} metal={0.35} />
        <Box015 p={[0, 1.02, 0.03]} s={[0.78, 1.96, 0.03]} color="#56635a" rough={0.6} metal={0.35} />
        <Box015 p={[0.27, 1.02, 0.05]} s={[0.1, 0.18, 0.03]} color="#6b716c" rough={0.5} metal={0.45} />
      </group>
      {/* 高い天井と、吊り下げの蛍光灯（広い所の上） */}
      <mesh position={[0, CEIL, FAR / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[W2, FAR + 0.5]} /><meshStandardMaterial color="#6f6b62" roughness={1} /></mesh>
      {[-7.5, -2.5, 2.5, 7.5].map((x) => (
        <group key={x}>
          <Box015 p={[x, CEIL - 0.6, 4.5]} s={[1.5, 0.08, 0.22]} color="#5a5c58" cast={false} />
          <mesh position={[x, CEIL - 0.65, 4.5]}><boxGeometry args={[1.4, 0.03, 0.16]} /><meshStandardMaterial color="#eef2ee" emissive="#eef2ee" emissiveIntensity={0.9 * L.lamp} /></mesh>
          {[-0.6, 0.6].map((d) => <Box015 key={d} p={[x + d, CEIL - 0.3, 4.5]} s={[0.04, 0.6, 0.04]} color="#3a3c3a" cast={false} />)}
        </group>
      ))}
      {/* 天井の隅（+x、奥の窓の壁の側）：何も付いていない壁の金具（g）。棒は太めに（006 の夜の通路で細い棒がちらついた） */}
      <group position={[X_END - 0.06, CEIL - 1.1, FAR - 1.4]}>
        <Box015 p={[0, 0, 0]} s={[0.04, 0.26, 0.2]} color="#55595a" rough={0.5} metal={0.5} />
        <Box015 p={[-0.11, -0.04, 0]} s={[0.2, 0.05, 0.05]} color="#55595a" rough={0.5} metal={0.5} />
        <Box015 p={[-0.2, -0.04, 0]} s={[0.05, 0.12, 0.12]} color="#4c5051" rough={0.5} metal={0.5} />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => (
          <mesh key={k} position={[-0.022, a * 0.09, b * 0.07]} rotation={[0, -Math.PI / 2, 0]}><circleGeometry args={[0.012, 10]} /><meshStandardMaterial color="#3a3d3e" roughness={0.6} metalness={0.4} /></mesh>
        ))}
      </group>
      {/* 3層目の房の上の壁にも、何も付いていない金具（g。2026-12-02：通路と格子と一緒に見せるため。腕は壁から手前へ） */}
      <group position={[X_END - 5.5, CEIL - 1.0, -0.1]} rotation={[0, Math.PI / 2, 0]}>
        <Box015 p={[0, 0, 0]} s={[0.04, 0.26, 0.2]} color="#55595a" rough={0.5} metal={0.5} />
        <Box015 p={[-0.11, -0.04, 0]} s={[0.2, 0.05, 0.05]} color="#55595a" rough={0.5} metal={0.5} />
        <Box015 p={[-0.2, -0.04, 0]} s={[0.05, 0.12, 0.12]} color="#4c5051" rough={0.5} metal={0.5} />
      </group>
      {/* 金具の近くの、壁につけた蛍光灯（点いている） */}
      <group position={[X_END - 0.08, CEIL - 1.7, FAR - 2.9]}>
        <Box015 p={[0, 0, 0]} s={[0.12, 0.14, 1.3]} color="#5a5c58" cast={false} />
        <mesh position={[-0.065, -0.02, 0]}><boxGeometry args={[0.02, 0.07, 1.2]} /><meshStandardMaterial color="#eef2ee" emissive="#eef2ee" emissiveIntensity={1.1 * Math.max(0.6, L.lamp)} /></mesh>
      </group>
    </group>
  );
};

/** 動く懐中電灯の光（人物は描かない）。持つ人の位置 x(t) が x0 → x1 へ動き、光の輪は前方の通路の床と手すりを照らす。光はゆっくり（1秒に約0.5m） */
const MovingBeam: React.FC<{ y: number; x0: number; x1: number; ahead: number; t0?: number; t1?: number; intensity?: number }> = ({ y, x0, x1, ahead, t0 = 0.05, t1 = 0.95, intensity = 30 }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const u = frame / Math.max(1, dur - 1);
  const k = ss015(t0, t1, u);
  const x = x0 + (x1 - x0) * k;
  const fade = interpolate(u, [t0 - 0.05, t0 + 0.05, t1 - 0.05, t1 + 0.04], [0, 1, 1, 0], clamp);
  target.position.set(x + ahead, y + 0.05, 0.55);
  target.updateMatrixWorld();
  return (
    <group>
      <primitive object={target} />
      <spotLight ref={light} target={target} position={[x, y + 1.15, 0.75]} angle={0.32} penumbra={0.75} intensity={intensity * fade} distance={10} decay={1.5} color="#fff2d8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
    </group>
  );
};

const mirrorTex = () =>
  canvasTex("mirror015", 32, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "#e8eef0"); g.addColorStop(0.45, "#b7c0c4"); g.addColorStop(1, "#5d666b");
    c.fillStyle = g; c.fillRect(0, 0, 32, 64);
  });

/** 小さな手鏡（枠と柄）と、格子の間から出た袖の先（手・顔は描かない） */
const HandMirror: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {/* 袖の先（暗い茶色の筒。格子の内側から） */}
    <mesh position={[0, -0.03, -0.12]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.034, 0.038, 0.2, 14]} /><meshStandardMaterial color="#2f3e57" roughness={0.95} /></mesh>
    {/* 柄 */}
    <mesh position={[0, -0.02, 0.03]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.01, 0.01, 0.12, 10]} /><meshStandardMaterial color="#2a2a2c" roughness={0.6} /></mesh>
    {/* 鏡（枠と面。映り込みは描かない：明るい灰色の面） */}
    <group position={[0, 0.02, 0.12]} rotation={[0, -0.7, 0]}>
      <Box015 p={[0, 0, 0]} s={[0.1, 0.13, 0.012]} color="#2a2a2c" rough={0.6} />
      {/* 鏡の面：上が明るく下が暗い（通路の灯りが映った見え方。細部の映り込みは描かない） */}
      <mesh position={[0, 0, 0.007]}><planeGeometry args={[0.084, 0.114]} /><meshStandardMaterial map={mirrorTex()} roughness={0.3} metalness={0.3} emissive="#c8d0d4" emissiveIntensity={0.25} /></mesh>
    </group>
  </group>
);

/** 房の前の2015年の物（ホットプレート、扇風機、たたんだ服の箱）。通路の床の上、房の格子の前 */
const GalleryStuff: React.FC = () => (
  <group>
    {[[1, 2, "hp"], [1, 8, "fan"], [2, 3, "fan"], [2, 9, "hp"], [0, 4, "box"], [0, 10, "fan"]].map(([t, i, kind]) => {
      const x = XS(i as number) - 0.45, y = (t as number) * TIER, z = 0.3;
      return kind === "hp" ? (
        <group key={`${t}${i}`} position={[x, y, z]}>
          <Box015 p={[0, 0.03, 0]} s={[0.26, 0.06, 0.26]} color="#e2ded4" rough={0.7} />
          <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.1, 0.09, 0.11, 20]} /><meshStandardMaterial color="#7d7f80" roughness={0.5} metalness={0.4} /></mesh>
        </group>
      ) : kind === "fan" ? (
        <group key={`${t}${i}`} position={[x, y, z]}>
          <Box015 p={[0, 0.01, 0]} s={[0.18, 0.02, 0.14]} color="#d9d6cf" rough={0.7} />
          <Box015 p={[0, 0.2, 0]} s={[0.04, 0.36, 0.04]} color="#d9d6cf" rough={0.7} />
          <mesh position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.15, 0.15, 0.07, 24]} /><meshStandardMaterial color="#d9d6cf" roughness={0.7} /></mesh>
          <mesh position={[0, 0.44, 0.036]}><circleGeometry args={[0.12, 24]} /><meshStandardMaterial color="#8c8a85" roughness={0.8} /></mesh>
        </group>
      ) : (
        <Box015 key={`${t}${i}`} p={[x, y + 0.12, z]} s={[0.36, 0.24, 0.3]} color="#7a6a54" rough={0.9} />
      );
    })}
  </group>
);

const Block: React.FC<{ look: Look; cam: CamKey; children?: React.ReactNode; dark3?: boolean; stuff?: boolean }> = ({ look, cam, children, dark3 = false, stuff = false }) => {
  const L = LOOKS[look];
  return (
    <Stage fog={0.012} exposure={L.exposure} bloom={0.1} bg={L.bg} grade={GRADE_15} hemi={L.hemi}>
      <Cam006 from={cam} to={cam} near={0.05} far={120} />
      <Hall look={look} />
      {[0, 1, 2].map((t) => <TierRow key={t} t={t} lit={t === 2 && dark3 ? L.cell * 0.6 : L.cell} />)}
      <AllBars />
      <Galleries lamp={L.lamp} />
      {stuff ? <GalleryStuff /> : null}
      {/* 通路の灯り（層ごとに3つ）と、広い所の灯り */}
      {[0, 1, 2].map((t) => [-7, 0, 7].map((x) => (
        <pointLight key={`${t}${x}`} position={[x, t * TIER + 2.3, 0.9]} intensity={5 * L.lamp} distance={9} decay={1.5} color="#dfe8e2" />
      )))}
      <pointLight position={[0, CEIL - 1.2, 4.5]} intensity={14 * L.lamp} distance={22} decay={1.3} color="#e6ece8" />
      {L.sun ? (
        <directionalLight position={L.sun.pos} intensity={L.sun.i} color={L.sun.color} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006}
          shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={14} shadow-camera-bottom={-14} shadow-camera-far={80} />
      ) : null}
      {children}
    </Stage>
  );
};

const Build0 = (k: number): Build => GUARDS_15[k % GUARDS_15.length];

/** 抱えて運ぶ腕（手首は前へ約0.34m、高さ約1.04m。013 の台車を押す腕と同じ角度。arm_pose.mjs Walk_Loop 0.3） */
const CARRY_ARMS: Record<string, [number, number, number]> = {
  "DEF-upper_armR": [0.458, -0.534, 2.078], "DEF-forearmR": [0.296, -0.001, 0.004],
  "DEF-upper_armL": [0.553, 0.379, -2.281], "DEF-forearmL": [0.246, -0.002, 0.035],
};

export const InsertHonorBlock015: React.FC<SceneProps> = ({ variant = "b" }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const xs = XS(SWEAT_I), xm = XS(MATT_I);
  const C: Record<string, CamKey> = {
    a: { pos: [1.4, 1.5, 6.4], target: [xm - 0.05, Y3 + 1.25, 0.9], fov: 24 },
    b: { pos: [-7.5, 2.3, 8.6], target: [2.5, 3.4, 0.0], fov: 52 },
    c: { pos: [X_END - 1.0, Y3 + 1.55, 0.95], target: [(xs + xm) / 2, Y3 + 1.0, -0.2], fov: 38 },
    d: { pos: [xm + 4.2, Y3 + 1.6, 0.8], target: [xs - 1.5, Y3 + 1.0, 0.3], fov: 46 },
    e: { pos: [xs - 0.6, Y3 + 1.6, 0.55], target: [xs - 4.0, -1.6, 7.0], fov: 52 },
    f: { pos: [X_END - 0.8, Y3 + 1.6, 0.8], target: [-4, Y3 - 1.0, 0.4], fov: 44 },
    // g：2026-12-02（checks）天井の隅だけ（fov 26）だと、暗い壁と灯りだけで優良棟と分からなかった（F-052）。金具を3層目の房の上の壁にも置き、
    // 3層目の通路の端から、房の上の壁（金具と蛍光灯）と、格子・手すりの並びを一緒に見る
    g: { pos: [X_END - 1.0, Y3 + 1.7, 1.15], target: [X_END - 7, Y3 + 2.4, -0.3], fov: 46 },
    h: { pos: [(xs + xm) / 2 + 0.25, Y3 + 1.45, 1.12], target: [(xs + xm) / 2 - 0.05, Y3 + 1.3, 0.0], fov: 40 },
    i: { pos: [xs - 3.6, Y3 + 1.1, 0.95], target: [xm + 3, Y3 + 0.5, 0.1], fov: 46 },
    j: { pos: [xs + 2.2, 1.6, 7.4], target: [(xs + xm) / 2, Y3 + 1.0, 0.6], fov: 40 },
    m: { pos: [-X_END + 1.2, Y3 + 1.6, 0.75], target: [X_END, Y3 + 1.0, 0.6], fov: 32 },
  };
  const cam = C[variant] ?? C.b;
  const look: Look = variant === "e" ? "dusk" : variant === "f" || variant === "g" || variant === "i" ? "night" : variant === "h" || variant === "j" ? "dawn" : "day";
  const walkD = (s: number): V3 => [xm + 1.6 - s * 0.86, Y3, 0.62];
  return (
    <Block look={look} cam={cam} dark3={look === "night" || variant === "c" || variant === "h"} stuff={variant === "b"}>
      {variant === "a" ? (
        <group>
          <Figure clip="Idle_Loop" position={[xm - 0.55, Y3, 0.86]} rotationY={0.12} build={MATT_15} glasses={false} />
          <Figure clip="Idle_Loop" position={[xm + 0.45, Y3, 0.88]} rotationY={-0.1} timeOffset={1.3} build={SWEAT_15} glasses={false} />
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          {([[-4.2, 0, 3.0, 0.4, 0], [-1.0, 0, 5.2, Math.PI - 0.3, 1], [3.5, 0, 2.4, -1.2, 2], [6.2, TIER, 0.7, Math.PI, 3]] as [number, number, number, number, number][]).map(([x, y, z, r, k]) => (
            <Figure key={k} clip="Idle_Loop" position={[x, y, z]} rotationY={r} timeOffset={k * 0.7} build={INMATES_15[k % INMATES_15.length]} glasses={false} />
          ))}
          <Figure clip="Walk_Loop" rate={0.8} path={(s) => [-6.5 + s * 0.92, 0, 6.2]} rotationY={Math.PI / 2} build={INMATES_15[1]} glasses={false} />
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          <Figure clip="Walk_Loop" rate={0.75} path={walkD} rotationY={-Math.PI / 2} build={SWEAT_15} glasses={false} fixed={CARRY_ARMS} />
          {/* 抱えた私物の箱と、上にたたんだ毛布（体の前。後ろ姿なので端が見えるだけ） */}
          {(() => { const [x, y, z] = walkD(t); return (
            <group position={[x - 0.32, y + 1.02, z]}>
              <Box015 p={[0, 0, 0]} s={[0.3, 0.22, 0.56]} color="#8a7458" rough={0.9} />
              <Box015 p={[0, 0.15, 0]} s={[0.34, 0.08, 0.62]} color="#5a6472" rough={0.97} />
            </group>
          ); })()}
        </group>
      ) : null}
      {variant === "e" ? (
        <group>
          {[0, 1, 2, 3, 4].map((k) => (
            <Figure key={k} clip="Walk_Loop" rate={0.75} path={(s) => [xs - 6.5 + k * 1.3 + (random(`ex${k}`) - 0.5) * 0.6, 0, 2.2 + k * 0.5 + s * 0.86]} rotationY={0} timeOffset={k * 0.37} build={INMATES_15[k % INMATES_15.length]} glasses={false} />
          ))}
        </group>
      ) : null}
      {variant === "f" ? <MovingBeam y={Y3} x0={X_END - 2.2} x1={X_END - 4.4} ahead={-2.6} intensity={34} /> : null}
      {variant === "h" ? <HandMirror p={[xs + CELL_W / 2 - 0.05, Y3 + 1.28, 0.1]} ry={0.35} /> : null}
      {variant === "i" ? <MovingBeam y={Y3} x0={xm + 0.6} x1={xm + 2.4} ahead={1.6} intensity={30} /> : null}
      {variant === "j" ? (
        <group>
          {([[xs + 0.2, 0.75, Build0(0)], [xs + 0.95, 0.95, Build0(1)], [xm - 0.1, 0.7, OFFICER_15], [xm + 0.7, 0.9, Build0(0)]] as [number, number, Build][]).map(([x, z, b], k) => (
            <Figure key={k} clip="Idle_Loop" position={[x, Y3, z]} rotationY={Math.PI + (random(`jr${k}`) - 0.5) * 0.6} timeOffset={k * 0.5} build={b} glasses={false} />
          ))}
        </group>
      ) : null}
      {variant === "m" ? (
        <group>
          <Figure clip="Idle_Loop" position={[X_END - 1.0, Y3, 0.45]} rotationY={Math.PI / 2} build={OFFICER_15} glasses={false} />
          <Figure clip="Idle_Loop" position={[X_END - 1.55, Y3, 0.88]} rotationY={Math.PI / 2 + 0.2} timeOffset={0.8} build={SWEAT_15} glasses={false} />
        </group>
      ) : null}
    </Block>
  );
};

