/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（4）：地下（tunnel・brick_wall・wall_base）。人は描かない。人の動きは懐中電灯の光だけで示す（F-098）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   tunnel a  地下道の暗がり。太い配管の束と白い覆い、点いている蛍光灯と消えている蛍光灯（明滅はさせない）。カメラはゆっくり奥へ（約0.3m）
 *          b  分かれ道。配管の束が左右に分かれ、左は真っ暗、右は遠くの蛍光灯。懐中電灯の光が1つ、ゆっくり左から右へ（止める）
 *          c  配管の上に積もった厚いほこりと、足跡のない湿ったコンクリートの通路（低い位置から。止める）
 *          d  工事業者の鍵のかかった金属の道具箱（ロゴ・文字なし）と、壁に立てかけた柄の長いハンマーとシャベル。懐中電灯の光（止める）
 *          h  道具箱の取っ手と錠前に寄る。箱の外の湿ったコンクリートに置かれたままのシャベル。懐中電灯の光（止める）
 *          i  塀の内側の太い蒸気管。白い覆いが外された所と、管の横の短く折れた刃のかけら（なめらかな形。切り方は描かない）。懐中電灯の光（止める）
 *          e  塀の外の細い地下道。配管に沿って奥へ進む懐中電灯の光だけ。奥にかすかな光（止める）
 *          f  地下道を奥へ進む2つの懐中電灯の光。太い蒸気管の白い覆い（止める）
 *          g  マンホールの下の縦穴。鉄のはしごの上の丸いふた、すき間から村の街灯のオレンジの光が細く差す（止める）
 *   brick_wall a 古いれんがの壁。下の方に、きれいに積み直されたれんがの一角（穴は見えない）。配管の上に置いた懐中電灯の光だけ（止める）
 *   wall_base  a 地下の行き止まり。目の前いっぱいの厚いコンクリートの面と、その横を壁の中へ入っていく太い蒸気管。懐中電灯の光（止める）
 *              b コンクリートの面に寄る。小さな削り跡と細かいかけら（なめらかな形）。横の管からかすかな湯気（止める）
 *
 * 座標：地下道は −z の向きに奥へ（x は左右、床は y = 0）。太い蒸気管（直径18インチ＝半径約0.23m。報告書 p.7）は右の壁ぎわの低い所、細い管は高い所。
 * 006 の配管の通路（さびた管・はげた壁）と見分けがつくよう、湿った灰色のコンクリートと白い覆いの太い管、低い天井の蛍光灯。
 * チラつき対策：カメラは a 以外止める。懐中電灯の光はゆっくり。角ばった小さなかけらは置かない（なめらかな形）。湯気はごく薄く、ゆっくり。
 */
import React, { useMemo, useRef } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { BrickMaterial, CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Box015, GRADE_15, ss015 } from "./Scenes015a";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PIPE_R = 0.23; // 直径18インチの蒸気管（白い覆いの外径はもう少し太い）

/* ---------- 手続きのテクスチャ（文字は描かない） ---------- */

/** 湿ったコンクリート（灰色のむら、下の方の濃い湿り、細いひびは描かない：細い線は遠くでちらつく） */
const concreteTex015 = (key: string, base = "#6e6c66") =>
  canvasTex(`conc015-${key}`, 256, 256, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 600; i++) {
      c.fillStyle = `rgba(${random(`ct${key}${i}`) > 0.55 ? "255,255,255" : "0,0,0"},${random(`ca${key}${i}`) * 0.06})`;
      c.fillRect(random(`cx${key}${i}`) * 256, random(`cy${key}${i}`) * 256, 4 + random(`cw${key}${i}`) * 16, 3 + random(`ch${key}${i}`) * 12);
    }
    const g = c.createLinearGradient(0, 170, 0, 256);
    g.addColorStop(0, "rgba(20,22,20,0)"); g.addColorStop(1, "rgba(20,22,20,0.35)");
    c.fillStyle = g; c.fillRect(0, 170, 256, 86);
  });

