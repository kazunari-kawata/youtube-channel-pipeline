/**
 * 004 テッド・バンディ（1972〜1989年）のイメージ映像。日常の場面と、人のいない場所だけ（CLAUDE.md、F-065）。
 *   campus          1970年代の大学の中庭（れんがの校舎、大きな木、芝生の道、外灯）。
 *                   a 夕方の引き、b 歩く学生（本人。顔のないシルエット）、c 図書館の入口の階段を下から、d 夜の外灯、e 朝の低い所から、g 夕方のベンチ、h 夜を高い所から引く
 *   college_street  夜の大学町の通り（古い木、ポーチの灯りの木造の家並み、ナトリウム灯）。a 通りの奥へ、b 反対の向きから
 *   hotline         夜の電話相談の部屋（机に並ぶダイヤル式の電話、卓上の灯り）。a
 *   campaign        1970年代の選挙事務所（積んだ白いビラ、文字のない看板、タイプライター）。a、b 別の角度
 *   lakepark        夏の湖畔の州立公園の駐車場（木々、湖面、止まった当時の車）。a 引き、b 助手席の窓につり布の掛かった小さな車、c 午後遅くの遠景
 *   carseat         車の中。a 助手席の腕のつり布と畳んだ上着（台本では使わない）、b 後ろの座席から前へ、c 後ろから運転席の本人と助手席の女性、d 走る車の中の2人を前の角から（F-080）
 *   mall            夜のショッピングモールの駐車場（平屋の建物、看板の文字なし、ナトリウム灯）。a 引き、b 灯りの下の明るい色の小さな車
 *   winterjail      雪の小さな町の、れんがの郡の建物（夜）。a
 *   courtroom       1979年の法廷（判事席、陪審席、弁護人の机、テレビカメラ）。
 *                   a 引き（演台に立つ被告の後ろ姿）、b 傍聴席の後ろから（無人）、c テレビカメラに寄る、d 陪審席、e 判事席を見上げる、g 弁護人の机の法律用箋
 *   courtroom_fed   1987年の連邦裁判所の法廷（昼の窓の光、明るい木）。a 引き、b 証言台、c 窓の光の判事席
 *   aspen_court     コロラド州アスペンの郡の裁判所（1977年。本物の見た目に寄せる）。a 正面の芝生から見上げる、b 左の前から斜めに
 *   hospital        1974年の病院の治療室（夜）。a 入口から引き、b モニターと点滴の台に寄る。女性は毛布の形と頭だけ
 *   interview       刑務所の面会室（1980〜1989年）。a 本人と捜査官、b 録音機に寄る、c 捜査官の肩越し、d 録音機に向かって話す本人、e 本人と精神科医
 *   figures_004     確認用：本人の2つの服装（学生、スーツ）。台本では使わない（Figure-Check の代わりに Scene-Check で見る）
 *
 * 女性（被害者）は描かない。本人と他人が同じ画面にいる絵、車に人を乗せる・連れ去る動きは描かない（F-065）。
 * 実在の店名・車名・ロゴ・政党の印・局のしるしは入れない。赤い光は使わない。
 * チラつき対策（CLAUDE.md）：カメラはゆっくり、細い線や細かい縦の並びを正面に置かない、走る光を置かない、小さく明るい物にブルームを掛けない。
 */
import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { Car80s, Storefront } from "./Era80s";
import { BrickMaterial, Camera, CamKey, SceneProps, Stage, StreetLamp } from "./Inserts";

/* ---------- 本人の服装（plan.md の人物の設定。FBI の電報の特徴：細身で筋肉質、濃い茶色の波打つ髪を右で分ける、眼鏡なし） ---------- */

// 1970年代の学生：襟付きのシャツにセーター、スラックス。002（ダーマー）の体つきは流用しない（肩幅をやや広く）
export const BUNDY_STUDENT: Build = { shoulder: 0.9, width: 1.0, jacket: "#4b4a3e", trousers: "#55524a", shoes: "#1a1512", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#c9c1ad" } };
// 1979年の法廷：スーツ、白いシャツ、ネクタイ（F-036：襟と V とネクタイまで見せる）
export const BUNDY_SUIT: Build = { shoulder: 0.9, width: 1.0, jacket: "#3a3a3c", trousers: "#333335", shoes: "#141210", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#d6d2c8", tie: "#2b2f3d" } };
/** 1974年夏、湖畔の公園の本人（F-074）。赤茶のシャツとジーンズ、左腕の白いつり布。服を白にするとつり布が服に溶けて見えないので、服は濃い色にする（F-080。記録の服装は未確認） */
export const BUNDY_SUMMER: Build = { shoulder: 0.9, width: 1.0, jacket: "#7d4a2c", trousers: "#3a4660", shoes: "#2a231d", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#7d4a2c" }, sling: "#f1ede4" };
/** つり布の左腕の形（Figure の fixed）。上腕は下へ少し前に、前腕は体の前を横に（肘 約90度）。remotion/arm_pose.mjs で肘と手首の位置から求めた */
export const SLING_ARM: Record<string, [number, number, number]> = { "DEF-upper_armL": [1.619, -0.038, -2.702], "DEF-forearmL": [1.005, 0.552, 0.622] };
/** 右手を、右隣を歩く女性の二の腕に添える（歩きながら。F-074）。remotion/arm_pose.mjs で肘と手首の位置から求めた */
export const TOUCH_ARM: Record<string, [number, number, number]> = { "DEF-upper_armR": [1.08, -1.042, 2.231], "DEF-forearmR": [0.678, -0.021, -0.714] };
/** 右手の財布を、向かいの人に見せる（胸の高さで前へ） */
export const SHOW_ARM: Record<string, [number, number, number]> = { "DEF-upper_armR": [0.654, -0.037, 2.381], "DEF-forearmR": [0.533, 0.004, 0] };
/** 1974年11月、ユタのモールの本人（F-074）。警官を名乗った夜。上着とシャツ（記章や制服ではない） */
export const BUNDY_PLAIN: Build = { shoulder: 0.9, width: 1.0, jacket: "#4a4640", trousers: "#2f2d2a", shoes: "#141210", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#cfc8b8" } };
const BUNDY_PLAIN_WALLET: Build = { ...BUNDY_PLAIN, wallet: "#2a1c14" };
/** 1974年夏の女性（湖畔の公園。F-074）。顔のないシルエット。白いブラウスとデニムのスカート、まとめ髪 */
export const WOMAN_74_SUMMER: Build = { shoulder: 0.76, width: 0.84, jacket: "#ece6d8", trousers: "#16110e", shoes: "#cdbfa8", skin: "#16110e", hair: "#5b3f28", skirt: "#506f96", bun: false, longHair: true, female: "blouse" };
/** 1974年夏の女性、もう1人（公園の人出） */
export const WOMAN_74_SUMMER_B: Build = { shoulder: 0.76, width: 0.84, jacket: "#d6b14c", trousers: "#16110e", shoes: "#e0d8c8", skin: "#16110e", hair: "#2e2018", skirt: "#e3ddcf", bun: false, longHair: true, female: "blouse" };
/** 1967〜1973年に本人と付き合っていた女性（大学の中庭。2026-11-30 ユーザー指示）。長い黒髪、薄いばら色のカーディガンと紺のスカート（記録の服装ではない） */
// ブラウスは淡い青（2026-11-30：桃色だと、後ろから見たとき素肌に見えた）
export const WOMAN_67: Build = { shoulder: 0.76, width: 0.84, jacket: "#a6b4c8", trousers: "#16110e", shoes: "#2a2420", skin: "#16110e", hair: "#2a1c14", skirt: "#33415a", bun: false, longHair: true, female: "blouse" };
/** 1980〜1989年、フロリダの刑務所の本人（面会室）。水色の囚人服のシャツと濃いズボン（記章・番号は付けない） */
export const BUNDY_PRISON89: Build = { shoulder: 0.9, width: 1.0, jacket: "#7f95aa", trousers: "#2f3440", shoes: "#1a1816", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#7f95aa" } };
/** 1989年、面会室の捜査官（背広とネクタイ。特定の人物に似せない） */
const INVESTIGATOR_89: Build = { shoulder: 0.94, width: 1.06, jacket: "#3d4148", trousers: "#34373d", shoes: "#141414", skin: "#16110e", hair: "#4a4036", suit: { shirt: "#dcd8ce", tie: "#5a2f2f" } };
/** 1974年、病院のベッドの女性（治療室。2026-11-30）。薄い水色の病衣、肩までの髪。顔のないシルエット */
const PATIENT_74: Build = { shoulder: 0.76, width: 0.84, jacket: "#a9c0cc", trousers: "#16110e", shoes: "#16110e", skin: "#16110e", hair: "#4a3424", skirt: "#a9c0cc", bun: false, longHair: true, female: "blouse" };
/** 1987年の審理で証言した精神科医（女性。上着とスカート、まとめ髪。顔のないシルエット） */
const PSYCHIATRIST_87: Build = { shoulder: 0.78, width: 0.86, jacket: "#4e4a5c", trousers: "#2a2526", shoes: "#1c1714", skin: "#16110e", hair: "#6b5a48", skirt: "#2e2e36", bun: true, female: "coat" };
/** 1974年11月の夜の女性（ユタのモール。F-074）。キャメルのコートと濃い色のスカート、タイツ */
export const WOMAN_74_NIGHT: Build = { shoulder: 0.76, width: 0.86, jacket: "#8a6646", trousers: "#2a2526", shoes: "#1c1714", skin: "#16110e", hair: "#4a3424", skirt: "#33343f", bun: false, longHair: true, female: "coat" };

/* ---------- 共通の部品 ---------- */

type Look = "dusk" | "day" | "night" | "morning";

/** 空のドーム（半径 220）。広角や横向きのカメラでも、空の板の端や遠いクリップ面が見えないように。stops は地平線(0)→天頂(1) */
const SkyDome: React.FC<{ stops: [number, string][] }> = ({ stops }) => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 8;
    cv.height = 512;
    const c = cv.getContext("2d")!;
    // 球の v は下の極(0)→上の極(1)。地平線は v=0.5。キャンバスの y は上が 0
    const g = c.createLinearGradient(0, 512, 0, 0);
    g.addColorStop(0, stops[0][1]);
    stops.forEach(([p, col]) => g.addColorStop(0.5 + p * 0.5, col));
    c.fillStyle = g;
    c.fillRect(0, 0, 8, 512);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [stops]);
  return (
    <mesh renderOrder={-1}>
      <sphereGeometry args={[220, 32, 24]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} fog={false} depthWrite={false} />
    </mesh>
  );
};

const SKY: Record<Look, [number, string][]> = {
  dusk: [[0, "#d39a72"], [0.18, "#a2788a"], [0.5, "#4f5880"], [1, "#1d2340"]],
  day: [[0, "#d6dbe0"], [0.5, "#a9b6c4"], [1, "#7f92a8"]],
  night: [[0, "#2a2a38"], [0.3, "#161a2a"], [1, "#07090f"]],
  morning: [[0, "#e8d8c0"], [0.35, "#bcc6cf"], [1, "#8a9cb0"]],
};
const BG: Record<Look, string> = { dusk: "#3b3a4c", day: "#a9b3bc", night: "#0b0d14", morning: "#b9bfc4" };

/** 木（幹と、丸みのある葉のかたまり2〜3個）。葉は細かくしない（チラつき対策） */
const Tree: React.FC<{ x: number; z: number; s?: number; color?: string; seed?: number }> = ({ x, z, s = 1, color = "#34402c", seed = 0 }) => {
  const r = (k: number) => (Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
  return (
    <group position={[x, 0, z]} scale={s}>
      <mesh position={[0, 1.6, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.26, 3.2, 8]} />
        <meshStandardMaterial color="#2b2119" roughness={1} />
      </mesh>
      <mesh position={[0, 4.6, 0]} castShadow>
        <sphereGeometry args={[2.3, 14, 10]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[1.1 + Math.abs(r(1)) * 0.4, 4.0, 0.4]} castShadow>
        <sphereGeometry args={[1.5, 12, 9]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
      <mesh position={[-1.0, 4.2, -0.5 - Math.abs(r(2)) * 0.4]} castShadow>
        <sphereGeometry args={[1.6, 12, 9]} />
        <meshStandardMaterial color={color} roughness={1} />
      </mesh>
    </group>
  );
};

/** れんがの校舎：箱、窓（夜は一部だけ灯る）、平らな屋根の縁 */
const Hall: React.FC<{ x: number; z: number; w: number; d: number; h: number; rotY?: number; lit?: number; seed?: number }> = ({ x, z, w, d, h, rotY = 0, lit = 0, seed = 1 }) => {
  const wins = useMemo(() => {
    const out: { x: number; y: number; on: boolean }[] = [];
    for (let fy = 0; fy * 3.4 + 2.2 < h; fy++) {
      for (let k = 0; k * 2.8 + 1.6 < w; k++) {
        const v = Math.abs(Math.sin(seed * 31.7 + fy * 7.1 + k * 3.3));
        out.push({ x: -w / 2 + 1.6 + k * 2.8, y: 1.6 + fy * 3.4, on: v < lit });
      }
    }
    return out;
  }, [w, h, lit, seed]);
  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, h / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[w, h, d]} />
        <BrickMaterial w={w} h={h} tint="#9a6e58" />
      </mesh>
      <mesh position={[0, h + 0.15, 0]}>
        <boxGeometry args={[w + 0.3, 0.3, d + 0.3]} />
        <meshStandardMaterial color="#c9c0b0" roughness={0.9} />
      </mesh>
      {wins.map((wd, i) => (
        <mesh key={i} position={[wd.x, wd.y, d / 2 + 0.04]}>
          <planeGeometry args={[1.3, 1.9]} />
          {wd.on ? (
            <meshStandardMaterial color="#000" emissive="#e8b072" emissiveIntensity={0.55} />
          ) : (
            <meshStandardMaterial color="#23272e" roughness={0.4} metalness={0.2} />
          )}
        </mesh>
      ))}
    </group>
  );
};

/** 大学の外灯（低い柱に丸い灯具）。on のときだけ光る。灯具は大きめ・暗めにして、ブルームが掛からないようにする */
const CampusLamp: React.FC<{ x: number; z: number; on: boolean }> = ({ x, z, on }) => {
  const light = useMemo(() => {
    const l = new THREE.PointLight("#ffd9a0", on ? 70 : 0, 16, 2);
    l.position.set(x, 3.3, z);
    return l;
  }, [x, z, on]);
  return (
    <group>
      {/* 柱は太め（細い柱はカメラが動くと画素の境目でちらつく） */}
      <mesh position={[x, 1.6, z]}>
        <cylinderGeometry args={[0.1, 0.12, 3.2, 10]} />
        <meshStandardMaterial color="#1d1d20" roughness={0.6} />
      </mesh>
      <mesh position={[x, 3.4, z]}>
        <sphereGeometry args={[0.24, 16, 12]} />
        <meshStandardMaterial color="#d8d2c4" emissive="#ffd9a0" emissiveIntensity={on ? 1.1 : 0} roughness={0.5} />
      </mesh>
      {on ? <primitive object={light} /> : null}
    </group>
  );
};

const Bench: React.FC<{ x: number; z: number; rotY?: number }> = ({ x, z, rotY = 0 }) => (
  <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.45, 0]} castShadow>
      <boxGeometry args={[1.8, 0.08, 0.45]} />
      <meshStandardMaterial color="#5a4632" roughness={0.9} />
    </mesh>
    {/* 背もたれ：下の端を座面の上面（0.49m）に付け、後ろの面を座面の後ろの端にそろえる（2026-11-29 ユーザーの指摘：宙に浮いていた） */}
    <mesh position={[0, 0.7, -0.195]} castShadow>
      <boxGeometry args={[1.8, 0.42, 0.06]} />
      <meshStandardMaterial color="#5a4632" roughness={0.9} />
    </mesh>
    {[-0.75, 0.75].map((dx) => (
      <mesh key={dx} position={[dx, 0.22, 0]}>
        <boxGeometry args={[0.08, 0.44, 0.4]} />
        <meshStandardMaterial color="#26262a" roughness={0.6} />
      </mesh>
    ))}
  </group>
);

/* ---------- 1. 大学の中庭 ---------- */

/** 1973〜74年ごろのバンディの背広（紺の背広、白いシャツ、えんじのネクタイ）。r の「礼儀正しい若者」 */
const BUNDY_SUIT_73: Build = { shoulder: 0.92, width: 1.0, jacket: "#2c3442", trousers: "#2c3442", shoes: "#141210", skin: "#16110e", hair: "#2c2018", suit: { shirt: "#e6e2d8", tie: "#6b2a2a" } };

export const InsertCampus004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const look: Look =
    variant === "b" || variant === "c" || variant === "l" ? "day" : variant === "d" || variant === "h" || variant === "m" || variant === "n" || variant === "o" ? "night" : variant === "e" ? "morning" : "dusk"; // k・p は夕方
  const night = look === "night";
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-14, 2.2, 22], target: [2, 3.5, -10], fov: 42 }, { pos: [-12.8, 2.2, 21], target: [2, 3.5, -10], fov: 41 }],
    // b：歩く人物は遠目に（脚の細い動きが明るい道の上で明滅と判定された：カメラを約14m離す）
    b: [{ pos: [7, 1.7, 15], target: [1.5, 1.3, 1], fov: 32 }, { pos: [6.4, 1.7, 14.6], target: [-2.5, 1.3, 1], fov: 32 }],
    c: [{ pos: [3.4, 0.8, 12.5], target: [0, 5.5, -12], fov: 40 }, { pos: [3.0, 0.8, 11.8], target: [0, 5.7, -12], fov: 39 }],
    d: [{ pos: [-8, 1.8, 16], target: [2, 2.6, -6], fov: 42 }, { pos: [-7.4, 1.8, 15.2], target: [2, 2.6, -6], fov: 41 }],
    e: [{ pos: [-6, 0.5, 16], target: [18, 4.0, -10], fov: 40 }, { pos: [-5.4, 0.5, 15.4], target: [18, 4.1, -10], fov: 39 }],
    g: [{ pos: [-5.2, 1.3, 9.8], target: [-7.5, 0.8, 5.2], fov: 38 }, { pos: [-5.0, 1.32, 9.4], target: [-7.5, 0.8, 5.2], fov: 37 }],
    h: [{ pos: [6, 9, 30], target: [0, 1.5, -2], fov: 40 }, { pos: [6.5, 9.6, 32], target: [0, 1.5, -2], fov: 41 }],
    // 2026-11-30 追加（交際した女性と本人、1974年の事件の場面。人物は遠目に：脚の細い動きが明滅しないように）
    i: [{ pos: [8, 1.7, 16], target: [1.0, 1.2, 1], fov: 32 }, { pos: [7.4, 1.7, 15.6], target: [-2.6, 1.2, 1], fov: 32 }], // 並んで歩く2人
    j: [{ pos: [-3.6, 1.5, 11.6], target: [-7.4, 0.9, 4.5], fov: 32 }, { pos: [-3.8, 1.5, 11.2], target: [-7.4, 0.9, 4.5], fov: 31 }], // ベンチの2人
    k: [{ pos: [4.6, 1.6, 13.5], target: [1.4, 1.3, -6], fov: 34 }, { pos: [4.4, 1.6, 13.0], target: [1.4, 1.3, -6], fov: 33 }], // 道に1人で立つ本人を後ろから
    l: [{ pos: [11, 1.1, 5], target: [21, 7.5, -11], fov: 40 }, { pos: [11.4, 1.1, 4.6], target: [21, 7.8, -11], fov: 39 }], // 昼の校舎の窓を見上げる
    m: [{ pos: [-7.5, 1.5, -6.5], target: [0, 4.2, -15.7], fov: 40 }, { pos: [-7.1, 1.5, -6.9], target: [0, 4.3, -15.7], fov: 39 }], // 夜の図書館の柱を横から
    n: [{ pos: [-13, 0.6, 2.4], target: [10, 1.9, 2.9], fov: 40 }, { pos: [-12.4, 0.6, 2.4], target: [10, 1.9, 2.9], fov: 39 }], // 夜、外灯の並ぶ道を低い所から
    p: [{ pos: [3.4, 1.5, 7.5], target: [1.6, 1.25, -2], fov: 34 }, { pos: [3.25, 1.5, 7.0], target: [1.6, 1.25, -2], fov: 33 }], // k の本人に少し寄る
    o: [{ pos: [-8, 1.8, 17], target: [0.5, 1.2, 1.2], fov: 32 }, { pos: [-7.6, 1.8, 16.6], target: [3.5, 1.2, 1.2], fov: 32 }], // 夜の外灯の下を歩く2人
    // q：j と同じベンチに、本人だけが座っている（女性のいた所は空いている）。左の前から（2026-11-30、s013d2 の「本人が自分を振るために仕組んだ」）
    q: [{ pos: [-11.2, 1.35, 9.4], target: [-7.3, 0.85, 4.4], fov: 30 }, { pos: [-11.0, 1.35, 9.1], target: [-7.3, 0.85, 4.4], fov: 29.5 }],
    // r：図書館の前に、背広とネクタイで立つバンディ（2026-11-30 ユーザー指示：s014「礼儀正しい若者でした」は、スーツで立派に見える姿に）。低い所から少し見上げる
    r: [{ pos: [2.2, 0.95, -6.0], target: [0.5, 1.3, -10.5], fov: 30 }, { pos: [2.1, 0.95, -6.3], target: [0.5, 1.32, -10.5], fov: 29.5 }],
    // s：最初の彼女が1人で立つ姿を、斜め後ろから（長い髪が見える近さ）。s015f「最初の彼女と同じ髪型でした」。並んで歩く2人（i）を3回目に使わないため
    s: [{ pos: [3.3, 1.6, 3.9], target: [1.6, 1.42, 1.2], fov: 28 }, { pos: [3.2, 1.6, 3.7], target: [1.6, 1.42, 1.2], fov: 27.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  // 歩く学生（b だけ）。毎秒1.15m、カメラの前を横切る（近づかない）
  const walk = useMemo(() => (t: number): [number, number, number] => [4.5 - t * 1.15, 0.02, 1.2], []);
  // i・o：並んで歩く2人（本人が道の手前、女性が奥）。歩く動きは 0.8倍、進む速さも合わせる
  const dir = variant === "o" ? 1 : -1;
  const x0 = variant === "o" ? -4.5 : 5.5;
  const pairMan = useMemo(() => (t: number): [number, number, number] => [x0 + dir * t * 0.92, 0.02, 1.55], [x0, dir]);
  // 女性は半歩先（真横からだと2人が重なって見えた）
  const pairWoman = useMemo(() => (t: number): [number, number, number] => [x0 + dir * (t * 0.92 + 0.55), 0.02, 0.85], [x0, dir]);
  // j：ベンチ（x -7.5, z 4.2, 向き 0.1）に並んで座る。座る動きは腰が原点より 0.33m 後ろに来るので、その分前に置く（F-080）
  const benchSeat = (dx: number): [number, number, number] => {
    const r = 0.1, lx = dx, lz = 0.33;
    return [-7.5 + lx * Math.cos(r) + lz * Math.sin(r), 0.0, 4.2 - lx * Math.sin(r) + lz * Math.cos(r)];
  };
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(look === "dusk" ? "#f0b48a" : look === "morning" ? "#f2dcc0" : "#e6e8ea", look === "night" ? 0 : look === "dusk" ? 0.9 : 1.3);
    l.position.set(look === "dusk" ? -40 : 30, look === "dusk" ? 12 : 40, look === "dusk" ? 20 : 25);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.far = 200;
    return l;
  }, [look]);
  const hemi: [string, string, number] =
    look === "night" ? ["#6a7aa8", "#1c1a16", 1.1] : look === "dusk" ? ["#d8bcc4", "#4a4030", 1.5] : look === "morning" ? ["#e4e0d6", "#4a4638", 1.2] : ["#dfe3e6", "#4b4a40", 1.3];
  // 夜は月明かりと、図書館の正面を照らす投光（静止画1コマで大学と分かる明るさ：F-052）
  const moon = useMemo(() => {
    const l = new THREE.DirectionalLight("#9fb2dc", look === "night" ? 0.9 : 0);
    l.position.set(20, 30, 30);
    return l;
  }, [look]);
  const flood = useMemo(() => {
    const l = new THREE.SpotLight("#ffe2b8", look === "night" ? 260 : 0, 0, 0.55, 0.7, 1.6);
    l.position.set(0, 1.0, -2);
    l.target.position.set(0, 5, -16);
    return l;
  }, [look]);
  const lampsOn = night || look === "dusk";
  return (
    <Stage fog={night ? 0.014 : 0.01} exposure={night ? 1.3 : look === "dusk" ? 1.15 : 1.0} bloom={night ? 0.2 : 0.1} bg={BG[look]} hemi={hemi}>
      <Camera from={from} to={to} />
      <SkyDome stops={SKY[look]} />
      <primitive object={sun} />
      <primitive object={moon} />
      <primitive object={flood} />
      <primitive object={flood.target} />
      {/* 芝生と、交わる2本の道（太い帯。細い線にしない） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color={night ? "#2c3626" : "#4f5d3c"} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 1.2]} receiveShadow>
        <planeGeometry args={[60, 2.6]} />
        <meshStandardMaterial color={night ? "#3a3936" : "#a9a395"} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0.022, -4]} receiveShadow>
        <planeGeometry args={[40, 2.6]} />
        <meshStandardMaterial color={night ? "#3a3936" : "#a9a395"} roughness={0.95} />
      </mesh>
      {/* 校舎（奥と左右）。図書館は奥の中央で、柱と階段つき */}
      <Hall x={-22} z={-14} w={22} d={12} h={12} rotY={0.25} lit={night ? 0.45 : look === "dusk" ? 0.2 : 0} seed={3} />
      <Hall x={22} z={-12} w={20} d={12} h={11} rotY={-0.3} lit={night ? 0.4 : look === "dusk" ? 0.2 : 0} seed={7} />
      <Hall x={0} z={-22} w={26} d={12} h={14} lit={night ? 0.35 : look === "dusk" ? 0.15 : 0} seed={11} />
      {/* 図書館の入口：石の階段と4本の柱、重い木の扉 */}
      <group position={[0, 0, -15.9]}>
        {Array.from({ length: 6 }, (_, i) => (
          <mesh key={i} position={[0, 0.1 + i * 0.2, 2.6 - i * 0.42]} receiveShadow>
            <boxGeometry args={[10 - i * 0.1, 0.2, 0.7]} />
            <meshStandardMaterial color="#b8b2a6" roughness={0.95} />
          </mesh>
        ))}
        {[-3.3, -1.1, 1.1, 3.3].map((x) => (
          <mesh key={x} position={[x, 4.4, 0.2]} castShadow>
            <cylinderGeometry args={[0.38, 0.44, 6.4, 20]} />
            <meshStandardMaterial color="#cfc8ba" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 7.9, 0.3]}>
          <boxGeometry args={[9.4, 0.9, 1.3]} />
          <meshStandardMaterial color="#cfc8ba" roughness={0.9} />
        </mesh>
        {/* 扉は校舎の窓（壁から 4cm）より前に置く。同じ深さだと重なった所が縞になる（F-001） */}
        <mesh position={[0, 2.6, 0.04]}>
          <planeGeometry args={[2.0, 3.2]} />
          <meshStandardMaterial color="#3a2618" roughness={0.7} emissive={night ? "#e8b072" : "#000"} emissiveIntensity={night ? 0.12 : 0} />
        </mesh>
      </group>
      {/* 大きな木 */}
      <Tree x={-9} z={-3} s={1.2} seed={1} color={night ? "#18200f" : look === "dusk" ? "#3b4128" : "#3e4c2e"} />
      <Tree x={10} z={-5} s={1.1} seed={2} color={night ? "#18200f" : look === "dusk" ? "#3b4128" : "#3e4c2e"} />
      <Tree x={-13} z={8} s={1.3} seed={3} color={night ? "#18200f" : look === "dusk" ? "#3b4128" : "#3e4c2e"} />
      <Tree x={14} z={10} s={1.25} seed={4} color={night ? "#18200f" : look === "dusk" ? "#3b4128" : "#3e4c2e"} />
      {/* 外灯とベンチ */}
      <CampusLamp x={-4} z={3.2} on={lampsOn} />
      <CampusLamp x={6} z={3.2} on={lampsOn} />
      <CampusLamp x={-6.2} z={-6} on={lampsOn} />
      <Bench x={-7.5} z={4.2} rotY={0.1} />
      <Bench x={7.5} z={4.2} rotY={-0.1} />
      {variant === "b" ? <Figure clip="Walk_Loop" path={walk} rotationY={-Math.PI / 2} glasses={false} build={BUNDY_STUDENT} /> : null}
      {variant === "i" || variant === "o" ? (
        <>
          <Figure clip="Walk_Loop" path={pairMan} rotationY={dir * Math.PI / 2} glasses={false} build={BUNDY_STUDENT} rate={0.8} />
          <Figure clip="Walk_Loop" path={pairWoman} rotationY={dir * Math.PI / 2} glasses={false} build={WOMAN_67} rate={0.8} timeOffset={0.35} />
        </>
      ) : null}
      {variant === "j" ? (
        <>
          <Figure clip="Sitting_Talking_Loop" position={benchSeat(0.42)} rotationY={0.1} glasses={false} build={BUNDY_STUDENT} />
          <Figure clip="Sitting_Idle_Loop" position={benchSeat(-0.42)} rotationY={0.1} glasses={false} build={WOMAN_67} timeOffset={0.8} />
        </>
      ) : null}
      {variant === "r" ? <Figure clip="Idle_Loop" position={[0.5, 0.02, -10.5]} rotationY={0.25} glasses={false} build={BUNDY_SUIT_73} /> : null}
      {variant === "s" ? <Figure clip="Idle_Loop" position={[1.6, 0.02, 1.2]} rotationY={Math.PI + 0.35} glasses={false} build={WOMAN_67} timeOffset={0.4} /> : null}
      {variant === "q" ? <Figure clip="Sitting_Idle_Loop" position={benchSeat(0.42)} rotationY={0.1} glasses={false} build={BUNDY_STUDENT} timeOffset={0.3} /> : null}
      {variant === "k" || variant === "p" ? <Figure clip="Idle_Loop" position={[1.6, 0.02, 1.2]} rotationY={Math.PI} glasses={false} build={BUNDY_STUDENT} /> : null}
    </Stage>
  );
};

