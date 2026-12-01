/**
 * 009 ガードナー美術館の盗難（1990年）のイメージ映像：館の中と、2010年代の事務所。一覧は episodes/009-gardner/plan.md の「新しく作るイメージ映像」。
 *   guard_desk：a 守衛室の机に座り、モニターを見る警備員の後ろ姿（モニターは灰色の光だけ。中身は描かない）
 *               b 机のインターホンとモニターに寄る（人物なし）
 *               c 録画機の棚。テープの抜けた差し込み口と、残ったテープの背（人物なし。ラベルの文字なし）
 *               d 警備の責任者の部屋の椅子に置かれた、小さな空の金の額（人物なし。2026-12-01）
 *               e だれも座っていない机と、机から数歩離れて立つ警備員の後ろ姿（2026-12-01。警官の服装の2人・武器は描かない）
 *               f 机の端の、警察を呼ぶためのボタンに寄る（灰色の箱と丸いボタン。赤くしない。人物なし。2026-12-01）
 *   basement_hall：a 地下の廊下。天井の配管と裸電球、閉じた扉（人物なし）
 *                  b 地下の別々の所で、両手を後ろに回されて床に横たわる警備員2人（2026-11-30 ユーザーが場面を指定：F-098。
 *                    2015年の発表文「当番の警備の者を地下の別々の所に手錠でつないだ」に合わせ、2人をレンガの柱で分けた別の場所に置く。
 *                    離れたところから静かに見せるだけ。縛る動き・テープ・けが・赤い色・襲う人物は描かない。2人とも動かない）
 *   museum_hall：中庭（ガラスの屋根、回廊のアーチ、ヴェネツィア風の窓、植物）。a 夜を1階の回廊から、b 夜を2階から見下ろす
 *                （2026-11-30 ユーザーの指示で、西の回廊を北へゆっくり進む懐中電灯の光を2つ足した。人物は描かない：F-098）、
 *                c 昼のガラスの屋根の光、d 昼の2階の窓から中庭の緑（2026年）、e 夕方の光が落ちる（どれも人物なし）
 *   dutch_room：オランダの間（緑の壁布、金の額、石の暖炉、木の梁の天井）。a 夜、額が並ぶ（盗難の前）、b 昼、空の額を正面から（2026年）、
 *               c 夜、空の額を斜めから、d 昼、窓の光と暖炉と空の額（どれも人物なし。刃物・切り口は描かない）
 *               e 夜、彫りのある戸棚に立てかけて残された額入りの絵と、床の懐中電灯の光の輪（人物なし）、g 同じ額に低く寄る（2026-12-01）
 *               f 夜の3階の展示室。暗い緑の壁に大きな額の絵がそのまま掛かる（手つかずのティツィアーノの絵の代わり。実在の絵に似せない。2026-12-01）
 *               h 昼、空の額を左下から見上げる（2026-12-01）
 *   letter_desk：1994年の事務所の机（2026-12-01）。a 夜、電気スタンドの下の封筒とタイプの手紙、b 広げた新聞の数字の欄に寄る、
 *                c 夜、封筒が2つ（光が弱い）、d 朝、たたんだ新聞とコーヒーカップ、e タイプの手紙に寄る。文字・数字・題字は読めない灰色の線だけ
 *   case_room：2010年代の事務所（昼の灰色）。a 資料の箱の棚、b ビデオデッキと小さなモニター、c 発表の演台とマイク（しるし・文字なし）、
 *              d 壁の地図の前の捜査官の後ろ姿（地図に地名・線・印は描かない）
 * 手本は議会図書館の記録写真（HABS、2008年：中庭、オランダの間の暖炉）。額の中の絵は、実在の絵に似せない暗い色の面だけにする。
 * チラつき対策（CLAUDE.md）：細い縦の並び（回廊の柱、ガラスの屋根の桟）の前でカメラを横へ動かさない（前後にゆっくり寄るだけ）、
 * 壁布の模様は大きく・薄く（細かい模様は画素と干渉する）、金の額のつやを抑える、細い棒（マイクの柄）は太めに。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { BrickMaterial, CamKey, SceneProps, Stage } from "./Inserts";
import { CeilingLights, Desk, DeskPhone, FileBox, PaperStack } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex, GUARD_90 } from "./Scenes009";

type V3 = [number, number, number];

/** 2010年代の捜査官（濃い色のスーツ、白いシャツ、ネクタイ） */
const AGENT_2013: Build = { shoulder: 0.9, width: 1.02, jacket: "#25282e", trousers: "#23262b", shoes: "#121212", skin: "#16110e", hair: "#3a2e26", suit: { shirt: "#dcdad4", tie: "#2a3344" } };

/** 繰り返す模様の材質（壁の大きさに合わせて目の大きさをそろえる） */
const useTiled = (tex: THREE.Texture, w: number, h: number, tile: number, opts: { roughness?: number; color?: string } = {}) =>
  useMemo(() => {
    const t = tex.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(w / tile, h / tile);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: opts.roughness ?? 0.9, color: opts.color ?? "#ffffff" });
  }, [tex, w, h, tile, opts.roughness, opts.color]);

/* ---------- 模様（文字は描かない） ---------- */

/** 緑の壁布（ダマスク）：大きく薄い模様。細かい模様はカメラが動くと画素と干渉してチラつく */
const damaskTex = () =>
  canvasTex("damask009", 512, 512, (c) => {
    c.fillStyle = "#4f6047"; c.fillRect(0, 0, 512, 512);
    c.filter = "blur(10px)";
    c.fillStyle = "rgba(120,140,100,0.2)";
    for (const [x, y] of [[128, 128], [384, 384], [384, -128], [-128, 384], [384, 128 + 512], [128 + 512, 128]]) {
      c.beginPath(); c.ellipse(x, y, 70, 105, 0, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = "rgba(40,52,36,0.2)";
    for (const [x, y] of [[384, 128], [128, 384]]) {
      c.beginPath(); c.ellipse(x, y, 50, 80, 0, 0, Math.PI * 2); c.fill();
    }
    c.filter = "none";
  });

/** 額の中の暗い絵（実在の絵に似せない、茶と緑の暗いにじみだけ） */
const paintingTex = (seed: number) =>
  canvasTex(`painting009_${seed}`, 256, 256, (c) => {
    const g = c.createRadialGradient(128, 110, 10, 128, 128, 180);
    g.addColorStop(0, ["#6a5a40", "#5a5a48", "#6c5638"][seed % 3]);
    g.addColorStop(1, "#1a1610");
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    c.filter = "blur(14px)";
    for (let i = 0; i < 6; i++) {
      c.fillStyle = `rgba(${40 + random(`pr${seed}${i}`) * 60},${35 + random(`pg${seed}${i}`) * 40},${20 + random(`pb${seed}${i}`) * 25},0.5)`;
      c.beginPath(); c.ellipse(30 + random(`px${seed}${i}`) * 200, 40 + random(`py${seed}${i}`) * 180, 30 + random(`ps${seed}${i}`) * 50, 20 + random(`pt${seed}${i}`) * 40, 0, 0, Math.PI * 2); c.fill();
    }
    c.filter = "none";
  });

/** 中庭の壁（ヴェネツィア風）：薄い桃色のしっくい、2〜4階のアーチの窓の列、細い石の帯。1階の回廊のアーチは暗く描く */
const facadeTex = (cols: number) =>
  canvasTex(`facade009_${cols}`, 1024, 1024, (c) => {
    c.fillStyle = "#c9a898"; c.fillRect(0, 0, 1024, 1024);
    // しっくいのむら
    c.filter = "blur(18px)";
    for (let i = 0; i < 40; i++) {
      c.fillStyle = `rgba(${150 + random(`fm${i}`) * 60},${120 + random(`fn${i}`) * 40},${110 + random(`fo${i}`) * 30},0.25)`;
      c.beginPath(); c.arc(random(`fx${i}`) * 1024, random(`fy${i}`) * 1024, 40 + random(`fr${i}`) * 80, 0, Math.PI * 2); c.fill();
    }
    c.filter = "none";
    const cw = 1024 / cols;
    // 階の帯（高さ16m を 1024 に。1階 0〜4.5m、上の階は約3.8m ごと）
    const yOf = (m: number) => 1024 - (m / 16) * 1024;
    c.fillStyle = "#b8a898";
    for (const m of [4.5, 8.3, 12.1]) c.fillRect(0, yOf(m) - 5, 1024, 10);
    // 1階の回廊のアーチ（暗い）
    c.fillStyle = "#1d1814";
    for (let k = 0; k < cols; k++) {
      const x = k * cw + cw * 0.15, w = cw * 0.7, top = yOf(3.6), bot = yOf(0);
      c.fillRect(x, top, w, bot - top);
      c.beginPath(); c.arc(x + w / 2, top, w / 2, Math.PI, 0); c.fill();
    }
    // 2〜4階の窓（アーチ、暗いガラス）と小さなバルコニー
    for (const [m, hgt] of [[5.2, 2.2], [9.0, 2.2], [12.8, 1.9]] as const) {
      for (let k = 0; k < cols; k++) {
        const w = cw * 0.32, x = k * cw + (cw - w) / 2, top = yOf(m + hgt), bot = yOf(m);
        c.fillStyle = "#e6dccf";
        c.fillRect(x - 6, top - 6, w + 12, bot - top + 12);
        c.beginPath(); c.arc(x + w / 2, top, w / 2 + 6, Math.PI, 0); c.fill();
        c.fillStyle = "#2a2622";
        c.fillRect(x, top, w, bot - top);
        c.beginPath(); c.arc(x + w / 2, top, w / 2, Math.PI, 0); c.fill();
        if (m < 12) {
          c.fillStyle = "#d8cfc2";
          c.fillRect(x - 14, bot - 4, w + 28, 12);
        }
      }
    }
  });

/** 回廊のアーチの壁（穴の開いた板）。白い所が壁、黒い所が穴（alphaMap） */
const arcadeAlpha = (n: number) =>
  canvasTex(`arcade009_${n}`, 1024, 256, (c) => {
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, 1024, 256);
    c.fillStyle = "#000000";
    const cw = 1024 / n;
    for (let k = 0; k < n; k++) {
      const w = cw * 0.78, x = k * cw + (cw - w) / 2, top = 256 * (1 - 3.0 / 4.5);
      c.fillRect(x, top, w, 256 - top);
      c.beginPath(); c.arc(x + w / 2, top, w / 2, Math.PI, 0); c.fill();
    }
  });

/** ガラスの屋根：空の色に、太めの桟の格子（細い線は画素と干渉する） */
const roofTex = (night: boolean) =>
  canvasTex(`roof009_${night ? "n" : "d"}`, 512, 512, (c) => {
    c.fillStyle = night ? "#1e2a40" : "#e4ebf0"; c.fillRect(0, 0, 512, 512);
    c.strokeStyle = night ? "#0c0f16" : "#6a6e70"; c.lineWidth = 10;
    for (let x = 0; x <= 512; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 512); c.stroke(); }
    c.lineWidth = 6;
    for (let y = 0; y <= 512; y += 128) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y); c.stroke(); }
  });

