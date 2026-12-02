/**
 * 015 ダネモラ刑務所の脱獄（2015年6月、ニューヨーク州クリントン矯正施設）のイメージ映像（1）：優良棟の1つの房（夜・夜明け）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   cell_night a 脱獄の夜の房を格子の外から。ベッドに毛布をかけた人形（頭の形だけ）。格子の外から懐中電灯の丸い光がゆっくり横切る（冒頭0秒・サムネイルの絵）
 *              b 低い位置から斜めに。毛布のふくらみと、奥の壁の下の暗がり（穴は描かない）（止める）
 *              c ベッドの人形に寄る。毛布から少し出たフードの布と、詰め物で丸くした形（ゆっくり寄る、約0.25m）
 *              d 真上寄りから。懐中電灯の丸い光が毛布の上を一度だけゆっくり通る（止める）
 *              e 明け方前。洗面台の前に立つ痩せた男の後ろ姿（スウェット、地下の服）と、椅子に掛けた汚れた茶色のシャツ（房の中の隅から。止める）
 *              f 壁のカレンダーに寄る（無地の升目、書き込みは読めない線）。下に毛布のふくらみの端（止める）
 *   cell_dawn  a 夜明けの房を格子の外から。めくれた毛布と人形、格子の前に立つ看守の後ろ姿（止める）
 *
 * 房の寸法（plan.md：縦約2.4m・横約1.8m）。原点は房の格子の真ん中の床。房の中は x −0.9〜0.9、z −2.4〜0（格子は z=0、外の通路は z>0）。
 * 壁は下が淡い緑、上がクリーム（plan.md の「時代の設定」）、格子は緑に塗った鋼。両隣の房（x=±1.95）は形だけ（中は暗い）。
 * 人形：ズボンとフードの付いたトレーナーに詰め物をしたもの（p.47〜48）。顔・肌・手は描かない。頭はフードの布の丸い形だけ。
 * チラつき対策：格子を正面に置く角度はカメラを止める（細い縦の並びは、カメラが横へ動くと画素と干渉する）。懐中電灯の光はゆっくり（1秒に約0.15m）。
 *   毛布は自分の影を受けない（004 の病院の布団で細かい縞が出た）。主役は字幕（F-105）の帯より上（画面の高さの約7割より上）。
 */
import React, { useMemo, useRef } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { GUARDS_15, SWEAT_15U } from "./People015";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ss = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

/** 2015年なので、フィルムの色あせは弱め（plan.md の「時代の設定」） */
export const GRADE_15 = "sepia(0.08) saturate(0.9) contrast(1.05)";

/* ---------- 寸法 ---------- */

export const CELL_W = 1.8, CELL_D = 2.4, CELL_H = 2.4, CELL_PITCH = 1.95;
const HALF = CELL_W / 2;
const WAINSCOT = 1.15; // 壁の下の淡い緑の高さ
export const GREEN_WALL = "#93a68e", CREAM_WALL = "#d3ccb4", BAR_GREEN = "#3d5845", FLOOR_GRAY = "#6c6a63";
const BLANKET = "#5a6472", HOOD = "#50545c", SWEATSHIRT = "#62666c";
// ベッド：左の壁（x=−0.9）につけ、頭は格子の側（z≈−0.7）、足は奥の壁
const BED_X0 = -HALF + 0.02, BED_X1 = -0.12, BED_Z0 = -CELL_D + 0.03, BED_Z1 = -0.48, MATTRESS_TOP = 0.5;
const BED_CX = (BED_X0 + BED_X1) / 2;

/* ---------- 手続きのテクスチャ（文字は描かない） ---------- */