/* ---------- 2. 夜の大学町の通り ---------- */

const House: React.FC<{ x: number; z: number; rotY: number; color: string; porch: boolean; lit?: boolean }> = ({ x, z, rotY, color, porch, lit = true }) => {
  const roof = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-4.4, 0); s.lineTo(0, 2.6); s.lineTo(4.4, 0); s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 9.4, bevelEnabled: false });
    g.translate(0, 0, -4.7);
    return g;
  }, []);
  const light = useMemo(() => {
    const l = new THREE.PointLight("#ffc98a", porch && lit ? 30 : 0, 10, 2);
    l.position.set(0, 2.6, 5.2);
    return l;
  }, [porch]);
  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[8, 5.2, 9]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh geometry={roof} position={[0, 5.2, 0]} castShadow>
        <meshStandardMaterial color="#2a2624" roughness={0.9} />
      </mesh>
      {/* ポーチの屋根と柱 */}
      <mesh position={[0, 3.0, 5.3]}>
        <boxGeometry args={[6, 0.2, 1.8]} />
        <meshStandardMaterial color="#d7d0c0" roughness={0.9} />
      </mesh>
      {[-2.8, 2.8].map((dx) => (
        <mesh key={dx} position={[dx, 1.5, 6.0]}>
          <boxGeometry args={[0.2, 3.0, 0.2]} />
          <meshStandardMaterial color="#d7d0c0" roughness={0.9} />
        </mesh>
      ))}
      {/* 窓（1つだけ暖かく灯る）と扉 */}
      <mesh position={[-2.2, 2.4, 4.52]}>
        <planeGeometry args={[1.4, 1.6]} />
        <meshStandardMaterial color="#000" emissive="#e0a46a" emissiveIntensity={!lit ? 0 : porch ? 0.35 : 0.05} />
      </mesh>
      {/* 地下の窓（地面すれすれ。2026-11-30 追加）。枠は太く、ガラスは暗い。壁より 4cm 前（F-001） */}
      <mesh position={[-2.2, 0.36, 4.54]}>
        <planeGeometry args={[1.25, 0.5]} />
        <meshStandardMaterial color="#cfc8b8" roughness={0.9} />
      </mesh>
      <mesh position={[-2.2, 0.36, 4.56]}>
        <planeGeometry args={[1.05, 0.34]} />
        <meshStandardMaterial color="#101216" roughness={0.3} />
      </mesh>
      <mesh position={[2.2, 2.4, 4.52]}>
        <planeGeometry args={[1.4, 1.6]} />
        <meshStandardMaterial color="#1e2228" roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.2, 4.52]}>
        <planeGeometry args={[1.1, 2.3]} />
        <meshStandardMaterial color="#3a2a1e" roughness={0.7} />
      </mesh>
      {porch ? (
        <>
          <mesh position={[0, 2.75, 4.7]}>
            <sphereGeometry args={[0.12, 12, 8]} />
            <meshStandardMaterial color="#ddd" emissive="#ffc98a" emissiveIntensity={lit ? 0.9 : 0} />
          </mesh>
          <primitive object={light} />
        </>
      ) : null}
    </group>
  );
};

export const InsertCollegeStreet004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.2, 1.6, 10], target: [-0.5, 2.0, -30], fov: 40 }, { pos: [1.2, 1.6, 8.6], target: [-0.5, 2.0, -32], fov: 39 }],
    b: [{ pos: [-2.5, 1.7, -36], target: [1.0, 2.2, 0], fov: 40 }, { pos: [-2.4, 1.7, -34.8], target: [1.0, 2.2, 2], fov: 39 }],
    // 2026-11-30 追加：c 家を通りの低い所から、f その家の地下の窓に寄る、d 明け方の通り、e 夜のポーチの玄関、g 昼の静かな住宅街（1961年のタコマ）
    //    c・f はポーチの灯りのない左の家（z -16）。灯りのある家だとまぶしすぎた
    c: [{ pos: [-1.6, 0.9, -12.6], target: [-11, 1.4, -16.2], fov: 40 }, { pos: [-1.9, 0.88, -12.9], target: [-11, 1.4, -16.2], fov: 39 }],
    f: [{ pos: [-4.3, 0.62, -12.3], target: [-6.46, 0.36, -13.8], fov: 40 }, { pos: [-4.5, 0.6, -12.45], target: [-6.46, 0.36, -13.8], fov: 39 }],
    d: [{ pos: [3.0, 1.5, 6], target: [-2.0, 1.9, -40], fov: 40 }, { pos: [3.0, 1.5, 4.8], target: [-2.0, 1.9, -42], fov: 39 }],
    e: [{ pos: [0.2, 1.6, -14.2], target: [6.4, 2.1, -22.4], fov: 38 }, { pos: [0.4, 1.6, -14.6], target: [6.4, 2.1, -22.4], fov: 37 }],
    g: [{ pos: [-1.8, 1.6, 7], target: [-8, 2.6, -22], fov: 40 }, { pos: [-1.8, 1.6, 6.0], target: [-8, 2.6, -24], fov: 39 }],
    // 2026-11-30 追加（ユタの夜、男の車が止まった通り。F-082）：h 止まった明るい色の車を遠目に、i その車に後ろから寄る、j 通りかかった車が止まる。人物は見せない
    // h はカメラを止める（ゆっくり寄せると、遠くの外灯の柱と家の縁で1コマ明滅した）
    h: [{ pos: [3.4, 1.9, 7], target: [-2.4, 0.8, -7], fov: 36 }, { pos: [3.4, 1.9, 7], target: [-2.4, 0.8, -7], fov: 36 }],
    i: [{ pos: [-1.0, 1.15, 0.2], target: [-2.5, 0.85, -7.5], fov: 38 }, { pos: [-1.1, 1.14, -0.3], target: [-2.5, 0.85, -7.5], fov: 37 }],
    // k：1978年のタラハシー（F-085）。灯りの消えた右の家を通りの向かいから
    k: [{ pos: [-2.0, 1.6, 3.5], target: [11, 2.8, -8.2], fov: 38 }, { pos: [-2.0, 1.6, 2.8], target: [11, 2.8, -8.2], fov: 37 }],
    l: [{ pos: [3.0, 1.7, -4.0], target: [6.5, 2.4, -10.2], fov: 38 }, { pos: [3.2, 1.7, -4.4], target: [6.5, 2.4, -10.2], fov: 37 }], // k の家の暗い窓に寄る
    j: [{ pos: [4.0, 1.6, -0.4], target: [-0.6, 0.85, -8.5], fov: 38 }, { pos: [3.85, 1.6, -0.8], target: [-0.6, 0.85, -8.5], fov: 37 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const look: Look = variant === "d" ? "morning" : variant === "g" ? "day" : "night";
  const night = look === "night";
  const houses = [-2, -16, -30].flatMap((z, i) => [
    { x: -11, z, rotY: Math.PI / 2, color: ["#7d7468", "#6a6e72", "#8a7b62"][i], porch: i !== 1, lit: night },
    { x: 11, z: z - 6, rotY: -Math.PI / 2, color: ["#6f6a60", "#86786a", "#5f6670"][i], porch: i === 1, lit: night },
  ]);
  return (
    <Stage
      fog={look === "morning" ? 0.03 : night ? 0.022 : 0.008}
      exposure={night ? 1.25 : 1.05}
      bloom={variant === "e" ? 0.1 : night ? 0.25 : 0.06}
      bg={BG[look]}
      hemi={night ? ["#6a7aa8", "#1c1a16", 1.0] : look === "morning" ? ["#c8ccd2", "#3a3a34", 1.2] : ["#dfe3e6", "#4b4a40", 1.4]}
    >
      <Camera from={from} to={to} />
      <SkyDome stops={SKY[look]} />
      <directionalLight position={[-20, 30, 10]} intensity={night ? 0.7 : look === "morning" ? 0.6 : 1.4} color={night ? "#9fb2dc" : look === "morning" ? "#e8dccc" : "#f2ece0"} castShadow={!night} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#1a2016" roughness={1} />
      </mesh>
      {/* 車道と歩道 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -15]} receiveShadow>
        <planeGeometry args={[7, 90]} />
        <meshStandardMaterial color="#1b1c1f" roughness={0.55} metalness={0.1} />
      </mesh>
      {[-5, 5].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, -15]} receiveShadow>
          <planeGeometry args={[1.8, 90]} />
          <meshStandardMaterial color="#4a4843" roughness={0.95} />
        </mesh>
      ))}
      {houses.map((h, i) => (
        <House key={i} {...h} />
      ))}
      {[-8, -22, -36].map((z, i) => (
        <Tree key={z} x={i % 2 ? 6.5 : -6.5} z={z} s={1.25} seed={10 + i} color={night ? "#151b10" : "#33402a"} />
      ))}
      <StreetLamp x={4.2} z={-11} armDir={-1} intensity={night ? 900 : 0} shadow={night} cone={false} />
      <StreetLamp x={-4.2} z={-27} armDir={1} intensity={night ? 700 : 0} cone={false} />
      {/* 1961年の昼の住宅街（g）には80年代の車を置かない。e は玄関の手前に車が入るので置かない */}
      {variant === "g" || variant === "e" ? null : <Car80s position={[2.4, 0, -19]} rotationY={Math.PI / 2} color="#4b5450" />}
      {/* h・i・j：道の端に止まった男の車（モールの場面と同じ明るい色）。j は通りかかった車がそばに止まり、ヘッドライトが前を照らす */}
      {variant === "h" || variant === "i" || variant === "j" ? <Car80s position={[-2.4, 0, -7.5]} rotationY={Math.PI / 2} color="#bcae90" /> : null}
      {variant === "j" ? (
        <>
          <Car80s position={[1.5, 0, -12.5]} rotationY={-Math.PI / 2} color="#3a4048" headlights={1} />
          <spotLight position={[1.5, 0.7, -10.2]} target-position={[1.2, 0, -4]} angle={0.5} penumbra={0.7} intensity={60} distance={18} decay={1.6} color="#f4ecd4" />
        </>
      ) : null}
      {/* c・f：灯りのない家の正面を、通りの側から弱い月明かりの色で照らす（そのままだと真っ黒だった） */}
      {variant === "c" || variant === "f" ? <pointLight position={[-3.2, 3.0, -13.6]} intensity={22} distance={11} decay={2} color="#a8b8dc" /> : null}
    </Stage>
  );
};

/* ---------- 3. 電話相談の部屋・選挙事務所（1970年代の室内） ---------- */

/** 1970年代の卓上のダイヤル式電話（2026-11-30 ユーザー指摘：箱と円盤だけで電話に見えない → 形を作り直す）
 *  本体：前が斜めに下がる台形（角を丸める）。前の斜面にダイヤル（指を入れる穴10個、中央の白いラベル、金属の指止め）。
 *  上に受話器を載せる2本の台。受話器：細い持ち手と、両端の丸い耳当て・送話口。本体の後ろへカールしない太めのコード（細い巻き線はチラつくので使わない）。
 *  原点は本体の底の中心、+z が手前（ダイヤルの側）。実物の大きさ（幅 約20cm）に scale をかける */
const PHONE_BODY = (() => {
  // 横から見た形（z：前後、y：高さ）を幅の方向に押し出す
  const sh = new THREE.Shape();
  sh.moveTo(-0.098, 0.0);
  sh.lineTo(0.098, 0.0);
  sh.lineTo(0.1, 0.022);
  sh.lineTo(0.082, 0.058);
  sh.lineTo(0.012, 0.104); // 前の斜面（ダイヤルが乗る）
  sh.lineTo(-0.07, 0.108);
  sh.quadraticCurveTo(-0.1, 0.1, -0.1, 0.06);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.17, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 3, curveSegments: 8 });
  g.rotateY(-Math.PI / 2);
  g.translate(0.085, 0, 0);
  g.computeVertexNormals();
  return g;
})();
// 前の斜面の傾き（ダイヤルを面に沿わせる。斜面は前後 0.07、高さ 0.046）
const PHONE_SLOPE = Math.atan2(0.046, 0.07);

