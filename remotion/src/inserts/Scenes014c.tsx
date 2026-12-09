/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（3）：パーティーの家と、貸しトラックの置き場。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   party_house_97（ロングビーチの住宅地の平屋の漆喰の家。実在の家に似せない。表札・番地・文字なし）
 *     a 夜の外観を通りの向かいから（窓の明かり、窓の中の人のシルエット、前に止めた車、芝生とヤシ）
 *     b 居間を窓越しに（90年代の普段着の男女の遠いシルエット、テーブルの紙コップ、ブラウン管のテレビ。暖色の明かり）
 *     c 家の裏の暗い車寄せ（止めた車へ向かう黒い服の男たちの遠い影。家の窓の明かりが背に。銃・覆面は描かない）
 *     d 夜明け前、通りの別の角度から（濃い色のスーツの男たちの遠い姿が、玄関の明かりの方へ歩いて戻る。走らせない）
 *   truck_lot_97（貸しトラックの置き場。看板・ロゴ・文字なし）
 *     a 夜明けに同じ形の無地の白い箱型トラックが何台も並ぶ（どれか分からないことを絵で。人なし）
 *     b 昼、トラックの後ろの角の割れていないテールランプに寄る（光らせない。ゆっくり寄る）
 *     c 夕方の置き場を引いて、1台だけ列から離れて止まる（人なし）
 *
 * チラつき対策：カメラは止める（truck_lot b だけゆっくり寄る、約0.5m）。トラックの並びの前でカメラを横へ流さない。
 * 歩く人物は rate 0.85 で、カメラから約10m 以上離す（F-074）。街灯の真下に人や小物を置かない。窓の明かりの面は壁から 3cm 前（F-001）。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { BLACK_97, GUESTS_97, PACE_SUIT, SUITS_97 } from "./People014";
import { ChainFence, Pickup97 } from "./Scenes013a";
import { BoxTruck014, LOOK014, Look014, Palm014, SODIUM014, UtilityPole014, Wires014, YardLamp014, asphalt014 } from "./Scenes014a";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Sky010 } from "./Scenes010b";
import { Sedan90 } from "../lib/props/Sedan90";

type V3 = [number, number, number];
const WARM = "#ffcf95";

/* ---------- 質感 ---------- */

/** 漆喰の壁（細かいざらつきだけ） */
const stuccoTex = (key: string, tone: string) =>
  canvasTex(`stucco014${key}`, 128, 128, (c) => {
    c.fillStyle = tone; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) { c.fillStyle = random(`st${key}${i}`) < 0.5 ? "rgba(60,50,40,0.06)" : "rgba(255,250,240,0.06)"; c.fillRect(random(`stx${key}${i}`) * 128, random(`sty${key}${i}`) * 128, 2, 2); }
  });

const stuccoMat = (key: string, tone: string, rep: number) => {
  const t = stuccoTex(key, tone).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
};

/* ---------- 家 ---------- */

/** 窓の明かり（閉じたカーテンが内から照らされた面。壁から 3cm 前）。lit は 0〜1 */
const LitPane014: React.FC<{ position: V3; w: number; h: number; lit: number; rotY?: number }> = ({ position, w, h, lit, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0, 0.03]}><planeGeometry args={[w, h]} /><meshStandardMaterial color="#2a2622" emissive={WARM} emissiveIntensity={0.9 * lit} roughness={0.6} /></mesh>
    {/* 枠（白っぽい木。太め） */}
    {[-1, 1].map((s) => <mesh key={`v${s}`} position={[s * (w / 2 + 0.03), 0, 0.05]}><boxGeometry args={[0.07, h + 0.12, 0.05]} /><meshStandardMaterial color="#d8d2c4" roughness={0.7} /></mesh>)}
    {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * (h / 2 + 0.03), 0.05]}><boxGeometry args={[w + 0.12, 0.07, 0.05]} /><meshStandardMaterial color="#d8d2c4" roughness={0.7} /></mesh>)}
  </group>
);

/**
 * 平屋の漆喰の家（正面は +z。x -7〜7、z -9〜0、壁の高さ 3.0m、寄棟の屋根）。
 * interior：正面の大きな窓（x 1.0〜4.6、y 0.85〜2.3）を本当の穴にして、奥に居間（x 0.4〜6.8、z -5.5〜0）を作る。ほかの窓は明かりの面だけ
 */
