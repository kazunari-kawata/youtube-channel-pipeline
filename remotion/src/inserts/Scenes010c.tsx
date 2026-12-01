/**
 * 010 偽装誘拐（2016年）のイメージ映像：州間高速道路5号線（I-5）と、南カリフォルニアの住宅街。
 * 一覧と角度は episodes/010-papini/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   i5_dawn（2016年11月24日の夜明け前、サクラメントの北の I-5。平らな農地）
 *     a 夜明け前の路肩を歩く細身の女性のシルエット（長い金髪、顔なし、遠目。拘束具は描かない）。遠くに止まった大型トラックの橙色のハザード
 *     c 緑の標識（文字なし）と紺色の空        d 白み始めた空と平らな農地、遠くを横切る高速道路（車は止めて置く）
 *     e 離れた所から、止まったトラックの灯りの横に小さな人のシルエットが2つ（警光灯は描かない）
 *     g 夜、高速道路の入口のそば。街灯と街灯の間の、人のいない路肩   f 朝の高速道路の入口と街灯
 *   i5_truck  a 路肩に止まった大型トラック。橙色のハザード、運転台は暗い（走らせない。赤い光を地面に落とさない）  b 荷台の後ろを低い位置から
 *   costa_street（南カリフォルニアの住宅街。特定できる家・番地・ナンバーは描かない）
 *     a 昼の歩道。並んだごみ箱とヤシの木（家は描かない：塀と植え込みで隠す）  f 同じ歩道のふたの閉じたごみ箱に寄る  c 夜の通り、家々の窓に灯り
 *     d 昼の通りを遠くから   e 夕方の通りを遠くから
 *   costa_window  b 夜、閉じたブラインドの窓に部屋の明かりがにじむ（外から。カメラは止める）。a・c は Scenes010a、d（板でふさいだ窓）は Scenes010d
 *   rental_car  a 夕方の駐車場の銀色の2ドアの車   b 朝の駐車場の白いSUV   c 乾いた丘の道ばたの銀色の車（Scenes010b の HillsRoadCar）
 * ハザードの灯りは点滅させない（明滅はチラつきと判定される）。尾灯は点けない（赤い光を地面に落とさない）。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, StreetLamp } from "./Inserts";
import { PAPINI_16, ROADSIDE_16 } from "./People010";
import { Cam006 } from "./Scenes006a";
import { InsertCostaWindow010Inside } from "./Scenes010a";
import { Car10, HillsRoadCar, Lights010, LOOK010, Look, Ranch010, Road010, Sky010, Stops } from "./Scenes010b";
import { Lamp, Sedan06 } from "./Scenes011b";

type V3 = [number, number, number];

/* ---------- 空 ---------- */

export const PREDAWN: Stops = [[0, "#b88c7c"], [0.1, "#7a6e84"], [0.42, "#323e62"], [1, "#121a34"]];
const BRIGHTEN: Stops = [[0, "#f2c690"], [0.14, "#d8b2a2"], [0.5, "#8c9cba"], [1, "#4a5e88"]];
const NIGHT: Stops = [[0, "#2c2a38"], [0.3, "#171b2b"], [1, "#07090f"]];
const MORNING: Stops = [[0, "#ecdcc4"], [0.28, "#c6ced6"], [1, "#8aa2ba"]];

/* ---------- 高速道路（z に沿う。北行き x 5〜12.4、南行き x -12.4〜-5、真ん中は乾いた草の中央分離帯） ---------- */

const zero = () => 0;
const plus9 = () => 9;
const minus9 = () => -9;
/** 入口の坂道（本線の右から、-z へ進むほど右へ離れる） */
const rampX = (z: number) => 17.5 + 0.0012 * z * z;

/** 本線の片側（2車線。車線の間は白い破線、端は白い実線。線は太め） */
const Carriageway: React.FC<{ cx: number; z0: number; z1: number }> = ({ cx, z0, z1 }) => {
  const dashes = useMemo(() => {
    const out: number[] = [];
    for (let z = z0; z > z1; z -= 12) out.push(z - 1.5);
    return out;
  }, [z0, z1]);
  const len = Math.abs(z1 - z0), mid = (z0 + z1) / 2;
  return (
    <group>
      <mesh position={[cx, 0.03, mid]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[7.4, len]} /><meshStandardMaterial color="#4a4a4c" roughness={0.92} /></mesh>
      {/* 右の路肩（3m）と左の路肩（1.2m） */}
      <mesh position={[cx + 5.2, 0.028, mid]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[3.0, len]} /><meshStandardMaterial color="#58585a" roughness={0.95} /></mesh>
      <mesh position={[cx - 4.3, 0.028, mid]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.2, len]} /><meshStandardMaterial color="#58585a" roughness={0.95} /></mesh>
      {[-3.6, 3.6].map((o) => (
        <mesh key={o} position={[cx + o, 0.04, mid]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.15, len]} /><meshStandardMaterial color={o < 0 ? "#c9a43a" : "#d8d6ce"} roughness={0.8} /></mesh>
      ))}
      {dashes.map((z) => (
        <mesh key={z} position={[cx, 0.04, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.15, 3]} /><meshStandardMaterial color="#d8d6ce" roughness={0.8} /></mesh>
      ))}
    </group>
  );
};

