/**
 * 015 ダネモラ刑務所の脱獄のイメージ映像（8）：仕立て工場（tailor_shop）、工場から監房棟への通路（escort_walk）、正門の検査（front_gate）、職員の駐車場（staff_lot）、大型店の工具の棚（store_tools）。
 * 一覧と角度は episodes/015-dannemora/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   tailor_shop a 昼。業務用ミシンの長い列と布の山、蛍光灯。緑のズボンの受刑者の遠い姿（カメラはゆっくり横へ、約0.15m）
 *               b 奥の監督の机に向かう女性の後ろ姿（ミッチェル）。手前にミシンの列（止める）
 *               d 監督の机の上の2つの食べ物の容器と紙コップ、私物の小さな紙袋（文字なし。ゆっくり寄る）
 *               k 工場の看守の机で、本を開いて座る看守の後ろ姿。奥のミシンのそばに人の小さな影（止める）
 *               c 工場の出入口から出ていく痩せた受刑者の後ろ姿（スウェット）を、ミシンの列の向こうから遠く（止める）
 *               l ミシンの列のあいだを監督の机へ歩くがっしりした受刑者の後ろ姿（マット）と、机の女性の小さな姿（止める）
 *               f 小さな冷蔵庫の冷凍室の中。紙に包んだ四角い冷凍の肉の包み（中の道具は描かない。ゆっくり寄る）
 *               g 冷凍室を扉の外から（f と別の角度）。緑の布の袋に入った包み（止める）
 *               h 朝の監督の机。小さく折りたたんだ紙が書類の下に挟まっている（文字は読めない。ゆっくり寄る）
 *               i 工場の通路に立つ看守の後ろ姿。遠くのミシンのそばに、座った女性と受刑者の小さな姿（止める）
 *               j 看守の肩越しに、ミシンのそばの椅子に座り込む女性と、横に立つ受刑者の背中（小さく。止める）
 *   escort_walk a 工場から監房棟への屋内の長い通路を歩いていく看守の後ろ姿（止める）
 *               b 同じ通路を並んで歩く受刑者（マット）と看守の後ろ姿を遠く。金属探知機の枠の横を通り過ぎる（止める）
 *               c 通路を大きな茶封筒を持って歩く看守の後ろ姿（止める）
 *               e 監房棟の入口。使われていない金属探知機の枠の横を、茶封筒を持ったまま通り過ぎる看守の後ろ姿（止める）
 *               d 監房棟の3層目。房の格子越しに、緑の布の袋を差し入れる看守の腕と袖だけ（受け取る側は格子の影。止める）
 *   front_gate a 朝の正門の検査の机。肩掛けの鞄を持って机の横を通る女性の後ろ姿。座ったままの看守。使われていない金属探知機の枠（止める）
 *              b 夕方の正門。仕事を終えて出ていく職員たちの遠い後ろ姿と、開いた戸から差す傾いた日の光（止める）
 *   staff_lot   a 冬の夕方の職員の駐車場。雪の残る駐車場の無地の SUV（車名・ナンバーなし）と、奥の灰色の塀（止める）
 *   store_tools a 大型店の工具の棚（店名・ロゴ・商品の文字なし）。棚から小さな刃の包みを取る女性の手元だけ（止める）
 *
 * 人物は顔のないシルエット。ミッチェルと2人が親しげにする動きは描かない（同じ画面では離して置く）。
 * ミシンの細かい並びや棚の値札の列はカメラを止めるか、ごくゆっくり（細い繰り返しはちらつく）。主役は画面の高さの約7割より上（字幕）。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { Box015, CellShell015, GRADE_15, paintTex015, ss015 } from "./Scenes015a";
import { LongArm } from "./Scenes015e";
import { wallTex } from "./Scenes015f";
import { GUARDS_15, INMATES_15, MATT_15, MITCHELL_15, OFFICER_15, SWEAT_15 } from "./People015";

type V3 = [number, number, number];
const still = (pos: V3, target: V3, fov: number): [CamKey, CamKey] => [{ pos, target, fov }, { pos, target, fov }];
const slow = (a: CamKey, d: V3): [CamKey, CamKey] => [a, { ...a, pos: [a.pos[0] + d[0], a.pos[1] + d[1], a.pos[2] + d[2]] }];
const GREEN_CLOTH = "#4c6a46";

/* ---------- 仕立て工場 ---------- */

/** 業務用ミシンの台（天板、脚、ミシンの頭、はずみ車）。前は +z（座る人の側） */
const Machine: React.FC<{ p: V3; ry?: number; cloth?: boolean }> = ({ p, ry = 0, cloth = false }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box015 p={[0, 0.74, 0]} s={[1.15, 0.04, 0.58]} color="#b8a888" rough={0.8} />
    {[-0.52, 0.52].map((x) => <Box015 key={x} p={[x, 0.37, 0]} s={[0.05, 0.72, 0.5]} color="#3a3c3e" rough={0.6} metal={0.4} />)}
    {/* ミシンの頭（台座・柱・腕・頭） */}
    <Box015 p={[0.05, 0.79, -0.05]} s={[0.42, 0.06, 0.18]} color="#dad6cc" rough={0.5} />
    <Box015 p={[0.2, 0.95, -0.05]} s={[0.1, 0.28, 0.14]} color="#dad6cc" rough={0.5} />
    <Box015 p={[0.02, 1.07, -0.05]} s={[0.42, 0.09, 0.12]} color="#dad6cc" rough={0.5} />
    <Box015 p={[-0.17, 0.95, -0.05]} s={[0.07, 0.2, 0.1]} color="#dad6cc" rough={0.5} />
    <mesh position={[0.27, 1.02, -0.05]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.06, 0.06, 0.035, 18]} /><meshStandardMaterial color="#3a3c3e" roughness={0.5} metalness={0.5} /></mesh>
    {cloth ? <Box015 p={[-0.3, 0.775, 0.1]} s={[0.4, 0.03, 0.3]} color={GREEN_CLOTH} rough={0.95} /> : null}
  </group>
);

