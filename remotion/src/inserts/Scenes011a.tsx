/**
 * 011 オハイオの医学生（2006年4月1日、コロンバスの South Campus Gateway）のイメージ映像：ビルの模式図と、ビルの中。
 * 一覧と角度は episodes/011-shaffer/plan.md の「新しく作るイメージ映像」（台本の visual.note が正本）。
 *
 *   gateway_model（模式図。右上に「模式図」、下に色の説明と「報道による配置の目安」。文字は動かさない）
 *     a 外形がゆっくり断面になり、1階と2階が見える（色の強調なし）  b 断面に短い名前（1階・2階・店・ロビー・エスカレーター）
 *     c 通りから2階へのエスカレーターと、カメラの見る範囲（薄い青）  d 店の2つの出口のカメラが足され、映る道がすべて灯る
 *     f 店の外の、カメラに映らない階段とエレベーター（赤）  g 1階の廊下から業務用の出口、工事中の区画、通りへの扉（赤い道）
 *     h 工事用の仮のエレベーター（赤）  i 映る道（青）と映らない道（赤）を並べる（サムネイルの候補）  j 引いて全体、青だけ残る
 *     配置は NBC（2006年5月）と MEL（2016年）の説明の範囲だけ。実際の間取り・向き・距離は分からないので、模式図として並べた目安。
 *     首を振るカメラ・手で動かすカメラ（Wikipedia の要約）は、原文で確かめるまで描かない
 *   gateway_escalator（夜のビルの中。通りから2階へのエスカレーター）
 *     a 下から見上げる。3人が上がっていく（背の高い1人は本人）  g 2階の上り口から見下ろす。上がってくる3人
 *     e 閉店の時刻、下りのエスカレーターで客が下りていく  f 2人が下りていく（2階から）  l だれも乗っていない下りのエスカレーター
 *     n 通りの高さから、エスカレーターの乗り口と天井の箱型の防犯カメラ
 *   gateway_lobby（2階のロビーと店の入口の前。蛍光灯の白い光。店名・看板の文字なし）
 *     b 店の入口の前で、本人が2人と立ち話（遠目）  c 天井のドーム型の防犯カメラに寄る  h 横から。立ち話を終え、店の入口の方へ歩いていく
 *     i だれもいない入口の前の床  j 隅の階段の扉とエレベーターの扉  k ロビーに立つ本人の後ろ姿  l 閉店後のだれもいないロビー
 *     m 店のもう1つの出口の扉と、その上の箱型カメラ  n 閉店の時刻、出口へ向かう客
 *   bar_inside（店の中。暖かい光。看板・店名・酒の銘柄・ネオンの文字なし。赤い光は使わない）
 *     a 混み合う客のシルエット  b 店の中から、入口の向こうの明るいロビー
 *   construction_zone（1階の業務用の扉と、その先の工事中の区画）
 *     a 1階の廊下の閉じた業務用の扉  b 工事中の区画（合板の壁、資材、作業灯）  d 工事現場の、通りへ出る扉（作業灯）
 *     e 扉の内側から、扉の下にもれる廊下の明かり  f 夜明け、通りへ出る扉を外から
 * 人物は顔のないシルエット（People011.tsx）。監視カメラ風・防犯カメラの映像風の加工はしない（CLAUDE.md）。
 * チラつき対策：カメラはほとんど動かさない。人物はカメラから離す（近づいてくる角度では、エスカレーターの下半分まで）。
 * 細い線は使わない（手すり・枠は太め）。床のつやを抑える。同じ高さの板を重ねない（F-001）。
 */
import React, { useMemo } from "react";
import { Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { AbsoluteFill } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { FONT } from "../lib/font";
import { WoodMaterial } from "./Era80s";
import { BrickMaterial, CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { CROWD_06, SHAFFER_06, Shaffer } from "./People011";
import { CeilingLights, terrazzoTexture } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

/* ======================================================================
 * 共通の部品
 * ====================================================================== */

/** 繰り返す模様（同じ key は1回だけ作る。大きさに合わせて目をそろえる） */
const tiled = (base: THREE.Texture, rx: number, ry: number) => {
  const t = base.clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
};

/** エスカレーターの踏み板（太い溝の帯。細い溝は動くとチラつくので、幅の広い明暗だけ） */
const stepTex = () =>
  canvasTex("esc-steps-011", 64, 256, (c) => {
    c.fillStyle = "#4a4d52";
    c.fillRect(0, 0, 64, 256);
    c.fillStyle = "#3a3d42";
    c.fillRect(0, 0, 64, 40);
    c.fillStyle = "#9a8a3a"; // 踏み板の縁の黄色い帯（くすませる）
    c.globalAlpha = 0.45;
    c.fillRect(0, 236, 64, 20);
    c.globalAlpha = 1;
  });

/** 工事中の区画の床（コンクリート。粒は薄く大きく） */
const concreteTex = () =>
  canvasTex("concrete-011", 256, 256, (c) => {
    c.fillStyle = "#6b6863";
    c.fillRect(0, 0, 256, 256);
    c.filter = "blur(3px)";
    for (let i = 0; i < 260; i++) {
      const v = random(`cc${i}`);
      c.fillStyle = v < 0.5 ? "rgba(40,38,34,0.18)" : "rgba(160,156,148,0.16)";
      c.beginPath();
      c.arc(random(`ccx${i}`) * 256, random(`ccy${i}`) * 256, 6 + v * 14, 0, Math.PI * 2);
      c.fill();
    }
    c.filter = "none";
  });

/** 模式図の「工事中」の斜めの縞（太く淡く。カメラはほとんど動かさない） */
const hatchTex = () =>
  canvasTex("hatch-011", 128, 128, (c) => {
    c.fillStyle = "#2b2c30";
    c.fillRect(0, 0, 128, 128);
    c.strokeStyle = "rgba(170,150,110,0.32)";
    c.lineWidth = 22;
    for (let k = -128; k <= 256; k += 64) {
      c.beginPath(); c.moveTo(k, 0); c.lineTo(k - 128, 128); c.stroke();
    }
  });

/** 箱型の防犯カメラ（2006年の形。白っぽい箱に日よけ、太い取り付けの腕）。向きは rotY（+z が正面）と tilt（下向きの角度） */
const BoxCam: React.FC<{ position: V3; rotY?: number; tilt?: number; s?: number }> = ({ position, rotY = 0, tilt = 0.35, s = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={s}>
    <mesh position={[0, 0.16, -0.12]}>
      <boxGeometry args={[0.05, 0.32, 0.05]} />
      <meshStandardMaterial color="#c9c6be" roughness={0.7} />
    </mesh>
    <group rotation={[tilt, 0, 0]}>
      <mesh>
        <boxGeometry args={[0.15, 0.13, 0.36]} />
        <meshStandardMaterial color="#d8d5cc" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.085, 0.04]}>
        <boxGeometry args={[0.19, 0.025, 0.44]} />
        <meshStandardMaterial color="#cfccc3" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0, 0.185]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.02, 20]} />
        <meshStandardMaterial color="#141518" roughness={0.3} />
      </mesh>
    </group>
  </group>
);