/** 塗ったコンクリートの壁（ごく弱いむら） */
const paintTex = (key: string, base: string) =>
  canvasTex(`paint015-${key}`, 128, 128, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(${random(`pt${key}${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${random(`pa${key}${i}`) * 0.035})`;
      c.fillRect(random(`px${key}${i}`) * 128, random(`py${key}${i}`) * 128, 3 + random(`pw${key}${i}`) * 6, 2 + random(`ph${key}${i}`) * 5);
    }
  });

/** 壁掛けのカレンダー：上の無地の写真の面と、下の升目（数字は描かない。書き込みは読めない短い線） */
const calendarTex = () =>
  canvasTex("calendar015", 256, 336, (c) => {
    c.fillStyle = "#ebe6da"; c.fillRect(0, 0, 256, 336);
    c.fillStyle = "#7b8f9e"; c.fillRect(14, 14, 228, 120); // 上の写真の面（風景の色だけ）
    c.fillStyle = "#a3b3a0"; c.fillRect(14, 96, 228, 38);
    c.fillStyle = "#b9b2a0"; c.fillRect(14, 146, 228, 10); // 月の名前の帯（文字なし）
    c.strokeStyle = "rgba(70,66,60,0.55)"; c.lineWidth = 1.5;
    for (let r = 0; r <= 5; r++) { c.beginPath(); c.moveTo(14, 166 + r * 32); c.lineTo(242, 166 + r * 32); c.stroke(); }
    for (let k = 0; k <= 7; k++) { c.beginPath(); c.moveTo(14 + k * 32.6, 166); c.lineTo(14 + k * 32.6, 326); c.stroke(); }
    // 手書きの読めない線（いくつかの升目に）
    c.strokeStyle = "rgba(40,40,60,0.75)"; c.lineWidth = 2.2;
    [[3, 2], [5, 3], [1, 4], [4, 4]].forEach(([k, r], i) => {
      const x = 18 + k * 32.6, y = 178 + r * 32;
      c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 8, y - 6, x + 14, y + 7, x + 24, y - 2); c.stroke();
      if (i % 2) { c.beginPath(); c.moveTo(x + 2, y + 9); c.lineTo(x + 20, y + 8); c.stroke(); }
    });
  });

/** フードの布（灰色の地に、しわの濃い曲線と縫い目。顔は描かない） */
const hoodTex = () =>
  canvasTex("hood015", 128, 64, (c) => {
    c.fillStyle = "#4c5057"; c.fillRect(0, 0, 128, 64);
    // しわはごく薄く太く（濃い細い線は書き込みの文字に見えた）
    c.strokeStyle = "rgba(20,22,26,0.16)"; c.lineWidth = 5; c.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const y = 10 + random(`hy${i}`) * 44, x = random(`hx${i}`) * 90;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 18, y + (random(`hq${i}`) - 0.5) * 10, x + 36, y + (random(`hr${i}`) - 0.5) * 6); c.stroke();
    }
    c.strokeStyle = "rgba(30,32,36,0.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(64, 0); c.lineTo(64, 64); c.stroke(); // 縫い目
  });

/** 絵のキャンバス（色の面だけ。絵柄は描かない） */
const canvasPaintTex = () =>
  canvasTex("canvas015", 128, 96, (c) => {
    c.fillStyle = "#e4dccb"; c.fillRect(0, 0, 128, 96);
    c.fillStyle = "#6f8aa6"; c.fillRect(6, 6, 116, 40);
    c.fillStyle = "#7d9468"; c.fillRect(6, 46, 116, 26);
    c.fillStyle = "#a98a5e"; c.fillRect(6, 72, 116, 18);
  });

/* ---------- 房の部品 ---------- */

const Box: React.FC<{ p: V3; s: V3; color: string; rough?: number; metal?: number; cast?: boolean; receive?: boolean; map?: THREE.Texture; emissive?: string; ei?: number }> = ({
  p, s, color, rough = 0.85, metal = 0, cast = true, receive = true, map, emissive, ei = 0,
}) => (
  <mesh position={p} castShadow={cast} receiveShadow={receive}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={color} roughness={rough} metalness={metal} map={map} emissive={emissive ?? "#000000"} emissiveIntensity={ei} />
  </mesh>
);

/** 前の格子（緑に塗った鋼）。縦の棒は太め（遠くで1画素より細くならないように）、横の帯3本。棒は instanced */
export const Bars015: React.FC<{ x?: number }> = ({ x = 0 }) => {
  const mesh = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({ color: BAR_GREEN, roughness: 0.55, metalness: 0.35 });
    const n = 15;
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.026, CELL_H - 0.06, 0.026), mat, n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(-HALF + 0.1 + (i * (CELL_W - 0.2)) / (n - 1), (CELL_H - 0.06) / 2, 0);
      o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }
    m.instanceMatrix.needsUpdate = true; m.castShadow = true; m.receiveShadow = true;
    return m;
  }, []);
  return (
    <group position={[x, 0, 0]}>
      <primitive object={mesh} />
      {[0.06, 1.05, 2.05, CELL_H - 0.04].map((y) => <Box key={y} p={[0, y, 0]} s={[CELL_W, y > 2.2 ? 0.08 : 0.05, 0.045]} color={BAR_GREEN} rough={0.55} metal={0.35} />)}
      {/* 扉の枠（右寄りの縦の太い枠） */}
      <Box p={[0.32, CELL_H / 2, 0.005]} s={[0.05, CELL_H, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.35} />
    </group>
  );
};