const Phone: React.FC<{ position: [number, number, number]; rotY?: number; color?: string; scale?: number }> = ({ position, rotY = 0, color = "#222326", scale = 1.2 }) => {
  const mat = <meshStandardMaterial color={color} roughness={0.35} />;
  const holes = Array.from({ length: 10 }, (_, i) => {
    // 穴は時計の1時から9時ごろまでの弧に並ぶ（指止めの側を空ける）
    const a = (-60 + i * 30) * (Math.PI / 180);
    return [Math.cos(a) * 0.031, Math.sin(a) * 0.031] as [number, number];
  });
  const cord = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.1, 0.12, -0.02),
          new THREE.Vector3(0.125, 0.07, -0.04),
          new THREE.Vector3(0.12, 0.012, -0.09),
          new THREE.Vector3(0.06, 0.008, -0.13),
          new THREE.Vector3(0.0, 0.03, -0.11),
        ]),
        30,
        0.0045,
        8,
        false,
      ),
    [],
  );
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={scale}>
      {/* 本体 */}
      <mesh geometry={PHONE_BODY} castShadow receiveShadow>
        {mat}
      </mesh>
      {/* ダイヤル：前の斜面の中ほどに、面に沿わせる */}
      <group position={[0, 0.091, 0.054]} rotation={[PHONE_SLOPE, 0, 0]}>
        {/* 下の文字盤（明るい色の円） */}
        <mesh position={[0, 0.004, 0]}>
          <cylinderGeometry args={[0.044, 0.044, 0.004, 32]} />
          <meshStandardMaterial color="#a8a294" roughness={0.85} />
        </mesh>
        {/* 指を回す円盤（透明な樹脂の代わりに、本体より少し明るい色）と、指を入れる穴 */}
        <mesh position={[0, 0.008, 0]}>
          <cylinderGeometry args={[0.043, 0.043, 0.004, 32]} />
          <meshStandardMaterial color="#5a5a5e" roughness={0.3} transparent opacity={0.55} />
        </mesh>
        {holes.map(([x, z], i) => (
          <mesh key={i} position={[x, 0.0102, z]}>
            <cylinderGeometry args={[0.0068, 0.0068, 0.0012, 16]} />
            <meshStandardMaterial color="#cfc9bb" roughness={0.85} />
          </mesh>
        ))}
        {/* 中央の白いラベル（文字なし） */}
        <mesh position={[0, 0.0105, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.002, 24]} />
          <meshStandardMaterial color="#d8d4ca" roughness={0.85} />
        </mesh>
        {/* 金属の指止め（4時ごろ） */}
        <mesh position={[0.036, 0.012, 0.026]} rotation={[0, -0.6, 0]}>
          <boxGeometry args={[0.012, 0.006, 0.004]} />
          <meshStandardMaterial color="#c8c8c8" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>
      {/* 受話器を載せる2本の台 */}
      {[-0.068, 0.068].map((x) => (
        <mesh key={x} position={[x, 0.122, -0.035]} castShadow>
          <boxGeometry args={[0.022, 0.03, 0.034]} />
          {mat}
        </mesh>
      ))}
      {/* 受話器：細い持ち手と、両端の丸い耳当て（左）・送話口（右）。台の上に横向きに置く */}
      <group position={[0, 0.142, -0.035]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.012, 0.15, 6, 12]} />
          {mat}
        </mesh>
        {[-0.098, 0.098].map((x) => (
          <group key={x} position={[x, -0.012, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.025, 0.021, 0.03, 24]} />
              {mat}
            </mesh>
            <mesh position={[0, 0.015, 0]} scale={[1, 0.45, 1]}>
              <sphereGeometry args={[0.025, 20, 10]} />
              {mat}
            </mesh>
          </group>
        ))}
      </group>
      {/* コード（送話口から本体の後ろへ） */}
      <mesh geometry={cord} castShadow>
        {mat}
      </mesh>
    </group>
  );
};

const Desk: React.FC<{ x: number; z: number; w?: number; rotY?: number }> = ({ x, z, w = 1.5, rotY = 0 }) => (
  <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, 0.05, 0.75]} />
      <meshStandardMaterial color="#5e4630" roughness={0.75} />
    </mesh>
    <mesh position={[w / 2 - 0.25, 0.37, 0]} castShadow>
      <boxGeometry args={[0.45, 0.72, 0.7]} />
      <meshStandardMaterial color="#4d3926" roughness={0.8} />
    </mesh>
    <mesh position={[-w / 2 + 0.04, 0.37, 0]}>
      <boxGeometry args={[0.05, 0.72, 0.7]} />
      <meshStandardMaterial color="#4d3926" roughness={0.8} />
    </mesh>
  </group>
);

const Paper: React.FC<{ position: [number, number, number]; rotY?: number; w?: number; d?: number; h?: number; color?: string }> = ({ position, rotY = 0, w = 0.22, d = 0.3, h = 0.004, color = "#e6e0d2" }) => (
  <mesh position={position} rotation={[0, rotY, 0]} castShadow receiveShadow>
    <boxGeometry args={[w, h, d]} />
    <meshStandardMaterial color={color} roughness={0.95} />
  </mesh>
);

const Room: React.FC<{ w: number; d: number; h: number; wall: string; floor: string; window?: boolean; night?: boolean }> = ({ w, d, h, wall, floor, window = true, night = true }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color={floor} roughness={0.85} />
    </mesh>
    <mesh position={[0, h, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color="#d8d2c4" roughness={1} />
    </mesh>
    <mesh position={[0, h / 2, -d / 2]} receiveShadow>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color={wall} roughness={0.9} />
    </mesh>
    <mesh position={[-w / 2, h / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
      <planeGeometry args={[d, h]} />
      <meshStandardMaterial color={wall} roughness={0.9} />
    </mesh>
    <mesh position={[w / 2, h / 2, 0]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
      <planeGeometry args={[d, h]} />
      <meshStandardMaterial color={wall} roughness={0.9} />
    </mesh>
    {window ? (
      <mesh position={[w / 2 - 0.02, h * 0.55, -d / 4]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 1.5]} />
        <meshStandardMaterial color="#000" emissive={night ? "#1e2a44" : "#cfd8e2"} emissiveIntensity={night ? 0.6 : 0.8} />
      </mesh>
    ) : null}
  </group>
);

export const InsertHotline004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.3, 1.35, 0.6], target: [-0.6, 0.8, -1.3], fov: 40 }, { pos: [1.2, 1.32, 0.45], target: [-0.6, 0.8, -1.3], fov: 39 }],
    b: [{ pos: [-2.4, 1.3, 2.4], target: [0.6, 0.8, -1.4], fov: 40 }, { pos: [-2.2, 1.28, 2.2], target: [0.6, 0.8, -1.4], fov: 39 }],
    // 2026-11-30 追加（電話を切った場面）：c 卓上の灯りの下の電話1台に寄る、d 同じ電話を上から
    c: [{ pos: [1.5, 1.2, -0.2], target: [0.62, 0.84, -1.35], fov: 36 }, { pos: [1.42, 1.18, -0.32], target: [0.62, 0.84, -1.35], fov: 35 }],
    d: [{ pos: [0.78, 1.6, -1.02], target: [0.66, 0.78, -1.36], fov: 34 }, { pos: [0.76, 1.55, -1.06], target: [0.66, 0.78, -1.36], fov: 33 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const desks = [-1.6, 0.4];
  const lamps = useMemo(
    () =>
      desks.map((x) => {
        // 電話に寄る c・d は、すぐ横の灯りでダイヤルが白く飛ぶので弱める
        const l = new THREE.PointLight("#ffd29a", variant === "c" || variant === "d" ? 2.6 : 6, 5, 2);
        l.position.set(x + 0.4, 1.25, -1.2);
        return l;
      }),
    [variant],
  );
  return (
    <Stage fog={0.01} exposure={1.15} bloom={0.1} bg="#0d0c0b" hemi={["#8a8e9a", "#2a2018", 0.8]}>
      <Camera from={from} to={to} />
      <Room w={7} d={6} h={2.8} wall="#6d5a44" floor="#3e352c" />
      {desks.map((x, i) => (
        <group key={x}>
          <Desk x={x} z={-1.2} w={1.7} />
          <Phone position={[x - 0.3, 0.765, -1.25]} rotY={0.2} color={i ? "#2c2b29" : "#3b3a36"} />
          <Phone position={[x + 0.25, 0.765, -1.35]} rotY={-0.15} color="#222326" />
          <Paper position={[x - 0.55, 0.77, -1.0]} rotY={0.3} color="#e8e1c8" />
          <Paper position={[x + 0.05, 0.77, -0.98]} rotY={-0.2} />
          {/* 卓上の灯り（笠） */}
          <mesh position={[x + 0.55, 1.05, -1.4]}>
            <coneGeometry args={[0.16, 0.18, 18, 1, true]} />
            <meshStandardMaterial color="#3a4a3a" roughness={0.6} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[x + 0.55, 0.9, -1.4]}>
            <cylinderGeometry args={[0.015, 0.015, 0.3, 8]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          <primitive object={lamps[i]} />
        </group>
      ))}
      {/* 椅子（空） */}
      {desks.map((x) => (
        <mesh key={`c${x}`} position={[x - 0.1, 0.45, -0.55]} castShadow>
          <boxGeometry args={[0.45, 0.06, 0.45]} />
          <meshStandardMaterial color="#2c2a28" roughness={0.7} />
        </mesh>
      ))}
      {/* 壁の掲示板（文字のない紙） */}
      <mesh position={[-1.0, 1.7, -2.97]}>
        <planeGeometry args={[1.6, 0.9]} />
        <meshStandardMaterial color="#8a6a46" roughness={1} />
      </mesh>
      {[[-1.4, 1.8], [-0.9, 1.6], [-0.5, 1.85]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, -2.96]}>
          <planeGeometry args={[0.3, 0.38]} />
          <meshStandardMaterial color="#e6e0d0" roughness={1} />
        </mesh>
      ))}
    </Stage>
  );
};

const Typewriter: React.FC<{ position: [number, number, number]; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.06, 0]} castShadow>
      <boxGeometry args={[0.46, 0.12, 0.36]} />
      <meshStandardMaterial color="#2f3532" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.15, -0.1]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.035, 0.035, 0.5, 14]} />
      <meshStandardMaterial color="#1a1a1a" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.22, -0.12]} rotation={[-0.3, 0, 0]}>
      <boxGeometry args={[0.26, 0.16, 0.004]} />
      <meshStandardMaterial color="#ebe6d8" roughness={1} />
    </mesh>
  </group>
);

/** 1973年の選挙事務所の人（d で本人が彼女を紹介する相手）。顔のないシルエット。役は服の形で分ける：男は灰色の背広、女はブラウスとスカート */
const OFFICE_MAN_73: Build = { shoulder: 0.92, width: 1.05, jacket: "#6b6a66", trousers: "#3b3a38", shoes: "#1a1714", skin: "#16110e", hair: "#3a2c22", suit: { shirt: "#d8d2c4" } };
/** 1973年の彼女（再会のあと）。ベンチの場面の桃色のブラウスは、後ろからだと素肌に見えたので、くすんだ緑のブラウスに */
const WOMAN_73: Build = { ...WOMAN_67, jacket: "#6f7f5a", skirt: "#2f3340" };
const OFFICE_WOMAN_73: Build = { shoulder: 0.76, width: 0.84, jacket: "#5d7487", trousers: "#16110e", shoes: "#1c1714", skin: "#16110e", hair: "#6b4a30", skirt: "#3e3a36", bun: true, longHair: false, female: "blouse" };

export const InsertCampaign004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [2.8, 1.6, 3.0], target: [-0.4, 0.9, -1.0], fov: 42 }, { pos: [2.6, 1.55, 2.75], target: [-0.4, 0.9, -1.0], fov: 41 }],
    b: [{ pos: [-2.6, 1.45, 1.8], target: [0.4, 0.85, -0.8], fov: 40 }, { pos: [-2.45, 1.42, 1.62], target: [0.4, 0.85, -0.8], fov: 39 }],
    // 2026-11-30 追加：長机の端から、右の壁の窓の光の方へ
    c: [{ pos: [-3.3, 1.7, -0.1], target: [2.4, 1.1, -1.5], fov: 40 }, { pos: [-3.1, 1.68, -0.25], target: [2.4, 1.1, -1.5], fov: 39 }],
    // d：事務所の中で、本人が彼女を周りの2人に紹介している（本人が話す。2026-11-30 ユーザー指示：s013c「本人は周りに、彼女を婚約者として紹介」）
    d: [{ pos: [3.3, 1.65, 4.6], target: [0.05, 1.0, 1.45], fov: 42 }, { pos: [3.15, 1.63, 4.4], target: [0.05, 1.0, 1.45], fov: 41.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const stacks = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ x: -1.6 + (i % 4) * 0.42, z: -1.0 + Math.floor(i / 4) * 0.4, h: 0.06 + ((i * 37) % 5) * 0.03 })), []);
  return (
    <Stage fog={0.006} exposure={1.1} bloom={0.08} bg="#1a1712" hemi={["#f4ecd8", "#4a3e2c", 1.5]}>
      <Camera from={from} to={to} />
      <Room w={8} d={7} h={2.9} wall="#b8ab90" floor="#5a4e40" window={false} />
      {/* 天井の蛍光灯（2本） */}
      {[-1.2, 1.2].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.86, -0.8]}>
            <boxGeometry args={[0.3, 0.06, 1.4]} />
            <meshStandardMaterial color="#eee" emissive="#fff6e6" emissiveIntensity={0.7} />
          </mesh>
          <pointLight position={[x, 2.6, -0.8]} intensity={9} distance={7} decay={2} color="#fff2dc" />
        </group>
      ))}
      {/* 右の壁の窓（昼。枠と桟は太く） */}
      <group position={[3.98, 1.65, -1.6]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh>
          <planeGeometry args={[2.2, 1.4]} />
          <meshStandardMaterial color="#000" emissive="#b8c8d8" emissiveIntensity={0.45} />
        </mesh>
        {[-1.1, 0, 1.1].map((x) => (
          <mesh key={x} position={[x, 0, 0.02]}>
            <boxGeometry args={[0.09, 1.5, 0.05]} />
            <meshStandardMaterial color="#e6e0d2" roughness={0.8} />
          </mesh>
        ))}
        {[-0.7, 0.7].map((y) => (
          <mesh key={y} position={[0, y, 0.02]}>
            <boxGeometry args={[2.3, 0.09, 0.05]} />
            <meshStandardMaterial color="#e6e0d2" roughness={0.8} />
          </mesh>
        ))}
      </group>
      {/* 長机と、積んだ白いビラ（文字なし） */}
      <mesh position={[-0.9, 0.74, -0.8]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.05, 1.0]} />
        <meshStandardMaterial color="#8b8478" roughness={0.7} />
      </mesh>
      {[-2.2, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.37, -0.8]}>
          <boxGeometry args={[0.06, 0.72, 0.9]} />
          <meshStandardMaterial color="#3c3a36" roughness={0.6} />
        </mesh>
      ))}
      {stacks.map((s, i) => (
        <Paper key={i} position={[s.x, 0.765 + s.h / 2, s.z]} rotY={(i % 3) * 0.08 - 0.08} w={0.3} d={0.4} h={s.h} color="#ece7da" />
      ))}
      <Typewriter position={[0.0, 0.765, -0.7]} rotY={-0.4} />
      <Phone position={[-0.4, 0.765, -1.1]} rotY={0.3} color="#2c2b29" />
      {/* 壁に立てかけた、文字のない看板（白地に色の帯） */}
      {[-2.6, -1.2, 0.2].map((x, i) => (
        <group key={x} position={[x, 1.55, -3.44]}>
          <mesh>
            <planeGeometry args={[1.2, 0.8]} />
            <meshStandardMaterial color="#efeae0" roughness={1} />
          </mesh>
          <mesh position={[0, -0.25, 0.005]}>
            <planeGeometry args={[1.2, 0.14]} />
            <meshStandardMaterial color={["#3d5a80", "#6b4a3a", "#3d5a80"][i]} roughness={1} />
          </mesh>
        </group>
      ))}
      {variant === "d" ? (
        <>
          {/* 本人（話す）と、その横の彼女。向かいに事務所の2人（聞く）。顔のないシルエット */}
          {/* 本人と彼女を前から（カメラの側）、事務所の2人を後ろ寄りに見る置き方 */}
          {/* 手前（カメラの側）に人を置かない（事務所の女性が手前で彼女を隠した） */}
          <Figure clip="Idle_Talking_Loop" position={[-0.6, 0, 1.85]} rotationY={1.97} glasses={false} build={BUNDY_PLAIN} />
          <Figure clip="Idle_Loop" position={[-0.45, 0, 1.1]} rotationY={1.45} glasses={false} build={WOMAN_73} timeOffset={0.6} />
          <Figure clip="Idle_Loop" position={[0.8, 0, 1.75]} rotationY={-1.8} glasses={false} build={OFFICE_MAN_73} timeOffset={1.1} />
          <Figure clip="Idle_Loop" position={[0.85, 0, 0.75]} rotationY={-1.09} glasses={false} build={OFFICE_WOMAN_73} timeOffset={1.7} />
        </>
      ) : null}
      {/* 床に置いた段ボール箱 */}
      {[[1.6, -2.2], [2.1, -2.4], [1.85, -1.8]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.22 + (i === 2 ? 0.44 : 0), z]} castShadow>
          <boxGeometry args={[0.55, 0.44, 0.45]} />
          <meshStandardMaterial color="#a08060" roughness={0.95} />
        </mesh>
      ))}
    </Stage>
  );
};

/* ---------- 4. 夏の湖畔の公園の駐車場・止めた車の中 ---------- */

/** 腕のつり布（三角の布と、首にかける帯）。白っぽい布 */
const Sling: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; scale?: number }> = ({ position, rotation = [0, 0, 0], scale = 1 }) => {
  // 三角の布（腕を受ける袋の形）と、布の両端から出て輪になる帯（首にかける）。平らに置いた形
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.3, 0); s.quadraticCurveTo(0, -0.07, 0.3, 0); s.lineTo(0.02, 0.3); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  }, []);
  const strap = useMemo(() => {
    const pts = [
      new THREE.Vector3(-0.27, 0.02, 0.02), new THREE.Vector3(-0.38, 0.22, 0.02), new THREE.Vector3(-0.3, 0.5, 0.02),
      new THREE.Vector3(0.0, 0.62, 0.02), new THREE.Vector3(0.22, 0.48, 0.02), new THREE.Vector3(0.04, 0.3, 0.02),
    ];
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 8, false);
  }, []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={geo} castShadow>
        <meshStandardMaterial color="#e6e1d4" roughness={1} />
      </mesh>
      <mesh geometry={strap} scale={[1, 1, 0.5]} castShadow>
        <meshStandardMaterial color="#d8d1c0" roughness={1} />
      </mesh>
    </group>
  );
};

