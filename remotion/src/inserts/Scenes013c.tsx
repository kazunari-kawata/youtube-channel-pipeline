/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（3）：家・トレーラーハウス・夜の倉庫と移動・森のバン。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   home_97（1997年の家の台所。家の外・通りは見せない。人は手元だけ）
 *     a 夕方のテーブルの請求書の封筒とマグ  b 夜、壁掛けの電話の受話器を持つ手元  c 夜のテーブルの走り書きのメモと鉛筆（窓の外は暗い）
 *     d 2000年夏の昼のテーブル：手書きの便せん数枚とボールペン、マグ（窓の光。人物なし。止める）  e 同じテーブルの便せんに寄る（脇に白い封筒。止める）（2026-12-03、F-124）
 *   trailer_97（森の中の横長のトレーラーハウス。実在の家に似せない、通りは出さない）  a 夏の夕方、家の前に立つ男の遠い姿  b 秋の夕方の別の角度（古いピックアップ、窓に明かり）
 *   warehouse_97 a（夜の倉庫の中：無地の白いバン、濃い色のピックアップ、青いドラム缶の列、裸電球。人は遠いシルエット3人。カメラは止める）
 *   airport_closed_97 a（夜の閉まった小さな空港：暗いターミナルと外の灯り、照らされた管制塔、駐機場の小型の旅客機、駐車場の小型トラック、遠い人影1人）
 *   bus_night_97 a（夜の長距離バスの中：手前の座席の背、窓辺の男の頭と肩の輪郭、窓の外をゆっくり流れる遠い灯り）
 *   van_woods a（昼の森の未舗装の道に止まった無地の白いバン。木漏れ日。遠くに捜査官の人影。カメラは止める）
 * 実在の車名・会社のしるし・読める文字は入れない。チラつき対策：カメラは止めるか、ゆっくり。窓の外の灯りはぼけた大きな点で、ゆっくり流す。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, CHAMBERS_97, GHANTT_97, WORKERS_97 } from "./People013";
import { Forest, Jet727 } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010, Stops } from "./Scenes010b";
import { Pickup97, Van97 } from "./Scenes013a";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);
/** 電話を耳に当てる右腕（Scenes013b の PHONE_ARM と同じ形） */
const PHONE_ARM_013: Record<string, [number, number, number]> = { "DEF-upper_armR": [1.15, 0, 0.55], "DEF-forearmR": [1.9, 0, 0] };
const seat = (x: number, z: number, rotY: number): V3 => [x + 0.3 * Math.sin(rotY), 0, z + 0.3 * Math.cos(rotY)];
const rep = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};
/** 倉庫の3人目（遠いシルエット。会社の制服にしない） */
const WORKER_C: Build = { shoulder: 0.9, width: 1.04, jacket: "#3e4a3a", trousers: "#33353a", shoes: "#1a1a1a", skin: "#16110e", hair: "#2a2018" };

/* ---------- 質感 ---------- */