export const House014: React.FC<{ position: V3; rotY?: number; tone: string; roof: string; lit: number; interior?: boolean; seed: string; back?: boolean }> = ({
  position, rotY = 0, tone, roof, lit, interior = false, seed, back = false,
}) => {
  const wall = useMemo(() => stuccoMat(seed, tone, 0.5), [seed, tone]);
  const front = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-7, 0); sh.lineTo(7, 0); sh.lineTo(7, 3); sh.lineTo(-7, 3); sh.closePath();
    if (interior) {
      const hole = new THREE.Path();
      hole.moveTo(1.0, 0.85); hole.lineTo(4.6, 0.85); hole.lineTo(4.6, 2.3); hole.lineTo(1.0, 2.3); hole.closePath();
      sh.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: false });
  }, [interior]);
  const roofMat = useMemo(() => new THREE.MeshStandardMaterial({ color: roof, roughness: 0.95 }), [roof]);
  const trim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8d2c4", roughness: 0.7 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 正面（穴あき）・横・後ろの壁 */}
      <mesh geometry={front} material={wall} position={[0, 0, -0.18]} castShadow receiveShadow />
      {[-1, 1].map((s) => <mesh key={s} position={[s * 6.91, 1.5, -4.5]} material={wall} castShadow receiveShadow><boxGeometry args={[0.18, 3.0, 9.0]} /></mesh>)}
      <mesh position={[0, 1.5, -8.91]} material={wall} castShadow receiveShadow><boxGeometry args={[14, 3.0, 0.18]} /></mesh>
      {/* 中の床と天井（外から見えない所も閉じる） */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.95, -4.5]}><planeGeometry args={[13.6, 8.8]} /><meshStandardMaterial color="#cfc6b4" roughness={0.95} /></mesh>
      {/* 寄棟の屋根（4つの面の円すいを縦横に伸ばす。軒の出 1m） */}
      <group position={[0, 3.0 + 0.7, -4.5]} scale={[8, 1, 5.5]}>
        <mesh rotation={[0, Math.PI / 4, 0]} material={roofMat} castShadow receiveShadow><coneGeometry args={[Math.SQRT2, 1.4, 4]} /></mesh>
      </group>
      {/* 玄関の扉（壁から 3cm 前）と、小さなひさし */}
      <mesh position={[-1.7, 1.05, 0.03]}><boxGeometry args={[0.95, 2.1, 0.05]} /><meshStandardMaterial color="#5a4030" roughness={0.6} /></mesh>
      <mesh position={[-1.7, 2.3, 0.35]}><boxGeometry args={[1.6, 0.08, 0.7]} /><meshStandardMaterial color="#cfc8b8" roughness={0.8} /></mesh>
      {/* 玄関の灯り（小さな箱。光は場面で足す） */}
      <mesh position={[-2.45, 1.95, 0.08]}><boxGeometry args={[0.14, 0.22, 0.1]} /><meshStandardMaterial color="#3a3026" emissive={WARM} emissiveIntensity={1.4 * lit} /></mesh>
      {/* ほかの窓（寝室。明かりの面） */}
      <LitPane014 position={[-5.0, 1.6, 0]} w={1.6} h={1.2} lit={lit * 0.7} />
      {/* 大きな窓の枠と縦の桟（interior のときは穴のまわり。そうでなければ明かりの面） */}
      {interior ? (
        <group>
          {[[2.8, 0.82, 3.72, 0.07], [2.8, 2.33, 3.72, 0.07]].map(([x, y, w, h], k) => <mesh key={k} position={[x, y, 0.03]} material={trim}><boxGeometry args={[w, h, 0.06]} /></mesh>)}
          {[0.97, 4.63, 1.9, 3.7].map((x) => <mesh key={x} position={[x, 1.575, 0.02]} material={trim}><boxGeometry args={[0.06, 1.45, 0.06]} /></mesh>)}
        </group>
      ) : (
        <LitPane014 position={[2.8, 1.575, 0]} w={3.6} h={1.45} lit={lit} />
      )}
      {/* 正面の低い生け垣（四角く刈った形） */}
      <mesh position={[-4.6, 0.35, 0.65]} castShadow receiveShadow><boxGeometry args={[4.4, 0.7, 0.7]} /><meshStandardMaterial color="#34402a" roughness={1} /></mesh>
      {/* 裏の窓の明かり（台所の窓と、裏口の扉） */}
      {back ? (
        <group>
          <LitPane014 position={[-2.2, 1.6, -9.0]} w={1.5} h={1.0} lit={lit} rotY={Math.PI} />
          <LitPane014 position={[3.6, 1.7, -9.0]} w={1.2} h={1.0} lit={lit * 0.6} rotY={Math.PI} />
          <mesh position={[0.6, 1.05, -9.03]}><boxGeometry args={[0.9, 2.1, 0.05]} /><meshStandardMaterial color="#4c3a2c" roughness={0.6} /></mesh>
          <mesh position={[1.25, 1.95, -9.08]}><boxGeometry args={[0.14, 0.22, 0.1]} /><meshStandardMaterial color="#3a3026" emissive={WARM} emissiveIntensity={1.2 * lit} /></mesh>
          <pointLight position={[1.25, 2.0, -9.7]} intensity={4 * lit} distance={7} decay={1.6} color={WARM} />
        </group>
      ) : null}
      {/* 居間（大きな窓の奥） */}
      {interior ? <LivingRoom014 lit={lit} /> : null}
    </group>
  );
};