/** 布の山（たたんだ緑の布の積み重ね） */
const ClothPile: React.FC<{ p: V3; n?: number }> = ({ p, n = 6 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, k) => (
      <Box015 key={k} p={[(random(`cp${p[0]}${k}`) - 0.5) * 0.06, 0.05 + k * 0.09, (random(`cq${p[2]}${k}`) - 0.5) * 0.06]} s={[0.7, 0.085, 0.5]} color={k % 3 === 2 ? "#5a7452" : GREEN_CLOTH} rough={0.95} />
    ))}
  </group>
);

/** 小さな冷蔵庫（上が冷凍室）。open：冷凍室の扉を開いた形 */
const Fridge: React.FC<{ p: V3; ry?: number; open?: boolean; bag?: boolean }> = ({ p, ry = 0, open = false, bag = false }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box015 p={[0, 0.45, 0]} s={[0.5, 0.9, 0.5]} color="#e8e6e0" rough={0.5} />
    {/* 冷凍室（上の段）の中：霜の白い内側と、包み */}
    <group position={[0, 0.72, 0.02]}>
      <Box015 p={[0, 0, 0]} s={[0.42, 0.24, 0.42]} color="#f0f4f6" rough={0.7} />
      {open ? (
        <group>
          <mesh position={[0, 0, 0.212]}><planeGeometry args={[0.38, 0.2]} /><meshStandardMaterial color="#cfd8dc" roughness={0.8} /></mesh>
          {bag ? (
            <mesh position={[0.02, -0.05, 0.23]} scale={[0.13, 0.065, 0.1]}><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={GREEN_CLOTH} roughness={0.95} /></mesh>
          ) : (
            <group position={[0.02, -0.055, 0.23]}>
              <Box015 p={[0, 0, 0]} s={[0.2, 0.08, 0.16]} color="#d8c8a8" rough={0.85} />
              <Box015 p={[0, 0.041, 0]} s={[0.21, 0.004, 0.04]} color="#c8b898" rough={0.9} cast={false} />
            </group>
          )}
        </group>
      ) : null}
    </group>
    {/* 冷凍室の扉（開いているときは左へ回す） */}
    <group position={[-0.24, 0.72, 0.26]} rotation={[0, open ? -1.9 : 0, 0]}>
      <Box015 p={[0.24, 0, 0]} s={[0.48, 0.25, 0.03]} color="#e4e2dc" rough={0.5} />
      <Box015 p={[0.42, 0, 0.025]} s={[0.025, 0.12, 0.02]} color="#9a9890" rough={0.4} metal={0.5} />
    </group>
    <Box015 p={[0, 0.3, 0.26]} s={[0.48, 0.56, 0.03]} color="#e4e2dc" rough={0.5} />
  </group>
);

/** 監督の机（奥の壁ぎわ）。items：机の上の物 */
const SupervisorDesk: React.FC<{ p: V3; food?: boolean; note?: boolean }> = ({ p, food = false, note = false }) => {
  const paperTex = useMemo(() => canvasTex("shop015paper", 128, 160, (c) => {
    c.fillStyle = "#f0ece0"; c.fillRect(0, 0, 128, 160);
    c.fillStyle = "rgba(40,40,40,0.5)"; for (let r = 0; r < 12; r++) c.fillRect(12, 14 + r * 11, 60 + random(`sp${r}`) * 40, 3);
  }), []);
  return (
    <group position={p}>
      <Box015 p={[0, 0.74, 0]} s={[1.5, 0.04, 0.75]} color="#7a6a54" rough={0.7} />
      <Box015 p={[0.5, 0.36, 0]} s={[0.45, 0.72, 0.7]} color="#6a6050" rough={0.7} />
      <Box015 p={[-0.72, 0.36, 0]} s={[0.04, 0.72, 0.7]} color="#6a6050" rough={0.7} />
      {/* 書類の束 */}
      <group position={[-0.25, 0.765, -0.05]} rotation={[0, 0.1, 0]}>
        <Box015 p={[0, 0.01, 0]} s={[0.22, 0.02, 0.28]} color="#e8e4d8" rough={0.9} />
        <mesh position={[0, 0.021, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.215, 0.28]} /><meshStandardMaterial map={paperTex} roughness={0.9} /></mesh>
        {note ? (
          // 書類の下から少しのぞく、小さく折りたたんだ紙（文字なし）
          <group position={[0.1, 0.006, 0.1]} rotation={[0, 0.5, 0]}>
            <Box015 p={[0, 0, 0]} s={[0.07, 0.008, 0.05]} color="#f6f2e4" rough={0.9} cast={false} />
            <Box015 p={[0.0, 0.005, 0]} s={[0.002, 0.003, 0.05]} color="#c8c4b8" rough={0.9} cast={false} />
          </group>
        ) : null}
      </group>
      {food ? (
        <group>
          {/* 食べ物の容器2つ（ふたの閉じた四角い容器）、紙コップ、小さな紙袋（文字なし） */}
          {[[0.15, -0.05], [0.36, 0.08]].map(([x, z], k) => (
            <group key={k} position={[x, 0.79, z]} rotation={[0, k * 0.4, 0]}>
              <Box015 p={[0, 0, 0]} s={[0.17, 0.06, 0.13]} color={k ? "#d8d4c8" : "#e4dcc8"} rough={0.6} />
              <Box015 p={[0, 0.032, 0]} s={[0.172, 0.008, 0.132]} color="#c8c0b0" rough={0.6} />
            </group>
          ))}
          <mesh position={[0.55, 0.81, -0.12]}><cylinderGeometry args={[0.035, 0.028, 0.1, 16]} /><meshStandardMaterial color="#f2efe6" roughness={0.7} /></mesh>
          <group position={[-0.02, 0.76, 0.17]} rotation={[0, -0.3, 0]}>
            <Box015 p={[0, 0.07, 0]} s={[0.15, 0.14, 0.09]} color="#b09068" rough={0.95} />
            <Box015 p={[0, 0.145, 0]} s={[0.152, 0.012, 0.092]} color="#a08058" rough={0.95} />
          </group>
        </group>
      ) : null}
    </group>
  );
};

