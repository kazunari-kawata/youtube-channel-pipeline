/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（7）：捜索の3週間（森・狩りの小屋・木の上の台・国境に近い畑・検問・州警察の詰め所・病院の入口）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   forest a 6月の昼の深い森。木々のあいだを横に並んで進む捜索の警官の遠い列（濃い色の上着と帽子、記章なし、顔なし）。霧
 *          b 夕方の森の中の、二股に分かれる獣道（人物なし。霧）
 *          c 昼の静かな森。苔のついた倒れた木と木漏れ日（人物なし、銃なし。撃つ場面は描かない）
 *          e 夕方の森の未舗装の道に止まった無地の車2台（記章・文字なし、警光灯は点けない。人物なし）
 *          d 夕方のアディロンダックの森を高い所から引いた画。霧の谷と、遠くの道の止まった小さな車の列（人物なし）
 *   cabin  a 狩りの小屋の中。木の机の上の、開けられた食べ物の包みと缶（文字なし）。窓からの薄い光
 *          b 小屋の板壁の、何も掛かっていない銃掛けの金具（銃は描かない）。窓からの薄い光
 *   tree_stand a 夜。森の木に取り付けた狩り用の台を下から見上げる（台の上は暗く、人は見えない）。下を遠ざかる懐中電灯の光
 *   border_field a 夕方の畑と森の端を遠く。遠くに止まった無地の警察の車（警光灯は点けない。人物なし）
 *   checkpoint a 昼の田舎の2車線の道の検問。止まった車の列と、道の脇の無地の警察の車、遠くの警官の小さな姿（走る車は描かない）
 *   state_police a 昼の州警察の詰め所の外観（看板・記章・文字なし）。止めた無地の車。遠い後ろ姿
 *   hospital_ext a 夜の田舎町の病院の救急の入口（看板・文字なし）。入口の明かりと、止まった1台の車（人物なし）
 *
 * 撃つ・撃たれる・銃を向ける場面は描かない。警察の車は無地（文字・記章・点灯した警光灯なし）。カメラはすべて止める。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010, Stops } from "./Scenes010b";
import { Box015, GRADE_15, ss015 } from "./Scenes015a";
import { Sedan15, Tree, Woods } from "./Scenes015f";
import { SEARCH_15 } from "./People015";

type V3 = [number, number, number];
const flat = () => 0;
const still = (pos: V3, target: V3, fov: number): [CamKey, CamKey] => [{ pos, target, fov }, { pos, target, fov }];

type Look = "day" | "dusk" | "night";
const LOOKS: Record<Look, { sky: Stops; hemi: [string, string, number]; exposure: number; sun?: { pos: V3; color: string; i: number } }> = {
  day: { sky: [[0, "#b8c4cc"], [0.5, "#c4d0d8"], [0.58, "#86a2c2"], [1, "#4a6a98"]], hemi: ["#d8e2ea", "#3e4434", 0.85], exposure: 1.0, sun: { pos: [-40, 70, 30], color: "#fff4e0", i: 1.25 } },
  dusk: { sky: [[0, "#b08a6a"], [0.5, "#c89872"], [0.58, "#8a7a90"], [1, "#2e3a58"]], hemi: ["#b89c84", "#24201c", 0.62], exposure: 1.1, sun: { pos: [-80, 14, -40], color: "#f0a060", i: 0.85 } },
  night: { sky: [[0, "#05070a"], [0.5, "#121a26"], [0.62, "#0b1018"], [1, "#04060a"]], hemi: ["#4a5a7a", "#121010", 0.55], exposure: 1.35 },
};

/** 月明かりの夜空（木の上の台の形が空に浮かぶ明るさ） */
const MOON_SKY: Stops = [[0, "#1a2230"], [0.5, "#2c3a50"], [0.65, "#1e2a3c"], [1, "#0e141e"]];
/** 木の上の台（tree_stand）だけ：見上げると空が画面の多くを占めるので、月の空を少し明るく（2026-12-02 checks：p90 17 → F-052） */
const MOON_SKY_STAND: Stops = [[0, "#28344c"], [0.5, "#44587a"], [0.65, "#30405a"], [1, "#161e2c"]];