/** 居間（家の中。x 0.4〜6.8、z -5.5〜-0.2）。ソファ、紙コップののったテーブル、ブラウン管のテレビ、客4人（顔なし） */
const LivingRoom014: React.FC<{ lit: number }> = ({ lit }) => {
  const paper = useMemo(() => new THREE.MeshStandardMaterial({ color: "#ece8de", roughness: 0.7 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.6 }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.6, 0.01, -2.85]} receiveShadow><planeGeometry args={[6.4, 5.3]} /><meshStandardMaterial color="#7a6a54" roughness={1} /></mesh>
      <mesh position={[3.6, 1.45, -5.5]} receiveShadow><planeGeometry args={[6.4, 2.9]} /><meshStandardMaterial color="#cdb896" roughness={0.9} /></mesh>
      <mesh position={[0.4, 1.45, -2.85]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[5.3, 2.9]} /><meshStandardMaterial color="#c9b392" roughness={0.9} /></mesh>
      <mesh position={[6.8, 1.45, -2.85]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[5.3, 2.9]} /><meshStandardMaterial color="#c9b392" roughness={0.9} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[3.6, 2.9, -2.85]}><planeGeometry args={[6.4, 5.3]} /><meshStandardMaterial color="#e2d8c4" roughness={0.95} /></mesh>
      {/* 奥の壁の額（中は無地の色だけ） */}
      <mesh position={[4.6, 1.75, -5.48]}><boxGeometry args={[0.9, 0.65, 0.03]} /><meshStandardMaterial color="#4a3a2c" roughness={0.6} /></mesh>
      <mesh position={[4.6, 1.75, -5.46]}><planeGeometry args={[0.76, 0.51]} /><meshStandardMaterial color="#8a9a8c" roughness={0.8} /></mesh>
      {/* ソファ（奥の壁ぎわ） */}
      <mesh position={[2.6, 0.24, -5.0]} castShadow receiveShadow><boxGeometry args={[2.3, 0.48, 0.9]} /><meshStandardMaterial color="#6c5444" roughness={0.95} /></mesh>
      <mesh position={[2.6, 0.66, -5.35]} castShadow><boxGeometry args={[2.3, 0.5, 0.22]} /><meshStandardMaterial color="#6c5444" roughness={0.95} /></mesh>
      {/* 低いテーブルと紙コップ・皿 */}
      <mesh position={[2.6, 0.42, -3.9]} material={wood} castShadow receiveShadow><boxGeometry args={[1.3, 0.05, 0.65]} /></mesh>
      {[[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].map(([x, z], k) => <mesh key={k} position={[2.6 + x, 0.2, -3.9 + z]} material={wood}><boxGeometry args={[0.05, 0.4, 0.05]} /></mesh>)}
      {[[-0.4, -0.12], [-0.22, 0.14], [0.05, -0.05], [0.3, 0.16], [0.42, -0.18], [-0.05, 0.2]].map(([x, z], k) => (
        <mesh key={k} position={[2.6 + x, 0.5, -3.9 + z]} material={paper} castShadow><cylinderGeometry args={[0.042, 0.032, 0.11, 12]} /></mesh>
      ))}
      <mesh position={[2.75, 0.455, -3.85]} material={paper}><cylinderGeometry args={[0.16, 0.12, 0.02, 16]} /></mesh>
      {/* ブラウン管のテレビ（右の壁ぎわの台の上。画面は消えた暗い灰色、映像は描かない） */}
      <mesh position={[5.75, 0.3, -5.1]} material={wood} castShadow><boxGeometry args={[1.1, 0.6, 0.6]} /></mesh>
      <mesh position={[5.75, 0.88, -5.12]} castShadow><boxGeometry args={[0.68, 0.56, 0.55]} /><meshStandardMaterial color="#2a2a2c" roughness={0.6} /></mesh>
      <mesh position={[5.75, 0.9, -4.84]}><planeGeometry args={[0.52, 0.4]} /><meshStandardMaterial color="#1c2226" roughness={0.15} metalness={0.3} /></mesh>
      {/* 立って話す客4人（90年代の普段着。顔なし） */}
      <Figure clip="Idle_Talking_Loop" position={[1.5, 0, -2.6]} rotationY={1.2} build={GUESTS_97[0]} glasses={false} />
      <Figure clip="Idle_Loop" position={[2.55, 0, -2.25]} rotationY={-2.2} build={GUESTS_97[1]} glasses={false} timeOffset={0.6} />
      <Figure clip="Idle_Talking_Loop" position={[4.3, 0, -2.9]} rotationY={-1.3} build={GUESTS_97[2]} glasses={false} timeOffset={1.3} />
      <Figure clip="Idle_Loop" position={[5.0, 0, -3.9]} rotationY={-2.4} build={GUESTS_97[3]} glasses={false} timeOffset={0.3} />
      {/* 暖色の明かり（天井の灯りと、すみの電気スタンド） */}
      <pointLight position={[3.4, 2.5, -2.6]} intensity={10 * lit} distance={9} decay={1.5} color={WARM} />
      <mesh position={[0.9, 1.25, -5.0]}><cylinderGeometry args={[0.16, 0.22, 0.28, 16, 1, true]} /><meshStandardMaterial color="#e8d8b8" emissive={WARM} emissiveIntensity={0.8 * lit} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.9, 0.55, -5.0]}><cylinderGeometry args={[0.02, 0.02, 1.1, 8]} /><meshStandardMaterial color="#5a4a3a" /></mesh>
      <pointLight position={[0.9, 1.3, -4.7]} intensity={2.5 * lit} distance={4} decay={1.6} color={WARM} />
    </group>
  );
};