const LAKE_CARS: { x: number; z: number; color: string; wagon?: boolean }[] = [
  { x: -6, z: 0, color: "#6a4a2c", wagon: true },
  { x: 0, z: 0, color: "#9a7a52" }, // 明るい茶色の小さな車（つり布の車）
  { x: 9, z: 0, color: "#3e4a5a" },
  { x: -3, z: 9, color: "#7a6a40" },
];

export const InsertLakePark004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const late = variant === "c";
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-18, 3.2, 20], target: [4, 1.2, -6], fov: 40 }, { pos: [-17, 3.2, 19], target: [4, 1.2, -6], fov: 39 }],
    b: [{ pos: [0.6, 1.35, 4.6], target: [0.2, 1.0, 0.2], fov: 34 }, { pos: [0.35, 1.33, 4.35], target: [0.1, 1.0, 0.2], fov: 33 }],
    c: [{ pos: [22, 4.0, 26], target: [-2, 1.0, -2], fov: 34 }, { pos: [21, 4.0, 25.2], target: [-2, 1.0, -2], fov: 33 }],
    // F-074（2026-11-29 ユーザー指示）：近づき方を、女性と本人を同じ画面に描いて見せる
    d: [{ pos: [-0.2, 1.45, 7.4], target: [-1.2, 1.0, 1.7], fov: 34 }, { pos: [-0.45, 1.43, 6.9], target: [-1.2, 1.0, 1.7], fov: 33 }], // 声をかける
    e: [{ pos: [-3.4, 1.75, 8.6], target: [5.0, 1.0, 1.9], fov: 32 }, { pos: [-3.6, 1.75, 8.2], target: [1.8, 1.0, 1.9], fov: 32 }], // 並んで車へ（前の左から。2人が重ならないように。近すぎるとチラつく）
    f: [{ pos: [16, 3.4, 18], target: [2, 0.8, 1], fov: 34 }, { pos: [15.6, 3.4, 18.4], target: [4, 0.8, 6.5], fov: 36 }], // 車が出ていく
    // g：つり布の車がいなくなった駐車場の空いた区画（隣にワゴン。人物なし。004 ショートA「行方不明になっています」）
    g: [{ pos: [3.4, 3.4, 8.4], target: [-2.2, 0.3, 0.2], fov: 38 }, { pos: [3.0, 3.3, 7.8], target: [-2.2, 0.3, 0.2], fov: 37 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tsec = frame / fps;
  // e：2人が車の前の方から、助手席の扉へ歩く（本人は左腕をつり、右手を女性の二の腕に添える）。歩幅に合わせて秒速1.1m
  // 区間（約7秒）のあいだ歩き続ける（止まると、歩く動きのまま足踏みになる）。終わりに助手席の扉の前（x≈0.8）
  // 歩く動きは 0.75倍（近くで脚の振りがチラつくため。F-074）、進む速さも 1.1 × 0.75 ≈ 0.82m/秒
  const walkMan = useMemo(() => (s: number) => [6.9 - 0.82 * Math.min(s, 7.4), 0, 2.25] as [number, number, number], []);
  const walkWoman = useMemo(() => (s: number) => [6.74 - 0.82 * Math.min(s, 7.4), 0, 1.57] as [number, number, number], []);
  // 遠くの芝生を歩く人（公園の人出）
  const stroll = useMemo(() => (s: number) => [-11 + 1.0 * s, 0, 9.5] as [number, number, number], []);
  // f：つり布の車が駐車場から出ていく（ゆっくり走り出し、右へ曲がって道へ）
  // 前へ出ながら右へ曲がり（半径4m の4分の1の円）、通路をまっすぐ手前へ。止まっている車（x=9）にぶつからない
  const leave = Math.min(1, tsec / 6.5);
  const ease = leave * leave * (3 - 2 * leave);
  const R = 4;
  const arc = Math.min(1, ease / 0.55);
  const th = (Math.PI / 2) * arc;
  const carX = R * Math.sin(th);
  const carZ = R * (1 - Math.cos(th)) + Math.max(0, ease - 0.55) / 0.45 * 9;
  const carH = -th;
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight(late ? "#f3c08e" : "#fff4e0", late ? 1.3 : 1.7);
    l.position.set(late ? -50 : 25, late ? 14 : 45, late ? 10 : 20);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.far = 200;
    return l;
  }, [late]);
  const cars = (late ? LAKE_CARS.filter((c) => c.color === "#9a7a52" || c.color === "#3e4a5a") : LAKE_CARS).filter((c) => !((variant === "f" || variant === "g") && c.color === "#9a7a52"));
  return (
    <Stage fog={0.006} exposure={1.0} bloom={0.08} bg={late ? "#c4a98c" : "#b9c6cf"} hemi={late ? ["#e8c8a8", "#4a4030", 0.9] : ["#e6edf2", "#4f5a3c", 1.3]}>
      <Camera from={from} to={to} />
      <SkyDome stops={late ? [[0, "#f0c49a"], [0.3, "#c9b0a4"], [1, "#7c8aa4"]] : [[0, "#e6ecef"], [0.4, "#b8c9d8"], [1, "#7f9cbc"]]} />
      <primitive object={sun} />
      {/* 芝生と、駐車場（線は太く少なく） */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#5d6b3e" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1, 0.01, 4]} receiveShadow>
        <planeGeometry args={[34, 18]} />
        <meshStandardMaterial color="#4a4946" roughness={0.9} />
      </mesh>
      {[-3.0, 3.0, 6.2].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.025, 0]}>
          <planeGeometry args={[0.16, 2.8]} />
          <meshStandardMaterial color="#c8c4b6" roughness={1} />
        </mesh>
      ))}
      {/* 湖（動かさない水面）と、向こう岸の丘 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -60]}>
        <planeGeometry args={[400, 90]} />
        <meshStandardMaterial color={late ? "#7d8a94" : "#6f8ea4"} roughness={0.25} metalness={0.3} />
      </mesh>
      <mesh position={[0, 4, -110]} scale={[1, 0.25, 1]}>
        <sphereGeometry args={[70, 24, 12]} />
        <meshStandardMaterial color="#47563a" roughness={1} />
      </mesh>
      {/* 木々（駐車場のまわり）と、ピクニックテーブル */}
      {[-16, -11, 13, 18, -20, 21].map((x, i) => (
        <Tree key={x} x={x} z={i < 4 ? -9 : 6} s={1.3} seed={20 + i} color={late ? "#47502e" : "#3f5228"} />
      ))}
      {[[-12, 12], [14, 14]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <boxGeometry args={[1.9, 0.07, 0.8]} />
            <meshStandardMaterial color="#6a5038" roughness={0.9} />
          </mesh>
          {[-0.75, 0.75].map((dx) => (
            <mesh key={`l${dx}`} position={[dx, 0.38, 0]} castShadow>
              <boxGeometry args={[0.08, 0.74, 1.3]} />
              <meshStandardMaterial color="#5a4430" roughness={0.9} />
            </mesh>
          ))}
          {[-0.6, 0.6].map((dz) => (
            <mesh key={dz} position={[0, 0.45, dz]} castShadow>
              <boxGeometry args={[1.9, 0.06, 0.28]} />
              <meshStandardMaterial color="#6a5038" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
      {cars.map((c, i) => (
        <Car80s key={i} position={[c.x, 0, c.z]} rotationY={0} color={c.color} wagon={c.wagon} />
      ))}
      {variant === "f" ? <Car80s position={[carX, 0, carZ]} rotationY={carH} color="#9a7a52" /> : null}
      {variant === "d" ? (
        <>
          {/* 女性（左）に、腕をつった本人（右）が声をかける。本人の左腕のつり布がカメラの側 */}
          <Figure clip="Idle_Loop" position={[-1.95, 0, 2.05]} rotationY={1.7} glasses={false} build={WOMAN_74_SUMMER} timeOffset={0.4} />
          <Figure clip="Idle_Talking_Loop" position={[-0.6, 0, 1.75]} rotationY={-1.45} glasses={false} build={BUNDY_SUMMER} fixed={SLING_ARM} />
          <Figure clip="Walk_Loop" path={stroll} rotationY={Math.PI / 2} glasses={false} build={WOMAN_74_SUMMER_B} timeOffset={0.3} />
        </>
      ) : null}
      {variant === "e" ? (
        <>
          <Figure clip="Walk_Loop" path={walkWoman} rotationY={-Math.PI / 2} glasses={false} build={WOMAN_74_SUMMER} timeOffset={0.45} rate={0.75} />
          <Figure clip="Walk_Loop" path={walkMan} rotationY={-Math.PI / 2} glasses={false} build={BUNDY_SUMMER} fixed={{ ...SLING_ARM, ...TOUCH_ARM }} rate={0.75} />
        </>
      ) : null}
    </Stage>
  );
};

/**
 * 手錠（片方の輪が女性の手首に、もう片方は短い鎖でぶら下がる）。2026-11-30 ユーザー決定（F-087：A 腕をつかむ＋手首の手錠まで）。
 * 輪は手首の前腕の向きに直角。暗い車の中で形が分かるよう、銀色に少し光らせる。拳銃・バールは描かない
 */
const Handcuffs: React.FC<{ at: [number, number, number]; dir: [number, number, number] }> = ({ at, dir }) => {
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...dir).normalize()), [dir]);
  const metal = <meshStandardMaterial color="#c9ccd0" metalness={0.85} roughness={0.28} emissive="#2c3036" />;
  const R = 0.042;
  return (
    <group position={at}>
      {/* 手首の輪と、錠の箱 */}
      <group quaternion={q}>
        <mesh>
          <torusGeometry args={[R, 0.0075, 10, 32]} />
          {metal}
        </mesh>
        <mesh position={[0, -R - 0.006, 0]}>
          <boxGeometry args={[0.032, 0.018, 0.016]} />
          {metal}
        </mesh>
      </group>
      {/* 鎖（小さな輪3つ）と、ぶら下がるもう片方の輪 */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0.004 * i, -R - 0.026 - i * 0.017, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, Math.PI / 2]}>
          <torusGeometry args={[0.0085, 0.0025, 6, 12]} />
          {metal}
        </mesh>
      ))}
      <mesh position={[0.012, -R - 0.075 - R, 0]} rotation={[0, 0.5, 0]}>
        <torusGeometry args={[R, 0.0075, 10, 32]} />
        {metal}
      </mesh>
      <mesh position={[0.012, -R - 0.075 - 2 * R - 0.004, 0]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.032, 0.018, 0.016]} />
        {metal}
      </mesh>
    </group>
  );
};

/** f：女性の左腕を前へ上げ、手首を運転席と助手席のあいだに（arm_pose.mjs。Sitting_Idle_Loop 0.7秒、体を少しドアの側へ向けた置き方の値） */
const CUFF_ARM_WOMAN: Record<string, [number, number, number]> = { "DEF-upper_armL": [1.308, -0.274, -2.231], "DEF-forearmL": [3.717, -0.017, 0.993] };
/** f：本人の右腕を、女性の手首へ伸ばしてつかむ（体を少し助手席の側へ向けた置き方の値） */
const GRAB_ARM_BUNDY: Record<string, [number, number, number]> = { "DEF-upper_armR": [0.183, -0.067, 1.964], "DEF-forearmR": [0.892, -0.086, 0] };
/** f の女性の手首（車の中の座標）と、前腕の向き（ひじ → 手首）。手首は前の座席の背もたれの上の線より上に
 *  （1.0m では背もたれに隠れて、手錠だけが座席のすきまに浮いて見えた） */
const CUFF_WRIST: [number, number, number] = [0.02, 1.13, -0.28];
const CUFF_DIR: [number, number, number] = [-0.124, 0.211, -0.12];

/** 座る人物の置き場所（座る動きの腰の高さを、座席のクッションに合わせる。横から確かめる：F-053）
 *  座る動き（Sitting_*・Driving_Loop）では、腰が足もとの原点より 0.33m 後ろに来る。後ろ向き（rotationY = π）に置くので +z へずれる。
 *  0.12 にしていたときは腰が z 0.45 で背もたれ（0.32）の後ろに出ていた（2026-11-30、前から見る d で分かった）。腰をクッションの真ん中（z 0.12）に */
const SIT_Y = 0.08;
const SIT_Z = 0.12 - 0.33;

/** 当時の車の中（ダッシュボード、2つの前の座席、窓の外は夏の公園） */
export const InsertCarSeat004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-0.22, 1.18, 0.02], target: [0.4, 0.55, 0.05], fov: 58 }, { pos: [-0.2, 1.16, 0.0], target: [0.4, 0.55, 0.05], fov: 57 }], // 運転席の側から、助手席
    b: [{ pos: [0.3, 1.12, -0.5], target: [0.3, 0.6, 0.4], fov: 56 }, { pos: [0.3, 1.11, -0.45], target: [0.3, 0.6, 0.4], fov: 55 }], // 前の窓の側から振り返って、助手席と後ろの座席
    c: [{ pos: [0.12, 1.32, 1.42], target: [0.0, 0.92, -1.4], fov: 62 }, { pos: [0.12, 1.31, 1.34], target: [0.0, 0.92, -1.4], fov: 61 }], // 後ろの窓の側から：運転席の本人と助手席の女性（F-074）
    // d：走る車の中の2人を、助手席の前の角から（F-080。2026-11-30 ユーザー指示：つり布と畳んだ上着だけの a は何か分からないので、乗っている2人に）
    //    カメラは車の前からフロントガラス越しに。2人を同じ大きさで、頭まで入れる（車の中からだと近すぎて、女性の胸の大写しになった）
    d: [{ pos: [0.03, 1.3, -1.34], target: [0.0, 1.06, 0.2], fov: 50 }, { pos: [0.02, 1.29, -1.28], target: [0.0, 1.06, 0.2], fov: 49 }],
    // f：夜、止めた車の中を後ろの座席の上から。運転席の本人が助手席の女性の腕をつかみ、女性の手首に手錠（F-087：s023c、ユーザーの決定で F-074 の例外）
    //    前の座席の背もたれが画面の下半分をふさがないよう、背もたれのすぐ後ろの天井近くから見下ろす。
    //    真後ろからだと女性の頭と髪が四角い塊に見えたので、助手席の側から斜めに
    f: [{ pos: [0.3, 1.52, 0.78], target: [-0.06, 1.04, -0.35], fov: 58 }, { pos: [0.28, 1.51, 0.69], target: [-0.06, 1.04, -0.35], fov: 57 }],
  };
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const moving = variant === "d";
  const night = variant === "f";
  const riders = variant === "c" || variant === "d" || night;
  const [from, to] = cams[variant] ?? cams.a;
  const seat = (x: number) => (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 0.5, 0.05]} castShadow receiveShadow>
        <boxGeometry args={[0.5, 0.14, 0.52]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.85, 0.32]} rotation={[-0.18, 0, 0]} castShadow>
        <boxGeometry args={[0.5, 0.62, 0.12]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.85} />
      </mesh>
      {/* 頭当て。人が座る c・d では付けない（後ろから見ると頭に箱がかぶって見えた） */}
      {riders ? null : (
        <mesh position={[0, 1.22, 0.4]} castShadow>
          <boxGeometry args={[0.3, 0.16, 0.1]} />
          <meshStandardMaterial color="#6b5a44" roughness={0.85} />
        </mesh>
      )}
    </group>
  );
  return (
    <Stage
      fog={0.004}
      exposure={night ? 1.15 : 1.0}
      bloom={night ? 0.12 : 0.08}
      bg={night ? "#05070a" : "#c8d2c8"}
      hemi={night ? ["#3a4658", "#0e0b08", 1.2] : ["#eef2ec", "#4a4436", 1.1]}
    >
      <Camera from={from} to={to} />
      {night ? (
        <>
          {/* 窓の外：夜のユタの住宅街の通り（暗い家並みの板と、前の右の外灯）。窓ガラスは描かない */}
          <mesh position={[0, 1.6, -14]}>
            <planeGeometry args={[60, 10]} />
            <meshBasicMaterial color="#0b0e13" fog={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, -6]}>
            <planeGeometry args={[30, 20]} />
            <meshStandardMaterial color="#1a1a1c" roughness={1} />
          </mesh>
          <StreetLamp x={3.2} z={-8} armDir={-1} intensity={500} cone={false} />
          {/* 外灯の明かりが前の右の窓から入る。手錠の銀が見える程度に */}
          <pointLight position={[1.6, 2.4, -2.4]} intensity={20} distance={8} decay={2} color="#ffb066" castShadow />
          {/* 後ろの左の外灯の明かり（青白い）で、2人の頭と肩の輪郭を出す */}
          <pointLight position={[-1.0, 1.9, 2.2]} intensity={7} distance={6} decay={2} color="#93a7c4" />
          <pointLight position={[0.35, 1.3, -0.6]} intensity={0.5} distance={0.9} decay={2} color="#dfe6ee" />
        </>
      ) : (
        <>
          {/* 窓の外：明るい夏の公園（遠い板の緑と空）。窓ガラスは描かない */}
          <mesh position={[0, 1.6, -12]}>
            <planeGeometry args={[60, 10]} />
            <meshBasicMaterial color="#a9bfd0" fog={false} />
          </mesh>
          <mesh position={[0, 0.8, -11]}>
            <planeGeometry args={[60, 3]} />
            <meshBasicMaterial color="#6d7f4e" fog={false} />
          </mesh>
          <mesh position={[8, 1.0, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[40, 6]} />
            <meshBasicMaterial color="#7a8c58" fog={false} />
          </mesh>
          <directionalLight position={[3, 4, -2]} intensity={1.4} color="#fff2dc" castShadow />
        </>
      )}
      {/* 床・天井・ダッシュボード・扉の内側 */}
      <mesh position={[0, 0.3, 0]} receiveShadow>
        <boxGeometry args={[1.5, 0.05, 2.6]} />
        <meshStandardMaterial color="#3a332a" roughness={1} />
      </mesh>
      {/* 天井。座った人形の頭の上は 1.5m ほどなので、人が乗る夜の f では高くする（1.42m のままだと頭が天井に刺さり、頭の上が平らに切れて四角い塊に見えた） */}
      <mesh position={[0, night ? 1.64 : 1.42, 0.2]}>
        <boxGeometry args={[1.5, 0.04, 2.4]} />
        {/* 夜は暗い天井（明るい色のままだと、前の端が外灯で白い線に光った） */}
        <meshStandardMaterial color={night ? "#3a342c" : "#cfc6b2"} roughness={1} />
      </mesh>
      <mesh position={[0, 0.8, -0.75]} castShadow>
        <boxGeometry args={[1.5, 0.28, 0.4]} />
        <meshStandardMaterial color="#4a3e30" roughness={0.7} />
      </mesh>
      {/* ハンドル：運転する動き（Driving_Loop）の手の位置に合わせて、ダッシュボードより手前に出す */}
      <mesh position={[-0.36, 0.98, -0.42]} rotation={[-1.0, 0, 0]}>
        <torusGeometry args={[0.17, 0.022, 8, 28]} />
        <meshStandardMaterial color="#1c1a18" roughness={0.5} />
      </mesh>
      {/* 窓の枠（太い柱だけ） */}
      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 1.15, -0.6]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.07, 0.65, 0.07]} />
          <meshStandardMaterial color="#5c5040" roughness={0.8} />
        </mesh>
      ))}
      {[-0.74, 0.74].map((x) => (
        <mesh key={`d${x}`} position={[x, 0.62, 0.2]}>
          <boxGeometry args={[0.04, 0.6, 2.2]} />
          <meshStandardMaterial color="#6b5a44" roughness={0.85} />
        </mesh>
      ))}
      {seat(-0.36)}
      {seat(0.36)}
      {/* 後ろの座席と、後ろの窓の外（明るい公園） */}
      <mesh position={[0, 0.5, 1.05]} castShadow receiveShadow>
        <boxGeometry args={[1.4, 0.14, 0.5]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.82, 1.3]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.4, 0.55, 0.12]} />
        <meshStandardMaterial color="#6b5a44" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.2, 1.42]} rotation={[0.5, 0, 0]}>
        <planeGeometry args={[1.3, 0.4]} />
        <meshBasicMaterial color={night ? "#0b0e13" : "#b9cbd6"} side={THREE.DoubleSide} fog={false} />
      </mesh>
      {moving
        ? /* 走っている：横の窓の外の木が、ゆっくり後ろへ流れる（緑の板 x=±8 より手前。速さを抑える。近い木を速く流すとチラつく） */
          [-1, 1].flatMap((side) =>
            [0, 1, 2, 3, 4, 5].map((i) => {
              const z = ((i * 9 + (frame / fps) * 3.2 + (side > 0 ? 4 : 0)) % 54) - 27;
              return (
                <group key={`${side}${i}`} position={[side * (4.6 + (i % 3) * 0.9), 0, z]}>
                  <mesh position={[0, 1.4, 0]}>
                    <cylinderGeometry args={[0.18, 0.24, 2.8, 8]} />
                    <meshStandardMaterial color="#3e3326" roughness={1} />
                  </mesh>
                  <mesh position={[0, 3.6, 0]}>
                    <sphereGeometry args={[2.1, 14, 10]} />
                    <meshStandardMaterial color="#4f6236" roughness={1} />
                  </mesh>
                </group>
              );
            }),
          )
        : null}
      {moving ? (
        <mesh position={[-8, 1.0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[60, 6]} />
          <meshBasicMaterial color="#7a8c58" fog={false} />
        </mesh>
      ) : null}
      {night ? (
        <>
          {/* f：運転席の本人（暗い上着）は体を少し助手席へ向け、右手で女性の左の手首をつかむ。女性は体を少しドアの側へ引き、
              左腕は前へ上がって、手首に手錠。2人とも動きを止める（細かい動きは手錠と手がずれる） */}
          <Figure clip="Sitting_Idle_Loop" freeze={0.7} position={[-0.36, SIT_Y, SIT_Z]} rotationY={Math.PI - 0.4} glasses={false} build={BUNDY_PLAIN} fixed={GRAB_ARM_BUNDY} />
          <Figure clip="Sitting_Idle_Loop" freeze={0.7} position={[0.36, SIT_Y, SIT_Z]} rotationY={Math.PI - 0.25} glasses={false} build={WOMAN_74_NIGHT} fixed={CUFF_ARM_WOMAN} />
          <Handcuffs at={CUFF_WRIST} dir={CUFF_DIR} />
        </>
      ) : riders ? (
        <>
          {/* 運転席に本人（左腕はつり布のまま）、助手席に女性。c は後ろから頭と肩だけ、d は前の角から2人の上半身 */}
          <Figure clip="Driving_Loop" position={[-0.36, SIT_Y, SIT_Z]} rotationY={Math.PI} glasses={false} build={BUNDY_SUMMER} fixed={SLING_ARM} />
          <Figure clip="Sitting_Idle_Loop" position={[0.36, SIT_Y, SIT_Z]} rotationY={Math.PI} glasses={false} build={WOMAN_74_SUMMER} timeOffset={0.7} />
        </>
      ) : (
        <>
          {/* 助手席の腕のつり布と、畳んだ上着 */}
          <Sling position={[0.3, 0.58, 0.02]} rotation={[-Math.PI / 2 + 0.15, 0, 0.3]} scale={0.85} />
          <mesh position={[0.46, 0.6, 0.2]} rotation={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.24, 0.06, 0.34]} />
            <meshStandardMaterial color="#3b4048" roughness={0.95} />
          </mesh>
        </>
      )}
    </Stage>
  );
};