const Outdoor: React.FC<{ look: Look; cam: [CamKey, CamKey]; fog?: number; ground?: string; children: React.ReactNode; groundGeo?: THREE.BufferGeometry; sky?: Stops }> = ({ look, cam, fog = 0.012, ground = "#4a5a3a", children, groundGeo, sky }) => {
  const L = { ...LOOKS[look], sky: sky ?? LOOKS[look].sky };
  return (
    <Stage fog={fog} exposure={L.exposure} bloom={0.1} bg={L.sky[1][1]} grade={GRADE_15} hemi={L.hemi}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.05} far={900} />
      <Sky010 stops={L.sky} />
      {L.sun ? (
        <directionalLight position={L.sun.pos} intensity={L.sun.i} color={L.sun.color} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0005}
          shadow-camera-left={-60} shadow-camera-right={60} shadow-camera-top={60} shadow-camera-bottom={-60} shadow-camera-far={300} />
      ) : <directionalLight position={[-40, 60, 80]} intensity={0.45} color="#8fa2c8" />}
      {groundGeo ? <mesh geometry={groundGeo} receiveShadow><meshStandardMaterial color={ground} roughness={1} /></mesh> : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[800, 800]} /><meshStandardMaterial color={ground} roughness={1} /></mesh>
      )}
      {children}
    </Stage>
  );
};

/** 地面に置く帯（道・獣道）。points の折れ線に沿って幅 w。地面より3cm 上 */
const Strip: React.FC<{ pts: [number, number][]; w: number; color: string; y?: (x: number, z: number) => number }> = ({ pts, w, color, y = flat }) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const n = 60, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const p = curve.getPoint(i / n), t = curve.getTangent(i / n);
      const nx = -t.z, nz = t.x, l = Math.hypot(nx, nz) || 1;
      for (const s of [-1, 1]) { const x = p.x + (s * w * nx) / (2 * l), z = p.z + (s * w * nz) / (2 * l); pos.push(x, y(x, z) + 0.03, z); }
      if (i < n) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }, [pts, w, y]);
  return <mesh geometry={geo} receiveShadow><meshStandardMaterial color={color} roughness={1} side={THREE.DoubleSide} /></mesh>;
};

/** 苔のついた倒れた木（なめらかな丸太と、上側の苔の帯） */
const FallenLog: React.FC<{ p: V3; ry: number }> = ({ p, ry }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh position={[0, 0.28, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow><cylinderGeometry args={[0.26, 0.32, 6, 16]} /><meshStandardMaterial color="#5a4a3a" roughness={1} /></mesh>
    <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.5]}><cylinderGeometry args={[0.24, 0.3, 5.6, 16, 1, false, -Math.PI / 2, Math.PI]} /><meshStandardMaterial color="#5e7a3a" roughness={1} side={THREE.DoubleSide} /></mesh>
    <mesh position={[3.0, 0.3, 0]} rotation={[0, 0, Math.PI / 2]}><circleGeometry args={[0.32, 16]} /><meshStandardMaterial color="#8a7458" roughness={1} side={THREE.DoubleSide} /></mesh>
  </group>
);