/** 房の殻：床・天井・奥の壁・両側の壁（下が淡い緑、上がクリーム）と格子 */
export const CellShell015: React.FC<{ x?: number; dark?: boolean }> = ({ x = 0, dark = false }) => {
  const green = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex("g", dark ? "#5e6c5a" : GREEN_WALL), roughness: 0.9 }), [dark]);
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex("c", dark ? "#8a8574" : CREAM_WALL), roughness: 0.9 }), [dark]);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex("f", FLOOR_GRAY), roughness: 0.85 }), []);
  const ceil = useMemo(() => new THREE.MeshStandardMaterial({ color: dark ? "#6d6a60" : "#b9b3a2", roughness: 0.95 }), [dark]);
  const wall = (p: V3, ry: number, w: number) => (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh position={[0, WAINSCOT / 2, 0]} material={green} receiveShadow><planeGeometry args={[w, WAINSCOT]} /></mesh>
      <mesh position={[0, WAINSCOT + (CELL_H - WAINSCOT) / 2, 0]} material={cream} receiveShadow><planeGeometry args={[w, CELL_H - WAINSCOT]} /></mesh>
      {/* 塗り分けの線（細い濃い緑の帯。壁から1cm 前） */}
      <mesh position={[0, WAINSCOT, 0.01]}><planeGeometry args={[w, 0.03]} /><meshStandardMaterial color="#4e6150" roughness={0.9} /></mesh>
    </group>
  );
  return (
    <group position={[x, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -CELL_D / 2]} material={floor} receiveShadow><planeGeometry args={[CELL_W, CELL_D]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, CELL_H, -CELL_D / 2]} material={ceil}><planeGeometry args={[CELL_W, CELL_D]} /></mesh>
      {wall([0, 0, -CELL_D], 0, CELL_W)}
      {wall([-HALF, 0, -CELL_D / 2], Math.PI / 2, CELL_D)}
      {wall([HALF, 0, -CELL_D / 2], -Math.PI / 2, CELL_D)}
      {/* 房と房の間の壁の厚み（格子の横の柱） */}
      {[-1, 1].map((s) => <Box key={s} p={[s * (HALF + 0.075), CELL_H / 2, -0.02]} s={[0.15, CELL_H, 0.08]} color={dark ? "#5e6c5a" : "#8d9f88"} />)}
      <Bars015 />
    </group>
  );
};

/** ベッド（鋼の枠とうすいマットレス）と枕 */
const Bed015: React.FC<{ pillow?: boolean }> = ({ pillow = true }) => {
  const W = BED_X1 - BED_X0, L = BED_Z1 - BED_Z0;
  return (
    <group>
      <Box p={[BED_CX, 0.4, (BED_Z0 + BED_Z1) / 2]} s={[W, 0.05, L]} color="#4b5a4e" rough={0.6} metal={0.3} />
      {[[BED_X1 - 0.03, BED_Z1 - 0.03], [BED_X1 - 0.03, BED_Z0 + 0.03]].map(([x, z], k) => <Box key={k} p={[x, 0.2, z]} s={[0.04, 0.4, 0.04]} color="#4b5a4e" rough={0.6} metal={0.3} />)}
      <Box p={[BED_CX, 0.46, (BED_Z0 + BED_Z1) / 2]} s={[W - 0.02, 0.08, L - 0.02]} color="#7b7f77" rough={0.95} />
      {pillow ? (
        <mesh position={[BED_CX + 0.02, MATTRESS_TOP + 0.05, BED_Z1 - 0.2]} scale={[0.26, 0.06, 0.16]} castShadow receiveShadow>
          <sphereGeometry args={[1, 24, 16]} />
          <meshStandardMaterial color="#8e897d" roughness={0.95} />
        </mesh>
      ) : null}
    </group>
  );
};

/* ---------- 毛布と人形 ---------- */