/** 工場の部屋（x −12〜12、z −8〜8、天井4m）。奥（z = −8）に監督の机、出入口は左の壁（x = −12）、看守の机は手前右 */
const Shop: React.FC<{ cam: [CamKey, CamKey]; children?: React.ReactNode; morning?: boolean; desk?: { food?: boolean; note?: boolean } }> = ({ cam, children, morning = false, desk }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("shopw", "#c8c4b0"), roughness: 0.92 }), []);
  const low = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("shopl", "#7e8f78"), roughness: 0.92 }), []);
  const machines = useMemo(() => {
    const out: { p: V3; cloth: boolean }[] = [];
    for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) out.push({ p: [-8.4 + k * 2.2, 0, -4.8 + r * 2.6], cloth: random(`mc${r}${k}`) > 0.5 });
    return out;
  }, []);
  return (
    <Stage fog={0.012} exposure={1.0} bloom={0.06} bg="#6a6a62" grade={GRADE_15} hemi={["#d8dcd4", "#4a463e", morning ? 0.7 : 0.8]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.03} far={60} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[24, 16]} /><meshStandardMaterial color="#6a6a64" roughness={0.85} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 4, 0]}><planeGeometry args={[24, 16]} /><meshStandardMaterial color="#cfccc2" roughness={0.95} /></mesh>
      {/* 壁（下が緑、上がクリーム）。奥（−z）、左（−x）、右（+x）、手前（+z） */}
      {([[0, -8, 0, 24], [-12, 0, Math.PI / 2, 16], [12, 0, -Math.PI / 2, 16], [0, 8, Math.PI, 24]] as [number, number, number, number][]).map(([x, z, ry, w], k) => (
        <group key={k} position={[x, 0, z]} rotation={[0, ry, 0]}>
          <mesh position={[0, 0.6, 0]} material={low} receiveShadow><planeGeometry args={[w, 1.2]} /></mesh>
          <mesh position={[0, 2.6, 0]} material={wall} receiveShadow><planeGeometry args={[w, 2.8]} /></mesh>
        </group>
      ))}
      {/* 高い窓（右の壁。外の光） */}
      {[-5, 0, 5].map((z) => (
        <mesh key={z} position={[11.98, 3.0, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[2.2, 1.1]} /><meshStandardMaterial color="#dfe6ea" emissive="#dfe6ea" emissiveIntensity={morning ? 0.9 : 0.7} /></mesh>
      ))}
      {/* 出入口（左の壁の開いた戸口：奥の通路の明るさ） */}
      <mesh position={[-11.98, 1.1, 3.5]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.4, 2.2]} /><meshStandardMaterial color="#b8bab4" emissive="#b8bab4" emissiveIntensity={0.45} /></mesh>
      {/* 天井の蛍光灯の列 */}
      {[-6, -2, 2, 6].map((x) => [-4, 0, 4].map((z) => (
        <group key={`${x}${z}`} position={[x, 3.96, z]}>
          <Box015 p={[0, 0, 0]} s={[1.3, 0.06, 0.28]} color="#d8d8d2" cast={false} />
          <mesh position={[0, -0.032, 0]}><boxGeometry args={[1.2, 0.006, 0.22]} /><meshStandardMaterial color="#f2f5f0" emissive="#f2f5f0" emissiveIntensity={0.9} /></mesh>
        </group>
      )))}
      {[-6, 0, 6].map((x) => [-4, 4].map((z) => <pointLight key={`${x}${z}`} position={[x, 3.6, z]} intensity={7} distance={10} decay={1.4} color="#eef2ec" />))}
      <directionalLight position={[20, 8, 2]} intensity={0.5} color="#f2f0e8" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0006} shadow-camera-left={-14} shadow-camera-right={14} shadow-camera-top={10} shadow-camera-bottom={-10} />
      {machines.map((m, i) => <Machine key={i} p={m.p} cloth={m.cloth} />)}
      {/* 布の山（ミシンの列の端と、奥の壁ぎわの台） */}
      <ClothPile p={[10.2, 0, -4.6]} n={7} />
      <ClothPile p={[10.2, 0, -2.0]} n={5} />
      <ClothPile p={[-10.6, 0, -6.6]} n={6} />
      {/* 奥の監督の机と椅子、横の小さな冷蔵庫 */}
      <SupervisorDesk p={[2.2, 0, -7.2]} food={desk?.food} note={desk?.note} />
      <Fridge p={[4.0, 0, -7.4]} />
      {/* 手前右の看守の机 */}
      <group position={[8.5, 0, 6.2]}>
        <Box015 p={[0, 0.74, 0]} s={[1.2, 0.04, 0.6]} color="#7a7a70" rough={0.7} />
        <Box015 p={[0.4, 0.36, 0]} s={[0.35, 0.72, 0.55]} color="#6a6a60" rough={0.7} />
        <Box015 p={[-0.57, 0.36, 0]} s={[0.04, 0.72, 0.55]} color="#6a6a60" rough={0.7} />
      </group>
      {children}
    </Stage>
  );
};