/** 床：湿ったコンクリート（濃い湿りのしみ。足跡は描かない） */
const floorTex015 = () =>
  canvasTex("floor015", 256, 256, (c) => {
    c.fillStyle = "#5d5c57"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 18; i++) {
      c.fillStyle = `rgba(25,28,28,${0.12 + random(`fw${i}`) * 0.18})`;
      c.beginPath(); c.ellipse(random(`fx${i}`) * 256, random(`fy${i}`) * 256, 14 + random(`fr${i}`) * 40, 8 + random(`fs${i}`) * 22, random(`fa${i}`) * 3, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(255,255,255,${random(`fp${i}`) * 0.05})`;
      c.fillRect(random(`fq${i}`) * 256, random(`fu${i}`) * 256, 2 + random(`fv${i}`) * 5, 2 + random(`fz${i}`) * 5);
    }
  });

/** 白い覆いを巻いた管（帯の継ぎ目と、古い汚れ） */
const lagTex015 = (dusty: boolean) =>
  canvasTex(`lag015d-${dusty}`, 64, 256, (c) => {
    c.fillStyle = dusty ? "#b9b4a8" : "#cfcabd"; c.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 32) { c.fillStyle = "rgba(60,55,45,0.25)"; c.fillRect(0, y, 64, 3); }
    for (let i = 0; i < 80; i++) {
      c.fillStyle = `rgba(90,80,60,${random(`lda${i}`) * (dusty ? 0.22 : 0.14)})`;
      c.fillRect(random(`ldx${i}`) * 64, random(`ldy${i}`) * 256, 6 + random(`ldw${i}`) * 14, 4 + random(`ldh${i}`) * 12);
    }
  });

/** コンクリートの面の削り跡（明るい短い筋の集まり。細い線は太めに） */
const scrapeTex015 = () =>
  canvasTex("scrape015", 256, 256, (c) => {
    c.fillStyle = "#77756e"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 500; i++) {
      c.fillStyle = `rgba(${random(`sc${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${random(`sa${i}`) * 0.06})`;
      c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 4 + random(`sw${i}`) * 14, 3 + random(`sh${i}`) * 10);
    }
    // 削り跡：真ん中の下寄りに、浅い明るい筋の群れ（えぐれた穴は描かない）
    c.lineCap = "round";
    for (let i = 0; i < 60; i++) {
      const x = 96 + random(`gx${i}`) * 70, y = 120 + random(`gy${i}`) * 60, a = -0.5 + random(`ga${i}`) * 1.0, l = 5 + random(`gl${i}`) * 10;
      c.strokeStyle = `rgba(190,186,176,${0.1 + random(`gk${i}`) * 0.14})`; c.lineWidth = 2 + random(`gw${i}`) * 1.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
  });

/** テクスチャを繰り返して貼る写し（広い面に1枚で貼ると横に伸びて筋に見えた）。キャッシュして毎コマ作らない */
const repCache: Record<string, THREE.Texture> = {};
const rep015 = (t: THREE.Texture, rx: number, ry: number) => {
  const k = `${t.uuid}-${rx.toFixed(2)}-${ry.toFixed(2)}`;
  if (!repCache[k]) { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(Math.round(rx), Math.max(1, Math.round(ry))); c.needsUpdate = true; repCache[k] = c; }
  return repCache[k];
};

/* ---------- 部品 ---------- */

const Pipe: React.FC<{ a: V3; b: V3; r: number; lag?: boolean; dusty?: boolean; color?: string }> = ({ a, b, r, lag = false, dusty = false, color = "#6f7472" }) => {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return { pos: va.add(vb).multiplyScalar(0.5), quat: q, len: d.length() };
  }, [a, b]);
  const tex = useMemo(() => {
    if (!lag) return undefined;
    const t = lagTex015(dusty).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, Math.max(1, Math.round(len / 1.0))); t.needsUpdate = true; return t;
  }, [lag, dusty, len]);
  return (
    <mesh position={pos} quaternion={quat} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, len, 24]} />
      <meshStandardMaterial color={lag ? "#ffffff" : color} map={tex} roughness={lag ? 0.95 : 0.55} metalness={lag ? 0 : 0.4} />
    </mesh>
  );
};

/** 管の上に積もった厚いほこり（上側だけの平たい層。なめらか） */
const DustOnPipe: React.FC<{ a: V3; b: V3; r: number }> = ({ a, b, r }) => (
  <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + r * 0.72, (a[2] + b[2]) / 2]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 1, 0.5]} receiveShadow>
    <cylinderGeometry args={[r * 0.86, r * 0.86, Math.abs(b[2] - a[2]), 20, 1, false, -Math.PI / 2, Math.PI]} />
    <meshStandardMaterial color="#8f8b82" roughness={1} side={THREE.DoubleSide} />
  </mesh>
);