/** 住宅地の一式：通りは x の向き（z 10〜18）。北（-z）にパーティーの家（x=0）と両どなりの家。南の歩道に木の電柱と街灯 */
const Street014: React.FC<{ look: Look014; lit: number; back?: boolean }> = ({ look, lit, back = false }) => {
  const road = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 2); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: "#5e5e62", roughness: 0.9 });
  }, []);
  const walk = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a29e96", roughness: 0.92 }), []);
  const lawn = useMemo(() => new THREE.MeshStandardMaterial({ color: look.lamp > 0.5 ? "#36402c" : "#56643e", roughness: 1 }), [look.lamp]);
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a39f96", roughness: 0.9 }), []);
  const poles = [-46, -8, 30, 68];
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={lawn}><planeGeometry args={[1200, 1200]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 14]} receiveShadow material={road}><planeGeometry args={[600, 8]} /></mesh>
      <mesh position={[0, 0.06, 9.25]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      <mesh position={[0, 0.06, 18.75]} receiveShadow material={walk}><boxGeometry args={[600, 0.12, 1.5]} /></mesh>
      {/* 3軒の家（真ん中がパーティーの家）。車寄せと玄関への小道 */}
      {[-17, 0, 17].map((x) => (
        <group key={x}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 5.2, 0.02, 4.3]} receiveShadow material={concrete}><planeGeometry args={[3.2, 8.6]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[x - 1.7, 0.021, 4.4]} receiveShadow material={concrete}><planeGeometry args={[0.9, 8.4]} /></mesh>
        </group>
      ))}
      <House014 position={[0, 0, 0]} tone="#d8cab0" roof="#5b544c" lit={lit} interior seed="p" back={back} />
      <House014 position={[-17, 0, 0]} tone="#c8c2b2" roof="#5a5048" lit={lit * 0.35} seed="w" />
      <House014 position={[17, 0, 0]} tone="#d2c0a4" roof="#4e4a46" lit={lit * 0.5} seed="e" />
      {/* 裏の車寄せ（路地）と、木の塀 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -15]} receiveShadow material={concrete}><planeGeometry args={[60, 9]} /></mesh>
      {[-30, 30].map((x) => <mesh key={x} position={[x / 2 + (x > 0 ? 6 : -6), 0.9, -19.6]} castShadow><boxGeometry args={[18, 1.8, 0.1]} /><meshStandardMaterial color="#6a5440" roughness={1} /></mesh>)}
      {/* ヤシと庭の木 */}
      {[[-9.5, 0, 9.2, 13], [21, 0, 9.3, 15], [27, 0, 9.3, 14], [-26, 0, 9.1, 12], [-11, 0, -20.5, 16], [14, 0, -21, 17]].map(([x, y, z, h], i) => (
        <Palm014 key={i} position={[x, y, z]} h={h} seed={40 + i} color={look.lamp > 0.5 ? "#1a2016" : "#3a4a30"} />
      ))}
      {/* 南の歩道の電柱と街灯、電線 */}
      {poles.map((x) => <UtilityPole014 key={x} x={x} z={19.4} on={look.lamp} armDir={-1} light={x === -8 || x === 30} />)}
      <Wires014 xs={poles} z={19.4} />
      {/* 玄関の灯りの光 */}
      {lit > 0.02 ? <pointLight position={[-2.2, 2.2, 1.0]} intensity={5 * lit} distance={6} decay={1.6} color={WARM} /> : null}
      {/* 止めた車（車名・ナンバーなし） */}
      <Sedan90 position={[3.6, 0, 11.2]} rotationY={Math.PI / 2} color="#6a5a4a" />
      <Pickup97 position={[-12, 0, 11.2]} rotationY={0} color="#4d5a4c" />
      <Sedan90 position={[15.5, 0, 11.2]} rotationY={Math.PI / 2} color="#3a4458" />
      <Sedan90 position={[-24, 0, 11.2]} rotationY={-Math.PI / 2} color="#7a7468" />
    </group>
  );
};