/** 青い幕（ひだの濃淡だけ） */
const curtainTex = () =>
  canvasTex("curtain009", 512, 256, (c) => {
    for (let x = 0; x < 512; x++) {
      const v = 0.75 + 0.25 * Math.sin((x / 512) * Math.PI * 18);
      c.fillStyle = `rgb(${Math.round(30 * v)},${Math.round(52 * v)},${Math.round(96 * v)})`;
      c.fillRect(x, 0, 1, 256);
    }
  });

/** 壁の地図（小道具）：北東部の海岸線をぼんやり塗っただけ。地名・線・印は描かない */
const wallMapTex = () =>
  canvasTex("wallmap009", 512, 384, (c) => {
    c.fillStyle = "#e2e0d6"; c.fillRect(0, 0, 512, 384);
    c.filter = "blur(5px)";
    c.fillStyle = "#a9b8bf";
    c.beginPath();
    c.moveTo(512, 0); c.lineTo(420, 0); c.bezierCurveTo(400, 80, 470, 110, 430, 160); c.bezierCurveTo(380, 200, 300, 210, 250, 250);
    c.bezierCurveTo(200, 290, 170, 330, 150, 384); c.lineTo(512, 384); c.closePath(); c.fill();
    c.filter = "none";
    c.strokeStyle = "rgba(60,60,55,0.5)"; c.lineWidth = 3; c.strokeRect(8, 8, 496, 368);
  });

/** テープの背（白いラベルの四角だけ。文字なし） */
const tapeSpineTex = () =>
  canvasTex("tapespine009", 64, 128, (c) => {
    c.fillStyle = "#141414"; c.fillRect(0, 0, 64, 128);
    c.fillStyle = "#d8d4c8"; c.fillRect(10, 20, 44, 70);
  });

/** モニターの灰色の光（走査線をうっすら。映像の中身は描かない） */
const screenTex = () =>
  canvasTex("screen009", 128, 96, (c) => {
    const g = c.createRadialGradient(64, 48, 5, 64, 48, 80);
    g.addColorStop(0, "#c4d0d8"); g.addColorStop(1, "#5a6670");
    c.fillStyle = g; c.fillRect(0, 0, 128, 96);
    c.fillStyle = "rgba(0,0,0,0.08)";
    for (let y = 0; y < 96; y += 3) c.fillRect(0, y, 128, 1);
  });

/* ---------- 部品 ---------- */

/** 金の額。empty なら中は壁が見える（空の額）。つやは抑える（光ると見え隠れしてチラつく） */
const GoldFrame: React.FC<{ position: V3; w: number; h: number; rotY?: number; empty?: boolean; seed?: number; night?: boolean; border?: number }> = ({ position, w, h, rotY = 0, empty = false, seed = 0, night = false, border }) => {
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: night ? "#9a7a40" : "#b39150", roughness: 0.5, metalness: 0.45 }), [night]);
  const b = border ?? 0.13;   // 小さな額は細い縁（太いままだと板に見えた）
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 上下左右の4本（壁から少し出す） */}
      <mesh position={[0, h / 2 - b / 2, 0.05]} material={gold}><boxGeometry args={[w, b, 0.08]} /></mesh>
      <mesh position={[0, -h / 2 + b / 2, 0.05]} material={gold}><boxGeometry args={[w, b, 0.08]} /></mesh>
      <mesh position={[-w / 2 + b / 2, 0, 0.05]} material={gold}><boxGeometry args={[b, h - 2 * b, 0.08]} /></mesh>
      <mesh position={[w / 2 - b / 2, 0, 0.05]} material={gold}><boxGeometry args={[b, h - 2 * b, 0.08]} /></mesh>
      {empty ? null : (
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[w - 2 * b, h - 2 * b]} />
          <meshStandardMaterial map={paintingTex(seed)} roughness={0.6} />
        </mesh>
      )}
    </group>
  );
};

/** 石の暖炉（HABS の写真 12 を手本に：台、暗い火床、上に向かって細くなる石のフード） */
const Fireplace: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  // 昼の窓の光で白く飛んだので、石の色を落とす（2026-11-29 checks）
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a8272", roughness: 0.95 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[-0.8, 0.75, 0.3]} material={stone}><boxGeometry args={[0.35, 1.5, 0.6]} /></mesh>
      <mesh position={[0.8, 0.75, 0.3]} material={stone}><boxGeometry args={[0.35, 1.5, 0.6]} /></mesh>
      <mesh position={[0, 1.6, 0.32]} material={stone}><boxGeometry args={[2.2, 0.25, 0.66]} /></mesh>
      <mesh position={[0, 0.7, 0.05]}>
        <boxGeometry args={[1.3, 1.4, 0.1]} />
        <meshStandardMaterial color="#141210" roughness={0.95} />
      </mesh>
      {/* フード（四角すいの台形） */}
      <mesh position={[0, 2.85, 0.22]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.45]} material={stone}>
        <cylinderGeometry args={[0.32, 1.4, 2.3, 4, 1]} />
      </mesh>
    </group>
  );
};

/** 椅子（座面の高さ 0.54m。前が +z。Sitting_Idle_Loop の人物を、椅子の位置から前へ 0.1m に置くと座る。
 *  0.46m だと横から見て腿が座面から浮いていた：F-053 の確かめ方で見つけた） */
const Chair: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: 0.7 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.505, 0.02]} material={mat} castShadow><boxGeometry args={[0.5, 0.07, 0.46]} /></mesh>
      <mesh position={[0, 0.82, -0.22]} rotation={[-0.15, 0, 0]} material={mat} castShadow><boxGeometry args={[0.48, 0.5, 0.06]} /></mesh>
      <mesh position={[0, 0.24, 0]} material={mat}><cylinderGeometry args={[0.04, 0.04, 0.48, 8]} /></mesh>
      <mesh position={[0, 0.03, 0]} material={mat}><cylinderGeometry args={[0.28, 0.28, 0.04, 12]} /></mesh>
    </group>
  );
};

/** ブラウン管のモニター（灰色の光だけ） */
const Crt: React.FC<{ position: V3; rotY?: number; s?: number }> = ({ position, rotY = 0, s = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]} scale={s}>
    <mesh castShadow><boxGeometry args={[0.42, 0.36, 0.4]} /><meshStandardMaterial color="#2c2c2e" roughness={0.6} /></mesh>
    <mesh position={[0, 0.01, 0.201]}>
      <planeGeometry args={[0.33, 0.25]} />
      <meshStandardMaterial map={screenTex()} color="#7a8690" emissive="#8a9cac" emissiveMap={screenTex()} emissiveIntensity={0.3} roughness={0.3} />
    </mesh>
  </group>
);

/** ビデオデッキ（差し込み口の暗い線だけ。文字・ロゴなし） */
const Vcr: React.FC<{ position: V3; rotY?: number; tape?: boolean }> = ({ position, rotY = 0, tape = false }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh castShadow><boxGeometry args={[0.43, 0.1, 0.32]} /><meshStandardMaterial color="#1e1e20" roughness={0.5} /></mesh>
    <mesh position={[-0.05, 0.015, 0.161]}><planeGeometry args={[0.2, 0.025]} /><meshStandardMaterial color="#050505" roughness={0.8} /></mesh>
    <mesh position={[0.15, -0.015, 0.161]}><planeGeometry args={[0.08, 0.02]} /><meshStandardMaterial color="#0a0a0a" emissive="#6fcf8a" emissiveIntensity={0.15} /></mesh>
    {tape ? (
      <mesh position={[-0.05, 0.015, 0.2]}><boxGeometry args={[0.19, 0.025, 0.08]} /><meshStandardMaterial color="#141414" roughness={0.5} /></mesh>
    ) : null}
  </group>
);