/** 平らな農地（大きな区画ごとに色を変える。畝の細かい縞は描かない：画素と干渉する） */
export const Farmland: React.FC<{ tint?: number }> = ({ tint = 1 }) => {
  const obj = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1);
    g.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 });
    const cells: [number, number][] = [];
    for (let i = -6; i < 6; i++) for (let j = -7; j < 3; j++) cells.push([i, j]);
    const im = new THREE.InstancedMesh(g, mat, cells.length);
    const m = new THREE.Matrix4(), c = new THREE.Color();
    const tones = ["#7a6c4c", "#8a7a56", "#6a6448", "#94845e", "#5e6044", "#84744e"];
    cells.forEach(([i, j], k) => {
      const x = i * 80 + 40, z = j * 80 + 40;
      // 高速道路の帯（|x|<20）は空ける
      const w = Math.abs(x) < 60 ? 80 - 2 : 78;
      m.makeScale(w, 1, 78);
      m.setPosition(x, 0.005 + (k % 2) * 0.002, z);
      im.setMatrixAt(k, m);
      im.setColorAt(k, c.set(tones[Math.floor(random(`fm${k}`) * tones.length)]).multiplyScalar(tint));
    });
    return im;
  }, [tint]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -200]}><planeGeometry args={[2400, 2400]} /><meshStandardMaterial color="#6e6448" roughness={1} /></mesh>
      <primitive object={obj} />
    </group>
  );
};

/** 防風の木立（遠くに横に並ぶ、丸いかたまり） */
export const Windbreak: React.FC<{ z: number; x0: number; x1: number; key0: string; alongZ?: boolean }> = ({ z, x0, x1, key0, alongZ = false }) => {
  const obj = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 10, 8);
    const mat = new THREE.MeshStandardMaterial({ color: "#3c4230", roughness: 1 });
    const n = Math.floor((x1 - x0) / 9);
    const im = new THREE.InstancedMesh(g, mat, n);
    const m = new THREE.Matrix4();
    for (let k = 0; k < n; k++) {
      const s = 5 + random(`${key0}${k}`) * 3;
      m.makeScale(s * 0.9, s, s * 0.9);
      const p = x0 + k * 9 + random(`${key0}x${k}`) * 4, q = z + random(`${key0}z${k}`) * 6;
      if (alongZ) m.setPosition(q, s * 0.85, p);
      else m.setPosition(p, s * 0.85, q);
      im.setMatrixAt(k, m);
    }
    return im;
  }, [z, x0, x1, key0, alongZ]);
  return <primitive object={obj} />;
};

