/**
 * 010 偽装誘拐（2016年）のイメージ映像（4）：家の中、救急車、作り話の部屋、録画の部屋。
 * 一覧と角度は episodes/010-papini/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   home_2016（2016年のレディングの郊外の家の中。窓の外は見せない：カーテン・ブラインド・扉のすき間の光だけ。人物・子ども・家族の写真は描かない）
 *     f 夕方の居間を部屋の隅から低く。テーブルと、だれも座っていないソファ（倒れた家具・割れたガラスは置かない）
 *     b 夕方、明かりの消えた静かな居間を戸口から      g 夕方、少し開いたままの玄関の扉を内側から（外は光だけ）
 *     a 昼の居間のテーブルに、包みかけの贈り物（包装紙・リボン・はさみ）
 *     d 台所のカウンターの黒い携帯電話。画面がふっと光る（文字は読めない）   j 夕方の台所のカウンターの家の電話（受話器とボタンの形だけ）
 *     h 昼の玄関の、コート掛けと運動靴の棚（1足分だけ空いている）   k 昼の居間の窓の新しいブラインド（カメラは止める）
 *     e 2025年、窓辺の小さなテーブルの閉じた本（表紙に文字・絵なし。別の部屋）
 *   ambulance_2016（白い箱形の救急車。文字・しるし・番号なし。警光灯は消えた灰色。赤い灯りは点けない）
 *     c 夜明け前の高速道路の路肩に止まった救急車を遠くから（I-5 の場面）   a 夜明け前、病院の救急の入口のひさしの下に止まった救急車
 *     b 救急車の中を後ろの扉から。人のいない担架と、座席に置いた小さな録音機
 *   story_closet（彼女の話の部屋。窓は板でふさがれ、クローゼットに天井へ伸びる金属の棒。鎖・ケーブル・拳銃は描かない。人物なし）
 *     a 暗い部屋の、少し開いたクローゼット   b 昼の光の入る同じ形の部屋の、開いたクローゼット（元交際相手の家の部屋）
 *     c 暗い部屋の、板でふさがれた窓（すき間から細い光。カメラは止める）   d 閉じた扉を内側から。扉の下からもれる光
 *     e 暗い部屋の机の上の、黒い革の手袋と布のマスク
 *   costa_window d（昼の同じ部屋の、3枚の板が打ち付けられた窓。すき間から細い昼の光。カメラは止める）
 *   video_wall（白い壁の前の、人のいない机と椅子。三脚のビデオカメラ。画面・文字なし。録画の赤い灯りは点けない）
 *     a 三脚のカメラを斜め後ろから   b 同じ部屋を横から。窓の外は夜明け前の青
 * チラつき対策：カメラはゆっくり寄るだけ。ブラインドの羽根・板のすき間・画面の細い線が映る角度はカメラを止める。細い棒は太めにする。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { OfficeChair } from "./Scenes010a";
import { Smartphone, Sky010, Stops } from "./Scenes010b";
import { Farmland, Highway, InsertCostaWindow010, PREDAWN, Semi010, Windbreak } from "./Scenes010c";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);

/* ---------- 共通の小物 ---------- */

/** 板（壁・床・天井）。前が +z の面を、position・rotation で置く */
const Panel: React.FC<{ position: V3; rotation?: V3; w: number; h: number; color: string; rough?: number }> = ({ position, rotation = [0, 0, 0], w, h, color, rough = 0.95 }) => (
  <mesh position={position} rotation={rotation} receiveShadow>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial color={color} roughness={rough} />
  </mesh>
);

/** 光る窓（外は見せない：光る板だけ）。前が +z。curtain：薄いレースと両わきの厚いカーテン、blinds：閉じたブラインド、none：枠だけ */
const LitWindow: React.FC<{ position: V3; rotY?: number; w?: number; h?: number; glow: number; tint: string; dress: "curtain" | "blinds" | "none"; frame?: string; drape?: string }> = ({
  position, rotY = 0, w = 1.5, h = 1.3, glow, tint, dress, frame = "#efebe2", drape = "#8a7a64",
}) => {
  const n = Math.round(h / 0.075);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* ガラスは壁より前に出す（壁の後ろに置くと壁に隠れる） */}
      <mesh position={[0, 0, 0.0]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#000" emissive={tint} emissiveIntensity={glow} /></mesh>
      {/* 窓枠（太め）と窓台 */}
      {[[0, h / 2 + 0.04, w + 0.16, 0.08], [0, -h / 2 - 0.04, w + 0.16, 0.08]].map(([x, y, ww, hh], k) => (
        <mesh key={k} position={[x, y, 0.01]}><boxGeometry args={[ww, hh, 0.05]} /><meshStandardMaterial color={frame} roughness={0.6} /></mesh>
      ))}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * (w / 2 + 0.04), 0, 0.01]}><boxGeometry args={[0.08, h + 0.16, 0.05]} /><meshStandardMaterial color={frame} roughness={0.6} /></mesh>
      ))}
      <mesh position={[0, -h / 2 - 0.09, 0.06]}><boxGeometry args={[w + 0.3, 0.035, 0.16]} /><meshStandardMaterial color={frame} roughness={0.6} /></mesh>
      {dress === "blinds"
        ? Array.from({ length: n }, (_, k) => (
            <mesh key={k} position={[0, -h / 2 + 0.04 + k * 0.075, 0.04]} rotation={[0.25, 0, 0]}>
              <planeGeometry args={[w - 0.02, 0.072]} />
              <meshStandardMaterial color="#e6e0d2" roughness={0.7} emissive={tint} emissiveIntensity={glow * 0.14} side={THREE.DoubleSide} />
            </mesh>
          ))
        : null}
      {dress === "blinds" ? <mesh position={[0, h / 2 + 0.02, 0.06]}><boxGeometry args={[w + 0.04, 0.06, 0.07]} /><meshStandardMaterial color="#e6e0d2" roughness={0.6} /></mesh> : null}
      {dress === "curtain" ? (
        <group>
          {/* 薄いレース（光を通す） */}
          <mesh position={[0, 0.02, 0.05]}><planeGeometry args={[w + 0.1, h + 0.25]} /><meshStandardMaterial color="#f4f0e8" emissive={tint} emissiveIntensity={glow * 0.55} transparent opacity={0.72} roughness={0.9} /></mesh>
          {/* 両わきの厚いカーテン（ひだは太い3本ずつ） */}
          {[-1, 1].map((sd) =>
            [0, 1, 2].map((k) => (
              <mesh key={`${sd}${k}`} position={[sd * (w / 2 + 0.05 + k * 0.1), 0.0, 0.09 + (k % 2) * 0.025]} castShadow>
                <boxGeometry args={[0.12, h + 0.55, 0.04]} />
                <meshStandardMaterial color={drape} roughness={0.95} />
              </mesh>
            )),
          )}
          <mesh position={[0, h / 2 + 0.24, 0.12]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.016, 0.016, w + 0.9, 10]} /><meshStandardMaterial color="#5a4e42" roughness={0.5} metalness={0.4} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

/** 部屋の扉（白い4枚の羽目板、取っ手）。蝶番は左の端（原点）。open は内へ開く角度（rad）。前が +z */
const PanelDoor: React.FC<{ position: V3; rotY?: number; open?: number; w?: number; h?: number; color?: string }> = ({ position, rotY = 0, open = 0, w = 0.9, h = 2.03, color = "#ece8de" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <group rotation={[0, open, 0]}>
      <mesh position={[w / 2, h / 2, 0]} castShadow><boxGeometry args={[w, h, 0.04]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
      {[[0.25, 0.55], [0.25, 1.45]].map(([fy, cy], k) =>
        [0.26, 0.64].map((cx) => (
          <mesh key={`${k}${cx}`} position={[cx * w / 0.9, cy * h / 2.03, 0.024]}><boxGeometry args={[0.28, k ? 0.62 : 0.68, 0.012]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
        )),
      )}
      {/* 取っ手（真ちゅう色の丸い握り） */}
      <mesh position={[w - 0.08, 0.98, 0.05]}><sphereGeometry args={[0.03, 14, 10]} /><meshStandardMaterial color="#b49a62" roughness={0.3} metalness={0.7} /></mesh>
      <mesh position={[w - 0.08, 0.98, 0.032]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.025, 0.025, 0.012, 14]} /><meshStandardMaterial color="#b49a62" roughness={0.3} metalness={0.7} /></mesh>
    </group>
  </group>
);

/** 壁に開けた戸口（壁を3枚に分ける）。壁は x0〜x1 の幅、戸口の左の端が dx、幅 dw、高さ dh。前が +z */
const WallWithDoor: React.FC<{ position: V3; rotY?: number; x0: number; x1: number; h: number; dx: number; dw?: number; dh?: number; color: string }> = ({ position, rotY = 0, x0, x1, h, dx, dw = 0.92, dh = 2.06, color }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <Panel position={[(x0 + dx) / 2, h / 2, 0]} w={dx - x0} h={h} color={color} />
    <Panel position={[(dx + dw + x1) / 2, h / 2, 0]} w={x1 - dx - dw} h={h} color={color} />
    <Panel position={[dx + dw / 2, (dh + h) / 2, 0]} w={dw} h={h - dh} color={color} />
    {/* 戸口の枠（白い縁取り、壁より 2cm 前）と、戸口の厚み */}
    {[dx - 0.04, dx + dw + 0.04].map((x) => <mesh key={x} position={[x, dh / 2, 0.02]}><boxGeometry args={[0.08, dh + 0.08, 0.03]} /><meshStandardMaterial color="#f2efe8" roughness={0.6} /></mesh>)}
    <mesh position={[dx + dw / 2, dh + 0.04, 0.02]}><boxGeometry args={[dw + 0.16, 0.08, 0.03]} /><meshStandardMaterial color="#f2efe8" roughness={0.6} /></mesh>
    {[dx, dx + dw].map((x) => <mesh key={`j${x}`} position={[x, dh / 2, -0.07]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.14, dh]} /><meshStandardMaterial color="#e8e4da" roughness={0.8} side={THREE.DoubleSide} /></mesh>)}
  </group>
);

/* ---------- home_2016：2016年の郊外の家の中 ---------- */

type HomeLook = "day" | "dusk" | "dark";
const HOME_LOOK: Record<HomeLook, { win: string; glow: number; hemi: [string, string, number]; exp: number; bg: string; sun: number; sunColor: string; door: string; doorGlow: number }> = {
  day: { win: "#fff6e6", glow: 1.0, hemi: ["#f2eee6", "#5e5448", 1.05], exp: 1.0, bg: "#c8c0b2", sun: 1.3, sunColor: "#fff2dc", door: "#fff4e2", doorGlow: 1.2 },
  dusk: { win: "#ffb27a", glow: 0.9, hemi: ["#d8bca6", "#3e3228", 0.85], exp: 1.1, bg: "#6a5446", sun: 0.9, sunColor: "#ffae6a", door: "#ffc68e", doorGlow: 1.25 },
  dark: { win: "#d29a78", glow: 0.55, hemi: ["#9a8e9e", "#2a2420", 0.7], exp: 1.25, bg: "#3a3236", sun: 0, sunColor: "#ffae6a", door: "#e8a878", doorGlow: 0.8 },
};

/** 抽象の絵（2つの色の面。文字・人の形なし） */
const artTex = () =>
  canvasTex("art010", 256, 170, (c) => {
    c.fillStyle = "#d8cfbe"; c.fillRect(0, 0, 256, 170);
    c.fillStyle = "#6e8496"; c.fillRect(20, 20, 130, 130);
    c.fillStyle = "#c49a6a"; c.fillRect(120, 60, 110, 90);
  });

/** クリスマスの包装紙（深い緑に、大きめの金の点。細かい柄にしない） */
const wrapTex = () =>
  canvasTex("wrap010", 256, 256, (c) => {
    c.fillStyle = "#1f4a36"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#d4b25e";
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(32 + i * 64 + (j % 2) * 32, 32 + j * 64, 9, 0, Math.PI * 2); c.fill(); }
  });

/** ソファ（3人がけ、布張り。前が +z。座面の上面は 0.56m） */
const Sofa: React.FC<{ position: V3; rotY?: number; color?: string }> = ({ position, rotY = 0, color = "#6a7380" }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), [color]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.24, 0]} material={m} castShadow receiveShadow><boxGeometry args={[2.1, 0.32, 0.92]} /></mesh>
      {[-0.63, 0, 0.63].map((x) => <mesh key={x} position={[x, 0.48, 0.08]} material={m} castShadow receiveShadow><boxGeometry args={[0.6, 0.16, 0.72]} /></mesh>)}
      <mesh position={[0, 0.58, -0.39]} material={m} castShadow><boxGeometry args={[2.1, 0.68, 0.14]} /></mesh>
      {[-0.63, 0, 0.63].map((x) => <mesh key={`b${x}`} position={[x, 0.74, -0.25]} rotation={[-0.14, 0, 0]} material={m} castShadow><boxGeometry args={[0.6, 0.44, 0.18]} /></mesh>)}
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 0.97, 0.5, 0]} material={m} castShadow><boxGeometry args={[0.18, 0.4, 0.92]} /></mesh>)}
      {/* 色違いの小さなクッション2つ */}
      <mesh position={[-0.75, 0.72, -0.12]} rotation={[-0.25, 0.3, 0]} castShadow><boxGeometry args={[0.4, 0.38, 0.12]} /><meshStandardMaterial color="#c8b48c" roughness={0.95} /></mesh>
      <mesh position={[0.78, 0.72, -0.12]} rotation={[-0.25, -0.25, 0]} castShadow><boxGeometry args={[0.4, 0.38, 0.12]} /><meshStandardMaterial color="#9a6a52" roughness={0.95} /></mesh>
      {[[-0.95, -0.38], [0.95, -0.38], [-0.95, 0.38], [0.95, 0.38]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.04, z]}><cylinderGeometry args={[0.028, 0.022, 0.08, 10]} /><meshStandardMaterial color="#3a2a1e" roughness={0.6} /></mesh>
      ))}
    </group>
  );
};