const useCamPair = (cams: Record<string, [CamKey, CamKey]>, variant: string, fallback: string) => cams[variant] ?? cams[fallback];

/* ---------- guard_desk：守衛室（1990年） ---------- */

/** 警察を呼ぶためのボタン（灰色の小さな箱に、くすんだ黄色の丸いボタン。赤くしない） */
const PanicButton: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.03, 0]}><boxGeometry args={[0.13, 0.06, 0.1]} /><meshStandardMaterial color="#55534e" roughness={0.6} /></mesh>
    <mesh position={[0, 0.066, 0.005]}><cylinderGeometry args={[0.028, 0.03, 0.016, 24]} /><meshStandardMaterial color="#a8903c" roughness={0.5} /></mesh>
  </group>
);

const GuardRoom: React.FC<{ guard?: boolean; standing?: boolean; directorChair?: boolean }> = ({ guard = false, standing = false, directorChair = false }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a99e88", roughness: 0.9 }), []);
  // テープは黒い箱。白いラベル（文字なし）は背の面だけ（全部の面に貼ると枠だけの箱に見えた）
  const tapeMats = useMemo(() => {
    const dark = new THREE.MeshStandardMaterial({ color: "#141414", roughness: 0.6 });
    const label = new THREE.MeshStandardMaterial({ map: tapeSpineTex(), roughness: 0.7 });
    return [dark, dark, dark, dark, label, dark];
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3e3a34" roughness={0.85} /></mesh>
      <mesh position={[0, 1.35, -2]} material={wall} receiveShadow><planeGeometry args={[6, 2.7]} /></mesh>
      <mesh position={[-2.5, 1.35, 0]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[5, 2.7]} /></mesh>
      <mesh position={[2.5, 1.35, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall}><planeGeometry args={[5, 2.7]} /></mesh>
      <mesh position={[0, 2.7, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#cfc8b8" roughness={0.95} /></mesh>
      <CeilingLights y={2.68} xs={[0.4]} zs={[0.2]} glow={0.55} d={1.2} />
      <pointLight position={[0.4, 2.4, 0.3]} intensity={4} distance={7} color="#f2efe0" />
      {/* 机と、モニターの棚 */}
      <Desk position={[0, 0, -1.4]} w={2.0} />
      <mesh position={[0, 1.06, -1.72]}><boxGeometry args={[2.0, 0.04, 0.5]} /><meshStandardMaterial color="#4a4540" roughness={0.7} /></mesh>
      {[-0.66, -0.22, 0.22, 0.66].map((x, k) => <Crt key={x} position={[x, 1.26, -1.72]} rotY={(k - 1.5) * -0.06} s={0.95} />)}
      <pointLight position={[0, 1.3, -1.2]} intensity={2.2} distance={3.5} color="#a9bccc" />
      <DeskPhone position={[0.62, 0.76, -1.2]} rotY={-0.3} />
      {/* インターホン（小さな箱と、格子の穴を表す暗い板） */}
      <group position={[-0.55, 0.76, -1.25]} rotation={[0, 0.2, 0]}>
        <mesh position={[0, 0.06, 0]}><boxGeometry args={[0.2, 0.12, 0.13]} /><meshStandardMaterial color="#3a3834" roughness={0.6} /></mesh>
        <mesh position={[0, 0.07, 0.066]}><planeGeometry args={[0.12, 0.06]} /><meshStandardMaterial color="#1a1a1a" roughness={0.9} /></mesh>
        <mesh position={[0.07, 0.03, 0.066]}><boxGeometry args={[0.03, 0.02, 0.01]} /><meshStandardMaterial color="#2a2a2a" /></mesh>
      </group>
      <PaperStack position={[0.05, 0.76, -1.1]} rotY={0.05} seed={3} n={4} />
      <PanicButton position={[0.86, 0.76, -1.05]} rotY={-0.2} />
      {/* 右の壁の録画機の棚（3段）。上の段のテープ立てに1本分の空き */}
      <group position={[2.25, 0, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
        {[0.55, 0.95, 1.35, 1.75].map((y) => (
          <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.1, 0.03, 0.42]} /><meshStandardMaterial color="#4c4842" roughness={0.6} /></mesh>
        ))}
        {[-0.55, 0.55].map((x) => (
          <mesh key={x} position={[x, 0.9, 0]}><boxGeometry args={[0.03, 1.8, 0.42]} /><meshStandardMaterial color="#4c4842" roughness={0.6} /></mesh>
        ))}
        <Vcr position={[-0.22, 0.62, 0.0]} />
        <Vcr position={[0.24, 0.62, 0.0]} />
        <Vcr position={[-0.22, 1.02, 0.0]} />
        {/* 立てたテープの背（幅2.5cm）が手前を向く。10本目が抜けている */}
        {Array.from({ length: 22 }, (_, k) => k).filter((k) => k !== 9).map((k) => (
          <mesh key={k} position={[-0.45 + k * 0.036, 1.462, 0.08]} material={tapeMats}>
            <boxGeometry args={[0.026, 0.19, 0.1]} />
          </mesh>
        ))}
      </group>
      <Chair position={[0, 0, -0.55]} rotY={Math.PI} />
      {guard ? <Figure clip="Sitting_Idle_Loop" position={[0, 0, -0.65]} rotationY={Math.PI} build={GUARD_90} glasses={false} /> : null}
      {/* e：机を離れて立つ警備員（後ろ姿。部屋の左の扉の方を向く） */}
      {standing ? <Figure clip="Idle_Loop" position={[-1.25, 0, 0.35]} rotationY={-Math.PI / 2 - 0.25} build={GUARD_90} glasses={false} /> : null}
      {/* d：警備の責任者の部屋の椅子。座面に小さな空の金の額（マネの絵の額）を寝かせて置く */}
      {directorChair ? (
        <group position={[-1.5, 0, 1.0]} rotation={[0, 0.7, 0]}>
          <Chair position={[0, 0, 0]} />
          {/* 座面に立てて、背もたれに寄りかからせる（椅子と分かるように背もたれを見せる） */}
          <group position={[0, 0.72, -0.1]} rotation={[-0.2, 0, 0]}>
            <GoldFrame position={[0, 0, -0.05]} w={0.3} h={0.36} empty night border={0.045} />
          </group>
          <pointLight position={[0.4, 1.3, 0.6]} intensity={2.4} distance={3.5} color="#f0e2c4" />
        </group>
      ) : null}
    </group>
  );
};

export const InsertGuardDesk009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.0, 1.55, 1.5], target: [-0.1, 1.05, -1.6], fov: 40 }, { pos: [0.92, 1.53, 1.35], target: [-0.1, 1.05, -1.6], fov: 39.5 }],
    // 2026-11-29 checks：モニターが上で切れていたので、少し上を向ける
    b: [{ pos: [-0.15, 1.18, -0.25], target: [-0.3, 1.08, -1.5], fov: 40 }, { pos: [-0.17, 1.17, -0.33], target: [-0.3, 1.08, -1.5], fov: 39.5 }],
    c: [{ pos: [1.05, 1.35, 0.3], target: [2.25, 1.25, -0.6], fov: 38 }, { pos: [1.15, 1.34, 0.22], target: [2.25, 1.25, -0.6], fov: 37.5 }],
    // d：椅子の上の空の額（斜め上から）、e：机から離れて立つ警備員（後ろから）、f：机の端のボタンに寄る（止めたカメラ）
    d: [{ pos: [-0.35, 1.2, 2.2], target: [-1.5, 0.7, 1.0], fov: 38 }, { pos: [-0.4, 1.19, 2.1], target: [-1.5, 0.7, 1.0], fov: 37.6 }],
    e: [{ pos: [1.7, 1.55, 1.55], target: [-0.7, 1.0, -0.3], fov: 46 }, { pos: [1.62, 1.54, 1.45], target: [-0.7, 1.0, -0.3], fov: 45.6 }],
    f: [{ pos: [0.6, 1.08, -0.5], target: [0.86, 0.8, -1.05], fov: 34 }, { pos: [0.6, 1.08, -0.5], target: [0.86, 0.8, -1.05], fov: 34 }],
    // 確認用（台本では使わない）：座った人物を真横から。上体が背もたれや机に入っていないか（F-053）
    side: [{ pos: [1.7, 0.95, -0.65], target: [0, 0.85, -0.65], fov: 40 }, { pos: [1.7, 0.95, -0.65], target: [0, 0.85, -0.65], fov: 40 }],
  };
  const [from, to] = useCamPair(cams, variant, "a");
  return (
    <Stage fog={0.01} exposure={1.1} bloom={0} bg="#0d0c0b" hemi={["#d8d2c4", "#2a241c", 0.45]}>
      <Cam006 from={from} to={to} near={0.03} far={40} />
      <GuardRoom guard={variant === "a" || variant === "side"} standing={variant === "e"} directorChair={variant === "d"} />
    </Stage>
  );
};

/* ---------- basement_hall：地下の廊下 ---------- */