/** 中央分離帯の乾いた草と、本線の両側の草 */
export const Highway: React.FC<{ z0?: number; z1?: number }> = ({ z0 = 80, z1 = -900 }) => (
  <group>
    <mesh position={[0, 0.02, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[9.4, Math.abs(z1 - z0)]} /><meshStandardMaterial color="#8a7a52" roughness={1} /></mesh>
    {[17.5, -17.5].map((x) => (
      <mesh key={x} position={[x, 0.015, (z0 + z1) / 2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[7, Math.abs(z1 - z0)]} /><meshStandardMaterial color="#8e7e56" roughness={1} /></mesh>
    ))}
    <Carriageway cx={9} z0={z0} z1={z1} />
    <Carriageway cx={-9} z0={z0} z1={z1} />
  </group>
);

/** 緑の標識（文字なし。白い縁だけ）。2本の太い柱。前が +z */
const GreenSign: React.FC<{ position: V3; rotY?: number; glow?: number }> = ({ position, rotY = 0, glow = 0.12 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[-2.6, 2.6].map((x) => (
      <mesh key={x} position={[x, 3.2, -0.15]}><boxGeometry args={[0.28, 6.4, 0.28]} /><meshStandardMaterial color="#8a8c8e" roughness={0.6} metalness={0.4} /></mesh>
    ))}
    <mesh position={[0, 4.6, 0]}><boxGeometry args={[7.2, 3.2, 0.12]} /><meshStandardMaterial color="#1d6646" roughness={0.6} emissive="#1d6646" emissiveIntensity={glow} /></mesh>
    {/* 白い縁（板から 1cm 前） */}
    {[[0, 6.05, 6.9, 0.14], [0, 3.15, 6.9, 0.14]].map(([x, y, w, h], k) => (
      <mesh key={k} position={[x, y, 0.07]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#e8e8e2" roughness={0.5} emissive="#e8e8e2" emissiveIntensity={glow} /></mesh>
    ))}
    {[-3.38, 3.38].map((x) => (
      <mesh key={x} position={[x, 4.6, 0.07]}><planeGeometry args={[0.14, 3.04]} /><meshStandardMaterial color="#e8e8e2" roughness={0.5} emissive="#e8e8e2" emissiveIntensity={glow} /></mesh>
    ))}
  </group>
);

/** 大型トラック（ボンネット型の運転台と箱の荷台。文字・ロゴ・ナンバーなし）。前が -z。
 *  ハザードは橙色で点けたまま（点滅させない）。尾灯は点けない */
export const Semi010: React.FC<{ position: V3; rotY?: number; hazard?: number; cab?: string }> = ({ position, rotY = 0, hazard = 3, cab = "#3c4452" }) => {
  const cabM = useMemo(() => new THREE.MeshStandardMaterial({ color: cab, roughness: 0.5, metalness: 0.3 }), [cab]);
  const amber = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a2410", emissive: "#ffa040", emissiveIntensity: hazard }), [hazard]);
  const tail = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a1c1a", roughness: 0.4 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0e0e0e", roughness: 0.9 }), []);
  const wheels: [number, number][] = [[-1.0, -0.4], [1.0, -0.4], [-1.0, -4.6], [1.0, -4.6], [-1.0, -5.9], [1.0, -5.9], [-1.0, 12.0], [1.0, 12.0], [-1.0, 13.3], [1.0, 13.3]];
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* ボンネットと運転台（運転台は z -2.2〜-5.2、前が -z） */}
      <mesh position={[0, 1.55, -0.7]} material={cabM} castShadow><boxGeometry args={[2.3, 1.5, 2.2]} /></mesh>
      <mesh position={[0, 2.3, -3.2]} material={cabM} castShadow><boxGeometry args={[2.5, 3.0, 2.6]} /></mesh>
      <mesh position={[0, 2.85, -1.85]} rotation={[-0.35, 0, 0]}><planeGeometry args={[2.2, 1.0]} /><meshStandardMaterial color="#0e1218" roughness={0.2} metalness={0.4} /></mesh>
      {/* 前のバンパーとグリル（無地） */}
      <mesh position={[0, 0.85, 0.42]}><boxGeometry args={[2.5, 0.35, 0.2]} /><meshStandardMaterial color="#8a8c8e" roughness={0.5} metalness={0.5} /></mesh>
      <mesh position={[0, 1.6, 0.36]}><planeGeometry args={[1.3, 1.1]} /><meshStandardMaterial color="#2a2c30" roughness={0.6} /></mesh>
      {/* 荷台（z -6.6〜9.6 の先、16m） */}
      <mesh position={[0, 2.55, 7.0]} castShadow><boxGeometry args={[2.6, 3.0, 16]} /><meshStandardMaterial color="#d6d6d2" roughness={0.7} /></mesh>
      <mesh position={[0, 0.95, 7.0]}><boxGeometry args={[2.2, 0.3, 15.6]} /><meshStandardMaterial color="#3a3a3a" roughness={0.8} /></mesh>
      {wheels.map(([x, z], k) => (
        <mesh key={k} position={[x, 0.52, z]} rotation={[0, 0, Math.PI / 2]} material={tire}><cylinderGeometry args={[0.52, 0.52, 0.5, 16]} /></mesh>
      ))}
      {/* ハザード（前の角と後ろの角、橙色。点けたまま） */}
      {[-1.12, 1.12].map((x) => <mesh key={`f${x}`} position={[x, 1.2, 0.53]} material={amber}><boxGeometry args={[0.22, 0.14, 0.04]} /></mesh>)}
      {[-1.15, 1.15].map((x) => <mesh key={`r${x}`} position={[x, 1.35, 15.02]} material={amber}><boxGeometry args={[0.2, 0.14, 0.04]} /></mesh>)}
      {/* 荷台の横の小さな橙の灯り（間を空けて） */}
      {[1.5, 5.5, 9.5, 13.5].map((z) => [-1.31, 1.31].map((x) => <mesh key={`${x}${z}`} position={[x, 1.2, z]} material={amber}><boxGeometry args={[0.04, 0.09, 0.14]} /></mesh>))}
      {/* 尾灯（点けない） */}
      {[-0.9, 0.9].map((x) => <mesh key={`t${x}`} position={[x, 1.35, 15.02]} material={tail}><boxGeometry args={[0.26, 0.14, 0.04]} /></mesh>)}
      {/* 地面に落ちる橙の光（弱め） */}
      {hazard > 0 ? <pointLight position={[1.6, 1.3, 0.8]} intensity={hazard * 2.2} distance={9} color="#ffa040" /> : null}
      {hazard > 0 ? <pointLight position={[1.6, 1.3, 15.4]} intensity={hazard * 2.2} distance={9} color="#ffa040" /> : null}
    </group>
  );
};

/** 遠くに止めて置いた車の影（光だけ。走らせない） */
const ParkedTrucks: React.FC<{ zs: number[] }> = ({ zs }) => (
  <group>
    {zs.map((z, k) => <Semi010 key={z} position={[k % 2 ? -14.5 : 14.5, 0, z]} rotY={k % 2 ? Math.PI : 0} hazard={0} cab={["#5a2e2a", "#e0e0dc", "#3a4a5a"][k % 3]} />)}
  </group>
);