// 人形の形（ベッドの真ん中の線に沿って、頭の側からの距離 d → 毛布の上面の高さ。マットレスの上から m）
const BODY: [number, number][] = [[0.0, 0.03], [0.12, 0.17], [0.3, 0.2], [0.55, 0.19], [0.72, 0.17], [0.9, 0.13], [1.2, 0.11], [1.45, 0.08], [1.62, 0.1], [1.75, 0.03]];
const lerpTab = (tab: [number, number][], x: number) => {
  if (x <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + ((vb - va) * (x - a)) / (b - a); }
  return tab[tab.length - 1][1];
};
const SHOULDER_Z = BED_Z1 - 0.38; // 肩（毛布の上の端の基準）

/** 毛布の上面（x, z → y）。人形のふくらみは真ん中の線から横へなだらかに下がる */
const blanketTop = (x: number, z: number) => {
  const d = SHOULDER_Z - z; // 肩からの距離
  let h = 0;
  for (let k = -2; k <= 2; k++) h += lerpTab(BODY, d + k * 0.04) * [1, 2, 3, 2, 1][k + 2];
  h /= 9;
  const halfW = 0.16 + 0.05 * ss(0.0, 0.25, d) - 0.06 * ss(0.8, 1.4, d);
  const prof = 1 - ss(halfW, halfW + 0.2, Math.abs(x - (BED_CX + 0.03)));
  return MATTRESS_TOP + 0.02 + h * prof;
};

/**
 * 毛布。z0（上の端）から足もと（奥の壁）まで。右（通路の側）は床へ垂らし、左は壁ぎわで止める。
 * 上の端は少し折り返した太い縁。自分の影は受けない
 */
const Blanket015: React.FC<{ z0: number }> = ({ z0 }) => {
  const { geo, fold } = useMemo(() => {
    const X0 = BED_X0 + 0.01, X1 = BED_X1 + 0.01, HANG = 0.3, LOW = 0.18;
    const NU = 50, NV = 70;
    const pos: number[] = [], idx: number[] = [];
    const U1 = X1 + HANG, Z1 = BED_Z0 + 0.01;
    for (let j = 0; j <= NV; j++) {
      const z = z0 + ((Z1 - z0) * j) / NV;
      for (let i = 0; i <= NU; i++) {
        const u = X0 + ((U1 - X0) * i) / NU;
        const x = Math.min(X1, u);
        let y = blanketTop(x, z), px = x;
        const over = u - X1;
        if (over > 0) { px = X1 + 0.015 + over * 0.07; y = y - (over / HANG) * (y - LOW); }
        pos.push(px, y, z);
      }
    }
    for (let j = 0; j < NV; j++)
      for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // 上の端の折り返し（太い縁）
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 20; i++) {
      const x = X0 + 0.02 + ((X1 - X0 - 0.02) * i) / 20;
      pts.push(new THREE.Vector3(x, blanketTop(x, z0) + 0.005, z0 + 0.01));
    }
    pts.push(new THREE.Vector3(X1 + 0.03, blanketTop(X1, z0) - 0.1, z0 + 0.01));
    const f = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.024, 8, false);
    return { geo: g, fold: f };
  }, [z0]);
  return (
    <group>
      <mesh geometry={geo} castShadow receiveShadow={false}>
        <meshStandardMaterial color={BLANKET} roughness={0.97} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={fold} castShadow>
        <meshStandardMaterial color="#5a6372" roughness={0.97} />
      </mesh>
    </group>
  );
};

/**
 * 人形。covered：毛布を肩までかけた形（頭のフードだけ見える）。peeled：毛布を腰までめくった形（詰め物をしたトレーナーの胴と、フード）。
 * 顔・肌・手は描かない（p.48「肌に見えるところは何もなかった」）
 */