/** 丘と谷のある地形（なめらかな sin の和） */
const hills = (x: number, z: number) => 18 * Math.sin(x * 0.012) * Math.cos(z * 0.01) + 10 * Math.sin(x * 0.03 + 1.3) * Math.sin(z * 0.025 + 0.7) - 0.0009 * (x * x) * 0.2;
const hillGeo = () => {
  const g = new THREE.PlaneGeometry(900, 900, 150, 150); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setY(i, hills(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); return g;
};

/* ---------- 小屋の中 ---------- */

const plankTex = () =>
  canvasTex("plank015", 256, 256, (c) => {
    c.fillStyle = "#7a5e40"; c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 8; k++) {
      c.fillStyle = `rgba(${random(`pk${k}`) > 0.5 ? "255,230,200" : "0,0,0"},${0.05 + random(`pa${k}`) * 0.08})`; c.fillRect(k * 32, 0, 32, 256);
      c.fillStyle = "rgba(30,20,12,0.6)"; c.fillRect(k * 32, 0, 3, 256);
    }
    for (let i = 0; i < 40; i++) { c.fillStyle = "rgba(40,28,18,0.25)"; c.beginPath(); c.ellipse(random(`kx${i}`) * 256, random(`ky${i}`) * 256, 3, 6, 0, 0, Math.PI * 2); c.fill(); }
  });

const Cabin: React.FC<{ cam: [CamKey, CamKey]; children: React.ReactNode; aim?: V3 }> = ({ cam, children, aim = [0.4, 0.6, -0.8] }) => {
  const wall = useMemo(() => { const t = plankTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); }, []);
  return (
    <Stage fog={0.02} exposure={1.25} bloom={0.08} bg="#1a1612" grade={GRADE_15} hemi={["#b8a890", "#1a1410", 0.45]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.02} far={40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5, 5]} /><meshStandardMaterial color="#5a4632" roughness={1} /></mesh>
      <mesh position={[0, 2.4, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[5, 5]} /><meshStandardMaterial color="#4a3a2a" roughness={1} /></mesh>
      <mesh position={[0, 1.2, -1.6]} material={wall} receiveShadow><planeGeometry args={[5, 2.4]} /></mesh>
      <mesh position={[-1.6, 1.2, 0.4]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[5, 2.4]} /></mesh>
      <mesh position={[1.6, 1.2, 0.4]} rotation={[0, -Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[5, 2.4]} /></mesh>
      {/* 左の壁の小さな窓（薄い外の光） */}
      <group position={[-1.59, 1.45, -0.6]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, 0.01]}><planeGeometry args={[0.7, 0.55]} /><meshStandardMaterial color="#c8d4d8" emissive="#c8d4d8" emissiveIntensity={0.6} /></mesh>
        <Box015 p={[0, 0, 0.03]} s={[0.76, 0.05, 0.04]} color="#3e3024" cast={false} />
        <Box015 p={[0, 0, 0.03]} s={[0.05, 0.6, 0.04]} color="#3e3024" cast={false} />
      </group>
      <CabinSun aim={aim} />
      {/* 小屋の中の弱い光（窓から回り込む光。真っ暗にしない：F-052） */}
      <pointLight position={[0.3, 2.0, 0.2]} intensity={2.2} distance={5} decay={1.4} color="#c8c0b0" />
      {children}
    </Stage>
  );
};

/** 窓から差す薄い光（照らす所を場面ごとに向ける） */
const CabinSun: React.FC<{ aim: V3 }> = ({ aim }) => {
  const target = useMemo(() => { const o = new THREE.Object3D(); o.position.set(...aim); o.updateMatrixWorld(); return o; }, [aim]);
  return (
    <group>
      <primitive object={target} />
      <spotLight target={target} position={[-2.6, 1.9, -0.6]} angle={0.55} penumbra={0.7} intensity={20} distance={7} decay={1.3} color="#dfe6ea" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
    </group>
  );
};

