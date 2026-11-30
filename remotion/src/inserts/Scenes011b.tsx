/**
 * 011 オハイオの医学生（2006年、コロンバス）のイメージ映像：ビルの外の通り・昼の町・携帯電話・空港・警察の事務所。
 * 一覧と角度は episodes/011-shaffer/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   high_street（ノース・ハイ・ストリート。東側にれんがとガラスの複合ビル、西側に古いれんがの建物）
 *     a 夜、歩道からビルを見上げる（止めた車）          b 夜、通りの向かいからビル全体を引いて
 *     c 夜の通り（店の明かり、遠くを歩く学生）            d 夜、1階の入口へ歩いていく遠くの3人
 *     e 午前2時、ビルの前から散っていく人の群れ（遠目）  f 夜、店先の軒下の小さな防犯カメラ（人物なし）
 *     h 夜明け、ビルを遠くから（人物なし）                i 朝（2020年代）、ビルの前を遠くのシルエットが歩く
 *     j 夜、ビルの横の工事の仮囲いと作業灯（人物なし）    k 昼の曇り、ビルの裏の路地とごみ箱（人物なし）
 *     l 夜、通りを歩く本人（背の高い細身のシルエット。カメラは約15m 離す）  m 昼（2020年代）、通りの向かいからビル
 *   columbus_day（昼の町）
 *     a 曇った朝のオレンタンジー川の岸  c 電柱に貼られた行方不明のポスター（文字・写真なし）  d 朝の住宅街に止まったままの車
 *     e 曇り空の郊外の通り（電柱と木立）  f 夜の野原の携帯電話の基地局（赤い灯なし）  g 雨のあがった郊外の道
 *     h 朝の大学の南の通りを高い所から引いて
 *   phone_2006（折りたたみの携帯電話。画面に文字は描かない）
 *     a 昼の机の上の閉じた電話  b 夜、手に持った開いた電話の画面が光る（手元だけ）  c 夜の机の上で画面の光がゆっくり消える
 *   airport_2006  a 朝の搭乗口（空いた椅子、窓の外に双発の旅客機。塗装・文字なし）  b 昼の出発ロビー（表示板は灰色と琥珀の帯だけ）
 *   detective_desk（警察の事務所）
 *     a 2006年、ビデオデッキと小さなモニター、テープを差し込む手元  b 2006年、電話と資料の束、窓の昼の光
 *     c 資料の箱の棚  d 2020年代、印刷した資料の束を置く手元  e 2006年、モニターの灰色の光と、ボタンに置いた指（a と同じ部屋）
 *     f 2020年代の電話と、書き留めたメモの束
 * 実在の店名・車名・ロゴ・ナンバー・読める文字は入れない。赤い光を地面に落とさない。人物は顔のないシルエットで遠目、街灯の真下に置かない。
 * チラつき対策：カメラはゆっくり（前後に少し寄るだけ）、走る車は出さない、細い棒は太めに、細かい縦の並び（窓の桟）の前でカメラを横へ動かさない。
 */
import React, { useMemo } from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { Car80s, Storefront } from "./Era80s";
import { BrickMaterial, Building, CamKey, Ground, SceneProps, Stage, StreetLamp, useInsertDur } from "./Inserts";
import { CROWD_06, Shaffer } from "./People011";
import { CeilingLights, ChairRow, Desk, FileBox, PaperStack } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { BareTree, canvasTex } from "./Scenes009";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ---------- 共通の部品 ---------- */

/** 手元だけの腕（袖と手。顔は出さない）。原点は手首、腕は -z 方向へ伸びる */
export const Forearm: React.FC<{ position: V3; rotation?: V3; sleeve?: string; point?: boolean }> = ({ position, rotation = [0, 0, 0], sleeve = "#2e3442", point = false }) => {
  const skin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a3a30", roughness: 0.9 }), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0, -0.22]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.05, 0.4, 14]} />
        <meshStandardMaterial color={sleeve} roughness={0.85} />
      </mesh>
      {/* 手の甲と指（ひとまとまりの丸い形） */}
      <mesh position={[0, 0.0, 0.05]} scale={[1, 0.45, 1.15]} material={skin} castShadow>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>
      {point ? (
        <mesh position={[0, -0.005, 0.12]} rotation={[Math.PI / 2, 0, 0]} material={skin}>
          <capsuleGeometry args={[0.011, 0.05, 4, 8]} />
        </mesh>
      ) : (
        <mesh position={[0, -0.01, 0.1]} scale={[1, 0.5, 0.8]} material={skin}>
          <sphereGeometry args={[0.042, 14, 10]} />
        </mesh>
      )}
      <mesh position={[-0.045, -0.005, 0.04]} rotation={[0.3, 0.6, 0]} material={skin}>
        <capsuleGeometry args={[0.012, 0.04, 4, 8]} />
      </mesh>
    </group>
  );
};

/** 2000年代のセダン（丸みのある輪郭。車名・ロゴ・ナンバーなし）。前が +X、長さ約4.7m */
const sedanBody = () => {
  const s = new THREE.Shape();
  s.moveTo(-2.35, 0.32);
  s.lineTo(-2.38, 0.62);
  s.quadraticCurveTo(-2.36, 0.92, -2.05, 0.98);
  s.lineTo(-1.25, 1.0);
  s.lineTo(1.05, 0.99);
  s.lineTo(2.05, 0.86);
  s.quadraticCurveTo(2.38, 0.8, 2.38, 0.55);
  s.lineTo(2.33, 0.32);
  s.lineTo(1.82, 0.32);
  s.absarc(1.45, 0.36, 0.37, 0, Math.PI, false);
  s.lineTo(-1.08, 0.32);
  s.absarc(-1.45, 0.36, 0.37, 0, Math.PI, false);
  s.closePath();
  return s;
};
const sedanCabin = () => {
  const s = new THREE.Shape();
  s.moveTo(-1.35, 0.97);
  s.quadraticCurveTo(-0.95, 1.38, -0.55, 1.42);
  s.lineTo(0.3, 1.43);
  s.quadraticCurveTo(0.75, 1.36, 1.1, 0.97);
  s.closePath();
  return s;
};
export const Sedan06: React.FC<{ position: V3; rotationY?: number; color: string; wet?: boolean }> = ({ position, rotationY = 0, color, wet = false }) => {
  const geo = useMemo(() => {
    const ex = (sh: THREE.Shape, depth: number, bevel: number) => {
      const g = new THREE.ExtrudeGeometry(sh, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16 });
      g.translate(0, 0, -(depth - 2 * bevel) / 2);
      return g;
    };
    return { body: ex(sedanBody(), 1.8, 0.08), cabin: ex(sedanCabin(), 1.5, 0.05) };
  }, []);
  const paint = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: wet ? 0.3 : 0.45, metalness: 0.3 }), [color, wet]);
  const glass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2e3640", roughness: 0.2, metalness: 0.5, emissive: "#0c1016", emissiveIntensity: 1 }), []);
  const tire = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0d0d0d", roughness: 0.9 }), []);
  const lamp = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8780", roughness: 0.8 }), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh geometry={geo.body} material={paint} castShadow />
      <mesh geometry={geo.cabin} material={glass} castShadow />
      {/* 屋根（窓の上に車体の色の板） */}
      <mesh position={[-0.12, 1.43, 0]} material={paint}><boxGeometry args={[0.95, 0.05, 1.42]} /></mesh>
      {[[1.45, 0.82], [1.45, -0.82], [-1.45, 0.82], [-1.45, -0.82]].map(([x, z], k) => (
        <mesh key={k} position={[x, 0.36, z]} rotation={[Math.PI / 2, 0, 0]} material={tire}>
          <cylinderGeometry args={[0.33, 0.33, 0.22, 18]} />
        </mesh>
      ))}
      {[0.6, -0.6].map((z) => (
        <mesh key={z} position={[2.36, 0.68, z]} rotation={[0, 0, -0.3]} material={lamp}>
          <boxGeometry args={[0.06, 0.1, 0.36]} />
        </mesh>
      ))}
    </group>
  );
};

/** 2000年代のスリムな街灯（柱は太め）。光は StreetLamp と同じナトリウム灯 */
export const Lamp: React.FC<{ x: number; z: number; armDir?: number; intensity?: number; day?: boolean }> = ({ x, z, armDir = -1, intensity = 900, day = false }) =>
  day ? (
    <group>
      <mesh position={[x, 3.1, z]}><cylinderGeometry args={[0.09, 0.11, 6.2, 10]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[x + armDir * 0.7, 6.2, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.05, 0.05, 1.4, 8]} /><meshStandardMaterial color="#2a2b2d" roughness={0.6} /></mesh>
      <mesh position={[x + armDir * 1.4, 6.12, z]}><boxGeometry args={[0.55, 0.14, 0.3]} /><meshStandardMaterial color="#3a3a3a" roughness={0.6} /></mesh>
    </group>
  ) : (
    <StreetLamp x={x} z={z} armDir={armDir} intensity={intensity} cone={false} />
  );

/** 軒下の小さな箱型の防犯カメラ（壁の腕木つき）。壁は -x 側、カメラは通りを向く */
const BoxCam: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0, 0.12]}><boxGeometry args={[0.06, 0.06, 0.24]} /><meshStandardMaterial color="#3a3b3e" roughness={0.6} /></mesh>
    <group position={[0, -0.08, 0.3]} rotation={[0.35, 0, 0]}>
      <mesh><boxGeometry args={[0.14, 0.12, 0.3]} /><meshStandardMaterial color="#d6d4ce" roughness={0.5} /></mesh>
      <mesh position={[0, 0.07, 0.04]}><boxGeometry args={[0.17, 0.02, 0.36]} /><meshStandardMaterial color="#c8c6c0" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.152]}><circleGeometry args={[0.04, 16]} /><meshStandardMaterial color="#0c0c0e" roughness={0.3} /></mesh>
    </group>
  </group>
);

