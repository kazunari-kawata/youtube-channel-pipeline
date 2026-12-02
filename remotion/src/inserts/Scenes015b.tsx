/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（2）：房の列の裏の点検用の通路（catwalk）。人物は描かない（下りる人・道具を使う手元は描かない）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   catwalk a 房の列の裏の暗い通路を、通路の向きにゆっくり進む（冒頭。F-108：カメラが動く角度）。配管・配線の箱・遠くの裸電球
 *           b 足場のふちから見下ろす。縦に走る太い配管の束が、下の層の足場を過ぎて暗がりへ続く（止める）
 *           c 通路の端の鉄の扉（閉じた扉と鍵穴）と、扉の横（房の壁の側）の配線の箱と束ねた電線（止める）
 *           d 房の鋼の壁の裏側。暗がりの中のかすかな四角い切れ目（細部・隠し方は描かない）。懐中電灯の丸い光が一度だけゆっくり通る（止める）
 *
 * 006（アルカトラズ）の配管の通路と同じ刑務所に見えないよう、壁は灰緑に塗った鋼の板（継ぎ目の縦の線）、管は白い覆いを巻いた太い管と灰色の管、
 * 配線は灰色の金属の管と箱、光は冷たい白（plan.md の「時代の設定」）。
 * 座標：通路は x の向き（x −12〜12）、幅 W（z −W/2〜W/2）。z = −W/2 が優良棟の房の裏の鋼の壁、z = +W/2 が向かいの房の列の裏。
 * この層の足場は y = 0（向かいの壁の側の半分だけの鋼の板）。下の層の足場は y = −2.7、−5.4（同じ形）。いちばん下は y = −8.1。
 * チラつき対策：管は太め（半径4cm 以上）、遠くは霧で消す。細い縦の並びを正面に置く角度はカメラを止める。光る点は小さくせず、ブルームは使わない（006 と同じ）。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Box015, Flashlight015, GRADE_15 } from "./Scenes015a";

type V3 = [number, number, number];
const L = 24, W = 0.95, TIER = 2.7, TOP = 2.9, BOTTOM = -8.1;
const PITCH = 1.95; // 房の幅（Scenes015a の CELL_PITCH と同じ）
const BULB_X = L / 2 - 4.6; // 奥の裸電球（端の扉から少し離す：c で扉の周りが白く飛んだ）
const STEEL = "#6f7a70", STEEL_DARK = "#4a524b";

