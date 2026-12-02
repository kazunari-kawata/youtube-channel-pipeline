/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（5）：机と書類の場面（night_desk・security_office・industry_office・report_desk）と州都の役所（doccs_hq）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   night_desk a 夜勤の看守の机。卓上灯の下に点検の紙の束とペン（人物なし。ゆっくり寄る）
 *              b 点検の紙にペンで書き込む袖と手（顔なし）。奥の壁の時計は11時前（止める）
 *              c 机の上の時刻ごとの点検の紙の束と、紙を挟む板（a と別の角度。止める）
 *              d 監房棟の入口の机。紙の束を取って去っていく袖と手だけ。壁の時計は真夜中前（止める）
 *              e 夜明け前の机。書き込まれた点検の紙の列と、壁の時計（5時前）（止める）
 *              f 同じ机の上の、新しい点検の紙の束（脱獄のあとも同じ机。止める）
 *   security_office a 警備の事務所の机。受刑者の記録の分厚いファイルの束とクリップボード（止める）
 *                   b 壁に貼られた受刑者の一覧の紙（顔写真なし）と、その前のだれもいない椅子（ゆっくり寄る）
 *                   c プリンターから出た房の番号の一覧の上に、ペンを持つ袖と手（顔なし。止める）
 *                   d 机の上の検査の記録の綴じ込み。どの行も右の欄が空いたまま（ゆっくり寄る）
 *                   e 壁の点検の予定表（升目と線だけ。ほとんどの升が空いている。止める）
 *   industry_office a 工場の上司の事務所の机。閉じたままの職員のファイルと書類の箱。窓の外は冬の昼（止める）
 *   report_desk     a 机の上の分厚い報告書の束と付箋。窓からの昼の光（ゆっくり寄る）
 *   doccs_hq        a 州都の役所の古い石の建物の窓を下から（看板・州のしるしなし）。窓辺の机の電話（止める）
 *
 * 文字・数字・名前・顔写真は描かない（読めない線と升目だけ）。時計は目盛りだけで数字なし。
 * 手元（Scenes011b の Forearm）は画面の小さな一部にとどめ、腕の切り口は画面の外へ（visuals.md。013 の checks で、大きな手が塊に見えた）。
 * 主役は画面の高さの約7割より上（字幕 F-105）。カメラを動かす角度の壁はブロックの目地を描かない塗り壁（010 の聴取の部屋で目地がちらついた）。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Forearm } from "./Scenes011b";
import { Box015, GRADE_15, paintTex015, ss015 } from "./Scenes015a";
import { OFFICER_15 } from "./People015";

type V3 = [number, number, number];
const SLEEVE = OFFICER_15.jacket; // 看守の制服の袖（案A。ask figure_officer）
export const SLEEVE_DIM = "#565a5d"; // 卓上灯の下では明るい灰色が白く飛んだ（2026-12-02 の静止画）ので、手元は暗めに
const TOP = 0.76; // 机の天板の上面

/* ---------- 紙のテクスチャ（読めない線だけ） ---------- */

const scribble = (c: CanvasRenderingContext2D, x: number, y: number, w: number, seed: string, col = "rgba(30,34,60,0.8)", lw = 2) => {
  c.strokeStyle = col; c.lineWidth = lw; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y);
  const n = 3 + Math.floor(random(`${seed}n`) * 3);
  for (let i = 1; i <= n; i++) c.quadraticCurveTo(x + (w * (i - 0.5)) / n, y + (random(`${seed}q${i}`) - 0.5) * 8, x + (w * i) / n, y + (random(`${seed}y${i}`) - 0.5) * 4);
  c.stroke();
};

/** 点検の紙：上の見出しの帯（線）と、時刻ごとの行（左に短い印、右に手書きの線）。filled：書き込んだ行の数 */
const checkTex = (key: string, filled: number) =>
  canvasTex(`check015-${key}-${filled}`, 256, 340, (c) => {
    c.fillStyle = "#f1eee4"; c.fillRect(0, 0, 256, 340);
    c.fillStyle = "rgba(40,40,40,0.55)"; c.fillRect(20, 18, 150, 7); c.fillRect(20, 32, 90, 5);
    c.strokeStyle = "rgba(60,60,60,0.45)"; c.lineWidth = 1.6;
    for (let r = 0; r <= 12; r++) { c.beginPath(); c.moveTo(16, 56 + r * 22); c.lineTo(240, 56 + r * 22); c.stroke(); }
    c.beginPath(); c.moveTo(70, 56); c.lineTo(70, 320); c.stroke();
    for (let r = 0; r < 12; r++) {
      c.fillStyle = "rgba(40,40,40,0.5)"; c.fillRect(24, 63 + r * 22, 30, 5);
      if (r < filled) scribble(c, 82, 68 + r * 22, 120 + random(`cw${key}${r}`) * 30, `ck${key}${r}`);
    }
  });

