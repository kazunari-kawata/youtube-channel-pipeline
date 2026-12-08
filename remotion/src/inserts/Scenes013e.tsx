/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（5）：貸し倉庫の130万ドル（2026-12-03 会話、F-124）。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   storage_97（郊外の貸し倉庫。低い平屋の棟に、同じ形の巻き上げ式の扉が並ぶ。番号・看板・文字なし。実在の施設に似せない）
 *     a 1997年秋の夜：扉の1つが腰の高さまで上がったまま、中は暗い（人物・車なし。止める）
 *     b 1997年秋の夕暮れ：上がった扉の前に後ろ向きに止めた古いピックアップ、荷台にふたを閉じた段ボールの箱（人物なし。止める）
 *     c 2000年の昼：並びを少し高い所から引いて（扉はすべて閉じている。人物・車なし。止める）
 *   colorado_house（コロラドの郊外の2階建ての家。れんが。実在の家に似せない。番地・表札・通りの名なし。遠くに雪をかぶった山並み）
 *     a 1998年冬の昼の外観（止める）  b 車寄せ：トレーラーに載せた小型のボート、大きな四輪駆動の車2台、オートバイ1台（人物なし。止める）
 *   insurer_office_00 a（2000年夏の調査会社の事務所の机：厚いファイル、手帳、コード付きの電話、窓の夏の光。FBI の部屋に見せない。人物なし。止める）
 *   town_house_00（2000年夏の、ノースカロライナの小さな町。家は特定できない形）
 *     a 通りから、木の影の中の平屋の家と、前に止めた無地のセダン（人物なし。止める）  b 玄関先：網戸の付いた扉とポーチの椅子2脚（人物なし。止める）
 * 実在の車名・会社のしるし・読める文字は入れない。持ち去る動き・道具は描かない（貸し倉庫は扉が上がっているだけ）。
 * チラつき対策：カメラはすべて止める。巻き上げ扉の段は太く少なく（明暗の差を小さく）。網戸は網の目を描かず、淡い灰色の半透明の面にする。
 * 細い棒（オートバイ・トレーラーの枠）は太めに。山並みは空の球の内側の稜線の壁（004 の MountainRing と同じ作り。円すいを並べない）
 */
import { Sedan90 } from "../lib/props/Sedan90";
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { BrickMaterial, CamKey, SceneProps, Stage } from "./Inserts";
import { Forest } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Car10, Ranch010, Sky010, Stops } from "./Scenes010b";
import { Sedan06 } from "./Scenes011b";
import { Pickup97 } from "./Scenes013a";
import { Phone97 } from "./Scenes013b";
import { concreteTex, LeafWood, PoleLamp } from "./Scenes013c";
import { CardBox } from "./Scenes013d";

type V3 = [number, number, number];
const SODIUM = "#ffa24a";
const rep = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};

/* ---------- 質感 ---------- */

/** 巻き上げ式の扉（横の段。段は太く少なく、明暗の差は小さく：細かい横の並びは画素と干渉する） */
const rollDoorTex = (tint: string) =>
  canvasTex(`rolldoor013e${tint}`, 64, 128, (c) => {
    c.fillStyle = tint; c.fillRect(0, 0, 64, 128);
    for (let y = 0; y < 128; y += 32) { c.fillStyle = "rgba(0,0,0,0.10)"; c.fillRect(0, y, 64, 6); c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, y + 6, 64, 4); }
  });