/** 路肩を -z へ歩く本人（毎秒0.8m。rate 0.72 と合わせる） */
const dawnWalk = (t: number): V3 => [14.1, 0.03, -5 - 0.8 * t];

export const InsertI5Dawn010: React.FC<SceneProps> = ({ variant = "a" }) => {

  if (variant === "d") {
    // 白み始めた空と平らな農地。遠くを横切る高速道路（止めたトラックだけ）
    const cam: [CamKey, CamKey] = [{ pos: [170, 7, -70], target: [0, 2, -110], fov: 44 }, { pos: [166, 7, -71], target: [0, 2, -111], fov: 43.6 }];
    return (
      <Stage fog={0.0016} exposure={1.1} bloom={0} bg="#c8aa9a" hemi={["#e8d0c0", "#3a3428", 0.9]}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.5} far={2600} />
        <Sky010 stops={BRIGHTEN} r={1100} />
        <directionalLight position={[600, 40, -300]} intensity={1.0} color="#ffc890" />
        <Farmland />
        <Highway z0={400} z1={-900} />
        <ParkedTrucks zs={[-80, -150]} />
        <Windbreak z={-130} x0={-600} x1={300} key0="wb1" alongZ />
        <Windbreak z={-420} x0={-600} x1={400} key0="wb2" alongZ />
      </Stage>
    );
  }

  if (variant === "g" || variant === "f") {
    // 高速道路の入口のそば。g：夜、街灯と街灯の間の人のいない路肩　f：朝の入口と街灯（灯りは消えている）
    const night = variant === "g";
    const zs = [-10, -52, -94, -136];
    const cam: [CamKey, CamKey] = night
      ? [{ pos: [rampX(-31) + 3.4, 1.6, -31 + 16], target: [rampX(-70), 1.2, -70], fov: 44 }, { pos: [rampX(-31) + 3.4, 1.6, -31 + 14], target: [rampX(-72), 1.2, -72], fov: 43.6 }]
      : [{ pos: [30, 2.0, 30], target: [rampX(-60), 3, -60], fov: 46 }, { pos: [29, 2.0, 27], target: [rampX(-62), 3, -62], fov: 45.6 }];
    return (
      <Stage fog={night ? 0.006 : 0.0022} exposure={night ? 1.6 : 1.0} bloom={night ? 0.35 : 0} bg={night ? "#14151c" : "#d8d2c6"} hemi={night ? ["#6a78a0", "#1a1612", 1.25] : ["#f0ece4", "#5a5242", 1.15]}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={2000} />
        <Sky010 stops={night ? NIGHT : MORNING} r={900} />
        {night ? null : <directionalLight position={[300, 60, 120]} intensity={2.0} color="#ffdcb0" />}
        <Farmland tint={night ? 0.6 : 1} />
        <Highway z0={120} z1={-900} />
        <Road010 z0={20} z1={-260} w={4.6} lines={false} xFn={rampX} />
        {/* 坂道の外側の白い線（太め）と、ガードレール（太い横の帯） */}
        {zs.map((z) =>
          night ? <StreetLamp key={z} x={rampX(z) + 3.6} z={z} armDir={-1} intensity={760} cone={false} /> : <Lamp key={z} x={rampX(z) + 3.6} z={z} armDir={-1} day />,
        )}
        <GreenSign position={[rampX(-150) + 4.5, 0, -150]} rotY={-0.25} glow={night ? 0.25 : 0} />
        <ParkedTrucks zs={[-320]} />
        <Windbreak z={-600} x0={-500} x1={500} key0="wb3" />
      </Stage>
    );
  }

  // a・c・e：夜明け前（空の地平線だけ明るい）
  const cams: Record<string, [CamKey, CamKey]> = {
    // a は本編の1コマ目（F-101・F-108：いちばん目を引く絵）。歩く本人を画面の真ん中に（F-050）、約20m 離れて。奥に止まったトラック
    a: [{ pos: [25.5, 1.0, 10], target: [14.1, 1.15, -6.0], fov: 30 }, { pos: [25.3, 1.0, 9.4], target: [14.1, 1.15, -7.6], fov: 29.6 }],
    c: [{ pos: [12.6, 1.4, 22], target: [17, 4.8, -8], fov: 46 }, { pos: [12.7, 1.4, 20.6], target: [17, 4.8, -8], fov: 45.6 }],
    e: [{ pos: [38, 2.2, 6], target: [15, 1.5, -32], fov: 36 }, { pos: [37.5, 2.2, 4.8], target: [15, 1.5, -32], fov: 35.7 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  return (
    <Stage fog={0.003} exposure={1.45} bloom={0.35} bg="#4e4a5a" hemi={["#8a8aa8", "#1e1a16", 0.95]}>
      <Cam006 from={from} to={to} near={0.3} far={2400} />
      <Sky010 stops={PREDAWN} r={1000} />
      <directionalLight position={[500, 30, -400]} intensity={0.35} color="#e0a888" />
      <Farmland tint={0.75} />
      <Highway />
      <Windbreak z={-520} x0={-500} x1={500} key0="wb4" />
      {variant === "a" ? (
        <group>
          {/* 路肩を -z へ歩く本人（カメラから約20〜30m。ゆっくり） */}
          <Figure clip="Walk_Loop" path={dawnWalk} rotationY={Math.PI} rate={0.72} build={PAPINI_16} glasses={false} />
          <Semi010 position={[14.6, 0.03, -100]} />
        </group>
      ) : null}
      {variant === "c" ? <GreenSign position={[17.6, 0, -8]} rotY={-0.15} glow={0.22} /> : null}
      {variant === "e" ? (
        <group>
          <Semi010 position={[14.6, 0.03, -44]} />
          {/* 2人は荷台の後ろの角のそば（橙の灯りが当たる所） */}
          <Figure clip="Idle_Loop" position={[17.6, 0.02, -27.2]} rotationY={-2.4} build={ROADSIDE_16[0]} glasses={false} />
          <Figure clip="Idle_Loop" position={[16.5, 0.02, -28.4]} rotationY={0.8} timeOffset={0.6} build={ROADSIDE_16[1]} glasses={false} />
        </group>
      ) : null}
    </Stage>
  );
};

export const InsertI5Truck010: React.FC<SceneProps> = ({ variant = "a" }) => {
  // a：路肩に止まった大型トラックを、斜め後ろから（約14m）。運転台は暗い
  // b：荷台の後ろを低い位置から（約16m。後ろの角の橙のハザードだけ。尾灯は点けない）
  const cam: [CamKey, CamKey] =
    variant === "b"
      ? [{ pos: [12.4, 0.55, 31], target: [14.6, 1.9, 12], fov: 42 }, { pos: [12.5, 0.55, 29.8], target: [14.6, 1.9, 12], fov: 41.6 }]
      : [{ pos: [24, 1.5, 30], target: [14.6, 2.0, 2], fov: 44 }, { pos: [23.4, 1.5, 28.6], target: [14.6, 2.0, 2], fov: 43.6 }];
  return (
    <Stage fog={0.003} exposure={1.45} bloom={0.35} bg="#4e4a5a" hemi={["#8a8aa8", "#1e1a16", 0.95]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.3} far={2400} />
      <Sky010 stops={PREDAWN} r={1000} />
      <directionalLight position={[500, 30, -400]} intensity={0.35} color="#e0a888" />
      <Farmland tint={0.75} />
      <Highway />
      <Windbreak z={-520} x0={-500} x1={500} key0="wb5" />
      <Semi010 position={[14.6, 0.03, 0]} />
    </Stage>
  );
};

/* ---------- 南カリフォルニアの住宅街 ---------- */

/** ヤシの木（細い幹と、垂れた葉のかたまり。葉は平たい楕円で、細い線にしない） */
const Palm: React.FC<{ position: V3; h?: number; lean?: number; seed?: number }> = ({ position, h = 11, lean = 0.04, seed = 0 }) => {
  const frond = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a5a30", roughness: 0.9 }), []);
  const trunk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a6a56", roughness: 1 }), []);
  return (
    <group position={position} rotation={[0, seed, lean]}>
      <mesh position={[0, h / 2, 0]} material={trunk} castShadow><cylinderGeometry args={[0.2, 0.28, h, 10]} /></mesh>
      <mesh position={[0, h + 0.1, 0]} scale={[0.6, 0.5, 0.6]} material={frond}><sphereGeometry args={[1, 10, 8]} /></mesh>
      {Array.from({ length: 11 }, (_, k) => {
        const a = (k / 11) * Math.PI * 2;
        const droop = 0.35 + random(`pd${seed}${k}`) * 0.35;
        return (
          <group key={k} position={[0, h + 0.15, 0]} rotation={[0, a, 0]}>
            <mesh position={[0, -0.55, 1.45]} rotation={[droop, 0, 0]} scale={[0.55, 0.12, 1.75]} material={frond} castShadow><sphereGeometry args={[1, 10, 6]} /></mesh>
          </group>
        );
      })}
    </group>
  );
};

/** ごみ収集の箱（車輪つき。文字・ロゴなし）。前が +z */
const Bin: React.FC<{ position: V3; rotY?: number; color: string }> = ({ position, rotY = 0, color }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.52, 0]} castShadow><boxGeometry args={[0.6, 1.0, 0.72]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    <mesh position={[0, 1.04, -0.02]}><boxGeometry args={[0.64, 0.06, 0.78]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>
    <mesh position={[0, 1.0, -0.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.025, 0.025, 0.56, 8]} /><meshStandardMaterial color="#222" roughness={0.6} /></mesh>
    {[-0.24, 0.24].map((x) => (
      <mesh key={x} position={[x, 0.1, -0.33]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 0.06, 14]} /><meshStandardMaterial color="#111" roughness={0.9} /></mesh>
    ))}
  </group>
);

/** 漆喰の塀（腰の高さより少し上。家を隠す） */
const StuccoWall: React.FC<{ position: V3; len: number; rotY?: number; h?: number; color?: string }> = ({ position, len, rotY = 0, h = 1.8, color = "#d8ccb4" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} receiveShadow castShadow><boxGeometry args={[len, h, 0.25]} /><meshStandardMaterial color={color} roughness={1} /></mesh>
    <mesh position={[0, h + 0.04, 0]}><boxGeometry args={[len, 0.08, 0.32]} /><meshStandardMaterial color="#c4b8a0" roughness={1} /></mesh>
  </group>
);

const Shrub: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <mesh position={[position[0], position[1] + 0.6 * s, position[2]]} scale={[1.4 * s, 0.8 * s, 1.0 * s]}><sphereGeometry args={[1, 12, 9]} /><meshStandardMaterial color="#4a5a34" roughness={1} /></mesh>
);