/** 夜の窓・ガラスの壁（縦の桟は太く少なく。細かい並びは画素と干渉する） */
const glassTex = (key: string, cols: number, rows: number, lit: number, warm: boolean) =>
  canvasTex(`glass011${key}`, 512, 512, (c) => {
    c.fillStyle = "#1a2330";
    c.fillRect(0, 0, 512, 512);
    const cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) {
      for (let k = 0; k < cols; k++) {
        const v = random(`${key}g${r}-${k}`);
        if (v < lit) {
          c.fillStyle = warm ? `rgba(255,${200 + Math.floor(v * 40)},${140 + Math.floor(v * 40)},0.85)` : `rgba(${200 + Math.floor(v * 30)},${215 + Math.floor(v * 20)},230,0.7)`;
        } else {
          c.fillStyle = `rgba(${40 + Math.floor(v * 20)},${54 + Math.floor(v * 20)},${70 + Math.floor(v * 20)},1)`;
        }
        c.fillRect(k * cw + 6, r * rh + 6, cw - 12, rh - 12);
      }
    }
  });

/* ---------- high_street：ノース・ハイ・ストリート（2006年） ---------- */

type Look = "night" | "dawn" | "day" | "gray";

/**
 * 通りは z に沿う（北が -z）。車道 x -7〜7、東の歩道 x 7〜11、西の歩道 x -11〜-7。
 * 東側（x=11 から奥）に複合ビル：z -36〜18、高さ13m。1階に店の窓（看板なし）、入口（z=0）の奥にエスカレーターの明かり、上の階はれんがとガラス。
 * 北の角（z -36）にガラスの塔。南（z 18〜32）は工事中の区画で、仮囲いと作業灯
 */
const Complex: React.FC<{ look: Look }> = ({ look }) => {
  const night = look === "night" || look === "dawn";
  const k = look === "night" ? 1 : look === "dawn" ? 0.6 : 0.12;
  const upper = glassTex(`up${night ? "n" : "d"}`, 6, 3, night ? 0.35 : 0, true);
  const tower = glassTex(`tw${night ? "n" : "d"}`, 3, 8, night ? 0.5 : 0, false);
  const dayGlass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5d6f80", roughness: 0.2, metalness: 0.6 }), []);
  return (
    <group>
      {/* 1階のれんがの帯と、上の階のれんが（店の窓は前に 4cm 出す：F-001） */}
      <mesh position={[11, 6.5, -9]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[54, 13]} />
        <BrickMaterial w={54} h={13} tint="#a8826c" />
      </mesh>
      {/* 箱（奥行き） */}
      <mesh position={[24, 6.5, -9]}>
        <boxGeometry args={[25.8, 12.98, 53.8]} />
        <meshStandardMaterial color="#3a302b" roughness={0.9} />
      </mesh>
      {/* 上の階のガラスの帯（2〜3階）。夜は一部の窓が明るい */}
      {[-30, -18, -6, 6].map((z) => (
        <mesh key={z} position={[10.95, 7.6, z]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[9, 5.2]} />
          {night ? <meshStandardMaterial map={upper} emissive="#ffffff" emissiveMap={upper} emissiveIntensity={0.55 * k} roughness={0.3} /> : <primitive object={dayGlass} attach="material" />}
        </mesh>
      ))}
      {/* 屋上の縁 */}
      <mesh position={[10.7, 13.1, -9]}>
        <boxGeometry args={[0.7, 0.3, 54]} />
        <meshStandardMaterial color="#4a4442" roughness={0.8} />
      </mesh>
      {/* 1階の店の窓（看板なし） */}
      {[-31, -24.5, -18, -11.5, 8.5, 14].map((z, i) => (
        <Storefront key={z} position={[10.95, 1.75, z]} rotationY={-Math.PI / 2} w={5.2} h={2.6} glow={night ? 0.32 * k + 0.05 : 0.05} light={i % 2 ? "#ffd9a8" : "#f4e6cc"} curtain="#2a2a2c" />
      ))}
      {/* 1階のひさし（店の上の帯） */}
      <mesh position={[10.4, 3.35, -9]}>
        <boxGeometry args={[1.2, 0.18, 54]} />
        <meshStandardMaterial color="#2d2f33" roughness={0.7} />
      </mesh>
      {/* 入口（z -4〜4）：ガラスの奥に、明るいロビーの天井とエスカレーター（白く塗りつぶさない） */}
      <group position={[10.96, 0, 0]}>
        <mesh position={[0, 3.6, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[8, 7.2]} />
          <meshStandardMaterial color="#1c242c" emissive="#7a8a96" emissiveIntensity={night ? 0.22 * k + 0.02 : 0.03} roughness={0.25} />
        </mesh>
        {/* 奥の天井の明かりの帯（3本） */}
        {[2.9, 5.0, 6.7].map((y) => (
          <mesh key={y} position={[-0.02, y, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[7.2, 0.22]} />
            <meshStandardMaterial color="#000" emissive="#f2f4f0" emissiveIntensity={night ? 1.0 * k + 0.1 : 0.1} />
          </mesh>
        ))}
        {/* エスカレーター（ガラスの面の中で斜めの帯：明るい手すりと、段の暗い帯） */}
        <group position={[-0.03, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <mesh position={[0.6, 3.4, 0]} rotation={[0, 0, 0.55]}>
            <planeGeometry args={[7.4, 0.9]} />
            <meshStandardMaterial color="#000" emissive="#aebcc4" emissiveIntensity={night ? 0.28 * k + 0.03 : 0.04} transparent opacity={0.85} />
          </mesh>
        </group>
        {/* ガラスの枠（太め・少なめ） */}
        {[-4, -1.3, 1.3, 4].map((z) => (
          <mesh key={z} position={[-0.05, 3.6, z]}><boxGeometry args={[0.08, 7.2, 0.14]} /><meshStandardMaterial color="#1c1e22" roughness={0.6} /></mesh>
        ))}
        <mesh position={[-0.05, 7.25, 0]}><boxGeometry args={[0.1, 0.16, 8.2]} /><meshStandardMaterial color="#1c1e22" roughness={0.6} /></mesh>
        <mesh position={[-0.05, 2.4, 0]}><boxGeometry args={[0.1, 0.12, 8.2]} /><meshStandardMaterial color="#1c1e22" roughness={0.6} /></mesh>
        {night ? <pointLight position={[-1.6, 2.6, 0]} intensity={22 * k} distance={12} color="#e4ecf0" /> : null}
      </group>
      {/* 北の角のガラスの塔（文字なし） */}
      <mesh position={[13.5, 9, -37.5]}>
        <boxGeometry args={[5, 18, 5]} />
        {night ? <meshStandardMaterial map={tower} emissive="#ffffff" emissiveMap={tower} emissiveIntensity={0.6 * k} roughness={0.3} /> : <primitive object={dayGlass} attach="material" />}
      </mesh>
      {/* 壁を下から照らす弱い明かり（夜でもビルの形が見えるように：F-052） */}
      {night ? [-28, -14, 6, 14].map((z) => <pointLight key={z} position={[8.6, 4.5, z]} intensity={60 * k} distance={16} color="#ffd2a0" />) : null}
    </group>
  );
};

/** 南の工事中の区画：合板の仮囲い（高さ2.4m）と作業灯、奥に鉄骨の骨組み（暗い） */
const Hoarding: React.FC<{ look: Look }> = ({ look }) => {
  const ply = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a88f6a", roughness: 0.9 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3e3c3a", roughness: 0.7 }), []);
  const night = look === "night" || look === "dawn";
  return (
    <group>
      {/* 仮囲い（板の継ぎ目は太い帯で） */}
      <mesh position={[10.2, 1.2, 25]} rotation={[0, -Math.PI / 2, 0]} material={ply} receiveShadow>
        <planeGeometry args={[14, 2.4]} />
      </mesh>
      {[18.6, 21.4, 24.2, 27, 29.8].map((z) => (
        <mesh key={z} position={[10.17, 1.2, z]}><boxGeometry args={[0.04, 2.4, 0.09]} /><meshStandardMaterial color="#7d6a4e" roughness={0.9} /></mesh>
      ))}
      {/* 奥の骨組み（太い柱と梁） */}
      {[19, 25, 31].map((z) => [14, 20].map((x) => (
        <mesh key={`${x}${z}`} position={[x, 6, z]} material={steel}><boxGeometry args={[0.45, 12, 0.45]} /></mesh>
      )))}
      {[4.5, 9].map((y) => [14, 20].map((x) => (
        <mesh key={`b${x}${y}`} position={[x, y, 25]} material={steel}><boxGeometry args={[0.4, 0.5, 12.4]} /></mesh>
      )))}
      {/* 作業灯（三脚の上の四角い灯。光は暖色で、赤くしない） */}
      {[20.5, 28.5].map((z) => (
        <group key={z} position={[9.6, 0.15, z]}>
          <mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.04, 0.05, 2.2, 8]} /><meshStandardMaterial color="#d4a82a" roughness={0.6} /></mesh>
          <mesh position={[-0.12, 2.3, 0]}><boxGeometry args={[0.22, 0.3, 0.4]} /><meshStandardMaterial color="#222" emissive="#fff0d0" emissiveIntensity={night ? 1.6 : 0.2} /></mesh>
          {night ? <pointLight position={[-0.8, 2.4, 0]} intensity={40} distance={11} color="#ffe6c0" /> : null}
        </group>
      ))}
    </group>
  );
};