/** 低いテーブル（木。天板の上面 0.44m、下に棚） */
const CoffeeTable: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6e4e34", roughness: 0.55 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.42, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[1.15, 0.04, 0.6]} /></mesh>
      <mesh position={[0, 0.12, 0]} material={wood} receiveShadow><boxGeometry args={[1.0, 0.025, 0.48]} /></mesh>
      {[[-0.52, -0.25], [0.52, -0.25], [-0.52, 0.25], [0.52, 0.25]].map(([x, z], k) => <mesh key={k} position={[x, 0.2, z]} material={wood}><boxGeometry args={[0.05, 0.4, 0.05]} /></mesh>)}
    </group>
  );
};

/** 小さな丸いテーブル（窓辺）と、消えた電気スタンド */
const SideTable: React.FC<{ position: V3; lamp?: boolean; top?: string }> = ({ position, lamp = true, top = "#6e4e34" }) => (
  <group position={position}>
    <mesh position={[0, 0.56, 0]} castShadow receiveShadow><cylinderGeometry args={[0.27, 0.27, 0.03, 32]} /><meshStandardMaterial color={top} roughness={0.55} /></mesh>
    <mesh position={[0, 0.28, 0]}><cylinderGeometry args={[0.03, 0.03, 0.54, 10]} /><meshStandardMaterial color={top} roughness={0.55} /></mesh>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.18, 0.2, 0.04, 24]} /><meshStandardMaterial color={top} roughness={0.55} /></mesh>
    {lamp ? (
      <group position={[0.06, 0.575, -0.06]}>
        <mesh position={[0, 0.14, 0]}><cylinderGeometry args={[0.06, 0.08, 0.28, 18]} /><meshStandardMaterial color="#c8c0b0" roughness={0.4} /></mesh>
        <mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.12, 0.17, 0.22, 24, 1, true]} /><meshStandardMaterial color="#efe6d4" roughness={0.9} side={THREE.DoubleSide} /></mesh>
      </group>
    ) : null}
  </group>
);

/** 鉢植え（大きな葉のかたまり。細い葉は描かない） */
const Plant: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.18, 0]} castShadow><cylinderGeometry args={[0.16, 0.12, 0.36, 18]} /><meshStandardMaterial color="#b8a48a" roughness={0.8} /></mesh>
    {[[0, 0.62, 0, 0.3], [0.12, 0.85, 0.05, 0.22], [-0.1, 0.8, -0.06, 0.24], [0.02, 1.02, 0, 0.18]].map(([x, y, z, r], k) => (
      <mesh key={k} position={[x, y, z]} scale={[1, 1.15, 1]} castShadow><sphereGeometry args={[r, 14, 10]} /><meshStandardMaterial color="#4e6a3e" roughness={0.9} /></mesh>
    ))}
  </group>
);

/** 台所の電話（子機を立てた台。子機の前にボタンの並びと、暗い小窓。文字なし） */
const CordlessPhone: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2c2e32", roughness: 0.45 }), []);
  const key = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8e94", roughness: 0.4 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.025, 0]} material={shell} castShadow><boxGeometry args={[0.13, 0.05, 0.15]} /></mesh>
      <mesh position={[0, 0.052, 0.02]} rotation={[-0.35, 0, 0]} material={shell}><boxGeometry args={[0.11, 0.012, 0.09]} /></mesh>
      {/* 子機（台に立てて、少し後ろへ傾ける）。前が +z */}
      <group position={[0, 0.11, -0.02]} rotation={[-0.22, 0, 0]}>
        <mesh material={shell} castShadow><boxGeometry args={[0.052, 0.19, 0.028]} /></mesh>
        <mesh position={[0, 0.055, 0.0145]}><planeGeometry args={[0.036, 0.03]} /><meshStandardMaterial color="#1a2a2a" emissive="#4a6a6a" emissiveIntensity={0.25} roughness={0.2} /></mesh>
        {Array.from({ length: 12 }, (_, k) => (
          <mesh key={k} position={[-0.014 + (k % 3) * 0.014, 0.018 - Math.floor(k / 3) * 0.016, 0.0155]} material={key}><boxGeometry args={[0.01, 0.009, 0.004]} /></mesh>
        ))}
        {/* 受話口の穴の並び（小さな点ではなく、横長の溝1本） */}
        <mesh position={[0, 0.084, 0.0145]}><planeGeometry args={[0.02, 0.004]} /><meshStandardMaterial color="#111" /></mesh>
      </group>
    </group>
  );
};

/** 靴（底と甲。前が +z） */
const Shoe: React.FC<{ position: V3; rotY?: number; color: string; sole?: string; high?: number }> = ({ position, rotY = 0, color, sole = "#2a2622", high = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.012, 0]} castShadow><boxGeometry args={[0.09, 0.024, 0.26]} /><meshStandardMaterial color={sole} roughness={0.8} /></mesh>
    <mesh position={[0, 0.05, -0.03]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.75 * high]} castShadow><capsuleGeometry args={[0.042, 0.11, 6, 12]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
    <mesh position={[0, 0.04, 0.08]} scale={[1, 0.55, 1.1]}><sphereGeometry args={[0.043, 12, 8]} /><meshStandardMaterial color={color} roughness={0.75} /></mesh>
  </group>
);