/** 開けられた食べ物の包み（くしゃっとした平たい形）と缶（文字なし） */
const Wrapper: React.FC<{ p: V3; color: string; s?: number }> = ({ p, color, s = 1 }) => (
  <mesh position={p} scale={[0.09 * s, 0.025 * s, 0.07 * s]} rotation={[0.2, random(`wr${p[0]}`) * 3, 0.1]} castShadow>
    <icosahedronGeometry args={[1, 1]} />
    <meshStandardMaterial color={color} roughness={0.5} metalness={0.2} flatShading />
  </mesh>
);
const Can: React.FC<{ p: V3; lying?: boolean; color?: string }> = ({ p, lying = false, color = "#8a8e90" }) => (
  <group position={p} rotation={lying ? [0, 0.6, Math.PI / 2] : [0, 0, 0]}>
    <mesh castShadow><cylinderGeometry args={[0.038, 0.038, 0.11, 18]} /><meshStandardMaterial color={color} roughness={0.35} metalness={0.7} /></mesh>
    <mesh position={[0, 0, 0]}><cylinderGeometry args={[0.0385, 0.0385, 0.07, 18, 1, true]} /><meshStandardMaterial color="#b0563a" roughness={0.7} /></mesh>
  </group>
);

/* ---------- 建物 ---------- */

const sidingTex2 = (key: string, base: string) =>
  canvasTex(`bsiding015-${key}`, 128, 128, (c) => {
    c.fillStyle = base; c.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 16) { c.fillStyle = "rgba(0,0,0,0.14)"; c.fillRect(0, y + 12, 128, 4); }
  });

/** 平屋の建物（平らな屋根、横長の窓、戸）。正面は +z */
const LowBuilding: React.FC<{ p: V3; w: number; d: number; h: number; color: string; lit?: number; seed: string; door?: boolean }> = ({ p, w, d, h, color, lit = 0, seed, door = true }) => {
  const mat = useMemo(() => { const t = sidingTex2(seed, color).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 2, h / 2); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); }, [seed, color, w, h]);
  const win = lit > 0 ? "#f2d8a0" : "#2a2e34";
  return (
    <group position={p}>
      <mesh position={[0, h / 2, 0]} material={mat} castShadow receiveShadow><boxGeometry args={[w, h, d]} /></mesh>
      <Box015 p={[0, h + 0.15, 0]} s={[w + 0.4, 0.3, d + 0.4]} color="#3a3836" rough={0.95} />
      {Array.from({ length: Math.max(1, Math.floor(w / 4)) }, (_, k) => -w / 2 + 2 + k * 4).map((x) => (
        Math.abs(x) < 1.2 && door ? null : <mesh key={x} position={[x, h * 0.58, d / 2 + 0.02]}><planeGeometry args={[2.0, 1.1]} /><meshStandardMaterial color={win} emissive={win} emissiveIntensity={lit * 0.7} roughness={0.4} /></mesh>
      ))}
      {door ? <mesh position={[0, 1.05, d / 2 + 0.02]}><planeGeometry args={[1.0, 2.1]} /><meshStandardMaterial color="#3a3e44" roughness={0.6} /></mesh> : null}
    </group>
  );
};

/* ---------- 場面 ---------- */

const FOREST_COLORS = ["#2e4a28", "#36522c", "#2a4224", "#3e5a30"];