/** 通りの全体（両側の歩道・西側の古いれんがの建物・街灯・止めた車・街路樹） */
const HighStreetSet: React.FC<{ look: Look; cars?: boolean }> = ({ look, cars = true }) => {
  const day = look === "day" || look === "gray";
  const lit = look === "night" ? 0.16 : look === "dawn" ? 0.06 : 0;
  const walk = day ? "#8d8b86" : "#2e2f33";
  const road = day ? "#4a4b4d" : "#17181b";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color={road} roughness={day ? 0.85 : 0.4} metalness={day ? 0 : 0.12} />
      </mesh>
      {/* 車線の白い破線（太め、少なめ） */}
      {Array.from({ length: 14 }, (_, i) => -60 + i * 9).map((z) => (
        <mesh key={z} position={[0, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.18, 3]} />
          <meshStandardMaterial color={day ? "#c9c6bd" : "#6e6c66"} roughness={0.8} />
        </mesh>
      ))}
      {[9, -9].map((x) => (
        <mesh key={x} position={[x, 0.075, -10]} receiveShadow>
          <boxGeometry args={[4, 0.15, 120]} />
          <meshStandardMaterial color={walk} roughness={0.85} />
        </mesh>
      ))}
      <Complex look={look} />
      <Hoarding look={look} />
      {/* 西側の古いれんがの建物（2〜3階）と1階の店 */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Building key={i} x={-15} z={22 - i * 12} w={8} d={11.4} h={8 + (i % 3) * 3} seed={110 + i} litRatio={lit} facing={1} />
      ))}
      {[16, 4, -8, -20].map((z, i) => (
        <Storefront key={z} position={[-10.97, 1.5, z]} rotationY={Math.PI / 2} w={6} h={2.2} glow={look === "night" ? 0.28 : 0.04} light={i % 2 ? "#ffd2a0" : "#f0e0c4"} curtain="#2c2420" />
      ))}
      {/* 街灯（東は x=7.4、西は x=-7.4。人物を真下に置かない） */}
      {[-26, -10, 6, 22, 38].map((z) => <Lamp key={`e${z}`} x={7.4} z={z} armDir={-1} intensity={look === "night" ? 900 : 260} day={day} />)}
      {[-18, -2, 14, 30].map((z) => <Lamp key={`w${z}`} x={-7.4} z={z} armDir={1} intensity={look === "night" ? 800 : 240} day={day} />)}
      {/* 街路樹（4月の初め、まだ葉がない） */}
      {[-30, -14, 2, 10].map((z, i) => <BareTree key={`t${z}`} position={[8.2, 0.15, z]} h={5.2} seed={20 + i} />)}
      {[-22, -6, 10, 26].map((z, i) => <BareTree key={`u${z}`} position={[-8.2, 0.15, z]} h={5.0} seed={40 + i} />)}
      {/* 止めた車（前が北＝奥。車名・ナンバーなし） */}
      {cars ? (
        <group>
          <Sedan06 position={[5.9, 0, 12]} rotationY={Math.PI / 2} color="#8f9499" />
          <Sedan06 position={[5.9, 0, -16]} rotationY={Math.PI / 2} color="#2d3442" />
          <Sedan06 position={[5.9, 0, -24]} rotationY={Math.PI / 2} color="#5a2e2a" />
          <Sedan06 position={[-5.9, 0, 4]} rotationY={-Math.PI / 2} color="#b8b4a8" />
          <Sedan06 position={[-5.9, 0, -14]} rotationY={-Math.PI / 2} color="#3c4a3e" />
        </group>
      ) : null}
    </group>
  );
};

/** 昼の曇りの路地：れんがの壁にはさまれ、ごみ収集の箱とごみ箱が並ぶ */
const Alley: React.FC = () => {
  const bin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3e4a40", roughness: 0.7 }), []);
  const can = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5b5e62", roughness: 0.6, metalness: 0.3 }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[60, 80]} /><meshStandardMaterial color="#56585a" roughness={0.9} /></mesh>
      <mesh position={[-2.2, 6, -12]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[50, 12]} /><BrickMaterial w={50} h={12} tint="#9a7a66" /></mesh>
      <mesh position={[2.2, 5, -12]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[50, 10]} /><BrickMaterial w={50} h={10} tint="#8a6e5e" /></mesh>
      {/* 裏口の扉（文字なし）と配管 */}
      {[-6, -16].map((z) => (
        <mesh key={z} position={[2.17, 1.1, z]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[1.0, 2.2]} /><meshStandardMaterial color="#4a4e52" roughness={0.6} /></mesh>
      ))}
      <mesh position={[-2.05, 4, -9]}><cylinderGeometry args={[0.09, 0.09, 8, 10]} /><meshStandardMaterial color="#4b4d4f" roughness={0.6} /></mesh>
      {/* ごみ収集の箱 */}
      {[-4.5, -11].map((z, i) => (
        <group key={z} position={[1.25, 0, z]} rotation={[0, (random(`dm${i}`) - 0.5) * 0.1, 0]}>
          <mesh position={[0, 0.65, 0]} material={bin} castShadow><boxGeometry args={[1.5, 1.3, 1.9]} /></mesh>
          <mesh position={[-0.1, 1.33, 0]} rotation={[0, 0, -0.08]}><boxGeometry args={[1.6, 0.06, 1.95]} /><meshStandardMaterial color="#2c3430" roughness={0.6} /></mesh>
        </group>
      ))}
      {/* 丸いごみ箱 */}
      {[[-1.4, -3], [-1.5, -3.8], [-1.35, -14]].map(([x, z], k) => (
        <group key={k} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} material={can} castShadow><cylinderGeometry args={[0.3, 0.27, 0.9, 16]} /></mesh>
          <mesh position={[0, 0.92, 0]}><cylinderGeometry args={[0.32, 0.32, 0.05, 16]} /><meshStandardMaterial color="#4a4c50" roughness={0.6} /></mesh>
        </group>
      ))}
      {/* 奥の通り（明るい） */}
      <mesh position={[0, 4, -36]}><planeGeometry args={[6, 8]} /><meshStandardMaterial color="#000" emissive="#b8bcc0" emissiveIntensity={0.55} /></mesh>
      <directionalLight position={[6, 20, 8]} intensity={1.6} color="#e4e8ec" />
      <directionalLight position={[-6, 14, 4]} intensity={1.0} color="#dde2e6" />
    </group>
  );
};

/** 歩道を歩く人のシルエット（遠目）。path は秒→位置 */
const walker = (x: number, z0: number, dir: 1 | -1, speed = 1.15) => (t: number): V3 => [x, 0.15, z0 + dir * speed * t];

export const InsertHighStreet011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-8.5, 1.6, 12], target: [11, 7.5, -4], fov: 46 }, { pos: [-8.2, 1.6, 11], target: [11, 7.6, -4.5], fov: 45.5 }],
    b: [{ pos: [-9.8, 2.4, 25], target: [11, 5, -6], fov: 46 }, { pos: [-9.6, 2.4, 24], target: [11, 5, -6.2], fov: 45.5 }],
    c: [{ pos: [-3, 1.7, 34], target: [3, 3.2, -20], fov: 40 }, { pos: [-3, 1.7, 32.6], target: [3, 3.2, -22], fov: 39.5 }],
    d: [{ pos: [-9.5, 1.7, 13], target: [10.5, 2.2, 2.5], fov: 38 }, { pos: [-9.3, 1.7, 12.5], target: [10.5, 2.2, 2.3], fov: 37.5 }],
    e: [{ pos: [-10, 2.6, 17], target: [9, 1.6, 0], fov: 42 }, { pos: [-9.8, 2.6, 16.4], target: [9, 1.6, -0.2], fov: 41.5 }],
    f: [{ pos: [8.4, 1.9, -5.0], target: [10.8, 2.9, -17], fov: 38 }, { pos: [8.45, 1.9, -5.6], target: [10.8, 2.9, -17.5], fov: 37.5 }],
    h: [{ pos: [-8.8, 2.2, 40], target: [10, 6, -10], fov: 42 }, { pos: [-8.7, 2.2, 39], target: [10, 6, -10.5], fov: 41.5 }],
    i: [{ pos: [-10, 1.7, 20], target: [10, 3, -2], fov: 40 }, { pos: [-9.8, 1.7, 19.2], target: [10, 3, -2.3], fov: 39.5 }],
    j: [{ pos: [-3, 1.8, 40], target: [10, 2.2, 24], fov: 40 }, { pos: [-2.8, 1.8, 39.2], target: [10, 2.2, 24], fov: 39.5 }],
    k: [{ pos: [0.2, 1.7, 4], target: [0, 1.6, -20], fov: 44 }, { pos: [0.2, 1.7, 3.2], target: [0, 1.6, -21], fov: 43.5 }],
    // 本人まで約16m、車の上から見下ろす（明るいガラスの前を横切る脚が、近いとチラつく：2026-11-29 の検査で3コマ。CLAUDE.md の約14m より離す）
    l: [{ pos: [-6.5, 3.2, 7.5], target: [9.2, 1.1, -0.5], fov: 34 }, { pos: [-6.5, 3.2, 7.5], target: [9.2, 1.1, -0.5], fov: 34 }],
    m: [{ pos: [-9.8, 1.7, 9], target: [11, 5.5, -5], fov: 48 }, { pos: [-9.7, 1.7, 8.4], target: [11, 5.5, -5.3], fov: 47.5 }],
  };
  // カメラは止める（2026-11-29 のチラつき検査：e で、窓の桟と冬枯れの枝がカメラの横の動きで画素と干渉し、35コマで検出。d・l も1コマずつ）。
  // 動きは歩く人で見せる
  const [from] = cams[variant] ?? cams.a;
  const to = from;
  const look: Look = variant === "h" ? "dawn" : variant === "i" || variant === "m" ? "day" : variant === "k" ? "gray" : "night";
  const style = {
    night: { bg: "#1a2232", hemi: ["#5a6a8a", "#1a140e", 1.6] as [string, string, number], fog: 0.009, exp: 1.3, bloom: 0.5 },
    dawn: { bg: "#56667c", hemi: ["#9aa8c0", "#2a241c", 1.5] as [string, string, number], fog: 0.012, exp: 1.05, bloom: 0.35 },
    day: { bg: "#b4bcc4", hemi: ["#e8ecf0", "#5a5248", 1.5] as [string, string, number], fog: 0.006, exp: 1.0, bloom: 0 },
    gray: { bg: "#a4aab0", hemi: ["#e4e8ec", "#7a746c", 2.6] as [string, string, number], fog: 0.01, exp: 1.2, bloom: 0 },
  }[look];
  // 歩く人（東の歩道 x≈9.2。街灯の柱 x=7.4 から離す）
  const people = (() => {
    if (variant === "d") {
      return [0, 1, 2].map((k) => (
        <Figure key={k} clip="Walk_Loop" path={walker(9.0 + (k % 2) * 0.55, 10.5 + k * 0.9, -1)} rotationY={Math.PI} timeOffset={k * 0.37} build={CROWD_06[k === 1 ? 0 : k === 0 ? 5 : 3]} glasses={false} />
      ));
    }
    if (variant === "e") {
      const g: [number, number, 1 | -1, number][] = [[9.1, -2, -1, 1], [9.7, -2.6, -1, 2], [9.3, 2.5, 1, 3], [9.9, 3.1, 1, 4], [9.5, 1.6, 1, 0], [-9.2, -4, -1, 5]];
      return g.map(([x, z, d, b], k) => (
        <Figure key={k} clip="Walk_Loop" path={walker(x, z, d, 0.95)} rotationY={d === -1 ? Math.PI : 0} timeOffset={k * 0.29} build={CROWD_06[b]} glasses={false} />
      ));
    }
    if (variant === "c") {
      return [0, 1].map((k) => (
        <Figure key={k} clip="Walk_Loop" path={walker(-9.3 + k * 0.6, -6 - k * 1.2, -1, 1.05)} rotationY={Math.PI} timeOffset={k * 0.5} build={CROWD_06[k + 1]} glasses={false} />
      ));
    }
    if (variant === "i") {
      return [0, 1, 2].map((k) => (
        <Figure key={k} clip="Walk_Loop" path={walker(9.2 + (k % 2) * 0.5, -4 + k * 6, k === 1 ? 1 : -1, 1.1)} rotationY={k === 1 ? 0 : Math.PI} timeOffset={k * 0.41} build={CROWD_06[k + 2]} glasses={false} />
      ));
    }
    if (variant === "m") {
      return [0, 1].map((k) => (
        <Figure key={k} clip="Walk_Loop" path={walker(9.3 + k * 0.5, 2 + k * 5, k ? 1 : -1, 1.1)} rotationY={k ? 0 : Math.PI} timeOffset={k * 0.6} build={CROWD_06[k * 3]} glasses={false} />
      ));
    }
    if (variant === "l") {
      // 本人：東の歩道を北へ（街灯 z=6 と z=-10 の間を歩く。10秒で約11m）
      return <Shaffer clip="Walk_Loop" position={[9.2, 0.15, 5]} rotationY={Math.PI} path={walker(9.2, 4.6, -1, 1.1)} />;
    }
    return null;
  })();
  return (
    <Stage fog={style.fog} exposure={style.exp} bg={style.bg} hemi={style.hemi} bloom={style.bloom}>
      <Cam006 from={from} to={to} near={0.1} far={300} />
      {variant === "k" ? <Alley /> : <HighStreetSet look={look} cars={variant !== "j"} />}
      {look === "night" ? <directionalLight position={[-20, 30, 20]} intensity={0.45} color="#8fa6d0" /> : null}
      {look === "dawn" ? <directionalLight position={[-30, 12, -40]} intensity={0.9} color="#e8d6c4" /> : null}
      {look === "day" ? <directionalLight position={[-20, 30, 15]} intensity={1.6} color="#fff6e8" castShadow /> : null}
      {variant === "f" ? (
        <group>
          {[-12.5, -18, -24.5].map((z) => <group key={z} position={[10.9, 2.9, z]} scale={2.0}><BoxCam position={[0, 0, 0]} rotY={-Math.PI / 2} /></group>)}
          <pointLight position={[9.4, 2.6, -16]} intensity={14} distance={9} color="#ffe2c0" />
        </group>
      ) : null}
      {people}
    </Stage>
  );
};