/* ---------- 5. 夜のショッピングモールの駐車場 ---------- */

export const InsertMall004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-8, 2.4, 20], target: [2, 2.4, -12], fov: 42 }, { pos: [-7.4, 2.4, 19.2], target: [2, 2.4, -12], fov: 41 }],
    b: [{ pos: [-5.5, 1.5, 9.5], target: [1.0, 0.8, 2.4], fov: 36 }, { pos: [-5.2, 1.5, 9.1], target: [1.0, 0.8, 2.4], fov: 35 }],
    // F-074：警官を名乗る本人が、財布のバッジを見せる（店の明かりの前）／並んで車へ歩く
    c: [{ pos: [-3.2, 1.45, -3.6], target: [0.2, 1.1, -8.3], fov: 34 }, { pos: [-2.9, 1.45, -4.0], target: [0.2, 1.1, -8.3], fov: 33 }],
    d: [{ pos: [6.4, 1.6, 6.2], target: [2.6, 1.0, -2.0], fov: 36 }, { pos: [6.2, 1.6, 6.6], target: [2.4, 1.0, 0.6], fov: 36 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const goMan = useMemo(() => (s: number) => [2.95, 0, -3.0 + 1.1 * Math.min(s, 5)] as [number, number, number], []);
  const goWoman = useMemo(() => (s: number) => [2.27, 0, -2.9 + 1.1 * Math.min(s, 5)] as [number, number, number], []);
  void frame;
  void fps;
  const glow = useMemo(() => {
    const l = new THREE.RectAreaLight("#ffe8c4", 6, 16, 2.2);
    l.position.set(0, 2.2, -11.6);
    l.lookAt(0, 0, 10);
    return l;
  }, []);
  return (
    <Stage fog={0.007} exposure={1.3} bloom={0.2} bg="#0b0d14" hemi={["#7a8ab8", "#24201a", 1.2]}>
      <Camera from={from} to={to} />
      <SkyDome stops={SKY.night} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#1c1d20" roughness={0.6} metalness={0.1} />
      </mesh>
      {/* 平屋の長い建物（コンクリートとれんがの帯、入口のガラス戸の光。看板は文字のない暗い板） */}
      <mesh position={[0, 3, -16]} receiveShadow>
        <boxGeometry args={[70, 6, 8]} />
        <meshStandardMaterial color="#a49a8a" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.2, -11.95]}>
        <boxGeometry args={[70, 2.4, 0.1]} />
        <BrickMaterial w={70} h={2.4} tint="#8a6a58" />
      </mesh>
      {/* 店の並び（ガラスの正面。文字なし）と、張り出した庇 */}
      {[-24, -12, 0, 12, 24].map((x, i) => (
        <Storefront key={x} position={[x, 1.45, -11.82]} w={i === 2 ? 8 : 7} h={2.4} glow={i === 2 ? 0.3 : 0.18} curtain="#2c3038" />
      ))}
      <mesh position={[0, 3.05, -10.9]} castShadow>
        <boxGeometry args={[70, 0.25, 2.0]} />
        <meshStandardMaterial color="#9a9286" roughness={0.9} />
      </mesh>
      {[-20, 20].map((x) => (
        <mesh key={x} position={[x, 4.6, -11.85]}>
          <planeGeometry args={[9, 1.2]} />
          <meshStandardMaterial color="#2a2c32" roughness={0.6} />
        </mesh>
      ))}
      <primitive object={glow} />
      <directionalLight position={[-20, 30, 20]} intensity={0.5} color="#9fb2dc" />
      {/* 駐車場の灯り（ナトリウム灯）と、止まった車 */}
      {/* 車は街灯の真下に置かない（強く照らされた縁がにじんで揺れる） */}
      <StreetLamp x={6.5} z={3.5} armDir={-1} intensity={900} shadow cone={false} />
      <StreetLamp x={-18} z={-2} armDir={1} intensity={800} cone={false} />
      <StreetLamp x={20} z={8} armDir={-1} intensity={800} />
      <Car80s position={[0.6, 0, 2.6]} rotationY={Math.PI / 2 + 0.05} color="#bcae90" />
      <Car80s position={[-14, 0, -3]} rotationY={Math.PI / 2} color="#3a3c40" />
      <Car80s position={[16, 0, 4]} rotationY={-Math.PI / 2} color="#5a4636" wagon />
      {variant === "c" ? (
        <>
          <Figure clip="Idle_Loop" position={[0.75, 0, -8.1]} rotationY={-1.35} glasses={false} build={WOMAN_74_NIGHT} timeOffset={0.5} />
          <Figure clip="Idle_Talking_Loop" position={[-0.35, 0, -8.35]} rotationY={1.4} glasses={false} build={BUNDY_PLAIN_WALLET} fixed={SHOW_ARM} />
        </>
      ) : null}
      {variant === "d" ? (
        <>
          <Figure clip="Walk_Loop" path={goWoman} glasses={false} build={WOMAN_74_NIGHT} timeOffset={0.45} />
          <Figure clip="Walk_Loop" path={goMan} glasses={false} build={BUNDY_PLAIN} fixed={TOUCH_ARM} />
        </>
      ) : null}
    </Stage>
  );
};

/* ---------- 6. 雪の小さな町の郡の建物（夜） ---------- */

export const InsertWinterJail004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [-7, 1.7, 11], target: [1, 3.4, -6], fov: 42 }, { pos: [-6.6, 1.7, 10.4], target: [1, 3.5, -6], fov: 41 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const wins = useMemo(() => Array.from({ length: 10 }, (_, i) => ({ x: -7.2 + (i % 5) * 3.6, y: i < 5 ? 2.2 : 5.6, on: i === 1 || i === 7 })), []);
  return (
    <Stage fog={0.008} exposure={1.25} bloom={0.15} bg="#0d1018" hemi={["#7888b8", "#3a3a40", 1.3]}>
      <directionalLight position={[25, 35, 20]} intensity={0.8} color="#a6b6dc" />
      <Camera from={from} to={to} />
      <SkyDome stops={[[0, "#3a3e52"], [0.3, "#22283a"], [1, "#0c0f1a"]]} />
      {/* 雪の地面と、遠い山の影 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[300, 300]} />
        <meshStandardMaterial color="#c9ced8" roughness={1} />
      </mesh>
      <mesh position={[-30, 0, -120]} scale={[1, 0.45, 1]}>
        <sphereGeometry args={[60, 20, 10]} />
        <meshStandardMaterial color="#2a3040" roughness={1} />
      </mesh>
      <mesh position={[50, 0, -130]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[55, 20, 10]} />
        <meshStandardMaterial color="#323848" roughness={1} />
      </mesh>
      {/* れんがの2階建て。窓の鉄格子は太く少なく */}
      <mesh position={[0, 3.8, -8]} castShadow receiveShadow>
        <boxGeometry args={[20, 7.6, 10]} />
        <BrickMaterial w={20} h={7.6} tint="#b08470" />
      </mesh>
      <mesh position={[0, 7.75, -8]}>
        <boxGeometry args={[20.4, 0.3, 10.4]} />
        <meshStandardMaterial color="#e2e6ee" roughness={1} />
      </mesh>
      {wins.map((w, i) => (
        <group key={i} position={[w.x, w.y, -2.96]}>
          <mesh>
            <planeGeometry args={[1.3, 1.7]} />
            <meshStandardMaterial color="#000" emissive={w.on ? "#d9a868" : "#0e1018"} emissiveIntensity={w.on ? 0.4 : 0.1} />
          </mesh>
          {[-0.36, 0, 0.36].map((dx) => (
            <mesh key={dx} position={[dx, 0, 0.04]}>
              <boxGeometry args={[0.07, 1.7, 0.05]} />
              <meshStandardMaterial color="#1a1a1e" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 1.3, -2.94]}>
        <planeGeometry args={[1.6, 2.6]} />
        <meshStandardMaterial color="#3a2e26" roughness={0.7} />
      </mesh>
      {/* 入口の上の灯り（壁を照らす） */}
      <mesh position={[0, 2.95, -2.8]}>
        <boxGeometry args={[0.5, 0.18, 0.3]} />
        <meshStandardMaterial color="#ddd" emissive="#ffd9a0" emissiveIntensity={0.8} />
      </mesh>
      <spotLight position={[0, 3.3, -1.6]} angle={1.0} penumbra={0.8} intensity={60} distance={14} decay={2} color="#ffd9a0" />
      {/* 雪の吹きだまり（なめらかな形） */}
      {[[-6, 1.5], [5, 2.5], [10, 0.5]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0, z]} scale={[2.4, 0.5, 1.4]}>
          <sphereGeometry args={[1, 16, 10]} />
          <meshStandardMaterial color="#d6dbe4" roughness={1} />
        </mesh>
      ))}
      <StreetLamp x={-6} z={3} armDir={1} intensity={320} shadow cone={false} />
      <StreetLamp x={9} z={3} armDir={-1} intensity={260} cone={false} />
    </Stage>
  );
};

/* ---------- 7. 法廷（1979年）と連邦裁判所の法廷（1987年） ---------- */

const TvCamera: React.FC<{ position: [number, number, number]; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {/* 三脚（太めの脚） */}
    {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((a) => (
      <mesh key={a} position={[Math.sin(a) * 0.22, 0.62, Math.cos(a) * 0.22]} rotation={[Math.cos(a) * 0.32, 0, -Math.sin(a) * 0.32]}>
        <cylinderGeometry args={[0.025, 0.025, 1.3, 8]} />
        <meshStandardMaterial color="#2a2a2c" roughness={0.5} />
      </mesh>
    ))}
    <mesh position={[0, 1.38, 0]} castShadow>
      <boxGeometry args={[0.34, 0.36, 0.62]} />
      <meshStandardMaterial color="#4a4c50" roughness={0.45} />
    </mesh>
    <mesh position={[0, 1.4, -0.42]} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[0.1, 0.12, 0.3, 20]} />
      <meshStandardMaterial color="#1c1c1e" roughness={0.4} />
    </mesh>
    <mesh position={[0, 1.62, 0.05]}>
      <boxGeometry args={[0.2, 0.12, 0.26]} />
      <meshStandardMaterial color="#38393c" roughness={0.5} />
    </mesh>
  </group>
);

const Chair: React.FC<{ position: [number, number, number]; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.47, 0]} castShadow>
      <boxGeometry args={[0.5, 0.08, 0.5]} />
      <meshStandardMaterial color="#3e2a1e" roughness={0.7} />
    </mesh>
    <mesh position={[0, 0.9, 0.22]} castShadow>
      <boxGeometry args={[0.5, 0.75, 0.07]} />
      <meshStandardMaterial color="#3e2a1e" roughness={0.7} />
    </mesh>
  </group>
);

const Court: React.FC<{ variant: string; fed: boolean }> = ({ variant, fed }) => {
  const wood = fed ? "#8a6a48" : "#5a3e2a";
  const wall = fed ? "#c9bea8" : "#8e7a62";
  const cams: Record<string, [CamKey, CamKey]> = fed
    ? {
        a: [{ pos: [3.5, 1.8, 7.5], target: [-0.5, 1.4, -5], fov: 44 }, { pos: [3.2, 1.8, 7.0], target: [-0.5, 1.4, -5], fov: 43 }],
        b: [{ pos: [-1.2, 1.25, -1.0], target: [-3.6, 1.0, -3.6], fov: 38 }, { pos: [-1.1, 1.24, -1.15], target: [-3.6, 1.0, -3.6], fov: 37 }],
        c: [{ pos: [1.6, 1.4, 1.4], target: [0, 1.6, -5.2], fov: 40 }, { pos: [1.5, 1.38, 1.2], target: [0, 1.6, -5.2], fov: 39 }],
        // 2026-11-30 追加：d 証言台に立つ精神科医（女性）を傍聴席の側から、e 人のいない証言台を左の壁の側から
        d: [{ pos: [-2.0, 1.55, -0.6], target: [-3.2, 1.4, -4.3], fov: 34 }, { pos: [-2.05, 1.54, -0.8], target: [-3.2, 1.4, -4.3], fov: 33 }],
        e: [{ pos: [-5.8, 1.5, -1.2], target: [-3.0, 1.0, -3.9], fov: 38 }, { pos: [-5.7, 1.48, -1.4], target: [-3.0, 1.0, -3.9], fov: 37 }],
      }
    : {
        a: [{ pos: [-2.8, 1.75, 4.6], target: [0.4, 1.25, -3.0], fov: 44 }, { pos: [-2.6, 1.75, 4.2], target: [0.4, 1.25, -3.0], fov: 43 }],
        b: [{ pos: [0.2, 2.0, 9.5], target: [0, 1.5, -5], fov: 46 }, { pos: [0.2, 2.0, 9.0], target: [0, 1.5, -5], fov: 45 }],
        c: [{ pos: [4.6, 1.6, 4.3], target: [3.2, 1.3, 2.4], fov: 38 }, { pos: [4.5, 1.58, 4.1], target: [3.2, 1.3, 2.4], fov: 37 }],
        d: [{ pos: [0.5, 1.5, 0.5], target: [4.2, 1.0, -2.2], fov: 42 }, { pos: [0.45, 1.48, 0.3], target: [4.2, 1.0, -2.2], fov: 41 }],
        e: [{ pos: [0.3, 1.0, 0.2], target: [0, 2.3, -5], fov: 44 }, { pos: [0.3, 1.0, 0.0], target: [0, 2.35, -5], fov: 43 }],
        g: [{ pos: [-0.6, 1.45, 1.45], target: [-1.65, 0.78, 0.82], fov: 38 }, { pos: [-0.62, 1.43, 1.36], target: [-1.65, 0.78, 0.82], fov: 37 }],
      };
  const [from, to] = cams[variant] ?? cams.a;
  const ceiling = useMemo(() => {
    const l = new THREE.SpotLight(fed ? "#f4efe4" : "#f2dcb8", fed ? 30 : 38, 0, 1.1, 0.8, 1.4);
    l.position.set(0, 4.6, 1);
    l.target.position.set(0, 0, -1);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    return l;
  }, [fed]);
  const sun = useMemo(() => {
    const l = new THREE.SpotLight("#e6ecf4", fed ? 40 : 0, 0, 0.7, 0.8, 1.2);
    l.position.set(6.5, 3.4, -2);
    l.target.position.set(-1, 0, -2);
    return l;
  }, [fed]);
  return (
    <>
      <Camera from={from} to={to} />
      {/* 床・壁・天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 22]} />
        <meshStandardMaterial color={fed ? "#6a5e50" : "#4a3a2e"} roughness={0.8} />
      </mesh>
      <mesh position={[0, 2.5, -6]} receiveShadow>
        <planeGeometry args={[14, 5]} />
        <meshStandardMaterial color={wall} roughness={0.9} />
      </mesh>
      {[-7, 7].map((x) => (
        <mesh key={x} position={[x, 2.5, 2]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} receiveShadow>
          <planeGeometry args={[22, 5]} />
          <meshStandardMaterial color={wall} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 5, 2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[14, 22]} />
        <meshStandardMaterial color="#cfc6b4" roughness={1} />
      </mesh>
      {/* 腰板 */}
      <mesh position={[0, 0.6, -5.98]}>
        <planeGeometry args={[14, 1.2]} />
        <meshStandardMaterial color={wood} roughness={0.7} />
      </mesh>
      {/* 連邦の法廷は右の壁に大きな窓（昼の光） */}
      {fed
        ? [-3, 1].map((z) => (
            <mesh key={z} position={[6.97, 2.6, z]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[2.2, 2.8]} />
              <meshStandardMaterial color="#000" emissive="#dfe6ee" emissiveIntensity={0.9} />
            </mesh>
          ))
        : null}
      {/* 判事席（高い台）と、後ろの旗竿（旗は文字なしの単色の布） */}
      <mesh position={[0, 0.75, -4.6]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.5, 1.3]} />
        <meshStandardMaterial color={wood} roughness={0.65} />
      </mesh>
      <mesh position={[0, 1.55, -4.6]}>
        <boxGeometry args={[4.4, 0.1, 1.4]} />
        <meshStandardMaterial color={wood} roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.6, -5.4]} castShadow>
        <boxGeometry args={[0.7, 1.4, 0.15]} />
        <meshStandardMaterial color="#2a1e18" roughness={0.7} />
      </mesh>
      {/* 証言台（判事席の左） */}
      <mesh position={[-3.2, 0.6, -3.6]} castShadow>
        <boxGeometry args={[1.3, 1.2, 1.0]} />
        <meshStandardMaterial color={wood} roughness={0.65} />
      </mesh>
      <mesh position={[-3.2, 1.3, -3.4]} rotation={[0.5, 0, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.35, 8]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {fed && variant === "d" ? (
        <Figure clip="Idle_Talking_Loop" position={[-3.2, 0, -4.4]} rotationY={0} glasses={false} build={PSYCHIATRIST_87} />
      ) : (
        <Chair position={[-3.2, 0, -3.95]} />
      )}
      {/* 陪審席（右。2列の椅子と手すり） */}
      <mesh position={[4.6, 0.5, -1.2]}>
        <boxGeometry args={[0.15, 1.0, 5.0]} />
        <meshStandardMaterial color={wood} roughness={0.65} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => (
        <Chair key={i} position={[5.3 + (i >= 6 ? 0.9 : 0), i >= 6 ? 0.2 : 0, -3.2 + (i % 6) * 0.78]} rotY={-Math.PI / 2} />
      ))}
      {!fed ? (
        <>
          {/* 弁護人と検察の机、法律用箋 */}
          {[-1.6, 1.6].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.76, 0.8]} castShadow receiveShadow>
                <boxGeometry args={[2.2, 0.06, 0.9]} />
                <meshStandardMaterial color={wood} roughness={0.6} />
              </mesh>
              {[-0.95, 0.95].map((dx) => (
                <mesh key={dx} position={[x + dx, 0.37, 0.8]}>
                  <boxGeometry args={[0.07, 0.74, 0.8]} />
                  <meshStandardMaterial color={wood} roughness={0.6} />
                </mesh>
              ))}
              <Chair position={[x - 0.5, 0, 1.55]} rotY={Math.PI} />
              <Chair position={[x + 0.5, 0, 1.55]} rotY={Math.PI} />
            </group>
          ))}
          <Paper position={[-1.75, 0.795, 0.78]} rotY={0.1} w={0.22} d={0.33} h={0.012} color="#e8d878" />
          <Paper position={[-1.45, 0.795, 0.86]} rotY={-0.25} w={0.22} d={0.33} h={0.008} color="#ece0a0" />
          <mesh position={[-1.25, 0.8, 0.7]} rotation={[0, 0.6, Math.PI / 2]}>
            <cylinderGeometry args={[0.006, 0.006, 0.15, 8]} />
            <meshStandardMaterial color="#1c2a50" />
          </mesh>
          {/* 演台 */}
          <mesh position={[0, 0.55, -1.4]} castShadow>
            <boxGeometry args={[0.6, 1.1, 0.45]} />
            <meshStandardMaterial color={wood} roughness={0.6} />
          </mesh>
          {/* テレビカメラ（右の手前）と、床を這うケーブル（太め） */}
          <TvCamera position={[3.2, 0, 2.4]} rotY={-0.6} />
          <mesh position={[3.9, 0.02, 4.8]} rotation={[-Math.PI / 2, 0, 0.3]}>
            <planeGeometry args={[0.05, 5]} />
            <meshStandardMaterial color="#111" roughness={0.6} />
          </mesh>
          {/* 傍聴席の長いす */}
          {[4.2, 5.4, 6.6, 7.8].map((z) =>
            [-3.4, 3.4].map((x) => (
              <group key={`${x}${z}`} position={[x, 0, z]}>
                <mesh position={[0, 0.45, 0]} castShadow>
                  <boxGeometry args={[4.6, 0.08, 0.5]} />
                  <meshStandardMaterial color={wood} roughness={0.7} />
                </mesh>
                <mesh position={[0, 0.85, 0.25]} castShadow>
                  <boxGeometry args={[4.6, 0.7, 0.07]} />
                  <meshStandardMaterial color={wood} roughness={0.7} />
                </mesh>
              </group>
            )),
          )}
          {/* 演台に立つ被告（a だけ。後ろ姿の顔のないシルエット） */}
          {variant === "a" ? <Figure clip="Idle_Loop" position={[0, 0, -0.95]} rotationY={Math.PI} glasses={false} build={BUNDY_SUIT} /> : null}
        </>
      ) : null}
      {/* 天井の照明パネル（部屋全体を明るく：F-052） */}
      {[-3.5, 0, 3.5].flatMap((x) => [-3, 1.5, 6].map((z) => (
        <group key={`${x}_${z}`}>
          <mesh position={[x, 4.96, z]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.2, 0.6]} />
            <meshStandardMaterial color="#fff" emissive="#fff4e2" emissiveIntensity={0.6} side={THREE.DoubleSide} />
          </mesh>
          <pointLight position={[x, 4.4, z]} intensity={fed ? 10 : 12} distance={9} decay={2} color={fed ? "#f4f0e8" : "#ffe8c8"} />
        </group>
      )))}
      <primitive object={ceiling} />
      <primitive object={ceiling.target} />
      <primitive object={sun} />
      <primitive object={sun.target} />
    </>
  );
};

