/**
 * 009 ガードナー美術館の盗難（1990年3月、ボストン）のイメージ映像：人物と、外の場面。一覧と角度は episodes/009-gardner/plan.md の「新しく作るイメージ映像」。
 *   museum_side：a 夜の通用口を斜めから（人物なし）
 *                b 通りの向こうから、扉の前に立つ警官の服装の2人の後ろ姿（遠目）
 *                c 扉の前の2人を斜め後ろから。1人が扉の横の呼び鈴に手を伸ばす
 *                d 夜明け前の通用口。閉じた扉（人物なし、車なし）
 *   fenway_night：a 1990年3月の夜の通り（れんが、ナトリウム灯、止めた車、公衆電話。人物なし）
 *                 b 夜明け前の同じ通り
 *                 c 緑地沿いの道。冬枯れの木と街灯
 *                 d 夜明けの水辺と、遠くの館の屋根
 * 館の外壁は議会図書館の記録写真（HABS、2008年。西の立面）を手本にした、れんがの壁・アーチの窓・深い軒・小さなアーチの通用口。
 * 実在の店名・車名・ロゴ・警察のしるしは入れない。赤い光を地面に落とさない。人物は街灯の真下に置かない（片脚に光が当たってチラつく）。
 *
 * 人物（顔のないシルエット。記章・文字・実在の警察のしるしは付けない）
 *   FAKE_OFFICER_A・B：警官の服装の2人（1990年の濃紺の制服と制帽の形。OFFICER_90S を土台に、別の人物として少し体つきを変える）
 *   GUARD_90：美術館の夜の警備員（20代の男性）。守衛室の机に座る・モニターを見る。地下で両手を後ろに回して横たわる姿（2026-11-30 ユーザーが指定：F-098。場面は Scenes009b.tsx の basement_hall b）
 *   ガードナー本人は人物にしない（1904年の写真と記録で見せる）
 * 2026-11-29 の figures_009 でユーザーの OK（警備員は2案から選んだ：F-078）。
 */
import React, { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Build, Figure, OFFICER_90S } from "../lib/Figure";
import { Car80s, NewsBox, Payphone } from "./Era80s";
import { BrickMaterial, Building, CamKey, Ground, SceneProps, Stage, StreetLamp } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { FigureCheck006 } from "./Scenes006c";

type V3 = [number, number, number];

/** 警官の服装の2人。A は肩幅が広くがっしり、B は少し細い（並んだとき見分けられるように） */
export const FAKE_OFFICER_A: Build = { ...OFFICER_90S, shoulder: 0.97, width: 1.12, jacket: "#1e2536", trousers: "#1b202c" };
export const FAKE_OFFICER_B: Build = { ...OFFICER_90S, shoulder: 0.9, width: 1.0, jacket: "#222a3b", trousers: "#1d2230" };
/**
 * 美術館の夜の警備員（1990年）。帽子なし、茶色の短い髪。警官の服装の2人（濃紺の制服と制帽）と見分けがつくように
 *   GUARD_90：濃い灰色のブレザーに白いシャツとネクタイ（2026-11-29 ユーザーが選んだ案1）
 *   GUARD_90B：水色の制服のシャツ（案2。使わない。確認の画のために残す）
 * 最初の灰青の上着は、確認の照明で白っぽく見え、ユーザーに「警備員らしく見えない」と言われた（F-078）
 */
export const GUARD_90: Build = { shoulder: 0.86, width: 0.98, jacket: "#3a3b40", trousers: "#2a2b30", shoes: "#151515", skin: "#16110e", hair: "#4a3626", suit: { shirt: "#d9d6cf", tie: "#5a2a2a" } };
export const GUARD_90B: Build = { shoulder: 0.86, width: 0.98, jacket: "#8fa3b8", trousers: "#1f2533", shoes: "#151515", skin: "#16110e", hair: "#4a3626", suit: { shirt: "#8fa3b8", tie: "#1f2533" } };

/** 呼び鈴に手を伸ばす右腕（後ろ姿で、肘が少し上がって見える） */
const BELL_ARM: Record<string, V3> = {
  "DEF-upper_armR": [0.95, 0, 0.35],
  "DEF-forearmR": [0.55, 0, 0],
};