/** 腰掛け（ミシンの前）と、座る人。腰は足もとの原点より 0.33m 後ろ（CLAUDE.md） */
const SitAt: React.FC<{ machine: V3; build: typeof MATT_15; t?: number; stool?: boolean }> = ({ machine, build, t = 0, stool = true }) => (
  <group>
    {stool ? <Box015 p={[machine[0], 0.22, machine[2] + 0.72]} s={[0.36, 0.44, 0.36]} color="#3a3c3e" rough={0.7} /> : null}
    <Figure clip="Sitting_Idle_Loop" position={[machine[0], 0, machine[2] + 0.72 - 0.33]} rotationY={Math.PI} timeOffset={t} build={build} glasses={false} />
  </group>
);

export const InsertTailorShop015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const workers: [V3, number][] = [[[-6.2, 0, -2.2], 0], [[-1.8, 0, -4.8], 1], [[2.6, 0, -2.2], 2], [[4.8, 0, 0.4], 3], [[-4.0, 0, 0.4], 1]];
  const sitWorkers = (k = 5) => workers.slice(0, k).map(([m, b], i) => <SitAt key={i} machine={m} build={INMATES_15[b % INMATES_15.length]} t={i * 0.6} />);
  // 監督の机の椅子に座るミッチェル（後ろ姿：机は奥の壁ぎわ、カメラは手前）
  const mitchellAtDesk = (
    <group>
      <Box015 p={[2.0, 0.22, -6.29]} s={[0.42, 0.44, 0.42]} color="#3a3c3e" rough={0.7} />
      <Figure clip="Sitting_Idle_Loop" position={[2.0, 0, -6.62]} rotationY={Math.PI} build={MITCHELL_15} glasses={false} />
    </group>
  );
  if (variant === "d" || variant === "h") {
    const [from, to] = slow({ pos: [2.6, 1.35, -6.2], target: [2.15, 0.78, -7.25], fov: 40 }, [-0.05, -0.06, -0.12]);
    return <Shop cam={[from, to]} desk={variant === "d" ? { food: true } : { note: true }} morning={variant === "h"} />;
  }
  if (variant === "f" || variant === "g") {
    // 冷凍室：f は中に寄る（紙に包んだ肉）、g は扉の外から（緑の布の袋）
    const cam: [CamKey, CamKey] = variant === "f"
      ? slow({ pos: [4.05, 1.0, -6.75], target: [4.02, 0.67, -7.2], fov: 40 }, [0, -0.02, -0.08])
      : still([4.7, 1.25, -6.2], [4.0, 0.7, -7.3], 42);
    return (
      <Shop cam={cam}>
        <Fridge p={[4.0, 0, -7.4]} open bag={variant === "g"} />
      </Shop>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    a: slow({ pos: [9.5, 1.9, 6.5], target: [-2, 1.0, -3], fov: 46 }, [-0.15, 0, 0.05]),
    b: still([3.4, 1.55, -2.6], [2.0, 0.95, -7.2], 42),
    k: still([10.9, 2.0, 7.6], [4.0, -0.4, -1.0], 46),
    c: still([6.5, 1.6, -5.8], [-11.5, 1.0, 3.5], 40),
    l: still([3.2, 1.65, 5.2], [2.2, 1.0, -6.5], 42),
    i: still([4.5, 1.65, 6.8], [-3.0, 0.9, -3.0], 42),
    j: still([1.6, 1.65, 3.3], [-3.2, 0.7, -1.6], 38),
  };
  const cam = cams[variant] ?? cams.a;
  return (
    <Shop cam={cam}>
      {variant === "a" ? sitWorkers(5) : null}
      {variant === "b" ? <group>{mitchellAtDesk}{sitWorkers(2)}</group> : null}
      {variant === "k" ? (
        <group>
          {/* 看守の机：本を開いて座る看守の後ろ姿 */}
          <Box015 p={[8.5, 0.22, 6.95]} s={[0.42, 0.44, 0.42]} color="#3a3c3e" rough={0.7} />
          <Figure clip="Sitting_Idle_Loop" position={[8.5, 0, 6.95 - 0.33]} rotationY={Math.PI} build={OFFICER_15} glasses={false} />
          <group position={[8.45, 0.765, 6.05]} rotation={[0, 0.1, 0]}>
            <Box015 p={[-0.09, 0.008, 0]} s={[0.17, 0.016, 0.24]} color="#efe8d8" rough={0.9} />
            <Box015 p={[0.09, 0.008, 0]} s={[0.17, 0.016, 0.24]} color="#efe8d8" rough={0.9} />
          </group>
          {sitWorkers(3)}
        </group>
      ) : null}
      {variant === "c" ? (
        <group>
          {sitWorkers(3)}
          <Figure clip="Walk_Loop" rate={0.75} path={(s) => [-9.0 - s * 0.6, 0, 3.0 + s * 0.15]} rotationY={-Math.PI / 2 + 0.25} build={SWEAT_15} glasses={false} />
        </group>
      ) : null}
      {variant === "l" ? (
        <group>
          {mitchellAtDesk}
          <Figure clip="Walk_Loop" rate={0.75} path={(s) => [2.3, 0, 2.2 - s * 0.86]} rotationY={Math.PI} build={MATT_15} glasses={false} />
        </group>
      ) : null}
      {variant === "i" || variant === "j" ? (
        <group>
          {/* 通路に立つ看守（i は後ろ姿を手前に、j は肩越し） */}
          <Figure clip="Idle_Loop" position={variant === "i" ? [2.6, 0, 4.4] : [1.05, 0, 2.55]} rotationY={Math.PI + 0.85} build={GUARDS_15[1]} glasses={false} />
          {/* ミシンのそばの椅子に座り込む女性と、少し離れて立つ受刑者の背中（親しげな動きはなし） */}
          <Box015 p={[-4.0, 0.22, -1.4]} s={[0.4, 0.44, 0.4]} color="#3a3c3e" rough={0.7} />
          <Figure clip="Sitting_Idle_Loop" position={[-3.87, 0, -1.1]} rotationY={0.4} build={MITCHELL_15} glasses={false} />
          <Figure clip="Idle_Loop" position={[-2.7, 0, -0.9]} rotationY={Math.PI - 0.6} build={SWEAT_15} glasses={false} />
          {sitWorkers(2)}
        </group>
      ) : null}
    </Shop>
  );
};