/** 一覧の紙（行ごとの線。顔写真の枠はない） */
const listTex = (key: string, rows = 18) =>
  canvasTex(`list015-${key}`, 256, 340, (c) => {
    c.fillStyle = "#f3f0e6"; c.fillRect(0, 0, 256, 340);
    c.fillStyle = "rgba(30,30,30,0.6)"; c.fillRect(24, 20, 160, 9);
    for (let r = 0; r < rows; r++) {
      const y = 50 + r * 16;
      c.fillStyle = "rgba(30,30,30,0.45)";
      c.fillRect(24, y, 18, 4); c.fillRect(52, y, 60 + random(`lw${key}${r}`) * 50, 4); c.fillRect(190, y, 30, 4);
    }
  });

/** プリンターの一覧（等幅の短い印の列） */
const printTex = () =>
  canvasTex("print015", 256, 360, (c) => {
    c.fillStyle = "#f6f5f0"; c.fillRect(0, 0, 256, 360);
    c.fillStyle = "rgba(20,20,20,0.6)";
    for (let r = 0; r < 26; r++) for (let k = 0; k < 4; k++) if (random(`pr${r}${k}`) > 0.1) c.fillRect(24 + k * 56, 24 + r * 12, 22 + Math.floor(random(`pl${r}${k}`) * 3) * 6, 4);
  });

/** 検査の記録：表の升目。左の欄は書き込み、右の欄（見つかった物）はどの行も空き */
const recordTex = () =>
  canvasTex("record015", 340, 256, (c) => {
    c.fillStyle = "#f1eee2"; c.fillRect(0, 0, 340, 256);
    c.strokeStyle = "rgba(50,50,50,0.55)"; c.lineWidth = 1.5;
    for (let r = 0; r <= 11; r++) { c.beginPath(); c.moveTo(14, 26 + r * 20); c.lineTo(326, 26 + r * 20); c.stroke(); }
    [14, 70, 150, 230, 326].forEach((x) => { c.beginPath(); c.moveTo(x, 26); c.lineTo(x, 246); c.stroke(); });
    c.fillStyle = "rgba(40,40,40,0.6)"; [20, 76, 156, 236].forEach((x) => c.fillRect(x, 31, 40, 6));
    for (let r = 1; r < 11; r++) {
      scribble(c, 20, 37 + r * 20, 40, `ra${r}`); scribble(c, 76, 37 + r * 20, 60, `rb${r}`); scribble(c, 156, 37 + r * 20, 55, `rc${r}`);
    }
  });

/** 点検の予定表：大きな升目。ほとんど空き、左上のいくつかだけ印 */
const scheduleTex = () =>
  canvasTex("sched015", 384, 256, (c) => {
    c.fillStyle = "#efece0"; c.fillRect(0, 0, 384, 256);
    c.fillStyle = "rgba(30,30,30,0.6)"; c.fillRect(20, 14, 140, 8);
    c.strokeStyle = "rgba(50,50,50,0.55)"; c.lineWidth = 1.6;
    for (let r = 0; r <= 8; r++) { c.beginPath(); c.moveTo(20, 34 + r * 26); c.lineTo(364, 34 + r * 26); c.stroke(); }
    for (let k = 0; k <= 12; k++) { c.beginPath(); c.moveTo(20 + k * 28.7, 34); c.lineTo(20 + k * 28.7, 242); c.stroke(); }
    [[0, 0], [1, 0], [0, 2]].forEach(([k, r]) => { c.strokeStyle = "rgba(30,40,90,0.8)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(26 + k * 28.7, 40 + r * 26); c.lineTo(44 + k * 28.7, 54 + r * 26); c.stroke(); });
  });

/** 報告書の表紙（題の線と、下の帯。しるし・文字は描かない） */
const coverTex = () =>
  canvasTex("cover015", 256, 330, (c) => {
    c.fillStyle = "#e9e5d8"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "#2f4a6a"; c.fillRect(0, 0, 256, 46);
    c.fillStyle = "rgba(30,30,30,0.7)"; c.fillRect(34, 92, 188, 10); c.fillRect(54, 112, 148, 10); c.fillRect(70, 132, 116, 8);
    c.fillStyle = "rgba(30,30,30,0.45)"; c.fillRect(90, 250, 76, 6); c.fillRect(104, 264, 48, 6);
  });

/** 職員のファイルの表紙（ラベルの欄だけ） */
const folderTex = (key: string, base: string) =>
  canvasTex(`folder015-${key}`, 128, 96, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 96);
    c.fillStyle = "#ece8da"; c.fillRect(14, 12, 60, 16);
    c.fillStyle = "rgba(30,30,30,0.5)"; c.fillRect(18, 18, 40, 4);
  });

/** 時計の文字盤（目盛りだけ。数字なし） */
const clockTex = () =>
  canvasTex("clock015", 128, 128, (c) => {
    c.fillStyle = "#f0ede4"; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a2a2a"; c.lineCap = "round";
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2, r0 = k % 3 ? 50 : 44;
      c.lineWidth = k % 3 ? 3 : 5;
      c.beginPath(); c.moveTo(64 + Math.sin(a) * r0, 64 - Math.cos(a) * r0); c.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); c.stroke();
    }
  });