export const Dummy015: React.FC<{ mode: "covered" | "peeled" }> = ({ mode }) => {
  const hx = BED_CX + 0.04, hz = SHOULDER_Z + 0.2;
  return (
    <group>
      <Bed015 />
      {/* 頭：フードの布で包んで詰め物で丸くした形（少しつぶれた丸1つ。布のしわは模様で）。顔・肌は描かない。
          フードの口を穴の形にすると、鉢やつぼに見えた（2026-12-02 の静止画）ので、開いた口は作らない */}
      <mesh position={[hx, MATTRESS_TOP + 0.12, hz]} scale={[0.115, 0.095, 0.13]} rotation={[0.2, 0.3, 0.1]} castShadow>
        <sphereGeometry args={[1, 32, 24]} />
        <meshStandardMaterial map={hoodTex()} color="#ffffff" roughness={0.97} />
      </mesh>
      {mode === "peeled" ? (
        <group>
          {/* 詰め物をしたトレーナーの胴（丸みのある形。腕はない） */}
          <mesh position={[hx - 0.01, MATTRESS_TOP + 0.1, SHOULDER_Z - 0.28]} scale={[0.2, 0.1, 0.33]} castShadow receiveShadow>
            <sphereGeometry args={[1, 28, 20]} />
            <meshStandardMaterial color={SWEATSHIRT} roughness={0.96} />
          </mesh>
          <mesh position={[hx - 0.01, MATTRESS_TOP + 0.08, SHOULDER_Z - 0.62]} scale={[0.18, 0.085, 0.14]} castShadow receiveShadow>
            <sphereGeometry args={[1, 24, 16]} />
            <meshStandardMaterial color="#3e4a38" roughness={0.96} />
          </mesh>
          <Blanket015 z0={SHOULDER_Z - 0.62} />
        </group>
      ) : (
        <Blanket015 z0={SHOULDER_Z + 0.08} />
      )}
    </group>
  );
};

/** 洗面台と便器の一体の器（ステンレス。つやは抑える：小さな映り込みがにじむとチラつく） */
const SinkToilet015: React.FC = () => (
  <group position={[0.55, 0, -CELL_D + 0.24]}>
    <Box p={[0, 0.42, 0]} s={[0.56, 0.84, 0.44]} color="#8f9598" rough={0.55} metal={0.45} />
    <Box p={[0, 0.86, 0.02]} s={[0.56, 0.04, 0.44]} color="#a1a6a8" rough={0.5} metal={0.45} />
    <mesh position={[0.08, 0.885, 0.05]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.12, 24]} />
      <meshStandardMaterial color="#5f6467" roughness={0.6} metalness={0.3} />
    </mesh>
    {/* 便器の部分（前に出た台） */}
    <Box p={[-0.1, 0.22, 0.32]} s={[0.36, 0.44, 0.26]} color="#8f9598" rough={0.55} metal={0.45} />
    {/* 壁の小さな鏡（金属の板。映り込みは描かない） */}
    <Box p={[0.0, 1.35, -0.2]} s={[0.3, 0.38, 0.01]} color="#8c9091" rough={0.45} metal={0.4} />
  </group>
);