export const InsertCourtroom004: React.FC<SceneProps> = ({ variant = "a" }) => (
  <Stage fog={0.008} exposure={1.1} bloom={0.08} bg="#141110" hemi={["#e8d8bc", "#3a2e22", 1.3]} grade="sepia(0.18) saturate(0.82) contrast(1.06)">
    <Court variant={variant} fed={false} />
  </Stage>
);

export const InsertCourtroomFed004: React.FC<SceneProps> = ({ variant = "a" }) => (
  <Stage fog={0.006} exposure={1.1} bloom={0.08} bg="#2a2824" hemi={["#f0ece2", "#4a4238", 1.4]} grade="sepia(0.1) saturate(0.8) contrast(1.04)">
    <Court variant={variant} fed />
  </Stage>
);

/* ---------- コロラド州アスペンの郡の裁判所（1977年。2026-11-30 ユーザー指示：本物の見た目に寄せる） ----------
 * ピトキン郡裁判所（1891年）の特徴：赤れんがの2階建て、左右対称、中央の張り出しに破風と半円の窓、その上に高い時計塔（とがった屋根と小さな塔屋）、
 * 灰色の寄棟の屋根と煙突、縦長のアーチ窓に明るい石の縁取り、入口の上のくぼみに白い正義の女神像、前庭の広葉樹と両脇の針葉樹。
 * 空は曇りの灰色（2026-11-30 ユーザー指示：晴れの青空はほかの場面と違って明るい印象）。
 * 文字・看板は入れない。窓の桟は描かない（チラつき対策）。a 正面の芝生から見上げる、b 左の前から、左の面の2階の窓から本人が飛び降りる（F-063 の決まり） */

const ArchWindow: React.FC<{ x: number; y: number; z: number; w?: number; h?: number; rotY?: number }> = ({ x, y, z, w = 1.0, h = 2.1, rotY = 0 }) => (
  <group position={[x, y, z]} rotation={[0, rotY, 0]}>
    {/* 明るい石の縁取り（窓より一回り大きく、壁から 4cm 前。F-001） */}
    <mesh position={[0, 0, 0.04]}>
      <planeGeometry args={[w + 0.3, h + 0.2]} />
      <meshStandardMaterial color="#d6c4a0" roughness={0.9} />
    </mesh>
    <mesh position={[0, h / 2 + 0.1, 0.04]}>
      <circleGeometry args={[(w + 0.3) / 2, 20, 0, Math.PI]} />
      <meshStandardMaterial color="#d6c4a0" roughness={0.9} />
    </mesh>
    {/* 石の窓台（下の端から前へ 22cm。004 のアスペンで、人物が乗って跳ぶ所） */}
    <mesh position={[0, -h / 2 - 0.08, 0.11]} castShadow>
      <boxGeometry args={[w + 0.4, 0.12, 0.22]} />
      <meshStandardMaterial color="#d6c4a0" roughness={0.9} />
    </mesh>
    {/* ガラス（暗く、少し空を映す） */}
    <mesh position={[0, 0, 0.07]}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial color="#1c232c" roughness={0.25} metalness={0.3} />
    </mesh>
    <mesh position={[0, h / 2, 0.07]}>
      <circleGeometry args={[w / 2, 20, 0, Math.PI]} />
      <meshStandardMaterial color="#1c232c" roughness={0.25} metalness={0.3} />
    </mesh>
  </group>
);

/** 目地の格子の入ったコンクリートの板（パネル・広場の敷石）。線は薄く、ミップマップでならす（細い線のチラつき対策） */
const panelTexCache = new Map<string, THREE.CanvasTexture>();
const panelTexture = (base: string, line: string, cols: number, rows: number) => {
  const key = `${base}|${line}|${cols}|${rows}`;
  const hit = panelTexCache.get(key);
  if (hit) return hit;
  const S = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = S;
  const c = cv.getContext("2d")!;
  c.fillStyle = base; c.fillRect(0, 0, S, S);
  c.strokeStyle = line; c.lineWidth = 3;
  for (let i = 0; i <= cols; i++) { const x = (S * i) / cols; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, S); c.stroke(); }
  for (let j = 0; j <= rows; j++) { const y = (S * j) / rows; c.beginPath(); c.moveTo(0, y); c.lineTo(S, y); c.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  panelTexCache.set(key, t);
  return t;
};
const PanelMaterial: React.FC<{ w: number; h: number; cell: number; base: string; line: string }> = ({ w, h, cell, base, line }) => {
  const mat = useMemo(() => {
    const t = panelTexture(base, line, 4, 4).clone();
    t.repeat.set(w / (cell * 4), h / (cell * 4));
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 });
  }, [w, h, cell, base, line]);
  return <primitive object={mat} attach="material" />;
};

/**
 * 遠くの山並み（ソルトレイクの奥のワサッチ山脈）。空の球（半径 220m）の内側、半径 190m の輪の壁に、角度で高さの変わる稜線を作る。
 * 高い峰の上の約4.5mは雪の白、下は霞んだ青灰。円すいを並べると、ピラミッドのように見えた（2026-11-30）
 */
const MountainRing: React.FC = () => {
  const geo = useMemo(() => {
    const R = 190, N = 300, A0 = -2.3, A1 = 2.3;
    const ridge = (a: number) => {
      const h = 26 + 11 * Math.sin(3.1 * a + 0.5) + 8 * Math.sin(7.3 * a + 1.2) + 5 * Math.sin(13.7 * a + 2.0) + 2.5 * Math.sin(29 * a);
      return Math.max(10, h);
    };
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const rock = new THREE.Color("#5a626c"), snow = new THREE.Color("#d9dde2");
    for (let i = 0; i <= N; i++) {
      const a = A0 + ((A1 - A0) * i) / N;
      const x = R * Math.sin(a), z = -R * Math.cos(a);
      const h = ridge(a);
      // 雪の帯の厚さは峰の高さでなめらかに変える（高い峰ほど厚く、低い所は 0）。
      // 下・雪の境のすぐ下（岩の色）・雪の境・稜線の4点にして、雪の白が下の岩まで薄く広がらないようにする
      const t = Math.min(6, Math.max(0, (h - 34) * 0.6));
      for (const [y, c] of [[0, rock], [h - t - 0.15, rock], [h - t, snow], [h, snow]] as [number, THREE.Color][]) {
        pos.push(x, y, z); col.push(c.r, c.g, c.b);
      }
    }
    for (let i = 0; i < N; i++) {
      for (let k = 0; k < 3; k++) {
        const a = i * 4 + k, b = a + 1, c = (i + 1) * 4 + k, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial vertexColors side={THREE.DoubleSide} fog />
    </mesh>
  );
};

/**
 * ソルトレイクシティの Metropolitan Hall of Justice（2026-11-30 ユーザー指示：ユタの裁判所も本物に似せる。F-085 では汎用のままだった）。
 * 1976年2月の誘拐の裁判は、ソルトレイクシティの第3地区裁判所。当時の地区裁判所はこの建物（1960年代、Harold K. Beecher の設計、9階建て、2001年に取り壊し。
 * 跡地は今の市立中央図書館）。1975年10月の面通しもこの建物（裁判の記録の証言）。
 * 参照：ユタ大学マリオット図書館の写真（P0270n03_19_1873、_1875。1960〜70年代）。
 * 形：ベージュがかった薄茶のコンクリートの板の塔が、細い円柱の列と中央の壁の上に浮く。窓のある面は、両端の柱型の間がくぼみ、
 * 窓の帯が2列×8段、上と下に暗い格子の帯。窓のない面はコンクリートの板の目地だけ。下に2階建ての低い棟、前に広い敷石の広場と高い旗ざお（旗は付けない）、
 * 丸い玉の外灯。奥に雪をかぶったワサッチ山脈。曇りの冬の日。文字・看板・紋章は入れない。窓の桟は描かない（チラつき対策）
 */
export const InsertSlcHall004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // a：広場の低い所から、窓の面（左）と窓のない面（右）を斜めに見上げる（参照の写真 _1875 に近い角度）
    //    塔の上の格子の帯まで入るように引く（近いと塔の上が切れた）
    a: [{ pos: [34, 1.6, 34], target: [0, 19, 0], fov: 50 }, { pos: [33, 1.6, 33], target: [0, 19.2, 0], fov: 49.5 }],
    // b：窓の面を正面寄りに、塔の下の柱の列まで
    b: [{ pos: [8, 1.7, 62], target: [0, 18, 0], fov: 46 }, { pos: [7.5, 1.7, 60.5], target: [0, 18.2, 0], fov: 45.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const TW = 22, TD = 15; // 塔の幅（窓の面）と奥行き
  const Y0 = 6.5; // 柱の上、塔の下端
  const FL = 8, FH = 3.4; // 階数と階の高さ
  const BOT = 2.2, TOP = 3.2; // 下と上の暗い格子の帯
  const TH = BOT + FL * FH + TOP;
  const tan = "#b39a84";
  const tanDark = "#6e4c3a";
  const grille = "#3d3330";
  const glass = "#2a3038";
  const sun = useMemo(() => {
    const l = new THREE.DirectionalLight("#e4e6e8", 1.0);
    l.position.set(35, 70, 40);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -60; c.right = 60; c.top = 60; c.bottom = -60; c.far = 250;
    return l;
  }, []);
  const recessW = TW - 2 * 2.4; // 両端の柱型（2.4m）の間のくぼみ
  const colW = (recessW - 1.0) / 2; // 窓の列の幅（中央の柱型 1.0m）
  const colXs = [-(colW / 2 + 0.5), colW / 2 + 0.5];
  const frontZ = TD / 2;
  // 山（ワサッチ山脈）：奥に低くつながる峰と、上の雪
  return (
    <Stage fog={0.0011} exposure={1.12} bloom={0.02} bg="#8e959c" hemi={["#c6cacd", "#4c4a44", 1.9]} grade="saturate(0.82)">
      <Camera from={from} to={to} />
      <SkyDome stops={SKY_OVERCAST} />
      <primitive object={sun} />
      {/* 敷石の広場 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <PanelMaterial w={240} h={240} cell={3} base="#8a7a6e" line="#76685e" />
      </mesh>
      {/* 奥の山並み（ワサッチ山脈）と雪 */}
      <MountainRing />
      {/* 低い棟（2階建て、平らな屋根、横長の暗い窓の帯）。塔の後ろと右へ */}
      {[
        { x: -4, z: -15, w: 84, d: 16 },
        { x: 34, z: -30, w: 20, d: 30 },
      ].map((b, i) => (
        <group key={i} position={[b.x, 0, b.z]}>
          <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.w, 7.2, b.d]} />
            <meshStandardMaterial color="#8f6f5c" roughness={0.9} />
          </mesh>
          {[1.9, 5.3].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <boxGeometry args={[b.w + 0.04, 1.3, b.d + 0.04]} />
              <meshStandardMaterial color={glass} roughness={0.4} metalness={0.2} />
            </mesh>
          ))}
          <mesh position={[0, 7.35, 0]}>
            <boxGeometry args={[b.w + 0.6, 0.3, b.d + 0.6]} />
            <meshStandardMaterial color="#b9a690" roughness={0.9} />
          </mesh>
        </group>
      ))}
      {/* 塔の下：ガラスの低い玄関（くぼんだ暗い面）と、中央の壁、細い円柱の列 */}
      <mesh position={[0, 2.0, 0]} receiveShadow>
        <boxGeometry args={[TW - 6, 4.0, TD - 5]} />
        <meshStandardMaterial color={glass} roughness={0.35} metalness={0.25} />
      </mesh>
      <mesh position={[1.5, Y0 / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, Y0, TD - 3]} />
        <PanelMaterial w={TD - 3} h={Y0} cell={1.5} base={tan} line="#9f8873" />
      </mesh>
      {[-1, 1].flatMap((side) =>
        Array.from({ length: 7 }, (_, k) => {
          const x = -TW / 2 + 1.6 + k * ((TW - 3.2) / 6);
          return (
            <mesh key={`${side}${k}`} position={[x, Y0 / 2, side * (TD / 2 - 1.2)]} castShadow>
              <cylinderGeometry args={[0.32, 0.32, Y0, 16]} />
              <meshStandardMaterial color="#c4ad97" roughness={0.85} />
            </mesh>
          );
        }),
      )}
      {/* 塔の本体（窓のない面はコンクリートの板の目地） */}
      <mesh position={[0, Y0 + TH / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[TW, TH, TD]} />
        <PanelMaterial w={TD} h={TH} cell={2.4} base={tan} line="#9c8572" />
      </mesh>
      {/* 窓の面（前 +z と後ろ -z）：両端の柱型の間のくぼみ（暗い茶）、窓の帯、上と下の暗い格子の帯 */}
      {[1, -1].map((f) => (
        <group key={f} position={[0, 0, f * frontZ]} rotation={[0, f === 1 ? 0 : Math.PI, 0]}>
          <mesh position={[0, Y0 + TH / 2, 0.01]}>
            <planeGeometry args={[recessW, TH - 0.6]} />
            <meshStandardMaterial color={tanDark} roughness={0.9} />
          </mesh>
          {/* 下と上の格子の帯 */}
          <mesh position={[0, Y0 + 0.3 + BOT / 2, 0.03]}>
            <planeGeometry args={[recessW - 0.8, BOT - 0.6]} />
            <meshStandardMaterial color={grille} roughness={0.9} />
          </mesh>
          <mesh position={[0, Y0 + TH - 0.3 - TOP / 2, 0.03]}>
            <planeGeometry args={[recessW - 0.8, TOP - 0.6]} />
            <meshStandardMaterial color={grille} roughness={0.9} />
          </mesh>
          {/* 中央の柱型と、両端の柱型の内側の縦のふち（少し前へ） */}
          <mesh position={[0, Y0 + TH / 2, 0.2]} castShadow>
            <boxGeometry args={[1.0, TH - 0.6, 0.4]} />
            <meshStandardMaterial color={tan} roughness={0.9} />
          </mesh>
          {/* 各階：窓の帯（暗いガラス）と、その下の腰壁（薄茶の板、少し前へ） */}
          {Array.from({ length: FL }, (_, i) => {
            const yb = Y0 + BOT + i * FH;
            return colXs.map((x) => (
              <group key={`${i}${x}`}>
                <mesh position={[x, yb + FH - 0.75, 0.05]}>
                  <planeGeometry args={[colW - 0.6, 1.1]} />
                  <meshStandardMaterial color={glass} roughness={0.25} metalness={0.3} />
                </mesh>
                <mesh position={[x, yb + (FH - 1.4) / 2 + 0.05, 0.16]} castShadow>
                  <boxGeometry args={[colW - 0.6, FH - 1.5, 0.3]} />
                  <meshStandardMaterial color="#a88f79" roughness={0.9} />
                </mesh>
              </group>
            ));
          })}
        </group>
      ))}
      {/* 屋上の塔屋とアンテナの柱（格子は描かない） */}
      <mesh position={[-4, Y0 + TH + 1.5, -2]} castShadow>
        <boxGeometry args={[6, 3, 5]} />
        <meshStandardMaterial color="#a89280" roughness={0.9} />
      </mesh>
      <mesh position={[-4, Y0 + TH + 3 + 4, -2]}>
        <boxGeometry args={[0.5, 8, 0.5]} />
        <meshStandardMaterial color="#6d6a68" roughness={0.6} metalness={0.4} />
      </mesh>
      {/* 高い旗ざお（旗なし）と、段のある丸い台 */}
      <group position={[-16, 0, 22]}>
        {[[3.2, 0.5], [2.4, 1.0], [1.4, 1.5]].map(([r, y], i) => (
          <mesh key={i} position={[0, y - 0.25, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[r, r, 0.5, 32]} />
            <meshStandardMaterial color="#9e9286" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0, 1.5 + 11, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.16, 22, 12]} />
          <meshStandardMaterial color="#c9c9c6" roughness={0.4} metalness={0.6} />
        </mesh>
      </group>
      {/* 丸い玉の外灯 */}
      {[[10, 18], [-4, 26], [22, 12]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 2.0, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 4.0, 10]} />
            <meshStandardMaterial color="#d8d6d0" roughness={0.6} />
          </mesh>
          <mesh position={[0, 4.3, 0]}>
            <sphereGeometry args={[0.38, 24, 16]} />
            <meshStandardMaterial color="#efeee8" roughness={0.5} />
          </mesh>
        </group>
      ))}
    </Stage>
  );
};

/** 曇りの空（2026-11-30 ユーザー指示：晴れの青空は、ほかの場面と違って明るすぎる。灰色の感じに） */
const SKY_OVERCAST: [number, string][] = [[0, "#c4c8cb"], [0.3, "#a3a8ad"], [1, "#7a8086"]];