/** 吊るした上着（ハンガーの肩、胴、両わきに垂れた袖、えり）。原点はフック。前が +z */
const HangingCoat: React.FC<{ position: V3; color: string; len?: number }> = ({ position, color, len = 0.85 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.95 }), [color]);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.7), roughness: 0.95 }), [color]);
  return (
    <group position={position}>
      {/* ハンガーの首（フックに掛かる） */}
      <mesh position={[0, -0.03, 0.06]}><torusGeometry args={[0.025, 0.004, 6, 12, Math.PI]} /><meshStandardMaterial color="#8a8e92" roughness={0.3} metalness={0.7} /></mesh>
      <group position={[0, -0.09, 0.11]}>
        {/* 肩（横に長い丸み）と胴 */}
        <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.6]} material={m} castShadow><capsuleGeometry args={[0.065, 0.34, 6, 12]} /></mesh>
        <mesh position={[0, -len / 2, 0]} material={m} castShadow><boxGeometry args={[0.42, len, 0.09]} /></mesh>
        {/* 袖（両わきに垂れる） */}
        {[-1, 1].map((sd) => (
          <mesh key={sd} position={[sd * 0.245, -len * 0.42, 0.005]} rotation={[0, 0, sd * 0.05]} material={m} castShadow><capsuleGeometry args={[0.052, len * 0.68, 6, 10]} /></mesh>
        ))}
        {/* えり（首のまわりの濃い帯）と、前の合わせ目 */}
        <mesh position={[0, 0.01, 0.045]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]} material={dark}><torusGeometry args={[0.07, 0.022, 8, 18, Math.PI]} /></mesh>
        <mesh position={[0, -len / 2, 0.046]} material={dark}><planeGeometry args={[0.02, len - 0.05]} /></mesh>
      </group>
    </group>
  );
};

/** 家の中（居間・台所・玄関がひと続き）。x -3〜3、z -3〜2、天井 2.5。
 *  左の壁（x=-3）に窓（z=-1）、奥の壁（z=-3）の前にソファ、右の奥に台所のカウンター（x 2.4〜3、z -3〜-0.9）、
 *  手前の壁（z=2）に玄関の扉（x -2.36〜-1.44）とコート掛け・靴の棚（x 0 のあたり） */
const House016: React.FC<{ look: HomeLook; variant: string; frame: number; dur: number }> = ({ look, variant, frame, dur }) => {
  const L = HOME_LOOK[look];
  const wall = "#d8d0c2";
  const cab = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ebe7dd", roughness: 0.55 }), []);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5c5650", roughness: 0.35 }), []);
  // d：画面がふっと光る（約半秒かけて明るく）
  const phoneGlow = variant === "d" ? interpolate(frame, [dur * 0.35, dur * 0.35 + 14], [0, 0.95], { ...clamp, easing: ease }) : 0;
  return (
    <group>
      {/* 床（木の色の無地。細い板目は描かない：画素と干渉する）、敷物、天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -0.5]} receiveShadow><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#8a6a4c" roughness={0.6} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.3, 0.008, -1.55]} receiveShadow><planeGeometry args={[2.7, 1.9]} /><meshStandardMaterial color="#a89a86" roughness={1} /></mesh>
      <Panel position={[0, 2.5, -0.5]} rotation={[Math.PI / 2, 0, 0]} w={6} h={5} color="#ebe7e0" />
      {/* 壁（奥・左・右）と、玄関の扉のある手前の壁 */}
      <Panel position={[0, 1.25, -3]} w={6} h={2.5} color={wall} />
      <Panel position={[-3, 1.25, -0.5]} rotation={[0, Math.PI / 2, 0]} w={5} h={2.5} color={wall} />
      <Panel position={[3, 1.25, -0.5]} rotation={[0, -Math.PI / 2, 0]} w={5} h={2.5} color={wall} />
      <WallWithDoor position={[0, 0, 2]} rotY={Math.PI} x0={-3} x1={3} h={2.5} dx={1.44} color={wall} />
      {/* 巾木（白、壁より 1cm 前） */}
      <mesh position={[0, 0.05, -2.99]}><planeGeometry args={[6, 0.1]} /><meshStandardMaterial color="#f2efe8" roughness={0.6} /></mesh>
      <mesh position={[-2.99, 0.05, -0.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[5, 0.1]} /><meshStandardMaterial color="#f2efe8" roughness={0.6} /></mesh>
      {/* 左の壁の窓（外は見せない） */}
      <LitWindow position={[-2.98, 1.5, -1.0]} rotY={Math.PI / 2} w={1.5} h={1.25} glow={L.glow} tint={L.win} dress={variant === "k" ? "blinds" : "curtain"} />
      <pointLight position={[-2.3, 1.5, -1.0]} intensity={L.glow * (look === "day" ? 5 : 3.5)} distance={7} color={L.win} />
      {/* 奥の壁：ソファと、その上の絵、前の低いテーブル */}
      <Sofa position={[0.3, 0, -2.5]} />
      <mesh position={[0.3, 1.62, -2.98]}><boxGeometry args={[1.0, 0.68, 0.03]} /><meshStandardMaterial color="#3a3028" roughness={0.6} /></mesh>
      <mesh position={[0.3, 1.62, -2.96]}><planeGeometry args={[0.92, 0.6]} /><meshStandardMaterial map={artTex()} roughness={0.9} /></mesh>
      <CoffeeTable position={[0.3, 0, -1.4]} />
      <SideTable position={[-2.55, 0, -2.4]} />
      <Plant position={[-2.55, 0, 0.5]} s={1.1} />
      {/* 台所：右の壁ぞいの流しの台と吊り戸棚、冷蔵庫 */}
      <group>
        <mesh position={[2.7, 0.45, -1.95]} material={cab} castShadow receiveShadow><boxGeometry args={[0.6, 0.9, 2.1]} /></mesh>
        {[-2.72, -2.2, -1.68, -1.16].map((z) => (
          <mesh key={`d${z}`} position={[2.396, 0.47, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.48, 0.74]} /><meshStandardMaterial color="#f2efe8" roughness={0.5} /></mesh>
        ))}
        <mesh position={[2.68, 0.915, -1.95]} material={stone} receiveShadow><boxGeometry args={[0.66, 0.03, 2.14]} /></mesh>
        <mesh position={[2.995, 1.18, -1.95]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.1, 0.5]} /><meshStandardMaterial color="#dcd8ce" roughness={0.4} /></mesh>
        <mesh position={[2.83, 1.82, -1.95]} material={cab} castShadow><boxGeometry args={[0.34, 0.72, 2.1]} /></mesh>
        <mesh position={[2.62, 0.9, -0.5]} castShadow><boxGeometry args={[0.72, 1.8, 0.74]} /><meshStandardMaterial color="#c6c6c2" roughness={0.35} metalness={0.4} /></mesh>
        {/* カウンターの上の物：木のまな板、果物の鉢、電話（j）、携帯電話（d） */}
        <mesh position={[2.66, 0.94, -1.0]} castShadow><boxGeometry args={[0.3, 0.02, 0.42]} /><meshStandardMaterial color="#a8865c" roughness={0.6} /></mesh>
        <group position={[2.7, 0.93, -2.75]}>
          <mesh position={[0, 0.05, 0]}><sphereGeometry args={[0.13, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} /><meshStandardMaterial color="#e8e2d6" roughness={0.4} side={THREE.DoubleSide} /></mesh>
          {[[0.04, 0.04, 0, "#d8a040"], [-0.05, 0.04, 0.03, "#b8402e"], [0, 0.05, -0.05, "#e0c04a"]].map(([x, y, z, c], k) => (
            <mesh key={k} position={[x as number, (y as number) + 0.03, z as number]}><sphereGeometry args={[0.045, 14, 10]} /><meshStandardMaterial color={c as string} roughness={0.5} /></mesh>
          ))}
        </group>
        <CordlessPhone position={[2.7, 0.93, -2.3]} rotY={-Math.PI / 2 + 0.35} />
        <Smartphone position={[2.6, 0.932, -1.45]} rotation={[0, 0.4, 0]} glow={phoneGlow} screen="note" />
      </group>
      {/* 玄関：扉（g は少し開いたまま）、扉の外の光（外は見せない）、コート掛けと靴の棚 */}
      <PanelDoor position={[-1.44, 0, 1.99]} rotY={Math.PI} open={variant === "g" ? -0.38 : 0} w={0.92} />
      <mesh position={[-1.9, 1.2, 2.5]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.6, 2.8]} /><meshStandardMaterial color="#000" emissive={L.door} emissiveIntensity={L.doorGlow} /></mesh>
      {variant === "g" ? <pointLight position={[-1.75, 1.0, 1.75]} intensity={2.4} distance={3.5} color={L.door} /> : null}
      <group position={[0.05, 0, 1.98]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 1.72, 0.012]}><boxGeometry args={[1.2, 0.1, 0.025]} /><meshStandardMaterial color="#7a5a3e" roughness={0.6} /></mesh>
        {[-0.45, -0.15, 0.15, 0.45].map((x) => (
          <mesh key={x} position={[x, 1.72, 0.05]} rotation={[Math.PI / 2 - 0.4, 0, 0]}><cylinderGeometry args={[0.012, 0.012, 0.08, 8]} /><meshStandardMaterial color="#2c2a28" roughness={0.4} metalness={0.6} /></mesh>
        ))}
        <HangingCoat position={[-0.45, 1.76, 0.03]} color="#2e3a50" />
        <HangingCoat position={[-0.15, 1.76, 0.05]} color="#8a7458" len={0.75} />
        <HangingCoat position={[0.45, 1.76, 0.03]} color="#4a4a46" len={0.9} />
        {/* 靴の棚（2段）。上の段の3つ目が1足分だけ空いている */}
        <group position={[0, 0, 0.2]}>
          {[0.02, 0.3].map((y) => <mesh key={y} position={[0, y, 0]} castShadow receiveShadow><boxGeometry args={[1.05, 0.025, 0.34]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
          <mesh position={[0, 0.55, 0]} castShadow><boxGeometry args={[1.05, 0.025, 0.34]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>
          {[-0.515, 0.515].map((x) => <mesh key={x} position={[x, 0.285, 0]}><boxGeometry args={[0.025, 0.57, 0.34]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
          {[
            [0.032, -0.37, "#3a2e26", "#1e1a16", 1], [0.032, -0.12, "#6a4a32", "#2a2018", 1], [0.032, 0.13, "#2a2a2c", "#141414", 1], [0.032, 0.37, "#8a8e94", "#d8d8d4", 1],
            [0.312, -0.37, "#4a5a7a", "#e8e8e4", 1], [0.312, -0.12, "#c8c4bc", "#e8e8e4", 1], [0.312, 0.37, "#5a4a3e", "#2a2018", 1],
          ].map(([y, x, c, sole], k) => (
            <group key={k} position={[x as number, y as number, 0.02]}>
              <Shoe position={[-0.055, 0, 0]} color={c as string} sole={sole as string} />
              <Shoe position={[0.055, 0, 0]} color={c as string} sole={sole as string} />
            </group>
          ))}
        </group>
      </group>
      {/* 光：昼と夕方は窓の方から（低い日差し）。暗い夕方（b）は窓だけ */}
      {L.sun > 0 ? (
        <directionalLight position={[-6, 3.2, -1.5]} intensity={L.sun} color={L.sunColor} castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-0.0006} />
      ) : null}
    </group>
  );
};

/** 包みかけの贈り物（低いテーブルの上。広げた包装紙の上に箱、片側だけ紙が箱を包む。金のリボンの巻き、はさみ） */
const GiftWrap: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0.12]} receiveShadow><planeGeometry args={[0.72, 0.5]} /><meshStandardMaterial map={wrapTex()} roughness={0.7} side={THREE.DoubleSide} /></mesh>
    <group rotation={[0, 0.12, 0]}>
      <mesh position={[0, 0.062, 0]} castShadow><boxGeometry args={[0.3, 0.12, 0.22]} /><meshStandardMaterial color="#c8a878" roughness={0.85} /></mesh>
      {/* 箱の手前の面と上の半分を包んだ紙（箱より 3mm 外） */}
      <mesh position={[0, 0.062, 0.1135]}><planeGeometry args={[0.306, 0.126]} /><meshStandardMaterial map={wrapTex()} roughness={0.7} /></mesh>
      <mesh position={[0, 0.1255, 0.055]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.306, 0.118]} /><meshStandardMaterial map={wrapTex()} roughness={0.7} /></mesh>
    </group>
    {/* 金のリボンの巻きと、ほどけた端 */}
    <group position={[0.32, 0.025, 0.12]}>
      <mesh castShadow><cylinderGeometry args={[0.05, 0.05, 0.045, 24]} /><meshStandardMaterial color="#c9a24a" roughness={0.35} metalness={0.5} /></mesh>
      <mesh position={[0, 0.023, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.018, 16]} /><meshStandardMaterial color="#7a6440" /></mesh>
    </group>
    <mesh position={[0.16, 0.004, 0.17]} rotation={[-Math.PI / 2, 0, 1.25]}><planeGeometry args={[0.022, 0.22]} /><meshStandardMaterial color="#c9a24a" roughness={0.35} metalness={0.5} side={THREE.DoubleSide} /></mesh>
    {/* はさみ（銀の刃2枚と、紺の持ち手の輪2つ） */}
    <group position={[-0.28, 0.008, 0.17]} rotation={[0, 0.7, 0]}>
      {[-0.12, 0.12].map((a) => (
        <mesh key={a} position={[0, 0, -0.06]} rotation={[0, a, 0]} castShadow><boxGeometry args={[0.012, 0.006, 0.12]} /><meshStandardMaterial color="#c8ccd0" roughness={0.25} metalness={0.8} /></mesh>
      ))}
      {[-0.026, 0.026].map((x) => (
        <mesh key={x} position={[x, 0.004, 0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[0.022, 0.007, 8, 18]} /><meshStandardMaterial color="#2e3a5a" roughness={0.5} /></mesh>
      ))}
    </group>
  </group>
);

/** e：2025年、窓辺の小さなテーブルの閉じた本（別の部屋。白い壁、黒い窓枠、白いレース） */
const WindowBook: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 6]} /><meshStandardMaterial color="#b8a690" roughness={0.65} /></mesh>
    <Panel position={[0, 1.3, -1.2]} w={6} h={2.6} color="#ece9e2" />
    <LitWindow position={[0.1, 1.45, -1.19]} w={1.3} h={1.5} glow={1.0} tint="#f8f6f0" dress="curtain" frame="#2a2a2a" drape="#d8d2c6" />
    <pointLight position={[0.1, 1.4, -0.4]} intensity={4} distance={5} color="#fff8ee" />
    <directionalLight position={[0.4, 2.5, -3]} intensity={1.1} color="#fff6e8" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} shadow-bias={-0.0006} />
    <SideTable position={[0.0, 0, -0.55]} lamp={false} top="#d8d0c2" />
    {/* 閉じた本（表紙は無地の濃い青緑、小口はクリーム色） */}
    <group position={[-0.02, 0.575, -0.55]} rotation={[0, 0.35, 0]}>
      <mesh position={[0, 0.016, 0]} castShadow><boxGeometry args={[0.16, 0.032, 0.235]} /><meshStandardMaterial color="#2c4a4c" roughness={0.6} /></mesh>
      <mesh position={[0.004, 0.016, 0.0]}><boxGeometry args={[0.154, 0.026, 0.229]} /><meshStandardMaterial color="#ece4d0" roughness={0.9} /></mesh>
    </group>
    <mesh position={[0.17, 0.62, -0.62]} castShadow><cylinderGeometry args={[0.04, 0.035, 0.09, 20]} /><meshStandardMaterial color="#e8e6e0" roughness={0.35} /></mesh>
  </group>
);