export const InsertPartyHouse014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夜の外観を通りの向かいの歩道から（窓の中の人影、前の車、ヤシ）
    a: [{ pos: [-3.5, 1.6, 20.5], target: [1.2, 1.7, -1.5], fov: 40 }, { pos: [-3.5, 1.6, 20.5], target: [1.2, 1.7, -1.5], fov: 40 }],
    // 居間を窓越しに（芝生の上から。窓の枠が画面のまわりに入る）
    b: [{ pos: [2.7, 1.5, 6.8], target: [3.1, 1.35, -3.0], fov: 38 }, { pos: [2.7, 1.5, 6.8], target: [3.1, 1.35, -3.0], fov: 38 }],
    // 家の裏の車寄せ（路地の奥から家の方を見る。窓の明かりが男たちの背に）
    c: [{ pos: [8.5, 1.7, -23.5], target: [-0.5, 1.2, -11.5], fov: 40 }, { pos: [8.5, 1.7, -23.5], target: [-0.5, 1.2, -11.5], fov: 40 }],
    // 夜明け前、通りの東の歩道寄りから（スーツの男たちが玄関へ戻る）
    d: [{ pos: [15.5, 1.65, 15.5], target: [-1.2, 1.3, 2.5], fov: 40 }, { pos: [15.5, 1.65, 15.5], target: [-1.2, 1.3, 2.5], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = variant === "d" ? LOOK014.predawn : LOOK014.night;
  // c：家の裏口の右（1.2, -10.1）から、路地の奥に止めた車（-5.2, -18.4）の方へ。毎秒0.98m（rate 0.85）。カットの半ばで台所の窓の明かりの前を通る（背に窓の明かり）
  const toCar = (dx: number, dz: number, off: number) => (s: number): V3 => {
    const d = Math.min(7.5, Math.max(0, s - off) * 0.98);
    return [1.2 + dx - 0.6 * d, 0, -10.1 + dz - 0.8 * d];
  };
  // d：通りの歩道（1.2, 9.6）から玄関（-1.7, 0.8）へ。毎秒0.98m
  const toDoor = (dx: number, dz: number, off: number) => (s: number): V3 => {
    const d = Math.min(8.6, Math.max(0, s - off) * 0.98);
    return [1.2 + dx - 0.33 * d, 0, 9.6 + dz - 0.94 * d];
  };
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={0.4}>
      <Cam006 from={from} to={to} near={0.1} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} />
      <Street014 look={look} lit={1} back={variant === "c"} />
      {/* c：路地の奥に止めた車と、そこへ向かう黒い服の男たち3人（遠い影。手に物を持たない） */}
      {variant === "c" ? (
        <>
          <Sedan90 position={[-5.2, 0, -18.4]} rotationY={0.2} color="#2e3036" />
          <Figure clip="Walk_Loop" rate={0.85} path={toCar(0, 0, 0)} rotationY={Math.atan2(-0.6, -0.8)} build={BLACK_97[0]} glasses={false} />
          <Figure clip="Walk_Loop" rate={0.85} path={toCar(0.9, 0.5, 0)} rotationY={Math.atan2(-0.6, -0.8)} build={BLACK_97[1]} glasses={false} timeOffset={0.35} />
          <Figure clip="Walk_Loop" rate={0.85} path={toCar(-0.5, 1.3, 0)} rotationY={Math.atan2(-0.6, -0.8)} build={BLACK_97[2]} glasses={false} timeOffset={0.7} />
        </>
      ) : null}
      {/* d：正装に着替えて戻る男たち（濃い色のスーツ。歩くだけ） */}
      {variant === "d" ? (
        <>
          <Figure clip="Walk_Loop" rate={0.85} path={toDoor(0, 0, 0)} rotationY={Math.atan2(-0.33, -0.94)} build={PACE_SUIT} glasses={false} />
          <Figure clip="Walk_Loop" rate={0.85} path={toDoor(0.8, 1.1, 0)} rotationY={Math.atan2(-0.33, -0.94)} build={SUITS_97[0]} glasses={false} timeOffset={0.4} />
          <Figure clip="Walk_Loop" rate={0.85} path={toDoor(-0.4, 2.2, 0)} rotationY={Math.atan2(-0.33, -0.94)} build={SUITS_97[1]} glasses={false} timeOffset={0.8} />
        </>
      ) : null}
    </Stage>
  );
};