/** 確認用：灰色の背景で前後左右から（本編には使わない） */
export const InsertFigures009: React.FC<SceneProps> = ({ variant = "officer_a" }) => {
  const map: Record<string, [Build, string]> = {
    officer_a: [FAKE_OFFICER_A, FAKE_OFFICER_A.jacket],
    officer_b: [FAKE_OFFICER_B, FAKE_OFFICER_B.jacket],
    guard: [GUARD_90, ""],
    guard_b: [GUARD_90B, ""],
  };
  return <FigureCheck006 builds={[map[variant] ?? map.officer_a]} />;
};

/* ---------- 共通の部品 ---------- */

const texCache: Record<string, THREE.CanvasTexture> = {};
/** canvas に描いた模様（文字は描かない）。同じ key は1回だけ作る */
export const canvasTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
  if (texCache[key]) return texCache[key];
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache[key] = t;
  return t;
};

/** 上が半円の窓（暗いガラス）。壁から3cm前に出す（同じ深さで重ねない：F-001） */
const ArchWindow: React.FC<{ position: V3; w: number; h: number; glow?: number; rotY?: number }> = ({ position, w, h, glow = 0, rotY = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#10131a", roughness: 0.35, metalness: 0.2, emissive: "#ffb46a", emissiveIntensity: glow }), [glow]);
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8278", roughness: 0.8 }), []);
  const rect = h - w / 2;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 石の縁（窓より少し大きく、後ろに） */}
      <mesh position={[0, rect / 2, -0.01]} material={frame}>
        <planeGeometry args={[w + 0.16, rect]} />
      </mesh>
      <mesh position={[0, rect, -0.01]} material={frame}>
        <circleGeometry args={[w / 2 + 0.08, 24, 0, Math.PI]} />
      </mesh>
      <mesh position={[0, rect / 2, 0.0]} material={mat}>
        <planeGeometry args={[w, rect]} />
      </mesh>
      <mesh position={[0, rect, 0.0]} material={mat}>
        <circleGeometry args={[w / 2, 24, 0, Math.PI]} />
      </mesh>
    </group>
  );
};