/** 天井のドーム型の防犯カメラ（くもったドームと白い台座） */
const DomeCam: React.FC<{ position: V3; s?: number }> = ({ position, s = 1 }) => (
  <group position={position} scale={s}>
    <mesh position={[0, -0.03, 0]}>
      <cylinderGeometry args={[0.2, 0.2, 0.06, 32]} />
      <meshStandardMaterial color="#e2dfd6" roughness={0.6} />
    </mesh>
    <mesh position={[0, -0.06, 0]} rotation={[Math.PI, 0, 0]}>
      <sphereGeometry args={[0.15, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#1c1e24" roughness={0.25} metalness={0.2} transparent opacity={0.92} />
    </mesh>
  </group>
);

/* ======================================================================
 * ビルの中（エスカレーター・2階のロビー・店の入口）
 *   1階の床 y=0、2階の床 y=4.5、2階の天井 y=8.4。エスカレーターは z=7（1階）から z=-0.8（2階）へ上がる。
 *   上り x=-0.75、下り x=+0.75。2階のロビーは z -12〜-0.8、奥の壁（z=-12）に店の入口（x -4〜-1）と、もう1つの出口（x=6）。
 *   左の壁（x=-12）に階段の扉（z=-9）とエレベーターの扉（z=-5）
 * ====================================================================== */

const ESC = { yTop: 4.5, zBot: 7, zTop: -0.8 };
const ESC_RUN = ESC.zBot - ESC.zTop;
const ESC_LEN = Math.hypot(ESC.yTop, ESC_RUN);
const ESC_ANG = Math.atan2(ESC.yTop, ESC_RUN);
/** エスカレーターの上の位置（s＝下の乗り口から斜面に沿って何 m） */
const escAt = (x: number, s: number): V3 => {
  const k = THREE.MathUtils.clamp(s / ESC_LEN, 0, 1);
  return [x, 0.06 + k * ESC.yTop, ESC.zBot - k * ESC_RUN];
};

/** エスカレーター1本（踏み板・ガラスの手すり壁・黒い手すり・下の箱）。dir=1 上り、-1 下り。踏み板の模様はゆっくり流す */
const Escalator: React.FC<{ x: number; dir: 1 | -1; t: number }> = ({ x, dir, t }) => {
  const steps = useMemo(() => {
    const tex = tiled(stepTex(), 1, ESC_LEN / 0.42);
    return new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75, metalness: 0.2 });
  }, []);
  // 毎秒 0.5m。模様の1目（0.42m）を何回ぶん動いたか
  if (steps.map) steps.map.offset.y = ((dir * t * 0.5) / 0.42) % 1;
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fb3bf", transparent: true, opacity: 0.22, roughness: 0.15, metalness: 0.2, depthWrite: false }), []);
  const mid: V3 = [x, ESC.yTop / 2, (ESC.zBot + ESC.zTop) / 2];
  return (
    <group position={mid} rotation={[ESC_ANG, 0, 0]}>
      {/* 踏み板（斜面の上の面） */}
      <mesh position={[0, 0.0, 0]} rotation={[-Math.PI / 2, 0, 0]} material={steps}>
        <planeGeometry args={[1.0, ESC_LEN]} />
      </mesh>
      {/* 下の箱（斜めの梁。つやを抑えた灰色の板で包む） */}
      <mesh position={[0, -0.42, 0]}>
        <boxGeometry args={[1.5, 0.8, ESC_LEN + 0.6]} />
        <meshStandardMaterial color="#8b8a86" roughness={0.8} />
      </mesh>
      {/* ガラスの手すり壁と、黒い手すり（太め） */}
      {[-0.62, 0.62].map((sx) => (
        <group key={sx}>
          <mesh position={[sx, 0.48, 0]} rotation={[0, Math.PI / 2, 0]} material={glass}>
            <planeGeometry args={[ESC_LEN + 0.6, 0.9]} />
          </mesh>
          <mesh position={[sx, 0.95, 0]}>
            <boxGeometry args={[0.1, 0.09, ESC_LEN + 0.9]} />
            <meshStandardMaterial color="#101113" roughness={0.55} />
          </mesh>
          <mesh position={[sx, 0.04, 0]}>
            <boxGeometry args={[0.08, 0.1, ESC_LEN + 0.6]} />
            <meshStandardMaterial color="#9da0a3" roughness={0.6} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** エスカレーターに乗って立っている人（Idle のまま斜面に沿って動く）。s0 は乗った位置、dir は向き */
const Rider: React.FC<{ x: number; s0: number; dir: 1 | -1; build: Build; tall?: boolean; offset?: number }> = ({ x, s0, dir, build, tall = false, offset = 0 }) => {
  const path = (t: number): V3 => escAt(x, dir === 1 ? s0 + t * 0.5 : s0 - t * 0.5);
  const rot = dir === 1 ? Math.PI : 0;
  return tall ? (
    <Shaffer clip="Idle_Loop" position={path(0)} path={path} rotationY={rot} timeOffset={offset} build={build} />
  ) : (
    <Figure clip="Idle_Loop" position={path(0)} path={path} rotationY={rot} timeOffset={offset} build={build} glasses={false} />
  );
};

/** 夜のビルの中：1階の入口の吹き抜け、エスカレーター2本、2階の床とロビー、奥の壁の店の入口 */
const GatewayInterior: React.FC<{ t: number; barLit?: number; barCrowd?: boolean; children?: React.ReactNode }> = ({ t, barLit = 1, barCrowd = false, children }) => {
  const floor2 = useMemo(() => new THREE.MeshStandardMaterial({ map: tiled(terrazzoTexture(), 24 / 4, 12 / 4), roughness: 0.72, color: "#d8d4cb" }), []);
  const floor1 = useMemo(() => new THREE.MeshStandardMaterial({ map: tiled(terrazzoTexture(), 16 / 4, 16 / 4), roughness: 0.72, color: "#cfcac0" }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c4bfb4", roughness: 0.9 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8e9296", roughness: 0.55, metalness: 0.35 }), []);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9fb3bf", transparent: true, opacity: 0.2, roughness: 0.15, depthWrite: false }), []);
  const warm = barLit;
  return (
    <group>
      {/* 1階の床（入口の吹き抜け）と、入口のガラス戸の向こうの夜 */}
      <mesh position={[0, 0, 6.5]} rotation={[-Math.PI / 2, 0, 0]} material={floor1} receiveShadow>
        <planeGeometry args={[16, 16]} />
      </mesh>
      <mesh position={[0, 2.5, 14.5]}>
        <planeGeometry args={[16, 5]} />
        <meshStandardMaterial color="#0e1626" emissive="#1b2a44" emissiveIntensity={0.5} />
      </mesh>
      {/* 吹き抜けの左右の壁（れんがの内壁） */}
      {[-6.2, 6.2].map((x) => (
        <mesh key={x} position={[x, 4.5, 6.5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[16, 9]} />
          <BrickMaterial w={16} h={9} tint="#b8957c" />
        </mesh>
      ))}
      {/* 吹き抜けの天井（2階の天井と同じ高さ） */}
      <mesh position={[0, 8.6, 6.5]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.4, 16]} />
        <meshStandardMaterial color="#5a5854" roughness={0.95} />
      </mesh>
      <CeilingLights y={8.55} xs={[-3.2, 3.2]} zs={[2.5, 7.5, 12]} w={0.5} d={2.6} glow={1.0} />
      {/* エスカレーターの乗り口の上の梁（箱型カメラを付ける） */}
      <mesh position={[0, 4.0, 8.3]}>
        <boxGeometry args={[12.4, 0.7, 0.6]} />
        <meshStandardMaterial color="#77736c" roughness={0.85} />
      </mesh>
      {/* 2階の床の下（1階の奥）：閉まった店先のガラス（店名・看板なし）と壁 */}
      <mesh position={[0, 1.95, -1.2]}>
        <planeGeometry args={[12.4, 3.9]} />
        <meshStandardMaterial color="#8d887e" roughness={0.9} />
      </mesh>
      {[-4.2, 4.2].map((x) => (
        <mesh key={x} position={[x, 1.6, -1.17]}>
          <planeGeometry args={[3.2, 2.6]} />
          <meshStandardMaterial color="#1a1f26" emissive="#c9d2dc" emissiveIntensity={0.12} roughness={0.3} />
        </mesh>
      ))}
      <Escalator x={-0.75} dir={1} t={t} />
      <Escalator x={0.75} dir={-1} t={t} />
      {/* 2階の床（ロビー）。吹き抜けの縁は z=-0.8。床の厚みの箱は、床の板より少し下に（F-001） */}
      <mesh position={[0, 4.5, -6.4]} rotation={[-Math.PI / 2, 0, 0]} material={floor2} receiveShadow>
        <planeGeometry args={[24, 11.2]} />
      </mesh>
      <mesh position={[0, 4.18, -6.4]}>
        <boxGeometry args={[24, 0.6, 11.2]} />
        <meshStandardMaterial color="#8a877f" roughness={0.9} />
      </mesh>
      {/* 吹き抜けの縁のガラスの手すり（エスカレーターの左右）と、太い上の手すり */}
      {[[-4.1, 4.4], [4.1, 4.4]].map(([x, w]) => (
        <group key={x}>
          <mesh position={[x, 5.0, -0.82]} material={glass}>
            <planeGeometry args={[w, 1.0]} />
          </mesh>
          <mesh position={[x, 5.52, -0.82]} material={steel}>
            <boxGeometry args={[w, 0.07, 0.09]} />
          </mesh>
        </group>
      ))}
      {/* 2階の天井と蛍光灯 */}
      <mesh position={[0, 8.4, -6.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[24, 11.2]} />
        <meshStandardMaterial color="#d2cec6" roughness={0.95} />
      </mesh>
      <CeilingLights y={8.36} xs={[-8, -3, 2, 7]} zs={[-3.2, -8.6]} w={0.5} d={2.4} glow={1.1} />
      {/* 奥の壁（z=-12）。店の入口（x -4〜-1、高さ3m）の左右と上 */}
      <mesh position={[-8, 6.45, -12]} material={wall}><planeGeometry args={[8, 3.9]} /></mesh>
      <mesh position={[5.5, 6.45, -12]} material={wall}><planeGeometry args={[13, 3.9]} /></mesh>
      <mesh position={[-2.5, 7.95, -12]} material={wall}><planeGeometry args={[3, 0.9]} /></mesh>
      {/* 入口の濃い木の枠（看板・文字なし）と、中の暖かい光 */}
      {[-4.05, -0.95].map((x) => (
        <mesh key={x} position={[x, 6.0, -11.95]}>
          <boxGeometry args={[0.16, 3.0, 0.2]} />
          <meshStandardMaterial color="#3a2618" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[-2.5, 7.55, -11.95]}>
        <boxGeometry args={[3.26, 0.16, 0.2]} />
        <meshStandardMaterial color="#3a2618" roughness={0.7} />
      </mesh>
      {/* 店の中（入口から見える所だけ）：暗い木の壁と、暖かい光の当たる床 */}
      <mesh position={[-2.5, 6.5, -17]}>
        <planeGeometry args={[10, 4]} />
        <meshStandardMaterial color="#2a1c14" emissive="#ffb070" emissiveIntensity={0.08 * warm} roughness={0.8} />
      </mesh>
      <mesh position={[-2.5, 4.51, -14.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 5]} />
        <meshStandardMaterial color="#3a2a1e" roughness={0.8} />
      </mesh>
      {[-6, 1].map((x) => (
        <mesh key={x} position={[x + 1.0, 6.5, -14.5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[5, 4]} />
          <meshStandardMaterial color="#2c1e15" roughness={0.85} />
        </mesh>
      ))}
      <pointLight position={[-2.5, 7.6, -14.5]} intensity={45 * warm} distance={10} color="#ffb877" />
      {/* 店の中の客（入口から遠くに見えるだけ） */}
      {barCrowd
        ? [[-3.6, -14.6, 0.4], [-1.7, -15.4, -0.6], [-2.9, -16.4, 0.1], [-4.6, -16.0, 1.2]].map(([x, z, r], k) => (
            <Figure key={`bc${k}`} clip="Idle_Loop" position={[x, 4.5, z]} rotationY={r} build={CROWD_06[(k + 3) % CROWD_06.length]} glasses={false} timeOffset={k * 0.6} />
          ))
        : null}
      {/* ロビーの置き物：植木鉢2つ、ベンチ、くず入れ（文字なし） */}
      {/* 左の隅（階段とエレベーター）を映す角度の前をふさがないよう、2つとも右側に置く */}
      {[[8.6, -2.6], [9.8, -10.6]].map(([x, z]) => (
        <group key={`p${x}`} position={[x, 4.5, z]}>
          <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.45, 0.38, 0.7, 24]} /><meshStandardMaterial color="#6e6458" roughness={0.85} /></mesh>
          <mesh position={[0, 1.05, 0]}><sphereGeometry args={[0.62, 20, 14]} /><meshStandardMaterial color="#3d5a3a" roughness={0.95} /></mesh>
        </group>
      ))}
      <group position={[10.6, 4.5, -7.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.45, 0]}><boxGeometry args={[2.2, 0.08, 0.5]} /><WoodMaterial w={2.2} h={0.5} horizontal tint="#8a6a4a" /></mesh>
        {[-0.9, 0.9].map((x) => <mesh key={x} position={[x, 0.22, 0]}><boxGeometry args={[0.08, 0.44, 0.44]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} /></mesh>)}
      </group>
      <mesh position={[10.7, 4.95, -4.6]}><cylinderGeometry args={[0.25, 0.25, 0.9, 20]} /><meshStandardMaterial color="#4a4c50" roughness={0.6} /></mesh>
      {/* もう1つの出口（x=6）：金属の扉（文字なし）と押し棒、上の箱型カメラ */}
      <mesh position={[6, 5.65, -11.96]}>
        <planeGeometry args={[1.3, 2.3]} />
        <meshStandardMaterial color="#6f7377" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[6, 5.55, -11.9]}>
        <boxGeometry args={[1.1, 0.08, 0.08]} />
        <meshStandardMaterial color="#b9bcbf" roughness={0.5} metalness={0.4} />
      </mesh>
      <BoxCam position={[6.0, 7.55, -11.7]} rotY={0} tilt={0.45} s={1.3} />
      {/* 左の壁（x=-12）：階段の扉とエレベーターの扉（文字なし） */}
      <mesh position={[-12, 6.45, -6.4]} rotation={[0, Math.PI / 2, 0]} material={wall}>
        <planeGeometry args={[11.2, 3.9]} />
      </mesh>
      <mesh position={[-11.96, 5.6, -9]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.1, 2.2]} />
        <meshStandardMaterial color="#5f646a" roughness={0.6} metalness={0.25} />
      </mesh>
      <mesh position={[-11.92, 5.55, -9.35]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.06, 0.3, 0.06]} />
        <meshStandardMaterial color="#b9bcbf" roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[-11.95, 5.75, -5]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.9, 2.5]} />
        <meshStandardMaterial color="#5a5a58" roughness={0.6} />
      </mesh>
      {[-0.45, 0.45].map((dz) => (
        <mesh key={dz} position={[-11.92, 5.65, -5 + dz]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.86, 2.3]} />
          <meshStandardMaterial color="#a4a7aa" roughness={0.45} metalness={0.45} />
        </mesh>
      ))}
      <mesh position={[-11.93, 5.7, -3.7]} rotation={[0, Math.PI / 2, 0]}>
        <boxGeometry args={[0.04, 0.22, 0.1]} />
        <meshStandardMaterial color="#c2c4c6" roughness={0.5} metalness={0.4} />
      </mesh>
      {/* 右の壁（x=12） */}
      <mesh position={[12, 6.45, -6.4]} rotation={[0, -Math.PI / 2, 0]} material={wall}>
        <planeGeometry args={[11.2, 3.9]} />
      </mesh>
      {/* 防犯カメラ：エスカレーターの上り口を見るドーム型と、乗り口の梁の箱型 */}
      <DomeCam position={[1.6, 8.38, -2.6]} />
      <BoxCam position={[0, 3.55, 8.0]} rotY={Math.PI} tilt={-0.05} s={1.3} />
      {/* 光：蛍光灯の白い光（点光源で床と壁を照らす）。店の暖かい光は入口の中だけ */}
      {[[-6, -4], [3, -4], [-3, -9], [6, -9]].map(([x, z]) => (
        <pointLight key={`${x}${z}`} position={[x, 8.0, z]} intensity={28} distance={13} color="#eef3ff" />
      ))}
      {[[0, 3.5], [0, 10.5]].map(([x, z]) => (
        <pointLight key={`a${z}`} position={[x, 8.2, z]} intensity={34} distance={14} color="#eef3ff" />
      ))}
      {children}
    </group>
  );
};