export const InsertForest015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const geo = useMemo(() => (variant === "d" ? hillGeo() : undefined), [variant]);
  if (variant === "d" && geo) {
    // 高い所から谷を引く。霧の谷と遠くの道の止まった車の列
    const road: [number, number][] = [[-300, 120], [-150, 90], [0, 110], [150, 150], [300, 170]];
    return (
      <Outdoor look="dusk" cam={still([0, hills(0, -60) + 26, -60], [10, hills(10, 140) - 4, 140], 40)} fog={0.006} ground="#3a4a30" groundGeo={geo}>
        <Woods seed="vd" n={260} x={[-260, 260]} z={[-40, 320]} h={[12, 20]} pine={0.6} colors={["#24361e", "#2c3e24", "#203018"]} ground={hills} avoid={(x, z) => Math.abs(z - (110 + 0.0004 * x * x)) < 8} />
        <Strip pts={road} w={7} color="#45443f" y={hills} />
        {[-24, -16, -8, 0].map((x, k) => {
          const z = 110 + 0.0004 * x * x;
          return <Sedan15 key={k} position={[x, hills(x, z) + 0.05, z]} rotY={0.1} color={["#3a3e44", "#6a5a4a", "#2e3238", "#8a8e90"][k]} />;
        })}
      </Outdoor>
    );
  }
  const look: Look = variant === "a" || variant === "c" ? "day" : "dusk";
  const avoid = (x: number, z: number) => {
    if (variant === "b") return (Math.abs(x) < 2.5 && z > -14 && z < 6) || (z < -12 && (Math.abs(x + 0.6 * (z + 12)) < 2 || Math.abs(x - 0.6 * (z + 12)) < 2));
    if (variant === "e") return Math.abs(x) < 4.5;
    if (variant === "c") return Math.hypot(x, z + 8) < 4.5;
    return Math.abs(z + 16) < 3 && Math.abs(x) < 14;
  };
  const cams: Record<string, [CamKey, CamKey]> = {
    a: still([0, 1.7, 8], [0, 1.4, -20], 44),
    b: still([0.2, 1.9, -3], [0, 0.2, -20], 50),
    c: still([2.6, 1.2, -2.2], [-0.4, 0.3, -8], 46),
    e: still([1.5, 1.6, 9], [0, 0.9, -12], 44),
  };
  return (
    <Outdoor look={look} cam={cams[variant] ?? cams.a} fog={variant === "c" ? 0.008 : variant === "a" ? 0.022 : 0.016} ground="#3e4a30">
      <Woods seed={`f${variant}`} n={140} x={[-40, 40]} z={[-70, 4]} h={[11, 18]} pine={0.45} colors={FOREST_COLORS} avoid={avoid} ground={flat} />
      {/* 奥の森（すき間を埋める。遠いので霧に溶ける） */}
      <Woods seed={`g${variant}`} n={160} x={[-120, 120]} z={[-170, -70]} h={[12, 20]} pine={0.55} colors={FOREST_COLORS} ground={flat} />
      {/* 下草（低い丸い茂み） */}
      {Array.from({ length: 30 }, (_, k) => k).map((k) => {
        const x = (random(`bx${variant}${k}`) - 0.5) * 30, z = -2 - random(`bz${variant}${k}`) * 40;
        return avoid(x, z) ? null : <mesh key={k} position={[x, 0.25, z]} scale={[0.9, 0.5, 0.9]}><sphereGeometry args={[0.7, 8, 6]} /><meshStandardMaterial color="#34482a" roughness={1} /></mesh>;
      })}
      {variant === "a" ? (
        <group>
          {[-6, -3.2, -0.4, 2.4, 5.2].map((x, k) => (
            <Figure key={k} clip="Walk_Loop" rate={0.7} path={(s) => [x + (random(`sx${k}`) - 0.5) * 0.6, 0, -16 + s * 0.4]} rotationY={0} timeOffset={k * 0.41} build={SEARCH_15} glasses={false} hat="#2a2c30" />
          ))}
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          <Strip pts={[[0, 6], [0, -4], [0, -12]]} w={1.0} color="#8a7658" />
          <Strip pts={[[0, -12], [-3, -18], [-7, -26]]} w={0.85} color="#8a7658" />
          <Strip pts={[[0, -12], [3, -18], [7, -26]]} w={0.85} color="#8a7658" />
        </group>
      ) : null}
      {variant === "c" ? <FallenLog p={[-0.6, 0, -7.5]} ry={0.35} /> : null}
      {variant === "e" ? (
        <group>
          <Strip pts={[[0, 12], [0.5, 0], [-0.5, -12], [0, -30]]} w={5} color="#7a6a52" />
          <Sedan15 position={[0.6, 0.05, -4]} rotY={Math.PI / 2} color="#2e3236" />
          <Sedan15 position={[-1.5, 0.05, -11]} rotY={Math.PI / 2 + 0.08} color="#4a4e54" />
        </group>
      ) : null}
    </Outdoor>
  );
};