/** 机と棚（右の壁）。items で上に置く物を選ぶ */
const Desk015: React.FC<{ chair?: boolean; shirt?: boolean; canvas?: boolean; hotplate?: boolean; tv?: boolean; fan?: boolean }> = ({ chair = true, shirt = false, canvas = false, hotplate = false, tv = true, fan = false }) => {
  const canvasMat = useMemo(() => new THREE.MeshStandardMaterial({ map: canvasPaintTex(), roughness: 0.9 }), []);
  return (
    <group>
      {/* 机の天板と脚（壁につけた鋼の机） */}
      <Box p={[HALF - 0.27, 0.76, -1.05]} s={[0.52, 0.035, 0.95]} color="#6a7468" rough={0.6} metal={0.25} />
      <Box p={[HALF - 0.27, 0.38, -0.6]} s={[0.04, 0.76, 0.04]} color="#5a6358" rough={0.6} metal={0.25} />
      {/* 上の棚 */}
      <Box p={[HALF - 0.14, 1.6, -1.2]} s={[0.26, 0.03, 1.2]} color="#6a7468" rough={0.6} metal={0.25} />
      {tv ? (
        <group position={[HALF - 0.15, 1.615, -1.45]}>
          <Box p={[0, 0.12, 0]} s={[0.22, 0.22, 0.3]} color="#1c1d1f" rough={0.5} />
          <mesh position={[-0.112, 0.125, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.24, 0.17]} /><meshStandardMaterial color="#25292d" roughness={0.35} /></mesh>
        </group>
      ) : null}
      {/* 棚の上の私物（無地の箱と、たたんだ服） */}
      <Box p={[HALF - 0.14, 1.66, -0.85]} s={[0.22, 0.09, 0.3]} color="#7a6a54" rough={0.9} />
      <Box p={[HALF - 0.14, 1.645, -1.75]} s={[0.22, 0.06, 0.26]} color="#4d5560" rough={0.95} />
      {fan ? (
        <group position={[HALF - 0.25, 0.78, -1.35]} rotation={[0, -Math.PI / 2 + 0.4, 0]}>
          <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.13, 0.13, 0.06, 28]} /><meshStandardMaterial color="#d9d6cf" roughness={0.7} /></mesh>
          <Box p={[0, 0.06, 0]} s={[0.04, 0.12, 0.04]} color="#d9d6cf" rough={0.7} />
          <Box p={[0, 0.01, 0]} s={[0.16, 0.02, 0.12]} color="#d9d6cf" rough={0.7} />
        </group>
      ) : null}
      {canvas ? (
        <group position={[HALF - 0.06, 0.95, -1.0]} rotation={[0, -Math.PI / 2, -0.12]}>
          <mesh material={canvasMat} castShadow><planeGeometry args={[0.36, 0.27]} /></mesh>
          <Box p={[0, 0, -0.01]} s={[0.37, 0.28, 0.015]} color="#bfb49e" rough={0.9} />
        </group>
      ) : null}
      {hotplate ? (
        <group position={[HALF - 0.3, 0.78, -0.82]}>
          <Box p={[0, 0.03, 0]} s={[0.26, 0.06, 0.26]} color="#e2ded4" rough={0.7} />
          <mesh position={[0, 0.062, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.09, 24]} /><meshStandardMaterial color="#2a2a2a" roughness={0.6} /></mesh>
          <mesh position={[0, 0.12, 0]} castShadow><cylinderGeometry args={[0.1, 0.09, 0.11, 24]} /><meshStandardMaterial color="#7d7f80" roughness={0.5} metalness={0.4} /></mesh>
        </group>
      ) : null}
      {chair ? (
        <group position={[0.18, 0, -1.05]} rotation={[0, -Math.PI / 2 - 0.2, 0]}>
          <Box p={[0, 0.44, 0]} s={[0.4, 0.04, 0.4]} color="#3f4d62" rough={0.8} />
          <Box p={[0, 0.7, -0.19]} s={[0.4, 0.48, 0.03]} color="#3f4d62" rough={0.8} />
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => <Box key={k} p={[a * 0.17, 0.21, b * 0.17]} s={[0.03, 0.42, 0.03]} color="#2e2f31" rough={0.6} metal={0.3} />)}
          {shirt ? (
            <group>
              {/* 背もたれに掛けた汚れた茶色のシャツ（前後に垂れる布。泥の色のむら） */}
              <Box p={[0, 0.9, -0.19]} s={[0.36, 0.06, 0.07]} color="#5a4330" rough={0.98} />
              <Box p={[0, 0.66, -0.235]} s={[0.34, 0.46, 0.02]} color="#54402e" rough={0.98} />
              <Box p={[0, 0.7, -0.145]} s={[0.3, 0.36, 0.02]} color="#5d4632" rough={0.98} />
              <Box p={[0.05, 0.6, -0.248]} s={[0.16, 0.12, 0.005]} color="#6e6250" rough={1} />
            </group>
          ) : null}
        </group>
      ) : null}
    </group>
  );
};

/** 壁のカレンダー（ベッドの上の左の壁。壁から1cm 前：F-001） */
const Calendar015: React.FC = () => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: calendarTex(), roughness: 0.9 }), []);
  return (
    <mesh position={[-HALF + 0.012, 1.45, -1.55]} rotation={[0, Math.PI / 2, 0]} material={mat} receiveShadow>
      <planeGeometry args={[0.38, 0.5]} />
    </mesh>
  );
};

/* ---------- 房の外（優良棟の通路） ---------- */

