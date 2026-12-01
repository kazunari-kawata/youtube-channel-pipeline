/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（4）：帯の付いた札束と、貸しトラックの店のカウンター（物だけ。人物なし）。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   cash_bands       a 机の上の、帯の付いた札束に寄る（蛍光灯の白い光。ゆっくり寄る、約0.35m）  b 段ボールの箱の中に重ねた札束を上から（止める）
 *   truck_counter_97 a 1990年代の貸しトラックの店のカウンター：開いた帳簿（読めない線）、壁の鍵の板、カウンターの上のトラックの鍵（タグは無地）（止める）
 *
 * 紙幣は本物の図柄を写さない（くすんだ緑の無地に、明るい縁だけ。肖像・数字・文字なし）。帯は無地の紫（米国の銀行の20ドル札の帯の色。文字は描かない）。
 * 看板・制服・ロゴ・読める文字は入れない。主役は字幕（F-105）の帯より上（画面の高さの約7割より上）に置く。
 * チラつき対策：紙の縁の細い線は明暗の差を小さく。寄る動きはゆっくり。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { boxTexture, CeilingLights, DeskPhone, paperTexture, PaperStack } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";

type V3 = [number, number, number];

/* ---------- 帯の付いた札束 ---------- */

/** 紙幣の面（くすんだ緑の無地に、明るい縁。図柄・数字・文字なし） */
const billFace = () =>
  canvasTex("bill014", 128, 56, (c) => {
    c.fillStyle = "#9aa58e"; c.fillRect(0, 0, 128, 56);
    c.fillStyle = "#c9cdb8"; c.fillRect(0, 0, 128, 4); c.fillRect(0, 52, 128, 4); c.fillRect(0, 0, 4, 56); c.fillRect(124, 0, 4, 56);
    c.fillStyle = "rgba(60,72,52,0.18)"; c.fillRect(10, 9, 108, 38);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(50,60,45,${random(`bf${i}`) * 0.08})`; c.fillRect(random(`bfx${i}`) * 128, random(`bfy${i}`) * 56, 2, 1); }
  });

/** 紙の縁（重なった紙の細い層。明暗の差は小さく） */
const billEdge = () =>
  canvasTex("billedge014", 64, 32, (c) => {
    c.fillStyle = "#c6cab6"; c.fillRect(0, 0, 64, 32);
    for (let y = 0; y < 32; y += 4) { c.fillStyle = "rgba(80,90,70,0.12)"; c.fillRect(0, y, 64, 1); }
  });

const STRAP: V3 = [0.156, 0.011, 0.066];

/** 札束の山（cols×rows×layers。1つ＝100枚の束と、真ん中の紫の帯）。instanced で数を抑える */
const Straps014: React.FC<{ position: V3; cols: number; rows: number; layers: number; rotY?: number; seed?: number; jitter?: number }> = ({ position, cols, rows, layers, rotY = 0, seed = 0, jitter = 0.01 }) => {
  const meshes = useMemo(() => {
    const face = new THREE.MeshStandardMaterial({ map: billFace(), roughness: 0.75 });
    const edgeT = billEdge().clone(); edgeT.wrapS = edgeT.wrapT = THREE.RepeatWrapping; edgeT.needsUpdate = true;
    const edge = new THREE.MeshStandardMaterial({ map: edgeT, roughness: 0.85 });
    const band = new THREE.MeshStandardMaterial({ color: "#7a5a8e", roughness: 0.7 });
    const g = new THREE.BoxGeometry(...STRAP);
    const n = cols * rows * layers;
    const bills = new THREE.InstancedMesh(g, [edge, edge, face, face, edge, edge], n);
    const bands = new THREE.InstancedMesh(new THREE.BoxGeometry(0.034, STRAP[1] + 0.0016, STRAP[2] + 0.0016), band, n);
    const o = new THREE.Object3D();
    let i = 0;
    for (let l = 0; l < layers; l++) for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const jx = (random(`sj${seed}-${i}`) - 0.5) * jitter, jz = (random(`sk${seed}-${i}`) - 0.5) * jitter;
      o.position.set((c - (cols - 1) / 2) * (STRAP[0] + 0.004) + jx, STRAP[1] / 2 + l * STRAP[1], (r - (rows - 1) / 2) * (STRAP[2] + 0.004) + jz);
      o.rotation.set(0, (random(`sr${seed}-${i}`) - 0.5) * 0.06, 0);
      o.updateMatrix(); bills.setMatrixAt(i, o.matrix); bands.setMatrixAt(i, o.matrix); i++;
    }
    for (const m of [bills, bands]) { m.instanceMatrix.needsUpdate = true; m.castShadow = true; m.receiveShadow = true; }
    return [bills, bands];
  }, [cols, rows, layers, seed, jitter]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <primitive object={meshes[0]} />
      <primitive object={meshes[1]} />
    </group>
  );
};

/** 机（灰色の鉄の脚と、明るい木目調の天板。証拠を並べる机） */
const Table014: React.FC<{ position: V3; w: number; d: number }> = ({ position, w, d }) => (
  <group position={position}>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[w, 0.04, d]} /><meshStandardMaterial color="#a08a6c" roughness={0.6} /></mesh>
    {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([sx, sz], k) => (
      <mesh key={k} position={[sx * (w / 2 - 0.05), 0.36, sz * (d / 2 - 0.05)]}><boxGeometry args={[0.04, 0.72, 0.04]} /><meshStandardMaterial color="#5c5f62" roughness={0.5} metalness={0.4} /></mesh>
    ))}
  </group>
);

/** 段ボールの箱（ふたの4枚を外へ開いた形）。中に札束を詰める。前は +z */
const CashBox014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const card = useMemo(() => new THREE.MeshStandardMaterial({ map: boxTexture(9), roughness: 0.9 }), []);
  const plain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a88c60", roughness: 0.92 }), []);
  const inner = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a7048", roughness: 0.95, side: THREE.DoubleSide }), []);
  const W = 0.56, D = 0.42, H = 0.3, T = 0.006;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 4つの側面（内側は暗め）と底 */}
      <mesh position={[0, H / 2, D / 2]} material={card} castShadow receiveShadow><boxGeometry args={[W, H, T]} /></mesh>
      <mesh position={[0, H / 2, -D / 2]} material={plain} castShadow receiveShadow><boxGeometry args={[W, H, T]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * W / 2, H / 2, 0]} material={plain} castShadow receiveShadow><boxGeometry args={[T, H, D]} /></mesh>)}
      <mesh position={[0, 0.004, 0]} material={inner}><boxGeometry args={[W, T, D]} /></mesh>
      {/* 外へ開いたふた（少し上へ反る） */}
      <mesh position={[0, H + 0.02, D / 2 + 0.1]} rotation={[1.25, 0, 0]} material={plain} castShadow><boxGeometry args={[W, 0.21, T]} /></mesh>
      <mesh position={[0, H + 0.02, -D / 2 - 0.1]} rotation={[-1.25, 0, 0]} material={plain} castShadow><boxGeometry args={[W, 0.21, T]} /></mesh>
      {[-1, 1].map((s) => <mesh key={`f${s}`} position={[s * (W / 2 + 0.1), H + 0.02, 0]} rotation={[0, 0, -s * 1.25]} material={plain} castShadow><boxGeometry args={[T, 0.21, D]} /></mesh>)}
      {/* 中の札束（3列×6段×5段。上の段は少し欠ける） */}
      <Straps014 position={[0, 0.008, 0]} cols={3} rows={6} layers={18} seed={81} jitter={0.006} />
      <Straps014 position={[-0.08, 0.008 + 18 * STRAP[1], -0.07]} cols={2} rows={3} layers={2} seed={82} jitter={0.02} />
    </group>
  );
};

export const InsertCashBands014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 机の上の札束：斜め上から、ゆっくり寄る（約0.35m）。主役は画面の真ん中より上
    a: [{ pos: [0.55, 1.42, 0.95], target: [0.02, 0.72, -0.02], fov: 38 }, { pos: [0.42, 1.27, 0.7], target: [0.02, 0.72, -0.02], fov: 38 }],
    // 段ボールの箱の中を真上に近い所から（止める）
    b: [{ pos: [0.12, 1.65, 0.55], target: [0.0, 0.2, -0.05], fov: 40 }, { pos: [0.12, 1.65, 0.55], target: [0.0, 0.2, -0.05], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={0.01} exposure={1.1} bg="#22231f" hemi={["#d6dad2", "#2c2a26", 0.7]} bloom={0.15}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      {/* 床と、遠くの壁（ぼかした背景） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#6a6862" roughness={0.8} /></mesh>
      <mesh position={[0, 1.5, -3]}><planeGeometry args={[12, 3]} /><meshStandardMaterial color="#b8b4a8" roughness={0.9} /></mesh>
      <CeilingLights y={2.7} xs={[-0.6, 0.6]} zs={[-0.4]} w={0.4} d={1.2} glow={1.2} />
      <pointLight position={[0.3, 2.4, 0.2]} intensity={7} distance={7} decay={1.5} color="#eef3e4" castShadow shadow-mapSize={[1024, 1024]} />
      {variant === "b" ? (
        <CashBox014 position={[0, 0, 0]} rotY={0.08} />
      ) : (
        <group>
          <Table014 position={[0, 0, 0]} w={1.6} d={0.9} />
          {/* 机の上：札束の山3つ（帯ごとに積む）と、崩れた束が少し、無地の書類 */}
          <Straps014 position={[-0.05, 0.76, -0.05]} cols={2} rows={2} layers={6} seed={1} rotY={0.12} />
          <Straps014 position={[0.25, 0.76, 0.12]} cols={1} rows={2} layers={4} seed={2} rotY={-0.3} />
          <Straps014 position={[-0.32, 0.76, 0.15]} cols={1} rows={1} layers={3} seed={3} rotY={0.6} />
          <Straps014 position={[0.12, 0.76, -0.3]} cols={2} rows={1} layers={2} seed={4} rotY={-0.15} />
          <PaperStack position={[0.5, 0.76, -0.2]} rotY={0.2} seed={5} n={4} />
        </group>
      )}
    </Stage>
  );
};

/* ---------- 貸しトラックの店のカウンター ---------- */

/** 開いた帳簿（2枚の頁に読めない線） */
const Ledger014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const left = useMemo(() => new THREE.MeshStandardMaterial({ map: paperTexture(31), roughness: 0.9 }), []);
  const right = useMemo(() => new THREE.MeshStandardMaterial({ map: paperTexture(32), roughness: 0.9 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.006, 0]} castShadow><boxGeometry args={[0.6, 0.012, 0.42]} /><meshStandardMaterial color="#3a4a3e" roughness={0.7} /></mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.145, 0.014 + 0.004, 0]} rotation={[-Math.PI / 2, 0, s * 0.02]} material={s < 0 ? left : right}><planeGeometry args={[0.28, 0.39]} /></mesh>
      ))}
      {/* 綴じ目の影 */}
      <mesh position={[0, 0.0185, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.012, 0.39]} /><meshStandardMaterial color="#8a8070" roughness={1} /></mesh>
    </group>
  );
};

/** トラックの鍵（頭・刃・輪と、無地のタグ）。寝かせて置くか、吊るす（hang） */
/** brass：家の鍵（頭も刃も真ちゅうの色。keys_papers b） */
export const TruckKey014: React.FC<{ position: V3; rotY?: number; hang?: boolean; seed?: number; brass?: boolean }> = ({ position, rotY = 0, hang = false, seed = 0, brass = false }) => {
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: brass ? "#b8964e" : "#b8b4a4", roughness: 0.3, metalness: 0.8 }), [brass]);
  const head = useMemo(() => new THREE.MeshStandardMaterial(brass ? { color: "#b8964e", roughness: 0.3, metalness: 0.8 } : { color: "#1e1e20", roughness: 0.5 }), [brass]);
  const tagColor = ["#e6e0cc", "#d8d0b4", "#e2dcc6"][seed % 3];
  const key = (
    <group>
      <mesh position={[0, 0, 0]} material={head}><boxGeometry args={[0.03, 0.006, 0.026]} /></mesh>
      <mesh position={[0, 0, 0.034]} material={metal}><boxGeometry args={[0.009, 0.003, 0.044]} /></mesh>
      <mesh position={[0, 0, -0.022]} rotation={[Math.PI / 2, 0, 0]} material={metal}><torusGeometry args={[0.012, 0.0018, 6, 16]} /></mesh>
      <mesh position={[0.0, 0, -0.058]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.035, 0.06]} /><meshStandardMaterial color={tagColor} roughness={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
  return (
    <group position={position} rotation={hang ? [Math.PI / 2, 0, rotY] : [0, rotY, 0]}>
      {key}
    </group>
  );
};

/** 壁の鍵の板（穴あきの板に、5列×4段の掛け金。いくつかに鍵が吊るしてある）。壁は -z の側、板の表は +z */
/** cols・rows・fill・brass で、別の板（keys_papers b の家の鍵）にも使う。既定は truck_counter_97 の板 */
export const KeyBoard014: React.FC<{ position: V3; cols?: number; rows?: number; fill?: number; brass?: boolean; tone?: string }> = ({ position, cols = 5, rows = 4, fill = 0.62, brass = false, tone = "#c2b28e" }) => {
  const board = useMemo(() => new THREE.MeshStandardMaterial({ color: tone, roughness: 0.85 }), [tone]);
  const hook = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8c8e", roughness: 0.35, metalness: 0.7 }), []);
  const slots: [number, number][] = [];
  const dx = 0.96 / Math.max(1, cols - 1), dy = 0.54 / Math.max(1, rows - 1);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) slots.push([-0.48 + c * dx, 0.27 - r * dy]);
  return (
    <group position={position}>
      <mesh castShadow receiveShadow><boxGeometry args={[1.25, 0.82, 0.02]} /></mesh>
      <mesh position={[0, 0, 0.011]} material={board}><planeGeometry args={[1.21, 0.78]} /></mesh>
      {/* 枠 */}
      {[[0, 0.42, 1.29, 0.04], [0, -0.42, 1.29, 0.04]].map(([x, y, w, h], k) => <mesh key={k} position={[x, y, 0.015]}><boxGeometry args={[w, h, 0.03]} /><meshStandardMaterial color="#5a4632" roughness={0.6} /></mesh>)}
      {[-0.645, 0.645].map((x) => <mesh key={x} position={[x, 0, 0.015]}><boxGeometry args={[0.04, 0.88, 0.03]} /><meshStandardMaterial color="#5a4632" roughness={0.6} /></mesh>)}
      {slots.map(([x, y], k) => (
        <group key={k} position={[x, y, 0.012]}>
          <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]} material={hook}><cylinderGeometry args={[0.004, 0.004, 0.05, 6]} /></mesh>
          {random(`kb${k}`) < fill ? <TruckKey014 position={[0, -0.035, 0.03]} rotY={(random(`kr${k}`) - 0.5) * 0.3} hang seed={k} brass={brass} /> : null}
        </group>
      ))}
    </group>
  );
};

export const InsertTruckCounter014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 客の側から、カウンターの上（帳簿と鍵）と、奥の壁の鍵の板（帳簿は字幕の帯より上に入るよう、目の高さに近い所から）
    a: [{ pos: [0.5, 1.5, 1.6], target: [0.0, 1.33, -1.0], fov: 44 }, { pos: [0.5, 1.5, 1.6], target: [0.0, 1.33, -1.0], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c8c2b2", roughness: 0.5 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e5440", roughness: 0.7 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d0c8b6", roughness: 0.9 }), []);
  return (
    <Stage fog={0.01} exposure={1.1} bg="#2a2824" hemi={["#dcdcd2", "#2c2a26", 0.75]} bloom={0.15}>
      <Cam006 from={from} to={to} near={0.03} far={40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 12]} /><meshStandardMaterial color="#8a8274" roughness={0.75} /></mesh>
      {/* 奥の壁（z=-1.6）と左の壁 */}
      <mesh position={[0, 1.5, -1.6]} material={wall} receiveShadow><planeGeometry args={[8, 3]} /></mesh>
      <mesh position={[0, 0.5, -1.59]}><planeGeometry args={[8, 1.0]} /><meshStandardMaterial color="#7a6a58" roughness={0.8} /></mesh>
      <mesh position={[-2.6, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[6, 3]} /></mesh>
      {/* カウンター（高さ 1.05m、奥行き 0.6m。前の板は木目調の茶色、天板は明るい灰色） */}
      <mesh position={[0, 0.51, 0.0]} material={panel} castShadow receiveShadow><boxGeometry args={[3.0, 1.02, 0.6]} /></mesh>
      <mesh position={[0, 1.04, 0.02]} material={top} castShadow receiveShadow><boxGeometry args={[3.1, 0.04, 0.68]} /></mesh>
      {/* 壁の鍵の板と、その横の書類の箱（看板・文字なし） */}
      <KeyBoard014 position={[-0.1, 1.72, -1.58]} />
      <mesh position={[1.25, 1.55, -1.45]} castShadow><boxGeometry args={[0.5, 0.9, 0.28]} /><meshStandardMaterial color="#6b6e66" roughness={0.6} metalness={0.3} /></mesh>
      {/* カウンターの上：開いた帳簿、トラックの鍵（無地のタグ）、ペン、電話、書類 */}
      <Ledger014 position={[-0.25, 1.06, -0.1]} rotY={0.08} />
      {/* 鍵は実物より少し大きく（遠目でも鍵とタグと分かるように） */}
      <group position={[0.3, 1.066, -0.02]} scale={1.7}><TruckKey014 position={[0, 0, 0]} rotY={0.9} seed={1} /></group>
      <mesh position={[0.08, 1.066, -0.12]} rotation={[0, 0.5, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.14, 8]} /><meshStandardMaterial color="#1a2a4a" roughness={0.4} /></mesh>
      <DeskPhone position={[0.95, 1.06, -0.05]} rotY={-0.5} />
      <PaperStack position={[-0.95, 1.06, -0.05]} rotY={0.1} seed={33} n={5} />
      {/* 天井の蛍光灯 */}
      <CeilingLights y={2.9} xs={[0]} zs={[-0.6]} w={0.5} d={1.4} glow={1.2} />
      <pointLight position={[0.1, 2.6, -0.3]} intensity={7} distance={7} decay={1.5} color="#eef3e4" castShadow shadow-mapSize={[1024, 1024]} />
    </Stage>
  );
};