export const InsertHome016: React.FC<SceneProps> = ({ variant = "f" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  if (variant === "e") {
    return (
      <Stage fog={0} exposure={1.0} bloom={0} bg="#e4e0d8" hemi={["#f6f4ee", "#6a6058", 1.0]}>
        <Cam006 from={{ pos: [0.55, 1.05, 0.55], target: [-0.02, 0.62, -0.58], fov: 40 }} to={{ pos: [0.5, 1.02, 0.47], target: [-0.02, 0.62, -0.58], fov: 39.6 }} near={0.05} far={30} />
        <WindowBook />
      </Stage>
    );
  }
  const look: HomeLook = variant === "b" ? "dark" : variant === "f" || variant === "g" || variant === "j" ? "dusk" : "day";
  const L = HOME_LOOK[look];
  const cams: Record<string, [CamKey, CamKey]> = {
    // f：部屋の手前の右の隅から、低く（ソファ・低いテーブル・左の窓）
    f: [{ pos: [2.2, 0.8, 1.4], target: [-0.6, 0.62, -2.2], fov: 50 }, { pos: [2.05, 0.8, 1.2], target: [-0.6, 0.62, -2.2], fov: 49.5 }],
    // b：玄関の戸口のそばから、暗い居間
    b: [{ pos: [-1.6, 1.55, 1.55], target: [0.8, 0.85, -2.4], fov: 50 }, { pos: [-1.5, 1.54, 1.35], target: [0.8, 0.85, -2.4], fov: 49.6 }],
    // g：居間の中から、少し開いた玄関の扉
    g: [{ pos: [-0.2, 1.5, -0.6], target: [-1.95, 1.0, 2.0], fov: 46 }, { pos: [-0.28, 1.5, -0.4], target: [-1.95, 1.0, 2.0], fov: 45.6 }],
    // a：低いテーブルの包みかけの贈り物
    a: [{ pos: [0.95, 1.08, -0.62], target: [0.25, 0.46, -1.42], fov: 40 }, { pos: [0.9, 1.05, -0.7], target: [0.25, 0.46, -1.42], fov: 39.6 }],
    // d：カウンターの携帯電話
    d: [{ pos: [2.18, 1.2, -1.08], target: [2.6, 0.94, -1.45], fov: 38 }, { pos: [2.21, 1.18, -1.12], target: [2.6, 0.94, -1.45], fov: 37.6 }],
    // j：カウンターの家の電話
    j: [{ pos: [1.95, 1.3, -1.6], target: [2.7, 1.02, -2.3], fov: 40 }, { pos: [1.99, 1.28, -1.68], target: [2.7, 1.02, -2.3], fov: 39.6 }],
    // h：居間の中から、玄関のコート掛けと靴の棚
    h: [{ pos: [0.1, 1.32, -0.75], target: [0.05, 0.86, 2.0], fov: 46 }, { pos: [0.1, 1.31, -0.55], target: [0.05, 0.86, 2.0], fov: 45.6 }],
  };
  // k：ブラインドの羽根が映るのでカメラは止める
  const kCam: CamKey = { pos: [0.4, 1.5, 0.3], target: [-3, 1.45, -1.1], fov: 44 };
  const [from, to] = variant === "k" ? [kCam, kCam] : cams[variant] ?? cams.f;
  return (
    <Stage fog={0} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.03} far={40} />
      <House016 look={look} variant={variant} frame={frame} dur={dur} />
      {variant === "a" ? <GiftWrap position={[0.25, 0.44, -1.42]} /> : null}
    </Stage>
  );
};

/* ---------- ambulance_2016：救急車 ---------- */

/** 2016年の箱形の救急車（白、横に紺の帯。文字・しるし・番号なし）。前が -z、後ろの面は z=3.0。
 *  警光灯は消した灰色（赤い灯りは点けない）。open で後ろの扉が外へ開く（0〜1）。shell=false で箱の外側を描かない（中を見る b） */