const SOCAL: Record<"day" | "dusk" | "night" | "morning", Look> = {
  day: { ...LOOK010.day, sky: [[0, "#e6e4da"], [0.2, "#bcd0e0"], [1, "#7aa2c8"]], bg: "#dcdcd4" },
  dusk: { ...LOOK010.duskWarm },
  night: { ...LOOK010.nightfall, sky: NIGHT, bg: "#121420", hemi: ["#5a6888", "#1a1612", 1.0], exp: 1.45 },
  morning: { ...LOOK010.day, sky: MORNING, bg: "#e0d8cc", sun: ["#ffe2c0", 2.0, [160, 70, 140]] },
};

/** 通り（z に沿う）。両側に平屋（漆喰の壁、低い屋根）、ヤシ、街灯。lit で窓に灯り */
const Street: React.FC<{ lit: number; night?: boolean }> = ({ lit, night = false }) => {
  const houses = [0, 1, 2, 3, 4, 5, 6];
  return (
    <group>
      <mesh position={[0, 0.0, -60]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[400, 400]} /><meshStandardMaterial color="#6e7a4e" roughness={1} /></mesh>
      <Road010 z0={60} z1={-260} w={11} lines={false} xFn={zero} />
      {[7.4, -7.4].map((x) => (
        <mesh key={x} position={[x, 0.05, -100]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.6, 320]} /><meshStandardMaterial color="#b4b0a6" roughness={0.95} /></mesh>
      ))}
      {houses.map((i) => (
        <Ranch010 key={`e${i}`} stucco position={[17, 0, 10 - i * 22]} rotY={-Math.PI / 2} w={15} color={["#e2d8c4", "#d6c6a8", "#ece6da", "#cfc0a4", "#ddd2bc", "#e6dccb", "#d2c2a6"][i]} roof={["#8a5a44", "#5a5452", "#9a6448", "#6a625c", "#8a5a44", "#5a5452", "#9a6448"][i]} lit={lit * [1, 0, 0.8, 1.1, 0, 0.9, 1][i]} />
      ))}
      {houses.map((i) => (
        <Ranch010 key={`w${i}`} stucco position={[-17, 0, -2 - i * 22]} rotY={Math.PI / 2} w={15} color={["#ece6da", "#cfc0a4", "#e2d8c4", "#d2c2a6", "#d6c6a8", "#ddd2bc", "#e6dccb"][i]} roof={["#5a5452", "#9a6448", "#8a5a44", "#6a625c", "#5a5452", "#8a5a44", "#9a6448"][i]} lit={lit * [0, 1, 1, 0.7, 1, 0, 0.9][i]} />
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => <Palm key={`p${i}`} position={[i % 2 ? -9 : 9, 0, 4 - i * 26]} h={10 + (i % 3) * 2} seed={i} lean={(i % 2 ? -1 : 1) * 0.04} />)}
      {[-20, -70, -120].map((z) => (night ? <StreetLamp key={z} x={8.6} z={z} armDir={-1} intensity={620} cone={false} /> : <Lamp key={z} x={8.6} z={z} armDir={-1} day />))}
      {[3, -18, -40].map((z, k) => <Shrub key={z} position={[k % 2 ? -11 : 11, 0, z]} />)}
      <Sedan06 position={[-4.6, 0.02, -34]} rotationY={Math.PI / 2} color="#8a8e94" />
      <Sedan06 position={[4.6, 0.02, -62]} rotationY={-Math.PI / 2} color="#e2e2de" />
    </group>
  );
};