/** 冬枯れの木（3月のボストン）。枝は太めにする（遠くで1画素より細くなるとチラつく） */
export const BareTree: React.FC<{ position: V3; h?: number; seed: number }> = ({ position, h = 6, seed }) => {
  const bark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2420", roughness: 0.95 }), []);
  const branches = useMemo(() => Array.from({ length: 7 }, (_, k) => {
    const a = (k / 7) * Math.PI * 2 + random(`ta${seed}${k}`) * 0.6;
    const y = h * (0.45 + random(`ty${seed}${k}`) * 0.4);
    const len = h * (0.28 + random(`tl${seed}${k}`) * 0.18);
    const tilt = 0.55 + random(`tt${seed}${k}`) * 0.35;
    return { a, y, len, tilt };
  }), [seed, h]);
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} material={bark} castShadow>
        <cylinderGeometry args={[0.09, 0.16, h, 8]} />
      </mesh>
      {branches.map((b, k) => (
        <group key={k} position={[0, b.y, 0]} rotation={[0, b.a, 0]}>
          <mesh position={[Math.sin(b.tilt) * b.len / 2, Math.cos(b.tilt) * b.len / 2, 0]} rotation={[0, 0, -b.tilt]} material={bark}>
            <cylinderGeometry args={[0.04, 0.07, b.len, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/* ---------- museum_side：パレス・ロード側の通用口（夜） ---------- */

/**
 * 館の横の壁（x に沿って、z=0 の面が +z を向く）。手前に歩道（z 0〜3）と車道（z 3〜12）。
 * 通用口は x=0。小さく張り出したれんがの玄関に、木の両開きの扉とアーチの明かり取り、上に小さな明かり、右に呼び鈴
 */
const SideWall: React.FC<{ dawn?: boolean }> = ({ dawn = false }) => {
  const lamp = useMemo(() => {
    const l = new THREE.PointLight("#ffc890", dawn ? 6 : 14, 7, 2);
    l.position.set(0, 3.05, 1.2);
    return l;
  }, [dawn]);
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d867c", roughness: 0.85 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2b1f17", roughness: 0.7 }), []);
  return (
    <group>
      {/* 壁（高さ13m、長さ34m） */}
      <mesh position={[0, 6.5, 0]} receiveShadow>
        <planeGeometry args={[34, 13]} />
        <BrickMaterial w={34} h={13} tint="#b08c76" />
      </mesh>
      {/* 地面ぎわの石の帯 */}
      <mesh position={[0, 0.35, 0.02]}>
        <planeGeometry args={[34, 0.7]} />
        <meshStandardMaterial color="#6f6a62" roughness={0.9} />
      </mesh>
      {/* 深い軒 */}
      <mesh position={[0, 12.85, 0.6]}>
        <boxGeometry args={[34, 0.3, 1.2]} />
        <meshStandardMaterial color="#2a2522" roughness={0.8} />
      </mesh>
      {/* 1階のアーチの窓の列（扉の左右）と、上の階の四角い窓 */}
      {[-11, -8.6, -6.2, 6.2, 8.6, 11].map((x) => <ArchWindow key={x} position={[x, 3.0, 0.03]} w={1.3} h={2.6} />)}
      {[-12, -7.5, -3, 3, 7.5, 12].map((x) => (
        <mesh key={`u${x}`} position={[x, 8.4, 0.03]}>
          <planeGeometry args={[1.2, 1.7]} />
          <meshStandardMaterial color="#10131a" roughness={0.35} metalness={0.2} />
        </mesh>
      ))}
      {/* 通用口の玄関（張り出し 0.7m） */}
      <mesh position={[0, 1.7, 0.35]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 3.4, 0.7]} />
        <BrickMaterial w={2.6} h={3.4} tint="#b08c76" />
      </mesh>
      <mesh position={[0, 3.45, 0.38]}>
        <boxGeometry args={[2.8, 0.12, 0.82]} />
        <meshStandardMaterial color="#77716a" roughness={0.85} />
      </mesh>
      {/* 扉の石の枠、両開きの木の扉、アーチの明かり取り */}
      <mesh position={[0, 1.25, 0.715]} material={stone}>
        <planeGeometry args={[1.6, 2.5]} />
      </mesh>
      <mesh position={[0, 2.5, 0.715]} material={stone}>
        <circleGeometry args={[0.8, 24, 0, Math.PI]} />
      </mesh>
      {[-0.33, 0.33].map((x) => (
        <mesh key={x} position={[x, 1.1, 0.73]} material={wood}>
          <planeGeometry args={[0.62, 2.2]} />
        </mesh>
      ))}
      <mesh position={[0, 2.28, 0.73]}>
        <circleGeometry args={[0.64, 24, 0, Math.PI]} />
        <meshStandardMaterial color="#141820" roughness={0.3} emissive="#ffb46a" emissiveIntensity={dawn ? 0.03 : 0.08} />
      </mesh>
      {/* 扉の取っ手（つやを抑える。光ると人物の動きで見え隠れしてチラつく） */}
      {[-0.08, 0.08].map((x) => (
        <mesh key={`h${x}`} position={[x, 1.1, 0.75]}>
          <boxGeometry args={[0.03, 0.18, 0.03]} />
          <meshStandardMaterial color="#6d6252" roughness={0.6} metalness={0.4} />
        </mesh>
      ))}
      {/* 扉の上の小さな明かり（電球はにじませないよう暗めに） */}
      <mesh position={[0, 3.05, 0.78]}>
        <boxGeometry args={[0.22, 0.26, 0.14]} />
        <meshStandardMaterial color="#2a2520" emissive="#ffc27a" emissiveIntensity={dawn ? 0.5 : 0.9} />
      </mesh>
      <primitive object={lamp} />
      {/* 呼び鈴（扉の右の小さな金属の箱。文字なし） */}
      <mesh position={[0.98, 1.35, 0.72]}>
        <boxGeometry args={[0.1, 0.16, 0.03]} />
        <meshStandardMaterial color="#5c5a55" roughness={0.6} metalness={0.4} />
      </mesh>
    </group>
  );
};

const SideStreet: React.FC<{ dawn?: boolean; car?: boolean; children?: React.ReactNode }> = ({ dawn = false, car = false, children }) => (
  <group>
    <Ground />
    {/* 歩道（車道より15cm高い）と縁石 */}
    <mesh position={[0, 0.075, 1.5]} receiveShadow>
      <boxGeometry args={[60, 0.15, 3.0]} />
      <meshStandardMaterial color={dawn ? "#3a3b3e" : "#2a2b2e"} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0.075, 3.0]}>
      <boxGeometry args={[60, 0.16, 0.18]} />
      <meshStandardMaterial color="#4a4a4c" roughness={0.8} />
    </mesh>
    {/* 向かいの歩道 */}
    <mesh position={[0, 0.075, 13.5]} receiveShadow>
      <boxGeometry args={[60, 0.15, 3.0]} />
      <meshStandardMaterial color="#2a2b2e" roughness={0.8} />
    </mesh>
    <SideWall dawn={dawn} />
    {/* 館のとなり（奥）の建物 */}
    <Building x={-21} z={-6} w={8} d={14} h={14} seed={91} litRatio={dawn ? 0.04 : 0.1} facing={1} />
    {/* 街灯は扉から離す（人物を街灯の真下に置かない） */}
    {/* 光の円錐は出さない（壁の前で大きな三角に見えた） */}
    <StreetLamp x={-9} z={3.4} armDir={1} intensity={dawn ? 300 : 1100} shadow cone={false} />
    <StreetLamp x={10} z={3.4} armDir={-1} intensity={dawn ? 280 : 1000} cone={false} />
    <StreetLamp x={-2} z={12.6} armDir={-1} intensity={dawn ? 250 : 800} cone={false} />
    {/* 月明かり（冷たい青。壁と窓の形が見える明るさ：F-052） */}
    <directionalLight position={dawn ? [-20, 25, 30] : [18, 30, 26]} intensity={dawn ? 0.9 : 0.35} color={dawn ? "#c9d4e6" : "#8fa6d0"} />
    <BareTree position={[-4.6, 0.15, 1.9]} h={6.5} seed={1} />
    <BareTree position={[5.2, 0.15, 1.9]} h={6.0} seed={2} />
    {car ? <Car80s position={[-6.2, 0, 4.2]} rotationY={0} color="#5b2a26" /> : null}
    {children}
  </group>
);