/** 天井の蛍光灯（on：点いている。消えている管は灰色。明滅はさせない） */
const Fluoro: React.FC<{ p: V3; on: boolean; ry?: number; power?: number }> = ({ p, on, ry = 0, power = 1 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box015 p={[0, 0.03, 0]} s={[0.16, 0.05, 1.25]} color="#5a5c58" cast={false} />
    <mesh position={[0, -0.005, 0]}>
      <boxGeometry args={[0.05, 0.03, 1.15]} />
      <meshStandardMaterial color={on ? "#eef2ec" : "#8a8c88"} emissive={on ? "#eef2ec" : "#000000"} emissiveIntensity={on ? 0.9 : 0} />
    </mesh>
    {on ? <pointLight position={[0, -0.15, 0]} intensity={3.2 * power} distance={7} decay={1.5} color="#e2ece6" /> : null}
  </group>
);

/** まっすぐな地下道（z0 から z1 へ。z1 < z0）。中心 cx、幅 w、高さ h。end：奥の端に壁を置く */
const Run: React.FC<{ z0: number; z1: number; cx?: number; w?: number; h?: number; end?: boolean; dusty?: boolean; pipes?: boolean; leftWall?: boolean; rightWall?: boolean }> = ({
  z0, z1, cx = 0, w = 1.7, h = 2.15, end = false, dusty = false, pipes = true, leftWall = true, rightWall = true,
}) => {
  const L = z0 - z1, zc = (z0 + z1) / 2;
  const wall = useMemo(() => {
    const t = concreteTex015("w").clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / 2.2, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92 });
  }, [L]);
  const floor = useMemo(() => {
    const t = floorTex015().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, L / 1.8); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.05 });
  }, [L]);
  const xr = cx + w / 2, xl = cx - w / 2;
  return (
    <group>
      <mesh position={[cx, 0, zc]} rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[w, L]} /></mesh>
      <mesh position={[cx, h, zc]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[w, L]} /><meshStandardMaterial color="#4c4b46" roughness={1} /></mesh>
      {leftWall ? <mesh position={[xl, h / 2, zc]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[L, h]} /></mesh> : null}
      {rightWall ? <mesh position={[xr, h / 2, zc]} rotation={[0, -Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[L, h]} /></mesh> : null}
      {end ? <mesh position={[cx, h / 2, z1]} material={wall} receiveShadow><planeGeometry args={[w, h]} /></mesh> : null}
      {pipes ? (
        <group>
          {/* 右の壁ぎわの低い所：白い覆いの太い蒸気管。高い所：細い管2本（左右の壁） */}
          <Pipe a={[xr - PIPE_R - 0.1, PIPE_R + 0.2, z0]} b={[xr - PIPE_R - 0.1, PIPE_R + 0.2, z1]} r={PIPE_R + 0.04} lag dusty={dusty} />
          {dusty ? <DustOnPipe a={[xr - PIPE_R - 0.1, PIPE_R + 0.2, z0]} b={[xr - PIPE_R - 0.1, PIPE_R + 0.2, z1]} r={PIPE_R + 0.04} /> : null}
          <Pipe a={[xr - 0.12, h - 0.32, z0]} b={[xr - 0.12, h - 0.32, z1]} r={0.07} lag dusty={dusty} />
          <Pipe a={[xl + 0.1, h - 0.28, z0]} b={[xl + 0.1, h - 0.28, z1]} r={0.055} />
          <Pipe a={[xl + 0.1, h - 0.48, z0]} b={[xl + 0.1, h - 0.48, z1]} r={0.045} />
          {dusty ? <DustOnPipe a={[xl + 0.1, h - 0.28, z0]} b={[xl + 0.1, h - 0.28, z1]} r={0.055} /> : null}
          {/* 太い管の受け台（2m ごと） */}
          {Array.from({ length: Math.max(1, Math.floor(L / 2)) }, (_, k) => z0 - 1 - k * 2).map((z) => (
            <Box015 key={z} p={[xr - PIPE_R - 0.1, 0.1, z]} s={[0.5, 0.2, 0.12]} color="#4e4d48" />
          ))}
        </group>
      ) : null}
    </group>
  );
};

/** 懐中電灯の光（人も持つ手も描かない）。光の出どころ from(u) と照らす所 to(u)（u は区間の 0〜1） */
const Beam: React.FC<{ from: (u: number) => V3; to: (u: number) => V3; intensity?: number; angle?: number; t0?: number; t1?: number }> = ({ from, to, intensity = 30, angle = 0.3, t0 = 0, t1 = 1 }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const light = useRef<THREE.SpotLight>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const u = frame / Math.max(1, dur - 1);
  const fade = interpolate(u, [t0 - 0.05, t0 + 0.04, t1 - 0.04, t1 + 0.05], [0, 1, 1, 0], clamp);
  const p = from(u), q = to(u);
  target.position.set(...q);
  target.updateMatrixWorld();
  return (
    <group>
      <primitive object={target} />
      <spotLight ref={light} target={target} position={p} angle={angle} penumbra={0.7} intensity={intensity * fade} distance={14} decay={1.4} color="#fff0d4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
    </group>
  );
};