/* ---------- columbus_day：昼の町（川の岸、電柱、住宅街、基地局、郊外の道） ---------- */

/** ポスター（白い紙に灰色の帯だけ。文字・写真は描かない） */
const posterTex = () =>
  canvasTex("poster011", 256, 340, (c) => {
    c.fillStyle = "#e6e2d8"; c.fillRect(0, 0, 256, 340);
    c.fillStyle = "#8a8884"; c.fillRect(30, 28, 196, 18);
    c.fillStyle = "#d4d0c6"; c.fillRect(54, 66, 148, 120);
    c.fillStyle = "rgba(60,60,60,0.55)";
    for (let y = 214; y < 320; y += 16) c.fillRect(30, y, 140 + random(`po${y}`) * 56, 6);
  });

/** 木の電柱（太め）と腕木。電線は描かない（細い線はチラつく） */
const Pole: React.FC<{ position: V3; h?: number; poster?: boolean }> = ({ position, h = 9, poster = false }) => {
  const tex = posterTex();
  return (
    <group position={position}>
      <mesh position={[0, h / 2, 0]} castShadow><cylinderGeometry args={[0.13, 0.17, h, 12]} /><meshStandardMaterial color="#5d4c3c" roughness={0.95} /></mesh>
      <mesh position={[0, h - 0.6, 0]}><boxGeometry args={[2.2, 0.14, 0.14]} /><meshStandardMaterial color="#4e4033" roughness={0.95} /></mesh>
      <mesh position={[0, h - 1.4, 0.18]}><cylinderGeometry args={[0.22, 0.22, 0.7, 12]} /><meshStandardMaterial color="#7c8084" roughness={0.6} /></mesh>
      {poster ? (
        <group position={[0, 1.65, 0.195]} rotation={[0, 0, 0.02]}>
          <mesh><planeGeometry args={[0.33, 0.44]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
          {/* 古いちらしの跡 */}
          <mesh position={[0.02, -0.42, -0.003]} rotation={[0, 0, -0.06]}><planeGeometry args={[0.24, 0.2]} /><meshStandardMaterial color="#a8a294" roughness={0.95} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

/** 郊外の家（壁は板張りの色、切妻の屋根。どこの家か分からない、よくある形） */
const House: React.FC<{ position: V3; rotY?: number; w?: number; d?: number; color: string; roof?: string }> = ({ position, rotY = 0, w = 8, d = 9, color, roof = "#3a3634" }) => {
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 - 0.4, 0); s.lineTo(0, 2.6); s.lineTo(w / 2 + 0.4, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.6, bevelEnabled: false });
    g.translate(0, 0, -(d + 0.6) / 2);
    return g;
  }, [w, d]);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 2.8, 0]} castShadow receiveShadow><boxGeometry args={[w, 5.6, d]} /><meshStandardMaterial color={color} roughness={0.9} /></mesh>
      <mesh position={[0, 5.6, 0]} geometry={roofGeo} castShadow><meshStandardMaterial color={roof} roughness={0.9} /></mesh>
      {[-w / 4, w / 4].map((x) => [1.6, 4.2].map((y) => (
        <mesh key={`${x}${y}`} position={[x, y, d / 2 + 0.03]}><planeGeometry args={[1.1, 1.3]} /><meshStandardMaterial color="#2a3038" roughness={0.4} /></mesh>
      )))}
    </group>
  );
};

/** 郊外の通り（z に沿う道、両側に芝と家、電柱、木）。wet なら道を濡らす */
const Suburb: React.FC<{ wet?: boolean; car?: boolean; poster?: boolean; seed?: number }> = ({ wet = false, car = false, poster = false, seed = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 200]} /><meshStandardMaterial color="#5c6450" roughness={0.95} /></mesh>
    <mesh position={[0, 0.01, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[7, 120]} />
      <meshStandardMaterial color={wet ? "#55585c" : "#5e6062"} roughness={wet ? 0.25 : 0.85} metalness={wet ? 0.2 : 0} />
    </mesh>
    {/* 歩道 */}
    {[5.2, -5.2].map((x) => (
      <mesh key={x} position={[x, 0.02, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.5, 120]} /><meshStandardMaterial color={wet ? "#6a6c6c" : "#8e8c86"} roughness={0.8} /></mesh>
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <House key={`e${i}`} position={[15, 0, -6 - i * 14]} rotY={-Math.PI / 2} color={["#c9c2b2", "#8c9aa4", "#b8a88e", "#d2cdc2", "#9aa08e"][(i + seed) % 5]} />
    ))}
    {[0, 1, 2, 3, 4].map((i) => (
      <House key={`w${i}`} position={[-15, 0, -12 - i * 14]} rotY={Math.PI / 2} color={["#a8b0a6", "#d0c8b6", "#8e8a80", "#bcb4a2", "#c4c8c8"][(i + seed) % 5]} />
    ))}
    {[0, 1, 2, 3].map((i) => <Pole key={`p${i}`} position={[6.4, 0, -4 - i * 22]} poster={poster && i === 0} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => <BareTree key={`t${i}`} position={[i % 2 ? -7.2 : 7.4, 0, -10 - i * 11]} h={7 + (i % 3)} seed={60 + i + seed} />)}
    {car ? <Sedan06 position={[2.4, 0, -5]} rotationY={Math.PI / 2} color="#7f868c" wet={wet} /> : null}
    {/* 濡れた道の水たまり（少し暗く、つやを強く） */}
    {wet ? [[-1.2, -6], [1.6, -14], [-0.6, -24], [1.0, -34], [-1.4, -44]].map(([x, z], k) => (
      <mesh key={k} position={[x, 0.015, z]} rotation={[-Math.PI / 2, 0, random(`pd${k}`)]} scale={[1.6, 1, 1]}><circleGeometry args={[1.1 + k * 0.3, 24]} /><meshStandardMaterial color="#5a6066" emissive="#8a9298" emissiveIntensity={0.18} roughness={0.05} metalness={0.3} /></mesh>
    )) : null}
  </group>
);