/* ---------- 通路・監房棟の入口 ---------- */

/** 金属探知機の枠（くぐる門形。灰色の柱と上の箱。表示・文字なし。電源の灯りは点けない） */
const Detector: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[-0.42, 0.42].map((x) => <Box015 key={x} p={[x, 1.05, 0]} s={[0.12, 2.1, 0.5]} color="#8e9294" rough={0.5} metal={0.2} />)}
    <Box015 p={[0, 2.16, 0]} s={[0.96, 0.18, 0.5]} color="#7e8284" rough={0.5} metal={0.2} />
    <Box015 p={[0, 0.02, 0]} s={[1.0, 0.04, 0.6]} color="#5a5e60" rough={0.7} />
  </group>
);

/** 屋内の長い通路（z の向きに奥へ。幅2.6m、天井2.8m、塗った壁、天井の蛍光灯、扉）。end：奥の監房棟の入口の明るさ */
const Corridor: React.FC<{ cam: [CamKey, CamKey]; children?: React.ReactNode; detectorZ?: number }> = ({ cam, children, detectorZ }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("corw", "#cdc8b4"), roughness: 0.92 }), []);
  const low = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("corl", "#7e8f78"), roughness: 0.92 }), []);
  const L = 40, W = 2.6, H = 2.8;
  return (
    <Stage fog={0.02} exposure={1.05} bloom={0.06} bg="#5a5a54" grade={GRADE_15} hemi={["#d8dcd4", "#4a463e", 0.7]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.03} far={60} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -L / 2 + 4]} receiveShadow><planeGeometry args={[W, L]} /><meshStandardMaterial color="#77756c" roughness={0.7} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, -L / 2 + 4]}><planeGeometry args={[W, L]} /><meshStandardMaterial color="#cfccc2" roughness={0.95} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s} position={[s * W / 2, 0, -L / 2 + 4]} rotation={[0, -s * Math.PI / 2, 0]}>
          <mesh position={[0, 0.6, 0]} material={low} receiveShadow><planeGeometry args={[L, 1.2]} /></mesh>
          <mesh position={[0, 2.0, 0]} material={wall} receiveShadow><planeGeometry args={[L, 1.6]} /></mesh>
        </group>
      ))}
      {/* 両側の扉（壁から3cm 前） */}
      {[-6, -15, -24].map((z, k) => (
        <mesh key={z} position={[(k % 2 ? 1 : -1) * (W / 2 - 0.03), 1.05, z]} rotation={[0, (k % 2 ? -1 : 1) * Math.PI / 2, 0]}><planeGeometry args={[1.0, 2.1]} /><meshStandardMaterial color="#5a6458" roughness={0.6} /></mesh>
      ))}
      {/* 奥の監房棟の入口（明るい戸口） */}
      <mesh position={[0, 1.2, -L + 4 + 0.02]}><planeGeometry args={[1.8, 2.4]} /><meshStandardMaterial color="#d8dcd4" emissive="#d8dcd4" emissiveIntensity={0.55} /></mesh>
      <mesh position={[0, H / 2, -L + 4]}><planeGeometry args={[W, H]} /><meshStandardMaterial map={paintTex015("corw", "#cdc8b4")} roughness={0.92} /></mesh>
      {Array.from({ length: 8 }, (_, k) => 2 - k * 5).map((z) => (
        <group key={z} position={[0, H - 0.04, z]}>
          <Box015 p={[0, 0, 0]} s={[0.3, 0.05, 1.2]} color="#d8d8d2" cast={false} />
          <mesh position={[0, -0.027, 0]}><boxGeometry args={[0.22, 0.005, 1.1]} /><meshStandardMaterial color="#f2f5f0" emissive="#f2f5f0" emissiveIntensity={0.85} /></mesh>
          <pointLight position={[0, -0.3, 0]} intensity={3.4} distance={7} decay={1.4} color="#eef2ec" />
        </group>
      ))}
      {detectorZ !== undefined ? <Detector p={[W / 2 - 0.55, 0, detectorZ]} ry={Math.PI / 2} /> : null}
      {children}
    </Stage>
  );
};

/** 大きな茶封筒（脇に抱える形。人の横に置く） */
const Envelope: React.FC<{ p: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0.08]}>
    <Box015 p={[0, 0, 0]} s={[0.025, 0.36, 0.28]} color="#b8925e" rough={0.9} />
  </group>
);