/** 床に横向きに横たわる脚（002 の SIDE_POSE と同じ向き。b は膝の曲げを小さく） */
const LYING_LEGS: Record<string, [number, number, number]> = { "DEF-thighL": [-0.95, 0, 0], "DEF-shinL": [1.25, 0, 0], "DEF-thighR": [-0.45, 0, 0], "DEF-shinR": [0.7, 0, 0] };
const LYING_LEGS_B: Record<string, [number, number, number]> = { "DEF-thighL": [-0.55, 0, 0], "DEF-shinL": [0.9, 0, 0], "DEF-thighR": [-0.25, 0, 0], "DEF-shinR": [0.45, 0, 0] };
/** 両手を腰の後ろで合わせた腕（fixed。node arm_pose.mjs Idle_Loop 0 で、肘 (±0.24, 1.17, -0.17)、手首 (±0.07, 0.98, -0.21) に置いた形） */
const ARMS_BEHIND: Record<string, [number, number, number]> = {
  "DEF-upper_armL": [1.841, 0.089, -3.439], "DEF-forearmL": [1.009, 0.002, -0.0],
  "DEF-upper_armR": [2.516, -2.225, 3.997], "DEF-forearmR": [-1.233, 0.034, 0.157],
};

/** 地下の部屋（x -3.2〜3.2、z -4〜1.5、高さ2.6m）。左の奥に壁ぞいの配管、右に作業台。真ん中のレンガの柱で2つの場所に分ける */
const BasementRoom: React.FC = () => {
  const pipe = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5650", roughness: 0.6, metalness: 0.3 }), []);
  const bulbs: V3[] = [[-1.6, 2.35, -2.7], [1.8, 2.35, -1.0]];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.25]} receiveShadow><planeGeometry args={[6.4, 5.5]} /><meshStandardMaterial color="#6e6a62" roughness={0.92} /></mesh>
      <mesh position={[0, 2.6, -1.25]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[6.4, 5.5]} /><meshStandardMaterial color="#34322e" roughness={0.95} /></mesh>
      <mesh position={[0, 1.3, -4]}><planeGeometry args={[6.4, 2.6]} /><BrickMaterial w={6.4} h={2.6} tint="#a39d90" painted /></mesh>
      {[-3.2, 3.2].map((x) => (
        <mesh key={x} position={[x, 1.3, -1.25]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[5.5, 2.6]} /><BrickMaterial w={5.5} h={2.6} tint="#a39d90" painted />
        </mesh>
      ))}
      {/* 真ん中のレンガの柱（2人が別々の所にいることが分かるように） */}
      <mesh position={[0.15, 1.3, -2.2]} castShadow>
        <boxGeometry args={[0.55, 2.6, 0.55]} /><meshStandardMaterial color="#8f887c" roughness={0.9} />
      </mesh>
      {/* 左の奥：壁ぞいの配管（縦2本と、床から45cm の横1本。太めに） */}
      {[-2.6, -2.25].map((x) => (
        <mesh key={x} position={[x, 1.3, -3.88]} material={pipe}><cylinderGeometry args={[0.07, 0.07, 2.6, 14]} /></mesh>
      ))}
      <mesh position={[-1.6, 0.45, -3.88]} rotation={[0, 0, Math.PI / 2]} material={pipe}><cylinderGeometry args={[0.06, 0.06, 3.2, 14]} /></mesh>
      <mesh position={[-1.4, 2.42, -3.75]} rotation={[0, 0, Math.PI / 2]} material={pipe}><cylinderGeometry args={[0.08, 0.08, 3.6, 14]} /></mesh>
      {/* 右：作業台と箱 */}
      <Desk position={[2.55, 0, -2.4]} rotY={-Math.PI / 2} w={1.8} />
      <FileBox position={[2.85, 0, 0.7]} rotY={0.2} seed={3} />
      <FileBox position={[-2.8, 0, -1.2]} rotY={-0.3} seed={5} />
      {/* 裸電球（光は動かさない） */}
      {bulbs.map((b, k) => (
        <group key={k}>
          <mesh position={b}><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color="#222" emissive="#ffd9a0" emissiveIntensity={2.0} /></mesh>
          <pointLight position={[b[0], b[1] - 0.1, b[2]]} intensity={7} distance={7} color="#ffd2a0" />
        </group>
      ))}
      {/* 警備員2人：別々の所で横向きに横たわり、両手は腰の後ろ（背中をカメラへ向け、手が見えるように）。動かない */}
      {/* tilt で横に倒すと前が +z を向くので、rotationY ≈ π で背中をカメラ（+z）に向ける */}
      <Figure clip="Idle_Loop" freeze={0} position={[-2.75, 0.17, -3.3]} rotationY={Math.PI} tilt={[0, Math.PI / 2]} pose={LYING_LEGS} fixed={ARMS_BEHIND} build={GUARD_90} glasses={false} />
      <Figure clip="Idle_Loop" freeze={0} position={[0.95, 0.17, -1.15]} rotationY={Math.PI - 0.45} tilt={[0, Math.PI / 2]} pose={LYING_LEGS_B} fixed={ARMS_BEHIND} build={GUARD_90} glasses={false} />
    </group>
  );
};