/** 川の岸：手前に枯れ草の岸（下り坂）、灰色の水面、向こう岸の木立と低い建物、右に太い橋（大学のそばの川らしく） */
const farTex = () => glassTex("farday", 5, 4, 0, false);
const RiverBank: React.FC = () => {
  const win = farTex();
  const concrete = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a968c", roughness: 0.9 }), []);
  return (
    <group>
      {/* 手前の岸（坂）。カメラの下に水面を入れない */}
      <mesh position={[0, -0.6, 4]} rotation={[-Math.PI / 2 + 0.12, 0, 0]} receiveShadow><planeGeometry args={[120, 14]} /><meshStandardMaterial color="#857a5a" roughness={1} /></mesh>
      {/* 岸の枯れたあし（太めの房。細い線にしない） */}
      {Array.from({ length: 14 }, (_, i) => (
        <mesh key={i} position={[-26 + i * 4 + random(`rx${i}`) * 2, -1.0, -2.4 - random(`rz${i}`) * 0.6]}>
          <coneGeometry args={[0.35, 1.1 + random(`rh${i}`) * 0.5, 6]} />
          <meshStandardMaterial color="#9a8a62" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, -1.4, -20]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[160, 40]} /><meshStandardMaterial color="#7c868e" roughness={0.35} metalness={0.2} /></mesh>
      <mesh position={[0, -1.0, -46]} rotation={[-Math.PI / 2 + 0.08, 0, 0]}><planeGeometry args={[160, 16]} /><meshStandardMaterial color="#6a6450" roughness={1} /></mesh>
      {[-40, -31, -22, -13, -4, 6, 15, 24, 33, 42].map((x, i) => <BareTree key={x} position={[x, -0.6, -48 - (i % 3)]} h={9 + (i % 3) * 2} seed={80 + i} />)}
      {[-12, 4].map((x, i) => <BareTree key={`n${x}`} position={[x, 0.2, 8 + (i % 2)]} h={7} seed={90 + i} />)}
      {/* 向こう岸の建物（窓の並び。文字なし） */}
      {[[-34, 14, 16], [-12, 20, 12], [10, 12, 18], [30, 24, 14]].map(([x, h, w], i) => (
        <group key={`b${x}`}>
          <mesh position={[x, h / 2 - 1, -66]}><boxGeometry args={[w, h, 10]} /><meshStandardMaterial color={["#8c7a6c", "#9a9488", "#7e6e62", "#a4a09a"][i]} roughness={0.9} /></mesh>
          <mesh position={[x, h / 2 - 1, -60.94]}><planeGeometry args={[w * 0.86, h * 0.8]} /><meshStandardMaterial map={win} roughness={0.6} /></mesh>
        </group>
      ))}
      {/* 右の橋（太い橋げたと橋脚） */}
      <group position={[21, 0, -24]}>
        <mesh position={[0, 2.6, 0]} material={concrete}><boxGeometry args={[9, 1.2, 46]} /></mesh>
        <mesh position={[0, 3.6, 0]}><boxGeometry args={[9.2, 0.6, 46]} /><meshStandardMaterial color="#7c7a74" roughness={0.9} /></mesh>
        {[-12, 0, 12].map((z) => <mesh key={z} position={[0, 0.4, z]} material={concrete}><boxGeometry args={[3, 3.6, 2]} /></mesh>)}
      </group>
      <directionalLight position={[10, 20, 20]} intensity={0.9} color="#dfe4e8" />
    </group>
  );
};

/** 夜の野原の基地局：太い一本柱（モノポール）と、上の三角の台の板のアンテナ、足もとの機器小屋と塀（金網にしない） */
const CellTower: React.FC = () => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9aa0a6", roughness: 0.5, metalness: 0.5 }), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 300]} /><meshStandardMaterial color="#2c3326" roughness={1} /></mesh>
      <mesh position={[0, 17, -30]} material={steel}><cylinderGeometry args={[0.45, 0.8, 34, 16]} /></mesh>
      <group position={[0, 32.5, -30]}>
        <mesh material={steel}><cylinderGeometry args={[2.0, 2.0, 0.3, 3]} /></mesh>
        {[0, 1, 2].map((k) => (
          <group key={k} rotation={[0, (k * Math.PI * 2) / 3, 0]}>
            {[-0.9, 0, 0.9].map((s) => (
              <mesh key={s} position={[s, 0.9, 1.7]} material={steel}><boxGeometry args={[0.32, 1.8, 0.14]} /></mesh>
            ))}
          </group>
        ))}
      </group>
      <mesh position={[3.5, 1.3, -28]}><boxGeometry args={[3, 2.6, 2.4]} /><meshStandardMaterial color="#b8b6ae" roughness={0.8} /></mesh>
      <mesh position={[0, 1.0, -24]}><boxGeometry args={[12, 2.0, 0.2]} /><meshStandardMaterial color="#8a8a84" roughness={0.9} /></mesh>
      {/* 遠くの林と家の灯り */}
      {[-60, -40, -20, 25, 45, 65].map((x, i) => <BareTree key={x} position={[x, 0, -90 - (i % 2) * 8]} h={11} seed={120 + i} />)}
      {[-35, 30].map((x) => <mesh key={x} position={[x, 1.2, -95]}><boxGeometry args={[1.2, 0.8, 0.2]} /><meshStandardMaterial color="#000" emissive="#ffcf90" emissiveIntensity={0.8} /></mesh>)}
      {/* 月明かり（柱が見える明るさ：F-052） */}
      <directionalLight position={[-30, 40, 30]} intensity={2.0} color="#b8c8e8" />
      {/* 地平線の少し明るい空（遠くの町の明かり） */}
      <mesh position={[0, 12, -160]}><planeGeometry args={[600, 30]} /><meshStandardMaterial color="#000" emissive="#6a7088" emissiveIntensity={0.5} /></mesh>
    </group>
  );
};

export const InsertColumbusDay011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0, 3.6, 10], target: [0, -0.5, -40], fov: 42 }, { pos: [0, 3.6, 9.2], target: [0, -0.5, -41], fov: 41.5 }],
    c: [{ pos: [4.6, 1.65, -1.2], target: [6.4, 1.6, -4], fov: 34 }, { pos: [4.75, 1.65, -1.45], target: [6.4, 1.6, -4], fov: 33.5 }],
    d: [{ pos: [-2.5, 1.5, 6], target: [2.4, 0.9, -6], fov: 40 }, { pos: [-2.4, 1.5, 5.3], target: [2.4, 0.9, -6.3], fov: 39.5 }],
    e: [{ pos: [-1.5, 1.7, 8], target: [1, 3, -40], fov: 42 }, { pos: [-1.5, 1.7, 7], target: [1, 3, -42], fov: 41.5 }],
    f: [{ pos: [9, 2.2, 6], target: [0, 15, -30], fov: 50 }, { pos: [8.8, 2.2, 5.2], target: [0, 15.2, -30], fov: 49.5 }],
    g: [{ pos: [1.2, 1.4, 8], target: [0, 1.5, -40], fov: 42 }, { pos: [1.2, 1.4, 7], target: [0, 1.5, -42], fov: 41.5 }],
    h: [{ pos: [-4, 9, 40], target: [3, 3, -30], fov: 42 }, { pos: [-4, 9, 39], target: [3, 3, -31], fov: 41.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  if (variant === "h") {
    // 大学の南の通り（ハイ・ストリート）を、朝に高い所から北へ引いて見る。遠くのシルエットが歩道を歩く
    return (
      <Stage fog={0.007} exposure={1.0} bg="#bcc4cc" hemi={["#e6eaee", "#5a5248", 1.5]} bloom={0}>
        <Cam006 from={from} to={to} near={0.1} far={400} />
        <HighStreetSet look="day" />
        <directionalLight position={[-30, 20, 30]} intensity={1.5} color="#fff2e0" castShadow />
        {[0, 1, 2, 3].map((k) => (
          <Figure key={k} clip="Walk_Loop" path={walker(k < 2 ? 9.2 + k * 0.5 : -9.2 - (k - 2) * 0.5, -2 - k * 4, k % 2 ? 1 : -1, 1.1)} rotationY={k % 2 ? 0 : Math.PI} timeOffset={k * 0.3} build={CROWD_06[k + 1]} glasses={false} />
        ))}
      </Stage>
    );
  }
  if (variant === "f") {
    return (
      <Stage fog={0.003} exposure={1.5} bg="#34405a" hemi={["#7080a4", "#1c1a14", 1.9]} bloom={0.3}>
        <Cam006 from={from} to={to} near={0.1} far={400} />
        <CellTower />
      </Stage>
    );
  }
  const gray = { bg: "#a9b0b6", hemi: ["#dde2e6", "#4c4a44", 1.35] as [string, string, number] };
  return (
    <Stage fog={variant === "a" ? 0.01 : 0.009} exposure={1.0} bg={gray.bg} hemi={gray.hemi} bloom={0}>
      <Cam006 from={from} to={to} near={0.1} far={300} />
      {variant === "a" ? <RiverBank /> : <Suburb wet={variant === "g"} car={variant === "d"} poster={variant === "c"} seed={variant === "e" ? 2 : 0} />}
      {variant !== "a" ? <directionalLight position={[10, 25, 15]} intensity={variant === "d" ? 1.2 : 0.8} color="#e8ecf0" /> : null}
    </Stage>
  );
};

/* ---------- phone_2006：折りたたみの携帯電話 ---------- */

const keypadTex = () =>
  canvasTex("keypad011", 128, 192, (c) => {
    c.fillStyle = "#1c1e22"; c.fillRect(0, 0, 128, 192);
    c.fillStyle = "#4a4e56";
    for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) c.fillRect(14 + k * 36, 50 + r * 27, 28, 18);
    c.fillStyle = "#5a5e66"; c.fillRect(40, 10, 48, 30);
  });