/** 場面の時刻（秒）とカメラの組 */
const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};

const INSIDE = { fog: 0.0015, exposure: 1.0, bg: "#0c1019", hemi: ["#dfe6f2", "#4a4540", 1.1] as [string, string, number] };

export const InsertGatewayEscalator011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const t = useT();
  const cams: Record<string, [CamKey, CamKey]> = {
    // 下から見上げる（人物は遠ざかる）
    a: [{ pos: [-3.0, 1.55, 12.2], target: [-0.7, 3.4, 0.5], fov: 40 }, { pos: [-2.85, 1.55, 11.8], target: [-0.7, 3.5, 0.5], fov: 39.5 }],
    // 2階の上り口から見下ろす（人物は乗り口から半分まで）
    g: [{ pos: [-0.75, 7.6, -2.8], target: [-0.75, 0.6, 7.2], fov: 40 }, { pos: [-0.75, 7.58, -2.7], target: [-0.75, 0.6, 7.2], fov: 39.6 }],
    // 1階の横から、下りのエスカレーター
    e: [{ pos: [5.2, 1.7, 11.0], target: [0.4, 2.8, 2.2], fov: 42 }, { pos: [5.0, 1.7, 10.7], target: [0.4, 2.8, 2.2], fov: 41.5 }],
    // 2階から、下りていく2人（遠ざかる）
    f: [{ pos: [0.75, 7.6, -2.8], target: [0.75, 0.6, 7.2], fov: 40 }, { pos: [0.75, 7.58, -2.7], target: [0.75, 0.6, 7.2], fov: 39.6 }],
    l: [{ pos: [-4.6, 2.0, 11.2], target: [0.2, 2.8, 2.6], fov: 42 }, { pos: [-4.4, 2.0, 10.9], target: [0.2, 2.8, 2.6], fov: 41.5 }],
    n: [{ pos: [2.2, 1.55, 13.2], target: [0, 2.7, 7.2], fov: 44 }, { pos: [2.05, 1.55, 12.9], target: [0, 2.75, 7.2], fov: 43.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const people = (() => {
    if (variant === "a") {
      return [
        <Rider key="1" x={-0.75} s0={1.6} dir={1} build={SHAFFER_06} tall />,
        <Rider key="2" x={-0.75} s0={0.6} dir={1} build={CROWD_06[0]} offset={0.7} />,
        <Rider key="3" x={-0.75} s0={2.7} dir={1} build={CROWD_06[2]} offset={1.4} />,
      ];
    }
    if (variant === "g") {
      return [
        <Rider key="1" x={-0.75} s0={-0.6} dir={1} build={SHAFFER_06} tall />,
        <Rider key="2" x={-0.75} s0={-1.6} dir={1} build={CROWD_06[0]} offset={0.7} />,
        <Rider key="3" x={-0.75} s0={0.4} dir={1} build={CROWD_06[2]} offset={1.4} />,
      ];
    }
    if (variant === "e") {
      return [0, 1, 2, 3, 4].map((k) => <Rider key={k} x={0.75} s0={8.6 - k * 1.5} dir={-1} build={CROWD_06[(k + 1) % CROWD_06.length]} offset={k * 0.5} />);
    }
    if (variant === "f") {
      return [
        <Rider key="1" x={0.75} s0={6.4} dir={-1} build={CROWD_06[0]} />,
        <Rider key="2" x={0.75} s0={7.4} dir={-1} build={CROWD_06[2]} offset={0.9} />,
      ];
    }
    return [];
  })();
  return (
    <Stage fog={INSIDE.fog} exposure={INSIDE.exposure} bg={INSIDE.bg} hemi={INSIDE.hemi} bloom={0}>
      <Cam006 from={from} to={to} near={0.05} far={80} />
      <GatewayInterior t={t} barLit={variant === "l" ? 0.4 : 1}>{people}</GatewayInterior>
    </Stage>
  );
};

/** ロビーで歩く人（start 秒から歩き出す。それまでは立ったまま）。from→to の向きに歩く */
const Walker: React.FC<{ from: V3; to: V3; start: number; speed?: number; build: Build; tall?: boolean; offset?: number; t: number }> = ({ from, to, start, speed = 1.1, build, tall = false, offset = 0, t }) => {
  const dx = to[0] - from[0], dz = to[2] - from[2];
  const len = Math.hypot(dx, dz);
  const rot = Math.atan2(dx, dz);
  const walking = t >= start;
  const path = (tt: number): V3 => {
    const d = Math.min(len, Math.max(0, tt - start) * speed);
    return [from[0] + (dx / len) * d, from[1], from[2] + (dz / len) * d];
  };
  const clip = walking && t < start + len / speed ? "Walk_Loop" : "Idle_Loop";
  return tall ? (
    <Shaffer clip={clip} position={path(0)} path={path} rotationY={rot} timeOffset={offset} build={build} />
  ) : (
    <Figure clip={clip} position={path(0)} path={path} rotationY={rot} timeOffset={offset} build={build} glasses={false} />
  );
};

export const InsertGatewayLobby011: React.FC<SceneProps> = ({ variant = "b" }) => {
  const t = useT();
  const F = 4.5; // 2階の床
  const cams: Record<string, [CamKey, CamKey]> = {
    // 目の高さ（防犯カメラの高さにしない）。人物まで約11m
    b: [{ pos: [5.2, 6.2, -1.8], target: [-2.4, 5.4, -10.4], fov: 34 }, { pos: [5.0, 6.2, -2.0], target: [-2.4, 5.4, -10.4], fov: 33.6 }],
    c: [{ pos: [3.4, 7.15, -0.6], target: [1.6, 8.2, -2.6], fov: 32 }, { pos: [3.3, 7.17, -0.7], target: [1.6, 8.2, -2.6], fov: 31.6 }],
    // 横から（人物まで約8m）
    h: [{ pos: [-10.2, 6.1, -4.6], target: [-2.0, 5.3, -10.8], fov: 36 }, { pos: [-10.0, 6.1, -4.8], target: [-2.0, 5.3, -10.8], fov: 35.6 }],
    i: [{ pos: [1.8, 5.9, -5.0], target: [-2.6, 4.9, -11.6], fov: 38 }, { pos: [1.7, 5.88, -5.2], target: [-2.6, 4.9, -11.6], fov: 37.6 }],
    j: [{ pos: [-4.2, 6.1, -2.6], target: [-11.8, 5.6, -7.2], fov: 38 }, { pos: [-4.4, 6.1, -2.75], target: [-11.8, 5.6, -7.2], fov: 37.6 }],
    k: [{ pos: [-0.3, 6.2, -2.4], target: [-1.6, 5.5, -9.0], fov: 36 }, { pos: [-0.35, 6.2, -2.6], target: [-1.6, 5.5, -9.0], fov: 35.6 }],
    l: [{ pos: [7.0, 6.5, -1.4], target: [-3.0, 5.0, -10.4], fov: 40 }, { pos: [6.8, 6.48, -1.6], target: [-3.0, 5.0, -10.4], fov: 39.6 }],
    m: [{ pos: [2.4, 6.0, -5.6], target: [6.0, 6.3, -11.8], fov: 36 }, { pos: [2.5, 6.0, -5.75], target: [6.0, 6.3, -11.8], fov: 35.6 }],
    n: [{ pos: [9.0, 6.4, -3.4], target: [-1.2, 5.2, -9.2], fov: 38 }, { pos: [8.8, 6.4, -3.6], target: [-1.2, 5.2, -9.2], fov: 37.6 }],
  };
  const [from, to] = cams[variant] ?? cams.b;
  const people = (() => {
    switch (variant) {
      case "b":
        return [
          <Shaffer key="s" clip="Idle_Loop" position={[-1.6, F, -10.0]} rotationY={-2.2} />,
          <Figure key="w1" clip="Idle_Loop" position={[-3.0, F, -10.6]} rotationY={0.9} build={CROWD_06[2]} glasses={false} timeOffset={0.8} />,
          <Figure key="w2" clip="Idle_Loop" position={[-2.7, F, -11.3]} rotationY={0.7} build={CROWD_06[4]} glasses={false} timeOffset={1.9} />,
        ];
      case "h":
        return [
          <Walker key="s" t={t} from={[-1.2, F, -9.8]} to={[-2.4, F, -13.2]} start={3.2} speed={0.9} build={SHAFFER_06} tall />,
          <Figure key="w1" clip="Idle_Loop" position={[-3.6, F, -9.6]} rotationY={1.4} build={CROWD_06[2]} glasses={false} timeOffset={0.8} />,
          <Figure key="w2" clip="Idle_Loop" position={[-3.8, F, -10.4]} rotationY={1.2} build={CROWD_06[4]} glasses={false} timeOffset={1.9} />,
        ];
      case "k":
        return [<Shaffer key="s" clip="Idle_Loop" position={[-1.6, F, -8.4]} rotationY={Math.PI + 0.15} />];
      case "n":
        return [0, 1, 2, 3, 4].map((k) => (
          // 出口へ向かう客。画面の左の端（カメラの近く）まで来ると脚の振りがチラつく（2026-11-29 の検査で6コマ）ので、ロビーの真ん中で止まる長さにする
          <Walker key={k} t={t} from={[-2.5 + (k % 2) * 0.6, F, -11.6 + k * 0.2]} to={[-0.6 + (k % 2) * 0.3, F, -6.8 + k * 0.3]} start={k * 1.1} speed={0.8} build={CROWD_06[k % CROWD_06.length]} offset={k * 0.4} />
        ));
      default:
        return [];
    }
  })();
  return (
    <Stage fog={INSIDE.fog} exposure={INSIDE.exposure} bg={INSIDE.bg} hemi={INSIDE.hemi} bloom={0}>
      <Cam006 from={from} to={to} near={0.05} far={80} />
      <GatewayInterior t={t} barLit={variant === "l" ? 0.35 : 1} barCrowd={["b", "h", "k", "n", "m"].includes(variant)}>{people}</GatewayInterior>
    </Stage>
  );
};

/* ======================================================================
 * 店の中（暖かい光、暗い木の壁、カウンター、客のシルエット）。床 y=0、入口は z=0（x -1.5〜1.5）、その向こうに明るいロビー
 * ====================================================================== */

const BarRoom: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -5]} receiveShadow>
      <planeGeometry args={[16, 10]} />
      <meshStandardMaterial color="#3b2b1f" roughness={0.75} />
    </mesh>
    {/* 壁（暗い木の板）。入口の左右と上 */}
    <mesh position={[0, 2.2, -10]}><planeGeometry args={[16, 4.4]} /><WoodMaterial w={16} h={4.4} tint="#6b4a34" /></mesh>
    {[-8, 8].map((x) => (
      <mesh key={x} position={[x, 2.2, -5]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[10, 4.4]} /><WoodMaterial w={10} h={4.4} tint="#6b4a34" /></mesh>
    ))}
    <mesh position={[-4.75, 2.2, 0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[6.5, 4.4]} /><WoodMaterial w={6.5} h={4.4} tint="#5e4230" /></mesh>
    <mesh position={[4.75, 2.2, 0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[6.5, 4.4]} /><WoodMaterial w={6.5} h={4.4} tint="#5e4230" /></mesh>
    <mesh position={[0, 3.7, 0]} rotation={[0, Math.PI, 0]}><planeGeometry args={[3, 1.4]} /><WoodMaterial w={3} h={1.4} tint="#5e4230" /></mesh>
    <mesh position={[0, 4.4, -5]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[16, 10]} />
      <meshStandardMaterial color="#1c1410" roughness={0.95} />
    </mesh>
    {/* カウンター（奥）と後ろの棚（物は形だけ。瓶・銘柄は描かない） */}
    <mesh position={[0, 0.55, -8.2]}>
      <boxGeometry args={[9, 1.1, 0.8]} />
      <WoodMaterial w={9} h={1.1} horizontal tint="#4a3020" />
    </mesh>
    <mesh position={[0, 1.13, -8.2]}>
      <boxGeometry args={[9.2, 0.07, 0.95]} />
      <meshStandardMaterial color="#24170f" roughness={0.5} />
    </mesh>
    {[1.5, 2.2].map((y) => (
      <mesh key={y} position={[0, y, -9.8]}>
        <boxGeometry args={[8, 0.06, 0.35]} />
        <meshStandardMaterial color="#3a2618" roughness={0.6} />
      </mesh>
    ))}
    {/* 背の高い丸テーブル */}
    {[[-4.5, -3.5], [3.8, -4.2], [-1.0, -5.6], [5.6, -1.8]].map(([x, z]) => (
      <group key={`${x}${z}`} position={[x, 0, z]}>
        <mesh position={[0, 0.52, 0]}><cylinderGeometry args={[0.06, 0.06, 1.04, 12]} /><meshStandardMaterial color="#1a1512" roughness={0.6} /></mesh>
        <mesh position={[0, 1.05, 0]}><cylinderGeometry args={[0.38, 0.38, 0.05, 24]} /><meshStandardMaterial color="#3a2618" roughness={0.6} /></mesh>
      </group>
    ))}
    {/* つり下げの暖かい灯り（小さく暗めに。にじませない） */}
    {[-5, -1.7, 1.7, 5].map((x) => (
      <group key={x} position={[x, 3.3, -5.5]}>
        <mesh position={[0, 0.55, 0]}><cylinderGeometry args={[0.03, 0.03, 1.1, 8]} /><meshStandardMaterial color="#111" /></mesh>
        <mesh><sphereGeometry args={[0.16, 16, 12]} /><meshStandardMaterial color="#3a2a1a" emissive="#ffb46a" emissiveIntensity={0.9} /></mesh>
        <pointLight intensity={30} distance={9} color="#ffb877" />
      </group>
    ))}
    {/* 入口の向こう：明るいロビー（蛍光灯の白い光） */}
    <mesh position={[0, 2.0, 5]} rotation={[0, Math.PI, 0]}>
      <planeGeometry args={[12, 6]} />
      <meshStandardMaterial color="#c9ced6" emissive="#dde4ee" emissiveIntensity={0.55} />
    </mesh>
    <mesh position={[0, 0.01, 2.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[6, 5]} />
      <meshStandardMaterial color="#c7c2b8" roughness={0.7} />
    </mesh>
    <pointLight position={[0, 3.6, 2.5]} intensity={16} distance={8} color="#eef3ff" />
  </group>
);

export const InsertBarInside011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [6.4, 1.75, -0.9], target: [-2.0, 1.3, -6.8], fov: 40 }, { pos: [6.2, 1.75, -1.1], target: [-2.0, 1.3, -6.8], fov: 39.6 }],
    b: [{ pos: [1.0, 1.6, -7.6], target: [0, 1.6, 1.5], fov: 40 }, { pos: [0.95, 1.6, -7.3], target: [0, 1.6, 1.5], fov: 39.6 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const crowd: [number, number, number][] = variant === "a"
    ? [[-4.0, -3.0, 0.6], [-4.9, -3.9, 2.4], [-1.4, -5.0, -0.4], [-0.6, -6.1, 2.9], [3.4, -3.7, -2.4], [4.2, -4.6, 0.8], [-2.8, -7.3, 0.2], [1.2, -7.2, 0.1], [2.4, -2.4, -1.2]]
    : [[-1.3, -1.1, 0.2], [1.4, -0.9, -0.3], [-4.0, -4.0, 1.2], [3.6, -4.4, -1.4]];
  return (
    <Stage fog={0.008} exposure={1.25} bg="#120c08" hemi={["#9a7458", "#2a1a10", 1.7]} bloom={0}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      <BarRoom />
      {crowd.map(([x, z, r], k) => (
        <Figure key={k} clip="Idle_Loop" position={[x, 0, z]} rotationY={r} build={CROWD_06[k % CROWD_06.length]} glasses={false} timeOffset={k * 0.37} />
      ))}
    </Stage>
  );
};

/* ======================================================================
 * 1階の業務用の扉と工事中の区画。廊下は z 0〜2.4（蛍光灯）、扉は z=0（x=0）。区画は z -14〜0、x -8〜8。通りへの扉は x=7.95（z=-11）
 * ====================================================================== */

const WorkLight: React.FC<{ position: V3; rotY?: number; intensity?: number }> = ({ position, rotY = 0, intensity = 26 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* 三脚（太め）と灯具 */}
    {[0, 2.1, 4.2].map((a) => (
      <mesh key={a} position={[Math.sin(a) * 0.22, 0.7, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3]}>
        <cylinderGeometry args={[0.035, 0.035, 1.45, 8]} />
        <meshStandardMaterial color="#c9a227" roughness={0.6} />
      </mesh>
    ))}
    <mesh position={[0, 1.5, 0]}>
      <boxGeometry args={[0.36, 0.28, 0.16]} />
      <meshStandardMaterial color="#c9a227" roughness={0.6} />
    </mesh>
    <mesh position={[0, 1.5, 0.085]}>
      <planeGeometry args={[0.3, 0.22]} />
      <meshStandardMaterial color="#000" emissive="#fff1d6" emissiveIntensity={1.3} />
    </mesh>
    <spotLight position={[0, 1.5, 0.2]} target-position={[0, 0.4, 3]} angle={0.9} penumbra={0.6} intensity={intensity * 2.2} distance={14} color="#fff0d8" />
    <pointLight position={[0, 1.5, 0.4]} intensity={intensity * 0.35} distance={6} color="#fff0d8" />
  </group>
);

const Construction: React.FC<{ hallLit?: boolean }> = ({ hallLit = true }) => {
  const conc = useMemo(() => new THREE.MeshStandardMaterial({ map: tiled(concreteTex(), 4, 4), roughness: 0.92 }), []);
  const hallFloor = useMemo(() => new THREE.MeshStandardMaterial({ map: tiled(terrazzoTexture(), 4, 1), roughness: 0.75, color: "#d6d1c7" }), []);
  return (
    <group>
      {/* 廊下（z 0〜2.4）：床・天井の蛍光灯・壁 */}
      <mesh position={[0, 0, 1.2]} rotation={[-Math.PI / 2, 0, 0]} material={hallFloor}><planeGeometry args={[16, 2.4]} /></mesh>
      <mesh position={[0, 1.5, 2.4]} rotation={[0, Math.PI, 0]}><planeGeometry args={[16, 3]} /><meshStandardMaterial color="#c4bfb4" roughness={0.9} /></mesh>
      <mesh position={[0, 3.0, 1.2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[16, 2.4]} /><meshStandardMaterial color="#d2cec6" roughness={0.95} /></mesh>
      <CeilingLights y={2.97} xs={[-4, 0, 4]} zs={[1.2]} w={0.4} d={1.6} glow={hallLit ? 1.0 : 0.2} />
      {/* 廊下の両端の壁（突き当たりが暗い穴に見えないように） */}
      {[-8, 8].map((x) => (
        <mesh key={x} position={[x, 1.5, 1.2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}><planeGeometry args={[2.4, 3]} /><meshStandardMaterial color="#b8b3a8" roughness={0.9} /></mesh>
      ))}
      {hallLit ? [-4, 0, 4].map((x) => <pointLight key={x} position={[x, 2.7, 1.2]} intensity={7} distance={6} color="#eef3ff" />) : null}
      {/* 廊下と区画の間の壁（z=0）。扉の左右と上。廊下側と区画側の2面 */}
      {[1, -1].map((side) => (
        <group key={side} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
          <mesh position={[-4.25 * side, 1.5, 0.01 * side]}><planeGeometry args={[7.5, 3]} /><meshStandardMaterial color={side === 1 ? "#c4bfb4" : "#8a857c"} roughness={0.9} /></mesh>
          <mesh position={[4.25 * side, 1.5, 0.01 * side]}><planeGeometry args={[7.5, 3]} /><meshStandardMaterial color={side === 1 ? "#c4bfb4" : "#8a857c"} roughness={0.9} /></mesh>
          <mesh position={[0, 2.6, 0.01 * side]}><planeGeometry args={[2, 0.8]} /><meshStandardMaterial color={side === 1 ? "#c4bfb4" : "#8a857c"} roughness={0.9} /></mesh>
        </group>
      ))}
      {/* 業務用の扉（灰色の金属。文字なし）。扉の下のすき間 3cm から廊下の明かりがもれる */}
      <mesh position={[0, 1.12, 0.03]}><planeGeometry args={[1.0, 2.18]} /><meshStandardMaterial color="#6d7175" roughness={0.6} metalness={0.25} /></mesh>
      <mesh position={[0, 1.12, -0.03]} rotation={[0, Math.PI, 0]}><planeGeometry args={[1.0, 2.18]} /><meshStandardMaterial color="#5c6064" roughness={0.6} metalness={0.25} /></mesh>
      <mesh position={[0.35, 1.0, 0.07]}><boxGeometry args={[0.06, 0.2, 0.06]} /><meshStandardMaterial color="#b9bcbf" roughness={0.5} metalness={0.4} /></mesh>
      {[0.55, -0.55].map((x) => <mesh key={x} position={[x, 1.1, 0]}><boxGeometry args={[0.1, 2.3, 0.14]} /><meshStandardMaterial color="#4a4d50" roughness={0.6} /></mesh>)}
      <mesh position={[0, 0.015, -0.12]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.0, 0.5]} />
        <meshStandardMaterial color="#000" emissive="#e8eef8" emissiveIntensity={hallLit ? 0.25 : 0} transparent opacity={0.85} depthWrite={false} />
      </mesh>
      {/* 工事中の区画（z -14〜0）：コンクリートの床、合板の仮の壁、むき出しの天井 */}
      <mesh position={[0, 0, -7]} rotation={[-Math.PI / 2, 0, 0]} material={conc} receiveShadow><planeGeometry args={[16, 14]} /></mesh>
      <mesh position={[0, 4.2, -7]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[16, 14]} /><meshStandardMaterial color="#3e3d3a" roughness={0.95} /></mesh>
      <mesh position={[-8, 2.1, -7]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[14, 4.2]} /><WoodMaterial w={14} h={4.2} tint="#c4a27a" /></mesh>
      <mesh position={[0, 2.1, -14]}><planeGeometry args={[16, 4.2]} /><BrickMaterial w={16} h={4.2} tint="#a4826c" /></mesh>
      <mesh position={[8, 2.1, -7]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[14, 4.2]} /><meshStandardMaterial color="#77746d" roughness={0.9} /></mesh>
      {/* 合板の仕切り（途中まで）と、立てかけた板・資材・バケツ */}
      <mesh position={[-3.5, 1.3, -6.5]} rotation={[0, 0.3, 0]}><boxGeometry args={[4.5, 2.6, 0.04]} /><WoodMaterial w={4.5} h={2.6} tint="#c9a77d" /></mesh>
      {[0, 1, 2, 3].map((k) => (
        <mesh key={k} position={[2.6 + k * 0.05, 0.08 + k * 0.08, -4.2]} rotation={[0, 0.1, 0]}>
          <boxGeometry args={[2.4, 0.07, 1.2]} />
          <WoodMaterial w={2.4} h={1.2} horizontal tint="#c9a77d" />
        </mesh>
      ))}
      {[[4.8, -8.0], [5.2, -8.4], [-5.4, -10.5]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.22, z]}><cylinderGeometry args={[0.16, 0.14, 0.44, 16]} /><meshStandardMaterial color="#d3d0c8" roughness={0.7} /></mesh>
      ))}
      <mesh position={[-1.2, 0.35, -10.6]}><boxGeometry args={[1.6, 0.7, 0.9]} /><meshStandardMaterial color="#5a5248" roughness={0.9} /></mesh>
      {/* 工事用の仮のエレベーター（金属の箱と枠。網は描かない） */}
      <group position={[5.6, 0, -12.2]}>
        <mesh position={[0, 1.35, 0]}><boxGeometry args={[2.0, 2.7, 1.6]} /><meshStandardMaterial color="#6a6f73" roughness={0.65} metalness={0.25} /></mesh>
        <mesh position={[0, 1.2, 0.81]}><planeGeometry args={[1.5, 2.2]} /><meshStandardMaterial color="#2a2d30" roughness={0.6} /></mesh>
        {[-1.05, 1.05].map((x) => <mesh key={x} position={[x, 2.1, 0]}><boxGeometry args={[0.12, 4.2, 0.12]} /><meshStandardMaterial color="#9b8a2c" roughness={0.7} /></mesh>)}
      </group>
      {/* 通りへ出る扉（右の壁 x=8、z=-11）：金属の扉と押し棒、小さな窓に外の灯り */}
      <group position={[7.96, 0, -10.5]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 1.12, 0]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#6a6458" roughness={0.6} metalness={0.2} /></mesh>
        <mesh position={[0, 1.65, 0.01]}><planeGeometry args={[0.3, 0.42]} /><meshStandardMaterial color="#000" emissive="#ffc58a" emissiveIntensity={0.35} /></mesh>
        <mesh position={[0, 1.0, 0.05]}><boxGeometry args={[0.95, 0.07, 0.07]} /><meshStandardMaterial color="#b9bcbf" roughness={0.5} metalness={0.4} /></mesh>
        {[0.62, -0.62].map((x) => <mesh key={x} position={[x, 1.12, 0]}><boxGeometry args={[0.12, 2.36, 0.14]} /><meshStandardMaterial color="#3e3b36" roughness={0.6} /></mesh>)}
      </group>
    </group>
  );
};