export const InsertCabin015: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    return (
      <Cabin cam={still([0.6, 1.4, 0.8], [-0.1, 1.35, -1.6], 44)} aim={[-0.1, 1.35, -1.6]}>
        {/* 何も掛かっていない銃掛け（板と、U字の金具2組） */}
        <group position={[-0.1, 1.4, -1.58]}>
          <Box015 p={[0, 0, 0.012]} s={[0.9, 0.12, 0.025]} color="#5a4430" rough={0.9} />
          {[-0.28, 0.28].map((x) => (
            <group key={x}>
              {[0.1, -0.12].map((y) => (
                <mesh key={y} position={[x, y, 0.07]} rotation={[0, 0, Math.PI]}>
                  <torusGeometry args={[0.04, 0.009, 8, 14, Math.PI]} />
                  <meshStandardMaterial color="#3a3a3a" roughness={0.5} metalness={0.6} />
                </mesh>
              ))}
              <Box015 p={[x, -0.01, 0.04]} s={[0.02, 0.28, 0.05]} color="#3a3a3a" rough={0.5} metal={0.6} />
            </group>
          ))}
        </group>
      </Cabin>
    );
  }
  return (
    <Cabin cam={still([0.7, 1.35, 0.5], [-0.2, 0.75, -0.8], 42)}>
      {/* 木の机と、開けられた食べ物の包み・缶 */}
      <group position={[-0.2, 0, -0.8]}>
        <Box015 p={[0, 0.74, 0]} s={[1.1, 0.05, 0.7]} color="#7a5a3a" rough={0.9} />
        {[[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]].map(([x, z], k) => <Box015 key={k} p={[x, 0.36, z]} s={[0.06, 0.72, 0.06]} color="#5a4430" rough={0.9} />)}
        <Wrapper p={[-0.2, 0.78, 0.05]} color="#b0a070" />
        <Wrapper p={[0.05, 0.78, -0.1]} color="#8a3a2e" s={0.8} />
        <Wrapper p={[0.25, 0.78, 0.12]} color="#c8c0a8" s={0.9} />
        <Can p={[0.3, 0.82, -0.12]} />
        <Can p={[-0.38, 0.805, -0.15]} lying />
        <Can p={[-0.05, 0.82, 0.2]} color="#9a9a8e" />
      </group>
    </Cabin>
  );
};

export const InsertTreeStand015: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const u = frame / Math.max(1, dur - 1);
  const k = ss015(0.05, 0.95, u);
  // 下を遠ざかる懐中電灯の光（光の輪だけ。人は描かない）
  const from: V3 = [0.8 + 3.2 * k, 1.4, 3.2 - 5 * k], to: V3 = [1.6 + 3.6 * k, 0, 0.2 - 5 * k];
  const target = useMemo(() => new THREE.Object3D(), []);
  target.position.set(...to); target.updateMatrixWorld();
  return (
    <Outdoor look="night" cam={still([-4.0, 1.2, 7.0], [0.4, 3.0, -0.6], 46)} fog={0.012} ground="#2a3224" sky={MOON_SKY_STAND}>
      <Woods seed="ts" n={90} x={[-30, 30]} z={[-40, 10]} h={[11, 17]} pine={0.5} colors={["#2a3a24", "#30422c", "#263420"]} avoid={(x, z) => Math.hypot(x + 1.6, z - 3.0) < 9.5} ground={flat} />
      {/* 台を付けた木（太め）と、狩り用の台（床・手すり・はしご） */}
      {/* 台を付けた木は広葉樹（針葉樹の枝は台を隠した）。葉は高い所だけ */}
      <Tree x={0} z={0} h={17} color="#1e2a1a" seed="stand" y={0} />
      <mesh position={[0, 4, 0]}><cylinderGeometry args={[0.24, 0.3, 8, 12]} /><meshStandardMaterial color="#3a3028" roughness={1} /></mesh>
      <group position={[0, 4.3, 0.55]}>
        <Box015 p={[0, 0, 0]} s={[0.9, 0.06, 0.8]} color="#6a6a64" rough={0.6} metal={0.35} />
        <Box015 p={[0, 0.5, 0.38]} s={[0.9, 0.05, 0.05]} color="#6a6a64" rough={0.6} metal={0.35} />
        {[-0.43, 0.43].map((x) => <Box015 key={x} p={[x, 0.25, 0.38]} s={[0.05, 0.5, 0.05]} color="#6a6a64" rough={0.6} metal={0.35} />)}
        {[-0.2, 0.2].map((x) => <Box015 key={`l${x}`} p={[x, -2.15, 0.62]} s={[0.05, 4.3, 0.05]} color="#6a6a64" rough={0.6} metal={0.35} />)}
        {Array.from({ length: 9 }, (_, i) => -0.4 - i * 0.45).map((y) => <Box015 key={y} p={[0, y, 0.62]} s={[0.4, 0.04, 0.04]} color="#6a6a64" rough={0.6} metal={0.35} />)}
      </group>
      {/* 台を照らす弱い月明かり（台の形が見える程度）。2026-12-02（checks）：p90 が17で基準（18）を下回ったので、少し強く広く（F-052） */}
      <pointLight position={[-2.2, 5.6, 3.0]} intensity={6} distance={14} decay={1.4} color="#9fb2d6" />
      <ambientLight intensity={1.0} color="#6e80a4" />
      <primitive object={target} />
      <spotLight target={target} position={from} angle={0.32} penumbra={0.7} intensity={26} distance={14} decay={1.4} color="#fff0d4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0008} />
    </Outdoor>
  );
};