/** 工事業者の金属の道具箱（ふたの留め金に南京錠。ロゴ・文字なし） */
const GangBox: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]} scale={[0.86, 1, 1]}>
    <Box015 p={[0, 0.3, 0]} s={[1.15, 0.6, 0.6]} color="#4f5a4a" rough={0.6} metal={0.4} />
    <Box015 p={[0, 0.63, 0]} s={[1.2, 0.07, 0.65]} color="#56624f" rough={0.6} metal={0.4} />
    {/* 角の補強と脚 */}
    {[-1, 1].map((s) => <Box015 key={s} p={[s * 0.55, 0.3, 0.305]} s={[0.06, 0.6, 0.02]} color="#454f41" rough={0.6} metal={0.4} />)}
    {[-1, 1].map((s) => <Box015 key={`f${s}`} p={[s * 0.5, 0.02, 0]} s={[0.1, 0.04, 0.6]} color="#2c302a" rough={0.7} />)}
    {/* 横の取っ手（太い） */}
    {[-1, 1].map((s) => (
      <group key={`h${s}`} position={[s * 0.6, 0.42, 0]}>
        <Box015 p={[s * 0.035, 0, -0.12]} s={[0.07, 0.035, 0.035]} color="#6f7470" rough={0.45} metal={0.5} />
        <Box015 p={[s * 0.035, 0, 0.12]} s={[0.07, 0.035, 0.035]} color="#6f7470" rough={0.45} metal={0.5} />
        <Box015 p={[s * 0.07, 0, 0]} s={[0.035, 0.035, 0.27]} color="#6f7470" rough={0.45} metal={0.5} />
      </group>
    ))}
    {/* 前の留め金と南京錠 */}
    <group position={[0, 0.55, 0.32]}>
      <Box015 p={[0, 0, 0]} s={[0.1, 0.12, 0.02]} color="#7d827e" rough={0.45} metal={0.55} />
      <mesh position={[0, -0.085, 0.03]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.028, 0.008, 10, 20, Math.PI]} />
        <meshStandardMaterial color="#a8aaa6" roughness={0.35} metalness={0.7} />
      </mesh>
      <Box015 p={[0, -0.13, 0.03]} s={[0.075, 0.065, 0.028]} color="#8a7a4a" rough={0.4} metal={0.6} />
    </group>
  </group>
);

/** 柄の長いハンマー（大きなハンマー）とシャベル。lean：壁に立てかける（傾き）、lie：床に置く */
const Sledge: React.FC<{ p: V3; tilt?: number; ry?: number }> = ({ p, tilt = 0.22, ry = 0 }) => (
  <group position={p} rotation={[0, ry, tilt]}>
    <mesh position={[0, 0.45, 0]} castShadow><cylinderGeometry args={[0.018, 0.02, 0.9, 12]} /><meshStandardMaterial color="#9a7a4e" roughness={0.7} /></mesh>
    <Box015 p={[0, 0.06, 0]} s={[0.1, 0.1, 0.24]} color="#3a3c3b" rough={0.5} metal={0.6} />
  </group>
);
const Shovel: React.FC<{ p: V3; rot: V3 }> = ({ p, rot }) => (
  <group position={p} rotation={rot}>
    <mesh position={[0, 0.62, 0]} castShadow><cylinderGeometry args={[0.017, 0.017, 1.0, 12]} /><meshStandardMaterial color="#8c6e46" roughness={0.7} /></mesh>
    <Box015 p={[0, 1.15, 0]} s={[0.12, 0.035, 0.035]} color="#2a2a2a" rough={0.6} />
    {/* 刃（丸みのある板） */}
    <mesh position={[0, 0.0, 0]} scale={[1, 1, 0.12]} castShadow>
      <cylinderGeometry args={[0.13, 0.11, 0.26, 20]} />
      <meshStandardMaterial color="#5c615f" roughness={0.5} metalness={0.55} />
    </mesh>
  </group>
);