export const InsertMuseumSide009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [6.5, 1.7, 9.5], target: [0, 1.9, 0.5], fov: 36 }, { pos: [6.0, 1.7, 9.0], target: [0, 1.9, 0.5], fov: 35 }],
    // 通りの向こうの歩道から（人物まで約12m）
    b: [{ pos: [3.2, 1.6, 12.8], target: [0, 1.4, 0.6], fov: 30 }, { pos: [3.0, 1.6, 12.4], target: [0, 1.4, 0.6], fov: 29.5 }],
    // 斜め後ろ（人物まで約5.5m）。カメラはほとんど動かさない
    c: [{ pos: [-3.6, 1.7, 5.6], target: [0.4, 1.35, 0.6], fov: 32 }, { pos: [-3.45, 1.7, 5.4], target: [0.4, 1.35, 0.6], fov: 31.5 }],
    d: [{ pos: [-6.0, 1.8, 9.5], target: [0, 2.0, 0.5], fov: 36 }, { pos: [-5.6, 1.8, 9.1], target: [0, 2.0, 0.5], fov: 35.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const dawn = variant === "d";
  const people = variant === "b" || variant === "c";
  return (
    <Stage fog={dawn ? 0.02 : 0.018} exposure={dawn ? 1.0 : 1.1} bg={dawn ? "#3a4556" : "#0a0d15"} hemi={dawn ? ["#8a9ab4", "#2a241c", 1.6] : ["#3a4a6a", "#120e0a", 0.9]}>
      <Cam006 from={from} to={to} near={0.1} far={200} />
      <SideStreet dawn={dawn} car={variant === "a"}>
        {people ? (
          <group>
            {/* 扉に向いて立つ2人（後ろ姿）。左が A、右が B（B が呼び鈴に手を伸ばす） */}
            <Figure clip="Idle_Loop" position={[-0.45, 0.15, 1.55]} rotationY={Math.PI} build={FAKE_OFFICER_A} hat={FAKE_OFFICER_A.jacket} glasses={false} />
            <Figure clip="Idle_Loop" position={[0.55, 0.15, 1.3]} rotationY={Math.PI - 0.25} timeOffset={1.3} build={FAKE_OFFICER_B} hat={FAKE_OFFICER_B.jacket} glasses={false}
              pose={variant === "c" ? BELL_ARM : undefined} />
          </group>
        ) : null}
      </SideStreet>
    </Stage>
  );
};

/* ---------- fenway_night：1990年3月の夜の通り、緑地、夜明けの水辺 ---------- */

/** 通り（z に沿う）。右（+x）にれんがの建物の並び、歩道、街灯、止めた車、公衆電話、新聞の自販機 */
const FenwayStreet: React.FC<{ dawn?: boolean }> = ({ dawn = false }) => (
  <group>
    <Ground />
    <mesh position={[3.6, 0.075, -30]} receiveShadow>
      <boxGeometry args={[3.0, 0.15, 90]} />
      <meshStandardMaterial color="#1e1f22" roughness={0.65} />
    </mesh>
    <mesh position={[-6.6, 0.075, -30]} receiveShadow>
      <boxGeometry args={[3.0, 0.15, 90]} />
      <meshStandardMaterial color="#1e1f22" roughness={0.65} />
    </mesh>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Building key={i} x={9.6} z={-4 - i * 13} w={6} d={12} h={10 + (i % 3) * 3} seed={40 + i} litRatio={dawn ? 0.05 : 0.13} facing={-1} />
    ))}
    {[0, 1, 2, 3].map((i) => (
      <Building key={`o${i}`} x={-12} z={-6 - i * 15} w={6} d={13} h={9 + (i % 2) * 4} seed={60 + i} litRatio={dawn ? 0.03 : 0.08} facing={1} />
    ))}
    <StreetLamp x={2.3} z={-8} armDir={-1} intensity={dawn ? 600 : 1050} shadow cone={false} />
    <StreetLamp x={2.3} z={-26} armDir={-1} intensity={dawn ? 520 : 900} cone={false} />
    <StreetLamp x={2.3} z={-44} armDir={-1} intensity={dawn ? 520 : 900} />
    <StreetLamp x={-5.3} z={-17} armDir={1} intensity={dawn ? 480 : 800} cone={false} />
    <directionalLight position={[20, 30, 20]} intensity={dawn ? 0.7 : 0.6} color={dawn ? "#b8c6dc" : "#8fa6d0"} />
    {/* 止めた車（車名なし。前が奥） */}
    <Car80s position={[1.1, 0, -3.5]} rotationY={Math.PI / 2} color="#4a5a6a" />
    <Car80s position={[1.1, 0, -16.5]} rotationY={Math.PI / 2} color="#6e4b34" wagon />
    <Car80s position={[1.1, 0, -31]} rotationY={Math.PI / 2} color="#7a2e2a" vinylTop="#d6ccb4" />
    <Car80s position={[-4.0, 0, -22]} rotationY={-Math.PI / 2} color="#2b3346" />
    {/* 街灯と街灯の間に置く（真下に置くと縁が光ってチラつく） */}
    <Payphone position={[4.8, 0.15, -13.5]} rotationY={-Math.PI / 2} />
    <NewsBox position={[2.55, 0.15, -19.5]} rotationY={Math.PI / 2} />
  </group>
);