export const InsertBasementHall009: React.FC<SceneProps> = ({ variant = "a" }) => {
  if (variant === "b") {
    // 部屋の前から、少し上から見下ろす。ほとんど動かさない（前へ 15cm）
    const [f, t]: [CamKey, CamKey] = [{ pos: [0.1, 1.85, 2.9], target: [0.0, 0.35, -2.4], fov: 52 }, { pos: [0.1, 1.83, 2.75], target: [0.0, 0.35, -2.4], fov: 51.6 }];
    return (
      <Stage fog={0.03} exposure={1.25} bloom={0.4} bg="#0b0a09" hemi={["#b8b0a0", "#2a241c", 0.5]}>
        <Cam006 from={f} to={t} near={0.05} far={40} />
        <BasementRoom />
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.35, 1.5, 1.8], target: [-0.1, 1.35, -18], fov: 40 }, { pos: [0.35, 1.5, 0.9], target: [-0.1, 1.35, -18], fov: 39.5 }],
  };
  const [from, to] = useCamPair(cams, variant, "a");
  const door = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3e4740", roughness: 0.7 }), []);
  const pipe = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5650", roughness: 0.6, metalness: 0.3 }), []);
  return (
    <Stage fog={0.035} exposure={1.1} bloom={0.4} bg="#0b0a09" hemi={["#b8b0a0", "#2a241c", 0.35]}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} receiveShadow><planeGeometry args={[2.4, 26]} /><meshStandardMaterial color="#4a4844" roughness={0.9} /></mesh>
      <mesh position={[0, 2.6, -10]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[2.4, 26]} /><meshStandardMaterial color="#3a3834" roughness={0.95} /></mesh>
      {[-1.2, 1.2].map((x) => (
        <mesh key={x} position={[x, 1.3, -10]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <planeGeometry args={[26, 2.6]} />
          <BrickMaterial w={26} h={2.6} tint="#a39d90" painted />
        </mesh>
      ))}
      <mesh position={[0, 1.3, -22.5]}><planeGeometry args={[2.4, 2.6]} /><BrickMaterial w={2.4} h={2.6} tint="#a39d90" painted /></mesh>
      {/* 天井の配管（太めに。細いと遠くで1画素より細くなってチラつく） */}
      {[[-0.7, 2.38, 0.08], [-0.35, 2.42, 0.06], [0.6, 2.36, 0.1]].map(([x, y, r]) => (
        <mesh key={x} position={[x, y, -10]} rotation={[Math.PI / 2, 0, 0]} material={pipe}><cylinderGeometry args={[r, r, 26, 12]} /></mesh>
      ))}
      {/* 裸電球（5m ごと） */}
      {[-2, -7, -12, -17].map((z) => (
        <group key={z}>
          <mesh position={[0.1, 2.3, z]}><sphereGeometry args={[0.05, 12, 12]} /><meshStandardMaterial color="#222" emissive="#ffd9a0" emissiveIntensity={2.2} /></mesh>
          <pointLight position={[0.1, 2.2, z]} intensity={4.5} distance={7} color="#ffd2a0" />
        </group>
      ))}
      {/* 閉じた扉（壁から3cm前） */}
      {[-4, -9.5, -15].flatMap((z) => [-1, 1].map((sd) => (
        <group key={`${z}${sd}`} position={[sd * 1.17, 1.0, z + (sd > 0 ? 1.6 : 0)]} rotation={[0, sd < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh position={[0, 0, -0.005]}><planeGeometry args={[1.05, 2.1]} /><meshStandardMaterial color="#5a5750" roughness={0.8} /></mesh>
          <mesh material={door}><planeGeometry args={[0.9, 2.0]} /></mesh>
        </group>
      )))}
    </Stage>
  );
};

/* ---------- museum_hall：中庭 ---------- */

/** 中庭の植え込み（緑の丸い茂み、背の高い木、ヤシ） */
const Plants: React.FC<{ seed?: number }> = ({ seed = 0 }) => {
  const items = useMemo(() => Array.from({ length: 26 }, (_, k) => ({
    x: -2.8 + random(`plx${seed}${k}`) * 5.6, z: -4 + random(`plz${seed}${k}`) * 8,
    r: 0.35 + random(`plr${seed}${k}`) * 0.5, kind: random(`plk${seed}${k}`), shade: random(`pls${seed}${k}`),
  })), [seed]);
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow><boxGeometry args={[6.2, 0.12, 8.6]} /><meshStandardMaterial color="#2e2620" roughness={1} /></mesh>
      {items.map((p, k) => p.kind < 0.65 ? (
        <mesh key={k} position={[p.x, 0.1 + p.r * 0.7, p.z]} scale={[1, 0.8, 1]} castShadow>
          <sphereGeometry args={[p.r, 14, 12]} />
          <meshStandardMaterial color={p.shade < 0.5 ? "#3c5a32" : "#4a6a3a"} roughness={0.9} />
        </mesh>
      ) : p.kind < 0.85 ? (
        <mesh key={k} position={[p.x, 0.1 + p.r * 2.2, p.z]} castShadow>
          <coneGeometry args={[p.r * 0.9, p.r * 4.4, 12]} />
          <meshStandardMaterial color="#2f4a2a" roughness={0.9} />
        </mesh>
      ) : (
        <group key={k} position={[p.x, 0, p.z]}>
          <mesh position={[0, 1.4, 0]}><cylinderGeometry args={[0.07, 0.1, 2.8, 8]} /><meshStandardMaterial color="#4a3c2e" roughness={0.9} /></mesh>
          {[0, 1, 2, 3, 4].map((j) => (
            <mesh key={j} position={[Math.cos(j * 1.26) * 0.45, 2.85, Math.sin(j * 1.26) * 0.45]} rotation={[0, -j * 1.26, 0.5]} scale={[0.55, 0.08, 0.16]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color="#3f6234" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

type Look = "night" | "day" | "dusk";

/** 中庭（x -5〜5、z -7〜7、高さ16m）と、南側の1階の回廊（z 7〜10） */
const Courtyard: React.FC<{ look: Look }> = ({ look }) => {
  const facX = facadeTex(4), facZ = facadeTex(3);
  const arcade = arcadeAlpha(5);
  const stucco = "#c9a898";
  return (
    <group>
      {/* 床（石）と植え込み */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 1.5]} receiveShadow><planeGeometry args={[10, 17]} /><meshStandardMaterial color="#b0a594" roughness={0.85} /></mesh>
      <Plants />
      {/* 東西の壁（長い辺、14m）と北の壁（10m）。南は上の階だけ（下は回廊のアーチ） */}
      <mesh position={[-5, 8, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[14, 16]} /><meshStandardMaterial map={facX} roughness={0.9} /></mesh>
      <mesh position={[5, 8, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[14, 16]} /><meshStandardMaterial map={facX} roughness={0.9} /></mesh>
      <mesh position={[0, 8, -7]}><planeGeometry args={[10, 16]} /><meshStandardMaterial map={facZ} roughness={0.9} /></mesh>
      <mesh position={[0, 10.25, 7]} rotation={[0, Math.PI, 0]}><planeGeometry args={[10, 11.5]} /><meshStandardMaterial color={stucco} roughness={0.9} /></mesh>
      {/* 南の回廊：アーチの板（穴あき）、柱、天井、奥の壁、床 */}
      <mesh position={[0, 2.25, 7]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[10, 4.5]} />
        <meshStandardMaterial color={stucco} alphaMap={arcade} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      {[-4, -2, 0, 2, 4].map((x) => (
        <mesh key={x} position={[x - 1, 1.5, 7]}><cylinderGeometry args={[0.16, 0.18, 3.0, 14]} /><meshStandardMaterial color="#d6ccbc" roughness={0.7} /></mesh>
      ))}
      <mesh position={[0, 4.5, 8.5]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 3]} /><meshStandardMaterial color="#a8988a" roughness={0.95} /></mesh>
      <mesh position={[0, 2.25, 10]} rotation={[0, Math.PI, 0]}><planeGeometry args={[10, 4.5]} /><meshStandardMaterial color="#9a8a7c" roughness={0.95} /></mesh>
      {/* 回廊の壁の明かり（夜。小さく暗めに） */}
      {look !== "day" ? [-3, 1].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.6, 9.95]}><boxGeometry args={[0.16, 0.22, 0.08]} /><meshStandardMaterial color="#2a2520" emissive="#ffc27a" emissiveIntensity={0.9} /></mesh>
          <pointLight position={[x, 2.5, 9.6]} intensity={look === "night" ? 6 : 3} distance={8} color="#ffc890" />
        </group>
      )) : null}
      {/* ガラスの屋根（棟は z に沿う）。空の色で光る */}
      {[-1, 1].map((sd) => (
        <mesh key={sd} position={[sd * 2.5, 17.2, 0]} rotation={[0, 0, sd * 0.45]}>
          <boxGeometry args={[5.6, 0.04, 14]} />
          <meshStandardMaterial map={roofTex(look === "night")} emissive={look === "night" ? "#1e2a40" : look === "dusk" ? "#e8b888" : "#e4ebf0"} emissiveMap={roofTex(look === "night")}
            emissiveIntensity={look === "night" ? 0.6 : look === "dusk" ? 0.8 : 1.1} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/** 1階の回廊のアーチの中に差す光（やわらかい縁の、明るさだけの板） */
const archGlowTex = () =>
  canvasTex("archglow009", 128, 256, (c) => {
    const g = c.createRadialGradient(64, 150, 6, 64, 150, 120);
    g.addColorStop(0, "rgba(255,240,210,1)");
    g.addColorStop(0.45, "rgba(255,230,190,0.45)");
    g.addColorStop(1, "rgba(255,220,180,0)");
    c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  });

/**
 * 懐中電灯の光2つ（museum_hall b。人物は描かない：ユーザー指定 F-098）。西の回廊（x=-5 の壁の向こう）を、2つ並んで北へゆっくり進む。
 * 回廊のアーチの中がぼんやり明るくなり、アーチから中庭の床へ光の輪が出る。光の先は、ゆっくり（約3.5秒で1往復）小さく振れる。
 * チラつき対策：速く動かさない（歩く速さ 毎秒0.7m）、光源の小さな光る点は置かない（細かく明滅する）、場面の bloom は 0 のまま
 */
const Torches: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const glowMap = archGlowTex();
  const spots = useMemo(() => [0, 1].map(() => {
    const l = new THREE.SpotLight("#ffeccc", 55, 16, 0.32, 0.75, 1.3);
    return l;
  }), []);
  // 2人の位置（z）と光の向きの振れ。1人目が先、2人目は 1.3m うしろ
  const zs = [1.6 - 0.7 * t, 1.6 - 0.7 * t + 1.3];
  zs.forEach((z, k) => {
    const sway = Math.sin(t * 1.8 + k * 1.7) * 0.7;
    spots[k].position.set(-5.4, 1.2, z);
    spots[k].target.position.set(-1.6 + Math.sin(t * 0.9 + k) * 0.4, 0, z - 1.6 + sway);
    spots[k].target.updateMatrixWorld();
  });
  // 西の壁の1階のアーチ（4つ。中心の z）。懐中電灯が近いほど明るい
  const arches = [5.25, 1.75, -1.75, -5.25];
  return (
    <group>
      {spots.map((l, k) => (<group key={k}><primitive object={l} /><primitive object={l.target} /></group>))}
      {arches.map((az) => {
        const a = zs.reduce((s, z) => s + Math.exp(-((z - az) ** 2) / (2 * 1.1 ** 2)), 0);
        return (
          <mesh key={az} position={[-4.96, 2.2, az]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[2.3, 4.4]} />
            <meshBasicMaterial map={glowMap} transparent depthWrite={false} blending={THREE.AdditiveBlending} color="#ffe6c0" opacity={Math.min(0.85, a * 0.75)} />
          </mesh>
        );
      })}
    </group>
  );
};

export const InsertMuseumHall009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 1階の南の回廊から、アーチ越しに中庭（前後にゆっくり寄るだけ。柱の前で横に動かさない）
    a: [{ pos: [0.5, 1.6, 9.3], target: [0, 3.6, -5], fov: 46 }, { pos: [0.5, 1.6, 8.9], target: [0, 3.7, -5], fov: 45.5 }],
    b: [{ pos: [2.2, 7.6, 6.6], target: [-0.3, 0.6, -1.5], fov: 44 }, { pos: [2.1, 7.5, 6.4], target: [-0.3, 0.6, -1.5], fov: 43.5 }],
    c: [{ pos: [0, 1.8, 5.0], target: [0, 15, -3], fov: 52 }, { pos: [0, 1.8, 4.6], target: [0, 15, -3], fov: 51.5 }],
    d: [{ pos: [-1.2, 7.3, 6.7], target: [0.5, 2.0, -3], fov: 42 }, { pos: [-1.15, 7.28, 6.55], target: [0.5, 2.0, -3], fov: 41.5 }],
    e: [{ pos: [-3.0, 1.7, 6.2], target: [1.5, 4.5, -6], fov: 44 }, { pos: [-2.9, 1.7, 5.9], target: [1.5, 4.5, -6], fov: 43.5 }],
  };
  const [from, to] = useCamPair(cams, variant, "a");
  const look: Look = variant === "a" || variant === "b" ? "night" : variant === "e" ? "dusk" : "day";
  const L = {
    night: { bg: "#0c0f16", hemi: ["#6a7898", "#2a221c", 0.9] as [string, string, number], sun: ["#9fb4d8", 0.6] as [string, number], exp: 1.2 },
    day: { bg: "#d8dde2", hemi: ["#fff8ee", "#7a6a5a", 1.6] as [string, string, number], sun: ["#fff4e0", 2.0] as [string, number], exp: 1.0 },
    dusk: { bg: "#3a3038", hemi: ["#e0b89a", "#3a2a22", 1.0] as [string, string, number], sun: ["#ffb878", 1.2] as [string, number], exp: 1.05 },
  }[look];
  return (
    <Stage fog={0.006} exposure={L.exp} bloom={0} bg={L.bg} hemi={L.hemi}>
      <Cam006 from={from} to={to} near={0.05} far={80} />
      <directionalLight position={look === "dusk" ? [-6, 20, 4] : [2, 22, 3]} intensity={L.sun[1]} color={L.sun[0]} />
      <Courtyard look={look} />
      {variant === "b" ? <Torches /> : null}
      {variant === "d" ? (
        // 2階の窓の枠（手前）。アーチの穴の開いた板
        <mesh position={[-1.0, 7.3, 6.45]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[3.2, 3.2]} />
          <meshStandardMaterial color="#8a7a6c" alphaMap={arcadeAlpha(1)} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.9} />
        </mesh>
      ) : null}
    </Stage>
  );
};

/* ---------- dutch_room：オランダの間 ---------- */

/** 部屋（x -5〜5、z -4〜4、高さ6m）。北の壁（z=-4）に額、東の壁に暖炉、西の壁に窓2つ */
/** 彫りのある木の戸棚（四角い板の浮き彫りで表す） */
const CarvedCabinet: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3a2618", roughness: 0.7 }), []);
  const panel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a3220", roughness: 0.65 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.6, 0]} material={wood} castShadow><boxGeometry args={[1.3, 1.2, 0.55]} /></mesh>
      <mesh position={[0, 1.23, 0]} material={wood}><boxGeometry args={[1.4, 0.06, 0.62]} /></mesh>
      {[-0.32, 0.32].map((x) => [0.35, 0.85].map((y) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.285]} material={panel}><boxGeometry args={[0.5, 0.38, 0.03]} /></mesh>
      )))}
      {/* 横の面：銅版画の自画像が掛かっていた小さな額（中は空） */}
      <group position={[0.66, 0.85, 0]} rotation={[0, Math.PI / 2, 0]}>
        <GoldFrame position={[0, 0, -0.05]} w={0.2} h={0.22} empty night border={0.03} />
      </group>
    </group>
  );
};

/** 床に立てかけた額入りの絵（木の板に描かれた自画像の代わり。実在の絵に似せない暗い面） */
const LeaningFrame: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <group rotation={[-0.22, 0, 0]} position={[0, 0.58, 0]}>
      <GoldFrame position={[0, 0, -0.05]} w={0.95} h={1.15} seed={4} night />
    </group>
  </group>
);