const Ambulance16: React.FC<{ position: V3; rotY?: number; open?: number; shell?: boolean; head?: number }> = ({ position, rotY = 0, open = 0, shell = true, head = 0 }) => {
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eeeeea", roughness: 0.45, metalness: 0.15 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c222a", roughness: 0.2, metalness: 0.4 }), []);
  const stripe = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a3e6a", roughness: 0.5 }), []);
  const gray = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a2a6aa", roughness: 0.35, metalness: 0.3 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#101010", roughness: 0.9 }), []);
  const doorAng = open * 1.75;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 運転台：ボンネット（z -3.5〜-2.5）と、キャブ（z -2.5〜-1.3） */}
      <mesh position={[0, 0.9, -3.0]} material={white} castShadow><boxGeometry args={[2.0, 0.7, 1.0]} /></mesh>
      <mesh position={[0, 1.4, -1.9]} material={white} castShadow><boxGeometry args={[2.1, 1.7, 1.2]} /></mesh>
      <mesh position={[0, 1.82, -2.52]} rotation={[0.28, 0, 0]} material={glass}><planeGeometry args={[1.9, 0.72]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.052, 1.8, -1.95]} rotation={[0, sd * Math.PI / 2, 0]} material={glass}><planeGeometry args={[0.9, 0.55]} /></mesh>)}
      <mesh position={[0, 0.82, -3.505]}><planeGeometry args={[1.2, 0.36]} /><meshStandardMaterial color="#2a2c30" roughness={0.5} /></mesh>
      {[-0.78, 0.78].map((x) => (
        <mesh key={x} position={[x, 0.95, -3.51]}><planeGeometry args={[0.3, 0.16]} /><meshStandardMaterial color="#d8dcdc" emissive="#fff6e0" emissiveIntensity={head} roughness={0.2} /></mesh>
      ))}
      <mesh position={[0, 0.48, -3.55]} material={gray}><boxGeometry args={[2.1, 0.22, 0.14]} /></mesh>
      {[-1, 1].map((sd) => <mesh key={`m${sd}`} position={[sd * 1.2, 1.8, -2.35]} material={gray}><boxGeometry args={[0.06, 0.28, 0.16]} /></mesh>)}
      {/* キャブの屋根の警光灯（消したまま。灰色のふた） */}
      <mesh position={[0, 2.3, -1.95]} material={gray}><boxGeometry args={[1.5, 0.1, 0.26]} /></mesh>
      {/* 後ろの箱（z -1.3〜3.0、床の高さ 0.95、屋根 3.05） */}
      {shell ? (
        <group>
          <mesh position={[0, 1.95, 0.85]} material={white} castShadow receiveShadow><boxGeometry args={[2.36, 2.2, 4.3]} /></mesh>
          {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.185, 1.45, 0.85]} rotation={[0, sd * Math.PI / 2, 0]} material={stripe}><planeGeometry args={[4.3, 0.2]} /></mesh>)}
          {/* 後ろの扉（閉じた形）：窓と、扉の合わせ目 */}
          {open === 0 ? (
            <group>
              {[-0.43, 0.43].map((x) => <mesh key={x} position={[x, 2.25, 3.006]} material={glass}><planeGeometry args={[0.6, 0.5]} /></mesh>)}
              <mesh position={[0, 1.8, 3.004]}><planeGeometry args={[0.02, 1.7]} /><meshStandardMaterial color="#8a8c90" /></mesh>
            </group>
          ) : null}
          {/* 箱の角の灯り（消したまま。透明に近い灰色） */}
          {[[-1.12, -1.25], [1.12, -1.25], [-1.12, 2.95], [1.12, 2.95]].map(([x, z], k) => <mesh key={k} position={[x, 2.92, z]} material={gray}><boxGeometry args={[0.16, 0.1, 0.12]} /></mesh>)}
        </group>
      ) : null}
      {[-1, 1].map((sd) => <mesh key={`s${sd}`} position={[sd * 1.06, 1.45, -1.9]} rotation={[0, sd * Math.PI / 2, 0]} material={stripe}><planeGeometry args={[1.2, 0.2]} /></mesh>)}
      {/* 後ろの開いた扉（外の蝶番で外へ開く） */}
      {open > 0
        ? [-1, 1].map((sd) => (
            <group key={sd} position={[sd * 1.16, 0, 3.0]} rotation={[0, sd * doorAng, 0]}>
              <mesh position={[-sd * 0.43, 1.85, 0.03]} material={white} castShadow><boxGeometry args={[0.85, 1.75, 0.06]} /></mesh>
              <mesh position={[-sd * 0.43, 2.25, -0.002]} rotation={[0, Math.PI, 0]}><planeGeometry args={[0.55, 0.45]} /><meshStandardMaterial color="#e2e4e6" roughness={0.6} /></mesh>
              <mesh position={[-sd * 0.43, 2.25, 0.062]} material={glass}><planeGeometry args={[0.55, 0.45]} /></mesh>
            </group>
          ))
        : null}
      {/* 後ろの踏み台、車輪（後ろは2つずつ） */}
      <mesh position={[0, 0.62, 3.18]} material={gray}><boxGeometry args={[2.1, 0.12, 0.36]} /></mesh>
      <mesh position={[0, 0.62, 0.8]}><boxGeometry args={[1.6, 0.4, 5.8]} /><meshStandardMaterial color="#26282a" roughness={0.9} /></mesh>
      {[[-0.95, -2.85], [0.95, -2.85], [-1.0, 1.9], [1.0, 1.9]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.42, z]} rotation={[0, 0, Math.PI / 2]} material={tire}><cylinderGeometry args={[0.42, 0.42, k < 2 ? 0.28 : 0.46, 18]} /></mesh>
      ))}
    </group>
  );
};

/** 救急車の箱の中（床 0.95、天井 2.85、幅 ±1.08、z -1.25〜2.98）。左（-x）の壁に戸棚と担架、右（+x）の壁ぞいに長い座席。座席に小さな録音機 */
const AmbulanceInside: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e6e8ea", roughness: 0.55, side: THREE.DoubleSide }), []);
  const vinyl = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2e3e5c", roughness: 0.45 }), []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a9ea2", roughness: 0.35, metalness: 0.6 }), []);
  const F = 0.95;
  return (
    <group>
      {/* 床・天井・左右と前の壁（内側） */}
      <mesh position={[0, F, 0.86]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[2.16, 4.24]} /><meshStandardMaterial color="#6a6e72" roughness={0.85} /></mesh>
      <mesh position={[0, 2.85, 0.86]} rotation={[Math.PI / 2, 0, 0]} material={wall}><planeGeometry args={[2.16, 4.24]} /></mesh>
      <mesh position={[-1.08, 1.9, 0.86]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[4.24, 1.9]} /></mesh>
      <mesh position={[1.08, 1.9, 0.86]} rotation={[0, -Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[4.24, 1.9]} /></mesh>
      <mesh position={[0, 1.9, -1.26]} material={wall} receiveShadow><planeGeometry args={[2.16, 1.9]} /></mesh>
      {/* 外の殻（白。後ろの面は扉の分だけ開けた枠） */}
      <mesh position={[0, 3.0, 0.86]}><boxGeometry args={[2.36, 0.1, 4.3]} /><meshStandardMaterial color="#eeeeea" roughness={0.45} /></mesh>
      {[-1, 1].map((sd) => <mesh key={sd} position={[sd * 1.14, 1.95, 0.86]}><boxGeometry args={[0.08, 2.2, 4.3]} /><meshStandardMaterial color="#eeeeea" roughness={0.45} /></mesh>)}
      <mesh position={[0, 0.88, 0.86]}><boxGeometry args={[2.36, 0.1, 4.3]} /><meshStandardMaterial color="#d8d8d4" roughness={0.6} /></mesh>
      {[-1, 1].map((sd) => <mesh key={`f${sd}`} position={[sd * 1.03, 1.95, 2.99]}><boxGeometry args={[0.18, 2.2, 0.04]} /><meshStandardMaterial color="#eeeeea" roughness={0.45} /></mesh>)}
      <mesh position={[0, 2.86, 2.99]}><boxGeometry args={[2.36, 0.28, 0.04]} /><meshStandardMaterial color="#eeeeea" roughness={0.45} /></mesh>
      {/* 天井の灯り（白い面）と、つかまる棒（太め） */}
      {[0.0, 1.8].map((z) => <mesh key={z} position={[0, 2.84, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.5, 0.9]} /><meshStandardMaterial color="#000" emissive="#f4f8fa" emissiveIntensity={1.1} /></mesh>)}
      <pointLight position={[0, 2.6, 0.4]} intensity={5} distance={5} color="#eef4f6" />
      <pointLight position={[0, 2.6, 2.2]} intensity={3.5} distance={4} color="#eef4f6" />
      <mesh position={[0.35, 2.72, 0.9]} rotation={[Math.PI / 2, 0, 0]} material={metal}><cylinderGeometry args={[0.02, 0.02, 3.2, 10]} /></mesh>
      {/* 左の壁の上の戸棚（白い扉、取っ手の横の帯） */}
      <mesh position={[-0.92, 2.42, 0.6]} castShadow><boxGeometry args={[0.32, 0.6, 3.0]} /><meshStandardMaterial color="#f2f2ee" roughness={0.5} /></mesh>
      {[-0.6, 0.4, 1.4].map((z) => <mesh key={z} position={[-0.759, 2.42, z + 0.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.9, 0.52]} /><meshStandardMaterial color="#dfe3e6" roughness={0.35} /></mesh>)}
      {/* 前の壁の、消えた小さな画面（文字なし）と、前を向いた座席 */}
      <mesh position={[0.45, 2.1, -1.24]}><boxGeometry args={[0.36, 0.26, 0.05]} /><meshStandardMaterial color="#2a2c30" roughness={0.4} /></mesh>
      <mesh position={[0.45, 2.1, -1.212]}><planeGeometry args={[0.3, 0.2]} /><meshStandardMaterial color="#14181c" roughness={0.2} /></mesh>
      <mesh position={[0.5, F + 0.45, -0.9]} material={vinyl} castShadow><boxGeometry args={[0.5, 0.1, 0.48]} /></mesh>
      <mesh position={[0.5, F + 0.82, -1.12]} material={vinyl}><boxGeometry args={[0.5, 0.65, 0.1]} /></mesh>
      <mesh position={[0.5, F + 0.2, -0.9]}><boxGeometry args={[0.42, 0.4, 0.4]} /><meshStandardMaterial color="#d8dadc" roughness={0.5} /></mesh>
      {/* 担架（だれもいない。白いシーツ、頭の側に枕、足もとにたたんだ毛布） */}
      <group position={[-0.38, F, 0.75]}>
        <mesh position={[0, 0.66, 0]} castShadow receiveShadow><boxGeometry args={[0.58, 0.08, 1.95]} /><meshStandardMaterial color="#f4f4f2" roughness={0.85} /></mesh>
        <mesh position={[0, 0.725, -0.78]} castShadow><boxGeometry args={[0.46, 0.07, 0.3]} /><meshStandardMaterial color="#fafaf8" roughness={0.9} /></mesh>
        <mesh position={[0, 0.72, 0.72]} castShadow><boxGeometry args={[0.5, 0.06, 0.38]} /><meshStandardMaterial color="#4a6a8e" roughness={0.95} /></mesh>
        {[-0.31, 0.31].map((x) => <mesh key={x} position={[x, 0.66, 0]} rotation={[Math.PI / 2, 0, 0]} material={metal}><cylinderGeometry args={[0.018, 0.018, 1.9, 10]} /></mesh>)}
        <mesh position={[0, 0.55, 0]}><boxGeometry args={[0.5, 0.06, 1.7]} /><meshStandardMaterial color="#4a4c50" roughness={0.5} metalness={0.4} /></mesh>
        {[-0.6, 0.6].map((z) => <mesh key={z} position={[0, 0.28, z]}><boxGeometry args={[0.42, 0.5, 0.05]} /><meshStandardMaterial color="#5a5c60" roughness={0.5} metalness={0.4} /></mesh>)}
        {[[-0.2, -0.75], [0.2, -0.75], [-0.2, 0.75], [0.2, 0.75]].map(([x, z], k) => <mesh key={k} position={[x, 0.05, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 0.04, 14]} /><meshStandardMaterial color="#1a1a1a" /></mesh>)}
      </group>
      {/* 右の壁ぞいの長い座席（紺のビニール）と、その下の白い箱 */}
      <mesh position={[0.78, F + 0.2, 1.0]} castShadow receiveShadow><boxGeometry args={[0.5, 0.4, 2.8]} /><meshStandardMaterial color="#dcdee0" roughness={0.5} /></mesh>
      <mesh position={[0.78, F + 0.45, 1.0]} material={vinyl} castShadow receiveShadow><boxGeometry args={[0.52, 0.1, 2.8]} /></mesh>
      <mesh position={[1.0, F + 0.85, 1.0]} material={vinyl}><boxGeometry args={[0.1, 0.55, 2.8]} /></mesh>
      {/* 座席の後ろ寄りに置いた小さな録音機（黒、上に灰色の網の面と銀の小さなボタン。文字なし） */}
      <group position={[0.72, F + 0.5, 2.2]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.012, 0]} castShadow><boxGeometry args={[0.06, 0.024, 0.13]} /><meshStandardMaterial color="#18191b" roughness={0.4} /></mesh>
        <mesh position={[0, 0.0245, -0.035]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.045, 0.04]} /><meshStandardMaterial color="#5a5c60" roughness={0.7} /></mesh>
        <mesh position={[0, 0.026, 0.025]}><cylinderGeometry args={[0.008, 0.008, 0.004, 14]} /><meshStandardMaterial color="#b8bcc0" roughness={0.3} metalness={0.7} /></mesh>
      </group>
    </group>
  );
};