/** 夜明けの外：ビルの裏の壁と、工事現場の通りへの扉（閉じている）、仮囲い */
const ConstructionOutside: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#3a3c40" roughness={0.85} /></mesh>
    <mesh position={[0, 4, 0]}><planeGeometry args={[30, 8]} /><BrickMaterial w={30} h={8} tint="#b08c76" /></mesh>
    <mesh position={[0, 1.12, 0.03]}><planeGeometry args={[1.1, 2.2]} /><meshStandardMaterial color="#6a6458" roughness={0.6} metalness={0.2} /></mesh>
    {[0.62, -0.62].map((x) => <mesh key={x} position={[x, 1.12, 0.04]}><boxGeometry args={[0.12, 2.36, 0.1]} /><meshStandardMaterial color="#3e3b36" roughness={0.6} /></mesh>)}
    <mesh position={[0, 2.4, 0.05]}><boxGeometry args={[1.4, 0.12, 0.1]} /><meshStandardMaterial color="#3e3b36" roughness={0.6} /></mesh>
    {/* 仮囲い（合板の塀。文字なし） */}
    <mesh position={[-6.5, 1.2, 2.2]} rotation={[0, 0.05, 0]}><boxGeometry args={[8, 2.4, 0.05]} /><WoodMaterial w={8} h={2.4} tint="#c4a27a" /></mesh>
    <mesh position={[7.5, 1.2, 2.6]} rotation={[0, -0.08, 0]}><boxGeometry args={[7, 2.4, 0.05]} /><WoodMaterial w={7} h={2.4} tint="#c4a27a" /></mesh>
    <mesh position={[0, 6.8, 0.02]}><planeGeometry args={[30, 0.4]} /><meshStandardMaterial color="#5a5650" roughness={0.9} /></mesh>
  </group>
);