/** 角の丸い板（電話の半分）。幅 w、長さ l、厚さ t。原点は一端の中央（+z へ伸びる） */
const roundSlab = (w: number, l: number, t: number, r: number) => {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2 + r, 0); sh.lineTo(w / 2 - r, 0); sh.quadraticCurveTo(w / 2, 0, w / 2, r);
  sh.lineTo(w / 2, l - r); sh.quadraticCurveTo(w / 2, l, w / 2 - r, l); sh.lineTo(-w / 2 + r, l);
  sh.quadraticCurveTo(-w / 2, l, -w / 2, l - r); sh.lineTo(-w / 2, r); sh.quadraticCurveTo(-w / 2, 0, -w / 2 + r, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: t * 0.6, bevelEnabled: true, bevelThickness: t * 0.2, bevelSize: t * 0.2, bevelSegments: 3, curveSegments: 8 });
  g.rotateX(Math.PI / 2); // 形の y を +z に、厚みを下（-y）へ
  g.translate(0, t * 0.8, 0);
  return g;
};

/** 折りたたみの携帯電話（2006年の形。銀と黒、文字なし）。open は開き具合 0〜1、glow は画面の光 */
export const FlipPhone: React.FC<{ position: V3; rotation?: V3; open: number; glow: number; s?: number; light?: number }> = ({ position, rotation = [0, 0, 0], open, glow, s = 1, light = 0.06 }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b4b8be", roughness: 0.35, metalness: 0.6 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#16181c", roughness: 0.4 }), []);
  const geo = useMemo(() => roundSlab(0.05, 0.1, 0.014, 0.012), []);
  const pad = keypadTex();
  const ang = Math.PI * 0.94 * open; // 開いた角度（閉じて 0）
  return (
    <group position={position} rotation={rotation} scale={s}>
      {/* 下の半分（原点は蝶番） */}
      <mesh geometry={geo} material={shell} castShadow />
      <mesh position={[0, 0.0145, 0.052]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.042, 0.088]} /><meshStandardMaterial map={pad} roughness={0.5} /></mesh>
      <mesh position={[0, 0.013, 0.002]} rotation={[0, 0, Math.PI / 2]} material={dark}><cylinderGeometry args={[0.009, 0.009, 0.05, 14]} /></mesh>
      {/* 上の半分（蝶番で回る） */}
      <group position={[0, 0.0145, 0]} rotation={[-ang, 0, 0]}>
        <mesh geometry={geo} material={shell} castShadow position={[0, -0.0005, 0]} />
        {/* 内側の画面（閉じると下の半分に重なる面）。文字は描かない */}
        <mesh position={[0, -0.0008, 0.058]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.038, 0.048]} /><meshStandardMaterial color="#0e1218" emissive="#bcd8f0" emissiveIntensity={glow * 0.9} roughness={0.3} /></mesh>
        {/* 外側の小さな窓（閉じたとき上に来る面）と、黒い帯 */}
        <mesh position={[0, 0.0146, 0.03]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.026, 0.022]} /><meshStandardMaterial color="#0c0e12" roughness={0.2} /></mesh>
        <mesh position={[0, 0.0146, 0.075]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.044, 0.01]} /><meshStandardMaterial color="#2a2c30" roughness={0.4} /></mesh>
      </group>
      {glow > 0.02 && light > 0 ? <pointLight position={[0, 0.12, 0.12]} intensity={glow * light} distance={0.8} color="#bcd8f0" /> : null}
    </group>
  );
};

/** 部屋（机、壁、窓）。night なら窓の外は夜の街の弱い灯り */
const Room: React.FC<{ night: boolean }> = ({ night }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[8, 8]} /><meshStandardMaterial color={night ? "#2a2420" : "#6a5a4a"} roughness={0.9} /></mesh>
    <mesh position={[0, 1.4, -1.2]}><planeGeometry args={[8, 2.8]} /><meshStandardMaterial color={night ? "#3a3c44" : "#c9c4b8"} roughness={0.95} /></mesh>
    <mesh position={[0.9, 1.5, -1.18]}><planeGeometry args={[1.2, 1.0]} /><meshStandardMaterial color="#000" emissive={night ? "#3a4a66" : "#dfe6ec"} emissiveIntensity={night ? 0.5 : 0.9} /></mesh>
    {/* 窓の外の遠い灯り（夜） */}
    {night ? [[0.6, 1.2], [1.1, 1.35], [0.75, 1.6], [1.25, 1.15]].map(([x, y], k) => (
      <mesh key={k} position={[x, y, -1.17]}><circleGeometry args={[0.02, 10]} /><meshStandardMaterial color="#000" emissive="#ffcf90" emissiveIntensity={1.0} /></mesh>
    )) : null}
    <Desk position={[0, 0, -0.6]} w={1.6} />
  </group>
);

export const InsertPhone011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (variant === "b") {
    // 夜、手に持った開いた電話（手元だけ）。ゆっくり少し動く
    const sway = Math.sin(t * 0.6) * 0.01;
    return (
      <Stage fog={0} exposure={1.4} bg="#1c2230" hemi={["#5a6a8a", "#1c1814", 1.6]} bloom={0.2}>
        <Cam006 from={{ pos: [0.32, 1.12, 0.36], target: [0.0, 0.98, -0.05], fov: 40 }} to={{ pos: [0.3, 1.12, 0.33], target: [0.0, 0.98, -0.05], fov: 39.5 }} near={0.02} far={20} />
        <Room night />
        <pointLight position={[-0.8, 1.9, 0.6]} intensity={2.2} distance={5} color="#d8c8b0" />
        <group position={[0, 0.98 + sway, -0.02]} rotation={[0.55, 0.25, 0]}>
          <FlipPhone position={[0, 0, 0]} open={1} glow={0.8} s={1.4} light={0} />
          {/* 手のひらは電話の下側。腕は手前の下へ */}
          <Forearm position={[0, -0.045, 0.2]} rotation={[-0.25, Math.PI, 0]} />
        </group>
        <pointLight position={[0.2, 1.3, 0.3]} intensity={0.35} distance={1.5} color="#bcd0e6" />
        {/* 部屋の奥の小さな卓上灯（手と電話の形が見える明るさに） */}
        <pointLight position={[-0.9, 1.25, -0.9]} intensity={3.5} distance={4} color="#e8c89a" />
        <mesh position={[-0.9, 1.0, -0.95]}><cylinderGeometry args={[0.1, 0.16, 0.18, 16]} /><meshStandardMaterial color="#2a2420" emissive="#ffd8a0" emissiveIntensity={0.6} /></mesh>
      </Stage>
    );
  }
  // a：昼の机の上の閉じた電話 ／ c：夜の机の上で、開いた電話の画面の光がゆっくり消える
  const night = variant === "c";
  const glow = night ? interpolate(frame, [dur * 0.2, dur * 0.85], [1, 0.05], clamp) : 0;
  return (
    <Stage fog={0} exposure={night ? 1.3 : 1.0} bg={night ? "#141820" : "#d0d0cc"} hemi={night ? ["#3a4a66", "#141010", 0.8] : ["#f0eee8", "#5a5048", 1.2]} bloom={night ? 0.15 : 0}>
      <Cam006 from={{ pos: [0.22, 1.02, -0.2], target: [0, 0.77, -0.55], fov: 36 }} to={{ pos: [0.21, 1.01, -0.23], target: [0, 0.77, -0.55], fov: 35.5 }} near={0.02} far={20} />
      <Room night={night} />
      {night ? <pointLight position={[-0.7, 1.6, 0.3]} intensity={1.6} distance={4} color="#c8b8a0" /> : <directionalLight position={[1.5, 3, 1]} intensity={1.4} color="#fff6e8" />}
      <FlipPhone position={[0, 0.762, -0.55]} rotation={[0, 0.4, 0]} open={night ? 0.62 : 0} glow={glow} s={1.8} light={0.12} />
      {/* 机の上の物（文字なし） */}
      <PaperStack position={[-0.45, 0.762, -0.62]} rotY={0.2} seed={7} n={4} />
      <mesh position={[0.45, 0.82, -0.75]}><cylinderGeometry args={[0.04, 0.04, 0.11, 16]} /><meshStandardMaterial color="#7a6a58" roughness={0.6} /></mesh>
    </Stage>
  );
};

/* ---------- airport_2006：搭乗口と出発ロビー ---------- */