/* ---------- 貸しトラックの置き場 ---------- */

/** 置き場：x -16〜24、z -14〜14。トラックの列（後ろを -z に向けて、間隔 3.4m）。金網、小さな事務所（看板なし）、外の通り（z 18〜26） */
const TruckLot014: React.FC<{ look: Look014; apart: boolean; detail?: boolean }> = ({ look, apart, detail = false }) => {
  const ground = useMemo(() => {
    const t = asphalt014().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, color: look.ground, roughness: 0.92 });
  }, [look.ground]);
  const line = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c8c4b6", roughness: 0.9 }), []);
  const office = useMemo(() => stuccoMat("office", "#b8b0a0", 0.5), []);
  const xs = [-12, -8.6, -5.2, -1.8, 1.6, 5.0, 8.4, 11.8];
  const poles = [-40, -10, 20, 50];
  return (
    <group>
      <Sky010 stops={look.sky} r={900} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow material={ground}><planeGeometry args={[1200, 1200]} /></mesh>
      {/* 白い区画線 */}
      {xs.map((x) => <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x - 1.7, 0.012, 2.6]} material={line}><planeGeometry args={[0.12, 7.2]} /></mesh>)}
      {/* トラックの列（同じ形。apart のときは 1台を列から離す） */}
      {xs.map((x, k) => (apart && k === 6 ? null : <BoxTruck014 key={x} position={[x, 0, -1]} tailDetail={detail && Math.abs(x - 1.6) < 0.1} />))}
      {apart ? <BoxTruck014 position={[19.5, 0, 4.5]} rotationY={-0.55} /> : null}
      {/* 奥のもう1列（遠く） */}
      {[-10, -6.6, -3.2, 0.2, 3.6].map((x) => <BoxTruck014 key={`b${x}`} position={[x, 0, -13]} rotationY={Math.PI} />)}
      {/* 金網（奥と左右）と、事務所（看板・文字なし） */}
      <ChainFence x0={-18} x1={26} z={-16} />
      <group rotation={[0, Math.PI / 2, 0]}><ChainFence x0={-14} x1={16} z={-18} /></group>
      <mesh position={[-22, 2.0, 10]} material={office} castShadow receiveShadow><boxGeometry args={[7, 4, 6]} /></mesh>
      <mesh position={[-22, 4.1, 10]}><boxGeometry args={[7.4, 0.25, 6.4]} /><meshStandardMaterial color="#8a8478" roughness={0.9} /></mesh>
      <mesh position={[-18.47, 1.5, 9.0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[2.4, 1.2]} /><meshStandardMaterial color="#20262c" roughness={0.2} metalness={0.4} emissive={WARM} emissiveIntensity={0.25 * look.lamp} /></mesh>
      <mesh position={[-18.47, 1.05, 11.6]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[0.95, 2.1]} /><meshStandardMaterial color="#3c3a36" roughness={0.6} /></mesh>
      {/* 置き場の灯り（柱の上のナトリウム灯） */}
      <YardLamp014 x={-14} z={6} on={look.lamp} armDir={1} h={8} />
      <YardLamp014 x={22} z={-8} on={look.lamp} armDir={-1} h={8} />
      {/* 外の通り（手前、z 18〜26）と電柱 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 22]} receiveShadow><planeGeometry args={[600, 8]} /><meshStandardMaterial color="#5a5a5e" roughness={0.9} /></mesh>
      {poles.map((x) => <UtilityPole014 key={x} x={x} z={17} on={look.lamp} armDir={1} light={false} />)}
      <Wires014 xs={poles} z={17} />
      {/* 遠くの倉庫とヤシ */}
      {[[-60, -50, 40, 8], [10, -60, 50, 10], [70, -48, 36, 7], [-90, 20, 30, 7], [90, 30, 40, 9]].map(([x, z, w, h], k) => (
        <mesh key={k} position={[x, h / 2, z]} castShadow receiveShadow><boxGeometry args={[w, h, 22]} /><meshStandardMaterial color={["#a39c90", "#b0a898", "#958e82", "#aaa395", "#a8a092"][k]} roughness={0.92} /></mesh>
      ))}
      {[[-30, 0, -30, 18], [34, 0, -26, 16], [44, 0, 14, 19], [-44, 0, 26, 17], [6, 0, -40, 20]].map(([x, y, z, h], i) => (
        <Palm014 key={i} position={[x, y, z]} h={h} seed={60 + i} color={look.lamp > 0.5 ? "#1a2016" : "#3a4a30"} />
      ))}
      {look.lamp > 0.02 ? <pointLight position={[-18.0, 2.6, 9.0]} intensity={4 * look.lamp} distance={6} decay={1.6} color={SODIUM014} /> : null}
    </group>
  );
};