export const InsertConstruction011: React.FC<SceneProps> = ({ variant = "b" }) => {
  if (variant === "f") {
    return (
      <Stage fog={0.006} exposure={1.2} bg="#8a9ab0" hemi={["#c8d3e6", "#4a4540", 2.4]} bloom={0}>
        <Cam006 from={{ pos: [-4.4, 1.6, 7.0], target: [0, 1.4, 0], fov: 38 }} to={{ pos: [-4.2, 1.6, 6.7], target: [0, 1.4, 0], fov: 37.6 }} near={0.05} far={120} />
        <directionalLight position={[-8, 14, 22]} intensity={1.8} color="#f0e0d2" />
        <ConstructionOutside />
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-3.4, 1.6, 2.0], target: [0.2, 1.2, -0.1], fov: 40 }, { pos: [-3.3, 1.6, 1.95], target: [0.2, 1.2, -0.1], fov: 39.6 }],
    b: [{ pos: [-6.4, 1.75, -1.2], target: [2.4, 1.0, -9.4], fov: 42 }, { pos: [-6.2, 1.75, -1.4], target: [2.4, 1.0, -9.4], fov: 41.6 }],
    d: [{ pos: [2.2, 1.6, -7.6], target: [7.9, 1.3, -10.5], fov: 40 }, { pos: [2.35, 1.6, -7.75], target: [7.9, 1.3, -10.5], fov: 39.6 }],
    e: [{ pos: [1.6, 1.3, -4.6], target: [0, 0.9, 0], fov: 40 }, { pos: [1.55, 1.3, -4.45], target: [0, 0.9, 0], fov: 39.6 }],
  };
  const [from, to] = cams[variant] ?? cams.b;
  const dark = variant === "e";
  return (
    <Stage fog={0.012} exposure={dark ? 1.25 : 1.1} bg="#0c0d10" hemi={dark ? ["#5a6070", "#1a1612", 0.9] : ["#8a8a90", "#1e1a14", 0.9]} bloom={0.3}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      <Construction hallLit />
      {/* 作業灯（区画の中。光は暖かい白。赤は使わない） */}
      <WorkLight position={[-1.8, 0, -3.0]} rotY={-2.6} intensity={dark ? 7 : 22} />
      <WorkLight position={[4.4, 0, -12.9]} rotY={1.05} intensity={dark ? 6 : 22} />
    </Stage>
  );
};