export const InsertBorderField015: React.FC<SceneProps> = () => (
  <Outdoor look="dusk" cam={still([0, 1.7, 40], [0, 1.0, -40], 36)} fog={0.006} ground="#7a8450">
    {/* 畑（明るい草の面。畝は描かない：細い線のちらつき）と、奥の森の端 */}
    <Woods seed="bf" n={140} x={[-120, 120]} z={[-110, -60]} h={[12, 18]} pine={0.6} colors={["#2a3a24", "#33442c", "#243020"]} ground={flat} />
    <Woods seed="bf2" n={30} x={[-120, -40]} z={[-60, 20]} h={[12, 16]} pine={0.6} colors={["#2a3a24", "#33442c"]} ground={flat} />
    <Strip pts={[[60, -55], [20, -52], [-20, -50], [-60, -53]]} w={4} color="#6a5e48" />
    <Sedan15 position={[9, 0.05, -50.5]} rotY={0.05} color="#3a3e44" />
  </Outdoor>
);

export const InsertCheckpoint015: React.FC<SceneProps> = () => (
  <Outdoor look="day" cam={still([10, 2.4, 6], [-0.5, 0.6, -16], 44)} fog={0.008} ground="#4e5c3a">
    <Woods seed="cp" n={120} x={[-60, 60]} z={[-120, 30]} h={[12, 18]} pine={0.5} colors={FOREST_COLORS} avoid={(x, z) => Math.abs(x) < 12 || (x > 5 && z > -6)} ground={flat} />
    <Strip pts={[[0, 30], [0, 0], [0, -60], [0, -140]]} w={7} color="#3e3e3c" />
    {/* 止まった車の列（北向き車線）と、道の脇の無地の警察の車。遠くに警官の小さな姿 */}
    {[0, 1, 2, 3].map((k) => <Sedan15 key={k} position={[1.6, 0.05, -4 - k * 6.2]} rotY={Math.PI / 2} color={["#6a6e74", "#8a3a34", "#2e3238", "#b8b4a8"][k]} />)}
    <Sedan15 position={[5.6, 0.05, -26]} rotY={-Math.PI / 2 + 0.25} color="#2a2d31" />
    <Figure clip="Idle_Loop" position={[3.6, 0, -24.5]} rotationY={-Math.PI / 2} build={SEARCH_15} glasses={false} hat="#2a2c30" />
    <Figure clip="Idle_Talking_Loop" position={[3.2, 0, -28.8]} rotationY={-Math.PI / 2 - 0.4} timeOffset={0.8} build={SEARCH_15} glasses={false} hat="#2a2c30" />
  </Outdoor>
);