/** 緑地沿いの道（The Fens）。左に冬枯れの木の並び、右に低い柵と芝、遠くに街の灯り */
const ParkRoad: React.FC = () => (
  <group>
    <Ground />
    <mesh position={[-6, 0.02, -30]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[12, 120]} />
      <meshStandardMaterial color="#1b2119" roughness={0.95} />
    </mesh>
    <mesh position={[3.4, 0.075, -30]} receiveShadow>
      <boxGeometry args={[2.6, 0.15, 120]} />
      <meshStandardMaterial color="#222326" roughness={0.65} />
    </mesh>
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <BareTree key={i} position={[-2.6 - (i % 2) * 1.6, 0, -4 - i * 7.5]} h={6.5 + (i % 3)} seed={10 + i} />)}
    {[0, 1, 2].map((i) => <StreetLamp key={`l${i}`} x={2.2} z={-10 - i * 20} armDir={-1} intensity={1050} cone={false} />)}
    <directionalLight position={[-25, 30, 10]} intensity={0.7} color="#8fa6d0" />
    {[0, 1, 2, 3].map((i) => (
      <Building key={`b${i}`} x={14} z={-10 - i * 16} w={8} d={14} h={12 + (i % 2) * 5} seed={80 + i} litRatio={0.1} facing={-1} />
    ))}
  </group>
);