export const InsertEscortWalk015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (variant === "d") {
    // 監房棟の3層目：房の格子越しに、緑の布の袋を差し入れる袖と手（受け取る側は格子の影）
    return (
      <Stage fog={0.02} exposure={1.1} bloom={0.06} bg="#3a3c38" grade={GRADE_15} hemi={["#c8ccc4", "#2a2824", 0.6]}>
        <Cam006 from={{ pos: [0.9, 1.45, 1.25], target: [0.15, 1.05, -0.3], fov: 44 }} to={{ pos: [0.9, 1.45, 1.25], target: [0.15, 1.05, -0.3], fov: 44 }} near={0.02} far={40} />
        <CellShell015 dark />
        <CellShell015 x={-1.95} dark />
        <CellShell015 x={1.95} dark />
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 0.64]} receiveShadow><planeGeometry args={[8, 1.28]} /><meshStandardMaterial color="#5e5d58" roughness={0.85} /></mesh>
        <pointLight position={[0.6, 2.3, 0.8]} intensity={5} distance={6} decay={1.5} color="#dfe8e2" castShadow />
        {/* 格子の間から差し入れる袋と、通路の側の袖と手（腕は画面の右の外へ） */}
        <mesh position={[0.05, 1.02, -0.02]} scale={[0.14, 0.08, 0.1]} castShadow><sphereGeometry args={[1, 14, 10]} /><meshStandardMaterial color={GREEN_CLOTH} roughness={0.95} /></mesh>
        <LongArm position={[0.12, 1.04, 0.1]} rotation={[0.05, -2.84, 0]} sleeve={OFFICER_15.jacket} />
        <mesh position={[0, 1.2, -1.2]}><planeGeometry args={[1.6, 2.2]} /><meshStandardMaterial color="#121412" transparent opacity={0.5} depthWrite={false} /></mesh>
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    a: still([0.4, 1.6, 3.5], [0, 1.2, -20], 44),
    b: still([-0.6, 1.7, 4.5], [0.3, 1.1, -20], 40),
    c: still([0.5, 1.55, 3.0], [0, 1.15, -20], 44),
    e: still([-0.8, 1.6, -20.5], [0.4, 1.1, -34], 46),
  };
  const z0 = variant === "e" ? -24.5 : 0.8;
  const walk = (s: number): V3 => [variant === "b" ? 0.35 : 0.05, 0, z0 - s * 0.86];
  return (
    <Corridor cam={cams[variant] ?? cams.a} detectorZ={variant === "b" ? -4.5 : variant === "e" ? -28.5 : undefined}>
      <Figure clip="Walk_Loop" rate={0.75} path={walk} rotationY={Math.PI} build={OFFICER_15} glasses={false} />
      {variant === "b" ? <Figure clip="Walk_Loop" rate={0.75} path={(s) => [-0.45, 0, z0 - 0.1 - s * 0.86]} rotationY={Math.PI} timeOffset={0.35} build={MATT_15} glasses={false} /> : null}
      {variant === "c" || variant === "e" ? (() => { const [x, , z] = walk(t); return <Envelope p={[x + 0.27, 1.0, z - 0.05]} />; })() : null}
    </Corridor>
  );
};

/* ---------- 正門の検査 ---------- */

export const InsertFrontGate015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ map: paintTex015("gatew", "#c4c0ae"), roughness: 0.92 }), []);
  const evening = variant === "b";
  const cam: [CamKey, CamKey] = evening ? still([-1.2, 1.6, 6.5], [0.4, 1.3, -6], 46) : still([2.6, 1.65, 4.6], [-0.6, 1.0, -2.5], 44);
  return (
    <Stage fog={0.012} exposure={evening ? 1.1 : 1.0} bloom={0.08} bg="#6a665c" grade={GRADE_15} hemi={evening ? ["#d0b494", "#3a3028", 0.6] : ["#d8dcd4", "#4a463e", 0.75]}>
      <Cam006 from={cam[0]} to={cam[1]} near={0.03} far={60} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 16]} /><meshStandardMaterial color="#6e6c64" roughness={0.8} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3, 0]}><planeGeometry args={[10, 16]} /><meshStandardMaterial color="#cfccc2" roughness={0.95} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 3, 1.5, 0]} rotation={[0, -s * Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[16, 3]} /></mesh>)}
      {/* 奥の壁と外への戸口（夕方は開いて、傾いた日の光が差し込む） */}
      <mesh position={[0, 1.5, -6]} material={wall}><planeGeometry args={[6, 3]} /></mesh>
      <mesh position={[0.4, 1.15, -5.98]}><planeGeometry args={[1.6, 2.3]} /><meshStandardMaterial color={evening ? "#f0c890" : "#c8ccc8"} emissive={evening ? "#f0c890" : "#c8ccc8"} emissiveIntensity={evening ? 1.0 : 0.4} /></mesh>
      {evening ? <spotLight position={[0.8, 1.6, -9]} target-position={[-0.3, 0, 2]} angle={0.5} penumbra={0.5} intensity={60} distance={18} decay={1.3} color="#f4b878" castShadow shadow-mapSize={[2048, 2048]} /> : null}
      <pointLight position={[0, 2.7, 0]} intensity={evening ? 3 : 7} distance={9} decay={1.4} color="#eef2ec" />
      {/* 検査の机（右）と、座る看守。使われていない金属探知機の枠（左） */}
      <group position={[1.9, 0, -1.2]}>
        <Box015 p={[0, 0.9, 0]} s={[0.7, 0.05, 1.6]} color="#7a7a70" rough={0.7} />
        <Box015 p={[0.1, 0.45, 0]} s={[0.5, 0.9, 1.5]} color="#6a6a60" rough={0.7} />
        <Box015 p={[0.75, 0.22, 0.2]} s={[0.4, 0.44, 0.4]} color="#3a3c3e" rough={0.7} />
        <Figure clip="Sitting_Idle_Loop" position={[0.75 - 0.33, 0, 0.2]} rotationY={-Math.PI / 2} build={GUARDS_15[0]} glasses={false} />
      </group>
      <Detector p={[-1.6, 0, -1.6]} />
      {variant === "a" ? (
        <group>
          {/* 鞄を肩に掛けて机の横を通る女性の後ろ姿（鞄は体の横の箱と、肩の帯） */}
          <Figure clip="Walk_Loop" rate={0.7} path={(s) => [0.35, 0, 1.6 - s * 0.8]} rotationY={Math.PI} build={MITCHELL_15} glasses={false} />
          <Box015 p={[0.62, 0.95, 1.6 - (frame / 30) * 0.8 + 0.02]} s={[0.12, 0.3, 0.34]} color="#4a3628" rough={0.8} />
        </group>
      ) : (
        <group>
          {/* 2026-12-02 checks：低い夕日で脚の影が手前（画面の左下）まで長く伸び、歩く脚の影の縁が2コマ明滅した。歩きを0.6倍に遅くし、影の解像度を上げた */}
          {[0, 1, 2].map((k) => (
            <Figure key={k} clip="Walk_Loop" rate={0.6} path={(s) => [-0.6 + k * 0.75, 0, -1.0 - k * 1.1 - s * 0.69]} rotationY={Math.PI} timeOffset={k * 0.5} build={[GUARDS_15[0], MITCHELL_15, GUARDS_15[1]][k]} glasses={false} />
          ))}
        </group>
      )}
    </Stage>
  );
};