export const InsertStatePolice015: React.FC<SceneProps> = () => (
  <Outdoor look="day" cam={still([10, 1.6, 22], [-2, 2.0, 0], 42)} fog={0.004} ground="#556240">
    <Woods seed="sp" n={60} x={[-80, 80]} z={[-80, -12]} h={[12, 18]} pine={0.5} colors={FOREST_COLORS} ground={flat} />
    {/* 駐車場の舗装と、平屋の詰め所（看板・記章・文字なし） */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8]} receiveShadow><planeGeometry args={[34, 16]} /><meshStandardMaterial color="#48484a" roughness={0.9} /></mesh>
    <LowBuilding p={[-2, 0, -2]} w={20} d={10} h={4} color="#a8a294" seed="sp" />
    <Sedan15 position={[4, 0.05, 7]} rotY={-Math.PI / 2} color="#2a2d31" />
    <Sedan15 position={[-6, 0.05, 7]} rotY={-Math.PI / 2} color="#5a5e64" />
    <Figure clip="Walk_Loop" rate={0.75} path={(s) => [-1.2 - s * 0.1, 0, 6.5 - s * 0.8]} rotationY={Math.PI + 0.12} build={SEARCH_15} glasses={false} hat="#2a2c30" />
  </Outdoor>
);

export const InsertHospitalExt015: React.FC<SceneProps> = () => (
  <Outdoor look="night" cam={still([9, 1.6, 20], [-1, 2.2, 0], 40)} fog={0.006} ground="#2e3428">
    <Woods seed="hp" n={40} x={[-70, 70]} z={[-70, -14]} h={[12, 17]} pine={0.5} colors={["#1c2818", "#223020"]} ground={flat} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 8]} receiveShadow><planeGeometry args={[40, 18]} /><meshStandardMaterial color="#38383a" roughness={0.85} /></mesh>
    <LowBuilding p={[0, 0, -4]} w={28} d={12} h={7} color="#a4a096" seed="hp" lit={0.8} door={false} />
    {/* 救急の入口：張り出した屋根、明るいガラスの戸（文字なし）、屋根の下の灯り */}
    <group position={[-2, 0, 2.05]}>
      <mesh position={[0, 1.2, 0.01]}><planeGeometry args={[2.4, 2.4]} /><meshStandardMaterial color="#e8eef0" emissive="#e8eef0" emissiveIntensity={0.9} /></mesh>
      <Box015 p={[0, 1.2, 0.03]} s={[0.06, 2.4, 0.04]} color="#8a8e90" cast={false} />
      <Box015 p={[0, 3.3, 2.0]} s={[6, 0.35, 4.2]} color="#c8c6c0" rough={0.8} />
      {[-2.7, 2.7].map((x) => <mesh key={x} position={[x, 1.6, 3.8]}><cylinderGeometry args={[0.12, 0.12, 3.2, 12]} /><meshStandardMaterial color="#b8b6b0" roughness={0.7} /></mesh>)}
      {[-1.5, 0, 1.5].map((x) => <mesh key={`l${x}`} position={[x, 3.11, 2.0]} rotation={[Math.PI / 2, 0, 0]}><circleGeometry args={[0.16, 16]} /><meshStandardMaterial color="#fff6e6" emissive="#fff6e6" emissiveIntensity={1.4} /></mesh>)}
      <pointLight position={[0, 2.9, 2.0]} intensity={14} distance={12} decay={1.4} color="#f4eee0" castShadow />
      <pointLight position={[0, 1.4, 0.6]} intensity={4} distance={5} decay={1.5} color="#e8eef0" />
    </group>
    <Sedan15 position={[5.5, 0.05, 6.5]} rotY={-Math.PI / 2 + 0.2} color="#5a5048" />
  </Outdoor>
);