export const InsertCostaStreet010: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "a" || variant === "f") {
    // a：昼の歩道。塀の前にごみ箱が並び、ヤシが立つ（家は塀と植え込みで隠す）
    // f：同じ歩道の、ふたの閉じたごみ箱の前に寄って（車道の側から、塀を背に）
    const L = SOCAL.day;
    const cam: [CamKey, CamKey] =
      variant === "f"
        ? [{ pos: [-5.2, 1.35, -5.4], target: [-1.6, 0.75, -10.2], fov: 42 }, { pos: [-5.0, 1.33, -5.8], target: [-1.6, 0.75, -10.2], fov: 41.6 }]
        : [{ pos: [-2.6, 1.55, 6.5], target: [1.6, 1.0, -6], fov: 44 }, { pos: [-2.5, 1.55, 5.6], target: [1.6, 1.0, -6.4], fov: 43.6 }];
    return (
      <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
        <Cam006 from={cam[0]} to={cam[1]} near={0.1} far={1200} />
        <Sky010 stops={L.sky} />
        <directionalLight position={[-40, 60, 30]} intensity={2.4} color="#fff4e0" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-20} shadow-camera-right={20} shadow-camera-top={20} shadow-camera-bottom={-20} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#6e7a4e" roughness={1} /></mesh>
        {/* 車道（x < -1.5）、縁石、歩道（x 0〜1.8）、芝の帯、塀（x=3.6） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7, 0.03, -40]} receiveShadow><planeGeometry args={[11, 300]} /><meshStandardMaterial color="#4c4c4e" roughness={0.92} /></mesh>
        <mesh position={[-1.42, 0.07, -40]}><boxGeometry args={[0.16, 0.14, 300]} /><meshStandardMaterial color="#bdb8ae" roughness={0.95} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.6, 0.12, -40]} receiveShadow><planeGeometry args={[1.5, 300]} /><meshStandardMaterial color="#7a8450" roughness={1} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.0, 0.13, -40]} receiveShadow><planeGeometry args={[1.8, 300]} /><meshStandardMaterial color="#c0bcb2" roughness={0.95} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.8, 0.12, -40]}><planeGeometry args={[1.6, 300]} /><meshStandardMaterial color="#6e7a4e" roughness={1} /></mesh>
        <StuccoWall position={[3.7, 0.12, -40]} len={300} rotY={Math.PI / 2} />
        {/* ごみ箱（縁石の手前の車道側に、2〜3個ずつ並ぶ） */}
        {[[0, "#2a2c30"], [-0.8, "#2c4a7a"], [-1.6, "#3a5a32"], [-9, "#2a2c30"], [-9.8, "#2c4a7a"], [-18.5, "#3a5a32"], [-19.3, "#2a2c30"], [-20.1, "#2c4a7a"]].map(([z, c]) => (
          <Bin key={z as number} position={[-1.95, 0.03, z as number]} rotY={-Math.PI / 2} color={c as string} />
        ))}
        {[[-0.6, -4], [-0.6, -22], [-0.6, -40]].map(([x, z], k) => <Palm key={k} position={[x, 0.12, z]} h={11 + k} seed={k + 3} lean={0.03} />)}
        {[-6, -14, -28, -34].map((z) => <Shrub key={z} position={[4.6, 1.2, z]} s={1.2} />)}
        {/* 向かい側（遠く）も塀と木だけ */}
        <StuccoWall position={[-14, 0, -40]} len={300} rotY={Math.PI / 2} color="#e0d4bc" />
        {[-8, -30, -52].map((z, k) => <Palm key={z} position={[-12.5, 0, z]} h={10 + k} seed={k + 7} lean={-0.04} />)}
      </Stage>
    );
  }
  const L = variant === "c" ? SOCAL.night : variant === "e" ? SOCAL.dusk : SOCAL.day;
  const cams: Record<string, [CamKey, CamKey]> = {
    c: [{ pos: [-3, 2.2, 40], target: [1, 2, -80], fov: 42 }, { pos: [-3, 2.2, 37], target: [1, 2, -82], fov: 41.6 }],
    d: [{ pos: [3.5, 7, 70], target: [0, 2, -60], fov: 40 }, { pos: [3.5, 7, 66], target: [0, 2, -62], fov: 39.6 }],
    e: [{ pos: [-4, 6, 68], target: [0, 2.5, -60], fov: 40 }, { pos: [-4, 6, 64.5], target: [0, 2.5, -62], fov: 39.6 }],
  };
  const [from, to] = cams[variant] ?? cams.d;
  return (
    <Stage fog={variant === "c" ? 0.006 : L.fog} exposure={L.exp} bloom={variant === "c" ? 0.3 : 0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.3} far={1200} />
      <Sky010 stops={L.sky} />
      {variant === "c" ? null : <Lights010 look={L} />}
      <Street lit={variant === "c" ? 1.1 : variant === "e" ? 0.6 : 0} night={variant === "c"} />
    </Stage>
  );
};