/** 台所の床（ビニールの床材。淡い市松） */
const vinylTex = () =>
  canvasTex("vinyl013", 128, 128, (c) => {
    c.fillStyle = "#c9c0a8"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "#bdb39a"; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64);
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(90,80,60,${random(`vn${i}`) * 0.1})`; c.fillRect(random(`vx${i}`) * 128, random(`vy${i}`) * 128, 2, 2); }
  });
/** 壁紙（淡い地に、ごく淡い小さな花の点。縞は描かない） */
const paperWallTex = () =>
  canvasTex("wallpaper013", 128, 128, (c) => {
    c.fillStyle = "#d8cfb6"; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 16; i++) { c.fillStyle = "rgba(150,120,90,0.12)"; c.beginPath(); c.arc((i % 4) * 32 + 16 + (Math.floor(i / 4) % 2) * 16, Math.floor(i / 4) * 32 + 16, 5, 0, Math.PI * 2); c.fill(); }
  });
/** 窓つきの封筒（請求書。窓の中は読めない線） */
const envelopeTex = (seed: number) =>
  canvasTex(`env013-${seed}`, 256, 112, (c) => {
    c.fillStyle = seed % 3 === 0 ? "#efe9da" : seed % 3 === 1 ? "#e9e2cf" : "#e2dccb"; c.fillRect(0, 0, 256, 112);
    c.fillStyle = "#cfd6d8"; c.fillRect(30, 48, 120, 40);
    c.fillStyle = "rgba(40,40,40,0.55)"; for (let k = 0; k < 3; k++) c.fillRect(38, 56 + k * 10, 60 + random(`ev${seed}${k}`) * 40, 3);
    c.fillStyle = "rgba(40,40,40,0.45)"; c.fillRect(14, 12, 70, 3); c.fillRect(14, 20, 50, 3);
    c.fillStyle = "rgba(120,120,120,0.5)"; c.fillRect(212, 10, 30, 22);
  });
/** 手帳のメモ（白い紙に走り書きの線と、丸で囲んだ線。数字は描かない） */
const memoTex = () =>
  canvasTex("memo013", 256, 320, (c) => {
    c.fillStyle = "#f2efe6"; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = "rgba(140,160,190,0.45)"; c.lineWidth = 2;
    for (let y = 40; y < 320; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
    c.strokeStyle = "rgba(30,30,40,0.75)"; c.lineWidth = 3;
    for (let r = 0; r < 7; r++) {
      const y = 56 + r * 30;
      c.beginPath(); c.moveTo(24, y);
      for (let x = 24; x < 70 + random(`mm${r}`) * 120; x += 6) c.lineTo(x, y + (random(`mn${r}${x}`) - 0.5) * 8);
      c.stroke();
    }
    c.beginPath(); c.ellipse(170, 150, 50, 22, -0.1, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(24, 268); c.lineTo(220, 268); c.stroke();
  });
/** 手書きの便せん（淡い罫線に、読めない筆記の線。名前・日付・数字は描かない。2026-12-03、F-124） */
const letterTex = (seed: number) =>
  canvasTex(`letter013-${seed}`, 256, 340, (c) => {
    c.fillStyle = "#f6f2e6"; c.fillRect(0, 0, 256, 340);
    c.strokeStyle = "rgba(130,160,200,0.4)"; c.lineWidth = 2;
    for (let y = 34; y < 340; y += 22) { c.beginPath(); c.moveTo(14, y); c.lineTo(242, y); c.stroke(); }
    c.strokeStyle = "rgba(25,35,80,0.75)"; c.lineWidth = 2.6;
    for (let r = 0; r < 13; r++) {
      const y = 30 + r * 22;
      const end = r === 12 ? 90 + random(`le${seed}${r}`) * 60 : 200 + random(`le${seed}${r}`) * 36;
      c.beginPath(); c.moveTo(22, y);
      for (let x = 22; x < end; x += 5) c.lineTo(x, y - 4 + Math.sin(x * 0.55 + r + seed) * 3 + (random(`lf${seed}${r}${x}`) - 0.5) * 3);
      c.stroke();
    }
  });
/** 横張りの外壁（トレーラーハウス。目は淡く太め） */
const sidingTex = (base: string) =>
  canvasTex(`siding013-${base}`, 128, 128, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) { c.fillStyle = "rgba(0,0,0,0.08)"; c.fillRect(0, y, 128, 3); c.fillStyle = "rgba(255,255,255,0.06)"; c.fillRect(0, y + 3, 128, 2); }
  });
/** 波板の壁（倉庫の中。明暗の差は小さく、目は太め） */
const ribTex = () =>
  canvasTex("rib013c", 256, 64, (c) => {
    c.fillStyle = "#8a8a84"; c.fillRect(0, 0, 256, 64);
    for (let k = 0; k < 8; k++) {
      const g = c.createLinearGradient(k * 32, 0, k * 32 + 32, 0);
      g.addColorStop(0, "rgba(0,0,0,0.10)"); g.addColorStop(0.5, "rgba(255,255,255,0.06)"); g.addColorStop(1, "rgba(0,0,0,0.10)");
      c.fillStyle = g; c.fillRect(k * 32, 0, 32, 64);
    }
  });
export const concreteTex = () =>
  canvasTex("concrete013", 256, 256, (c) => {
    c.fillStyle = "#7c7a74"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 30; i++) { c.fillStyle = `rgba(50,45,40,${0.05 + random(`cs${i}`) * 0.08})`; c.beginPath(); c.ellipse(random(`cx${i}`) * 256, random(`cy${i}`) * 256, 14 + random(`cr${i}`) * 30, 8 + random(`cq${i}`) * 20, random(`ca${i}`) * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(40,40,40,0.25)"; c.fillRect(0, 0, 256, 3); c.fillRect(0, 0, 3, 256);
  });
const grassTex = (tone: string) =>
  canvasTex(`grass013-${tone}`, 256, 256, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { c.fillStyle = random(`gg${i}`) < 0.5 ? "rgba(40,50,25,0.25)" : "rgba(150,140,90,0.2)"; c.fillRect(random(`gx${i}`) * 256, random(`gy${i}`) * 256, 2, 3); }
  });
const dirtTex = () =>
  canvasTex("dirt013", 256, 256, (c) => {
    c.fillStyle = "#86735a"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2500; i++) { c.fillStyle = random(`dd${i}`) < 0.5 ? "rgba(70,55,40,0.25)" : "rgba(170,150,120,0.2)"; c.fillRect(random(`dx${i}`) * 256, random(`dy${i}`) * 256, 3, 2); }
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(60,45,30,0.15)"; c.fillRect(70 + i * 3, 0, 18, 256); c.fillRect(168 + i * 3, 0, 18, 256); }
  });

/* ---------- 共通の部品 ---------- */

/** 広葉樹（幹と丸い葉のかたまり）。影を落とす。color は葉の色 */
const LeafTree: React.FC<{ position: V3; h: number; color: string; seed: number }> = ({ position, h, color, seed }) => (
  <group position={position}>
    <mesh position={[0, h * 0.3, 0]} castShadow><cylinderGeometry args={[h * 0.025, h * 0.04, h * 0.6, 7]} /><meshStandardMaterial color="#4a3a2c" roughness={1} /></mesh>
    {[0, 1, 2].map((k) => (
      <mesh key={k} position={[(random(`lt${seed}${k}`) - 0.5) * h * 0.3, h * (0.62 + k * 0.12), (random(`lu${seed}${k}`) - 0.5) * h * 0.3]} castShadow>
        <sphereGeometry args={[h * (0.26 - k * 0.04), 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    ))}
  </group>
);
export const LeafWood: React.FC<{ seed: number; n: number; x: [number, number]; z: [number, number]; h: [number, number]; colors: string[]; avoid?: (x: number, z: number) => boolean }> = ({ seed, n, x, z, h, colors, avoid }) => {
  const trees = useMemo(() => {
    const out: { p: V3; h: number; c: string; s: number }[] = [];
    for (let i = 0; i < n * 3 && out.length < n; i++) {
      const px = x[0] + random(`wx${seed}-${i}`) * (x[1] - x[0]), pz = z[0] + random(`wz${seed}-${i}`) * (z[1] - z[0]);
      if (avoid?.(px, pz)) continue;
      out.push({ p: [px, 0, pz], h: h[0] + random(`wh${seed}-${i}`) * (h[1] - h[0]), c: colors[Math.floor(random(`wc${seed}-${i}`) * colors.length)], s: seed * 100 + i });
    }
    return out;
  }, [seed, n, x, z, h, colors, avoid]);
  return <group>{trees.map((t, i) => <LeafTree key={i} position={t.p} h={t.h} color={t.c} seed={t.s} />)}</group>;
};

/** 柱の上の灯り（ナトリウム灯）。前は +x へ腕を出す */
export const PoleLamp: React.FC<{ position: V3; h?: number; intensity?: number; color?: string; armDir?: number }> = ({ position, h = 7, intensity = 700, color = "#ffad5a", armDir = 1 }) => {
  const spot = useMemo(() => {
    const l = new THREE.SpotLight(color, intensity, 0, 0.9, 0.6, 2);
    l.position.set(armDir * 1.0, h - 0.2, 0);
    l.target.position.set(armDir * 1.0, 0, 0);
    return l;
  }, [color, intensity, h, armDir]);
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.09, 0.12, h, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[armDir * 0.5, h, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.0, 8]} /><meshStandardMaterial color="#2a2b2d" /></mesh>
      <mesh position={[armDir * 1.0, h - 0.08, 0]}><boxGeometry args={[0.6, 0.16, 0.34]} /><meshStandardMaterial color="#333" emissive={color} emissiveIntensity={2.4} /></mesh>
      <primitive object={spot} />
      <primitive object={spot.target} />
    </group>
  );
};

/* ---------- home_97：1997年の家の台所 ---------- */

/** 受話器（持ち手は y の向き。耳当てと送話口は +z の側へ出る） */
export const Handset: React.FC = () => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d2c9b0", roughness: 0.5 }), []);
  return (
    <group>
      <mesh material={shell} castShadow><capsuleGeometry args={[0.017, 0.15, 4, 10]} /></mesh>
      {[-0.085, 0.085].map((y) => (
        <group key={y} position={[0, y, 0.016]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={shell} castShadow><cylinderGeometry args={[0.03, 0.026, 0.03, 18]} /></mesh>
          <mesh position={[0, 0, 0.0155]}><circleGeometry args={[0.024, 18]} /><meshStandardMaterial color="#b8ae94" roughness={0.6} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** 壁掛けの電話（ベージュ。前が +z）。handset=false で受話器を外した形 */
const WallPhone: React.FC<{ position: V3; rotY?: number; handset?: boolean }> = ({ position, rotY = 0, handset = true }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d2c9b0", roughness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0, 0.03]} material={shell} castShadow><boxGeometry args={[0.12, 0.22, 0.06]} /></mesh>
      {Array.from({ length: 12 }, (_, k) => (
        <mesh key={k} position={[-0.028 + (k % 3) * 0.028, 0.03 - Math.floor(k / 3) * 0.026, 0.062]}><boxGeometry args={[0.02, 0.018, 0.006]} /><meshStandardMaterial color="#9a9282" roughness={0.5} /></mesh>
      ))}
      {handset ? (
        <group position={[0, 0, 0.1]} rotation={[0, Math.PI, 0]}>
          <Handset />
        </group>
      ) : null}
      {/* 受話器を掛ける爪 */}
      <mesh position={[0, 0.075, 0.075]}><boxGeometry args={[0.03, 0.02, 0.03]} /><meshStandardMaterial color="#b9b09a" roughness={0.5} /></mesh>
    </group>
  );
};

/** 巻いた電話のコード（from から to へ、らせんで。下へ少し垂れる） */
const CoilCord: React.FC<{ from: V3; to: V3; sag?: number }> = ({ from, to, sag = 0.12 }) => {
  const geo = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const pts: THREE.Vector3[] = [];
    const n = 360, turns = 34;
    const dir = b.clone().sub(a).normalize();
    const side = new THREE.Vector3(0, 1, 0).cross(dir).normalize();
    const up = dir.clone().cross(side).normalize();
    for (let i = 0; i <= n; i++) {
      const u = i / n, ang = u * turns * Math.PI * 2;
      const p = a.clone().lerp(b, u);
      p.y -= Math.sin(u * Math.PI) * sag;
      p.add(side.clone().multiplyScalar(Math.cos(ang) * 0.01)).add(up.clone().multiplyScalar(Math.sin(ang) * 0.01));
      pts.push(p);
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 700, 0.003, 6, false);
  }, [from, to, sag]);
  return <mesh geometry={geo}><meshStandardMaterial color="#c9bea4" roughness={0.7} /></mesh>;
};

/** マグカップ（取っ手つき） */
const Mug: React.FC<{ position: V3; rotY?: number; color?: string }> = ({ position, rotY = 0, color = "#3c5a48" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.042, 0.04, 0.1, 20]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
    <mesh position={[0, 0.096, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.036, 20]} /><meshStandardMaterial color="#2a1a10" roughness={0.2} /></mesh>
    <mesh position={[0.05, 0.05, 0]}><torusGeometry args={[0.026, 0.007, 8, 16, Math.PI]} /><meshStandardMaterial color={color} roughness={0.4} /></mesh>
  </group>
);

/** 鉛筆（黄色い六角の軸） */
const Pencil: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.0048, 0.0048, 0.16, 6]} /><meshStandardMaterial color="#d6a73a" roughness={0.5} /></mesh>
    <mesh position={[0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.0048, 0.02, 6]} /><meshStandardMaterial color="#d9bf92" roughness={0.8} /></mesh>
    <mesh position={[-0.092, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.0048, 0.0048, 0.024, 10]} /><meshStandardMaterial color="#c99a92" roughness={0.8} /></mesh>
  </group>
);

/** 台所（x -2.5〜2.5、z -2〜2.5、高さ 2.5）。奥の壁に流しと窓、右の壁に電話、真ん中にテーブル。look で窓の外と灯り */
const Kitchen: React.FC<{ look: "evening" | "night" | "day"; phone: boolean }> = ({ look, phone }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(vinylTex(), 10, 9), roughness: 0.55 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(paperWallTex(), 20, 10), roughness: 0.95 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5636", roughness: 0.6 }), []);
  const evening = look === "evening";
  const day = look === "day";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.25]} material={floor} receiveShadow><planeGeometry args={[5, 4.5]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.5, 0.25]}><planeGeometry args={[5, 4.5]} /><meshStandardMaterial color="#e2dccc" roughness={0.95} /></mesh>
      <mesh position={[0, 1.25, -2]} material={wall} receiveShadow><planeGeometry args={[5, 2.5]} /></mesh>
      <mesh position={[2.5, 1.25, 0.25]} rotation={[0, -Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[4.5, 2.5]} /></mesh>
      <mesh position={[-2.5, 1.25, 0.25]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[4.5, 2.5]} /></mesh>
      <mesh position={[0, 1.25, 2.5]} rotation={[0, Math.PI, 0]} material={wall}><planeGeometry args={[5, 2.5]} /></mesh>
      {/* 流しの台・吊り戸棚（木） */}
      <mesh position={[-1.1, 0.45, -1.7]} material={wood} castShadow receiveShadow><boxGeometry args={[2.6, 0.9, 0.6]} /></mesh>
      <mesh position={[-1.1, 0.915, -1.69]} receiveShadow><boxGeometry args={[2.64, 0.03, 0.64]} /><meshStandardMaterial color="#cfc6ae" roughness={0.5} /></mesh>
      {[-2.05, 0.05].map((x) => <mesh key={x} position={[x, 1.85, -1.83]} material={wood} castShadow><boxGeometry args={[0.8, 0.7, 0.34]} /></mesh>)}
      {/* 流しの上の窓（外は空だけ。通りは見せない）とカーテン */}
      <group position={[-1.0, 1.55, -1.99]}>
        <mesh position={[0, 0, 0.004]}><planeGeometry args={[0.95, 0.75]} /><meshStandardMaterial color="#000" emissive={day ? "#eef2ee" : evening ? "#d99a6a" : "#0d1222"} emissiveIntensity={day ? 1.05 : evening ? 0.9 : 0.8} /></mesh>
        {[-1, 1].map((s) => <mesh key={s} position={[s * 0.5, 0, 0.03]}><boxGeometry args={[0.05, 0.85, 0.05]} /><meshStandardMaterial color="#e6e0d2" roughness={0.6} /></mesh>)}
        {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * 0.4, 0.03]}><boxGeometry args={[1.05, 0.05, 0.05]} /><meshStandardMaterial color="#e6e0d2" roughness={0.6} /></mesh>)}
        <mesh position={[0, 0, 0.03]}><boxGeometry args={[0.04, 0.75, 0.04]} /><meshStandardMaterial color="#e6e0d2" roughness={0.6} /></mesh>
        {[-1, 1].map((s) => <mesh key={`c${s}`} position={[s * 0.56, 0.05, 0.06]}><boxGeometry args={[0.2, 0.85, 0.03]} /><meshStandardMaterial color="#b9a274" roughness={0.9} /></mesh>)}
      </group>
      {/* テーブルと椅子（木） */}
      <group position={[0.55, 0, 0.35]}>
        <mesh position={[0, 0.74, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[1.1, 0.04, 0.8]} /></mesh>
        {[[-0.5, -0.35], [0.5, -0.35], [-0.5, 0.35], [0.5, 0.35]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]} material={wood}><boxGeometry args={[0.05, 0.72, 0.05]} /></mesh>)}
        {[[-0.25, -0.62, 0], [0.3, 0.62, Math.PI]].map(([x, z, r], k) => (
          <group key={k} position={[x, 0, z]} rotation={[0, r, 0]}>
            <mesh position={[0, 0.45, 0]} material={wood} castShadow><boxGeometry args={[0.42, 0.04, 0.4]} /></mesh>
            <mesh position={[0, 0.72, -0.19]} material={wood}><boxGeometry args={[0.42, 0.5, 0.03]} /></mesh>
            {[[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]].map(([a, b], j) => <mesh key={j} position={[a, 0.22, b]} material={wood}><boxGeometry args={[0.03, 0.44, 0.03]} /></mesh>)}
          </group>
        ))}
      </group>
      {/* テーブルの上の吊り下げの灯り（笠の内側が光る） */}
      <group position={[0.55, 1.95, 0.35]}>
        <mesh position={[0, 0.27, 0]}><cylinderGeometry args={[0.008, 0.008, 0.55, 6]} /><meshStandardMaterial color="#222" /></mesh>
        <mesh><sphereGeometry args={[0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#c8b48c" roughness={0.6} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.19, 20]} /><meshStandardMaterial color="#000" emissive="#ffe2b4" emissiveIntensity={day ? 0 : 0.9} side={THREE.DoubleSide} /></mesh>
        <pointLight position={[0, -0.12, 0]} intensity={day ? 0 : evening ? 5 : 7} distance={5} decay={1.6} color="#ffd6a0" castShadow={!day} shadow-mapSize={[1024, 1024]} shadow-bias={-0.001} />
      </group>
      {/* 壁の電話（右の壁） */}
      {phone ? <WallPhone position={[2.49, 1.45, -0.6]} rotY={-Math.PI / 2} handset={false} /> : <WallPhone position={[2.49, 1.45, -0.6]} rotY={-Math.PI / 2} />}
    </group>
  );
};

export const InsertHome013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const p = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夕方のテーブル：封筒の束とマグ（少しだけ寄る）
    a: [{ pos: [1.05, 1.2, 1.05], target: [0.48, 0.76, 0.3], fov: 38 }, { pos: [1.02, 1.18, 1.0], target: [0.48, 0.76, 0.3], fov: 38 }],
    // 夜の壁の電話：受話器を耳に当てて立つガントを、台所の中から斜め後ろに（2026-11-30 checks：手元の寄りは、手が丸い塊に見えたので引いた。カメラは吊り下げの灯りとガントを結ぶ線の上に置き、壁に落ちる影を本人の後ろに隠す）
    b: [{ pos: [0.12, 1.55, 0.72], target: [2.2, 1.25, -0.8], fov: 42 }, { pos: [0.18, 1.55, 0.66], target: [2.2, 1.25, -0.8], fov: 42 }],
    // 夜のテーブル：メモと鉛筆、奥に暗い窓
    c: [{ pos: [1.3, 1.2, 1.35], target: [0.2, 0.86, -0.4], fov: 40 }, { pos: [1.28, 1.19, 1.31], target: [0.2, 0.86, -0.4], fov: 40 }],
    // 2000年夏の昼のテーブル：手書きの便せんとボールペン（斜め上から。止める。2026-12-03）
    d: [{ pos: [1.35, 1.32, 1.25], target: [0.45, 0.78, 0.15], fov: 40 }, { pos: [1.35, 1.32, 1.25], target: [0.45, 0.78, 0.15], fov: 40 }],
    // 同じテーブルの便せんに寄る（止める）
    e: [{ pos: [0.82, 1.16, 0.6], target: [0.42, 0.77, 0.12], fov: 38 }, { pos: [0.82, 1.16, 0.6], target: [0.42, 0.77, 0.12], fov: 38 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const evening = variant === "a";
  const day = variant === "d" || variant === "e";
  return (
    <Stage fog={0.02} exposure={1.0} bloom={0} bg={day ? "#d8d4c8" : evening ? "#4a3a2e" : "#0b0c10"} hemi={day ? ["#f4f2ea", "#6a5a46", 1.0] : evening ? ["#f0d8b8", "#4a3a2a", 0.7] : ["#7a7a8a", "#1a140e", 0.35]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      {evening ? <directionalLight position={[-3, 3, -6]} intensity={1.4} color="#ffb27a" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} /> : null}
      {day ? <directionalLight position={[-2.5, 4, -6]} intensity={1.6} color="#fff4e2" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} /> : null}
      <Kitchen look={day ? "day" : evening ? "evening" : "night"} phone={variant === "b"} />
      {variant === "a" ? (
        <group position={[0.55, 0.76, 0.35]}>
          {[0, 1, 2, 3, 4].map((k) => (
            <mesh key={k} position={[-0.15 + (random(`en${k}`) - 0.5) * 0.06, 0.002 + k * 0.0025, -0.02 + (random(`eo${k}`) - 0.5) * 0.05]} rotation={[-Math.PI / 2, 0, (random(`ep${k}`) - 0.5) * 0.5]} receiveShadow>
              <planeGeometry args={[0.24, 0.105]} />
              <meshStandardMaterial map={envelopeTex(k)} roughness={0.95} />
            </mesh>
          ))}
          <mesh position={[0.08, 0.004, 0.14]} rotation={[-Math.PI / 2, 0, 0.6]}><planeGeometry args={[0.24, 0.105]} /><meshStandardMaterial map={envelopeTex(7)} roughness={0.95} /></mesh>
          <Mug position={[0.25, 0, -0.08]} rotY={0.8} />
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          {/* 壁の電話の前で、受話器を右の耳に当てて立つガント（壁の方を向く。顔なし）。コードは電話から耳もとへ（細かいらせんは遠目でチラつくので、なめらかな線） */}
          <Figure clip="Idle_Loop" position={[2.0, 0, -0.85]} rotationY={Math.PI / 2} build={GHANTT_97} glasses={false} pose={PHONE_ARM_013} />
          <mesh>
            <tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(2.44, 1.36, -0.6), new THREE.Vector3(2.3, 1.12, -0.6), new THREE.Vector3(2.14, 1.2, -0.68), new THREE.Vector3(2.07, 1.5, -0.74)]), 24, 0.006, 6, false]} />
            <meshStandardMaterial color="#c8bea4" roughness={0.6} />
          </mesh>
        </group>
      ) : null}
      {variant === "c" ? (
        <group position={[0.55, 0.76, 0.35]}>
          {/* 2026-12-01 checks：メモと鉛筆が画面の下で字幕（F-105）の帯に隠れたので、テーブルの奥へ（画面の高さの約7割より上に。カメラはそのまま） */}
          <mesh position={[-0.05, 0.002, -0.15]} rotation={[-Math.PI / 2, 0, 0.18]} receiveShadow><planeGeometry args={[0.15, 0.2]} /><meshStandardMaterial map={memoTex()} roughness={0.95} /></mesh>
          <Pencil position={[0.07, 0.006, -0.11]} rotY={-0.9} />
          <Mug position={[0.27, 0, -0.33]} rotY={2.2} color="#7a6a54" />
        </group>
      ) : null}
      {day ? (
        <group position={[0.55, 0.76, 0.35]}>
          {/* 手書きの便せん3枚（少しずらして重ねる）、ボールペン、マグ。e は脇に白い封筒（2026-12-03、F-124） */}
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[-0.16 + k * 0.1, 0.002 + k * 0.0015, -0.08 + k * 0.03]} rotation={[-Math.PI / 2, 0, 0.12 - k * 0.1]} receiveShadow>
              <planeGeometry args={[0.18, 0.24]} /><meshStandardMaterial map={letterTex(k)} roughness={0.95} />
            </mesh>
          ))}
          <mesh position={[0.15, 0.008, 0.05]} rotation={[0, -0.5, Math.PI / 2]}><cylinderGeometry args={[0.0055, 0.0055, 0.14, 8]} /><meshStandardMaterial color="#1e2a4a" roughness={0.4} /></mesh>
          {variant === "e" ? <mesh position={[0.24, 0.003, -0.2]} rotation={[-Math.PI / 2, 0, -0.3]} receiveShadow><planeGeometry args={[0.24, 0.105]} /><meshStandardMaterial color="#f2f0ea" roughness={0.95} /></mesh> : null}
          <Mug position={[-0.36, 0, -0.26]} rotY={1.4} color="#3c5a48" />
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- trailer_97：森の中のトレーラーハウス ---------- */

/** 横長のトレーラーハウス（長さ 18m、幅 4.2m。下はスカートで囲む）。正面（入口の側）は +z。lit は窓の明かり */
const TrailerHome: React.FC<{ position: V3; rotY?: number; lit?: number }> = ({ position, rotY = 0, lit = 0 }) => {
  const L = 18, W = 4.2, H = 2.6, base = 0.7;
  const siding = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(sidingTex("#d9d2bf"), L / 2, H / 2), roughness: 0.7 }), []);
  const sidingEnd = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(sidingTex("#d9d2bf"), W / 2, H / 2), roughness: 0.7 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1c2228", roughness: 0.2, metalness: 0.4, emissive: "#ffc98a", emissiveIntensity: lit }), [lit]);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9a59a", roughness: 0.5, metalness: 0.3 }), []);
  const windows = [-7, -4.6, -1.2, 3.2, 6.4];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, base + H / 2, 0]} castShadow receiveShadow><boxGeometry args={[L, H, W]} /><meshStandardMaterial color="#cfc8b4" roughness={0.8} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[0, base + H / 2, s * (W / 2 + 0.01)]} rotation={[0, s > 0 ? 0 : Math.PI, 0]} material={siding}><planeGeometry args={[L, H]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`e${s}`} position={[s * (L / 2 + 0.01), base + H / 2, 0]} rotation={[0, s * Math.PI / 2, 0]} material={sidingEnd}><planeGeometry args={[W, H]} /></mesh>)}
      {/* 茶色の帯（横に1本） */}
      <mesh position={[0, base + 0.55, W / 2 + 0.02]}><planeGeometry args={[L, 0.22]} /><meshStandardMaterial color="#7a5a3c" roughness={0.7} /></mesh>
      {/* 屋根（ゆるい山） */}
      <mesh position={[0, base + H + 0.08, 0]} castShadow><boxGeometry args={[L + 0.1, 0.16, W + 0.1]} /><meshStandardMaterial color="#9a9890" roughness={0.6} metalness={0.2} /></mesh>
      {/* スカート（下の囲い） */}
      <mesh position={[0, base / 2, 0]} receiveShadow><boxGeometry args={[L - 0.1, base, W - 0.1]} /><meshStandardMaterial color="#8a8470" roughness={0.9} /></mesh>
      {/* 窓（暗いガラス、枠） */}
      {windows.map((x) => (
        <group key={x} position={[x, base + 1.45, W / 2 + 0.03]}>
          <mesh material={glass}><planeGeometry args={[1.0, 0.85]} /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.52, 0, 0.01]} material={trim}><boxGeometry args={[0.05, 0.9, 0.03]} /></mesh>)}
          {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * 0.45, 0.01]} material={trim}><boxGeometry args={[1.08, 0.05, 0.03]} /></mesh>)}
        </group>
      ))}
      {/* 入口の扉と木の段 */}
      <mesh position={[1.0, base + 1.0, W / 2 + 0.03]}><planeGeometry args={[0.85, 2.0]} /><meshStandardMaterial color="#8c8676" roughness={0.6} /></mesh>
      <mesh position={[1.0, base + 1.2, W / 2 + 0.035]}><planeGeometry args={[0.4, 0.35]} /><meshStandardMaterial color="#1c2228" emissive="#ffc98a" emissiveIntensity={lit * 0.8} /></mesh>
      <group position={[1.0, 0, W / 2 + 0.6]}>
        <mesh position={[0, 0.55, -0.15]} castShadow><boxGeometry args={[1.4, 0.1, 0.9]} /><meshStandardMaterial color="#7a6248" roughness={0.9} /></mesh>
        {[0.18, 0.36].map((y, k) => <mesh key={y} position={[0, y, 0.35 + (1 - k) * 0.25]} castShadow><boxGeometry args={[1.0, 0.08, 0.3]} /><meshStandardMaterial color="#7a6248" roughness={0.9} /></mesh>)}
      </group>
    </group>
  );
};

export const InsertTrailer013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夏の夕方：森の空き地のトレーラーハウスと、前に立つ男（遠目。止める）
    a: [{ pos: [9, 1.7, 17], target: [-0.5, 1.7, 0], fov: 40 }, { pos: [9, 1.7, 17], target: [-0.5, 1.7, 0], fov: 40 }],
    // 秋の夕方：別の角度（左の端から）、古いピックアップ、窓に明かり（止める）
    b: [{ pos: [-17, 1.9, 11], target: [-1, 1.5, 0], fov: 40 }, { pos: [-17, 1.9, 11], target: [-1, 1.5, 0], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const summer = variant === "a";
  const sky: Stops = summer ? [[0, "#f3cfa0"], [0.12, "#c9c3c0"], [0.5, "#7c97bd"], [1, "#4a6a9c"]] : [[0, "#e0a27a"], [0.1, "#a28fa4"], [0.45, "#56669a"], [1, "#27345e"]];
  const ground = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(grassTex(summer ? "#55663a" : "#6a6040"), 80, 80), roughness: 1 }), [summer]);
  const clear = (x: number, z: number) => Math.abs(x) < 16 && z > -9 && z < 20;
  return (
    <Stage fog={summer ? 0.008 : 0.012} exposure={summer ? 1.05 : 1.2} bloom={0} bg={summer ? "#b8b4a8" : "#6a6478"} hemi={summer ? ["#f2e6d0", "#4a4430", 0.9] : ["#b0a8c0", "#3a3024", 0.8]}>
      <Cam006 from={from} to={to} near={0.1} far={800} />
      <Sky010 stops={sky} />
      <directionalLight position={summer ? [-40, 14, 30] : [-40, 8, 20]} intensity={summer ? 2.2 : 1.1} color={summer ? "#ffcf98" : "#ffb88a"} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={ground} receiveShadow><planeGeometry args={[400, 400]} /></mesh>
      {/* 家の前の土（車の止まる所） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-4, 0.01, 5]} receiveShadow><planeGeometry args={[10, 5]} /><meshStandardMaterial map={rep(dirtTex(), 3, 1.5)} roughness={1} /></mesh>
      <TrailerHome position={[0, 0, 0]} lit={summer ? 0 : 0.9} />
      {/* 森（松と広葉樹） */}
      <Forest seed={31} n={90} x={[-80, 80]} z={[-60, -12]} h={[12, 19]} color={summer ? "#24321f" : "#28301f"} />
      <LeafWood seed={32} n={40} x={[-50, 50]} z={[-30, 30]} h={[7, 12]} colors={summer ? ["#3f5a2c", "#4a6232", "#36502a"] : ["#a8642c", "#8c5a2a", "#b88a3a", "#5a5a2c"]} avoid={clear} />
      <Forest seed={33} n={50} x={[-90, -24]} z={[-10, 60]} h={[11, 17]} color="#24321f" />
      <Forest seed={34} n={50} x={[24, 90]} z={[-10, 60]} h={[11, 17]} color="#24321f" />
      {summer ? <Figure clip="Idle_Loop" position={[2.6, 0, 3.6]} rotationY={0.35} build={CHAMBERS_97} glasses={false} /> : null}
      {!summer ? <Pickup97 position={[-5.5, 0, 5.2]} rotationY={-0.25} color="#4c5868" /> : null}
      {!summer ? <pointLight position={[1.0, 2.6, 3.4]} intensity={6} distance={6} decay={1.6} color="#ffc98a" /> : null}
    </Stage>
  );
};

/* ---------- warehouse_97：夜の倉庫の中 ---------- */

/** 裸電球（コードで吊るす）。光は下へ */
const BareBulb: React.FC<{ position: V3; drop?: number }> = ({ position, drop = 1.2 }) => (
  <group position={position}>
    <mesh position={[0, -drop / 2, 0]}><cylinderGeometry args={[0.008, 0.008, drop, 6]} /><meshStandardMaterial color="#111" /></mesh>
    <mesh position={[0, -drop - 0.06, 0]}><sphereGeometry args={[0.06, 14, 10]} /><meshStandardMaterial color="#000" emissive="#ffd48a" emissiveIntensity={2.2} /></mesh>
    <pointLight position={[0, -drop - 0.2, 0]} intensity={34} distance={18} decay={1.6} color="#ffcf88" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
  </group>
);

/** 青いプラスチックのドラム缶 */
const Drum: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.44, 0]} castShadow receiveShadow><cylinderGeometry args={[0.29, 0.29, 0.88, 22]} /><meshStandardMaterial color="#2c5c96" roughness={0.45} /></mesh>
    {[0.26, 0.62].map((y) => <mesh key={y} position={[0, y, 0]}><torusGeometry args={[0.292, 0.012, 6, 22]} /><meshStandardMaterial color="#244e82" roughness={0.45} /></mesh>)}
  </group>
);

export const InsertWarehouse013: React.FC<SceneProps> = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(ribTex(), 20 / 2, 1), roughness: 0.6, metalness: 0.25 }), []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 8, 8), roughness: 0.8 }), []);
  const cam: CamKey = { pos: [5.2, 2.1, 5.0], target: [-1.8, 0.9, -4.6], fov: 46 };
  return (
    <Stage fog={0.025} exposure={1.2} bloom={0.25} bg="#0e0d0b" hemi={["#7a7266", "#18140e", 0.7]}>
      <Cam006 from={cam} to={cam} near={0.05} far={80} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[24, 24]} /></mesh>
      {[[0, -12, 0], [-12, 0, Math.PI / 2], [12, 0, -Math.PI / 2]].map(([x, z, r], k) => (
        <mesh key={k} position={[x, 3, z]} rotation={[0, r, 0]} material={wall} receiveShadow><planeGeometry args={[24, 6]} /></mesh>
      ))}
      <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[24, 24]} /><meshStandardMaterial color="#2a2824" roughness={1} /></mesh>
      {/* 屋根の梁（太め） */}
      {[-8, -3, 2, 7].map((z) => <mesh key={z} position={[0, 5.6, z]}><boxGeometry args={[24, 0.3, 0.2]} /><meshStandardMaterial color="#3a3834" roughness={0.8} /></mesh>)}
      {/* 奥の巻き上げ扉（閉じたまま） */}
      <mesh position={[-3, 2.0, -11.95]}><planeGeometry args={[4.5, 4.0]} /><meshStandardMaterial color="#6e7074" roughness={0.6} metalness={0.3} /></mesh>
      <BareBulb position={[-1.5, 5.6, -2.5]} drop={2.2} />
      <BareBulb position={[2.5, 5.6, -7.5]} drop={2.2} />
      <BareBulb position={[-6.0, 5.6, -7.0]} drop={2.2} />
      {/* 白いバン（後ろの扉の方を奥の車へ）と、濃い色のピックアップ */}
      <Van97 position={[-1.6, 0, -3.2]} rotationY={0.35} />
      <Pickup97 position={[-7.4, 0, -2.6]} rotationY={-0.25} color="#3a4436" />
      {/* 青いドラム缶の列（右の壁ぎわ） */}
      {[0.8, 1.5, 2.2, 2.9, 3.6, 4.3].map((x, k) => <Drum key={x} position={[x, 0, -10.9 + (k % 2) * 0.08]} />)}
      {[1.15, 2.55, 3.95].map((x) => <Drum key={`b${x}`} position={[x, 0, -10.25]} />)}
      {/* 遠いシルエット3人（バンとピックアップの間） */}
      <Figure clip="Idle_Loop" position={[-5.0, 0, -0.6]} rotationY={-2.4} build={WORKERS_97[0]} glasses={false} />
      <Figure clip="Idle_Talking_Loop" position={[-5.9, 0, -1.3]} rotationY={0.9} build={WORKERS_97[1]} glasses={false} timeOffset={0.7} />
      <Figure clip="Idle_Loop" position={[-4.4, 0, -1.6]} rotationY={-1.2} build={WORKER_C} glasses={false} timeOffset={1.4} />
    </Stage>
  );
};

/* ---------- airport_closed_97：夜の閉まった小さな空港 ---------- */

export const InsertAirportClosed013: React.FC<SceneProps> = () => {
  const cam: CamKey = { pos: [2, 1.7, 22], target: [5, 4.0, -14], fov: 46 };
  const cam2: CamKey = { pos: [1.7, 1.7, 21.3], target: [5, 4.0, -14], fov: 46 };
  const asphalt = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 60, 60), color: "#55565a", roughness: 0.9 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0e1218", roughness: 0.15, metalness: 0.5 }), []);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a8a49a", roughness: 0.85 }), []);
  const sky: Stops = [[0, "#2a3048"], [0.15, "#141a30"], [1, "#05070f"]];
  return (
    <Stage fog={0.006} exposure={1.3} bloom={0.3} bg="#0a0c14" hemi={["#5a6684", "#14110e", 0.55]}>
      <Cam006 from={cam} to={cam2} near={0.1} far={900} />
      <Sky010 stops={sky} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={asphalt} receiveShadow><planeGeometry args={[600, 600]} /></mesh>
      {/* 駐車場の白線 */}
      {[-6, -3, 0, 3, 6, 9].map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.01, 4]}><planeGeometry args={[0.12, 5]} /><meshStandardMaterial color="#b8b4a8" roughness={0.9} /></mesh>)}
      {/* ターミナル（低い建物。真ん中はガラスの入口で中は暗い） */}
      <group position={[0, 0, -10]}>
        <mesh position={[-3, 2.6, -6]} material={concrete} castShadow receiveShadow><boxGeometry args={[22, 5.2, 12]} /></mesh>
        <mesh position={[0, 2.2, 0.02]} material={glass}><planeGeometry args={[10, 4.0]} /></mesh>
        {[-5, -2.5, 0, 2.5, 5].map((x) => <mesh key={x} position={[x, 2.2, 0.06]}><boxGeometry args={[0.12, 4.0, 0.08]} /><meshStandardMaterial color="#6a6c70" roughness={0.5} metalness={0.4} /></mesh>)}
        <mesh position={[0, 4.25, 0.06]}><boxGeometry args={[10.2, 0.12, 0.08]} /><meshStandardMaterial color="#6a6c70" roughness={0.5} metalness={0.4} /></mesh>
        {/* 入口の上のひさしと、その下の灯り（外の灯りだけ点いている） */}
        <mesh position={[0, 4.4, 2.2]} castShadow><boxGeometry args={[12, 0.35, 4.4]} /><meshStandardMaterial color="#8a877e" roughness={0.8} /></mesh>
        {[-4, 0, 4].map((x) => (
          <group key={x}>
            <mesh position={[x, 4.21, 2.2]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.25, 16]} /><meshStandardMaterial color="#000" emissive="#ffe2b0" emissiveIntensity={1.8} side={THREE.DoubleSide} /></mesh>
            <pointLight position={[x, 3.9, 2.4]} intensity={18} distance={9} decay={1.6} color="#ffdcae" />
          </group>
        ))}
        {/* 壁の灯り（建物の両わき） */}
        {[-12, -8, 6.5].map((x) => (
          <group key={x}>
            <mesh position={[x, 3.6, 0.1]}><boxGeometry args={[0.35, 0.25, 0.2]} /><meshStandardMaterial color="#222" emissive="#ffb862" emissiveIntensity={2.0} /></mesh>
            <pointLight position={[x, 3.3, 0.8]} intensity={14} distance={10} decay={1.6} color="#ffb862" />
          </group>
        ))}
      </group>
      {/* 管制塔（細い柱の上に、外へ傾いた窓の部屋。窓は暗く、中の灯りがうっすら） */}
      <group position={[-16, 0, -46]}>
        <mesh position={[0, 3, 0]} material={concrete} castShadow><boxGeometry args={[7, 6, 7]} /></mesh>
        <mesh position={[0, 12, 0]} material={concrete} castShadow><cylinderGeometry args={[1.1, 1.3, 24, 12]} /></mesh>
        <mesh position={[0, 24.3, 0]}><cylinderGeometry args={[2.4, 2.0, 0.6, 8]} /><meshStandardMaterial color="#8a8780" roughness={0.7} /></mesh>
        <mesh position={[0, 25.8, 0]}><cylinderGeometry args={[2.9, 2.3, 2.4, 8]} /><meshStandardMaterial color="#16201e" emissive="#6fa090" emissiveIntensity={0.35} roughness={0.15} metalness={0.4} /></mesh>
        {Array.from({ length: 8 }, (_, k) => (
          <mesh key={k} position={[Math.cos((k + 0.5) * Math.PI / 4) * 2.62, 25.8, Math.sin((k + 0.5) * Math.PI / 4) * 2.62]} rotation={[0, -(k + 0.5) * Math.PI / 4, 0]}><boxGeometry args={[0.12, 2.4, 0.12]} /><meshStandardMaterial color="#3a3c3c" roughness={0.6} /></mesh>
        ))}
        <mesh position={[0, 27.25, 0]}><cylinderGeometry args={[3.2, 3.0, 0.5, 8]} /><meshStandardMaterial color="#6a6a66" roughness={0.6} /></mesh>
        <mesh position={[0, 28.6, 0]}><cylinderGeometry args={[0.07, 0.07, 2.2, 6]} /><meshStandardMaterial color="#444" /></mesh>
        <pointLight position={[0, 9, 8]} intensity={300} distance={40} decay={1.6} color="#ffd9a8" />
      </group>
      {/* 駐機場の小型の旅客機（ターミナルの右。照明塔の光の下） */}
      <Jet727 position={[19, 2.95 * 0.55, -21]} rotation={[0, -0.35, 0]} scale={0.55} lights={0.4} cabin={0} gear />
      <PoleLamp position={[14, 0, -14]} h={14} intensity={3200} color="#ffdcb0" armDir={1} />
      <PoleLamp position={[30, 0, -30]} h={14} intensity={2400} color="#ffdcb0" armDir={-1} />
      {/* 駐車場の灯りと、止まった小型トラック、入口の前に立つ人影 */}
      <PoleLamp position={[-9, 0, 6]} intensity={900} />
      <PoleLamp position={[7, 0, 6]} intensity={900} armDir={-1} />
      <Pickup97 position={[1.5, 0, 4.0]} rotationY={Math.PI / 2 + 0.1} color="#2e3a52" />
      <Figure clip="Idle_Loop" position={[-1.2, 0, -7.4]} rotationY={Math.PI + 0.2} build={GHANTT_97} glasses={false} />
    </Stage>
  );
};

/* ---------- bus_night_97：夜の長距離バスの中 ---------- */

export const InsertBusNight013: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const outside = useMemo(() => {
    // 遠い灯り（ぼけた点）。窓の高さ全体に散らす
    const tx = canvasTex("bus013", 1024, 256, (c) => {
      c.fillStyle = "#06080e"; c.fillRect(0, 0, 1024, 256);
      const cols = ["#ffd9a0", "#ffe9c8", "#c8d8ff", "#ffb870"];
      for (let i = 0; i < 64; i++) {
        const x = random(`bu${i}`) * 1024, y = 40 + random(`bv${i}`) * 150, r = 12 + random(`bw${i}`) * 30;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, cols[i % cols.length]); g.addColorStop(1, "rgba(0,0,0,0)");
        c.globalAlpha = 0.3 + random(`bx${i}`) * 0.5; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
        if (x < 60) { c.fillRect(x + 1024 - r, y - r, r * 2, r * 2); }
      }
      c.globalAlpha = 1;
    }).clone();
    tx.wrapS = THREE.RepeatWrapping; tx.wrapT = THREE.ClampToEdgeWrapping; tx.repeat.set(1.2, 1); tx.needsUpdate = true;
    return tx;
  }, []);
  // 窓の外の灯りは、バスの後ろへゆっくり流れる（1秒に窓の幅の約2％）
  outside.offset.x = -t * 0.022;
  const fabric = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a4660", roughness: 0.95 }), []);
  const cover = useMemo(() => new THREE.MeshStandardMaterial({ color: "#bcb8ae", roughness: 0.95 }), []);
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5c5e62", roughness: 0.7 }), []);
  const rows = [-6.8, -5.95, -5.1, -4.25, -3.4, -2.55, -1.7, -0.85, 0, 0.85, 1.7];
  const cam: CamKey = { pos: [0.4, 1.34, 0.8], target: [1.1, 1.3, -0.75], fov: 50 };
  const cam2: CamKey = { pos: [0.41, 1.34, 0.77], target: [1.1, 1.3, -0.75], fov: 50 };
  return (
    <Stage fog={0.05} exposure={1.3} bloom={0} bg="#05060a" hemi={["#5a6684", "#0e0c0a", 0.8]}>
      <Cam006 from={cam} to={cam2} near={0.02} far={40} />
      {/* 床・天井・窓の下と上の壁 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]}><planeGeometry args={[2.5, 12]} /><meshStandardMaterial color="#2a2a2c" roughness={0.9} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.0, -2.5]}><planeGeometry args={[2.5, 12]} /><meshStandardMaterial color="#6a6a68" roughness={0.9} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.25, 0.42, -2.5]} rotation={[0, -s * Math.PI / 2, 0]} material={shell}><planeGeometry args={[12, 0.84]} /></mesh>
          <mesh position={[s * 1.25, 1.83, -2.5]} rotation={[0, -s * Math.PI / 2, 0]} material={shell}><planeGeometry args={[12, 0.34]} /></mesh>
          {/* 窓の柱（太め） */}
          {[-6.5, -4.8, -3.1, -1.4, 0.3, 2.0].map((z) => <mesh key={z} position={[s * 1.24, 1.25, z]} material={shell}><boxGeometry args={[0.06, 0.82, 0.14]} /></mesh>)}
          {/* 荷物棚 */}
          <mesh position={[s * 1.0, 1.75, -2.5]}><boxGeometry args={[0.5, 0.06, 12]} /><meshStandardMaterial color="#4a4c50" roughness={0.6} /></mesh>
          {/* 窓の外（遠い灯り。ゆっくり流れる） */}
          <mesh position={[s * 1.6, 1.25, -2.5]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[12, 0.9]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={outside} emissiveIntensity={1.5} /></mesh>
        </group>
      ))}
      {/* 座席の列（左右に2席ずつ。前は -z） */}
      {rows.flatMap((z) => [-0.98, -0.54, 0.54, 0.98].map((x) => (
        <group key={`${z}${x}`} position={[x, 0, z]}>
          <mesh position={[0, 0.46, 0]} material={fabric} castShadow><boxGeometry args={[0.42, 0.12, 0.45]} /></mesh>
          <mesh position={[0, 0.86, 0.22]} rotation={[0.12, 0, 0]} material={fabric} castShadow><boxGeometry args={[0.42, 0.78, 0.1]} /></mesh>
          <mesh position={[0, 1.2, 0.26]} rotation={[0.12, 0, 0]} material={cover}><boxGeometry args={[0.36, 0.18, 0.11]} /></mesh>
        </group>
      )))}
      {/* 通路の床の小さな灯り（青く弱い）と、天井の消えかけの灯り */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, -2.5]}><planeGeometry args={[0.04, 12]} /><meshStandardMaterial color="#000" emissive="#5a7ab0" emissiveIntensity={0.25} /></mesh>
      <pointLight position={[0, 1.9, -0.4]} intensity={3} distance={4} decay={1.6} color="#8ea2c8" />
      <pointLight position={[1.4, 1.25, -0.6]} intensity={0.8} distance={2.5} decay={1.6} color="#ffd9a0" />
      {/* 窓辺の男（右の窓側の席。前を向いて座る）。見えるのは座席の背の上の頭と肩 */}
      <Figure clip="Sitting_Idle_Loop" position={seat(0.98, 0, Math.PI)} rotationY={Math.PI} build={GHANTT_97} glasses={false} />
    </Stage>
  );
};

/* ---------- van_woods：昼の森の道のバン ---------- */

export const InsertVanWoods013: React.FC<SceneProps> = () => {
  const cam: CamKey = { pos: [-2.6, 1.6, 9.5], target: [0.2, 1.1, -3], fov: 40 };
  const grass = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(grassTex("#4e5a34"), 60, 60), roughness: 1 }), []);
  const dirt = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(dirtTex(), 1, 12), roughness: 1 }), []);
  const road = (x: number, z: number) => Math.abs(x - 0.3 * Math.sin(z * 0.05)) < 4.5 && z > -60 && z < 20;
  const sky: Stops = [[0, "#d8dcd4"], [0.15, "#a8c2da"], [1, "#5c86b6"]];
  return (
    <Stage fog={0.012} exposure={1.0} bloom={0} bg="#9aa49a" hemi={["#e6efe6", "#4a4430", 0.85]}>
      <Cam006 from={cam} to={cam} near={0.1} far={600} />
      <Sky010 stops={sky} />
      <directionalLight position={[18, 40, 12]} intensity={2.2} color="#fff0d4" castShadow shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25} shadow-bias={-0.0005} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={grass} receiveShadow><planeGeometry args={[300, 300]} /></mesh>
      {/* 未舗装の道（2本のわだち） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]} material={dirt} receiveShadow><planeGeometry args={[3.6, 80]} /></mesh>
      {/* 道の両側の木（広葉樹の葉が道に影を落とす：木漏れ日） */}
      <LeafWood seed={41} n={70} x={[-22, 22]} z={[-60, 14]} h={[8, 13]} colors={["#3f5a2c", "#4a6232", "#36502a", "#55683a"]} avoid={road} />
      <Forest seed={42} n={80} x={[-80, 80]} z={[-120, -50]} h={[12, 19]} color="#26341f" />
      <Forest seed={43} n={40} x={[-60, -14]} z={[-50, 20]} h={[12, 18]} color="#26341f" />
      <Forest seed={44} n={40} x={[14, 60]} z={[-50, 20]} h={[12, 18]} color="#26341f" />
      {/* 無地の白いバン（後ろの扉は閉じたまま。後ろをこちらへ） */}
      <Van97 position={[0.2, 0, -3.5]} rotationY={Math.PI / 2 + 0.06} />
      {/* 遠くの捜査官の人影 */}
      <Figure clip="Idle_Loop" position={[-1.2, 0, -15]} rotationY={0.3} build={AGENT_97} glasses={false} />
    </Stage>
  );
};