/** 格子の前の通路（手すり、上の層の通路の裏）、向こうの暗い空間と窓。night：窓は暗い青、dawn：窓が白んでいる */
const Gallery015: React.FC<{ look: "night" | "dawn" }> = ({ look }) => {
  const win = look === "dawn" ? "#8ea0b4" : "#1b2433";
  return (
    <group>
      {/* 通路の床（コンクリート）と、上の層の通路の裏 */}
      <Box p={[0, -0.08, 0.64]} s={[CELL_PITCH * 7, 0.16, 1.28]} color="#5e5d58" />
      <Box p={[0, CELL_H + 0.3, 0.64]} s={[CELL_PITCH * 7, 0.18, 1.28]} color="#4a4943" />
      {/* 房の上の壁（上の層の房の床の厚み） */}
      <Box p={[0, CELL_H + 0.18, -0.06]} s={[CELL_PITCH * 7, 0.36, 0.1]} color="#8d9f88" />
      {/* 手すり（太め） */}
      <Box p={[0, 1.05, 1.24]} s={[CELL_PITCH * 7, 0.05, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.3} />
      <Box p={[0, 0.55, 1.24]} s={[CELL_PITCH * 7, 0.035, 0.035]} color={BAR_GREEN} rough={0.55} metal={0.3} />
      {[-3, -1.5, 0, 1.5, 3].map((k) => <Box key={k} p={[k * CELL_PITCH * 0.66, 0.53, 1.24]} s={[0.05, 1.06, 0.05]} color={BAR_GREEN} rough={0.55} metal={0.3} />)}
      {/* 向こうの壁と縦長の窓（暗い空間の奥） */}
      <mesh position={[0, 0, 7.5]} rotation={[0, Math.PI, 0]}><planeGeometry args={[30, 16]} /><meshStandardMaterial color={look === "dawn" ? "#5a5e60" : "#17191c"} roughness={1} /></mesh>
      {[-4.5, -1.5, 1.5, 4.5].map((x) => (
        <mesh key={x} position={[x, 2.2, 7.45]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[1.1, 3.4]} />
          <meshStandardMaterial color={win} emissive={win} emissiveIntensity={look === "dawn" ? 0.35 : 0.12} roughness={1} />
        </mesh>
      ))}
      {/* 下の層の暗がり（吹き抜けの底） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.6, 4]}><planeGeometry args={[30, 10]} /><meshStandardMaterial color="#1a1a1a" roughness={1} /></mesh>
    </group>
  );
};

/** 懐中電灯の丸い光（人物は描かない）。from の位置から、target を p0 → p1 へゆっくり動かす（1秒に約0.15m まで） */
const Flashlight015: React.FC<{ from: V3; p0: V3; p1: V3; t0?: number; t1?: number; intensity?: number }> = ({ from, p0, p1, t0 = 0, t1 = 1, intensity = 26 }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const k = ss(t0, t1, frame / Math.max(1, dur - 1));
  const fade = interpolate(frame / Math.max(1, dur - 1), [t0 - 0.06, t0, t1, t1 + 0.06], [0, 1, 1, 0], clamp);
  target.position.set(p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k);
  target.updateMatrixWorld();
  return (
    <group>
      <primitive object={target} />
      <spotLight ref={light} target={target} position={from} angle={0.18} penumbra={0.7} intensity={intensity * fade} distance={9} decay={1.5} color="#fff2d8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} />
    </group>
  );
};

/* ---------- 房の場面 ---------- */

type Look = "night" | "dawn";
const LOOK: Record<Look, { bg: string; hemi: [string, string, number]; exposure: number; lamp: number }> = {
  // F-052：夜でも静止画1コマで房と分かる明るさに（通路の明かりと、房の中の弱い常夜灯の明るさ）
  night: { bg: "#0b0e13", hemi: ["#4a5a78", "#121014", 0.6], exposure: 1.3, lamp: 7 },
  dawn: { bg: "#4a5056", hemi: ["#9aa8ba", "#24221f", 0.75], exposure: 1.15, lamp: 3.5 },
};

const CellSet015: React.FC<{ look: Look; from: CamKey; to: CamKey; dummy: "covered" | "peeled"; children?: React.ReactNode; chairShirt?: boolean }> = ({
  look, from, to, dummy, children, chairShirt = false,
}) => {
  const L = LOOK[look];
  return (
    <Stage fog={0.02} exposure={L.exposure} bloom={0.12} bg={L.bg} grade={GRADE_15} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.02} far={60} />
      {/* 両隣の房（形だけ、中は暗い）と、この房 */}
      {[-2, -1, 1, 2].map((k) => (
        <group key={k}>
          <CellShell015 x={k * CELL_PITCH} dark />
          <group position={[k * CELL_PITCH, 0, 0]}><Bed015 pillow={false} /></group>
        </group>
      ))}
      <CellShell015 />
      <Dummy015 mode={dummy} />
      <SinkToilet015 />
      <Desk015 shirt={chairShirt} />
      <Calendar015 />
      <Gallery015 look={look} />
      {/* 通路の夜の明かり（房と房の間の上。格子の影が房の中へ斜めに落ちる） */}
      <pointLight position={[1.05, 2.45, 0.7]} intensity={L.lamp} distance={8} decay={1.5} color="#d6e4da" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
      {/* 房の中の弱い明かり（影なし。房の形と人形が分かるだけ） */}
      <pointLight position={[0.2, 2.2, -1.3]} intensity={look === "night" ? 1.1 : 1.4} distance={4} decay={1.5} color="#b8c4d8" />
      <mesh position={[1.05, 2.62, 0.7]}><boxGeometry args={[0.12, 0.03, 0.9]} /><meshStandardMaterial color="#dfe8e2" emissive="#dfe8e2" emissiveIntensity={look === "night" ? 0.9 : 0.6} /></mesh>
      {look === "dawn" ? <directionalLight position={[2, 6, 12]} intensity={0.55} color="#a9b8cc" /> : null}
      {children}
    </Stage>
  );
};

export const InsertCellNight015: React.FC<SceneProps> = ({ variant = "a" }) => {
  // 人形の頭の辺り（x≈−0.45、z≈−0.65）から足もと（z≈−2.2）
  const cams: Record<string, [CamKey, CamKey]> = {
    // 格子の外の通路から、斜め上に見下ろす（止める。光だけが動く）
    a: [{ pos: [0.5, 1.45, 1.12], target: [-0.42, 0.6, -1.15], fov: 38 }, { pos: [0.48, 1.44, 1.09], target: [-0.42, 0.6, -1.15], fov: 38 }],
    // 低い位置から斜めに（止める）
    b: [{ pos: [0.85, 0.9, 1.5], target: [-0.45, 0.55, -1.6], fov: 38 }, { pos: [0.85, 0.9, 1.5], target: [-0.45, 0.55, -1.6], fov: 38 }],
    // 人形に寄る（房の中から。約0.25m ゆっくり）
    c: [{ pos: [0.12, 1.18, -0.2], target: [-0.44, 0.6, -0.9], fov: 40 }, { pos: [-0.02, 1.04, -0.4], target: [-0.44, 0.6, -0.9], fov: 40 }],
    // 真上寄り（止める）
    d: [{ pos: [-0.15, 2.2, -0.85], target: [-0.5, 0.5, -1.6], fov: 44 }, { pos: [-0.15, 2.2, -0.85], target: [-0.5, 0.5, -1.6], fov: 44 }],
    // 明け方前：房の中の格子の側の隅から、奥の洗面台の前のスウェットの後ろ姿と、椅子の茶色のシャツ（止める）
    e: [{ pos: [-0.62, 1.5, -0.2], target: [0.42, 1.0, -2.0], fov: 46 }, { pos: [-0.62, 1.5, -0.2], target: [0.42, 1.0, -2.0], fov: 46 }],
    // 壁のカレンダーに寄る（止める）。下に毛布のふくらみの端
    f: [{ pos: [0.32, 1.3, -0.8], target: [-0.9, 1.0, -1.6], fov: 42 }, { pos: [0.32, 1.3, -0.8], target: [-0.9, 1.0, -1.6], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look: Look = variant === "e" ? "dawn" : "night";
  return (
    <CellSet015 look={look} from={from} to={to} dummy="covered" chairShirt={variant === "e"}>
      {variant === "a" ? <Flashlight015 from={[1.6, 1.7, 1.2]} p0={[-0.42, 0.62, -0.6]} p1={[-0.48, 0.55, -1.75]} t0={0.02} t1={0.98} intensity={28} /> : null}
      {variant === "d" ? <Flashlight015 from={[0.9, 1.75, 1.1]} p0={[-0.45, 0.62, -0.9]} p1={[-0.5, 0.55, -1.9]} t0={0.15} t1={0.85} intensity={32} /> : null}
      {variant === "e" ? <Figure clip="Idle_Loop" position={[0.5, 0, -1.68]} rotationY={Math.PI} build={SWEAT_15U} glasses={false} /> : null}
    </CellSet015>
  );
};

export const InsertCellDawn015: React.FC<SceneProps> = () => {
  // 夜明け：めくれた毛布と人形。格子の前に立つ看守の後ろ姿（通路の上から。止める）
  const cam: CamKey = { pos: [0.55, 1.65, 2.25], target: [-0.4, 0.65, -1.1], fov: 42 };
  return (
    <CellSet015 look="dawn" from={cam} to={cam} dummy="peeled">
      {/* 看守は視線の右に立たせ、ベッドの方を向かせる（人形が看守の陰に隠れないように。2026-12-02 の静止画で直した） */}
      <Figure clip="Idle_Loop" position={[0.85, 0, 0.5]} rotationY={Math.atan2(-1.3, -1.6)} build={GUARDS_15[0]} glasses={false} />
    </CellSet015>
  );
};