/* ======================================================================
 * 模式図（gateway_model）
 *   ビルを淡い板と箱で描き、カメラの見る範囲を薄い青の錐、映らない道を赤で示す。地面は暗い。
 *   ビルの前（+z）がハイ・ストリート。1階 y=0、2階 y=4.5、屋根 y=9。間取りは報道の説明からの目安
 * ====================================================================== */

const BLUE = "#5aa7e6";
const RED = "#e0504a";

/** 模式図の配置（ここを変えたら、文字の位置 LABELS も合わせる） */
const M = {
  bar: { x0: -17, x1: -4, z0: -14, z1: -5 },          // 2階の店
  lobby: { x0: -17, x1: 8, z0: -5, z1: 2 },           // 2階のロビー
  escX: 2.5, escBot: 9, escTop: 1.0,                  // エスカレーター（1階の通り側 → 2階のロビー）
  exit1: [-9, 4.5, -5] as V3,                         // 店の出口1（ロビーへ）
  exit2: [-4, 4.5, -10] as V3,                        // 店の出口2（店の右の壁）
  stairs: [-14.5, 0, -2] as V3,                       // 店の外の階段（2階→1階）
  elev: [-11.2, 0, 0.6] as V3,                        // 店の外のエレベーター
  service: [-2, 0, -9] as V3,                         // 1階の業務用の出口
  zone: { x0: -2, x1: 16, z0: -15, z1: -4 },          // 1階の工事中の区画
  street: [16, 0, -9] as V3,                          // 工事現場の通りへの扉
  freight: [11, 0, -12.5] as V3,                      // 工事用の仮のエレベーター
};

/** 赤い道（1階）：階段の下 → 廊下 → 業務用の出口 → 工事中の区画 → 通りへの扉 */
const ROUTE: V3[] = [[-14.5, 0.6, -2.2], [-14.5, 0.6, -9], [-2, 0.6, -9], [7, 0.6, -9.5], [16, 0.6, -9]];

const tubeAlong = (pts: V3[], r: number) => {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, "catmullrom", 0.05);
  return new THREE.TubeGeometry(curve, 160, r, 10, false);
};