/** 病院の救急の入口（ひさしの下。建物の前の面は z=-8。看板・文字・しるしなし） */
const HospitalBay: React.FC<{ lit?: number }> = ({ lit = 1 }) => {
  const winWarm = useMemo(() => new THREE.MeshStandardMaterial({ color: "#000", emissive: "#ffe2b8", emissiveIntensity: 0.9 * lit }), [lit]);
  const winCool = useMemo(() => new THREE.MeshStandardMaterial({ color: "#000", emissive: "#e8f0f4", emissiveIntensity: 0.75 * lit }), [lit]);
  const winDark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c222c", roughness: 0.2, metalness: 0.4 }), []);
  const panel = "#c4bcae";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]} receiveShadow><planeGeometry args={[120, 80]} /><meshStandardMaterial color="#3e4044" roughness={0.9} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.12, -6.5]} receiveShadow><planeGeometry args={[40, 3]} /><meshStandardMaterial color="#9a9890" roughness={0.95} /></mesh>
      <mesh position={[0, 0.06, -5.0]}><boxGeometry args={[40, 0.12, 0.2]} /><meshStandardMaterial color="#a8a69e" roughness={0.9} /></mesh>
      {/* 建物（3階、横に長い。前の面は z=-8） */}
      <mesh position={[0, 6, -14]} castShadow receiveShadow><boxGeometry args={[44, 12, 12]} /><meshStandardMaterial color={panel} roughness={0.95} /></mesh>
      {/* 1階：真ん中のガラスの引き戸（中が明るい）と、両わきの窓 */}
      <mesh position={[0, 1.4, -7.99]}><planeGeometry args={[4.2, 2.8]} /><primitive object={winCool} attach="material" /></mesh>
      {[-1.05, 0, 1.05].map((x) => <mesh key={x} position={[x, 1.4, -7.96]}><boxGeometry args={[0.08, 2.8, 0.06]} /><meshStandardMaterial color="#5a5e62" roughness={0.4} metalness={0.5} /></mesh>)}
      <mesh position={[0, 2.84, -7.96]}><boxGeometry args={[4.3, 0.1, 0.06]} /><meshStandardMaterial color="#5a5e62" roughness={0.4} metalness={0.5} /></mesh>
      {[-14, -10, -6, 6, 10, 14].map((x, k) => <mesh key={x} position={[x, 1.6, -7.99]}><planeGeometry args={[2.6, 1.5]} /><primitive object={k % 3 === 1 ? winDark : winWarm} attach="material" /></mesh>)}
      {/* 2階・3階の窓（明かりのある窓と暗い窓を散らす） */}
      {[5.2, 8.6].map((y, r) =>
        Array.from({ length: 11 }, (_, k) => {
          const x = -20 + k * 4;
          const on = random(`hw${r}${k}`);
          return <mesh key={`${r}${k}`} position={[x, y, -7.99]}><planeGeometry args={[2.4, 1.4]} /><primitive object={on < 0.45 ? winWarm : on < 0.65 ? winCool : winDark} attach="material" /></mesh>;
        }),
      )}
      {/* ひさし（建物から前へ 7m。2本の柱）。裏の白い灯り */}
      <mesh position={[0, 4.4, -4.5]} castShadow receiveShadow><boxGeometry args={[13, 0.45, 7]} /><meshStandardMaterial color="#d2ccc0" roughness={0.9} /></mesh>
      {[-5.6, 5.6].map((x) => <mesh key={x} position={[x, 2.1, -1.5]} castShadow><boxGeometry args={[0.5, 4.2, 0.5]} /><meshStandardMaterial color="#bab4a8" roughness={0.9} /></mesh>)}
      {[[-3, -5.8], [3, -5.8], [-3, -3], [3, -3]].map(([x, z], k) => (
        <mesh key={k} position={[x, 4.17, z]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, 0.5]} /><meshStandardMaterial color="#000" emissive="#f2f6f8" emissiveIntensity={1.0 * lit} side={THREE.DoubleSide} /></mesh>
      ))}
      <pointLight position={[-3, 3.9, -4.4]} intensity={18 * lit} distance={12} color="#eef4f6" />
      <pointLight position={[3, 3.9, -4.4]} intensity={18 * lit} distance={12} color="#eef4f6" />
      {/* 遠くの木のかたまり（建物の向こう） */}
      {Array.from({ length: 14 }, (_, k) => (
        <mesh key={`t${k}`} position={[-40 + k * 6.2, 9 + random(`ht${k}`) * 3, -24 - random(`hz${k}`) * 6]}><sphereGeometry args={[4 + random(`hs${k}`) * 2, 12, 9]} /><meshStandardMaterial color="#1e2620" roughness={1} /></mesh>
      ))}
    </group>
  );
};

const DAWN_HOSP: Stops = [[0, "#a8867e"], [0.12, "#6e6680"], [0.45, "#2e3a5e"], [1, "#101830"]];

export const InsertAmbulance016: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "c") {
    // 夜明け前の I-5 の路肩に止まった救急車を、離れた所から（I-5 の場面 e と同じ光。トラックはその先に止まったまま）
    const cam: [CamKey, CamKey] = [{ pos: [29, 1.9, -4], target: [14.8, 1.6, -30], fov: 36 }, { pos: [28.6, 1.9, -5], target: [14.8, 1.6, -30], fov: 35.7 }];
    return (
      <Stage fog={0.003} exposure={1.45} bloom={0} bg="#4e4a5a" hemi={["#8a8aa8", "#1e1a16", 1.0]}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={2400} />
        <Sky010 stops={PREDAWN} r={1000} />
        <directionalLight position={[500, 30, -400]} intensity={0.35} color="#e0a888" />
        <Farmland tint={0.75} />
        <Highway />
        <Windbreak z={-520} x0={-500} x1={500} key0="wb6" />
        <Semi010 position={[14.6, 0.03, -62]} />
        <Ambulance16 position={[14.8, 0.03, -27]} head={0.9} />
        {/* 救急車のまわりを照らす弱い白い光（警光灯ではない。作業の灯り） */}
        <pointLight position={[17.5, 3.2, -24]} intensity={9} distance={12} color="#e8eef2" />
      </Stage>
    );
  }
  if (variant === "b") {
    // 救急車の中を、開いた後ろの扉から（だれもいない担架と、座席の小さな録音機へ、ゆっくり寄る）
    return (
      <Stage fog={0.004} exposure={1.0} bloom={0} bg="#141a28" hemi={["#6a7898", "#1a1816", 0.7]}>
        <Cam006 from={{ pos: [-6.1, 1.95, 9.0], target: [-6.0, 1.45, 3.5], fov: 50 }} to={{ pos: [-6.05, 1.92, 8.45], target: [-5.95, 1.45, 3.5], fov: 49.5 }} near={0.05} far={600} />
        <Sky010 stops={DAWN_HOSP} r={300} />
        <HospitalBay />
        <group position={[-6, 0.02, 4]}>
          <Ambulance16 position={[0, 0, 0]} open={1} shell={false} />
          <AmbulanceInside />
        </group>
      </Stage>
    );
  }
  // a：夜明け前、病院の救急の入口のひさしの下に止まった救急車（後ろを入口に向けて）
  const cam: [CamKey, CamKey] = [{ pos: [8.6, 1.7, 6.2], target: [-0.8, 1.7, -2.2], fov: 44 }, { pos: [8.2, 1.7, 5.7], target: [-0.8, 1.7, -2.2], fov: 43.6 }];
  return (
    <Stage fog={0.004} exposure={1.3} bloom={0} bg="#2a3048" hemi={["#8a94b4", "#2a2622", 1.0]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.2} far={600} />
      <Sky010 stops={DAWN_HOSP} r={300} />
      <HospitalBay />
      <Ambulance16 position={[-0.6, 0.02, -1.9]} rotY={Math.PI + 0.12} />
    </Stage>
  );
};