/** 3階の展示室（夜）。暗い緑の壁に、大きな額の絵が1枚そのまま掛かる */
const Gallery3: React.FC = () => {
  const winLight = useMemo(() => {
    const l = new THREE.SpotLight("#8fa4d0", 120, 18, 0.9, 0.7, 1.4);
    l.position.set(-3.8, 3.2, 1.6);
    l.target.position.set(0.5, 1.6, -3.0);
    return l;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#3e3024" roughness={0.8} /></mesh>
      <mesh position={[0, 2.5, -3.5]}><planeGeometry args={[8, 5]} /><meshStandardMaterial color="#3c4a3e" roughness={0.9} /></mesh>
      <mesh position={[-4, 2.5, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[7, 5]} /><meshStandardMaterial color="#38453a" roughness={0.9} /></mesh>
      <mesh position={[4, 2.5, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[7, 5]} /><meshStandardMaterial color="#38453a" roughness={0.9} /></mesh>
      <mesh position={[0, 5, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[8, 7]} /><meshStandardMaterial color="#2e241a" roughness={0.9} /></mesh>
      {/* 西の窓（外の夜の光） */}
      <group position={[-3.97, 2.6, 1.2]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.4, 2.4]} /><meshStandardMaterial color="#4a3a2a" roughness={0.8} /></mesh>
        <mesh><planeGeometry args={[1.2, 2.2]} /><meshStandardMaterial color="#000" emissive="#4a5a7a" emissiveIntensity={0.55} /></mesh>
      </group>
      <primitive object={winLight} />
      <primitive object={winLight.target} />
      <GoldFrame position={[0.3, 2.2, -3.47]} w={2.3} h={2.0} seed={5} night />
      <GoldFrame position={[-2.6, 2.0, -3.47]} w={0.8} h={1.0} seed={6} night />
      <GoldFrame position={[2.9, 2.0, -3.47]} w={0.7} h={0.9} seed={7} night />
      <mesh position={[0.3, 0.25, -1.6]}><boxGeometry args={[1.6, 0.45, 0.45]} /><meshStandardMaterial color="#2e2218" roughness={0.75} /></mesh>
    </group>
  );
};

const DutchRoom: React.FC<{ night: boolean; emptyCenter: boolean; leaning?: boolean }> = ({ night, emptyCenter, leaning = false }) => {
  const wallN = useTiled(damaskTex(), 10, 6, 2.2, { color: night ? "#c8d0c0" : "#ffffff" });
  const wallE = useTiled(damaskTex(), 8, 6, 2.2, { color: night ? "#c8d0c0" : "#ffffff" });
  const winLight = useMemo(() => {
    const l = new THREE.SpotLight(night ? "#8fa4d0" : "#fff2dc", night ? 150 : 160, 20, 0.8, 0.6, 1.4);
    l.position.set(-4.6, 3.6, 1.0);
    l.target.position.set(1.5, 0.5, -1.5);
    return l;
  }, [night]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#4a3a2e" roughness={0.8} /></mesh>
      <mesh position={[0, 3, -4]} material={wallN}><planeGeometry args={[10, 6]} /></mesh>
      <mesh position={[5, 3, 0]} rotation={[0, -Math.PI / 2, 0]} material={wallE}><planeGeometry args={[8, 6]} /></mesh>
      <mesh position={[-5, 3, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[8, 6]} /><meshStandardMaterial color="#4a5a42" roughness={0.9} /></mesh>
      <mesh position={[0, 3, 4]} rotation={[0, Math.PI, 0]}><planeGeometry args={[10, 6]} /><meshStandardMaterial color="#4a5a42" roughness={0.9} /></mesh>
      {/* 木の天井と梁 */}
      <mesh position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[10, 8]} /><meshStandardMaterial color="#3a2a1e" roughness={0.85} /></mesh>
      {[-3.5, -1.2, 1.2, 3.5].map((x) => (
        <mesh key={x} position={[x, 5.85, 0]}><boxGeometry args={[0.28, 0.3, 8]} /><meshStandardMaterial color="#2a1e15" roughness={0.85} /></mesh>
      ))}
      {/* 西の窓2つ（外の光） */}
      {[-1.6, 1.6].map((z) => (
        <group key={z} position={[-4.97, 3.0, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0, -0.01]}><planeGeometry args={[1.5, 2.7]} /><meshStandardMaterial color="#5a4a38" roughness={0.8} /></mesh>
          <mesh><planeGeometry args={[1.3, 2.5]} /><meshStandardMaterial color="#000" emissive={night ? "#4a5a7a" : "#e8eef2"} emissiveIntensity={night ? 0.5 : 1.0} /></mesh>
          <mesh position={[0, 0, 0.01]}><boxGeometry args={[0.08, 2.5, 0.02]} /><meshStandardMaterial color="#3a2a1e" /></mesh>
        </group>
      ))}
      <primitive object={winLight} />
      <primitive object={winLight.target} />
      {/* 東の壁の暖炉 */}
      <Fireplace position={[4.97, 0, -0.5]} rotY={-Math.PI / 2} />
      {/* 北の壁の額：真ん中は大きな額（盗難のあとは空）、左右に小さな額 */}
      <GoldFrame position={[0, 2.5, -3.97]} w={1.7} h={2.0} empty={emptyCenter} seed={0} night={night} />
      <GoldFrame position={[-2.6, 2.3, -3.97]} w={1.1} h={1.35} empty={false} seed={1} night={night} />
      <GoldFrame position={[2.6, 2.3, -3.97]} w={1.1} h={1.35} empty={emptyCenter} seed={2} night={night} />
      <GoldFrame position={[-2.6, 4.2, -3.97]} w={0.8} h={0.95} empty={false} seed={3} night={night} />
      {/* 低い棚と椅子（部屋の家具。人物なし） */}
      <mesh position={[0, 0.45, -3.6]}><boxGeometry args={[2.2, 0.9, 0.55]} /><meshStandardMaterial color="#3a2a1e" roughness={0.7} /></mesh>
      {/* e・g：西の壁ぎわの戸棚と、立てかけて残された額入りの絵。床に懐中電灯の光の輪（動かさない） */}
      {leaning ? (
        <group>
          <CarvedCabinet position={[-3.9, 0, -1.2]} rotY={Math.PI / 2} />
          <LeaningFrame position={[-3.05, 0, -1.2]} rotY={Math.PI / 2} />
          <TorchPool />
        </group>
      ) : null}
    </group>
  );
};

/** 床の懐中電灯の光の輪（止めた光。人物と光源は描かない） */
const TorchPool: React.FC = () => {
  const l = useMemo(() => {
    const s = new THREE.SpotLight("#ffeccc", 45, 9, 0.42, 0.7, 1.3);
    s.position.set(-1.0, 1.9, 0.6);
    s.target.position.set(-3.3, 0.45, -1.2);
    return s;
  }, []);
  return (<group><primitive object={l} /><primitive object={l.target} /></group>);
};

export const InsertDutchRoom009: React.FC<SceneProps> = ({ variant = "b" }) => {
  if (variant === "f") {
    const [f, t]: [CamKey, CamKey] = [{ pos: [0.6, 1.7, 3.0], target: [0.3, 2.0, -3.5], fov: 44 }, { pos: [0.6, 1.7, 2.8], target: [0.3, 2.0, -3.5], fov: 43.6 }];
    return (
      <Stage fog={0.01} exposure={1.5} bloom={0} bg="#0b0d12" hemi={["#7a88a8", "#2a2016", 1.2]}>
        <Cam006 from={f} to={t} near={0.05} far={50} />
        <Gallery3 />
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.8, 1.75, 3.0], target: [-0.6, 2.4, -4], fov: 44 }, { pos: [1.7, 1.75, 2.8], target: [-0.6, 2.4, -4], fov: 43.5 }],
    // 空の額を正面から（サムネイルの候補）。真ん中に置く
    b: [{ pos: [0, 2.3, 1.6], target: [0, 2.45, -4], fov: 40 }, { pos: [0, 2.3, 1.35], target: [0, 2.45, -4], fov: 39.5 }],
    c: [{ pos: [2.6, 1.9, 0.8], target: [0, 2.5, -4], fov: 40 }, { pos: [2.5, 1.9, 0.65], target: [0, 2.5, -4], fov: 39.5 }],
    d: [{ pos: [-2.6, 1.75, 3.2], target: [3.0, 2.2, -2.2], fov: 46 }, { pos: [-2.45, 1.75, 3.0], target: [3.0, 2.2, -2.2], fov: 45.5 }],
    // e：戸棚と立てかけた額を部屋の中ほどから、g：同じ額に低く寄る（止めに近い）
    e: [{ pos: [0.4, 1.55, 1.6], target: [-3.3, 0.6, -1.2], fov: 42 }, { pos: [0.3, 1.54, 1.5], target: [-3.3, 0.6, -1.2], fov: 41.6 }],
    g: [{ pos: [-1.6, 0.75, 0.2], target: [-3.1, 0.6, -1.2], fov: 40 }, { pos: [-1.65, 0.75, 0.15], target: [-3.1, 0.6, -1.2], fov: 40 }],
    // h：昼、空の額を左下から見上げる（2026-12-01、s077 の美術館の説明「戻ると信じて掛けている」。b の正面・c の夜の斜めとは別の角度）
    h: [{ pos: [-2.2, 1.35, 1.3], target: [0.1, 2.5, -4], fov: 38 }, { pos: [-2.1, 1.35, 1.1], target: [0.1, 2.5, -4], fov: 37.6 }],
  };
  const [from, to] = useCamPair(cams, variant, "b");
  const night = variant === "a" || variant === "c" || variant === "e" || variant === "g";
  // 夜も、静止画1コマで額の並んだ部屋と分かる明るさにする（F-052。最初は上位10%の明るさが 13 で暗すぎた）
  return (
    <Stage fog={0.008} exposure={night ? 1.45 : 1.05} bloom={0} bg={night ? "#0b0d12" : "#c8c4bc"} hemi={night ? ["#7a88a8", "#2a2016", 1.3] : ["#fff4e4", "#5a4a3a", 1.2]}>
      <Cam006 from={from} to={to} near={0.05} far={60} />
      <DutchRoom night={night} emptyCenter={variant !== "a"} leaning={variant === "e" || variant === "g"} />
    </Stage>
  );
};

/* ---------- case_room：2010年代の事務所 ---------- */

const CaseOffice: React.FC<{ variant: string }> = ({ variant }) => {
  const curtain = curtainTex();
  const map = wallMapTex();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[9, 7]} /><meshStandardMaterial color="#4b4f55" roughness={0.95} /></mesh>
      <mesh position={[0, 1.4, -3]}><planeGeometry args={[9, 2.8]} /><meshStandardMaterial color="#b8bcbf" roughness={0.9} /></mesh>
      <mesh position={[-4, 1.4, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[7, 2.8]} /><meshStandardMaterial color="#b0b4b6" roughness={0.9} /></mesh>
      <mesh position={[4, 1.4, 0]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[7, 2.8]} /><meshStandardMaterial color="#b0b4b6" roughness={0.9} /></mesh>
      <mesh position={[0, 2.8, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[9, 7]} /><meshStandardMaterial color="#d8dadc" roughness={0.95} /></mesh>
      <CeilingLights y={2.78} xs={[-2, 1.5]} zs={[-1, 1.2]} glow={0.9} />
      <pointLight position={[0, 2.5, 0]} intensity={9} distance={12} color="#eef2f4" />
      {/* 東の窓（ブラインド。外は曇りの昼） */}
      <group position={[3.97, 1.6, 0.4]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh><planeGeometry args={[1.8, 1.3]} /><meshStandardMaterial color="#000" emissive="#c4ccd2" emissiveIntensity={0.9} /></mesh>
        {Array.from({ length: 14 }, (_, k) => (
          <mesh key={k} position={[0, -0.6 + k * 0.09, 0.02]} rotation={[0.6, 0, 0]}><planeGeometry args={[1.8, 0.06]} /><meshStandardMaterial color="#d8d8d4" roughness={0.7} side={THREE.DoubleSide} /></mesh>
        ))}
      </group>
      {variant === "a" ? (
        // 北の壁の金属の棚（3つ×4段）に、資料の箱
        <group position={[-1.2, 0, -2.75]}>
          {[-1.2, 0, 1.2].map((x) => (
            <group key={x} position={[x, 0, 0]}>
              {[0.05, 0.55, 1.05, 1.55, 2.05].map((y) => (
                <mesh key={y} position={[0, y, 0]}><boxGeometry args={[1.15, 0.03, 0.45]} /><meshStandardMaterial color="#7a7e82" roughness={0.5} metalness={0.4} /></mesh>
              ))}
              {[-0.57, 0.57].map((sx) => (
                <mesh key={sx} position={[sx, 1.05, 0]}><boxGeometry args={[0.04, 2.1, 0.45]} /><meshStandardMaterial color="#6a6e72" roughness={0.5} metalness={0.4} /></mesh>
              ))}
              {[0.07, 0.57, 1.07, 1.57].flatMap((y, r) => [-0.27, 0.22].map((bx, k) => (
                <FileBox key={`${y}${bx}`} position={[bx, y, 0.02]} rotY={(random(`cb${x}${r}${k}`) - 0.5) * 0.08} seed={r * 2 + k + Math.round(x)} lid />
              )))}
            </group>
          ))}
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          <Desk position={[0, 0, -1.6]} w={1.6} />
          <Crt position={[0.25, 0.94, -1.75]} rotY={-0.15} s={0.9} />
          <Vcr position={[-0.4, 0.81, -1.55]} rotY={0.1} tape />
          <PaperStack position={[0.55, 0.76, -1.35]} rotY={0.1} seed={2} n={5} />
          <pointLight position={[0.2, 1.1, -1.3]} intensity={1.2} distance={2.5} color="#a9bccc" />
        </group>
      ) : null}
      {variant === "c" ? (
        <group>
          {/* 青い幕と、木の演台、マイク3本（柄は太めに） */}
          <mesh position={[0, 1.4, -2.95]}><planeGeometry args={[5, 2.8]} /><meshStandardMaterial map={curtain} roughness={0.95} /></mesh>
          <group position={[0, 0, -1.6]}>
            <mesh position={[0, 0.55, 0]}><boxGeometry args={[0.8, 1.1, 0.5]} /><meshStandardMaterial color="#5a3e28" roughness={0.6} /></mesh>
            <mesh position={[0, 1.13, 0.02]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.86, 0.05, 0.56]} /><meshStandardMaterial color="#4e3522" roughness={0.6} /></mesh>
            {[-0.12, 0, 0.12].map((x, k) => (
              <group key={x} position={[x, 1.15, 0.12]} rotation={[0.5 + k * 0.05, (k - 1) * 0.25, 0]}>
                <mesh position={[0, 0.16, 0]}><cylinderGeometry args={[0.012, 0.012, 0.32, 8]} /><meshStandardMaterial color="#1a1a1a" roughness={0.5} /></mesh>
                <mesh position={[0, 0.34, 0]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color="#2a2a2a" roughness={0.8} /></mesh>
              </group>
            ))}
          </group>
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          <mesh position={[-0.6, 1.55, -2.97]}><planeGeometry args={[2.0, 1.5]} /><meshStandardMaterial map={map} roughness={0.9} /></mesh>
          <Figure clip="Idle_Loop" position={[-0.4, 0, -1.9]} rotationY={Math.PI + 0.1} build={AGENT_2013} glasses={false} />
        </group>
      ) : null}
    </group>
  );
};

export const InsertCaseRoom009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [1.6, 1.4, 1.4], target: [-1.4, 1.05, -2.8], fov: 42 }, { pos: [1.45, 1.38, 1.25], target: [-1.4, 1.05, -2.8], fov: 41.5 }],
    b: [{ pos: [0.6, 1.25, -0.4], target: [-0.05, 0.86, -1.7], fov: 40 }, { pos: [0.55, 1.23, -0.5], target: [-0.05, 0.86, -1.7], fov: 39.5 }],
    c: [{ pos: [0.9, 1.45, 1.6], target: [0, 1.2, -2.2], fov: 38 }, { pos: [0.85, 1.44, 1.45], target: [0, 1.2, -2.2], fov: 37.5 }],
    d: [{ pos: [1.2, 1.55, 1.9], target: [-0.6, 1.45, -3], fov: 40 }, { pos: [1.1, 1.54, 1.75], target: [-0.6, 1.45, -3], fov: 39.5 }],
  };
  const [from, to] = useCamPair(cams, variant, "a");
  return (
    <Stage fog={0.008} exposure={1.0} bloom={0} bg="#9aa0a4" hemi={["#eef0f2", "#4a4a48", 0.9]}>
      <Cam006 from={from} to={to} near={0.03} far={40} />
      <CaseOffice variant={variant} />
    </Stage>
  );
};