/** カメラの見る範囲（頂点がカメラ、底が見ている所の円錐。薄い青、深さを書かない） */
const ViewCone: React.FC<{ from: V3; to: V3; r: number; o: number }> = ({ from, to, r, o }) => {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const l = dir.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir.clone().normalize());
    return { pos: a.clone().add(dir.multiplyScalar(0.5)), quat: q, len: l };
  }, [from, to]);
  return (
    <group>
      <mesh position={pos} quaternion={quat}>
        <coneGeometry args={[r, len, 40, 1, true]} />
        <meshBasicMaterial color={BLUE} transparent opacity={0.2 * o} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={from}>
        <boxGeometry args={[0.7, 0.5, 0.7]} />
        <meshStandardMaterial color="#e8e6df" emissive={BLUE} emissiveIntensity={0.35 * o} />
      </mesh>
    </group>
  );
};

const Slab: React.FC<{ x0: number; x1: number; z0: number; z1: number; y: number; color: string; opacity?: number; th?: number }> = ({ x0, x1, z0, z1, y, color, opacity = 1, th = 0.3 }) => (
  <mesh position={[(x0 + x1) / 2, y - th / 2, (z0 + z1) / 2]}>
    <boxGeometry args={[x1 - x0, th, z1 - z0]} />
    <meshStandardMaterial color={color} roughness={0.9} transparent={opacity < 1} opacity={opacity} depthWrite={opacity >= 1} />
  </mesh>
);

/** 模式図の3Dの中身。show：何を見せるか（0〜1 の濃さ） */
type ModelShow = { walls: number; blueEsc: number; blueExits: number; redStairs: number; redRoute: number; redFreight: number; zone: number; blueOnlyFade: number };
const ModelBuilding: React.FC<{ s: ModelShow }> = ({ s }) => {
  const route = useMemo(() => tubeAlong(ROUTE, 0.42), []);
  const hatch = useMemo(() => new THREE.MeshStandardMaterial({ map: tiled(hatchTex(), 6, 4), roughness: 0.9, transparent: true, opacity: 0.95 }), []);
  const escLen = Math.hypot(4.5, M.escBot - M.escTop);
  const escAng = Math.atan2(4.5, M.escBot - M.escTop);
  const blueAll = 1 - s.blueOnlyFade;
  return (
    <group>
      {/* 地面と通り（前） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial color="#26292e" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, 16]}>
        <planeGeometry args={[90, 10]} />
        <meshStandardMaterial color="#4b4e54" roughness={1} />
      </mesh>
      {/* 1階の床、2階の床（ロビー・店）。屋根は描かない（断面） */}
      <Slab x0={-18} x1={17} z0={-15.5} z1={10} y={0.05} color="#8d8a84" th={0.1} />
      {/* 2階の床は半透明（下の1階の廊下と赤い道が透けて見えるように） */}
      <Slab x0={M.lobby.x0} x1={M.lobby.x1} z0={M.lobby.z0} z1={M.lobby.z1} y={4.5} color="#c4bfb4" opacity={0.5} />
      <Slab x0={M.bar.x0} x1={M.bar.x1} z0={M.bar.z0} z1={M.bar.z1} y={4.5} color="#b8a68c" opacity={0.55} />
      {/* 店の壁（低い壁で部屋の形だけ）。出口は2つの白い枠 */}
      {[
        [M.bar.x0, M.bar.z0, M.bar.x1, M.bar.z0], [M.bar.x0, M.bar.z0, M.bar.x0, M.bar.z1],
        [M.bar.x1, M.bar.z0, M.bar.x1, -11.2], [M.bar.x1, -8.8, M.bar.x1, M.bar.z1],
        [M.bar.x0, M.bar.z1, -10.2, M.bar.z1], [-7.8, M.bar.z1, M.bar.x1, M.bar.z1],
      ].map(([ax, az, bx, bz], k) => (
        <mesh key={k} position={[(ax + bx) / 2, 4.5 + 0.9, (az + bz) / 2]}>
          <boxGeometry args={[Math.max(0.3, Math.abs(bx - ax)), 1.8, Math.max(0.3, Math.abs(bz - az))]} />
          <meshStandardMaterial color="#c79d6e" roughness={0.9} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      ))}
      {/* 外壁（a でゆっくり薄くなる） */}
      {s.walls > 0.02 ? (
        <group>
          {[[0, 4.5, 10, 35, 9, 0.3], [0, 4.5, -15.5, 35, 9, 0.3], [-18, 4.5, -2.75, 0.3, 9, 25.5], [17, 4.5, -2.75, 0.3, 9, 25.5]].map(([x, y, z, w, h, d], k) => (
            <mesh key={k} position={[x, y, z]}>
              <boxGeometry args={[w, h, d]} />
              <meshStandardMaterial color="#9a8f82" roughness={0.9} transparent opacity={0.85 * s.walls} depthWrite={false} />
            </mesh>
          ))}
          <mesh position={[-0.5, 9.0, -2.75]}>
            <boxGeometry args={[35, 0.3, 25.5]} />
            <meshStandardMaterial color="#8a8278" roughness={0.9} transparent opacity={0.85 * s.walls} depthWrite={false} />
          </mesh>
        </group>
      ) : null}
      {/* エスカレーター（通り側の1階 → 2階のロビー） */}
      <mesh position={[M.escX, 2.25, (M.escBot + M.escTop) / 2]} rotation={[escAng, 0, 0]}>
        <boxGeometry args={[2.4, 0.5, escLen]} />
        <meshStandardMaterial color="#c9c4b8" roughness={0.8} emissive={BLUE} emissiveIntensity={0.55 * s.blueEsc} />
      </mesh>
      {/* 1階の工事中の区画（暗い縞） */}
      <mesh position={[(M.zone.x0 + M.zone.x1) / 2, 0.12, (M.zone.z0 + M.zone.z1) / 2]} rotation={[-Math.PI / 2, 0, 0]} material={hatch}>
        <planeGeometry args={[M.zone.x1 - M.zone.x0, M.zone.z1 - M.zone.z0]} />
      </mesh>
      <mesh position={[(M.zone.x0 + M.zone.x1) / 2, 1.2, M.zone.z1]}>
        <boxGeometry args={[M.zone.x1 - M.zone.x0, 2.4, 0.25]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.9} transparent opacity={0.8} />
      </mesh>
      {/* 1階の廊下（階段の下から業務用の出口まで）と、業務用の出口 */}
      <mesh position={[-8.25, 0.13, -9]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.5, 2.4]} />
        <meshStandardMaterial color="#a6a198" roughness={0.9} />
      </mesh>
      {/* 階段とエレベーター（店の外）。ふだんは淡い灰色、f で赤 */}
      <group>
        {Array.from({ length: 9 }, (_, k) => (
          <mesh key={k} position={[M.stairs[0], 0.25 + k * 0.5, M.stairs[2] - 2.2 + k * 0.55]}>
            <boxGeometry args={[2.0, 0.5, 0.55]} />
            <meshStandardMaterial color="#b3ada2" roughness={0.9} emissive={RED} emissiveIntensity={0.9 * s.redStairs} />
          </mesh>
        ))}
        <mesh position={[M.elev[0], 4.5, M.elev[2]]}>
          <boxGeometry args={[2.0, 9, 2.0]} />
          <meshStandardMaterial color="#b3ada2" roughness={0.9} transparent opacity={0.9} emissive={RED} emissiveIntensity={0.9 * s.redStairs} />
        </mesh>
      </group>
      {/* 工事用の仮のエレベーター（h で赤） */}
      <mesh position={[M.freight[0], 4.5, M.freight[2]]}>
        <boxGeometry args={[2.2, 9, 2.2]} />
        <meshStandardMaterial color="#7a7468" roughness={0.9} transparent opacity={0.85} emissive={RED} emissiveIntensity={0.9 * s.redFreight} />
      </mesh>
      {/* 業務用の出口と通りへの扉（白い枠） */}
      {[[M.service, 0], [M.street, Math.PI / 2]].map(([p, r], k) => (
        <mesh key={k} position={[(p as V3)[0], 1.1, (p as V3)[2]]} rotation={[0, r as number, 0]}>
          <boxGeometry args={[0.35, 2.2, 1.4]} />
          <meshStandardMaterial color="#efe9dc" roughness={0.8} emissive={RED} emissiveIntensity={0.7 * s.redRoute} />
        </mesh>
      ))}
      {/* 赤い道 */}
      {s.redRoute > 0.01 ? (
        // 赤い道は、上の床や壁に隠れないよう、いちばん手前に描く（模式図なので、透けて見えてよい）
        <mesh geometry={route} renderOrder={10}>
          <meshBasicMaterial color={RED} transparent opacity={0.9 * s.redRoute} depthTest={false} depthWrite={false} />
        </mesh>
      ) : null}
      {/* カメラの見る範囲（青）：エスカレーター、店の2つの出口 */}
      {s.blueEsc > 0.01 ? <ViewCone from={[M.escX, 8.6, M.escTop - 1.2]} to={[M.escX, 1.2, (M.escBot + M.escTop) / 2 + 1.5]} r={3.2} o={s.blueEsc} /> : null}
      {s.blueExits > 0.01 ? (
        <group>
          <ViewCone from={[-9, 8.4, -1.0]} to={[M.exit1[0], 4.6, M.exit1[2] - 0.3]} r={2.4} o={s.blueExits} />
          <ViewCone from={[-0.5, 8.4, -10]} to={[M.exit2[0], 4.6, M.exit2[2]]} r={2.4} o={s.blueExits} />
        </group>
      ) : null}
      {/* 出口の枠（白） */}
      {[[M.exit1, 0], [M.exit2, Math.PI / 2]].map(([p, r], k) => (
        <mesh key={`e${k}`} position={[(p as V3)[0], 5.6, (p as V3)[2]]} rotation={[0, r as number, 0]}>
          <boxGeometry args={[2.2, 2.2, 0.35]} />
          <meshStandardMaterial color="#efe9dc" roughness={0.8} emissive={BLUE} emissiveIntensity={0.5 * s.blueExits * blueAll} />
        </mesh>
      ))}
    </group>
  );
};