/* ---------- story_closet・costa_window d：窓を板でふさいだ部屋 ---------- */

/** 板でふさいだ窓（3枚の板。すき間から光る窓がのぞく）。前が +z */
const BoardedWindow: React.FC<{ position: V3; rotY?: number; glow: number; tint: string }> = ({ position, rotY = 0, glow, tint }) => {
  const wood = ["#8a7456", "#7e6a4e", "#94805e"];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, -0.005]}><planeGeometry args={[1.0, 1.12]} /><meshStandardMaterial color="#000" emissive={tint} emissiveIntensity={glow} /></mesh>
      {[[0, 0.6, 1.16, 0.07], [0, -0.6, 1.16, 0.07]].map(([x, y, w, h], k) => <mesh key={k} position={[x, y, 0.0]}><boxGeometry args={[w, h, 0.04]} /><meshStandardMaterial color="#e2ddd2" roughness={0.6} /></mesh>)}
      {[-0.54, 0.54].map((x) => <mesh key={x} position={[x, 0, 0.0]}><boxGeometry args={[0.07, 1.27, 0.04]} /><meshStandardMaterial color="#e2ddd2" roughness={0.6} /></mesh>)}
      {/* 3枚の板（少し傾けて打ち付けた形。すき間は 5cm ほど） */}
      {[0.36, 0.0, -0.37].map((y, k) => (
        <mesh key={y} position={[0.01 * (k - 1), y, 0.045 + k * 0.004]} rotation={[0, 0, (k - 1) * 0.025]} castShadow>
          <boxGeometry args={[1.32, 0.31, 0.024]} />
          <meshStandardMaterial color={wood[k]} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
};

/** 板でふさいだ部屋（x -2〜2、z -2〜2、天井 2.4）。奥の壁（z=-2）の x=0.6 にクローゼット（奥行き 0.7、中に棚と、天井へ伸びる金属の棒）、
 *  左の壁（x=-2）の z=-0.3 に板でふさいだ窓、手前の壁（z=2）の x -1.5〜-0.6 に閉じた扉、左の手前に小さな机 */
const ClosetRoom: React.FC<{ day: boolean; closet: number; desk: boolean }> = ({ day, closet, desk }) => {
  const wall = "#cfc8b8";
  const win = day ? "#fff2d8" : "#a8b8cc";
  const winGlow = day ? 1.4 : 0.85;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[4, 4]} /><meshStandardMaterial color="#7e7468" roughness={1} /></mesh>
      <Panel position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]} w={4} h={4} color="#e0dbd0" />
      <WallWithDoor position={[0, 0, -2]} x0={-2} x1={2} h={2.4} dx={0.0} dw={1.2} dh={2.0} color={wall} />
      <Panel position={[-2, 1.2, 0]} rotation={[0, Math.PI / 2, 0]} w={4} h={2.4} color={wall} />
      <Panel position={[2, 1.2, 0]} rotation={[0, -Math.PI / 2, 0]} w={4} h={2.4} color={wall} />
      <WallWithDoor position={[0, 0, 2]} rotY={Math.PI} x0={-2} x1={2} h={2.4} dx={0.6} dw={0.9} dh={2.03} color={wall} />
      <mesh position={[-1.99, 0.05, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[4, 0.1]} /><meshStandardMaterial color="#e8e4da" roughness={0.6} /></mesh>
      {/* クローゼットの中（奥行き 0.7）：壁、棚、天井へ伸びる金属の棒 */}
      <group position={[0.6, 0, -2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -0.35]}><planeGeometry args={[1.2, 0.7]} /><meshStandardMaterial color="#6e665c" roughness={1} /></mesh>
        <Panel position={[0, 1.2, -0.7]} w={1.2} h={2.4} color="#c4bcac" />
        {/* 横の壁は戸口の厚み（WallWithDoor の枠の板、奥行き 0.14）の奥から。同じ面に重ねると縞になる（F-001。昼の b で53コマ） */}
        <Panel position={[-0.6, 1.2, -0.42]} rotation={[0, Math.PI / 2, 0]} w={0.56} h={2.4} color="#c4bcac" />
        <Panel position={[0.6, 1.2, -0.42]} rotation={[0, -Math.PI / 2, 0]} w={0.56} h={2.4} color="#c4bcac" />
        <Panel position={[0, 2.0, -0.35]} rotation={[Math.PI / 2, 0, 0]} w={1.2} h={0.7} color="#d4cec2" />
        <mesh position={[0, 1.72, -0.48]} castShadow receiveShadow><boxGeometry args={[1.18, 0.03, 0.42]} /><meshStandardMaterial color="#e6e0d4" roughness={0.6} /></mesh>
        <mesh position={[0.4, 1.0, -0.38]} castShadow><cylinderGeometry args={[0.03, 0.03, 2.0, 16]} /><meshStandardMaterial color="#4e5258" roughness={0.3} metalness={0.8} /></mesh>
        <mesh position={[0.4, 1.995, -0.38]}><cylinderGeometry args={[0.05, 0.05, 0.012, 16]} /><meshStandardMaterial color="#8a8e92" roughness={0.3} metalness={0.7} /></mesh>
        <mesh position={[0.4, 0.006, -0.38]}><cylinderGeometry args={[0.05, 0.05, 0.012, 16]} /><meshStandardMaterial color="#8a8e92" roughness={0.3} metalness={0.7} /></mesh>
        {/* 引き戸2枚（closet：0＝閉じる、0.5＝少し開く、1＝開いて片側に寄せる） */}
        <mesh position={[-0.3, 1.0, 0.02]} castShadow><boxGeometry args={[0.6, 2.0, 0.03]} /><meshStandardMaterial color="#e8e4da" roughness={0.55} /></mesh>
        <mesh position={[0.3 - closet * 0.58, 1.0, 0.055]} castShadow><boxGeometry args={[0.6, 2.0, 0.03]} /><meshStandardMaterial color="#e2ded4" roughness={0.55} /></mesh>
        <pointLight position={[0.35, 1.5, -0.05]} intensity={day ? 0.8 : 1.8} distance={1.8} color={day ? "#fff0dc" : "#a4b4c8"} />
      </group>
      <BoardedWindow position={[-1.98, 1.45, -0.3]} rotY={Math.PI / 2} glow={winGlow} tint={win} />
      <pointLight position={[-1.6, 1.45, -0.3]} intensity={day ? 4 : 1.8} distance={6} color={win} />
      {/* 手前の扉（閉じたまま）と、扉の下からもれる光 */}
      <PanelDoor position={[-0.6, 0, 1.99]} rotY={Math.PI} w={0.9} color="#e4e0d6" />
      <mesh position={[-1.05, 0.006, 1.97]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.86, 0.05]} /><meshStandardMaterial color="#000" emissive="#ffd6a0" emissiveIntensity={day ? 0.5 : 1.3} /></mesh>
      {day ? null : <pointLight position={[-1.05, 0.06, 1.85]} intensity={0.9} distance={1.6} color="#ffcc90" />}
      {desk ? (
        <group position={[-1.6, 0, 1.15]}>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[0.6, 0.04, 1.0]} /><meshStandardMaterial color="#6a543c" roughness={0.6} /></mesh>
          {[[-0.26, -0.45], [0.26, -0.45], [-0.26, 0.45], [0.26, 0.45]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]}><boxGeometry args={[0.04, 0.72, 0.04]} /><meshStandardMaterial color="#5a4632" roughness={0.6} /></mesh>)}
        </group>
      ) : null}
    </group>
  );
};

/** 黒い革の手袋（平らに置いた形。手のひらと指） */
const Glove: React.FC<{ position: V3; rotY?: number; flip?: boolean }> = ({ position, rotY = 0, flip = false }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#141416", roughness: 0.38, metalness: 0.1 }), []);
  const sx = flip ? -1 : 1;
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[sx, 1, 1]}>
      <mesh position={[0, 0.012, 0.005]} scale={[1, 0.28, 1.35]} material={m} castShadow><sphereGeometry args={[0.048, 18, 12]} /></mesh>
      {/* 手首の筒（平たくつぶれた形） */}
      <mesh position={[0, 0.011, 0.09]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.32]} material={m} castShadow><cylinderGeometry args={[0.04, 0.043, 0.08, 18]} /></mesh>
      {[-0.027, -0.009, 0.009, 0.027].map((x, k) => (
        <mesh key={x} position={[x, 0.011, -0.075 - (k === 1 || k === 2 ? 0.008 : 0)]} rotation={[Math.PI / 2, 0, 0]} material={m} castShadow><capsuleGeometry args={[0.009, 0.05 + (k === 1 || k === 2 ? 0.012 : 0), 4, 8]} /></mesh>
      ))}
      <mesh position={[0.05, 0.011, -0.015]} rotation={[Math.PI / 2, 0, 0.7]} material={m}><capsuleGeometry args={[0.01, 0.04, 4, 8]} /></mesh>
    </group>
  );
};

/** 布のマスク（顔を覆う黒い編み地を平らに置いた形。目の横長の穴は机の色がのぞく） */
const ClothMask: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* 頭の形の縦長の布（上が -z）。平らに置いて、少しふくらむ */}
    <mesh position={[0, 0.012, 0]} scale={[0.82, 0.12, 1.4]} castShadow><sphereGeometry args={[0.11, 22, 14]} /><meshStandardMaterial color="#1c1c1e" roughness={1} /></mesh>
    {/* 2つの目の穴（机の色がのぞく） */}
    {[-0.032, 0.032].map((x) => (
      <mesh key={x} position={[x, 0.0255, -0.04]} rotation={[-Math.PI / 2, 0, 0]} scale={[1, 0.6, 1]}><circleGeometry args={[0.018, 20]} /><meshStandardMaterial color="#6a543c" roughness={0.6} /></mesh>
    ))}
  </group>
);