/* ---------- 職員の駐車場（冬の夕方） ---------- */

/** 2010年代の無地の SUV（車名・ロゴ・ナンバーなし）。前は +x */
const Suv15: React.FC<{ p: V3; ry?: number; color?: string }> = ({ p, ry = 0, color = "#6a6e72" }) => {
  const body = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-2.3, 0.4); s.lineTo(-2.35, 1.05); s.lineTo(-2.2, 1.7); s.lineTo(0.9, 1.75); s.lineTo(1.6, 1.2); s.quadraticCurveTo(2.3, 1.1, 2.35, 0.75); s.lineTo(2.3, 0.4); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 2 }); g.translate(0, 0, -0.95); return g;
  }, []);
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <mesh geometry={body} castShadow receiveShadow><meshStandardMaterial color={color} roughness={0.45} metalness={0.3} /></mesh>
      <mesh position={[-0.6, 1.4, 0]}><boxGeometry args={[2.9, 0.5, 1.98]} /><meshStandardMaterial color="#1a1d22" roughness={0.2} metalness={0.4} /></mesh>
      {[[-1.4, -0.95], [-1.4, 0.95], [1.4, -0.95], [1.4, 0.95]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.4, z]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.38, 0.38, 0.26, 18]} /><meshStandardMaterial color="#151515" roughness={0.8} /></mesh>
      ))}
      {/* 屋根に積もった薄い雪 */}
      <Box015 p={[-0.65, 1.79, 0]} s={[2.9, 0.06, 1.85]} color="#e8ecf0" rough={0.9} />
    </group>
  );
};

export const InsertStaffLot015: React.FC<SceneProps> = () => {
  const wall = useMemo(() => { const t = wallTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 1); t.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); }, []);
  const snow = useMemo(() => canvasTex("lotsnow015", 256, 256, (c) => {
    c.fillStyle = "#4a4b4e"; c.fillRect(0, 0, 256, 256);
    // 踏み固められた雪のむら（ぼかした大きなかたまり。輪郭のはっきりした斑点にしない）
    for (let i = 0; i < 14; i++) {
      const x = random(`sx${i}`) * 256, y = random(`sy${i}`) * 256, r = 40 + random(`sr${i}`) * 60;
      const g = c.createRadialGradient(x, y, 4, x, y, r);
      g.addColorStop(0, "rgba(226,232,238,0.9)"); g.addColorStop(1, "rgba(226,232,238,0)");
      c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    }
  }), []);
  const lot = useMemo(() => { const t = snow.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3); t.needsUpdate = true; return t; }, [snow]);
  const cam: CamKey = { pos: [7.5, 1.6, 12], target: [-1, 1.6, -8], fov: 42 };
  return (
    <Stage fog={0.012} exposure={1.15} bloom={0.1} bg="#7a7e8a" grade={GRADE_15} hemi={["#b8c0d4", "#3e3c3a", 0.95]}>
      <Cam006 from={cam} to={cam} near={0.05} far={200} />
      <directionalLight position={[-40, 10, 30]} intensity={0.9} color="#f0b080" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-30} shadow-camera-right={30} shadow-camera-top={30} shadow-camera-bottom={-30} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[80, 60]} /><meshStandardMaterial map={lot} roughness={0.8} /></mesh>
      {/* 雪の山（駐車場の端に寄せた雪） */}
      {[[-3, -11.5], [6, -12], [-10, -11]].map(([x, z], k) => <mesh key={k} position={[x, 0.2, z]} scale={[3, 0.7, 1.4]}><sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#e4e8ec" roughness={0.9} /></mesh>)}
      {/* 奥の灰色の塀（高さ9m） */}
      <mesh position={[0, 4.5, -14]} material={wall} receiveShadow castShadow><boxGeometry args={[120, 9, 1]} /></mesh>
      <Box015 p={[0, 9.1, -14]} s={[120, 0.2, 1.3]} color="#7c7a73" rough={0.9} />
      <Suv15 p={[0, 0, -2]} ry={0.35} color="#6a6e72" />
      <Suv15 p={[-7, 0, -4]} ry={0.1} color="#3a3d42" />
      <mesh position={[0, 0, -300]}><planeGeometry args={[800, 400]} /><meshBasicMaterial color="#8a8ea0" /></mesh>
    </Stage>
  );
};