/** 双発の旅客機（塗装・ロゴ・文字なし）。原点は胴体の中心、機首は +x */
const Airliner: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const white = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e4e6e8", roughness: 0.45, metalness: 0.15 }), []);
  const gray = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9a9ea4", roughness: 0.5, metalness: 0.3 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={white}><capsuleGeometry args={[1.9, 30, 8, 24]} /></mesh>
      {/* 主翼と水平尾翼（後退角） */}
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[-1.5, -0.6, s * 8]} rotation={[0, s * 0.45, 0]} material={gray}><boxGeometry args={[4.2, 0.35, 14]} /></mesh>
          <mesh position={[-15.5, 0.6, s * 3.6]} rotation={[0, s * 0.5, 0]} material={gray}><boxGeometry args={[2.4, 0.2, 5.6]} /></mesh>
          {/* エンジン */}
          <mesh position={[0.6, -1.9, s * 6]} rotation={[0, 0, Math.PI / 2]} material={gray}><cylinderGeometry args={[1.05, 0.95, 3.6, 20]} /></mesh>
        </group>
      ))}
      {/* 垂直尾翼 */}
      <mesh position={[-15.0, 3.6, 0]} rotation={[0, 0, 0.45]} material={white}><boxGeometry args={[3.4, 5.0, 0.35]} /></mesh>
      {/* 操縦室の窓（暗い帯） */}
      <mesh position={[16.4, 0.7, 0]}><boxGeometry args={[0.8, 0.45, 2.6]} /><meshStandardMaterial color="#1a2028" roughness={0.3} /></mesh>
      {/* 脚（太め） */}
      {[[13, 0], [-1.5, 2.4], [-1.5, -2.4]].map(([x, z], k) => (
        <group key={k} position={[x, -2.2, z]}>
          <mesh material={gray}><cylinderGeometry args={[0.16, 0.16, 1.4, 10]} /></mesh>
          <mesh position={[0, -0.75, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.45, 0.45, 0.5, 18]} /><meshStandardMaterial color="#151515" roughness={0.9} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** 出発の表示板（灰色と琥珀の帯だけ。文字は描かない） */
const boardTex = () =>
  canvasTex("board011", 512, 320, (c) => {
    c.fillStyle = "#101216"; c.fillRect(0, 0, 512, 320);
    for (let r = 0; r < 10; r++) {
      const y = 18 + r * 30;
      c.fillStyle = "#3a3e44"; c.fillRect(16, y, 480, 20);
      c.fillStyle = "rgba(230,170,80,0.75)"; c.fillRect(24, y + 5, 60 + random(`bd${r}`) * 40, 10);
      c.fillStyle = "rgba(200,205,210,0.55)"; c.fillRect(140, y + 5, 120 + random(`be${r}`) * 120, 10);
      c.fillStyle = "rgba(230,170,80,0.6)"; c.fillRect(420, y + 5, 50, 10);
    }
  });

export const InsertAirport011: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    const board = boardTex();
    return (
      <Stage fog={0.012} exposure={1.0} bg="#c8ccd0" hemi={["#eef0f2", "#6a6258", 1.4]} bloom={0}>
        <Cam006 from={{ pos: [0, 1.7, 10], target: [0, 3.2, -12], fov: 46 }} to={{ pos: [0, 1.7, 9.2], target: [0, 3.2, -12.5], fov: 45.5 }} near={0.1} far={200} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[60, 60]} /><meshStandardMaterial color="#b4aea2" roughness={0.35} metalness={0.1} /></mesh>
        <mesh position={[0, 6, -14]}><planeGeometry args={[40, 12]} /><meshStandardMaterial color="#d8d6d0" roughness={0.9} /></mesh>
        {/* 天井（明るい板）と天窓の光 */}
        <mesh position={[0, 9, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#e6e6e2" roughness={0.9} /></mesh>
        {[-8, 0, 8].map((x) => <mesh key={x} position={[x, 8.98, -4]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[3, 14]} /><meshStandardMaterial color="#000" emissive="#f4f6f4" emissiveIntensity={1.0} side={THREE.DoubleSide} /></mesh>)}
        {/* 表示板 */}
        <mesh position={[0, 4.6, -13.9]}><boxGeometry args={[6.6, 4.2, 0.3]} /><meshStandardMaterial color="#202226" roughness={0.6} /></mesh>
        <mesh position={[0, 4.6, -13.74]}><planeGeometry args={[6.2, 3.8]} /><meshStandardMaterial map={board} emissive="#ffffff" emissiveMap={board} emissiveIntensity={0.6} roughness={0.4} /></mesh>
        {/* 受付の台の列（遠く） */}
        {[-12, -6, 6, 12].map((x) => <mesh key={x} position={[x, 0.55, -11]}><boxGeometry args={[4.5, 1.1, 1.0]} /><meshStandardMaterial color="#7a8088" roughness={0.6} /></mesh>)}
        <pointLight position={[0, 6, 2]} intensity={40} distance={30} color="#f4f2ec" />
        {[0, 1, 2, 3].map((k) => (
          <Figure key={k} clip="Walk_Loop" path={(t) => [-6 + k * 4, 0, -7 + (k % 2 ? 1 : -1) * 0.8 * t]} rotationY={k % 2 ? 0 : Math.PI} timeOffset={k * 0.3} build={CROWD_06[k]} glasses={false} />
        ))}
      </Stage>
    );
  }
  // a：朝の搭乗口。手前の空いた椅子、大きな窓の外に双発の旅客機（窓の桟は太く少なく、カメラは前後にだけ動く）
  return (
    <Stage fog={0.006} exposure={1.0} bg="#c4ccd4" hemi={["#e8ecf0", "#5a5248", 1.3]} bloom={0}>
      <Cam006 from={{ pos: [-1.0, 1.45, 4.2], target: [0.5, 1.7, -8], fov: 44 }} to={{ pos: [-1.0, 1.45, 3.7], target: [0.5, 1.7, -8.5], fov: 43.5 }} near={0.05} far={300} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[40, 30]} /><meshStandardMaterial color="#5a5e6a" roughness={0.95} /></mesh>
      {/* 窓の壁（ガラスは透明に近い面、桟は太く少なく） */}
      <mesh position={[0, 3, -4.5]}><planeGeometry args={[24, 6]} /><meshStandardMaterial color="#cfd8e0" transparent opacity={0.12} roughness={0.1} depthWrite={false} /></mesh>
      {[-12, -6, 0, 6, 12].map((x) => <mesh key={x} position={[x, 3, -4.45]}><boxGeometry args={[0.22, 6, 0.2]} /><meshStandardMaterial color="#3a3e44" roughness={0.6} /></mesh>)}
      <mesh position={[0, 0.25, -4.45]}><boxGeometry args={[24, 0.5, 0.25]} /><meshStandardMaterial color="#3a3e44" roughness={0.6} /></mesh>
      {/* 外：駐機場と旅客機、遠くの低い建物 */}
      <mesh position={[0, -0.02, -60]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[300, 110]} /><meshStandardMaterial color="#8a8c8e" roughness={0.9} /></mesh>
      <Airliner position={[4, 3.4, -46]} rotY={0.75} />
      {[-60, -20, 30, 70].map((x) => <mesh key={x} position={[x, 3, -110]}><boxGeometry args={[30, 6, 10]} /><meshStandardMaterial color="#a8aaa8" roughness={0.9} /></mesh>)}
      <directionalLight position={[30, 20, -40]} intensity={1.5} color="#fff0dc" />
      {/* 椅子の列（手前の列の1つが空いている。座る人は遠い列に） */}
      <ChairRow position={[-2.6, 0, 1.6]} n={7} color="#3c4a5e" />
      <ChairRow position={[-2.6, 0, -1.2]} n={7} color="#3c4a5e" />
      <Figure clip="Sitting_Idle_Loop" position={[-1.36, 0, -1.15]} rotationY={0} build={CROWD_06[0]} glasses={false} />
      <Figure clip="Sitting_Idle_Loop" position={[1.12, 0, -1.15]} rotationY={0} timeOffset={1.1} build={CROWD_06[4]} glasses={false} />
      <Figure clip="Idle_Loop" position={[4.5, 0, -3.2]} rotationY={Math.PI} build={CROWD_06[5]} glasses={false} />
    </Stage>
  );
};

/* ---------- detective_desk：警察の事務所 ---------- */

/** ブラウン管の小さなモニター（灰色の光だけ。映像の中身は描かない） */
const screenTex = () =>
  canvasTex("screen011", 128, 96, (c) => {
    const g = c.createRadialGradient(64, 48, 5, 64, 48, 80);
    g.addColorStop(0, "#c8d2d8"); g.addColorStop(1, "#5c6870");
    c.fillStyle = g; c.fillRect(0, 0, 128, 96);
  });
const Crt: React.FC<{ position: V3; rotY?: number; s?: number; glow?: number }> = ({ position, rotY = 0, s = 1, glow = 0.35 }) => {
  const tex = screenTex();
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={s}>
      <mesh castShadow><boxGeometry args={[0.42, 0.36, 0.4]} /><meshStandardMaterial color="#2c2c2e" roughness={0.6} /></mesh>
      <mesh position={[0, 0.01, 0.201]}><planeGeometry args={[0.33, 0.25]} /><meshStandardMaterial map={tex} color="#7a8690" emissive="#8a9cac" emissiveMap={tex} emissiveIntensity={glow} roughness={0.3} /></mesh>
      <pointLight position={[0, 0, 0.45]} intensity={0.6 * glow} distance={1.6} color="#a8bccc" />
    </group>
  );
};
/** ビデオデッキ（差し込み口の暗い線とボタンだけ。文字・ロゴなし） */
const Vcr: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh castShadow><boxGeometry args={[0.43, 0.1, 0.32]} /><meshStandardMaterial color="#26262a" roughness={0.5} /></mesh>
    <mesh position={[-0.05, 0.015, 0.161]}><planeGeometry args={[0.2, 0.025]} /><meshStandardMaterial color="#050505" roughness={0.8} /></mesh>
    {[0.1, 0.13, 0.16, 0.19].map((x) => <mesh key={x} position={[x, -0.02, 0.163]}><boxGeometry args={[0.022, 0.014, 0.006]} /><meshStandardMaterial color="#5a5c60" roughness={0.5} /></mesh>)}
    <mesh position={[0.15, 0.022, 0.161]}><planeGeometry args={[0.07, 0.018]} /><meshStandardMaterial color="#0a0a0a" emissive="#6fcf8a" emissiveIntensity={0.18} /></mesh>
  </group>
);
/** ビデオテープ（黒い箱に白いラベルの四角。文字なし） */
const Tape: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow><boxGeometry args={[0.188, 0.025, 0.104]} /><meshStandardMaterial color="#141414" roughness={0.5} /></mesh>
    <mesh position={[0, 0.0128, 0.0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.1, 0.05]} /><meshStandardMaterial color="#d8d4c8" roughness={0.9} /></mesh>
  </group>
);
/** 2006年の事務用の電話（ボタンの多いベージュの箱）／2020年代の電話（黒、小さな画面は灰色） */
const OfficePhone: React.FC<{ position: V3; rotY?: number; modern?: boolean }> = ({ position, rotY = 0, modern = false }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.035, 0]} rotation={[0.15, 0, 0]} castShadow><boxGeometry args={[0.22, 0.06, 0.2]} /><meshStandardMaterial color={modern ? "#1c1d20" : "#c8c0ae"} roughness={0.5} /></mesh>
    <mesh position={[-0.075, 0.085, 0]} rotation={[Math.PI / 2, 0, 0]}><capsuleGeometry args={[0.024, 0.16, 4, 8]} /><meshStandardMaterial color={modern ? "#141518" : "#bcb4a2"} roughness={0.5} /></mesh>
    {Array.from({ length: 12 }, (_, k) => (
      <mesh key={k} position={[0.01 + (k % 3) * 0.028, 0.068 - Math.floor(k / 3) * 0.006, -0.04 + Math.floor(k / 3) * 0.028]} rotation={[0.15, 0, 0]}><boxGeometry args={[0.018, 0.006, 0.016]} /><meshStandardMaterial color={modern ? "#3a3c40" : "#8e877a"} roughness={0.5} /></mesh>
    ))}
    {modern ? <mesh position={[0.04, 0.069, -0.075]} rotation={[-Math.PI / 2 + 0.15, 0, 0]}><planeGeometry args={[0.09, 0.03]} /><meshStandardMaterial color="#000" emissive="#8a9aa6" emissiveIntensity={0.4} /></mesh> : null}
  </group>
);
/** メモの束（罫線と、読めない短い線だけ） */
const notesTex = () =>
  canvasTex("notes011", 256, 320, (c) => {
    c.fillStyle = "#f0e9a8"; c.fillRect(0, 0, 256, 320);
    c.strokeStyle = "rgba(90,120,170,0.5)"; c.lineWidth = 2;
    for (let y = 40; y < 320; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
    c.strokeStyle = "rgba(40,40,60,0.55)"; c.lineWidth = 3;
    for (let r = 0; r < 6; r++) {
      const y = 58 + r * 44;
      c.beginPath(); c.moveTo(24, y);
      for (let x = 24; x < 120 + random(`nt${r}`) * 90; x += 10) c.lineTo(x, y + (random(`nn${r}${x}`) - 0.5) * 6);
      c.stroke();
    }
  });

/** 事務所の部屋。y2006 なら薄いベージュの壁と蛍光灯、窓にブラインド */
const Office: React.FC<{ modern?: boolean }> = ({ modern = false }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 8]} /><meshStandardMaterial color={modern ? "#4c5056" : "#5c5650"} roughness={0.95} /></mesh>
    <mesh position={[0, 1.4, -3]}><planeGeometry args={[10, 2.8]} /><meshStandardMaterial color={modern ? "#c6cacc" : "#c8bea8"} roughness={0.9} /></mesh>
    <mesh position={[-4, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[8, 2.8]} /><meshStandardMaterial color={modern ? "#bcc0c2" : "#bfb5a0"} roughness={0.9} /></mesh>
    <mesh position={[4, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[8, 2.8]} /><meshStandardMaterial color={modern ? "#bcc0c2" : "#bfb5a0"} roughness={0.9} /></mesh>
    <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#d8d6d0" roughness={0.95} /></mesh>
    <CeilingLights y={2.78} xs={[-2, 1.5]} zs={[-1.2, 1.2]} glow={0.85} />
    <pointLight position={[0, 2.5, 0]} intensity={8} distance={12} color="#eef0ea" />
    {/* 東の窓（ブラインドの板は太め。外は曇りの昼） */}
    <group position={[3.97, 1.6, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh><planeGeometry args={[1.8, 1.3]} /><meshStandardMaterial color="#000" emissive="#d0d6da" emissiveIntensity={0.9} /></mesh>
      {Array.from({ length: 10 }, (_, k) => (
        <mesh key={k} position={[0, -0.58 + k * 0.13, 0.02]} rotation={[0.6, 0, 0]}><planeGeometry args={[1.8, 0.09]} /><meshStandardMaterial color="#dcdad2" roughness={0.7} side={THREE.DoubleSide} /></mesh>
      ))}
    </group>
  </group>
);

export const InsertDetectiveDesk011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const p = interpolate(frame, [dur * 0.1, dur * 0.7], [0, 1], { ...clamp, easing: (x) => x * x * (3 - 2 * x) });
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.75, 1.25, -0.55], target: [-0.05, 0.86, -1.6], fov: 40 }, { pos: [0.7, 1.24, -0.62], target: [-0.05, 0.86, -1.6], fov: 39.5 }],
    e: [{ pos: [0.12, 1.02, -0.95], target: [-0.12, 0.86, -1.6], fov: 40 }, { pos: [0.11, 1.01, -1.0], target: [-0.12, 0.86, -1.6], fov: 39.5 }],
    b: [{ pos: [1.05, 1.35, -0.1], target: [0.2, 0.8, -1.5], fov: 40 }, { pos: [1.0, 1.34, -0.18], target: [0.2, 0.8, -1.5], fov: 39.5 }],
    c: [{ pos: [1.4, 1.4, 1.2], target: [-1.4, 1.05, -2.8], fov: 42 }, { pos: [1.3, 1.38, 1.05], target: [-1.4, 1.05, -2.8], fov: 41.5 }],
    d: [{ pos: [0.6, 1.4, -0.6], target: [0, 0.76, -1.55], fov: 38 }, { pos: [0.56, 1.38, -0.66], target: [0, 0.76, -1.55], fov: 37.5 }],
    f: [{ pos: [0.55, 1.25, -0.8], target: [0.05, 0.76, -1.6], fov: 36 }, { pos: [0.52, 1.24, -0.85], target: [0.05, 0.76, -1.6], fov: 35.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const modern = variant === "d" || variant === "f";
  return (
    <Stage fog={0.006} exposure={1.0} bloom={0} bg="#9aa0a4" hemi={["#eef0f2", "#4a4a48", 0.9]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      <Office modern={modern} />
      {variant === "a" || variant === "e" ? (
        <group>
          <Desk position={[0, 0, -1.6]} w={1.6} />
          <Crt position={[0.25, 0.94, -1.8]} rotY={-0.15} s={0.9} glow={0.4} />
          <Vcr position={[-0.35, 0.81, -1.55]} rotY={0.1} />
          <PaperStack position={[0.6, 0.762, -1.35]} rotY={0.1} seed={2} n={5} />
          {/* a：テープを差し込む手元（ゆっくり奥へ）／e：ボタンに置いた指 */}
          {variant === "a" ? (
            <group rotation={[0, 0.1, 0]} position={[-0.35, 0.81, -1.55]}>
              <Tape position={[-0.05, 0.016, 0.26 - p * 0.09]} />
              <Forearm position={[-0.05, 0.03, 0.37 - p * 0.09]} rotation={[0.05, Math.PI, 0]} />
            </group>
          ) : (
            <group rotation={[0, 0.1, 0]} position={[-0.35, 0.81, -1.55]}>
              <Forearm position={[0.14, -0.012, 0.29]} rotation={[0.15, Math.PI - 0.15, 0]} point />
            </group>
          )}
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          <Desk position={[0.2, 0, -1.5]} w={1.6} />
          <OfficePhone position={[0.65, 0.762, -1.35]} rotY={-0.4} />
          <PaperStack position={[-0.1, 0.762, -1.4]} rotY={0.15} seed={3} n={9} />
          <PaperStack position={[0.15, 0.762, -1.65]} rotY={-0.1} seed={5} n={14} />
          <FileBox position={[-0.35, 0.762, -1.7]} rotY={0.1} seed={1} />
        </group>
      ) : null}
      {variant === "c" ? (
        <group position={[-1.2, 0, -2.75]}>
          {[-1.2, 0, 1.2].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {[0.05, 0.55, 1.05, 1.55, 2.05].map((y) => (
                <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.15, 0.03, 0.45]} /><meshStandardMaterial color="#7a7e82" roughness={0.5} metalness={0.4} /></mesh>
              ))}
              {[-0.57, 0.57].map((sx) => (
                <mesh key={sx} position={[sx, 1.05, 0]}><boxGeometry args={[0.05, 2.1, 0.45]} /><meshStandardMaterial color="#6a6e72" roughness={0.5} metalness={0.4} /></mesh>
              ))}
              {[0.07, 0.57, 1.07, 1.57].flatMap((y, r) => [-0.27, 0.22].map((bx, k) => (
                <FileBox key={`${y}${bx}`} position={[bx, y, 0.02]} rotY={(random(`db${x}${r}${k}`) - 0.5) * 0.08} seed={r * 2 + k + Math.round(x) + 3} lid />
              )))}
            </group>
          ))}
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          <Desk position={[0, 0, -1.6]} w={1.6} />
          {/* 薄い画面（消えている）とキーボード */}
          <mesh position={[0.35, 1.0, -1.85]}><boxGeometry args={[0.55, 0.34, 0.03]} /><meshStandardMaterial color="#121316" roughness={0.4} /></mesh>
          <mesh position={[0.35, 0.82, -1.82]}><boxGeometry args={[0.06, 0.12, 0.06]} /><meshStandardMaterial color="#1a1b1e" roughness={0.5} /></mesh>
          <mesh position={[0.3, 0.77, -1.5]}><boxGeometry args={[0.42, 0.02, 0.14]} /><meshStandardMaterial color="#202226" roughness={0.6} /></mesh>
          <PaperStack position={[-0.15, 0.762, -1.5]} rotY={0.05} seed={1} n={6} />
          {/* 手元：上から資料を置く（ゆっくり下りる） */}
          <group position={[-0.15, 0.79 + (1 - p) * 0.12, -1.5]}>
            <PaperStack position={[0.01, 0, 0.01]} rotY={0.12} seed={4} n={3} />
            <Forearm position={[0.02, 0.03, 0.2]} rotation={[0.25, Math.PI, 0]} sleeve="#3a3e48" />
          </group>
        </group>
      ) : null}
      {variant === "f" ? (
        <group>
          <Desk position={[0, 0, -1.6]} w={1.6} />
          <OfficePhone position={[0.3, 0.762, -1.62]} rotY={-0.3} modern />
          <group position={[-0.12, 0.765, -1.5]} rotation={[0, 0.15, 0]}>
            {[0, 1, 2].map((k) => (
              <mesh key={k} position={[k * 0.006, k * 0.003, -k * 0.004]} rotation={[-Math.PI / 2, 0, k * 0.05]}><planeGeometry args={[0.2, 0.25]} /><meshStandardMaterial map={notesTex()} roughness={0.95} /></mesh>
            ))}
          </group>
          <mesh position={[0.05, 0.77, -1.38]} rotation={[0, 0.6, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.14, 8]} /><meshStandardMaterial color="#1a3a8a" roughness={0.5} /></mesh>
        </group>
      ) : null}
    </Stage>
  );
};