/** 1977年6月7日の本人（タートルネックのセーターとスラックス。逃げたあと、茂みでセーターを脱いだという記事による。色の記録はないので、
 *  暗い窓とれんがの前で形が見える明るいベージュにする（F-080：小物と服は背景と色の差をつける）。顔のないシルエット */
const BUNDY_77: Build = { shoulder: 0.9, width: 1.0, jacket: "#bba98c", trousers: "#3a3835", shoes: "#1a1512", skin: "#16110e", hair: "#2c2018" };

/** アスペンの裁判所の左の面、いちばん前の2階の窓（x -12、z 3.6）の窓台の上。人物はここから外（-x）へ跳ぶ */
const ASPEN_SILL: [number, number, number] = [-12.24, 5.93, 3.6];

/**
 * 窓から飛び降りる本人（2026-11-30 ユーザー指示：s029 に、窓から飛び降りる場面を足す。F-063 の飛び降りる場面の決まりに合わせる）。
 * 0〜0.9秒：窓台の上でかがむ → 0.9〜1.5秒：外へ跳ぶ → 1.5〜3.6秒：芝生まで落ちる（スローモーション。速く落とすと縁が明滅してチラつく）
 * → 3.6〜4.2秒：着地してかがむ → そのあと：左の奥へ走り去る（足首をくじいたので、遅めの小走り）。けが・痛がる様子は描かない
 */
const AspenJumper: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const face = -Math.PI / 2; // 外（-x）を向く
  const [sx, sy, sz] = ASPEN_SILL;
  const OUT = 1.1; // 落ちるあいだに壁から離れる距離
  if (t < 0.9) return <Figure clip="Jump_Start" freeze={0.1 + 0.22 * (t / 0.9)} position={[sx, sy, sz]} rotationY={face} glasses={false} build={BUNDY_77} />;
  if (t < 1.5) {
    const u = (t - 0.9) / 0.6;
    return <Figure clip="Jump_Start" freeze={0.32 + 0.7 * u} position={[sx - 0.35 * u, sy + 0.25 * Math.sin(Math.PI * u), sz]} rotationY={face} glasses={false} build={BUNDY_77} />;
  }
  if (t < 3.6) {
    const u = (t - 1.5) / 2.1;
    const fall = Math.pow(u, 1.35); // 終わりの速さを抑える（画面の縦の約1/150コマまで）
    return <Figure clip="Jump_Start" freeze={1.02 + 0.28 * Math.min(1, u * 2)} position={[sx - 0.35 - OUT * Math.sqrt(u), sy * (1 - fall), sz]} rotationY={face} glasses={false} build={BUNDY_77} />;
  }
  const land: [number, number, number] = [sx - 0.35 - OUT, 0, sz];
  if (t < 4.2) return <Figure clip="Jump_Land" freeze={0.15 + (t - 3.6) * 1.2} position={land} rotationY={face} glasses={false} build={BUNDY_77} />;
  // 走り去る向き：壁から離れて、画面の左へ
  const dir: [number, number] = [-0.6, -0.8];
  const v = 1.9;
  return (
    <Figure
      clip="Jog_Fwd_Loop"
      rate={0.75}
      rotationY={Math.atan2(dir[0], dir[1])}
      path={(tt) => { const d = Math.max(0, tt - 4.2) * v; return [land[0] + dir[0] * d, 0, land[2] + dir[1] * d]; }}
      glasses={false}
      build={BUNDY_77}
    />
  );
};

export const InsertAspenCourt004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 塔の先まで入るように引く（近いと塔が切れた）
    a: [{ pos: [0.8, 1.7, 46], target: [0, 10.5, 0], fov: 40 }, { pos: [0.6, 1.7, 44.5], target: [0, 10.6, 0], fov: 39 }],
    // b：左の前から、左の面の2階の窓と、その下の芝生まで（窓から飛び降りる本人。2026-11-30）
    //   人物が小さく暗いと見えないので、左の面に近づいて、窓から芝生までが縦に入る所から（前の針葉樹は画面の外）
    b: [{ pos: [-23.5, 1.7, 9.5], target: [-12, 4.0, 3.2], fov: 50 }, { pos: [-23.0, 1.7, 9.2], target: [-12, 4.0, 3.2], fov: 49.5 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const W = 24, D = 13, H = 10.5; // 本体の幅・奥行き・軒の高さ
  const brick = "#a4553e";
  const stone = "#d6c4a0";
  const roofCol = "#6c625c";
  const sun = useMemo(() => {
    // 曇りの日の光（2026-11-30）：弱く、色を抜き、高い所から。影は薄く出る
    const l = new THREE.DirectionalLight("#e6e8ea", 1.1);
    l.position.set(20, 60, 30);
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.far = 200;
    return l;
  }, []);
  // 寄棟の屋根：4面の角すい台（円柱の4分割を45度回して、横と奥行きに引き伸ばす）
  const hipRoof = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.42, 1, 1, 4, 1);
    g.rotateY(Math.PI / 4);
    return g;
  }, []);
  // 中央の張り出しの破風（三角）
  const gable = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-4.2, 0); sh.lineTo(0, 2.6); sh.lineTo(4.2, 0); sh.closePath();
    return new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false });
  }, []);
  const winXs = [-10.2, -7.8, -5.4, 5.4, 7.8, 10.2];
  return (
    <Stage fog={0.004} exposure={1.15} bloom={0.02} bg="#8e959c" hemi={["#c6cacd", "#4c4a44", 1.9]} grade="saturate(0.8)">
      <Camera from={from} to={to} />
      <SkyDome stops={SKY_OVERCAST} />
      <primitive object={sun} />
      {variant === "b" ? <AspenJumper /> : null}
      {/* 芝生と、入口へのれんがの歩道 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#56703e" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 14]} receiveShadow>
        <planeGeometry args={[3.2, 28]} />
        <meshStandardMaterial color="#9a6a58" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.021, 20]} receiveShadow>
        <planeGeometry args={[60, 2.4]} />
        <meshStandardMaterial color="#b9ad98" roughness={0.95} />
      </mesh>
      {/* 本体（赤れんが）と、階の境の石の帯 */}
      <mesh position={[0, H / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <BrickMaterial w={W} h={H} tint={brick} />
      </mesh>
      {[0.9, 5.2, H - 0.25].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <boxGeometry args={[W + 0.2, 0.3, D + 0.2]} />
          <meshStandardMaterial color={stone} roughness={0.9} />
        </mesh>
      ))}
      {/* 中央の張り出し（幅 8.4m、前へ 1.2m） */}
      <mesh position={[0, H / 2, D / 2 + 0.6]} castShadow receiveShadow>
        <boxGeometry args={[8.4, H, 1.2]} />
        <BrickMaterial w={8.4} h={H} tint={brick} />
      </mesh>
      {[0.9, 5.2, H - 0.25].map((y) => (
        <mesh key={`p${y}`} position={[0, y, D / 2 + 0.6]}>
          <boxGeometry args={[8.6, 0.3, 1.4]} />
          <meshStandardMaterial color={stone} roughness={0.9} />
        </mesh>
      ))}
      <mesh geometry={gable} position={[0, H, D / 2 + 0.4]} castShadow>
        {/* れんがの模様の色に合わせて暗めに（そのままだと破風だけ明るい朱色に見えた） */}
        <meshStandardMaterial color="#7a3e30" roughness={0.9} />
      </mesh>
      {/* 破風の半円の窓 */}
      <mesh position={[0, H + 0.5, D / 2 + 1.24]}>
        <circleGeometry args={[0.9, 20, 0, Math.PI]} />
        <meshStandardMaterial color="#1c232c" roughness={0.3} />
      </mesh>
      {/* 窓：1階と2階。左右に3列ずつ、正面の壁から 4cm 前（ArchWindow の中で前へ出す） */}
      {winXs.flatMap((x) =>
        [2.6, 7.0].map((y) => <ArchWindow key={`${x}_${y}`} x={x} y={y} z={D / 2} w={1.0} h={2.1} />),
      )}
      {/* 横の壁の窓（左右の面。何もないと箱に見えた） */}
      {[-1, 1].flatMap((sx) =>
        [-3.6, 0, 3.6].flatMap((z) => [2.6, 7.0].map((y) => <ArchWindow key={`s${sx}_${z}_${y}`} x={sx * (W / 2)} y={y} z={z} w={1.0} h={2.1} rotY={sx * Math.PI / 2} />)),
      )}
      {/* 中央の張り出しの窓（2階は像のくぼみの左右） */}
      {[-2.6, 2.6].flatMap((x) => [2.6, 7.0].map((y) => <ArchWindow key={`c${x}_${y}`} x={x} y={y} z={D / 2 + 1.2} w={0.9} h={2.1} />))}
      {/* 入口：アーチの扉と石の階段 */}
      <ArchWindow x={0} y={1.75} z={D / 2 + 1.2} w={1.8} h={2.6} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.12 + i * 0.24, D / 2 + 2.9 - i * 0.35]} receiveShadow>
          <boxGeometry args={[4.2 - i * 0.4, 0.24, 1.2]} />
          <meshStandardMaterial color="#c9b996" roughness={0.95} />
        </mesh>
      ))}
      {/* 2階の中央のくぼみと、白い正義の女神像（細部は作らない） */}
      <mesh position={[0, 7.1, D / 2 + 1.23]}>
        <planeGeometry args={[1.2, 2.6]} />
        <meshStandardMaterial color="#3a2a24" roughness={0.9} />
      </mesh>
      <mesh position={[0, 8.4, D / 2 + 1.23]}>
        <circleGeometry args={[0.6, 20, 0, Math.PI]} />
        <meshStandardMaterial color="#3a2a24" roughness={0.9} />
      </mesh>
      <group position={[0, 6.0, D / 2 + 1.0]}>
        <mesh position={[0, 0.85, 0.2]} castShadow>
          <cylinderGeometry args={[0.2, 0.32, 1.7, 14]} />
          <meshStandardMaterial color="#eeeae0" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.88, 0.2]} castShadow>
          <sphereGeometry args={[0.17, 14, 10]} />
          <meshStandardMaterial color="#eeeae0" roughness={0.6} />
        </mesh>
      </group>
      {/* 寄棟の屋根と、左右の小さな屋根窓、煙突 */}
      <mesh geometry={hipRoof} position={[0, H + 1.6, 0]} scale={[(W + 1.2) / Math.SQRT2, 3.2, (D + 1.2) / Math.SQRT2]} castShadow>
        <meshStandardMaterial color={roofCol} roughness={0.85} />
      </mesh>
      {[-8, 8].map((x) => (
        <mesh key={`d${x}`} position={[x, H + 1.2, D / 2 - 0.4]} castShadow>
          <boxGeometry args={[2.4, 1.2, 1.4]} />
          <meshStandardMaterial color="#5e7a6a" roughness={0.8} />
        </mesh>
      ))}
      {[-6, 6].map((x) => (
        <mesh key={`ch${x}`} position={[x, H + 3.3, -1]} castShadow>
          <boxGeometry args={[0.8, 2.2, 0.8]} />
          <BrickMaterial w={0.8} h={2.2} tint={brick} />
        </mesh>
      ))}
      {/* 中央の時計塔：れんがの角柱、上の段に開口、とがった屋根と小さな塔屋、先の飾り */}
      <group position={[0, H, D / 2 - 1.2]}>
        <mesh position={[0, 4.2, 0]} castShadow>
          <boxGeometry args={[3.6, 8.4, 3.6]} />
          <BrickMaterial w={3.6} h={8.4} tint={brick} />
        </mesh>
        {[2.6, 5.4, 8.4].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[3.85, 0.28, 3.85]} />
            <meshStandardMaterial color={stone} roughness={0.9} />
          </mesh>
        ))}
        {/* 上の段の前と横のアーチの開口（暗い） */}
        {[0, Math.PI / 2, -Math.PI / 2].map((r) => (
          <group key={r} rotation={[0, r, 0]}>
            <mesh position={[0, 6.8, 1.82]}>
              <planeGeometry args={[1.2, 1.8]} />
              <meshStandardMaterial color="#1a1716" roughness={0.9} />
            </mesh>
            <mesh position={[0, 7.7, 1.82]}>
              <circleGeometry args={[0.6, 16, 0, Math.PI]} />
              <meshStandardMaterial color="#1a1716" roughness={0.9} />
            </mesh>
            {/* 時計の文字盤（数字・針は描かない） */}
            <mesh position={[0, 4.0, 1.82]}>
              <circleGeometry args={[0.75, 28]} />
              <meshStandardMaterial color="#ece6d6" roughness={0.8} />
            </mesh>
          </group>
        ))}
        {/* 屋根：とがった4面の屋根、その上の小さな塔屋と先の飾り */}
        <mesh position={[0, 10.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[2.9, 3.2, 4]} />
          <meshStandardMaterial color={roofCol} roughness={0.85} />
        </mesh>
        <mesh position={[0, 11.9, 0]} castShadow>
          <boxGeometry args={[1.0, 1.0, 1.0]} />
          <meshStandardMaterial color="#5e7a6a" roughness={0.8} />
        </mesh>
        <mesh position={[0, 12.8, 0]} rotation={[0, Math.PI / 4, 0]}>
          <coneGeometry args={[0.75, 1.0, 4]} />
          <meshStandardMaterial color={roofCol} roughness={0.85} />
        </mesh>
        <mesh position={[0, 13.6, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.8, 6]} />
          <meshStandardMaterial color="#3a3a3a" roughness={0.5} metalness={0.5} />
        </mesh>
      </group>
      {/* 前庭の広葉樹と、両脇の針葉樹 */}
      <Tree x={-7.5} z={17} s={1.0} seed={21} color="#4f7a34" />
      <Tree x={8.5} z={16} s={1.05} seed={22} color="#4a7430" />
      <Tree x={3.4} z={21} s={0.8} seed={23} color="#557d38" />
      {[-15, 15].map((x) => (
        <group key={x} position={[x, 0, 14]}>
          <mesh position={[0, 1.2, 0]}>
            <cylinderGeometry args={[0.25, 0.35, 2.4, 8]} />
            <meshStandardMaterial color="#3e2f22" roughness={1} />
          </mesh>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, 3.6 + i * 2.6, 0]} castShadow>
              <coneGeometry args={[3.0 - i * 0.8, 4.0, 10]} />
              <meshStandardMaterial color="#2c4a2e" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      {/* 植え込み */}
      {[-9, -4.5, 4.5, 9].map((x) => (
        <mesh key={`h${x}`} position={[x, 0.5, D / 2 + 2.5]} scale={[1, 0.55, 0.5]} castShadow>
          <sphereGeometry args={[1.6, 14, 10]} />
          <meshStandardMaterial color="#3f6a2c" roughness={1} />
        </mesh>
      ))}
    </Stage>
  );
};

/* ---------- 病院の治療室（1974年。2026-11-30 ユーザー指示：命を取りとめた所は、図書館より病院の治療室で） ----------
 * 夜の集中治療室。ベッドに横たわる女性は全身の人形に四角い薄い布団をかける（顔のないシルエット）。けが・血は見せない。点滴の台、心電図のモニター（線は太く、動かさない）、
 * 仕切りのカーテン、低い明かり。a 部屋の入口から引き、b モニターと点滴の台に寄る */
/** 病院のベッドの人物の置き場所（ベッドの中の座標）。足もとの原点の高さと前後 */
const PATIENT_Y = 0.79;
const PATIENT_FOOT_Z = 0.86;
const MATTRESS_TOP = 0.63;

/** 仰向けの人物にかける布団（2026-11-30）。四角い薄い布1枚を、体の形に沿ってふくらませ、両わきと足もとはベッドの端から垂らす。
 *  ふくらみは人物の体の前面（体の軸に沿った高さの表）に少しの余裕を足したもの。体の幅の外はなめらかにマットレスの上へ下りる。
 *  上の端（胸の上、z -0.5）の12cmは白いシーツの折り返しの色 */