/* ---------- letter_desk：1994年の事務所の机（2026-12-01） ---------- */

/** タイプで打った手紙（読めない灰色の線だけ） */
const letterTex = () =>
  canvasTex("letter009", 256, 340, (c) => {
    c.fillStyle = "#f1eee6"; c.fillRect(0, 0, 256, 340);
    c.fillStyle = "rgba(60,60,60,0.55)";
    let y = 40;
    for (let k = 0; k < 16; k++) {
      const w = k === 0 ? 90 : k % 5 === 4 ? 120 : 176 - (k % 3) * 14;
      c.fillRect(36, y, w, 5);
      y += k === 0 ? 22 : 14;
    }
  });
/** 封筒（白。ふたの V の線だけ） */
const envelopeTex = () =>
  canvasTex("envelope009", 256, 128, (c) => {
    c.fillStyle = "#eeebe2"; c.fillRect(0, 0, 256, 128);
    c.strokeStyle = "rgba(120,110,95,0.5)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(4, 4); c.lineTo(128, 70); c.lineTo(252, 4); c.stroke();
  });
/** 新聞（題字なし。段組みの灰色の線と、数字の並ぶ表の欄） */
const newsTex = () =>
  canvasTex("news009", 512, 360, (c) => {
    c.fillStyle = "#e4dfd2"; c.fillRect(0, 0, 512, 360);
    c.fillStyle = "rgba(70,70,70,0.5)";
    for (let col = 0; col < 3; col++) {
      for (let k = 0; k < 26; k++) c.fillRect(20 + col * 128, 24 + k * 12, 104 - (k % 4) * 6, 4);
    }
    // 右の列：数字の並ぶ表（短い線を2列に）
    c.fillStyle = "rgba(55,55,55,0.6)";
    for (let k = 0; k < 24; k++) { c.fillRect(404, 24 + k * 13, 40, 5); c.fillRect(456, 24 + k * 13, 34, 5); }
  });