const LOT_SHADOW = { "shadow-mapSize": [2048, 2048], "shadow-camera-left": -45, "shadow-camera-right": 45, "shadow-camera-top": 45, "shadow-camera-bottom": -45, "shadow-camera-far": 600 } as const;

export const InsertTruckLot014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夜明けの列を、後ろの斜めから（同じ形の白い箱が並ぶ。止める）
    a: [{ pos: [-15.5, 2.3, -9.0], target: [3.0, 1.6, -0.5], fov: 44 }, { pos: [-15.5, 2.3, -9.0], target: [3.0, 1.6, -0.5], fov: 44 }],
    // 昼、真ん中のトラック（x 1.6）の右の後ろの角のテールランプに、ゆっくり寄る（約0.5m）
    b: [{ pos: [3.4, 1.42, -2.75], target: [2.6, 1.34, -1.0], fov: 38 }, { pos: [3.05, 1.4, -2.3], target: [2.6, 1.34, -1.0], fov: 38 }],
    // 夕方の置き場を引いて（右に1台だけ列から離れたトラック）
    c: [{ pos: [30, 3.2, 20], target: [6, 1.2, 0], fov: 44 }, { pos: [30, 3.2, 20], target: [6, 1.2, 0], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = { a: LOOK014.dawn, b: LOOK014.day, c: LOOK014.dusk }[variant] ?? LOOK014.dawn;
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={look.lamp > 0 ? 0.35 : 0}>
      <Cam006 from={from} to={to} near={variant === "b" ? 0.03 : 0.2} far={1800} />
      <directionalLight position={look.sun[2]} intensity={look.sun[1]} color={look.sun[0]} castShadow {...LOT_SHADOW} />
      <TruckLot014 look={look} apart={variant === "c"} detail={variant === "b"} />
    </Stage>
  );
};