/** 夜、閉じたブラインドの窓に部屋の明かりがにじむ（外から。カメラは止める） */
const CostaWindowNight: React.FC = () => {
  const n = 18;
  const cam: CamKey = { pos: [-1.2, 1.5, 4.2], target: [0, 1.5, 0], fov: 40 };
  return (
    <Stage fog={0.02} exposure={1.4} bloom={0} bg="#121420" hemi={["#5a6888", "#1a1612", 0.9]}>
      <Cam006 from={cam} to={cam} near={0.1} far={200} />
      <mesh position={[0, 1.6, -0.02]}><planeGeometry args={[12, 4.2]} /><meshStandardMaterial color="#b8ae9a" roughness={1} /></mesh>
      {/* 窓：内側の光る板と、閉じた羽根（光が羽根の間からにじむ） */}
      <mesh position={[0, 1.5, -0.06]}><planeGeometry args={[1.5, 1.3]} /><meshStandardMaterial color="#000" emissive="#ffcf92" emissiveIntensity={1.0} /></mesh>
      {Array.from({ length: n }, (_, k) => (
        <mesh key={k} position={[0, 0.88 + k * 0.072, -0.035]} rotation={[0.6, 0, 0]}><planeGeometry args={[1.46, 0.066]} /><meshStandardMaterial color="#b8a88e" emissive="#c89c6a" emissiveIntensity={0.22} side={THREE.DoubleSide} /></mesh>
      ))}
      {/* 窓枠（白、太め） */}
      {[[0, 2.19, 1.68, 0.08], [0, 0.81, 1.68, 0.08], [-0.8, 1.5, 0.08, 1.46], [0.8, 1.5, 0.08, 1.46]].map(([x, y, w, h], k) => (
        <mesh key={k} position={[x, y, 0.0]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#d8d4ca" roughness={0.7} /></mesh>
      ))}
      <pointLight position={[0, 1.5, 0.8]} intensity={1.6} distance={4} color="#ffcf92" />
      {/* 窓の下の植え込みと、地面 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}><planeGeometry args={[12, 6]} /><meshStandardMaterial color="#2e3424" roughness={1} /></mesh>
      <Shrub position={[-0.9, 0, 0.6]} s={0.7} />
      <Shrub position={[1.0, 0, 0.55]} s={0.6} />
    </Stage>
  );
};

export const InsertCostaWindow010: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") return <CostaWindowNight />;
  return <InsertCostaWindow010Inside variant={variant === "c" ? "c" : "a"} />;
};

/* ---------- rental_car：駐車場の車 ---------- */

const ParkingLot: React.FC<{ look: Look; car: "coupe" | "suv" }> = ({ look, car }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]} receiveShadow><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#6e7a4e" roughness={1} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6]} receiveShadow><planeGeometry args={[60, 34]} /><meshStandardMaterial color="#4e4e50" roughness={0.92} /></mesh>
    {Array.from({ length: 12 }, (_, k) => (
      <mesh key={k} position={[-22 + k * 3.2, 0.02, -2]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.15, 5.2]} /><meshStandardMaterial color="#d8d6ce" roughness={0.8} /></mesh>
    ))}
    {/* 奥の低い建物（漆喰。看板・文字なし） */}
    <mesh position={[0, 3, -30]} castShadow receiveShadow><boxGeometry args={[60, 6, 10]} /><meshStandardMaterial color="#e0d6c2" roughness={1} /></mesh>
    {[-20, -8, 4, 16].map((x) => <mesh key={x} position={[x, 1.6, -24.97]}><planeGeometry args={[6, 2.2]} /><meshStandardMaterial color="#2e3640" roughness={0.2} metalness={0.4} /></mesh>)}
    {[-26, -12, 6, 22].map((x, k) => <Palm key={x} position={[x, 0, -21]} h={10 + (k % 2) * 2} seed={k + 11} />)}
    {[-20, 6].map((x) => <Lamp key={x} x={x} z={-15} armDir={1} day />)}
    {/* 主役の車は真ん中の区画（x=-5.6）。両隣は空けて、その先に止めた車 */}
    <Car10 position={[-5.6, 0.02, -2]} rotationY={-Math.PI / 2 + 0.03} color={car === "coupe" ? "#b8bcc0" : "#ecece8"} kind={car} />
    <Sedan06 position={[-15.2, 0.02, -2]} rotationY={-Math.PI / 2} color="#3a3e46" />
    <Sedan06 position={[4.0, 0.02, -2]} rotationY={-Math.PI / 2} color="#8a2e2a" />
    <Lights010 look={look} />
  </group>
);

export const InsertRentalCar010: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "c") return <HillsRoadCar />;
  const L = variant === "b" ? SOCAL.morning : SOCAL.dusk;
  const cam: [CamKey, CamKey] = [{ pos: [3.5, 1.7, 11], target: [-5.6, 0.8, -2], fov: 40 }, { pos: [3.2, 1.7, 10.2], target: [-5.6, 0.8, -2], fov: 39.6 }];
  return (
    <Stage fog={L.fog} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.1} far={1200} />
      <Sky010 stops={L.sky} />
      <ParkingLot look={L} car={variant === "b" ? "suv" : "coupe"} />
    </Stage>
  );
};