/** 塗った鉄板の壁（縦の目は太め・淡く） */
const panelTex = (tint: string) =>
  canvasTex(`panel013e${tint}`, 128, 64, (c) => {
    c.fillStyle = tint; c.fillRect(0, 0, 128, 64);
    for (let x = 0; x < 128; x += 64) { c.fillStyle = "rgba(0,0,0,0.07)"; c.fillRect(x, 0, 6, 64); }
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(60,50,40,${random(`pt${tint}${i}`) * 0.06})`; c.fillRect(random(`px${tint}${i}`) * 128, random(`py${tint}${i}`) * 64, 3, 5); }
  });
/** 砂利まじりの舗装 */
const gravelTex = () =>
  canvasTex("gravel013e", 256, 256, (c) => {
    c.fillStyle = "#7a766e"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3500; i++) { const v = 90 + Math.floor(random(`gv${i}`) * 80); c.fillStyle = `rgba(${v},${v - 4},${v - 10},0.35)`; c.fillRect(random(`gx${i}`) * 256, random(`gy${i}`) * 256, 2, 2); }
    for (let i = 0; i < 10; i++) { c.fillStyle = `rgba(40,38,34,${0.06 + random(`go${i}`) * 0.06})`; c.beginPath(); c.ellipse(random(`gox${i}`) * 256, random(`goy${i}`) * 256, 30, 16, 0, 0, Math.PI * 2); c.fill(); }
  });
/** 雪の積もった芝（白にうっすら影と、ところどころ枯れ草） */
const snowTex = () =>
  canvasTex("snow013e", 256, 256, (c) => {
    c.fillStyle = "#e6e9ee"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 1200; i++) { c.fillStyle = random(`sn${i}`) < 0.7 ? "rgba(170,182,200,0.18)" : "rgba(150,130,90,0.22)"; c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 3, 2); }
  });
/** 夏の芝 */
const lawnTex = () =>
  canvasTex("lawn013e", 256, 256, (c) => {
    c.fillStyle = "#6a7a40"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { c.fillStyle = random(`lw${i}`) < 0.5 ? "rgba(40,55,25,0.25)" : "rgba(160,170,90,0.2)"; c.fillRect(random(`lx${i}`) * 256, random(`ly${i}`) * 256, 2, 3); }
  });
/** 横張りの外壁（ポーチ。目は淡く太め） */
const sidingTex = (base: string) =>
  canvasTex(`siding013e-${base}`, 128, 128, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 32) { c.fillStyle = "rgba(0,0,0,0.08)"; c.fillRect(0, y, 128, 5); c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, y + 5, 128, 3); }
  });
/** 手帳（罫線と、読めない走り書きの線。数字は描かない） */
const notebookTex = () =>
  canvasTex("notebook013e", 256, 320, (c) => {
    c.fillStyle = "#f3efe2"; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = "rgba(120,150,190,0.45)"; c.lineWidth = 2;
    for (let y = 36; y < 320; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
    c.strokeStyle = "rgba(30,30,50,0.7)"; c.lineWidth = 3;
    for (let r = 0; r < 8; r++) {
      const y = 54 + r * 24;
      c.beginPath(); c.moveTo(20, y);
      for (let x = 20; x < 60 + random(`nb${r}`) * 150; x += 7) c.lineTo(x, y - 6 + (random(`nc${r}${x}`) - 0.5) * 7);
      c.stroke();
    }
  });

/* ---------- storage_97：郊外の貸し倉庫 ---------- */

type LookE = { sky: Stops; bg: string; hemi: [string, string, number]; sun: [string, number, V3]; exp: number; fog: number; lamp: number };
const LOOKS: Record<string, LookE> = {
  // 1997年秋の夜：ナトリウム灯1本と、棟の軒の小さな灯り
  night: { sky: [[0, "#3a3a4e"], [0.25, "#1a2034"], [1, "#0a0d18"]], bg: "#1a1e2a", hemi: ["#6a7898", "#14100c", 0.9], sun: ["#9aa6c4", 0.18, [30, 60, 40]], exp: 1.5, fog: 0.012, lamp: 1 },
  // 1997年秋の夕暮れ：西の空が残り、灯りは点いたばかり
  dusk: { sky: [[0, "#d9a58a"], [0.12, "#9b98b6"], [0.5, "#4d6496"], [1, "#1e2c58"]], bg: "#8e8aa0", hemi: ["#8e9cc0", "#2a241e", 0.95], sun: ["#f0a47e", 0.7, [-80, 10, 30]], exp: 1.25, fog: 0.006, lamp: 0.8 },
  // 2000年の昼
  day: { sky: [[0, "#dcdcd4"], [0.16, "#a9c1d9"], [1, "#5c86b6"]], bg: "#d2d6d6", hemi: ["#eef2f4", "#6a5a3e", 1.15], sun: ["#fff1d8", 2.2, [-50, 70, 60]], exp: 1.0, fog: 0.003, lamp: 0 },
};

const DOOR_W = 3.0, DOOR_H = 2.4, PITCH = 3.6, N_DOORS = 11, BODY_H = 2.9, BODY_D = 6;
const doorX = (i: number) => (i - (N_DOORS - 1) / 2) * PITCH;
/** 平屋の棟（前の面は +z、z=0）。open：上がった扉の番号と、上がった高さ（m。扉の下の端） */
const StorageBlock: React.FC<{ position: V3; rotY?: number; open?: { i: number; up: number } | null; tint: string; door: string; eave: number }> = ({ position, rotY = 0, open = null, tint, door, eave }) => {
  const L = N_DOORS * PITCH + 0.6;
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(panelTex(tint), L / 1.2, 1), roughness: 0.8 }), [L, tint]);
  const doorM = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(rollDoorTex(door), 1, 2), roughness: 0.55, metalness: 0.15 }), [door]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0c0c0e", roughness: 1 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, BODY_H / 2, -BODY_D / 2]} material={wall} castShadow receiveShadow><boxGeometry args={[L, BODY_H, BODY_D]} /></mesh>
      {/* 屋根（前へ 0.5m 張り出す。淡い色の鉄板） */}
      <mesh position={[0, BODY_H + 0.06, -BODY_D / 2 + 0.25]} castShadow><boxGeometry args={[L + 0.4, 0.12, BODY_D + 0.5]} /><meshStandardMaterial color="#9a9c9e" roughness={0.6} metalness={0.2} /></mesh>
      <mesh position={[0, BODY_H - 0.05, 0.47]}><boxGeometry args={[L + 0.4, 0.22, 0.06]} /><meshStandardMaterial color="#b8b4aa" roughness={0.6} /></mesh>
      {/* 扉（前の面から 3cm 前。F-001）。上がった扉は、上の段だけが残り、下の開いた所は暗い中 */}
      {Array.from({ length: N_DOORS }, (_, i) => {
        const x = doorX(i);
        const up = open && open.i === i ? open.up : 0;
        const h = DOOR_H - up;
        return (
          <group key={i} position={[x, 0, 0]}>
            <mesh position={[0, up + h / 2, 0.03]} material={doorM}><planeGeometry args={[DOOR_W, h]} /></mesh>
            {/* 扉の枠（太め） */}
            {[-1, 1].map((s) => <mesh key={s} position={[s * (DOOR_W / 2 + 0.06), DOOR_H / 2, 0.05]}><boxGeometry args={[0.12, DOOR_H + 0.1, 0.06]} /><meshStandardMaterial color="#7a7c80" roughness={0.6} /></mesh>)}
            <mesh position={[0, DOOR_H + 0.05, 0.05]}><boxGeometry args={[DOOR_W + 0.24, 0.12, 0.06]} /><meshStandardMaterial color="#7a7c80" roughness={0.6} /></mesh>
            {up > 0 ? (
              <group>
                <mesh position={[0, up / 2, 0.01]} material={dark}><planeGeometry args={[DOOR_W - 0.02, up]} /></mesh>
                {/* 中の床と奥の壁（ほとんど見えない暗さ） */}
                <mesh position={[0, up / 2, -BODY_D + 0.4]} material={dark}><planeGeometry args={[DOOR_W, up]} /></mesh>
              </group>
            ) : null}
          </group>
        );
      })}
      {/* 軒の小さな灯り（3つおき。光は eave の強さで） */}
      {eave > 0 ? [1, 4, 7].map((i) => (
        <group key={i} position={[doorX(i) + PITCH / 2, BODY_H - 0.35, 0.12]}>
          <mesh><boxGeometry args={[0.24, 0.12, 0.12]} /><meshStandardMaterial color="#333" emissive="#ffc78a" emissiveIntensity={1.2 * eave} /></mesh>
          <pointLight position={[0, -0.2, 0.6]} intensity={6 * eave} distance={7} decay={1.7} color="#ffc78a" />
        </group>
      )) : null}
    </group>
  );
};

export const InsertStorage013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, CamKey> = {
    // 夜：通路の手前の左から、上がった扉（i=7）へ。奥へ扉の列が続く
    a: { pos: [-4.5, 1.55, 11.5], target: [doorX(7), 1.0, 0], fov: 40 },
    // 夕暮れ：右前から、上がった扉と後ろ向きのピックアップ
    b: { pos: [13.5, 1.75, 10.5], target: [doorX(7), 1.0, 1.6], fov: 38 },
    // 昼：左前の高い所から、2列の棟と通路を引いて
    c: { pos: [-15, 7.5, 19], target: [3, 0.6, -5], fov: 44 },
  };
  const cam = cams[variant] ?? cams.a;
  const look = { a: LOOKS.night, b: LOOKS.dusk, c: LOOKS.day }[variant] ?? LOOKS.night;
  const open = variant === "a" ? { i: 7, up: 0.95 } : variant === "b" ? { i: 7, up: DOOR_H } : null;
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(gravelTex(), 60, 60), color: look.lamp ? "#8a8680" : "#b0aca4", roughness: 0.95 }), [look.lamp]);
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={look.lamp > 0 ? 0.4 : 0}>
      <Cam006 from={cam} to={cam} near={0.1} far={700} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow={variant === "c"} shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40} shadow-camera-right={40} shadow-camera-top={40} shadow-camera-bottom={-40} />
      <Sky010 stops={look.sky} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ground} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
      {/* 手前の棟（前は +z）と、通路を挟んだ奥の棟（前は -z 向きで背中を見せないよう、同じく +z 向きに後ろへずらす） */}
      <StorageBlock position={[0, 0, 0]} open={open} tint={variant === "c" ? "#c4bca8" : "#b4ac98"} door={variant === "c" ? "#8e9aa6" : "#7e8a96"} eave={look.lamp} />
      <StorageBlock position={[2, 0, -16]} tint="#bcb4a0" door="#86929e" eave={look.lamp * 0.6} />
      {/* ナトリウム灯（通路の手前。夜と夕暮れだけ点く） */}
      {/* 2026-12-03 静止画の確認：a で柱が画面の真ん中をふさいだので、左手前（画面の外）へ。光は通路の手前を照らす */}
      {look.lamp > 0 ? <PoleLamp position={[-9.5, 0, 8.5]} h={7} intensity={520 * look.lamp} color={SODIUM} armDir={1} /> : <PoleLamp position={[doorX(5), 0, 9]} h={7} intensity={0} color="#e8e2d6" armDir={-1} />}
      {/* 奥の林 */}
      <Forest seed={71} n={70} x={[-120, 120]} z={[-110, -40]} h={[11, 17]} color={look.lamp ? "#1a2018" : "#3a4a2c"} />
      <LeafWood seed={72} n={14} x={[24, 50]} z={[-30, 12]} h={[8, 12]} colors={look.lamp ? ["#2a3324", "#24301e"] : ["#6a7a44", "#58663a", "#7a8650"]} />
      {/* b：後ろ向きに止めた古いピックアップ（前は +z）と、荷台の段ボールの箱。上がった扉の中に箱2つ */}
      {variant === "b" ? (
        <group>
          <Pickup97 position={[doorX(7), 0, 3.6]} rotationY={-Math.PI / 2} color="#5a5248" />
          <CardBox position={[doorX(7) - 0.35, 0.735, 1.9]} rotY={0.1} />
          <CardBox position={[doorX(7) + 0.32, 0.735, 2.1]} rotY={-0.15} />
          <CardBox position={[doorX(7) - 0.02, 1.075, 2.0]} rotY={0.05} size={[0.5, 0.3, 0.4]} />
          <CardBox position={[doorX(7) - 0.6, 0, -1.6]} rotY={0.2} />
          <CardBox position={[doorX(7) + 0.7, 0, -2.4]} rotY={-0.1} />
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- colorado_house：コロラドの郊外の家（1998年冬） ---------- */

/** 遠くの山並み（空の球の内側、半径 190m の輪の壁に稜線を作る。上の方は雪。004 の MountainRing と同じ作り） */
const Mountains: React.FC = () => {
  const geo = useMemo(() => {
    const R = 190, N = 260, A0 = -1.9, A1 = 1.9;
    const ridge = (a: number) => Math.max(10, 30 + 12 * Math.sin(2.7 * a + 0.9) + 8 * Math.sin(6.9 * a + 0.3) + 4 * Math.sin(14.1 * a + 2.2) + 2 * Math.sin(31 * a));
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const rock = new THREE.Color("#6a7484"), snow = new THREE.Color("#e4e8ee");
    for (let i = 0; i <= N; i++) {
      const a = A0 + ((A1 - A0) * i) / N;
      const x = R * Math.sin(a), z = -R * Math.cos(a);
      const h = ridge(a);
      const t = Math.min(9, Math.max(0, (h - 28) * 0.8));
      for (const [y, c] of [[0, rock], [h - t - 0.15, rock], [h - t, snow], [h, snow]] as [number, THREE.Color][]) { pos.push(x, y, z); col.push(c.r, c.g, c.b); }
    }
    for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) { const a = i * 4 + k, b = a + 1, c = (i + 1) * 4 + k, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  return <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.DoubleSide} fog /></mesh>;
};

/** 切妻の屋根（棟は x に沿う。幅 len、奥行き d、高さ h） */
const Gable: React.FC<{ position: V3; len: number; d: number; h: number; color: string }> = ({ position, len, d, h, color }) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-d / 2 - 0.4, 0); s.lineTo(0, h); s.lineTo(d / 2 + 0.4, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: len + 0.6, bevelEnabled: false });
    g.translate(0, 0, -(len + 0.6) / 2);
    g.rotateY(Math.PI / 2);
    return g;
  }, [len, d, h]);
  return <mesh geometry={geo} position={position} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.9} /></mesh>;
};

/** 白い枠の窓（前の面から少し前。ガラスは暗い青灰） */
const Win: React.FC<{ position: V3; w?: number; h?: number }> = ({ position, w = 1.1, h = 1.4 }) => (
  <group position={position}>
    <mesh position={[0, 0, 0.02]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#3a4654" roughness={0.25} metalness={0.3} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * (w / 2 + 0.05), 0, 0.05]}><boxGeometry args={[0.1, h + 0.2, 0.07]} /><meshStandardMaterial color="#ecebe6" roughness={0.6} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * (h / 2 + 0.05), 0.05]}><boxGeometry args={[w + 0.2, 0.1, 0.07]} /><meshStandardMaterial color="#ecebe6" roughness={0.6} /></mesh>)}
    <mesh position={[0, 0, 0.05]}><boxGeometry args={[w, 0.06, 0.05]} /><meshStandardMaterial color="#ecebe6" roughness={0.6} /></mesh>
  </group>
);

/** 2階建ての家（前は +z。母屋 x -6〜5、右に車庫 x 5〜10.5） */
const ColoradoHome: React.FC = () => (
  <group>
    {/* 母屋（れんが） */}
    <mesh position={[-0.5, 2.9, 0]} castShadow receiveShadow><boxGeometry args={[11, 5.8, 8]} /><BrickMaterial w={11} h={5.8} tint="#a8786a" /></mesh>
    <Gable position={[-0.5, 5.8, 0]} len={11} d={8} h={2.3} color="#5a5a5e" />
    {/* 車庫（平屋、横張りの外壁） */}
    <mesh position={[7.75, 1.5, 0.5]} castShadow receiveShadow><boxGeometry args={[5.5, 3.0, 7]} /><meshStandardMaterial color="#cfc6b4" roughness={0.9} /></mesh>
    <Gable position={[7.75, 3.0, 0.5]} len={5.5} d={7} h={1.4} color="#5a5a5e" />
    {/* 車庫の扉（白。段は2本だけ） */}
    <mesh position={[7.75, 1.15, 4.03]}><planeGeometry args={[4.6, 2.3]} /><meshStandardMaterial color="#e8e6e0" roughness={0.6} /></mesh>
    {[0.55, 1.3].map((y) => <mesh key={y} position={[7.75, y, 4.05]}><boxGeometry args={[4.6, 0.05, 0.02]} /><meshStandardMaterial color="#c8c6c0" /></mesh>)}
    {/* 窓と玄関（母屋の前の面 z=4） */}
    {[-4.2, -1.8].map((x) => <Win key={x} position={[x, 1.6, 4.0]} />)}
    {[-4.2, -0.5, 3.1].map((x) => <Win key={`u${x}`} position={[x, 4.3, 4.0]} />)}
    <group position={[1.3, 0, 4.0]}>
      <mesh position={[0, 1.1, 0.03]}><planeGeometry args={[1.0, 2.2]} /><meshStandardMaterial color="#5a3e2e" roughness={0.6} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.58, 1.15, 0.06]}><boxGeometry args={[0.14, 2.4, 0.08]} /><meshStandardMaterial color="#ecebe6" roughness={0.6} /></mesh>)}
      <mesh position={[0, 2.38, 0.06]}><boxGeometry args={[1.3, 0.14, 0.08]} /><meshStandardMaterial color="#ecebe6" roughness={0.6} /></mesh>
      {/* 玄関の小さな階段 */}
      <mesh position={[0, 0.1, 0.55]} receiveShadow><boxGeometry args={[1.6, 0.2, 1.0]} /><meshStandardMaterial color="#b8b2a6" roughness={0.9} /></mesh>
    </group>
    {/* 煙突（れんが） */}
    <mesh position={[-4.6, 7.0, -1.5]} castShadow><boxGeometry args={[0.8, 2.6, 0.8]} /><BrickMaterial w={0.8} h={2.6} tint="#9a6a5c" /></mesh>
  </group>
);

/** 針葉樹（細長い円すいを3段。山の稜線ではなく庭の木なので形はこれでよい） */
const Spruce: React.FC<{ position: V3; h: number }> = ({ position, h }) => (
  <group position={position}>
    <mesh position={[0, h * 0.08, 0]}><cylinderGeometry args={[0.12, 0.16, h * 0.16, 8]} /><meshStandardMaterial color="#4a3a2a" roughness={0.9} /></mesh>
    {[0, 1, 2].map((k) => (
      <mesh key={k} position={[0, h * (0.32 + k * 0.22), 0]} castShadow><coneGeometry args={[h * (0.26 - k * 0.06), h * 0.42, 10]} /><meshStandardMaterial color={k === 2 ? "#3e5240" : "#34483a"} roughness={0.95} /></mesh>
    ))}
  </group>
);
/** 葉の落ちた広葉樹（幹と太めの枝だけ） */
const BareTree: React.FC<{ position: V3; h: number; seed: number }> = ({ position, h, seed }) => (
  <group position={position}>
    <mesh position={[0, h * 0.35, 0]} castShadow><cylinderGeometry args={[0.1, 0.18, h * 0.7, 8]} /><meshStandardMaterial color="#5a4a3c" roughness={0.9} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2 + random(`bt${seed}${k}`);
      return (
        <mesh key={k} position={[Math.cos(a) * h * 0.14, h * (0.62 + random(`bh${seed}${k}`) * 0.12), Math.sin(a) * h * 0.14]} rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]} castShadow>
          <cylinderGeometry args={[0.04, 0.07, h * 0.42, 6]} /><meshStandardMaterial color="#5a4a3c" roughness={0.9} />
        </mesh>
      );
    })}
  </group>
);

/** トレーラーに載せた小型のボート（前は -z。船名・文字なし） */
const BoatOnTrailer: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-1.0, 2.6); s.lineTo(1.0, 2.6); s.lineTo(1.05, -1.2); s.quadraticCurveTo(0.9, -2.4, 0, -3.0); s.quadraticCurveTo(-0.9, -2.4, -1.05, -1.2); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.85, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 });
    g.rotateX(Math.PI / 2);
    g.translate(0, 0.85, 0);
    return g;
  }, []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* トレーラー：2本の太い枠、車輪2つ、引く棒 */}
      {[-0.7, 0.7].map((x) => <mesh key={x} position={[x, 0.42, -0.2]} castShadow><boxGeometry args={[0.14, 0.14, 5.4]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} /></mesh>)}
      {[-0.95, 0.95].map((x) => <mesh key={`w${x}`} position={[x, 0.32, 0.4]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.32, 0.32, 0.2, 18]} /><meshStandardMaterial color="#1c1c1e" roughness={0.8} /></mesh>)}
      <mesh position={[0, 0.42, -3.4]} castShadow><boxGeometry args={[0.14, 0.14, 1.6]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} /></mesh>
      <mesh position={[0, 0.25, -4.1]}><boxGeometry args={[0.1, 0.4, 0.1]} /><meshStandardMaterial color="#3a3c40" /></mesh>
      {/* 船体（白、青い帯）と、低い風よけ */}
      <group position={[0, 0.5, 0]}>
        <mesh geometry={hull} castShadow receiveShadow><meshStandardMaterial color="#eceae4" roughness={0.45} /></mesh>
        <mesh position={[0, 0.55, -0.4]}><boxGeometry args={[2.24, 0.16, 4.6]} /><meshStandardMaterial color="#2e5a8a" roughness={0.5} /></mesh>
        <mesh position={[0, 1.0, -0.6]} rotation={[-0.5, 0, 0]}><boxGeometry args={[1.7, 0.36, 0.05]} /><meshStandardMaterial color="#5a6a78" roughness={0.2} metalness={0.3} transparent opacity={0.75} /></mesh>
        {/* 船外機（後ろ） */}
        <mesh position={[0, 0.55, 2.85]} castShadow><boxGeometry args={[0.42, 0.9, 0.5]} /><meshStandardMaterial color="#2a2a2e" roughness={0.6} /></mesh>
      </group>
    </group>
  );
};

/** オートバイ（前は +x。太めの部品で。文字・ロゴなし） */
const Motorcycle: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1a1c", roughness: 0.6 }), []);
  const chrome = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a9ca0", roughness: 0.35, metalness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-0.75, 0.75].map((x) => <mesh key={x} position={[x, 0.34, 0]} material={black} castShadow><torusGeometry args={[0.28, 0.08, 10, 24]} /></mesh>)}
      <mesh position={[0, 0.62, 0]} material={chrome} castShadow><boxGeometry args={[1.0, 0.18, 0.18]} /></mesh>
      <mesh position={[0.18, 0.82, 0]} castShadow><boxGeometry args={[0.5, 0.24, 0.32]} /><meshStandardMaterial color="#6a1e1e" roughness={0.4} /></mesh>
      <mesh position={[-0.32, 0.84, 0]} material={black}><boxGeometry args={[0.6, 0.1, 0.3]} /></mesh>
      <mesh position={[0.62, 0.78, 0]} rotation={[0, 0, -0.45]} material={chrome}><boxGeometry args={[0.08, 0.7, 0.08]} /></mesh>
      <mesh position={[0.72, 1.12, 0]} material={chrome}><boxGeometry args={[0.06, 0.06, 0.8]} /></mesh>
      <mesh position={[0, 0.42, 0.14]} material={chrome}><boxGeometry args={[0.36, 0.3, 0.14]} /></mesh>
    </group>
  );
};

export const InsertColoradoHouse013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, CamKey> = {
    // 冬の昼：通りの向かいの左から、家と奥の山並み（止める）
    a: { pos: [-11, 1.7, 24], target: [1.0, 3.6, 0], fov: 40 },
    // 車寄せ：通りから右寄りに、ボートと車2台・オートバイ（止める）
    b: { pos: [-1.5, 1.6, 23], target: [9.5, 1.0, 8.5], fov: 38 },
  };
  const cam = cams[variant] ?? cams.a;
  const snow = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(snowTex(), 50, 50), roughness: 0.9 }), []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 3, 4), color: "#c8c6c0", roughness: 0.85 }), []);
  const sky: Stops = [[0, "#e8eef4"], [0.16, "#b8cde2"], [1, "#5a86b8"]];
  return (
    <Stage fog={0.0035} exposure={1.0} bloom={0} bg="#dfe6ec" hemi={["#f0f4f8", "#7a7468", 1.1]}>
      <Cam006 from={cam} to={cam} near={0.1} far={700} />
      <Sky010 stops={sky} />
      <directionalLight position={[-40, 45, 50]} intensity={2.0} color="#fff6e8" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <Mountains />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={snow} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      {/* 車寄せ（除雪したコンクリート）と、手前の通り（番地・通りの名なし） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[7.75, 0.02, 10.5]} material={concrete} receiveShadow><planeGeometry args={[5.4, 13]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 19.5]} receiveShadow><planeGeometry args={[200, 7]} /><meshStandardMaterial color="#6a6a6c" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.3, 0.025, 10]} receiveShadow><planeGeometry args={[1.2, 11]} /><meshStandardMaterial color="#b4b0a8" roughness={0.9} /></mesh>
      <ColoradoHome />
      {/* 庭の木：針葉樹と葉の落ちた木。となりの家は遠く、形だけ */}
      <Spruce position={[-8.5, 0, 6]} h={7} />
      <Spruce position={[-10, 0, 1]} h={8.5} />
      <BareTree position={[3.5, 0, 9]} h={6} seed={1} />
      <BareTree position={[-4, 0, 11]} h={5} seed={2} />
      <Ranch010 position={[-30, 0, -2]} color="#b8ad98" roof="#5a5654" />
      <Ranch010 position={[30, 0, -4]} color="#c4b8a2" roof="#5a5654" />
      <Spruce position={[22, 0, -14]} h={9} />
      <Spruce position={[-22, 0, -16]} h={10} />
      {variant === "b" ? (
        <group>
          {/* 2026-12-03 静止画の確認：ボートが車の陰に隠れたので、車寄せの右の雪の上へ出し、横向きに */}
          <Car10 position={[6.4, 0, 8.2]} rotationY={Math.PI / 2} color="#2e3a4a" kind="suv" />
          <Car10 position={[8.9, 0, 8.8]} rotationY={Math.PI / 2 + 0.03} color="#6a6e66" kind="suv" />
          <BoatOnTrailer position={[14.6, 0, 12.6]} rotY={-1.25} />
          <Motorcycle position={[7.6, 0, 13.6]} rotY={-0.35} />
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- insurer_office_00：2000年夏の調査会社の事務所の机 ---------- */

export const InsertInsurerOffice013: React.FC<SceneProps> = () => {
  const cam: CamKey = { pos: [0.95, 1.32, 1.05], target: [-0.05, 0.78, -0.2], fov: 40 };
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e5038", roughness: 0.55 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d2c4", roughness: 0.95 }), []);
  const DESK = 0.76;
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#c8c4ba" hemi={["#f2f0ea", "#5a5246", 0.9]}>
      <Cam006 from={cam} to={cam} near={0.02} far={40} />
      {/* 窓（左の壁。夏の光。外は明るい面だけ）からの光 */}
      <directionalLight position={[-6, 4.5, 1.5]} intensity={1.8} color="#fff0d8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#5a5048" roughness={1} /></mesh>
      <mesh position={[0, 1.4, -1.6]} material={wall} receiveShadow><planeGeometry args={[6, 2.8]} /></mesh>
      <group position={[-1.8, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.4, 0]} material={wall}><planeGeometry args={[6, 2.8]} /></mesh>
        <mesh position={[0.2, 1.55, 0.02]}><planeGeometry args={[1.6, 1.2]} /><meshStandardMaterial color="#000" emissive="#f4efe2" emissiveIntensity={1.1} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[0.2 + s * 0.83, 1.55, 0.05]}><boxGeometry args={[0.08, 1.3, 0.06]} /><meshStandardMaterial color="#e8e4da" roughness={0.6} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0.2, 1.55 + s * 0.63, 0.05]}><boxGeometry args={[1.74, 0.08, 0.06]} /><meshStandardMaterial color="#e8e4da" roughness={0.6} /></mesh>)}
      </group>
      {/* 机 */}
      <mesh position={[0, DESK, -0.3]} material={wood} castShadow receiveShadow><boxGeometry args={[1.6, 0.04, 0.8]} /></mesh>
      <mesh position={[0.55, DESK / 2, -0.3]} material={wood}><boxGeometry args={[0.45, DESK - 0.02, 0.74]} /></mesh>
      <mesh position={[-0.76, DESK / 2, -0.3]} material={wood}><boxGeometry args={[0.04, DESK - 0.02, 0.74]} /></mesh>
      {/* 厚いファイル（ふたを閉じた束。背の文字なし）、手帳、コード付きの電話、ボールペン */}
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[-0.38 + k * 0.01, DESK + 0.035 + k * 0.07, -0.42 + k * 0.012]} rotation={[0, 0.06 - k * 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.34, 0.065, 0.26]} /><meshStandardMaterial color={["#c8a870", "#5a6e8a", "#b8a27a"][k]} roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0.02, DESK + 0.022, -0.15]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow><planeGeometry args={[0.17, 0.22]} /><meshStandardMaterial map={notebookTex()} roughness={0.95} /></mesh>
      <mesh position={[0.1, DESK + 0.027, -0.14]} rotation={[0, -0.7, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.14, 8]} /><meshStandardMaterial color="#1e2a4a" roughness={0.4} /></mesh>
      <Phone97 position={[0.42, DESK + 0.02, -0.5]} rotY={-0.4} />
    </Stage>
  );
};

/* ---------- town_house_00：2000年夏の、ノースカロライナの小さな町 ---------- */

/** ポーチの椅子（白い木の椅子。背もたれは板3枚） */
const PorchChair: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ecebe4", roughness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.44, 0]} material={m} castShadow><boxGeometry args={[0.52, 0.05, 0.5]} /></mesh>
      {[-0.16, 0, 0.16].map((x) => <mesh key={x} position={[x, 0.78, -0.23]} material={m} castShadow><boxGeometry args={[0.12, 0.62, 0.03]} /></mesh>)}
      <mesh position={[0, 1.08, -0.23]} material={m}><boxGeometry args={[0.56, 0.06, 0.04]} /></mesh>
      {[[-0.23, -0.22], [0.23, -0.22], [-0.23, 0.22], [0.23, 0.22]].map(([x, z], k) => <mesh key={k} position={[x, 0.22, z]} material={m}><boxGeometry args={[0.05, 0.44, 0.05]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`a${s}`} position={[s * 0.27, 0.64, 0]} material={m}><boxGeometry args={[0.05, 0.05, 0.5]} /></mesh>)}
    </group>
  );
};

export const InsertTownHouse013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const sky: Stops = [[0, "#ecdfc8"], [0.15, "#c4d0dc"], [1, "#6e92bc"]];
  if (variant === "b") {
    // 玄関先：網戸の付いた扉とポーチの椅子2脚（斜め前から。止める）
    const cb: CamKey = { pos: [2.4, 1.45, 4.4], target: [-0.2, 1.05, 0], fov: 42 };
    const siding = new THREE.MeshStandardMaterial({ map: rep(sidingTex("#e2dccc"), 3, 1.4), roughness: 0.9 });
    return (
      <Stage fog={0.006} exposure={1.05} bloom={0} bg="#d0d4d2" hemi={["#f2f2ec", "#6a5e48", 1.0]}>
        <Cam006 from={cb} to={cb} near={0.05} far={200} />
        <Sky010 stops={sky} />
        <directionalLight position={[18, 22, 16]} intensity={2.0} color="#fff0d6" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
        {/* 前の壁（横張り）、ポーチの床と屋根、柱 */}
        <mesh position={[0, 1.6, 0]} material={siding} receiveShadow><planeGeometry args={[7, 3.2]} /></mesh>
        <mesh position={[0, 0.15, 1.3]} castShadow receiveShadow><boxGeometry args={[7, 0.3, 2.6]} /><meshStandardMaterial color="#8a7a66" roughness={0.85} /></mesh>
        <mesh position={[0, 2.85, 1.35]} castShadow><boxGeometry args={[7.2, 0.12, 2.8]} /><meshStandardMaterial color="#ecebe4" roughness={0.7} /></mesh>
        {[-3.2, 3.2].map((x) => <mesh key={x} position={[x, 1.55, 2.45]} castShadow><boxGeometry args={[0.16, 2.6, 0.16]} /><meshStandardMaterial color="#ecebe4" roughness={0.7} /></mesh>)}
        {/* 玄関の扉（木）と、その前の網戸（白い枠と、淡い灰色の半透明の面。網の目は描かない） */}
        <group position={[-0.4, 0.3, 0.02]}>
          <mesh position={[0, 1.05, 0.01]}><planeGeometry args={[0.95, 2.1]} /><meshStandardMaterial color="#6a4a34" roughness={0.6} /></mesh>
          <group position={[0, 0, 0.12]}>
            {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, 1.07, 0]} castShadow><boxGeometry args={[0.07, 2.16, 0.05]} /><meshStandardMaterial color="#f0efe8" roughness={0.6} /></mesh>)}
            {[0.02, 1.05, 2.12].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.07, 0.07, 0.05]} /><meshStandardMaterial color="#f0efe8" roughness={0.6} /></mesh>)}
            <mesh position={[0, 1.07, -0.005]}><planeGeometry args={[0.94, 2.06]} /><meshStandardMaterial color="#5a5e62" roughness={0.9} transparent opacity={0.35} /></mesh>
          </group>
        </group>
        {/* 窓（右）、ポーチの椅子2脚と小さな台、鉢植え */}
        <group position={[1.9, 1.6, 0.02]}>
          <mesh><planeGeometry args={[1.1, 1.3]} /><meshStandardMaterial color="#7a8694" roughness={0.2} metalness={0.2} /></mesh>
          {/* 窓の内側のカーテン（真っ黒な画面に見えないように） */}
          {[-1, 1].map((s) => <mesh key={`cu${s}`} position={[s * 0.4, 0.02, 0.005]}><planeGeometry args={[0.26, 1.24]} /><meshStandardMaterial color="#d8cdb4" roughness={0.9} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.6, 0, 0.03]}><boxGeometry args={[0.1, 1.45, 0.05]} /><meshStandardMaterial color="#f0efe8" roughness={0.6} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * 0.7, 0.03]}><boxGeometry args={[1.3, 0.1, 0.05]} /><meshStandardMaterial color="#f0efe8" roughness={0.6} /></mesh>)}
        </group>
        <PorchChair position={[1.3, 0.3, 1.2]} rotY={-0.25} />
        <PorchChair position={[2.6, 0.3, 1.15]} rotY={-0.5} />
        <mesh position={[1.95, 0.55, 1.45]} castShadow><boxGeometry args={[0.4, 0.5, 0.4]} /><meshStandardMaterial color="#ecebe4" roughness={0.6} /></mesh>
        <group position={[-1.6, 0.3, 1.0]}>
          <mesh position={[0, 0.2, 0]} castShadow><cylinderGeometry args={[0.2, 0.16, 0.4, 14]} /><meshStandardMaterial color="#9a5a3a" roughness={0.8} /></mesh>
          <mesh position={[0, 0.55, 0]} castShadow><sphereGeometry args={[0.32, 12, 10]} /><meshStandardMaterial color="#4a6a34" roughness={0.95} /></mesh>
        </group>
        {/* 前庭の芝と木（木漏れ日の影） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} receiveShadow><planeGeometry args={[60, 20]} /><meshStandardMaterial map={rep(lawnTex(), 20, 8)} roughness={1} /></mesh>
        <LeafWood seed={81} n={6} x={[6, 14]} z={[4, 12]} h={[8, 11]} colors={["#5a6a38", "#6a7a44"]} />
      </Stage>
    );
  }
  // 通りから：木の影の中の平屋の家と、前に止めた無地のセダン（止める）
  const cam: CamKey = { pos: [-13, 1.7, 15], target: [1.5, 1.4, -4], fov: 40 };
  const lawnClear = (x: number, z: number) => Math.abs(x) < 10 && z > -14 && z < 8;
  return (
    <Stage fog={0.008} exposure={1.0} bloom={0} bg="#c8c8c0" hemi={["#eef0ec", "#5a5244", 1.0]}>
      <Cam006 from={cam} to={cam} near={0.1} far={700} />
      <Sky010 stops={sky} />
      <directionalLight position={[40, 50, 30]} intensity={2.1} color="#fff0d6" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-35} shadow-camera-right={35} shadow-camera-top={35} shadow-camera-bottom={-35} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial map={rep(lawnTex(), 100, 100)} roughness={1} /></mesh>
      {/* 道（x に沿う） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 6.5]} receiveShadow><planeGeometry args={[200, 6.5]} /><meshStandardMaterial color="#6e6e70" roughness={0.9} /></mesh>
      {/* 平屋の家（前は +z）と、家の前の小道 */}
      <Ranch010 position={[0, 0, -8]} color="#d4ccb8" roof="#5a524a" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.8, 0.025, 0.2]} receiveShadow><planeGeometry args={[1.1, 7.8]} /><meshStandardMaterial color="#b8b2a6" roughness={0.9} /></mesh>
      {/* 家の前の道ばたに止めた無地のセダン（車名・ナンバーなし） */}
      <Sedan90 position={[1.5, 0, 4.6]} rotationY={0.01} color="#5a5e66" />
      <LeafWood seed={82} n={36} x={[-40, 40]} z={[-40, -2]} h={[9, 14]} colors={["#6a7a44", "#58663a", "#4a5a34", "#7a8650"]} avoid={lawnClear} />
      <LeafWood seed={83} n={10} x={[-30, 30]} z={[11, 30]} h={[9, 13]} colors={["#6a7a44", "#58663a"]} avoid={(x, z) => Math.hypot(x + 13, z - 15) < 12} />
      <Ranch010 position={[-26, 0, -10]} color="#bcb09c" roof="#5a524a" />
      <Ranch010 position={[26, 0, -9]} color="#c8bca6" roof="#5a524a" />
      <Forest seed={84} n={50} x={[-150, 150]} z={[-150, -60]} h={[12, 18]} color="#2e3a26" />
    </Stage>
  );
};