/** 夜明けの水辺：静かな水面と岸の冬枯れの木、遠くに館の屋根（低い箱と軒） */
const Waterside: React.FC = () => (
  <group>
    <mesh position={[0, -0.05, -40]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 80]} />
      <meshStandardMaterial color="#56636f" roughness={0.55} metalness={0.2} />
    </mesh>
    {/* 手前の岸（芝と土）。水面より上に。2026-11-29：左下に白い帯が出たので、岸を水際まで（z=-1）にし、つやをなくした */}
    <mesh position={[0, 0.02, 3.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 9]} />
      <meshLambertMaterial color="#3a3f33" />
    </mesh>
    {/* 向こう岸 */}
    <mesh position={[0, 0.1, -72]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[200, 30]} />
      <meshStandardMaterial color="#232820" roughness={0.95} />
    </mesh>
    {[-9, -3.5, 4, 10].map((x, i) => <BareTree key={i} position={[x, 0, 1.5 + (i % 2)]} h={7 + (i % 2)} seed={30 + i} />)}
    {[-30, -18, -8, 6, 20].map((x, i) => <BareTree key={`f${i}`} position={[x, 0.1, -62 - (i % 2) * 3]} h={8} seed={50 + i} />)}
    {/* 遠くの館（れんがの箱、深い軒）。窓は暗い */}
    <mesh position={[6, 7, -80]}>
      <boxGeometry args={[30, 14, 20]} />
      <BrickMaterial w={30} h={14} tint="#a58370" />
    </mesh>
    {/* 正面のアーチの窓の列と、上の階の窓（暗い） */}
    {[-6, -2, 2, 10, 14, 18].map((x) => <ArchWindow key={x} position={[x, 2.2, -69.95]} w={1.6} h={3.2} />)}
    {[-6, -1, 4, 9, 14, 19].map((x) => (
      <mesh key={`w${x}`} position={[x, 9.5, -69.95]}>
        <planeGeometry args={[1.4, 2.0]} />
        <meshStandardMaterial color="#1a1d24" roughness={0.4} />
      </mesh>
    ))}
    <mesh position={[6, 14.2, -69.5]}>
      <boxGeometry args={[31, 0.5, 1.4]} />
      <meshStandardMaterial color="#26221f" roughness={0.8} />
    </mesh>
  </group>
);

export const InsertFenwayNight009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-1.6, 1.5, 6.0], target: [2.5, 2.2, -20], fov: 38 }, { pos: [-1.6, 1.5, 4.6], target: [2.5, 2.2, -22], fov: 37 }],
    b: [{ pos: [4.6, 1.3, 4.0], target: [-1.0, 3.0, -24], fov: 40 }, { pos: [4.5, 1.32, 3.2], target: [-1.0, 3.0, -26], fov: 39.5 }],
    c: [{ pos: [1.2, 1.6, 6.0], target: [-1.5, 2.6, -22], fov: 38 }, { pos: [1.1, 1.6, 4.8], target: [-1.5, 2.6, -24], fov: 37.5 }],
    d: [{ pos: [0.0, 1.8, 6.5], target: [4.0, 3.5, -70], fov: 34 }, { pos: [0.0, 1.85, 6.0], target: [4.0, 3.5, -70], fov: 33.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look = {
    // 夜でも、静止画1コマで通りと分かる明るさに（F-052。霧が濃いと奥が背景の黒に溶けて、上位10%の明るさが 8 しかなかった）
    a: { bg: "#18202e", hemi: ["#4a5a7a", "#1a140e", 1.5] as [string, string, number], fog: 0.01, exp: 1.35 },
    b: { bg: "#2e384a", hemi: ["#6a7a96", "#1a1612", 1.3] as [string, string, number], fog: 0.022, exp: 1.02 },
    c: { bg: "#18202e", hemi: ["#4a5a7a", "#1a140e", 1.6] as [string, string, number], fog: 0.01, exp: 1.35 },
    d: { bg: "#9aa3ad", hemi: ["#c4cdd8", "#3a3428", 1.1] as [string, string, number], fog: 0.004, exp: 1.0 },
  }[variant as "a" | "b" | "c" | "d"] ?? { bg: "#0a0d15", hemi: ["#2b3a5a", "#0a0806", 0.38] as [string, string, number], fog: 0.03, exp: 1.08 };
  return (
    <Stage fog={look.fog} exposure={look.exp} bg={look.bg} hemi={look.hemi} bloom={variant === "d" ? 0 : 0.55}>
      <Cam006 from={from} to={to} near={0.1} far={300} />
      {variant === "a" || variant === "b" ? <FenwayStreet dawn={variant === "b"} /> : null}
      {variant === "c" ? <ParkRoad /> : null}
      {variant === "d" ? (
        <group>
          <Waterside />
          {/* 夜明けの光は手前（カメラの後ろ）から当てる。奥から当てると、水面の左に光の帯が映り、館は影絵になった */}
          <directionalLight position={[12, 25, 40]} intensity={1.1} color="#f0d8c0" />
        </group>
      ) : null}
    </Stage>
  );
};