/** 古いれんがの壁と、下の方のきれいに積み直したれんがの一角（穴は見えない）。z の面に置く */
const BrickEnd: React.FC<{ z: number; w: number; h: number }> = ({ z, w, h }) => {
  const bricks = useMemo(() => {
    const out: { x: number; y: number; dx: number }[] = [];
    const BW = 0.205, BH = 0.068;
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 4; c++) out.push({ x: -0.42 + c * BW + (r % 2 ? BW / 2 : 0), y: 0.04 + r * BH, dx: (random(`bk${r}${c}`) - 0.5) * 0.008 });
    return out;
  }, []);
  return (
    <group>
      <mesh position={[0, h / 2, z]} receiveShadow>
        <planeGeometry args={[w, h]} />
        <BrickMaterial w={w} h={h} tint="#8a6a58" />
      </mesh>
      {/* 積み直した一角：目地の暗い板の上に、1つずつのれんが（壁から2cm 前。少しずつ揃いすぎない並び） */}
      <group position={[-0.3, 0, z + 0.02]}>
        <mesh position={[0.0, 0.31, -0.005]}><planeGeometry args={[0.92, 0.6]} /><meshStandardMaterial color="#2c2622" roughness={1} /></mesh>
        {bricks.filter((b) => b.x > -0.46 && b.x < 0.44).map((b, k) => (
          <Box015 key={k} p={[b.x + b.dx, b.y + 0.03, 0.02]} s={[0.195, 0.06, 0.05]} color={k % 3 ? "#7e5644" : "#6f4a3a"} rough={0.92} />
        ))}
      </group>
    </group>
  );
};

/** 床に置いた懐中電灯（黒い筒。光は spotLight で、灯りの面は小さく光らせない） */
const TorchOnPipe: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, Math.PI / 2]}>
    <mesh castShadow><cylinderGeometry args={[0.022, 0.022, 0.22, 14]} /><meshStandardMaterial color="#1d1e20" roughness={0.5} metalness={0.3} /></mesh>
    <mesh position={[0, -0.12, 0]}><cylinderGeometry args={[0.03, 0.022, 0.05, 14]} /><meshStandardMaterial color="#2a2b2d" roughness={0.5} metalness={0.3} /></mesh>
  </group>
);