/** 塗った石の外壁（切り石の目地。太めに） */
const stoneTex = () =>
  canvasTex("stone015", 256, 256, (c) => {
    c.fillStyle = "#a39d8e"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      c.fillStyle = `rgba(${random(`sn${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${random(`sa${i}`) * 0.07})`;
      c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 4 + random(`sw${i}`) * 12, 3 + random(`sh${i}`) * 10);
    }
    c.fillStyle = "rgba(60,55,48,0.5)";
    for (let r = 0; r < 4; r++) {
      c.fillRect(0, r * 64, 256, 4);
      for (let k = 0; k < 3; k++) c.fillRect(((k * 96 + (r % 2) * 48) % 256), r * 64, 4, 64);
    }
  });

/* ---------- 部品 ---------- */

/** 手元の腕：Forearm（手首から0.42m）の先に、同じ向きの袖を足して、腕の切り口を画面の外へ出す（visuals.md） */
export const LongArm: React.FC<{ position: V3; rotation: V3; sleeve?: string }> = ({ position, rotation, sleeve = SLEEVE_DIM }) => (
  <group position={position} rotation={rotation}>
    <Forearm position={[0, 0, 0]} sleeve={sleeve} />
    <mesh position={[0, 0, -0.75]} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.05, 0.056, 0.7, 14]} />
      <meshStandardMaterial color={sleeve} roughness={0.85} />
    </mesh>
  </group>
);

const Sheet: React.FC<{ p: V3; ry?: number; tex: THREE.Texture; w?: number; h?: number }> = ({ p, ry = 0, tex, w = 0.215, h = 0.28 }) => (
  <mesh position={p} rotation={[-Math.PI / 2, 0, ry]} receiveShadow>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial map={tex} roughness={0.9} />
  </mesh>
);

/** 紙の束（厚みの箱と、上の1枚）。n：枚数の目安 */
const Stack: React.FC<{ p: V3; ry?: number; tex: THREE.Texture; n?: number; fresh?: boolean }> = ({ p, ry = 0, tex, n = 30, fresh = false }) => {
  const t = n * 0.0006;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box015 p={[0, t / 2, 0]} s={[0.215, t, 0.28]} color={fresh ? "#f4f2ea" : "#e6e2d6"} rough={0.9} />
      {/* 少しずれた数枚（重ねた紙の端） */}
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[(random(`sk${k}`) - 0.5) * 0.012, t * (0.35 + k * 0.2), (random(`sz${k}`) - 0.5) * 0.012]} rotation={[-Math.PI / 2, 0, (random(`sr${k}`) - 0.5) * 0.06]}>
          <planeGeometry args={[0.215, 0.28]} />
          <meshStandardMaterial color="#ebe7db" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, t + 0.0008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.215, 0.28]} />
        <meshStandardMaterial map={tex} roughness={0.9} />
      </mesh>
    </group>
  );
};

const Pen: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, Math.PI / 2]}>
    <mesh castShadow><cylinderGeometry args={[0.0045, 0.0045, 0.14, 10]} /><meshStandardMaterial color="#1f2a44" roughness={0.4} /></mesh>
    <mesh position={[0, 0.075, 0]}><coneGeometry args={[0.0045, 0.012, 10]} /><meshStandardMaterial color="#c8c8c8" metalness={0.6} roughness={0.3} /></mesh>
  </group>
);

/** 紙を挟む板（クリップボード） */
const Clipboard: React.FC<{ p: V3; ry?: number; tex: THREE.Texture; tilt?: number }> = ({ p, ry = 0, tex, tilt = 0 }) => (
  <group position={p} rotation={[tilt, ry, 0]}>
    <Box015 p={[0, 0.004, 0]} s={[0.235, 0.008, 0.33]} color="#8a6a44" rough={0.7} />
    <Sheet p={[0, 0.0085, 0.015]} tex={tex} />
    <Box015 p={[0, 0.014, -0.145]} s={[0.11, 0.012, 0.035]} color="#9a9c9e" rough={0.4} metal={0.6} />
  </group>
);

/** 卓上灯（曲がった首と笠。電球は笠の中で見えない。光は暖かい色） */
const DeskLamp: React.FC<{ p: V3; ry?: number; on?: boolean }> = ({ p, ry = 0, on = true }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.012, 0]}><cylinderGeometry args={[0.07, 0.08, 0.024, 20]} /><meshStandardMaterial color="#2a2c2e" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 0.2, 0.02]} rotation={[0.18, 0, 0]}><cylinderGeometry args={[0.009, 0.009, 0.38, 10]} /><meshStandardMaterial color="#2a2c2e" roughness={0.5} metalness={0.4} /></mesh>
    <mesh position={[0, 0.39, 0.1]} rotation={[1.1, 0, 0]}><cylinderGeometry args={[0.035, 0.075, 0.12, 20, 1, true]} /><meshStandardMaterial color="#2f4a3a" roughness={0.5} metalness={0.3} side={THREE.DoubleSide} /></mesh>
    {on ? <spotLight position={[0, 0.37, 0.12]} target-position={[0, -0.4, 0.35]} angle={0.75} penumbra={0.6} intensity={6} distance={2.5} decay={1.4} color="#ffd9a0" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} /> : null}
    {on ? <pointLight position={[0, 0.3, 0.2]} intensity={0.8} distance={1.6} decay={1.5} color="#ffd9a0" /> : null}
  </group>
);

/** 壁の時計（目盛りだけ。数字なし）。h, m：時刻。針は文字盤の真ん中から片側へ伸ばす */
const ClockOnWall: React.FC<{ p: V3; h: number; m: number; r?: number }> = ({ p, h, m, r = 0.16 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: clockTex(), roughness: 0.8 }), []);
  const ha = -((h % 12) + m / 60) / 12 * Math.PI * 2, ma = -(m / 60) * Math.PI * 2;
  return (
    <group position={p}>
      <mesh position={[0, 0, -0.012]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r + 0.016, r + 0.016, 0.035, 40]} /><meshStandardMaterial color="#2c2c2c" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.007]} material={mat}><circleGeometry args={[r, 40]} /></mesh>
      <group position={[0, 0, 0.011]} rotation={[0, 0, ha]}><mesh position={[0, r * 0.28, 0]}><boxGeometry args={[0.016, r * 0.56, 0.004]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group>
      <group position={[0, 0, 0.014]} rotation={[0, 0, ma]}><mesh position={[0, r * 0.4, 0]}><boxGeometry args={[0.011, r * 0.8, 0.004]} /><meshStandardMaterial color="#1a1a1a" /></mesh></group>
    </group>
  );
};

/** 分厚いファイル（背のある綴じ込み）。横に寝かせて積む */
const Binder: React.FC<{ p: V3; ry?: number; color: string; t?: number }> = ({ p, ry = 0, color, t = 0.06 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box015 p={[0, t / 2, 0]} s={[0.25, t, 0.31]} color={color} rough={0.75} />
    <Box015 p={[0.005, t / 2, 0]} s={[0.24, t - 0.008, 0.3]} color="#ece8dc" rough={0.9} />
    <Box015 p={[-0.122, t / 2, 0]} s={[0.012, t + 0.002, 0.312]} color={color} rough={0.75} />
  </group>
);

/** 部屋：奥の壁（z = −1.2）、左の壁（x = −1.8）、床、天井。walls：壁の色。窓（左の壁）はあってもなくてもよい */
const Room: React.FC<{ wall?: string; window?: "night" | "day" | "dawn" | null }> = ({ wall = "#b9b8a6", window = null }) => {
  const w = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015(`room${wall}`, wall), roughness: 0.92 }), [wall]);
  const low = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("roomlow", "#7e8b78"), roughness: 0.92 }), []);
  const win = window === "day" ? "#dde6ee" : window === "dawn" ? "#7f93ab" : "#141a26";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#5c5a54" roughness={0.85} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.7, 0]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#c9c6ba" roughness={0.95} /></mesh>
      <mesh position={[0, 1.95, -1.2]} material={w} receiveShadow><planeGeometry args={[6, 1.5]} /></mesh>
      <mesh position={[0, 0.6, -1.2]} material={low} receiveShadow><planeGeometry args={[6, 1.2]} /></mesh>
      <mesh position={[-1.8, 1.35, 0.8]} rotation={[0, Math.PI / 2, 0]} material={w} receiveShadow><planeGeometry args={[4, 2.7]} /></mesh>
      {window ? (
        <group position={[-1.79, 1.5, -0.2]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0, 0.01]}><planeGeometry args={[1.1, 1.2]} /><meshStandardMaterial color={win} emissive={win} emissiveIntensity={window === "night" ? 0.1 : 0.7} roughness={1} /></mesh>
          {/* 窓枠と桟（太め。カメラは止めるか、ゆっくり） */}
          <Box015 p={[0, 0, 0.03]} s={[1.18, 0.06, 0.04]} color="#d9d6cc" cast={false} />
          <Box015 p={[0, 0, 0.03]} s={[0.06, 1.26, 0.04]} color="#d9d6cc" cast={false} />
          {[-1, 1].map((s) => <Box015 key={s} p={[s * 0.58, 0, 0.03]} s={[0.05, 1.26, 0.05]} color="#d9d6cc" cast={false} />)}
          {[-1, 1].map((s) => <Box015 key={`h${s}`} p={[0, s * 0.62, 0.03]} s={[1.2, 0.05, 0.05]} color="#d9d6cc" cast={false} />)}
        </group>
      ) : null}
    </group>
  );
};

/** 鋼の事務机（天板の中心は (0, TOP, −0.78)。幅1.4m、奥行き0.75m） */
const Desk: React.FC<{ color?: string }> = ({ color = "#6e7a70" }) => (
  <group>
    <Box015 p={[0, TOP - 0.018, -0.78]} s={[1.4, 0.036, 0.75]} color="#8a8a80" rough={0.6} metal={0.15} />
    <Box015 p={[0.46, 0.37, -0.78]} s={[0.42, 0.72, 0.7]} color={color} rough={0.6} metal={0.25} />
    <Box015 p={[-0.66, 0.37, -0.78]} s={[0.04, 0.72, 0.7]} color={color} rough={0.6} metal={0.25} />
    {[0.22, 0.46].map((y) => <Box015 key={y} p={[0.46, y, -0.425]} s={[0.36, 0.008, 0.01]} color="#4e5650" rough={0.5} metal={0.4} />)}
  </group>
);

const Chair: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box015 p={[0, 0.46, 0]} s={[0.44, 0.06, 0.42]} color="#3c3f44" rough={0.8} />
    <Box015 p={[0, 0.78, 0.2]} s={[0.42, 0.44, 0.05]} color="#3c3f44" rough={0.8} />
    <mesh position={[0, 0.24, 0]}><cylinderGeometry args={[0.025, 0.025, 0.42, 10]} /><meshStandardMaterial color="#555" metalness={0.5} roughness={0.4} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => <Box015 key={k} p={[Math.sin((k / 5) * Math.PI * 2) * 0.2, 0.03, Math.cos((k / 5) * Math.PI * 2) * 0.2]} s={[0.05, 0.03, 0.05]} color="#2a2a2a" />)}
  </group>
);

/** 天井の蛍光灯（点いている） */
const CeilLight: React.FC<{ p: V3; power?: number }> = ({ p, power = 1 }) => (
  <group position={p}>
    <Box015 p={[0, 0, 0]} s={[1.2, 0.05, 0.3]} color="#d8d8d2" cast={false} />
    <mesh position={[0, -0.027, 0]}><boxGeometry args={[1.1, 0.005, 0.24]} /><meshStandardMaterial color="#f2f5f0" emissive="#f2f5f0" emissiveIntensity={0.9 * power} /></mesh>
    <pointLight position={[0, -0.3, 0]} intensity={5 * power} distance={6} decay={1.4} color="#eef2ec" />
  </group>
);

/* ---------- 場面 ---------- */

type Look = "night" | "office" | "day" | "dawn";
const LOOKS: Record<Look, { bg: string; hemi: [string, string, number]; exposure: number }> = {
  night: { bg: "#0c0d0f", hemi: ["#4f5a70", "#141210", 0.45], exposure: 1.25 },
  dawn: { bg: "#2a3038", hemi: ["#7f90a8", "#1c1a18", 0.55], exposure: 1.2 },
  office: { bg: "#6a6a64", hemi: ["#d6dad4", "#4a463e", 0.75], exposure: 1.0 },
  day: { bg: "#7a7a72", hemi: ["#dde2e6", "#4a463e", 0.8], exposure: 1.0 },
};

const Office: React.FC<{ look: Look; from: CamKey; to?: CamKey; children: React.ReactNode; window?: "night" | "day" | "dawn" | null; wall?: string; ceil?: boolean }> = ({
  look, from, to, children, window = null, wall, ceil = false,
}) => {
  const L = LOOKS[look];
  return (
    <Stage fog={0.01} exposure={L.exposure} bloom={0.06} bg={L.bg} grade={GRADE_15} hemi={L.hemi}>
      <Cam006 from={from} to={to ?? from} near={0.02} far={30} />
      <Room window={window} wall={wall} />
      <Desk />
      {ceil ? <CeilLight p={[0, 2.66, -0.3]} power={look === "night" ? 0.25 : 1} /> : null}
      {look === "day" || look === "office" ? <directionalLight position={[-4, 3.5, 0.8]} intensity={look === "day" ? 0.9 : 0.4} color="#f2f0e8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} /> : null}
      {children}
    </Stage>
  );
};

const slow = (a: CamKey, d: V3): [CamKey, CamKey] => [a, { ...a, pos: [a.pos[0] + d[0], a.pos[1] + d[1], a.pos[2] + d[2]] }];

export const InsertNightDesk015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const u = frame / Math.max(1, dur - 1);
  const filled = variant === "e" ? 12 : variant === "f" ? 0 : 8;
  const sheet = checkTex(variant === "f" ? "new" : "old", filled);
  const clock: Record<string, [number, number]> = { b: [10, 50], d: [11, 48], e: [4, 52], c: [11, 20], a: [11, 5], f: [11, 10] };
  const [ch, cm] = clock[variant] ?? clock.a;
  const cams: Record<string, [CamKey, CamKey]> = {
    a: slow({ pos: [0.35, 1.35, 0.15], target: [-0.05, TOP, -0.8], fov: 40 }, [-0.07, -0.06, -0.12]),
    b: slow({ pos: [0.35, 1.55, 0.75], target: [-0.15, 0.98, -1.1], fov: 42 }, [0, 0, 0]),
    c: slow({ pos: [-0.55, 1.15, -0.2], target: [0.1, TOP, -0.85], fov: 40 }, [0, 0, 0]),
    d: slow({ pos: [-0.1, 1.55, 0.75], target: [0.0, 0.98, -1.1], fov: 46 }, [0, 0, 0]),
    e: slow({ pos: [0.05, 1.5, 0.45], target: [-0.1, 0.98, -1.2], fov: 46 }, [0, 0, 0]),
    f: slow({ pos: [0.5, 1.25, -0.15], target: [-0.05, TOP, -0.82], fov: 38 }, [0, 0, 0]),
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look: Look = variant === "e" ? "dawn" : "night";
  // b：ペン先が行に沿ってゆっくり右へ（1秒に約2cm）、小さく上下
  const penX = -0.13 + 0.09 * u, penY = TOP + 0.03 + 0.004 * Math.sin(frame * 0.35);
  // d：束を持った手が、右の奥へゆっくり去る（約0.45m）
  const k = ss015(0.15, 0.85, u);
  return (
    <Office look={look} from={from} to={to} window={variant === "e" ? "dawn" : "night"} ceil>
      <DeskLamp p={[0.5, TOP, -1.0]} ry={-0.7} />
      <ClockOnWall p={[-0.42, 1.36, -1.19]} h={ch} m={cm} r={0.13} />
      {variant === "a" || variant === "c" || variant === "f" ? (
        <group>
          <Stack p={[-0.08, TOP, -0.82]} ry={0.08} tex={sheet} n={variant === "f" ? 40 : 25} fresh={variant === "f"} />
          {variant !== "f" ? <Pen p={[0.13, TOP + 0.005, -0.72]} ry={0.6} /> : null}
          {variant === "c" ? <Clipboard p={[0.22, TOP, -0.85]} ry={-0.25} tex={checkTex("old", 8)} /> : null}
          {variant === "c" ? <Stack p={[-0.36, TOP, -0.9]} ry={-0.12} tex={checkTex("old", 12)} n={15} /> : null}
          {variant === "f" ? <Pen p={[0.18, TOP + 0.005, -0.7]} ry={-0.4} /> : null}
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          <Clipboard p={[-0.06, TOP, -0.78]} ry={0.05} tex={checkTex("old", 6)} />
          <Pen p={[penX + 0.07, penY + 0.02, -0.8]} ry={-0.9} />
          <LongArm position={[penX + 0.1, penY + 0.035, -0.74]} rotation={[0.1, -2.2, 0]} />
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          {/* 机に残る紙（少し）と、束を持って去る手 */}
          <Sheet p={[-0.25, TOP + 0.001, -0.85]} ry={0.2} tex={checkTex("old", 8)} />
          <group position={[0.02 + 0.45 * k, TOP + 0.04 + 0.08 * k, -0.78 + 0.1 * k]}>
            <Stack p={[0, 0, 0]} ry={0.1} tex={checkTex("old", 8)} n={25} />
            <LongArm position={[0.13, 0.03, 0.04]} rotation={[0.05, -1.75, 0]} />
          </group>
        </group>
      ) : null}
      {variant === "e" ? (
        <group>
          {[-0.42, -0.18, 0.06, 0.3].map((x, i) => <Sheet key={x} p={[x, TOP + 0.001 + i * 0.0004, -0.82 + (random(`ez${i}`) - 0.5) * 0.04]} ry={(random(`er${i}`) - 0.5) * 0.08} tex={checkTex("old", 12)} />)}
          <Pen p={[0.42, TOP + 0.005, -0.66]} ry={0.3} />
        </group>
      ) : null}
    </Office>
  );
};

export const InsertSecurityOffice015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const cams: Record<string, [CamKey, CamKey]> = {
    a: slow({ pos: [0.45, 1.4, 0.1], target: [-0.05, TOP, -0.85], fov: 42 }, [0, 0, 0]),
    b: slow({ pos: [0.55, 1.35, 1.6], target: [-1.0, 1.35, -1.2], fov: 44 }, [-0.12, 0, -0.18]),
    c: slow({ pos: [0.3, 1.3, -0.05], target: [0.02, TOP, -0.85], fov: 40 }, [0, 0, 0]),
    d: slow({ pos: [0.12, 1.22, -0.35], target: [-0.02, TOP, -0.82], fov: 40 }, [-0.02, -0.05, -0.08]),
    e: slow({ pos: [-0.2, 1.45, 0.9], target: [0.55, 1.65, -1.2], fov: 40 }, [0, 0, 0]),
  };
  const [from, to] = cams[variant] ?? cams.a;
  const penX = 0.02 + 0.0015 * Math.sin(frame * 0.07);
  return (
    <Office look="office" from={from} to={to} ceil wall="#c4c1b0">
      {variant === "a" ? (
        <group>
          {[["#6b4a3a", 0.07], ["#3e5068", 0.09], ["#7a6a4a", 0.06], ["#4b5a44", 0.08]].reduce<{ y: number; el: React.ReactNode[] }>((acc, [c, t], i) => {
            acc.el.push(<Binder key={i} p={[-0.12 + (random(`ba${i}`) - 0.5) * 0.02, TOP + acc.y, -0.82]} ry={(random(`bb${i}`) - 0.5) * 0.12} color={c as string} t={t as number} />);
            acc.y += t as number; return acc;
          }, { y: 0, el: [] }).el}
          <Clipboard p={[0.26, TOP, -0.8]} ry={-0.3} tex={listTex("clip")} />
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          {/* 左の壁の一覧の紙3枚（画びょうは小さな丸） */}
          {[-0.35, 0.0, 0.35].map((z, i) => (
            <group key={z} position={[-1.785, 1.42, -0.5 + z]} rotation={[0, Math.PI / 2, (random(`wb${i}`) - 0.5) * 0.03]}>
              <mesh><planeGeometry args={[0.24, 0.32]} /><meshStandardMaterial map={listTex(`wall${i}`, 16)} roughness={0.9} /></mesh>
              <mesh position={[0, 0.14, 0.004]}><circleGeometry args={[0.008, 10]} /><meshStandardMaterial color="#a33" roughness={0.6} /></mesh>
            </group>
          ))}
          <Chair p={[-1.3, 0, -0.5]} ry={-Math.PI / 2 + 0.3} />
        </group>
      ) : null}
      {variant === "c" ? (
        <group>
          {/* プリンター（右奥）と、出てきた一覧。ペンを持つ手（画面の右下から小さく） */}
          <group position={[0.45, TOP, -1.0]}>
            <Box015 p={[0, 0.11, 0]} s={[0.42, 0.22, 0.36]} color="#d6d4ce" rough={0.6} />
            <Box015 p={[0, 0.225, -0.05]} s={[0.36, 0.01, 0.2]} color="#bdbbb4" rough={0.6} />
          </group>
          <Sheet p={[0.0, TOP + 0.001, -0.8]} ry={0.06} tex={printTex()} w={0.215} h={0.3} />
          <Pen p={[penX + 0.06, TOP + 0.014, -0.76]} ry={-0.8} />
          <LongArm position={[penX + 0.1, TOP + 0.03, -0.7]} rotation={[0.1, -2.25, 0]} sleeve={SLEEVE} />
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          {/* 開いた綴じ込み（左右に紙。右の欄は空き） */}
          <Box015 p={[0, TOP + 0.006, -0.8]} s={[0.52, 0.012, 0.32]} color="#3e5068" rough={0.75} />
          <Sheet p={[-0.125, TOP + 0.013, -0.8]} ry={0} tex={recordTex()} w={0.24} h={0.3} />
          <Sheet p={[0.125, TOP + 0.013, -0.8]} ry={0} tex={recordTex()} w={0.24} h={0.3} />
          {[-0.04, 0, 0.04].map((z) => <mesh key={z} position={[0, TOP + 0.02, -0.8 + z * 2]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.012, 0.0025, 8, 16]} /><meshStandardMaterial color="#aaa" metalness={0.6} roughness={0.35} /></mesh>)}
        </group>
      ) : null}
      {variant === "e" ? (
        <group position={[0.55, 1.65, -1.19]}>
          <mesh><planeGeometry args={[0.9, 0.6]} /><meshStandardMaterial map={scheduleTex()} roughness={0.9} /></mesh>
          {[[-0.43, 0.28], [0.43, 0.28]].map(([x, y]) => <mesh key={x} position={[x, y, 0.004]}><circleGeometry args={[0.008, 10]} /><meshStandardMaterial color="#335" roughness={0.6} /></mesh>)}
        </group>
      ) : null}
    </Office>
  );
};

export const InsertIndustryOffice015: React.FC<SceneProps> = () => (
  <Office look="day" from={{ pos: [0.55, 1.4, 0.35], target: [-0.45, 0.98, -0.7], fov: 50 }} window="day" ceil wall="#c9c4ae">
    {/* 閉じたままの職員のファイル2冊と、書類の箱 */}
    <mesh position={[-0.1, TOP + 0.006, -0.8]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow><planeGeometry args={[0.24, 0.31]} /><meshStandardMaterial map={folderTex("a", "#c8a86a")} roughness={0.85} /></mesh>
    <Box015 p={[-0.1, TOP + 0.003, -0.8]} s={[0.235, 0.005, 0.305]} color="#c8a86a" rough={0.85} />
    <group position={[-0.06, TOP + 0.009, -0.78]} rotation={[0, -0.08, 0]}>
      <Box015 p={[0, 0.006, 0]} s={[0.235, 0.012, 0.305]} color="#9aa58a" rough={0.85} />
      <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.235, 0.305]} /><meshStandardMaterial map={folderTex("b", "#9aa58a")} roughness={0.85} /></mesh>
    </group>
    <group position={[0.38, TOP, -0.9]}>
      <Box015 p={[0, 0.13, 0]} s={[0.4, 0.26, 0.3]} color="#b7a27c" rough={0.9} />
      <Box015 p={[0, 0.265, 0]} s={[0.41, 0.02, 0.31]} color="#a8936e" rough={0.9} />
    </group>
  </Office>
);

export const InsertReportDesk015: React.FC<SceneProps> = () => {
  const [from, to] = slow({ pos: [0.45, 1.3, -0.05], target: [-0.05, TOP + 0.05, -0.82], fov: 40 }, [-0.06, -0.05, -0.1]);
  const cover = useMemo(() => new THREE.MeshStandardMaterial({ map: coverTex(), roughness: 0.8 }), []);
  return (
    <Office look="day" from={from} to={to} window="day" wall="#cfcab6" ceil>
      {/* 分厚い報告書（束ねた紙の厚み）と表紙。付箋（黄色の小さな板）が横から何枚も */}
      <group position={[-0.05, TOP, -0.82]} rotation={[0, 0.1, 0]}>
        <Box015 p={[0, 0.03, 0]} s={[0.215, 0.06, 0.28]} color="#ece9df" rough={0.9} />
        <mesh position={[0, 0.0605, 0]} rotation={[-Math.PI / 2, 0, 0]} material={cover}><planeGeometry args={[0.215, 0.28]} /></mesh>
        {[0.012, 0.022, 0.034, 0.045].map((y, i) => (
          <Box015 key={y} p={[0.115, y, -0.09 + i * 0.05]} s={[0.03, 0.002, 0.018]} color={i % 2 ? "#e8d24a" : "#f0c84a"} rough={0.8} cast={false} />
        ))}
      </group>
      <group position={[0.3, TOP, -0.85]} rotation={[0, -0.2, 0]}>
        <Box015 p={[0, 0.02, 0]} s={[0.215, 0.04, 0.28]} color="#ece9df" rough={0.9} />
        <mesh position={[0, 0.0405, 0]} rotation={[-Math.PI / 2, 0, 0]} material={cover}><planeGeometry args={[0.215, 0.28]} /></mesh>
      </group>
      <Pen p={[0.12, TOP + 0.005, -0.62]} ry={0.4} />
    </Office>
  );
};

const WIN_X = [-4.2, -1.4, 1.4, 4.2], WIN_Y = [4.2, 8.4];
export const InsertDoccsHq015: React.FC<SceneProps> = () => {
  // 州都の役所の古い石の建物を下から：縦長の窓が並び、1つの窓の内側に机と電話（看板・州のしるしなし）
  const stone = useMemo(() => { const t = stoneTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.25, 0.25); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); }, []);
  const facade = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-10, 0); sh.lineTo(10, 0); sh.lineTo(10, 14); sh.lineTo(-10, 14); sh.lineTo(-10, 0);
    for (const x of WIN_X) for (const y of WIN_Y) {
      const h = new THREE.Path();
      h.moveTo(x - 0.6, y - 1.15); h.lineTo(x + 0.6, y - 1.15); h.lineTo(x + 0.6, y + 1.15); h.lineTo(x - 0.6, y + 1.15); h.lineTo(x - 0.6, y - 1.15);
      sh.holes.push(h);
    }
    return new THREE.ShapeGeometry(sh);
  }, []);
  const cam: CamKey = { pos: [0.9, 1.6, 7.5], target: [1.2, 7.4, 0], fov: 30 };
  return (
    <Stage fog={0.004} exposure={1.0} bloom={0.05} bg="#9fb0c2" grade={GRADE_15} hemi={["#c8d4e0", "#5a5448", 0.9]}>
      <Cam006 from={cam} to={cam} near={0.1} far={200} />
      <directionalLight position={[-8, 14, 10]} intensity={1.1} color="#f4efe2" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={14} shadow-camera-bottom={-2} />
      {/* 石の外壁（窓の穴をあけた面）と、窓の奥の暗い部屋 */}
      <mesh geometry={facade} material={stone} receiveShadow />
      <mesh position={[0, 7, -2.2]}><planeGeometry args={[20, 14]} /><meshStandardMaterial color="#2a2722" roughness={1} /></mesh>
      {/* 縦長の窓（2段。窓の上の石の飾り） */}
      {WIN_X.map((x) => WIN_Y.map((y) => (
        <group key={`${x}${y}`} position={[x, y, 0]}>
          {/* 窓の奥の暗がり（窓ごとの浅い箱の奥の面）と、薄く映り込むガラス */}
          <mesh position={[0, 0, -0.9]}><planeGeometry args={[1.2, 2.3]} /><meshStandardMaterial color="#2e2b26" roughness={1} /></mesh>
          <mesh position={[0, 0, 0.02]}><planeGeometry args={[1.2, 2.3]} /><meshStandardMaterial color="#6f8296" roughness={0.2} metalness={0.3} transparent opacity={0.32} depthWrite={false} /></mesh>
          <Box015 p={[0, 1.3, 0.1]} s={[1.6, 0.22, 0.2]} color="#b1aa98" rough={0.95} />
          <Box015 p={[0, -1.22, 0.08]} s={[1.5, 0.12, 0.16]} color="#b1aa98" rough={0.95} />
          {[-0.62, 0.62].map((s) => <Box015 key={s} p={[s, 0, 0.05]} s={[0.08, 2.4, 0.1]} color="#e0dcd2" cast={false} />)}
          <Box015 p={[0, 0, 0.05]} s={[1.25, 0.07, 0.08]} color="#e0dcd2" cast={false} />
          <Box015 p={[0, 0, 0.05]} s={[0.07, 2.35, 0.08]} color="#e0dcd2" cast={false} />
        </group>
      )))}
      {/* 窓の内側の机の縁と電話（2段目の右から2つ目の窓の下の段。窓ガラスの奥 0.3m） */}
      {/* 下から見上げても電話が窓の下枠の上に見えるよう、机は下枠より少し高く、窓に寄せる */}
      <group position={[1.4, 8.4 - 0.8, -0.42]}>
        <Box015 p={[0, 0, 0]} s={[1.3, 0.05, 0.6]} color="#6a5844" rough={0.7} />
        {/* 机の上の書類の束（電話を少し高く見せる） */}
        <Box015 p={[0.2, 0.06, 0.0]} s={[0.34, 0.07, 0.3]} color="#d8d2c0" rough={0.9} />
        <group position={[0.2, 0.095, 0.0]} scale={1.3}>
          {/* 役所のベージュの電話（暗い部屋の奥でも形が見える色） */}
          <Box015 p={[0, 0.04, 0]} s={[0.22, 0.08, 0.2]} color="#c9c0a8" rough={0.5} />
          <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.025, 0.16, 6, 10]} /><meshStandardMaterial color="#c9c0a8" roughness={0.5} /></mesh>
        </group>
        <pointLight position={[0, 0.9, -0.3]} intensity={3} distance={2.5} decay={1.5} color="#f0e6cc" />
      </group>
    </Stage>
  );
};