/* ---------- 大型店の工具の棚 ---------- */

// 弓のこの刃の包み（縦長の台紙、暗い地の上の銀の刃3本。歯の側は暗い線。文字・値札なし）
const BladePack: React.FC<{ c: string }> = ({ c }) => (
  <group>
    <Box015 p={[0, -0.17, 0.1]} s={[0.15, 0.36, 0.012]} color={c} rough={0.7} />
    <Box015 p={[0, -0.2, 0.108]} s={[0.1, 0.27, 0.006]} color="#26282c" rough={0.6} />
    {[-0.028, 0, 0.028].map((x) => (
      <group key={x}>
        <Box015 p={[x, -0.2, 0.114]} s={[0.012, 0.25, 0.004]} color="#d4d8dc" rough={0.25} metal={0.7} />
        <Box015 p={[x + 0.008, -0.2, 0.114]} s={[0.003, 0.25, 0.004]} color="#55585c" rough={0.5} metal={0.4} />
      </group>
    ))}
  </group>
);

export const InsertStoreTools015: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const k = ss015(0.2, 0.85, frame / Math.max(1, dur - 1));
  // 棚の包み（台紙と、中の弓のこの刃。文字・値札なし）。かける棒は太め、カメラは止める
  // 2026-12-02（checks）：台紙に白い四角の窓だけだと、額縁を並べた壁に見えて工具の棚と分からなかった（F-049）。
  // 刃の包みは縦長の台紙に、暗い地の上の銀の刃3本（歯の側は暗い線）。いちばん上の段には弓のこ（枠と柄と刃）を横に掛ける
  const packs = useMemo(() => {
    const out: { p: V3; c: string }[] = [];
    const cols = ["#c8402e", "#e0a030", "#3a6a9a", "#d8d4c8", "#2e2e30"];
    for (let r = 0; r < 3; r++) for (let i = 0; i < 10; i++) out.push({ p: [-1.35 + i * 0.27, 1.5 - r * 0.46, 0], c: cols[(r * 3 + i) % cols.length] });
    return out;
  }, []);
  const saws: { x: number; c: string }[] = [{ x: -1.05, c: "#3a6a9a" }, { x: -0.4, c: "#c8402e" }, { x: 0.25, c: "#e0a030" }, { x: 0.9, c: "#3a6a9a" }];
  const cam: CamKey = { pos: [0.45, 1.55, 2.3], target: [0.1, 1.3, 0], fov: 36 };
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0.06} bg="#8a8a84" grade={GRADE_15} hemi={["#e6e8e4", "#5a5650", 0.95]}>
      <Cam006 from={cam} to={cam} near={0.02} far={40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 10]} /><meshStandardMaterial color="#b8b6ae" roughness={0.5} /></mesh>
      {/* 穴あきの板（濃い灰色。穴は描かない）と棚の柱 */}
      <Box015 p={[0, 1.4, -0.06]} s={[3.2, 2.4, 0.03]} color="#5a5c5e" rough={0.7} />
      {[-1.6, 1.6].map((x) => <Box015 key={x} p={[x, 1.2, 0]} s={[0.08, 2.4, 0.5]} color="#e06a2a" rough={0.6} metal={0.2} />)}
      <Box015 p={[0, 0.3, 0.2]} s={[3.2, 0.05, 0.6]} color="#7a7c7e" rough={0.6} metal={0.3} />
      {/* いちばん上の段：横に掛けた弓のこ（色を塗った枠、黒い柄、銀の刃） */}
      {saws.map((sw) => (
        <group key={sw.x} position={[sw.x, 1.8, 0.08]}>
          <Box015 p={[-0.02, 0.07, 0]} s={[0.44, 0.018, 0.018]} color={sw.c} rough={0.5} metal={0.3} />
          <Box015 p={[-0.235, 0.025, 0]} s={[0.018, 0.1, 0.018]} color={sw.c} rough={0.5} metal={0.3} />
          <Box015 p={[0.19, 0.025, 0]} s={[0.018, 0.1, 0.018]} color={sw.c} rough={0.5} metal={0.3} />
          <Box015 p={[-0.02, -0.02, 0]} s={[0.42, 0.014, 0.004]} color="#d4d8dc" rough={0.25} metal={0.7} />
          <Box015 p={[0.25, -0.01, 0]} s={[0.07, 0.12, 0.028]} color="#1e1f22" rough={0.8} />
          <mesh position={[-0.02, 0.07, -0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.12, 8]} /><meshStandardMaterial color="#9a9c9e" metalness={0.6} roughness={0.4} /></mesh>
        </group>
      ))}
      {packs.map((pk, i) => (
        <group key={i} position={pk.p}>
          <mesh position={[0, 0.06, 0.06]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.006, 0.006, 0.18, 8]} /><meshStandardMaterial color="#9a9c9e" metalness={0.6} roughness={0.4} /></mesh>
          <BladePack c={pk.c} />
        </group>
      ))}
      <pointLight position={[0, 3, 1.5]} intensity={8} distance={8} decay={1.4} color="#f4f6f2" />
      {/* 女性の手元：棚から小さな刃の包みを取って手前へ（袖は案A のカーディガンの色。腕は画面の右下の外へ） */}
      <group position={[0.3 + 0.05 * k, 1.36 - 0.05 * k, 0.15 + 0.35 * k]}>
        <group position={[-0.02, 0.17, -0.06]}><BladePack c="#c8402e" /></group>
        <LongArm position={[0.1, -0.04, 0.08]} rotation={[0.1, -1.88, 0]} sleeve={MITCHELL_15.jacket} />
      </group>
    </Stage>
  );
};