/** 塗った鋼の板（縦の継ぎ目と、ごく弱いむら・さびの点）。1枚＝房1つ分の幅 */
const plateTex = () =>
  canvasTex("plate015", 256, 256, (c) => {
    c.fillStyle = STEEL; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      c.fillStyle = `rgba(${random(`st${i}`) > 0.5 ? "255,255,255" : "0,0,0"},${random(`sa${i}`) * 0.05})`;
      c.fillRect(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 4 + random(`sw${i}`) * 10, 3 + random(`sh${i}`) * 8);
    }
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(110,72,40,${0.08 + random(`ra${i}`) * 0.12})`;
      c.fillRect(random(`rx${i}`) * 256, random(`ry${i}`) * 256, 2 + random(`rw${i}`) * 4, 3 + random(`rh${i}`) * 10);
    }
    // 継ぎ目（板の端。太めの暗い線：細い線は遠くでちらつく）
    c.fillStyle = "rgba(25,30,26,0.55)"; c.fillRect(0, 0, 5, 256);
    c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(5, 0, 3, 256);
  });

/** 白い覆いを巻いた管（帯の継ぎ目と汚れ） */
const lagTex = () =>
  canvasTex("lag015", 64, 256, (c) => {
    c.fillStyle = "#cfcabd"; c.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 32) { c.fillStyle = "rgba(60,55,45,0.22)"; c.fillRect(0, y, 64, 3); }
    for (let i = 0; i < 60; i++) {
      c.fillStyle = `rgba(90,80,60,${random(`la${i}`) * 0.15})`;
      c.fillRect(random(`lx${i}`) * 64, random(`ly${i}`) * 256, 6 + random(`lw${i}`) * 14, 4 + random(`lh${i}`) * 12);
    }
  });

const Pipe: React.FC<{ p: V3; r: number; len: number; axis?: "x" | "y"; lag?: boolean; color?: string }> = ({ p, r, len, axis = "y", lag = false, color = "#7d817f" }) => {
  const tex = useMemo(() => {
    if (!lag) return undefined;
    const t = lagTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, Math.max(1, Math.round(len / 1.2))); t.needsUpdate = true; return t;
  }, [lag, len]);
  return (
    <mesh position={p} rotation={axis === "x" ? [0, 0, Math.PI / 2] : [0, 0, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, len, 16]} />
      <meshStandardMaterial color={lag ? "#ffffff" : color} map={tex} roughness={lag ? 0.95 : 0.6} metalness={lag ? 0 : 0.35} />
    </mesh>
  );
};

/** 配線の箱（灰色の金属。ふたのねじは丸い点、文字なし）。壁の面に向けて置く（face：+1 は −z 向き＝向かいの壁、−1 は +z 向き＝房の壁） */
const JBox: React.FC<{ x: number; y: number; face: 1 | -1; w?: number; h?: number }> = ({ x, y, face, w = 0.3, h = 0.38 }) => {
  const z = face * (W / 2 - 0.045);
  return (
    <group position={[x, y, z]} rotation={[0, face > 0 ? Math.PI : 0, 0]}>
      <Box015 p={[0, 0, 0]} s={[w, h, 0.08]} color="#868b87" rough={0.55} metal={0.35} />
      <Box015 p={[0, 0, 0.042]} s={[w - 0.02, h - 0.02, 0.006]} color="#8e938f" rough={0.55} metal={0.35} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], k) => (
        <mesh key={k} position={[a * (w / 2 - 0.03), b * (h / 2 - 0.03), 0.047]}><circleGeometry args={[0.009, 10]} /><meshStandardMaterial color="#555a56" roughness={0.6} metalness={0.4} /></mesh>
      ))}
    </group>
  );
};

/** 束ねた電線（数本の細めの線が、箱から上下へ並んで走る。結束の帯つき） */
const WireBundle: React.FC<{ x: number; y0: number; y1: number; z: number }> = ({ x, y0, y1, z }) => {
  const cols = ["#2b2c2e", "#3b3d40", "#5a3a2e", "#2f3a4a", "#3d3f3a"];
  return (
    <group>
      {cols.map((c, i) => (
        <Pipe key={i} p={[x - 0.05 + i * 0.024, (y0 + y1) / 2, z + (i % 2) * 0.012]} r={0.011} len={Math.abs(y1 - y0)} color={c} />
      ))}
      {Array.from({ length: Math.max(1, Math.floor(Math.abs(y1 - y0) / 0.5)) }, (_, k) => (
        <Box015 key={k} p={[x, Math.min(y0, y1) + 0.25 + k * 0.5, z + 0.006]} s={[0.15, 0.02, 0.05]} color="#1d1e1f" rough={0.7} />
      ))}
    </group>
  );
};

/** 1つの層の足場（向かいの壁の側の半分だけの鋼の板と、房の壁の側のふち）。y は板の上面 */
const Walkway: React.FC<{ y: number }> = ({ y }) => (
  <group>
    <Box015 p={[0, y - 0.03, W / 4 + 0.02]} s={[L, 0.06, W / 2 - 0.04]} color={STEEL_DARK} rough={0.8} metal={0.25} />
    {/* 板のふちの小さな立ち上がり（手すりは付けない） */}
    <Box015 p={[0, y + 0.03, 0.02]} s={[L, 0.06, 0.03]} color={STEEL_DARK} rough={0.8} metal={0.25} />
    {/* 板を支える腕木（房の幅ごと） */}
    {Array.from({ length: Math.round(L / PITCH) }, (_, i) => (
      <Box015 key={i} p={[-L / 2 + 0.6 + i * PITCH, y - 0.1, W / 4 + 0.02]} s={[0.06, 0.1, W / 2 - 0.04]} color="#3e453f" rough={0.8} metal={0.25} />
    ))}
  </group>
);

/** 房の壁の裏のかすかな四角い切れ目（暗い太めの線4本。細部は描かない）。x は真ん中、y は下の端 */
const FaintCut: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const w = 0.44, h = 0.42, t = 0.012, z = -W / 2 + 0.004;
  const col = "#252a26";
  return (
    <group>
      <mesh position={[x, y + h, z]}><planeGeometry args={[w, t]} /><meshStandardMaterial color={col} roughness={0.9} /></mesh>
      <mesh position={[x, y, z]}><planeGeometry args={[w, t]} /><meshStandardMaterial color={col} roughness={0.9} /></mesh>
      <mesh position={[x - w / 2, y + h / 2, z]}><planeGeometry args={[t, h]} /><meshStandardMaterial color={col} roughness={0.9} /></mesh>
      <mesh position={[x + w / 2, y + h / 2, z]}><planeGeometry args={[t, h]} /><meshStandardMaterial color={col} roughness={0.9} /></mesh>
    </group>
  );
};

/** 通路の端の鉄の扉（閉じている。鍵穴と取っ手の板。文字なし）。x = L/2 の壁に、−x 向きに */
const EndDoor: React.FC = () => (
  <group position={[L / 2 - 0.02, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
    {/* 枠と扉の板 */}
    <Box015 p={[0, 1.04, 0]} s={[0.86, 2.08, 0.05]} color="#3f4a42" rough={0.6} metal={0.35} />
    <Box015 p={[0, 1.02, 0.03]} s={[0.76, 1.98, 0.03]} color="#56635a" rough={0.6} metal={0.35} />
    {/* 補強の横の帯（太め） */}
    {[0.45, 1.6].map((y) => <Box015 key={y} p={[0, y, 0.05]} s={[0.72, 0.06, 0.012]} color="#4c584f" rough={0.6} metal={0.35} />)}
    {/* 錠前の箱と鍵穴 */}
    <group position={[0.26, 1.02, 0.06]}>
      <Box015 p={[0, 0, 0]} s={[0.12, 0.2, 0.03]} color="#6b716c" rough={0.5} metal={0.45} />
      <mesh position={[0, 0.02, 0.016]}><circleGeometry args={[0.011, 14]} /><meshStandardMaterial color="#0c0c0c" roughness={0.9} /></mesh>
      <mesh position={[0, -0.002, 0.016]}><planeGeometry args={[0.008, 0.03]} /><meshStandardMaterial color="#0c0c0c" roughness={0.9} /></mesh>
      <mesh position={[0, -0.055, 0.03]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.012, 0.012, 0.08, 12]} /><meshStandardMaterial color="#7a7f7b" roughness={0.45} metalness={0.5} /></mesh>
    </group>
    {/* 蝶番（左） */}
    {[0.3, 1.0, 1.75].map((y) => <Box015 key={`h${y}`} p={[-0.39, y, 0.045]} s={[0.035, 0.12, 0.03]} color="#3a423c" rough={0.6} metal={0.4} />)}
  </group>
);

const Catwalk: React.FC<{ from: CamKey; to: CamKey; flash?: boolean; cutX?: number; deep?: number }> = ({ from, to, flash = false, cutX, deep = 1 }) => {
  const plate = useMemo(() => {
    const t = plateTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / PITCH, 1); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.75, metalness: 0.2 });
  }, []);
  const plateFar = useMemo(() => {
    const t = plateTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(L / PITCH, 1); t.offset.set(0.37, 0); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#d8dcd8", roughness: 0.8, metalness: 0.15 });
  }, []);
  // 管の束：房の幅ごとに、房の壁の側に縦の管（白い覆いの太い管1本＋灰色の管1〜2本）。向かいの壁にも少し
  const risers = useMemo(() => {
    const out: { x: number; z: number; r: number; lag: boolean }[] = [];
    for (let i = 0; i < Math.round(L / PITCH); i++) {
      const x0 = -L / 2 + 0.9 + i * PITCH;
      if (x0 > L / 2 - 1.8) continue; // 端の扉の前は空ける（c で扉と配線の箱が管に隠れた）
      out.push({ x: x0, z: -W / 2 + 0.13, r: 0.075, lag: true });
      out.push({ x: x0 + 0.2, z: -W / 2 + 0.1, r: 0.045, lag: false });
      if (random(`r2${i}`) < 0.6) out.push({ x: x0 + 0.34, z: -W / 2 + 0.09, r: 0.04, lag: false });
      if (random(`r3${i}`) < 0.35) out.push({ x: x0 + 0.95, z: W / 2 - 0.08, r: 0.045, lag: false });
    }
    return out;
  }, []);
  const H = TOP - BOTTOM, YC = (TOP + BOTTOM) / 2;
  return (
    <Stage fog={0.05} exposure={1.25} bloom={0} bg="#0c0e0d" grade={GRADE_15} hemi={["#7e8a86", "#151716", 0.6]}>
      <Cam006 from={from} to={to} near={0.03} far={60} />
      {/* 房の裏の鋼の壁（−z）と、向かいの房の列の裏（+z） */}
      <mesh position={[0, YC, -W / 2]} material={plate} receiveShadow><planeGeometry args={[L, H]} /></mesh>
      <mesh position={[0, YC, W / 2]} rotation={[0, Math.PI, 0]} material={plateFar} receiveShadow><planeGeometry args={[L, H]} /></mesh>
      {/* 天井といちばん下の暗がり */}
      <mesh position={[0, TOP, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[L, W]} /><meshStandardMaterial color="#2f3330" roughness={1} /></mesh>
      <mesh position={[0, BOTTOM, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[L, W]} /><meshStandardMaterial color="#101211" roughness={1} /></mesh>
      {/* 端の壁（−x はただの壁、+x は扉のある壁） */}
      <mesh position={[-L / 2, YC, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[W, H]} /><meshStandardMaterial color="#3d4440" roughness={0.9} /></mesh>
      <mesh position={[L / 2, YC, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[W, H]} /><meshStandardMaterial color="#4a524c" roughness={0.9} /></mesh>
      <EndDoor />
      {[0, -TIER, -2 * TIER].map((y) => <Walkway key={y} y={y} />)}
      {/* 縦の管 */}
      {risers.map((r, i) => <Pipe key={i} p={[r.x, YC, r.z]} r={r.r} len={H} lag={r.lag} />)}
      {/* 横に走る管（房の壁の側の高い所）と、向かいの壁の配線の管 */}
      <Pipe p={[0, 2.35, -W / 2 + 0.16]} r={0.06} len={L} axis="x" lag />
      <Pipe p={[0, 2.05, -W / 2 + 0.12]} r={0.04} len={L} axis="x" />
      <Pipe p={[0, 1.85, W / 2 - 0.05]} r={0.018} len={L} axis="x" color="#8a8f8b" />
      {/* 配線の箱（向かいの壁。房の幅2つごと）と、箱から上へ走る短い管 */}
      {Array.from({ length: 5 }, (_, i) => -L / 2 + 2.2 + i * PITCH * 2).map((x) => (
        <group key={x}>
          <JBox x={x} y={1.45} face={1} />
          <Pipe p={[x, 1.75, W / 2 - 0.05]} r={0.018} len={0.22} color="#8a8f8b" />
        </group>
      ))}
      {/* 扉の横の配線の箱と束ねた電線（c） */}
      <JBox x={L / 2 - 0.7} y={1.35} face={-1} w={0.42} h={0.52} />
      <WireBundle x={L / 2 - 0.7} y0={1.62} y1={TOP} z={-W / 2 + 0.04} />
      <WireBundle x={L / 2 - 0.7} y0={-TIER + 0.1} y1={1.08} z={-W / 2 + 0.04} />
      {cutX !== undefined ? <FaintCut x={cutX} y={0.12} /> : null}
      {/* 奥の裸電球（揺らさない）と、手前の弱い灯り（真っ暗にしない：F-052） */}
      <mesh position={[BULB_X, 2.45, 0.15]}>
        <sphereGeometry args={[0.055, 12, 12]} />
        <meshBasicMaterial color={new THREE.Color("#f4f2ea").multiplyScalar(1.5)} toneMapped={false} />
      </mesh>
      <mesh position={[BULB_X, 2.7, 0.15]}><cylinderGeometry args={[0.012, 0.012, 0.42, 6]} /><meshStandardMaterial color="#111" /></mesh>
      <pointLight position={[BULB_X, 2.38, 0.15]} intensity={13} distance={24} decay={1.2} color="#e8ecea" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.001} />
      <pointLight position={[-L / 2 + 5, 2.5, 0.2]} intensity={3.5} distance={12} decay={1.3} color="#c8d4d0" />
      {/* 下の層ほど暗く（管の束が暗がりへ続くのが見える程度） */}
      <pointLight position={[-0.6, -1.3, 0.2]} intensity={2.6 * deep} distance={8} decay={1.4} color="#a8b4b0" />
      <pointLight position={[0.8, -4.0, 0.2]} intensity={1.5 * deep} distance={7} decay={1.4} color="#a0aca8" />
      <pointLight position={[0.2, -6.8, 0.2]} intensity={0.7 * deep} distance={6} decay={1.4} color="#98a4a0" />
      {deep > 1 ? <pointLight position={[-1.4, 2.5, 0.3]} intensity={4} distance={7} decay={1.3} color="#d0dad6" /> : null}
      {flash && cutX !== undefined ? (
        <Flashlight015 from={[cutX + 2.0, 1.45, 0.38]} p0={[cutX - 0.42, 0.34, -W / 2]} p1={[cutX + 0.38, 0.32, -W / 2]} t0={0.1} t1={0.9} intensity={30} />
      ) : null}
    </Stage>
  );
};

export const InsertCatwalk015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const CUT = 1.7; // d の切れ目の位置（縦の管の束と束の間）
  const cams: Record<string, [CamKey, CamKey]> = {
    // 通路の向きにゆっくり進む（3.7秒で約0.45m）。房の壁の側の管の束と、奥の裸電球
    a: [{ pos: [-6.2, 1.5, 0.08], target: [6, 1.25, -0.06], fov: 52 }, { pos: [-5.75, 1.49, 0.08], target: [6.45, 1.24, -0.06], fov: 52 }],
    // 足場の端の真上から、ほぼ真下へ（管の束が下の層の足場を過ぎて暗がりへ。止める）
    b: [{ pos: [-0.9, 1.9, -0.1], target: [-0.25, -5.0, -0.3], fov: 66 }, { pos: [-0.9, 1.9, -0.1], target: [-0.25, -5.0, -0.3], fov: 66 }],
    // 端の扉と、横の配線の箱・電線（止める）
    c: [{ pos: [L / 2 - 2.6, 1.5, 0.3], target: [L / 2, 1.15, -0.22], fov: 46 }, { pos: [L / 2 - 2.6, 1.5, 0.3], target: [L / 2, 1.15, -0.22], fov: 46 }],
    // 房の壁の裏の切れ目（足場の上から斜めに見下ろす。止める）
    d: [{ pos: [CUT + 1.25, 1.05, 0.4], target: [CUT - 0.1, 0.36, -W / 2], fov: 46 }, { pos: [CUT + 1.25, 1.05, 0.4], target: [CUT - 0.1, 0.36, -W / 2], fov: 46 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return <Catwalk from={from} to={to} flash={variant === "d"} cutX={variant === "d" ? CUT : undefined} deep={variant === "b" ? 2.2 : 1} />;
};