/** ごく薄い湯気（数枚の半透明の板が、ゆっくり上へ。濃くしない：チラつき） */
const Steam: React.FC<{ p: V3 }> = ({ p }) => {
  const frame = useCurrentFrame();
  const tex = useMemo(() => canvasTex("steam015", 64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, "rgba(235,235,230,0.55)"); g.addColorStop(1, "rgba(235,235,230,0)");
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  }), []);
  return (
    <group position={p}>
      {[0, 1, 2, 3].map((k) => {
        const ph = ((frame / 30) * 0.06 + k * 0.25) % 1;
        const op = 0.1 * Math.sin(Math.PI * ph);
        return (
          <mesh key={k} position={[(k - 1.5) * 0.06, ph * 0.7, 0]} scale={0.25 + ph * 0.35}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={tex} transparent opacity={op} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

/** 塀の基礎の厚いコンクリート（目の前いっぱいの面）。scrape：削り跡の模様 */
const WallBase: React.FC<{ z: number; w: number; h: number; scrape?: boolean }> = ({ z, w, h, scrape = false }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: scrape ? scrapeTex015() : concreteTex015("base", "#76746c"), roughness: 0.95 }), [scrape]);
  return <mesh position={[0, h / 2, z]} material={mat} receiveShadow><planeGeometry args={[w, h]} /></mesh>;
};

/** マンホールの下の縦穴（円筒の壁、鉄のはしご、上の丸いふたと細いすき間のオレンジの光） */
const Shaft: React.FC = () => {
  const R = 0.62, H = 3.6;
  const wall = useMemo(() => {
    const t = concreteTex015("shaft", "#625f58").clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1.4); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, side: THREE.BackSide });
  }, []);
  return (
    <group>
      <mesh position={[0, H / 2, 0]} material={wall} receiveShadow><cylinderGeometry args={[R, R, H, 40, 1, true]} /></mesh>
      {/* はしご（太めの縦の2本と横の段。壁から少し離す） */}
      {[-0.2, 0.2].map((x) => <Box015 key={x} p={[x, H / 2, -R + 0.12]} s={[0.04, H, 0.04]} color="#4a4038" rough={0.6} metal={0.5} />)}
      {Array.from({ length: 11 }, (_, k) => 0.3 + k * 0.3).map((y) => <Box015 key={y} p={[0, y, -R + 0.12]} s={[0.4, 0.035, 0.035]} color="#55493f" rough={0.6} metal={0.5} />)}
      {/* 上の丸いふた（鉄）。少し持ち上がり、手前の縁に細い三日月のすき間 */}
      <mesh position={[0, H + 0.03, 0]} rotation={[0.06, 0, 0]}><cylinderGeometry args={[R + 0.04, R + 0.04, 0.05, 40]} /><meshStandardMaterial color="#2b2926" roughness={0.6} metalness={0.5} /></mesh>
      <mesh position={[0, H - 0.005, 0.0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[R - 0.03, R + 0.02, 48, 1, Math.PI * 0.15, Math.PI * 0.7]} />
        <meshBasicMaterial color={new THREE.Color("#ffb060").multiplyScalar(1.3)} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {/* すき間から差す街灯の光（細い） */}
      <spotLight position={[0, H + 0.4, 0.45]} target-position={[0, 0, -0.2]} angle={0.22} penumbra={0.8} intensity={14} distance={6} decay={1.3} color="#ffa756" />
      <pointLight position={[0, H - 0.3, 0.3]} intensity={0.9} distance={2.5} decay={1.5} color="#ffb36a" />
      {/* 下の床（湿った底） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]}><circleGeometry args={[R, 40]} /><meshStandardMaterial color="#3d3c38" roughness={0.6} /></mesh>
    </group>
  );
};

/* ---------- 場面 ---------- */

/** 地下の舞台。F-052：懐中電灯の光だけの場面でも、静止画1コマで地下道と分かる明るさ（弱い全体の光と、カメラの近くの弱い灯り） */
const Under: React.FC<{ cam: [CamKey, CamKey]; children: React.ReactNode; hemi?: number; exposure?: number; fill?: number }> = ({ cam, children, hemi = 0.55, exposure = 1.3, fill = 1.6 }) => (
  <Stage fog={0.035} exposure={exposure} bloom={0.08} bg="#0b0c0b" grade={GRADE_15} hemi={["#7a807c", "#1a1b1a", hemi]}>
    <Cam006 from={cam[0]} to={cam[1]} near={0.03} far={80} />
    {fill > 0 ? <pointLight position={[cam[0].pos[0], cam[0].pos[1] + 0.5, cam[0].pos[2] + 0.4]} intensity={fill} distance={7} decay={1.4} color="#aab4ae" /> : null}
    {children}
  </Stage>
);

const still = (pos: V3, target: V3, fov: number): [CamKey, CamKey] => [{ pos, target, fov }, { pos, target, fov }];

export const InsertTunnel015: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    // 分かれ道（T字）：奥で左右へ。左は真っ暗、右は遠くの蛍光灯。太い管は右へ、細い管は左へ
    return (
      <Under cam={still([0.0, 1.45, -5.3], [0.0, 1.0, -8.85], 52)} hemi={0.4} fill={0.8}>
        <Run z0={2} z1={-7.15} />
        {/* 横の地下道（x の向き）。奥の壁と天井・床 */}
        <group>
          <mesh position={[0, 0, -8.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[30, 1.7]} /><meshStandardMaterial map={rep015(floorTex015(), 30 / 1.8, 1)} roughness={0.7} /></mesh>
          <mesh position={[0, 2.15, -8.0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[30, 1.7]} /><meshStandardMaterial color="#4c4b46" roughness={1} /></mesh>
          <mesh position={[0, 1.075, -8.85]}><planeGeometry args={[30, 2.15]} /><meshStandardMaterial map={rep015(concreteTex015("w"), 30 / 2.2, 1)} roughness={0.92} /></mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * (0.85 + 7.075), 1.075, -7.15]} rotation={[0, Math.PI, 0]}><planeGeometry args={[14.15, 2.15]} /><meshStandardMaterial map={rep015(concreteTex015("w"), 14.15 / 2.2, 1)} roughness={0.92} side={THREE.DoubleSide} /></mesh>
          ))}
          <Pipe a={[0.52, PIPE_R + 0.2, -7.15]} b={[0.52, PIPE_R + 0.2, -7.6]} r={PIPE_R + 0.04} lag />
          <mesh position={[0.52, PIPE_R + 0.2, -7.6]} castShadow><sphereGeometry args={[PIPE_R + 0.04, 24, 16]} /><meshStandardMaterial color="#cfcabd" roughness={0.95} /></mesh>
          <Pipe a={[0.52, PIPE_R + 0.2, -7.6]} b={[15, PIPE_R + 0.2, -7.6]} r={PIPE_R + 0.04} lag />
          <Pipe a={[-15, 1.87, -8.7]} b={[-0.75, 1.87, -8.7]} r={0.055} />
          <Pipe a={[-15, 1.67, -8.7]} b={[-0.75, 1.67, -8.7]} r={0.045} />
          <Pipe a={[-0.75, 1.87, -8.7]} b={[-0.75, 1.87, -7.15]} r={0.055} />
          <Pipe a={[-0.75, 1.67, -8.7]} b={[-0.75, 1.67, -7.15]} r={0.045} />
          {/* 右の道の蛍光灯（角のすぐ先。光が奥の壁と床の右側にこぼれる）。左の道は灯りなし */}
          <Fluoro p={[1.5, 2.1, -8.0]} on ry={Math.PI / 2} power={2.2} />
          <Fluoro p={[7.5, 2.1, -8.0]} on ry={Math.PI / 2} power={1.2} />
          <Fluoro p={[-3.5, 2.1, -8.0]} on={false} ry={Math.PI / 2} />
        </group>
        <Fluoro p={[0, 2.1, -2.0]} on={false} />
        <pointLight position={[0.2, 1.8, 0.8]} intensity={1.2} distance={6} decay={1.5} color="#b8c2bc" />
        <Beam from={() => [-0.1, 1.35, -5.0]} to={(u) => [-0.7 + 1.2 * ss015(0.05, 0.95, u), 0.8, -8.8]} intensity={16} angle={0.2} />
      </Under>
    );
  }
  if (variant === "g") {
    return (
      <Under cam={still([0.18, 0.55, 0.28], [0.0, 3.6, -0.1], 70)} hemi={0.4} fill={0.6}>
        <Shaft />
      </Under>
    );
  }
  const torchZ = -2.5;
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.05, 1.5, 1.0], target: [-0.1, 1.2, -20], fov: 50 }, { pos: [0.05, 1.5, 0.7], target: [-0.1, 1.2, -20], fov: 50 }],
    c: still([0.2, 0.95, 0.6], [0.45, 0.35, -6.0], 46),
    d: still([0.1, 1.5, 0.3], [-0.4, 0.55, torchZ], 44),
    h: still([-0.1, 0.98, -1.25], [-0.33, 0.5, torchZ + 0.3], 40),
    i: still([-0.35, 0.95, 0.2], [0.42, 0.25, -1.8], 44),
    e: still([0.0, 1.3, 1.6], [0.0, 0.9, -12], 44),
    f: still([-0.2, 1.4, 1.6], [0.1, 0.9, -12], 48),
  };
  const narrow = variant === "e";
  return (
    <Under cam={cams[variant] ?? cams.a}>
      <Run z0={3} z1={variant === "e" || variant === "f" ? -21 : -32} w={narrow ? 1.15 : 1.7} h={narrow ? 1.95 : 2.15} dusty={variant === "c"} end />
      {variant === "a" || variant === "c" ? (
        <group>
          {[[-2.5, true], [-8.5, false], [-14, true], [-20, false], [-26, true]].map(([z, on]) => <Fluoro key={z as number} p={[0, 2.1, z as number]} on={on as boolean} power={0.8} />)}
          <pointLight position={[0, 1.8, 1.0]} intensity={1.4} distance={6} decay={1.5} color="#b8c2bc" />
        </group>
      ) : null}
      {variant === "d" || variant === "h" ? (
        <group>
          <GangBox p={[-0.33, 0, torchZ]} ry={0.08} />
          <Sledge p={[-0.8, 0, torchZ + 0.85]} tilt={-0.2} />
          {variant === "d" ? <Shovel p={[-0.78, 0.14, torchZ - 0.85]} rot={[0, 0, -0.2]} /> : <Shovel p={[0.12, 0.02, torchZ + 0.75]} rot={[Math.PI / 2, 0, 0.5]} />}
          <Beam from={() => [0.4, 1.5, torchZ + 2.6]} to={() => [-0.35, 0.45, torchZ + 0.2]} intensity={18} angle={0.36} />
          <pointLight position={[0.3, 1.9, torchZ + 1.6]} intensity={0.8} distance={5} decay={1.5} color="#b8c2bc" />
        </group>
      ) : null}
      {variant === "i" ? (
        <group>
          {/* 覆いが外された所（太い管の 0.6m 分。中の鋼の管は暗い灰色）と、外れた覆いの切れ端 */}
          <Pipe a={[0.85 - PIPE_R - 0.1, PIPE_R + 0.2, -1.55]} b={[0.85 - PIPE_R - 0.1, PIPE_R + 0.2, -2.15]} r={PIPE_R + 0.045} color="#3f4241" />
          <mesh position={[0.25, 0.03, -1.55]} rotation={[0, 0.5, 0]} scale={[1, 0.25, 1]} castShadow>
            <cylinderGeometry args={[0.12, 0.13, 0.12, 16, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#c9c3b6" roughness={0.95} side={THREE.DoubleSide} />
          </mesh>
          {/* 短く折れた刃のかけら（なめらかな細長い形） */}
          <mesh position={[0.18, 0.012, -1.9]} rotation={[0, 0.7, 0]} scale={[0.09, 0.007, 0.016]} castShadow>
            <sphereGeometry args={[1, 16, 8]} />
            <meshStandardMaterial color="#9fa4a6" roughness={0.35} metalness={0.7} />
          </mesh>
          <Beam from={() => [-0.5, 1.45, 0.6]} to={() => [0.35, 0.3, -1.85]} intensity={24} angle={0.28} />
        </group>
      ) : null}
      {variant === "e" ? (
        <group>
          {/* 奥のかすかな光（発電所の方） */}
          <pointLight position={[0, 1.4, -18]} intensity={3.0} distance={8} decay={1.4} color="#d8c8a8" />
          <Beam from={(u) => [0.05, 1.2, 0.6 - 2.4 * ss015(0, 1, u)]} to={(u) => [0.1, 0.6, -3.2 - 2.4 * ss015(0, 1, u)]} intensity={26} angle={0.32} />
        </group>
      ) : null}
      {variant === "f" ? (
        <group>
          <pointLight position={[0, 1.6, -18]} intensity={1.6} distance={8} decay={1.4} color="#c8ccc4" />
          <Beam from={(u) => [-0.25, 1.25, 0.2 - 2.0 * ss015(0, 1, u)]} to={(u) => [0.0, 0.55, -3.6 - 2.0 * ss015(0, 1, u)]} intensity={22} angle={0.3} />
          <Beam from={(u) => [0.25, 1.3, -1.4 - 2.0 * ss015(0, 1, u)]} to={(u) => [0.3, 0.6, -5.4 - 2.0 * ss015(0, 1, u)]} intensity={20} angle={0.28} />
        </group>
      ) : null}
    </Under>
  );
};

export const InsertBrickWall015: React.FC<SceneProps> = () => {
  // 古いれんがの壁（地下道の奥の面）。配管の上に置いた懐中電灯が、下の積み直した一角を照らす
  const Z = -4.2;
  return (
    <Under cam={still([-0.05, 1.3, -0.6], [-0.3, 0.55, Z], 46)}>
      <Run z0={2} z1={Z} pipes />
      <BrickEnd z={Z + 0.002} w={1.7} h={2.15} />
      <TorchOnPipe p={[0.85 - PIPE_R - 0.1, 2 * PIPE_R + 0.26, Z + 1.6]} ry={Math.PI / 2 + 0.25} />
      <Beam from={() => [0.85 - PIPE_R - 0.12, 2 * PIPE_R + 0.3, Z + 1.45]} to={() => [-0.3, 0.35, Z]} intensity={12} angle={0.42} />
    </Under>
  );
};

export const InsertWallBase015: React.FC<SceneProps> = ({ variant = "a" }) => {
  // 行き止まり：厚いコンクリートの面（塀の基礎）。太い蒸気管はその横を壁の中へ
  const Z = -3.4;
  const cam = variant === "b" ? still([-0.3, 1.05, Z + 1.15], [-0.05, 0.62, Z], 50) : still([-0.2, 1.4, 0.8], [0.15, 0.9, Z], 48);
  return (
    <Under cam={cam}>
      <Run z0={2} z1={Z} pipes />
      <WallBase z={Z + 0.002} w={1.7} h={2.15} scrape={variant === "b"} />
      {variant === "b" ? (
        <group>
          {/* 足もとの細かいかけら（なめらかな平たい形。角ばった小さなかけらは置かない） */}
          {Array.from({ length: 9 }, (_, k) => k).map((k) => (
            <mesh key={k} position={[-0.25 + random(`wbx${k}`) * 0.5, 0.008, Z + 0.06 + random(`wbz${k}`) * 0.25]} scale={[0.02 + random(`wbs${k}`) * 0.02, 0.008, 0.015 + random(`wbt${k}`) * 0.015]}>
              <sphereGeometry args={[1, 12, 8]} />
              <meshStandardMaterial color="#8a877f" roughness={0.95} />
            </mesh>
          ))}
          <Steam p={[0.85 - PIPE_R - 0.1, 2 * PIPE_R + 0.3, Z + 0.3]} />
        </group>
      ) : null}
      <Beam from={() => [-0.3, 1.45, Z + 2.6]} to={() => [0.05, 0.75, Z]} intensity={variant === "b" ? 9 : 18} angle={0.38} />
    </Under>
  );
};