const Lamp: React.FC<{ position: V3; on: number }> = ({ position, on }) => (
  <group position={position}>
    <mesh position={[0, 0.015, 0]}><cylinderGeometry args={[0.09, 0.1, 0.03, 20]} /><meshStandardMaterial color="#2a2a28" roughness={0.5} /></mesh>
    <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.012, 0.012, 0.38, 10]} /><meshStandardMaterial color="#2a2a28" roughness={0.5} /></mesh>
    <mesh position={[0.05, 0.4, 0.06]} rotation={[0.5, 0, -0.3]}><coneGeometry args={[0.11, 0.16, 20, 1, true]} /><meshStandardMaterial color="#2d4a3a" roughness={0.5} side={THREE.DoubleSide} /></mesh>
    {on > 0 ? <pointLight position={[0.1, 0.28, 0.14]} intensity={2.6 * on} distance={2.4} color="#ffd9a8" /> : null}
  </group>
);

const LetterDesk: React.FC<{ variant: string }> = ({ variant }) => {
  const night = variant === "a" || variant === "c" || variant === "e";
  const letter = letterTex();
  const env = envelopeTex();
  const news = newsTex();
  const top = 0.762;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[6, 5]} /><meshStandardMaterial color="#3e352c" roughness={0.85} /></mesh>
      <mesh position={[0, 1.4, -1.2]}><planeGeometry args={[6, 2.8]} /><meshStandardMaterial color={night ? "#6e665a" : "#a8a090"} roughness={0.9} /></mesh>
      {/* 左の窓（昼・朝は外の光） */}
      <group position={[-1.6, 1.55, -1.18]}>
        <mesh><planeGeometry args={[1.0, 1.2]} /><meshStandardMaterial color="#000" emissive={night ? "#2a3446" : "#dfe6ea"} emissiveIntensity={night ? 0.4 : 0.9} /></mesh>
        <mesh position={[0, 0, 0.01]}><boxGeometry args={[0.05, 1.2, 0.02]} /><meshStandardMaterial color="#4a3a2a" /></mesh>
      </group>
      {night ? null : <directionalLight position={[-2, 3, 1]} intensity={1.2} color="#fff4e4" />}
      <Desk position={[0, 0, -0.5]} w={1.5} />
      <Lamp position={[0.5, top, -0.7]} on={variant === "a" || variant === "e" ? 1 : variant === "c" ? 0.45 : 0} />
      {/* 手紙と封筒 */}
      {variant === "a" || variant === "e" || variant === "c" ? (
        <group>
          <mesh position={[0.02, top + 0.002, -0.42]} rotation={[-Math.PI / 2, 0, 0.08]}><planeGeometry args={[0.21, 0.28]} /><meshStandardMaterial map={letter} roughness={0.85} /></mesh>
          <mesh position={[-0.28, top + 0.003, -0.5]} rotation={[-Math.PI / 2, 0, -0.15]}><planeGeometry args={[0.24, 0.12]} /><meshStandardMaterial map={env} roughness={0.85} /></mesh>
          {variant === "c" ? (
            <mesh position={[-0.26, top + 0.006, -0.33]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.24, 0.12]} /><meshStandardMaterial map={env} roughness={0.85} /></mesh>
          ) : null}
        </group>
      ) : null}
      {/* 広げた新聞 */}
      {variant === "b" ? (
        <mesh position={[0, top + 0.002, -0.45]} rotation={[-Math.PI / 2, 0, 0.04]}><planeGeometry args={[0.6, 0.42]} /><meshStandardMaterial map={news} roughness={0.9} /></mesh>
      ) : null}
      {/* 朝：たたんだ新聞とコーヒーカップ */}
      {variant === "d" ? (
        <group>
          <mesh position={[-0.05, top + 0.012, -0.45]} rotation={[0, 0.15, 0]}><boxGeometry args={[0.3, 0.02, 0.42]} /><meshStandardMaterial color="#ddd8cb" roughness={0.9} /></mesh>
          <mesh position={[-0.05, top + 0.0225, -0.45]} rotation={[-Math.PI / 2, 0, 0.15]}><planeGeometry args={[0.29, 0.41]} /><meshStandardMaterial map={news} roughness={0.9} /></mesh>
          <mesh position={[0.32, top + 0.05, -0.35]}><cylinderGeometry args={[0.04, 0.035, 0.1, 20]} /><meshStandardMaterial color="#e8e4da" roughness={0.4} /></mesh>
          <mesh position={[0.365, top + 0.05, -0.35]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.022, 0.006, 8, 16]} /><meshStandardMaterial color="#e8e4da" roughness={0.4} /></mesh>
        </group>
      ) : null}
    </group>
  );
};

export const InsertLetterDesk009: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    a: [{ pos: [0.75, 1.35, 0.75], target: [-0.05, 0.76, -0.45], fov: 40 }, { pos: [0.7, 1.33, 0.68], target: [-0.05, 0.76, -0.45], fov: 39.6 }],
    b: [{ pos: [0.12, 1.2, -0.05], target: [0.05, 0.76, -0.45], fov: 40 }, { pos: [0.12, 1.2, -0.05], target: [0.05, 0.76, -0.45], fov: 40 }],
    c: [{ pos: [0.75, 1.35, 0.75], target: [-0.1, 0.76, -0.42], fov: 40 }, { pos: [0.72, 1.34, 0.7], target: [-0.1, 0.76, -0.42], fov: 39.8 }],
    d: [{ pos: [-0.85, 1.3, 0.55], target: [0.05, 0.76, -0.45], fov: 40 }, { pos: [-0.8, 1.29, 0.5], target: [0.05, 0.76, -0.45], fov: 39.7 }],
    e: [{ pos: [0.06, 1.12, -0.2], target: [0.02, 0.76, -0.42], fov: 38 }, { pos: [0.06, 1.12, -0.2], target: [0.02, 0.76, -0.42], fov: 38 }],
  };
  const [from, to] = useCamPair(cams, variant, "a");
  const night = variant === "a" || variant === "c" || variant === "e";
  return (
    <Stage fog={0.01} exposure={night ? 1.3 : 1.0} bloom={0} bg={night ? "#0c0b0a" : "#bdb7aa"} hemi={night ? ["#8a8070", "#1e1a14", 0.55] : ["#fff4e4", "#5a4a3a", 1.0]}>
      <Cam006 from={from} to={to} near={0.02} far={30} />
      <LetterDesk variant={variant} />
    </Stage>
  );
};