const HospitalBlanket: React.FC = () => {
  const geo = useMemo(() => {
    const Z0 = -0.5, Z1 = 1.0, HANG = 0.22, HALF = 0.5, SIDE = 0.2, LOW = 0.42;
    // 体の軸に沿った高さ（足もとからの距離 ly → 体の前面が背中の基準からどれだけ上か。m）
    const front: [number, number][] = [[-0.22, 0.02], [-0.1, 0.17], [-0.02, 0.26], [0.12, 0.26], [0.22, 0.1], [0.45, 0.075], [0.6, 0.085], [0.9, 0.11], [1.1, 0.115], [1.2, 0.14], [1.3, 0.165], [1.45, 0.14]];
    const lerpTab = (tab: [number, number][], x: number) => {
      if (x <= tab[0][0]) return tab[0][1];
      for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) { const [a, va] = tab[i - 1], [b, vb] = tab[i]; return va + ((vb - va) * (x - a)) / (b - a); }
      return tab[tab.length - 1][1];
    };
    const ss = (e0: number, e1: number, x: number) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
    // 体の幅（中心から片側）：脚 0.2、手の先（足もとから 0.7m）から上は腕と手まで入れて 0.29。
    // 幅を短い区間で変えると、わきの斜面にくぼみができて黒いしみのような陰になったので、長い区間でゆっくり広げる
    const halfW = (ly: number) => 0.2 + 0.09 * ss(0.05, 0.7, ly);
    const top = (z: number) => {
      // 前後に少しならして、段がつかないように
      let v = 0;
      for (let k = -2; k <= 2; k++) v += lerpTab(front, PATIENT_FOOT_Z - (z + k * 0.04)) * [1, 2, 3, 2, 1][k + 2];
      return PATIENT_Y + v / 9 + 0.035;
    };
    const surf = (x: number, z: number) => {
      const ly = PATIENT_FOOT_Z - z;
      const w = halfW(ly);
      const prof = 1 - ss(w, w + 0.22, Math.abs(x));
      return MATTRESS_TOP + 0.015 + (top(z) - MATTRESS_TOP - 0.015) * prof;
    };
    const NU = 60, NV = 90;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const white = new THREE.Color("#f4f3ee"), blue = new THREE.Color("#c6d2da");
    const U0 = -(HALF + SIDE), U1 = HALF + SIDE, V1 = Z1 + HANG;
    for (let j = 0; j <= NV; j++) {
      const v = Z0 + ((V1 - Z0) * j) / NV;
      for (let i = 0; i <= NU; i++) {
        const u = U0 + ((U1 - U0) * i) / NU;
        const x = Math.max(-HALF, Math.min(HALF, u));
        const z = Math.min(Z1, v);
        let y = surf(x, z);
        // 両わき：ベッドの端から下へ垂らす
        const over = Math.abs(u) - HALF;
        let px = x, pz = z;
        if (over > 0) { px = Math.sign(u) * (HALF + 0.015 + over * 0.08); y = y - (over / SIDE) * (y - LOW); }
        // 足もと：ベッドの端から下へ
        if (v > Z1) { pz = Z1 + 0.015 + (v - Z1) * 0.08; y = y - ((v - Z1) / HANG) * (y - LOW); }
        pos.push(px, y, pz);
        const c = v < Z0 + 0.12 ? white : blue;
        col.push(c.r, c.g, c.b);
      }
    }
    for (let j = 0; j < NV; j++)
      for (let i = 0; i < NU; i++) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    // 面積のない三角形の頂点は法線が 0 になり、シェーダーで NaN になって画面全体が黒くなる（ブルームで広がる）。上向きで埋める
    const n = g.getAttribute("normal") as THREE.BufferAttribute;
    for (let k = 0; k < n.count; k++) if (Math.hypot(n.getX(k), n.getY(k), n.getZ(k)) < 1e-6) n.setXYZ(k, 0, 1, 0);
    return g;
  }, []);
  return (
    // 影は受けるだけ（自分の影を受けると、細かい縞（シャドウアクネ）が出た）
    <mesh geometry={geo}>
      <meshStandardMaterial vertexColors roughness={0.95} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const InsertHospital004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.15, 1.85, -0.2], target: [-0.35, 0.8, -0.85], fov: 50 }, { pos: [1.1, 1.82, -0.3], target: [-0.35, 0.8, -0.85], fov: 49 }],
    b: [{ pos: [0.2, 1.25, 0.9], target: [-1.15, 1.2, -0.95], fov: 38 }, { pos: [0.1, 1.24, 0.75], target: [-1.15, 1.2, -0.95], fov: 37 }],
    x: [{ pos: [1.45, 1.55, 0.75], target: [-0.35, 0.78, -0.75], fov: 46 }, { pos: [1.45, 1.55, 0.75], target: [-0.35, 0.78, -0.75], fov: 46 }], // 確認用：a の角度で布団なし
  };
  const [from, to] = cams[variant] ?? cams.a;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // 心電図の点がゆっくり進む（線そのものは動かさない。速く動く細い線はチラつく）
  const blip = ((frame / fps) * 0.12) % 0.36;
  const wave: [number, number][] = [[-0.18, 0], [-0.08, 0], [-0.05, 0.03], [-0.03, -0.05], [-0.01, 0.07], [0.01, -0.02], [0.03, 0], [0.18, 0]];
  return (
    <Stage fog={0.004} exposure={1.1} bloom={0.08} bg="#101414" hemi={["#b8cad0", "#2a2c2a", 1.0]} grade="saturate(0.85)">
      <Camera from={from} to={to} />
      {/* 床・壁・天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#8a8e88" roughness={0.6} />
      </mesh>
      {[
        { p: [0, 1.4, -2.2], r: 0 },
        { p: [-2.2, 1.4, 0], r: Math.PI / 2 },
        { p: [2.6, 1.4, 0], r: -Math.PI / 2 },
      ].map((w, i) => (
        <mesh key={i} position={w.p as [number, number, number]} rotation={[0, w.r, 0]} receiveShadow>
          <planeGeometry args={[6, 2.8]} />
          <meshStandardMaterial color="#c4d0c8" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshStandardMaterial color="#d6dad4" roughness={1} />
      </mesh>
      {/* 枕もとの低い明かり */}
      <mesh position={[-0.3, 2.0, -2.18]}>
        <boxGeometry args={[0.9, 0.12, 0.06]} />
        <meshStandardMaterial color="#eee" emissive="#fff4dc" emissiveIntensity={0.6} />
      </mesh>
      {/* 光はベッドの頭の上から（低いと、肩の影が布団に四角いしみのように落ちた） */}
      <pointLight position={[-0.3, 2.45, -1.45]} intensity={9} distance={5} decay={2} color="#fff0d8" castShadow />
      {/* ベッド：金属の枠、白いシーツのマットレス、枕、仰向けの人物と布団 */}
      <group position={[-0.3, 0, -0.5]}>
        <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.16, 2.0]} />
          <meshStandardMaterial color="#f0efe8" roughness={0.9} />
        </mesh>
        {[[-0.48, -0.95], [0.48, -0.95], [-0.48, 0.95], [0.48, 0.95]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.24, z]}>
            <cylinderGeometry args={[0.025, 0.025, 0.48, 10]} />
            <meshStandardMaterial color="#a8acb0" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
        {/* 頭側と足側の金属の柵（太い棒だけ。布団の垂れと重ならないように、ベッドの端より少し外） */}
        {[-1.03, 1.05].map((z) => (
          <mesh key={z} position={[0, 0.82, z]}>
            <boxGeometry args={[1.0, 0.06, 0.04]} />
            <meshStandardMaterial color="#a8acb0" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
        <mesh position={[0, 0.665, -0.8]} castShadow>
          <boxGeometry args={[0.6, 0.1, 0.32]} />
          <meshStandardMaterial color="#fbfaf6" roughness={0.95} />
        </mesh>
        {/* 横たわる女性（全身の人形。2026-11-30 ユーザー指示：頭と毛布だけだとおかしい。全身の人形に、四角い薄い布団をかける）。
            寝る動きがないので、まっすぐ立った A_TPose を後ろへ90度倒して仰向けにし、腕は体の横へ下ろす（fixed。arm_pose.mjs で求めた値。前腕を90度ひねって手のひらを体に向ける。そのままだと手のひらが上を向き、指が布団から突き出た）。
            Idle_Loop は脚を前後に開いているので、倒すと片脚がマットレスに沈んだ。足もとを原点にし、頭は枕の上（-z の側）。
            背中（前後 -0.15m）がマットレスの上面（0.63m）に、後頭部が枕（上面 0.715m）に乗る高さ（0.79m）に置く */}
        <Figure
          clip="A_TPose"
          freeze={0}
          position={[0, PATIENT_Y, PATIENT_FOOT_Z]}
          rotationY={0}
          tilt={[-Math.PI / 2, 0]}
          glasses={false}
          build={PATIENT_74}
          fixed={{ "DEF-upper_armL": [1.681, 0.691, -3.078], "DEF-forearmL": [0.267, 1.57, -0.018], "DEF-upper_armR": [1.398, -1.386, 2.804], "DEF-forearmR": [0.172, -1.57, 0.208] }}
        />
        {variant !== "x" && <HospitalBlanket />}
      </group>
      {/* 点滴の台と袋、細い管は太めに */}
      <group position={[-1.15, 0, -0.6]}>
        <mesh position={[0, 0.9, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.8, 8]} />
          <meshStandardMaterial color="#b0b4b8" roughness={0.3} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.03, 16]} />
          <meshStandardMaterial color="#8a8e92" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0.06, 1.62, 0]} scale={[1, 1.4, 0.45]}>
          <sphereGeometry args={[0.07, 16, 12]} />
          <meshStandardMaterial color="#e6eef0" roughness={0.2} transparent opacity={0.75} />
        </mesh>
      </group>
      {/* 心電図のモニター（壁の台の上）。線は太く、点だけがゆっくり進む */}
      <group position={[-1.2, 1.25, -1.2]} rotation={[0, 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.34, 0.32]} />
          <meshStandardMaterial color="#4c4e4a" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.02, 0.161]}>
          <planeGeometry args={[0.34, 0.22]} />
          <meshStandardMaterial color="#051008" emissive="#0a2a14" emissiveIntensity={0.8} />
        </mesh>
        {wave.slice(0, -1).map(([x0, y0], i) => {
          const [x1, y1] = wave[i + 1];
          const len = Math.hypot(x1 - x0, y1 - y0);
          return (
            <mesh key={i} position={[(x0 + x1) / 2, 0.02 + (y0 + y1) / 2, 0.163]} rotation={[0, 0, Math.atan2(y1 - y0, x1 - x0)]}>
              <planeGeometry args={[len + 0.006, 0.008]} />
              <meshStandardMaterial color="#000" emissive="#6cff9a" emissiveIntensity={0.9} />
            </mesh>
          );
        })}
        <mesh position={[-0.18 + blip, 0.02, 0.164]}>
          <circleGeometry args={[0.009, 12]} />
          <meshStandardMaterial color="#000" emissive="#b8ffd0" emissiveIntensity={1.0} />
        </mesh>
        <pointLight position={[0, 0, 0.3]} intensity={0.6} distance={1.5} color="#6cff9a" />
      </group>
      {/* 仕切りのカーテン（大きなひだを3つ。細かいひだは作らない） */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[1.6, 1.3, -1.6 + i * 0.45]} rotation={[0, Math.PI / 2 + (i % 2 ? 0.25 : -0.25), 0]}>
          <planeGeometry args={[0.5, 2.2]} />
          <meshStandardMaterial color="#a9c2c0" roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </Stage>
  );
};

/* ---------- 刑務所の面会室（1980〜1989年。2026-11-30 ユーザー指摘：事務所の絵では何か分からない） ----------
 * コンクリートブロックの薄緑の壁、灰色の金属の机と椅子、天井の蛍光灯、机の上のカセットテープの録音機と法律用箋。
 * a 本人と捜査官が机をはさむ（引き）、b 録音機に寄る（人物なし）、c 捜査官の肩越しに話す本人、d 1980年ごろ、録音機に向かって話す本人を横から、
 * e 本人と精神科医（女性）が向き合う。顔のないシルエット。記章・番号・文字は付けない。窓の格子は太く3本だけ（チラつき対策） */

/** 座る人物の置き場所：椅子の座面の中心（seat）から、向いている方へ 0.33m ずらす（座る動きは腰が原点より後ろに来る。F-080） */
const seatFigure = (seat: [number, number], rotY: number): [number, number, number] => [seat[0] + 0.33 * Math.sin(rotY), -0.03, seat[1] + 0.33 * Math.cos(rotY)];

const MetalChair: React.FC<{ x: number; z: number; rotY: number }> = ({ x, z, rotY }) => (
  <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.44, 0]} castShadow>
      <boxGeometry args={[0.46, 0.05, 0.44]} />
      <meshStandardMaterial color="#5c6064" roughness={0.5} metalness={0.3} />
    </mesh>
    <mesh position={[0, 0.78, -0.21]} castShadow>
      <boxGeometry args={[0.44, 0.36, 0.04]} />
      <meshStandardMaterial color="#5c6064" roughness={0.5} metalness={0.3} />
    </mesh>
    {[[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]].map(([dx, dz], i) => (
      <mesh key={i} position={[dx, 0.21, dz]}>
        <boxGeometry args={[0.035, 0.42, 0.035]} />
        <meshStandardMaterial color="#3e4246" roughness={0.5} metalness={0.4} />
      </mesh>
    ))}
  </group>
);

const TapeRecorder: React.FC<{ position: [number, number, number]; rotY?: number }> = ({ position, rotY = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spin = (frame / fps) * 2.2; // 録音中のリールがゆっくり回る
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.04, 0]} castShadow>
        <boxGeometry args={[0.32, 0.08, 0.2]} />
        <meshStandardMaterial color="#2a2b2e" roughness={0.45} />
      </mesh>
      {/* カセットの窓と、2つのリール（太い十字の羽根で回っているのが分かるように） */}
      <mesh position={[0, 0.081, -0.01]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.2, 0.09]} />
        <meshStandardMaterial color="#5a5450" roughness={0.6} />
      </mesh>
      {[-0.05, 0.05].map((dx) => (
        <group key={dx} position={[dx, 0.083, -0.01]} rotation={[0, spin, 0]}>
          <mesh>
            <cylinderGeometry args={[0.026, 0.026, 0.004, 20]} />
            <meshStandardMaterial color="#e8e2d6" roughness={0.6} />
          </mesh>
          {[0, Math.PI / 2].map((r) => (
            <mesh key={r} position={[0, 0.003, 0]} rotation={[0, r, 0]}>
              <boxGeometry args={[0.04, 0.003, 0.008]} />
              <meshStandardMaterial color="#2a2624" roughness={0.6} />
            </mesh>
          ))}
        </group>
      ))}
      {/* 押しボタン（手前に4つ） */}
      {[-0.09, -0.03, 0.03, 0.09].map((dx) => (
        <mesh key={dx} position={[dx, 0.085, 0.075]}>
          <boxGeometry args={[0.045, 0.012, 0.03]} />
          <meshStandardMaterial color="#9a9690" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

export const InsertInterview004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [2.5, 1.75, 2.1], target: [0, 0.95, -0.2], fov: 44 }, { pos: [2.35, 1.73, 1.9], target: [0, 0.95, -0.2], fov: 43 }],
    b: [{ pos: [0.62, 1.12, 0.5], target: [0.22, 0.8, 0.05], fov: 34 }, { pos: [0.56, 1.08, 0.44], target: [0.22, 0.8, 0.05], fov: 33 }],
    // c・d は本人の手がカメラに近く、話す手振りが明滅と判定された（9〜10コマ）。少し引き、手振りを遅くする
    c: [{ pos: [0.6, 1.45, 2.2], target: [-0.05, 1.05, -0.9], fov: 38 }, { pos: [0.56, 1.44, 2.08], target: [-0.05, 1.05, -0.9], fov: 37 }],
    d: [{ pos: [2.9, 1.3, -0.85], target: [0, 1.0, -0.6], fov: 36 }, { pos: [2.78, 1.29, -0.8], target: [0, 1.0, -0.6], fov: 35 }],
    e: [{ pos: [-2.4, 1.6, -1.9], target: [0, 0.95, 0.3], fov: 44 }, { pos: [-2.25, 1.58, -1.75], target: [0, 0.95, 0.3], fov: 43 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const other = variant === "a" || variant === "c" ? INVESTIGATOR_89 : variant === "e" ? PSYCHIATRIST_87 : null;
  const people = variant !== "b";
  return (
    <Stage fog={0.004} exposure={1.05} bloom={0.06} bg="#1a1c1a" hemi={["#e4ece4", "#3a3c36", 1.35]} grade="saturate(0.8) contrast(1.04)">
      <Camera from={from} to={to} />
      {/* 床・壁（コンクリートブロックの薄緑）・天井 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial color="#56585a" roughness={0.85} />
      </mesh>
      {[
        { p: [0, 1.4, -2.5], r: 0 },
        { p: [0, 1.4, 2.5], r: Math.PI },
        { p: [-2.5, 1.4, 0], r: Math.PI / 2 },
        { p: [2.5, 1.4, 0], r: -Math.PI / 2 },
      ].map((w, i) => (
        <mesh key={i} position={w.p as [number, number, number]} rotation={[0, w.r, 0]} receiveShadow>
          <planeGeometry args={[5, 2.8]} />
          <meshStandardMaterial color="#8c9886" roughness={0.95} />
        </mesh>
      ))}
      {/* ブロックの横の目地（太く、少ない本数） */}
      {[0.6, 1.2, 1.8, 2.4].map((y) => (
        <mesh key={y} position={[0, y, -2.49]}>
          <planeGeometry args={[5, 0.025]} />
          <meshStandardMaterial color="#7a8576" roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial color="#c8ccc4" roughness={1} />
      </mesh>
      {/* 天井の蛍光灯 */}
      <mesh position={[0, 2.77, 0]}>
        <boxGeometry args={[0.4, 0.05, 1.3]} />
        <meshStandardMaterial color="#eee" emissive="#f4f8f0" emissiveIntensity={0.8} />
      </mesh>
      <pointLight position={[0, 2.5, 0]} intensity={14} distance={7} decay={2} color="#f0f6ec" castShadow />
      {/* 扉（小さな窓つき）と、高い所の小さな窓（太い格子3本） */}
      <mesh position={[1.4, 1.05, 2.48]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.95, 2.1]} />
        <meshStandardMaterial color="#4a5a5e" roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[1.4, 1.55, 2.47]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.3, 0.3]} />
        <meshStandardMaterial color="#111" roughness={0.3} />
      </mesh>
      <mesh position={[-1.0, 2.2, -2.48]}>
        <planeGeometry args={[0.9, 0.4]} />
        <meshStandardMaterial color="#000" emissive="#c8d4dc" emissiveIntensity={0.55} />
      </mesh>
      {[-1.25, -1.0, -0.75].map((x) => (
        <mesh key={x} position={[x, 2.2, -2.46]}>
          <boxGeometry args={[0.05, 0.42, 0.03]} />
          <meshStandardMaterial color="#3a3c3e" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      {/* 金属の机 */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.04, 0.85]} />
        <meshStandardMaterial color="#6e7275" roughness={0.45} metalness={0.3} />
      </mesh>
      {[[-0.7, -0.38], [0.7, -0.38], [-0.7, 0.38], [0.7, 0.38]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.36, z]}>
          <boxGeometry args={[0.05, 0.72, 0.05]} />
          <meshStandardMaterial color="#4a4e52" roughness={0.5} metalness={0.4} />
        </mesh>
      ))}
      <TapeRecorder position={[0.22, 0.76, 0.05]} rotY={-0.25} />
      <Paper position={[-0.3, 0.765, 0.2]} rotY={0.15} w={0.22} d={0.3} color="#e6dca8" />
      <Paper position={[-0.28, 0.768, 0.22]} rotY={0.12} w={0.21} d={0.29} color="#efe6b6" />
      {/* 本人の椅子（奥、z -0.85）と、向かいの椅子（手前、z 0.85） */}
      <MetalChair x={0} z={-0.85} rotY={0} />
      <MetalChair x={0} z={0.85} rotY={Math.PI} />
      {people ? (
        <Figure clip="Sitting_Talking_Loop" position={seatFigure([0, -0.85], 0)} rotationY={0} glasses={false} build={BUNDY_PRISON89} rate={variant === "c" || variant === "d" ? 0.55 : 1} />
      ) : null}
      {people && other ? (
        <Figure clip="Sitting_Idle_Loop" position={seatFigure([0, 0.85], Math.PI)} rotationY={Math.PI} glasses={false} build={other} timeOffset={0.9} />
      ) : null}
    </Stage>
  );
};

/* ---------- 確認用：本人の2つの服装（Scene-Check で figures_004 を見る。台本では使わない） ---------- */

export const InsertFigures004: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  // w<角度>：近づき方の場面の人物5人（F-074）。左から 夏の女性、夏の女性（もう1人）、つり布の本人、夜の女性、上着の本人
  if (variant === "p") {
    // p：同じ5人を、それぞれ右を向かせて横顔で並べる（胸とお尻の張り出しを横から確かめる。F-080）
    const cp: CamKey = { pos: [0, 1.2, 6.4], target: [0, 0.95, 0], fov: 34 };
    const side = Math.PI / 2;
    return (
      <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" hemi={["#ffffff", "#444444", 1.6]} grade="none">
        <Camera from={cp} to={cp} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#6e6e6e" roughness={1} />
        </mesh>
        <Figure clip="Idle_Loop" position={[-1.6, 0, 0]} rotationY={side} glasses={false} build={WOMAN_74_SUMMER} />
        <Figure clip="Idle_Loop" position={[-0.8, 0, 0]} rotationY={side} glasses={false} build={WOMAN_74_SUMMER_B} timeOffset={0.6} />
        <Figure clip="Idle_Loop" position={[0, 0, 0]} rotationY={side} glasses={false} build={BUNDY_SUMMER} fixed={SLING_ARM} />
        <Figure clip="Idle_Loop" position={[0.8, 0, 0]} rotationY={side} glasses={false} build={WOMAN_74_NIGHT} timeOffset={1.1} />
        <Figure clip="Idle_Loop" position={[1.6, 0, 0]} rotationY={side} glasses={false} build={BUNDY_PLAIN} timeOffset={0.3} />
      </Stage>
    );
  }
  if (variant.startsWith("w")) {
    const deg = Number(variant.slice(1).replace("s", "")) || 0;
    const solo = variant.endsWith("s");
    const r = (deg * Math.PI) / 180;
    const cw: CamKey = { pos: [Math.sin(r) * 6.4, 1.2, Math.cos(r) * 6.4], target: [0, 0.95, 0], fov: 34 };
    return (
      <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" hemi={["#ffffff", "#444444", 1.6]} grade="none">
        <Camera from={cw} to={cw} />
        <directionalLight position={[3, 5, 4]} intensity={2.2} />
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#6e6e6e" roughness={1} />
        </mesh>
        {solo ? (
          <>
            <Figure clip="Idle_Loop" position={[-0.45, 0, 0]} glasses={false} build={WOMAN_74_SUMMER} />
            <Figure clip="Idle_Loop" position={[0.45, 0, 0]} glasses={false} build={BUNDY_SUMMER} fixed={SLING_ARM} />
          </>
        ) : null}
        {solo ? null : <Figure clip="Idle_Loop" position={[-1.6, 0, 0]} glasses={false} build={WOMAN_74_SUMMER} />}
        {solo ? null : <Figure clip="Idle_Loop" position={[-0.8, 0, 0]} glasses={false} build={WOMAN_74_SUMMER_B} timeOffset={0.6} />}
        {solo ? null : <Figure clip="Idle_Loop" position={[0, 0, 0]} glasses={false} build={BUNDY_SUMMER} fixed={SLING_ARM} />}
        {solo ? null : <Figure clip="Idle_Loop" position={[0.8, 0, 0]} glasses={false} build={WOMAN_74_NIGHT} timeOffset={1.1} />}
        {solo ? null : <Figure clip="Idle_Loop" position={[1.6, 0, 0]} glasses={false} build={BUNDY_PLAIN} timeOffset={0.3} />}
      </Stage>
    );
  }
  const a = (frame / Math.max(1, durationInFrames)) * Math.PI * 2;
  const cam: CamKey = { pos: [Math.sin(a) * 4.2, 1.25, Math.cos(a) * 4.2], target: [0, 1.0, 0], fov: 34 };
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" hemi={["#ffffff", "#444444", 1.6]} grade="none">
      <Camera from={cam} to={cam} />
      <directionalLight position={[3, 5, 4]} intensity={2.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#6e6e6e" roughness={1} />
      </mesh>
      <Figure clip="Idle_Loop" position={[-0.6, 0, 0]} glasses={false} build={BUNDY_STUDENT} />
      <Figure clip="Idle_Loop" position={[0.6, 0, 0]} glasses={false} build={BUNDY_SUIT} />
    </Stage>
  );
};