/** 3D の点を画面の位置（1280x720 の座標）に。カメラは Cam006 と同じ補間 */
const projector = (from: CamKey, to: CamKey, t: number, w: number, h: number) => {
  const cam = new THREE.PerspectiveCamera(THREE.MathUtils.lerp(from.fov ?? 35, to.fov ?? 35, t), w / h, 0.1, 500);
  cam.position.lerpVectors(new THREE.Vector3(...from.pos), new THREE.Vector3(...to.pos), t);
  cam.lookAt(new THREE.Vector3(...from.target).lerp(new THREE.Vector3(...to.target), t));
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  return (p: V3) => {
    const v = new THREE.Vector3(...p).project(cam);
    return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
  };
};

const LABELS: Record<string, { p: V3; text: string }> = {
  f1: { p: [-13, 0.4, 8.5], text: "1階" },
  f2: { p: [7.2, 5.6, 1.6], text: "2階" },
  bar: { p: [-10.5, 6.6, -10.5], text: "店" },
  lobby: { p: [-3, 5.2, -1.5], text: "ロビー" },
  esc: { p: [M.escX + 1.6, 2.6, 6.0], text: "エスカレーター" },
  street: { p: [12, 0.1, 15], text: "ハイ・ストリート" },
  exit1: { p: [-9, 7.2, -5], text: "出口" },
  exit2: { p: [-3.4, 7.2, -10], text: "出口" },
  stairs: { p: [-14.5, 5.4, -2], text: "階段" },
  elev: { p: [-11.2, 9.8, 0.6], text: "エレベーター" },
  service: { p: [-2, 2.9, -9], text: "業務用の出口" },
  zone: { p: [7, 0.5, -6.5], text: "工事中の区画" },
  door: { p: [16, 2.9, -9], text: "通りへの扉" },
  freight: { p: [11, 9.8, -12.5], text: "工事用の仮のエレベーター" },
};

type ModelVar = { cam: [CamKey, CamKey]; show: (t: number) => ModelShow; labels: string[]; legend: ("blue" | "red")[]; caption?: string };

export const InsertGatewayModel011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const dur = useInsertDur();
  const sec = frame / fps;
  const ramp = (a: number, b: number) => interpolate(sec, [a, b], [0, 1], { ...clamp, easing: ease });
  const base: ModelShow = { walls: 0, blueEsc: 0, blueExits: 0, redStairs: 0, redRoute: 0, redFreight: 0, zone: 1, blueOnlyFade: 0 };
  const near: [CamKey, CamKey] = [{ pos: [30, 27, 36], target: [-1, 2.5, -3], fov: 34 }, { pos: [28.6, 26, 34.4], target: [-1, 2.5, -3], fov: 33.6 }];
  const V: Record<string, ModelVar> = {
    a: { cam: [{ pos: [36, 30, 42], target: [-1, 3, -3], fov: 34 }, { pos: [33, 28, 39], target: [-1, 3, -3], fov: 33.5 }], show: () => ({ ...base, walls: 1 - ramp(0.8, 4.0) }), labels: [], legend: [] },
    b: { cam: near, show: () => base, labels: ["f1", "f2", "bar", "lobby", "esc", "street"], legend: [] },
    c: { cam: near, show: () => ({ ...base, blueEsc: ramp(1.0, 2.2) }), labels: ["esc", "bar"], legend: ["blue"] },
    d: { cam: near, show: () => ({ ...base, blueEsc: 1, blueExits: ramp(1.0, 2.2) }), labels: ["exit1", "exit2", "esc", "bar"], legend: ["blue"] },
    f: { cam: [{ pos: [26, 24, 34], target: [-6, 3, -4], fov: 34 }, { pos: [24.8, 23.2, 32.6], target: [-6, 3, -4], fov: 33.6 }], show: () => ({ ...base, blueEsc: 1, blueExits: 1, redStairs: ramp(1.0, 2.2) }), labels: ["stairs", "elev", "bar"], legend: ["blue", "red"], caption: "店の外の、カメラに映らない階段とエレベーター（報道による）" },
    g: { cam: [{ pos: [30, 30, 30], target: [0, 0.5, -6], fov: 34 }, { pos: [28.6, 28.8, 28.8], target: [0, 0.5, -6], fov: 33.6 }], show: () => ({ ...base, blueEsc: 1, blueExits: 1, redStairs: 1, redRoute: ramp(1.0, 3.0) }), labels: ["stairs", "service", "zone", "door"], legend: ["blue", "red"], caption: "1階の業務用の出口から、工事中の区画を通って通りへ（報道による）" },
    h: { cam: [{ pos: [34, 26, 26], target: [6, 2, -9], fov: 34 }, { pos: [32.6, 25, 24.8], target: [6, 2, -9], fov: 33.6 }], show: () => ({ ...base, blueEsc: 1, blueExits: 1, redStairs: 1, redRoute: 1, redFreight: ramp(1.0, 2.2) }), labels: ["freight", "zone", "door"], legend: ["blue", "red"], caption: "工事用の仮のエレベーター（報道による）" },
    i: { cam: near, show: () => ({ ...base, blueEsc: 1, blueExits: 1, redStairs: 1, redRoute: 1, redFreight: 1 }), labels: ["esc", "exit1", "exit2", "stairs", "service", "door"], legend: ["blue", "red"] },
    j: { cam: [{ pos: [40, 34, 48], target: [-1, 2, -3], fov: 34 }, { pos: [42, 35.5, 50.5], target: [-1, 2, -3], fov: 34 }], show: () => ({ ...base, blueEsc: 1, blueExits: 1, redStairs: 1 - ramp(0.8, 3.0), redRoute: 1 - ramp(0.8, 3.0), redFreight: 1 - ramp(0.8, 3.0) }), labels: [], legend: ["blue"] },
  };
  const v = V[variant] ?? V.a;
  const s = v.show(sec);
  const t = THREE.MathUtils.smootherstep(frame / Math.max(1, dur - 1), 0, 1);
  const proj = projector(v.cam[0], v.cam[1], t, width, height);
  const labelO = interpolate(sec, [0.3, 1.0], [0, 1], clamp);
  const legendO = interpolate(sec, [1.0, 2.0], [0, 1], clamp);
  return (
    <AbsoluteFill>
      <Stage fog={0} exposure={1.05} bloom={0} bg="#1b1e23" hemi={["#e8ecf2", "#2b2b2e", 1.4]}>
        <Cam006 from={v.cam[0]} to={v.cam[1]} near={0.5} far={300} />
        <directionalLight position={[20, 40, 25]} intensity={1.3} color="#ffffff" />
        <directionalLight position={[-25, 20, -10]} intensity={0.45} color="#dfe6f0" />
        <ModelBuilding s={s} />
      </Stage>
      {/* 地名・部屋の名前（3D の位置を画面に写す。カメラはほとんど動かないので、文字もほとんど動かない） */}
      {v.labels.map((k) => {
        const l = LABELS[k];
        const p = proj(l.p);
        return (
          <div key={k} style={{ position: "absolute", left: p.x, top: p.y, transform: "translate(-50%,-50%)", fontFamily: FONT, fontSize: 22, color: "#f1ead8",
            background: "rgba(13,14,18,0.62)", padding: "3px 10px", whiteSpace: "nowrap", opacity: labelO }}>{l.text}</div>
        );
      })}
      <div style={{ position: "absolute", right: 56, top: 44, fontFamily: FONT, fontSize: 20, color: "#d9d4c8", letterSpacing: 2, opacity: 0.85 }}>模式図</div>
      {v.legend.length || v.caption ? (
        <div style={{ position: "absolute", left: 60, bottom: 66, display: "flex", flexDirection: "column", gap: 8, fontFamily: FONT, fontSize: 22, color: "#efe4d0", opacity: legendO }}>
          {v.caption ? <div style={{ background: "rgba(13,14,18,0.72)", padding: "6px 14px" }}>{v.caption}</div> : null}
          <div style={{ display: "flex", gap: 24, background: "rgba(13,14,18,0.72)", padding: "6px 14px" }}>
            {v.legend.includes("blue") ? <span style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 20, height: 20, background: BLUE, opacity: 0.8 }} />カメラが見ている範囲</span> : null}
            {v.legend.includes("red") ? <span style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ width: 20, height: 20, background: RED }} />カメラに映らない道</span> : null}
          </div>
        </div>
      ) : null}
      <div style={{ position: "absolute", right: 56, bottom: 40, fontFamily: FONT, fontSize: 17, color: "#bdb6a6", opacity: 0.85 }}>報道による配置の目安</div>
    </AbsoluteFill>
  );
};