const ROOM_DARK = { exp: 1.55, hemi: ["#5e6a80", "#1a1816", 0.55] as [string, string, number], bg: "#14161c" };
const ROOM_DAY = { exp: 1.0, hemi: ["#efe8dc", "#5a5046", 0.95] as [string, string, number], bg: "#c4bcae" };

export const InsertStoryCloset010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const day = variant === "b";
  const R = day ? ROOM_DAY : ROOM_DARK;
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.55, 1.5, 1.3], target: [0.8, 1.1, -2.3], fov: 46 }, { pos: [1.5, 1.48, 1.05], target: [0.8, 1.1, -2.3], fov: 45.6 }],
    b: [{ pos: [-0.95, 1.55, 1.0], target: [0.7, 1.1, -2.3], fov: 48 }, { pos: [-0.85, 1.53, 0.8], target: [0.7, 1.1, -2.3], fov: 47.6 }],
    d: [{ pos: [0.4, 1.45, -0.9], target: [-1.05, 0.75, 2.0], fov: 46 }, { pos: [0.35, 1.44, -0.75], target: [-1.05, 0.75, 2.0], fov: 45.6 }],
    e: [{ pos: [-0.75, 1.3, 1.25], target: [-1.6, 0.76, 1.1], fov: 40 }, { pos: [-0.8, 1.27, 1.22], target: [-1.6, 0.76, 1.1], fov: 39.6 }],
  };
  // c：板のすき間が並ぶのでカメラは止める
  const cCam: CamKey = { pos: [1.0, 1.45, 0.7], target: [-2, 1.45, -0.3], fov: 44 };
  const [from, to] = variant === "c" ? [cCam, cCam] : cams[variant] ?? cams.a;
  return (
    <Stage fog={0} exposure={R.exp} bloom={0} bg={R.bg} hemi={R.hemi}>
      <Cam006 from={from} to={to} near={0.03} far={30} />
      <ClosetRoom day={day} closet={variant === "b" ? 1 : variant === "a" ? 0.62 : 0.35} desk={variant === "e" || variant === "d"} />
      {day ? <directionalLight position={[3, 3, 4]} intensity={1.0} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} shadow-bias={-0.0006} /> : null}
      {/* 暗い部屋でも、何の部屋か分かる明るさに（F-052）：カメラの後ろから弱い冷たい光 */}
      {day ? null : <pointLight position={[0.8, 2.1, 1.6]} intensity={1.4} distance={6} color="#8a9ab4" />}
      {variant === "e" ? (
        <group position={[-1.6, 0.76, 1.1]}>
          <Glove position={[0.06, 0, -0.2]} rotY={2.6} />
          <Glove position={[0.1, 0.008, -0.04]} rotY={2.15} flip />
          <ClothMask position={[-0.02, 0, 0.22]} rotY={1.4} />
          <pointLight position={[0.4, 0.5, 0]} intensity={0.8} distance={1.4} color="#b8c4d4" />
        </group>
      ) : null}
    </Stage>
  );
};

/** costa_window：d（昼の、板でふさいだ同じ部屋の窓。カメラは止める）。ほかの角度は Scenes010c */
export const InsertCostaWindow010d: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant !== "d") return <InsertCostaWindow010 variant={variant} />;
  const cam: CamKey = { pos: [0.6, 1.42, 1.2], target: [-2, 1.45, -0.35], fov: 42 };
  return (
    <Stage fog={0} exposure={ROOM_DAY.exp} bloom={0} bg={ROOM_DAY.bg} hemi={ROOM_DAY.hemi}>
      <Cam006 from={cam} to={cam} near={0.03} far={30} />
      <ClosetRoom day closet={0} desk={false} />
    </Stage>
  );
};

/* ---------- video_wall：白い壁の前の机と椅子、三脚のビデオカメラ ---------- */

/** 三脚に載せたビデオカメラ（黒。前が -z。録画の灯りは点けない。画面は閉じた形） */
const TripodCam: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const black = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1b1d", roughness: 0.45 }), []);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a3c40", roughness: 0.4, metalness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a) => (
        <group key={a} position={[0, 1.0, 0]} rotation={[0, a, 0]}>
          <mesh position={[0, -0.5, 0.2]} rotation={[-0.38, 0, 0]} material={metal} castShadow><cylinderGeometry args={[0.014, 0.011, 1.08, 10]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.04, 0]} material={metal}><cylinderGeometry args={[0.04, 0.04, 0.08, 14]} /></mesh>
      <mesh position={[0, 1.18, 0]} material={metal}><cylinderGeometry args={[0.016, 0.016, 0.24, 10]} /></mesh>
      <mesh position={[0, 1.31, 0]} material={metal}><boxGeometry args={[0.08, 0.04, 0.08]} /></mesh>
      <mesh position={[0.02, 1.33, 0.12]} rotation={[-0.3, 0.2, 0]} material={metal}><cylinderGeometry args={[0.01, 0.01, 0.26, 8]} /></mesh>
      {/* カメラ本体とレンズ、レンズのフード */}
      <group position={[0, 1.4, 0]}>
        <mesh material={black} castShadow><boxGeometry args={[0.11, 0.11, 0.24]} /></mesh>
        <mesh position={[0, 0.0, -0.15]} rotation={[Math.PI / 2, 0, 0]} material={black}><cylinderGeometry args={[0.04, 0.04, 0.08, 18]} /></mesh>
        <mesh position={[0, 0.0, -0.191]} rotation={[0, Math.PI, 0]}><circleGeometry args={[0.033, 18]} /><meshStandardMaterial color="#0c0e12" roughness={0.1} metalness={0.5} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0.0, 0.07, 0.02]} material={black}><boxGeometry args={[0.04, 0.03, 0.12]} /></mesh>
        {/* 閉じた小さな画面（左の面） */}
        <mesh position={[-0.062, 0.0, -0.02]} material={metal}><boxGeometry args={[0.012, 0.07, 0.1]} /></mesh>
      </group>
    </group>
  );
};

const VideoRoom: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5, 5]} /><meshStandardMaterial color="#6e665c" roughness={0.9} /></mesh>
    <Panel position={[0, 1.3, -2.2]} w={5} h={2.6} color="#eeece6" />
    <Panel position={[-2.5, 1.3, 0]} rotation={[0, Math.PI / 2, 0]} w={5} h={2.6} color="#e4e0d6" />
    <Panel position={[2.5, 1.3, 0]} rotation={[0, -Math.PI / 2, 0]} w={5} h={2.6} color="#e4e0d6" />
    <Panel position={[0, 2.6, 0]} rotation={[Math.PI / 2, 0, 0]} w={5} h={5} color="#e8e6e0" />
    <mesh position={[0, 0.05, -2.19]}><planeGeometry args={[5, 0.1]} /><meshStandardMaterial color="#d8d4ca" roughness={0.6} /></mesh>
    {/* 左の壁の窓（外は夜明け前の青。景色は見せない） */}
    <LitWindow position={[-2.47, 1.5, -0.6]} rotY={Math.PI / 2} w={1.1} h={1.2} glow={0.55} tint="#3e5a96" dress="none" frame="#e2ded4" />
    <pointLight position={[-2.0, 1.5, -0.6]} intensity={1.0} distance={4} color="#5a76b0" />
    {/* 机（空いている）と、白い壁を背にした空いた椅子 */}
    <group position={[0, 0, -1.25]}>
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.2, 0.04, 0.62]} /><meshStandardMaterial color="#8a7a66" roughness={0.6} /></mesh>
      {[[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]}><boxGeometry args={[0.04, 0.72, 0.04]} /><meshStandardMaterial color="#4a4038" roughness={0.6} /></mesh>)}
      <mesh position={[0.32, 0.81, 0.05]} castShadow><cylinderGeometry args={[0.035, 0.03, 0.11, 18]} /><meshStandardMaterial color="#dfe8ee" roughness={0.1} transparent opacity={0.6} /></mesh>
    </group>
    <OfficeChair position={[0, 0, -1.75]} />
    {/* 三脚のカメラ（机の向こうの椅子に向ける） */}
    <TripodCam position={[0.35, 0, 0.8]} rotY={0.12} />
    {/* 部屋の灯り（天井の白い面）と、柔らかい光 */}
    <mesh position={[0, 2.59, -0.3]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.9, 0.9]} /><meshStandardMaterial color="#000" emissive="#f6f2ea" emissiveIntensity={0.9} side={THREE.DoubleSide} /></mesh>
    <pointLight position={[0, 2.3, -0.3]} intensity={6} distance={7} color="#f6efe2" />
    <pointLight position={[1.2, 1.6, 1.2]} intensity={2.2} distance={5} color="#fff4e4" />
  </group>
);

export const InsertVideoWall010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // a：三脚のカメラを斜め後ろから（カメラの向こうに、空いた机と椅子と白い壁）
    a: [{ pos: [0.95, 1.58, 2.0], target: [-0.05, 1.08, -1.6], fov: 44 }, { pos: [0.9, 1.56, 1.82], target: [-0.05, 1.08, -1.6], fov: 43.6 }],
    // b：右の横から（三脚のカメラ、空いた椅子、左の壁の窓の青）
    b: [{ pos: [2.2, 1.5, 0.4], target: [-2.4, 1.2, -0.8], fov: 50 }, { pos: [2.1, 1.49, 0.3], target: [-2.4, 1.2, -0.8], fov: 49.6 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#9a9890" hemi={["#eeeae2", "#4a443e", 0.85]}>
      <Cam006 from={from} to={to} near={0.03} far={30} />
      <VideoRoom />
    </Stage>
  );
};
