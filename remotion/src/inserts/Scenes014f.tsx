/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）のイメージ映像（6）：捜査と弁護士の事務所の室内。
 * 一覧と角度は episodes/014-dunbar/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *
 *   fbi_office_la（1997〜2001年の FBI のロサンゼルスの事務所。高い階の、北の壁が横に長い窓の部屋。低い仕切りの机の島。013 の fbi_office_97 と別の部屋・別の角度）
 *     a 1997年秋の昼、机でファイルを読む捜査官の後ろ姿（肩越し。ブラウン管のパソコンとコード付きの電話、窓の外は昼の街）
 *     c 証拠の棚：箱の上の、かけらを入れた透明の小さな袋と、読めない線の札（人物なし）
 *     d 1999年の夜、窓辺の机で受話器を耳に当てて立つ捜査官の後ろ姿（窓の外は夜の街の灯り）
 *     e 窓のない聴取の部屋：机の録音機とメモ帳、向かい合う2つの椅子（人物なし。塗った漆喰の壁と木の腰板。ブロックの目地は描かない）
 *     f 机の上の電卓と銀行の明細の束、蛍光ペンを持つ手元（横から。手は画面の小さな一部）
 *     g 2001年の夕方、窓辺の机に積んだファイルの箱と、壁の地図の前に立つ捜査官の遠い後ろ姿
 *   fbi_lab_97（1997年の FBI の研究所。白い壁と黒い天板の実験台）
 *     a ライトボックスの上のかけらと拡大鏡のついた灯り、見本の部品の箱。白衣の検査官の後ろ姿
 *     b ライトボックスの上で、かけらと割れていない見本のレンズを並べる手元（手は画面の端）
 *   law_office_97（1997年の弁護士事務所。木の机、ブラウン管のパソコン、法律書の棚、無地の額。文字・名前なし）
 *     a 昼の机と、閉じた小切手帳  b 開いた小切手帳に書く手元（スーツの袖）  c 夜、輪ゴムでまとめた小切手の束と封筒、卓上の灯り
 *     d 夜、片付けた机と閉じた小切手帳、ファイルの箱の上の消えた灯り  e 段ボールの箱に詰めたファイルと小切手帳、空になった棚
 *   case_files_03 a（ふたを閉めた箱の列と、判決の紙の束を大きなクリップで留めたもの。夕方の窓の光。013 の case_boxes と別の作り）
 *
 * 記章・紋章・会社名・読める文字・数字は描かない（紙は読めない線）。赤い光は使わない（かけらは光らせない）。
 * チラつき対策：カメラは止める。窓の桟は太く少なく、ブラインドは描かない。壁は塗った平らな面。細い棒は太めに。ブルームは使わない。
 */
import React, { useMemo } from "react";
import { random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { CamKey, SceneProps, Stage } from "./Inserts";
import { AGENT_97, AGENT_97B } from "./People013";
import { LAB_97 } from "./People014";
import { bokehTexture, CeilingLights, FileBox, FilingCabinet } from "./Props003";
import { OfficeChair90 as OfficeChair } from "../lib/props/Chairs90";
import { Forearm } from "./Scenes011b";
import {
  carpetTex, Computer97, DESK_TOP, DeskLamp, DocStack, FolderPile, formTex, legalTex, listTex, Pencil, PHONE_ARM, Phone97, PrintCalc, Recorder97, rep, SteelDesk, typedTex,
} from "./Scenes013b";
import { EvidenceBag014, LensShards014, lensTex } from "./Scenes014a";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";

type V3 = [number, number, number];
type Pose = Record<string, [number, number, number]>;

/** 座る人物は、椅子の位置から向いている方へ 0.3m（013 と同じ） */
const seat = (x: number, z: number, rotY: number): V3 => [x + 0.3 * Math.sin(rotY), 0, z + 0.3 * Math.cos(rotY)];
/** 座って机の上のファイルに目を落とす：背を少し前へ、両腕を机の上へ */
const READ_SEATED: Pose = {
  "DEF-spine002": [0.12, 0, 0],
  "DEF-neck": [0.14, 0, 0],
  "DEF-upper_armL": [0.4, 0, -0.08],
  "DEF-forearmL": [0.55, 0, 0],
  "DEF-upper_armR": [0.4, 0, 0.08],
  "DEF-forearmR": [0.55, 0, 0],
};
/** 台に向かって少し前かがみになり、両手を台の上の物へ下ろす（003 の研究所と同じ形） */
const BENCH_WORK: Pose = {
  "DEF-spine002": [0.22, 0, 0],
  "DEF-neck": [0.3, 0, 0],
  "DEF-upper_armL": [0.38, 0, -0.12],
  "DEF-forearmL": [1.05, 0, 0],
  "DEF-upper_armR": [0.38, 0, 0.12],
  "DEF-forearmR": [1.05, 0, 0],
};
/** 2001年の捜査官（013 の AGENT_97 と見分けがつくよう、灰色がかった茶の上着） */
const AGENT_01: Build = { outfit: "props/outfit_suit.glb", shoulder: 0.92, width: 1.04, jacket: "#35373d", trousers: "#2c2e33", shoes: "#141210", skin: "#16110e", hair: "#3a2c20", suit: { shirt: "#d6d2c6", tie: "#5a3a34", lapel: "#3c3e44" } };

/* ---------- 質感（文字は描かない） ---------- */

/** 高い階の窓から見たロサンゼルスの街（昼・夕方・夜）。空、遠くの丘、見下ろす街区（通りの格子と屋根、木立）、地平線の高いビルの影。地名・看板・文字なし。
 *  地平線は上から55%（窓の帯の真ん中より少し上）。通りは地平線の真ん中に向かって集まる */
const laViewTex = (kind: "day" | "dusk" | "night") =>
  canvasTex(`laview014b-${kind}`, 1536, 320, (c) => {
    const W = 1536, H = 320, hz = Math.round(H * 0.42), vpX = W * 0.55;
    const sky = c.createLinearGradient(0, 0, 0, hz);
    if (kind === "day") { sky.addColorStop(0, "#8fb0cc"); sky.addColorStop(1, "#dcdcd0"); }
    else if (kind === "dusk") { sky.addColorStop(0, "#5c6a96"); sky.addColorStop(0.6, "#d89a78"); sky.addColorStop(1, "#f0c28c"); }
    else { sky.addColorStop(0, "#080c18"); sky.addColorStop(1, "#262636"); }
    c.fillStyle = sky; c.fillRect(0, 0, W, hz + 2);
    // 遠くの丘（なだらかな稜線を2重に）
    const hill = (tone: string, base: number, amp: number, seed: string) => {
      c.fillStyle = tone; c.beginPath(); c.moveTo(0, hz + 2);
      for (let x = 0; x <= W; x += 24) c.lineTo(x, base - amp * (0.5 + 0.5 * Math.sin(x / 230 + random(`${seed}a`) * 6)) - amp * 0.35 * Math.sin(x / 83 + random(`${seed}b`) * 6));
      c.lineTo(W, hz + 2); c.closePath(); c.fill();
    };
    hill(kind === "night" ? "#141722" : kind === "dusk" ? "#8a7a8c" : "#a8b2b8", hz - 4, 30, "h1");
    hill(kind === "night" ? "#0e1018" : kind === "dusk" ? "#6c6074" : "#98a29c", hz + 1, 14, "h2");
    // 地面（街のすき間の色）
    const ground = c.createLinearGradient(0, hz, 0, H);
    ground.addColorStop(0, kind === "night" ? "#0a0b10" : kind === "dusk" ? "#6e5e5a" : "#9c968a");
    ground.addColorStop(1, kind === "night" ? "#06070a" : kind === "dusk" ? "#4a3e3c" : "#7a766c");
    c.fillStyle = ground; c.fillRect(0, hz, W, H - hz);
    // 通りの格子：横の通りは手前ほど間が広く、縦の通りは地平線の一点に集まる
    const N = 16, K = 64;
    const ys = Array.from({ length: N + 1 }, (_, r) => hz + 2 + (H - hz) * Math.pow(r / N, 1.8));
    const xAt = (k: number, y: number) => vpX + ((k - K / 2) * (W * 3.2 / K)) * ((y - hz) / (H - hz));
    const roofs = kind === "night" ? ["#15161c", "#1a1b22", "#121318", "#1c1c20"]
      : kind === "dusk" ? ["#8a7470", "#a08a7c", "#6e5c5c", "#b49680", "#7c6a6e"]
      : ["#c8c4b8", "#b8b2a4", "#dad6cc", "#a89a88", "#b67a5c", "#9ea2a2"];
    for (let r = 0; r < N; r++) {
      const y0 = ys[r], y1 = ys[r + 1], hgt = y1 - y0;
      for (let k = 0; k < K; k++) {
        const xa0 = xAt(k, y0), xa1 = xAt(k + 1, y0), xb0 = xAt(k, y1), xb1 = xAt(k + 1, y1);
        if (Math.max(xa1, xb1) < 0 || Math.min(xa0, xb0) > W) continue;
        const g = 0.12; // 通りの幅（区画に対する割合）
        // 区画の中の屋根（2〜4つ）
        const n = 2 + Math.floor(random(`rn${r}${k}`) * 3);
        for (let q = 0; q < n; q++) {
          const u0 = g + (q / n) * (1 - 2 * g), u1 = g + ((q + 0.8) / n) * (1 - 2 * g);
          const v0 = g + random(`rv${r}${k}${q}`) * 0.15, v1 = 1 - g - random(`rw${r}${k}${q}`) * 0.2;
          const pt = (u: number, v: number): [number, number] => { const ya = y0 + hgt * v; const xl = xAt(k, ya), xr = xAt(k + 1, ya); return [xl + (xr - xl) * u, ya]; };
          const p = [pt(u0, v0), pt(u1, v0), pt(u1, v1), pt(u0, v1)];
          c.fillStyle = roofs[Math.floor(random(`rc${r}${k}${q}`) * roofs.length)];
          c.beginPath(); c.moveTo(...p[0]); p.slice(1).forEach((pp) => c.lineTo(...pp)); c.closePath(); c.fill();
        }
        // 木立（濃い緑の丸）
        if (random(`tr${r}${k}`) < 0.55) {
          const cx = (xa0 + xb1) / 2 + (random(`tx${r}${k}`) - 0.5) * (xb1 - xb0) * 0.6, cy = y0 + hgt * (0.2 + random(`ty${r}${k}`) * 0.6);
          c.fillStyle = kind === "night" ? "#0a0c0c" : kind === "dusk" ? "#4a4a3c" : "#5a6a46";
          c.beginPath(); c.arc(cx, cy, Math.max(1, hgt * 0.22), 0, Math.PI * 2); c.fill();
        }
      }
    }
    // 地平線の高いビルの影（ただの四角。実在の形に似せない）
    for (let i = 0; i < 11; i++) {
      const x = 260 + i * 17 + random(`tx${i}`) * 8, h = 12 + random(`th${i}`) * 30, w = 9 + random(`tw${i}`) * 9;
      c.fillStyle = kind === "night" ? "#181a24" : kind === "dusk" ? "#6a5c68" : "#a4aab0";
      c.fillRect(x, hz - h + 3, w, h);
    }
    // 夜の灯り（通りに沿った街灯の点と、窓の明かり）
    if (kind === "night") {
      const lamp = (x: number, y: number, rr: number, a: number, col: string) => { c.fillStyle = `rgba(${col},${a})`; c.beginPath(); c.arc(x, y, rr, 0, Math.PI * 2); c.fill(); };
      for (let r = 1; r < N; r++) {
        const y = ys[r], rr = 0.6 + ((y - hz) / (H - hz)) * 2.2;
        for (let x = 0; x < W; x += 6 + (1 - (y - hz) / (H - hz)) * 4) if (random(`lh${r}${x}`) < 0.7) lamp(x + random(`lj${r}${x}`) * 3, y, rr, 0.45 + random(`la${r}${x}`) * 0.4, "255,200,130");
      }
      for (let k = 0; k <= K; k += 2) for (let r = 1; r < N; r++) {
        const y = (ys[r] + ys[r + 1]) / 2, x = xAt(k, y);
        if (x > 0 && x < W && random(`lv${k}${r}`) < 0.8) lamp(x, y, 0.6 + ((y - hz) / (H - hz)) * 1.8, 0.5, "255,214,160");
      }
      for (let i = 0; i < 500; i++) { const y = hz + Math.pow(random(`wy${i}`), 1.3) * (H - hz); lamp(random(`wx${i}`) * W, y, 0.6, 0.35, ["200,220,255", "255,236,200"][i % 2]); }
      for (let i = 0; i < 11; i++) { const x = 262 + i * 17; for (let k = 0; k < 5; k++) { c.fillStyle = "rgba(255,236,200,0.55)"; c.fillRect(x + 2 + random(`wx${i}${k}`) * 5, hz - 6 - k * 4, 2, 2); } }
    }
  });

/** 仕切りの布（青みがかった灰色の無地。細かい織り目は描かない） */
const PARTITION = "#76808c";

/** 道路地図（道と川と緑地。地名・文字なし。013 の地図と別の形） */
const cityMapTex = () =>
  canvasTex("citymap014", 512, 384, (c) => {
    c.fillStyle = "#ebe6d4"; c.fillRect(0, 0, 512, 384);
    c.fillStyle = "#cfdcb6";
    for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(random(`gm${i}`) * 512, random(`gn${i}`) * 384, 26 + random(`go${i}`) * 40, 16 + random(`gp${i}`) * 24, random(`gq${i}`) * 3, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#a9c6dc"; c.fillRect(0, 330, 512, 54);
    c.strokeStyle = "#cfc8b2"; c.lineWidth = 2;
    for (let x = 12; x < 512; x += 26) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 8, 330); c.stroke(); }
    for (let y = 10; y < 330; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y + 6); c.stroke(); }
    c.strokeStyle = "#e0b45a"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(0, 90); c.bezierCurveTo(160, 120, 300, 60, 512, 110); c.stroke();
    c.beginPath(); c.moveTo(220, 0); c.bezierCurveTo(240, 140, 200, 240, 260, 330); c.stroke();
    c.strokeStyle = "#8aaed0"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(380, 0); c.bezierCurveTo(360, 120, 420, 220, 400, 330); c.stroke();
    c.strokeStyle = "rgba(60,60,60,0.35)"; c.lineWidth = 3; c.strokeRect(4, 4, 504, 376);
  });

/** 小切手の紙（淡い青緑の地に細い地紋、濃い縁、罫と読めない線、下の端に小さな四角の列。数字・名前・銀行名は描かない） */
const checkTex = (seed: number, written = false) =>
  canvasTex(`check014b-${seed}-${written ? 1 : 0}`, 320, 140, (c) => {
    const g = c.createLinearGradient(0, 0, 320, 140);
    g.addColorStop(0, "#bcd6c8"); g.addColorStop(1, "#a8c8bc");
    c.fillStyle = g; c.fillRect(0, 0, 320, 140);
    for (let i = 0; i < 36; i++) { c.strokeStyle = "rgba(90,140,125,0.22)"; c.lineWidth = 1; c.beginPath(); c.moveTo(0, i * 4); c.bezierCurveTo(80, i * 4 - 6, 240, i * 4 + 6, 320, i * 4); c.stroke(); }
    c.strokeStyle = "rgba(40,80,70,0.7)"; c.lineWidth = 4; c.strokeRect(3, 3, 314, 134);
    c.fillStyle = "rgba(30,50,55,0.6)";
    c.fillRect(14, 14, 70, 4); c.fillRect(14, 22, 50, 3);
    c.fillRect(20, 60, 190, 1.5); c.fillRect(232, 58, 70, 1.5); c.fillRect(20, 86, 260, 1.5); c.fillRect(190, 116, 110, 1.5);
    c.strokeStyle = "rgba(30,50,55,0.6)"; c.lineWidth = 1.5; c.strokeRect(226, 44, 80, 18);
    c.fillStyle = "rgba(20,30,30,0.6)"; for (let x = 16; x < 200; x += 9) c.fillRect(x, 126, 5, 7);
    if (written) {
      c.strokeStyle = "rgba(20,30,80,0.85)"; c.lineWidth = 2.4;
      for (const [x0, x1, y] of [[34, 180, 55], [240, 296, 53], [34, 230, 81], [196, 290, 111]] as [number, number, number][]) {
        c.beginPath(); c.moveTo(x0, y);
        for (let x = x0; x < x1; x += 7) c.lineTo(x, y + (random(`cw${seed}${y}${x}`) - 0.5) * 7);
        c.stroke();
      }
    }
  });

/** 給料の税の書類（米国の W-2 に似た格子の書式：左右2列の枠と、上の細い帯。文字・数字・名前は描かない。2026-12-01 checks） */
const wageFormTex = (seed: number) =>
  canvasTex(`wage014-${seed}`, 256, 200, (c) => {
    c.fillStyle = "#f2efe6"; c.fillRect(0, 0, 256, 200);
    c.strokeStyle = "rgba(40,60,90,0.75)"; c.lineWidth = 1.6;
    c.strokeRect(6, 6, 244, 188);
    c.fillStyle = "rgba(40,60,90,0.65)"; c.fillRect(6, 6, 244, 10);
    // 左の列：大きな枠3つ、右の列：小さな枠の格子（4段×2）
    for (const [y, h] of [[22, 34], [60, 50], [114, 74]] as [number, number][]) c.strokeRect(10, y, 120, h);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) c.strokeRect(136 + k * 57, 22 + r * 28, 55, 26);
    // 打ち込まれた読めない線（タイプの文字の代わり）
    c.fillStyle = "rgba(20,20,20,0.7)";
    for (let r = 0; r < 6; r++) for (let k = 0; k < 2; k++) if (random(`wf${seed}${r}${k}`) < 0.8) c.fillRect(142 + k * 57, 38 + r * 28, 20 + random(`wl${seed}${r}${k}`) * 22, 3);
    for (const y of [36, 76, 86, 130, 140, 150]) c.fillRect(16, y, 50 + random(`wy${seed}${y}`) * 50, 3);
  });

/** 1990年代の事務用の電動タイプライター（明るい灰色の丸みのある本体、黒いローラー、紙を1枚挟む）。前は +z */
const ElectricTypewriter014: React.FC<{ position: V3; rotY?: number; paper: THREE.Texture }> = ({ position, rotY = 0, paper }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b9b5aa", roughness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.06, 0]} material={body} castShadow receiveShadow><boxGeometry args={[0.52, 0.12, 0.4]} /></mesh>
      <mesh position={[0, 0.13, -0.1]} material={body} castShadow><boxGeometry args={[0.52, 0.06, 0.2]} /></mesh>
      {/* 鍵盤（前の斜めの面に、暗い色の帯4段） */}
      <mesh position={[0, 0.125, 0.1]} rotation={[-0.25, 0, 0]} material={body}><boxGeometry args={[0.5, 0.02, 0.2]} /></mesh>
      {[0, 1, 2, 3].map((k) => <mesh key={k} position={[0, 0.14 - k * 0.012, 0.04 + k * 0.042]} rotation={[-0.25, 0, 0]}><boxGeometry args={[0.38 - k * 0.02, 0.012, 0.03]} /><meshStandardMaterial color="#3a3a3c" roughness={0.5} /></mesh>)}
      {/* ローラーと、挟んだ紙（後ろへ立てる） */}
      <mesh position={[0, 0.18, -0.15]} rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.035, 0.035, 0.5, 18]} /><meshStandardMaterial color="#1a1a1a" roughness={0.6} /></mesh>
      <mesh position={[0, 0.3, -0.19]} rotation={[-0.32, 0, 0]}><planeGeometry args={[0.216, 0.17]} /><meshStandardMaterial map={paper} roughness={0.92} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** 銀行の明細（表の罫と読めない線。何行かに黄色の蛍光ペンの印） */
const statementTex = () =>
  canvasTex("stmt014", 256, 330, (c) => {
    c.fillStyle = "#f1eee4"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "rgba(30,30,30,0.7)"; c.fillRect(20, 18, 100, 6); c.fillRect(170, 18, 66, 4);
    c.fillStyle = "rgba(40,40,40,0.35)"; c.fillRect(16, 42, 224, 2);
    for (let r = 0; r < 24; r++) {
      const y = 52 + r * 11;
      if (r === 4 || r === 9 || r === 10 || r === 17) { c.fillStyle = "rgba(240,224,60,0.75)"; c.fillRect(16, y - 4, 224, 10); }
      c.fillStyle = "rgba(30,30,30,0.55)";
      c.fillRect(20, y, 24, 2.5); c.fillRect(54, y, 60 + random(`sm${r}`) * 60, 2.5); c.fillRect(200 - random(`sa${r}`) * 14, y, 28 + random(`sa${r}`) * 14, 2.5);
    }
  });

/** 白い封筒（無地。宛名・切手は描かない） */
const envelopeTex = () =>
  canvasTex("env014", 256, 112, (c) => {
    c.fillStyle = "#ece8de"; c.fillRect(0, 0, 256, 112);
    c.strokeStyle = "rgba(120,110,90,0.25)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 60); c.lineTo(256, 0); c.stroke();
  });

/** 法律書の背（色の違う背の並び。文字は描かず、金の帯の線だけ） */
const booksTex = (seed: number) =>
  canvasTex(`books014-${seed}`, 512, 128, (c) => {
    c.fillStyle = "#2a1e16"; c.fillRect(0, 0, 512, 128);
    let x = 0;
    const cols = ["#6e2a26", "#2a3a5a", "#3a4a2e", "#5a3a22", "#7a6a4a", "#2e2a2a", "#6a5030"];
    while (x < 512) {
      const w = 10 + random(`bw${seed}${x}`) * 12, h = 92 + random(`bh${seed}${x}`) * 30;
      c.fillStyle = cols[Math.floor(random(`bc${seed}${x}`) * cols.length)];
      c.fillRect(x, 128 - h, w - 1, h);
      c.fillStyle = "rgba(210,180,110,0.55)"; c.fillRect(x + 1, 128 - h + 12, w - 3, 2); c.fillRect(x + 1, 128 - h + 30, w - 3, 2);
      x += w;
    }
  });

/* ---------- 部品 ---------- */

/** 低い仕切り（布張り、高さ h、上にアルミの縁）。長さは x の向き。rotY で向きを変える */
const Partition014: React.FC<{ position: V3; len: number; h?: number; rotY?: number }> = ({ position, len, h = 1.25, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[len, h, 0.06]} /><meshStandardMaterial color={PARTITION} roughness={0.95} /></mesh>
    <mesh position={[0, h + 0.012, 0]}><boxGeometry args={[len + 0.02, 0.025, 0.07]} /><meshStandardMaterial color="#a6a8a6" roughness={0.4} metalness={0.5} /></mesh>
  </group>
);

/** 開いたファイル（マニラの表紙を左右に開き、タイプ打ちの紙） */
const OpenFile014: React.FC<{ position: V3; rotY?: number; seed: number }> = ({ position, rotY = 0, seed }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.122, 0.002, 0]} receiveShadow><boxGeometry args={[0.24, 0.003, 0.31]} /><meshStandardMaterial color="#cdb27e" roughness={0.9} /></mesh>
    ))}
    <mesh position={[0.122, 0.009, 0]} castShadow receiveShadow><boxGeometry args={[0.215, 0.012, 0.28]} /><meshStandardMaterial color="#e6dfcd" roughness={0.95} /></mesh>
    <mesh position={[0.122, 0.0156, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.215, 0.28]} /><meshStandardMaterial map={typedTex(60 + seed)} roughness={0.95} /></mesh>
    <mesh position={[-0.122, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0.02]}><planeGeometry args={[0.215, 0.28]} /><meshStandardMaterial map={typedTex(70 + seed)} roughness={0.95} /></mesh>
  </group>
);

/** 蛍光ペン（黄色の太い軸と、黒いキャップ） */
const Highlighter014: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.0085, 0.0085, 0.12, 12]} /><meshStandardMaterial color="#e6d23a" roughness={0.45} /></mesh>
    <mesh position={[0.07, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.009, 0.009, 0.035, 12]} /><meshStandardMaterial color="#2a2a2a" roughness={0.5} /></mesh>
  </group>
);

/** 金属の棚（4段）。前は +z */
const SteelShelf014: React.FC<{ position: V3; rotY?: number; w?: number; ys?: number[] }> = ({ position, rotY = 0, w = 1.8, ys = [0.06, 0.5, 0.94, 1.38, 1.82] }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a7d80", roughness: 0.5, metalness: 0.4 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {ys.map((y) => <mesh key={y} position={[0, y, 0]} material={m} receiveShadow castShadow><boxGeometry args={[w, 0.03, 0.46]} /></mesh>)}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.02), ys[ys.length - 1] / 2, sz * 0.21]} material={m}><boxGeometry args={[0.04, ys[ys.length - 1] + 0.04, 0.04]} /></mesh>))}
    </group>
  );
};

/** 証拠の札（白い厚紙に、読めない線。ひもは描かない） */
const Tag014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const tex = useMemo(() => canvasTex("tag014", 128, 64, (c) => {
    c.fillStyle = "#f2efe6"; c.fillRect(0, 0, 128, 64);
    c.fillStyle = "rgba(30,30,60,0.6)"; c.fillRect(10, 10, 60, 4);
    c.fillStyle = "rgba(30,30,30,0.4)"; for (let y = 24; y < 58; y += 9) c.fillRect(10, y, 80 + random(`tg${y}`) * 30, 2);
    c.fillStyle = "#b8b2a4"; c.beginPath(); c.arc(116, 32, 5, 0, Math.PI * 2); c.fill();
  }), []);
  return <mesh position={position} rotation={[-Math.PI / 2, 0, rotY]}><planeGeometry args={[0.13, 0.065]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>;
};

/* ---------- fbi_office_la：FBI のロサンゼルスの事務所 ---------- */

/** 事務所の部屋（x -6〜6、z -5〜5、高さ 2.75）。北の壁（z=-5）は腰から上が横に長い窓（太い縦の桟が 2.4m おき）。
 *  view は窓の外の街（昼・夕方・夜）。lights は天井の蛍光灯 */
const LaOffice014: React.FC<{ view: "day" | "dusk" | "night"; lights: number }> = ({ view, lights }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(carpetTex(), 12, 10), color: "#9aa0a8", roughness: 1 }), []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4cfc2", roughness: 0.92 }), []);
  const ceil = useMemo(() => new THREE.MeshStandardMaterial({ color: "#dcd8ce", roughness: 1 }), []);
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a4c4e", roughness: 0.5, metalness: 0.4 }), []);
  const tex = laViewTex(view);
  const SILL = 0.95, HEAD = 2.35;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[12, 10]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.75, 0]} material={ceil}><planeGeometry args={[12, 10]} /></mesh>
      {/* 南・東・西の壁 */}
      <mesh position={[0, 1.375, 5]} rotation={[0, Math.PI, 0]} material={wall}><planeGeometry args={[12, 2.75]} /></mesh>
      <mesh position={[6, 1.375, 0]} rotation={[0, -Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[10, 2.75]} /></mesh>
      <mesh position={[-6, 1.375, 0]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[10, 2.75]} /></mesh>
      {/* 北の壁：腰壁と、窓の上の壁 */}
      <mesh position={[0, SILL / 2, -5]} material={wall} receiveShadow><planeGeometry args={[12, SILL]} /></mesh>
      <mesh position={[0, (HEAD + 2.75) / 2, -5]} material={wall}><planeGeometry args={[12, 2.75 - HEAD]} /></mesh>
      {/* 窓の外の街（窓から 0.9m 外に、大きめの面で） */}
      <mesh position={[0, 1.6, -5.9]}>
        <planeGeometry args={[18, 3.4]} />
        <meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={view === "night" ? 0.95 : view === "dusk" ? 1.05 : 1.0} roughness={1} />
      </mesh>
      {/* 窓の枠（太い縦の桟は 2.4m おき、横は上下だけ）と窓台 */}
      {[-6, -3.6, -1.2, 1.2, 3.6, 6].map((x) => <mesh key={x} position={[x, (SILL + HEAD) / 2, -5.0]} material={frame}><boxGeometry args={[0.1, HEAD - SILL, 0.1]} /></mesh>)}
      {[SILL, HEAD].map((y) => <mesh key={y} position={[0, y, -5.0]} material={frame}><boxGeometry args={[12, 0.08, 0.1]} /></mesh>)}
      <mesh position={[0, SILL - 0.02, -4.88]} receiveShadow><boxGeometry args={[12, 0.04, 0.26]} /><meshStandardMaterial color="#bdb6a6" roughness={0.7} /></mesh>
      {/* 窓の下の暖房の箱 */}
      <mesh position={[0, 0.32, -4.88]} receiveShadow><boxGeometry args={[12, 0.6, 0.2]} /><meshStandardMaterial color="#c4bfb2" roughness={0.6} metalness={0.2} /></mesh>
      <CeilingLights y={2.74} xs={[-3.6, 0, 3.6]} zs={[-2.6, 0.6, 3.4]} w={0.6} d={1.2} glow={0.9 * lights} />
      {lights > 0.2 ? [[-3.6, -2.6], [3.6, -2.6], [0, 0.6], [-3.6, 3.4], [3.6, 3.4]].map(([x, z], k) => <pointLight key={k} position={[x, 2.4, z]} intensity={6 * lights} distance={9} decay={1.6} color="#eef2e8" />) : null}
    </group>
  );
};

/** 机の島：机（使う人の側が +z）と、机の前（-z の側）と横の低い仕切り。ほかの物は場面ごとに */
const Pod014: React.FC<{ position: V3; rotY?: number; side?: boolean }> = ({ position, rotY = 0, side = true }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <SteelDesk position={[0, 0, 0]} w={1.6} />
    <Partition014 position={[0, 0, -0.45]} len={1.8} />
    {side ? <Partition014 position={[-0.9, 0, 0.0]} len={0.9} rotY={Math.PI / 2} /> : null}
  </group>
);

/** ふつうの机の島の一式（パソコン・電話・紙・椅子） */
const PodDesk014: React.FC<{ position: V3; seed: number; rotY?: number; chair?: boolean }> = ({ position, seed, rotY = 0, chair = true }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <Pod014 position={[0, 0, 0]} />
    <Computer97 position={[-0.42, DESK_TOP, -0.12]} rotY={0.12} glow={random(`pg${seed}`) < 0.5 ? 0.4 : 0} />
    <Phone97 position={[0.5, DESK_TOP, -0.12]} rotY={-0.35} />
    <DocStack position={[0.2, DESK_TOP, 0.12]} rotY={(random(`pr${seed}`) - 0.5) * 0.3} tex={typedTex(80 + seed)} h={0.012 + random(`ph${seed}`) * 0.02} />
    <FolderPile position={[0.55, DESK_TOP, 0.2]} rotY={0.2} n={1 + Math.floor(random(`pf${seed}`) * 3)} seed={90 + seed} />
    {chair ? <OfficeChair position={[-0.15, 0, 0.66]} rotY={Math.PI + (random(`pc${seed}`) - 0.5) * 0.5} color="#2e3036" /> : null}
  </group>
);

/** 机の島の並び（窓に向かう2列×3）。skip の机は場面ごとに作る */
const PODS: [number, number][] = [[-3.6, -2.4], [0, -2.4], [3.6, -2.4], [-3.6, 0.8], [0, 0.8], [3.6, 0.8]];

/** 聴取の部屋（窓なし。x -1.7〜1.7、z -1.9〜1.9、高さ 2.6）。漆喰の壁に木の腰板、じゅうたん、天井の照明1つ */
const InterviewRoom014: React.FC = () => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d9d0bc", roughness: 0.95 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5a3c", roughness: 0.6 }), []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(carpetTex(), 4, 4), color: "#8a8478", roughness: 1 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a6c6e", roughness: 0.45, metalness: 0.5 }), []);
  const W = 3.4, D = 3.8, H = 2.6;
  const chair = (x: number, z: number, rotY: number) => (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow><boxGeometry args={[0.44, 0.05, 0.42]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} /></mesh>
      <mesh position={[0, 0.8, -0.2]} rotation={[-0.1, 0, 0]} castShadow><boxGeometry args={[0.42, 0.4, 0.04]} /><meshStandardMaterial color="#3a3c40" roughness={0.6} /></mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.19, 0.23, sz * 0.18]} material={steel}><cylinderGeometry args={[0.014, 0.014, 0.46, 8]} /></mesh>))}
    </group>
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[W, D]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}><planeGeometry args={[W, D]} /><meshStandardMaterial color="#e0dcd2" roughness={1} /></mesh>
      {([[0, -D / 2, 0, W], [0, D / 2, Math.PI, W], [-W / 2, 0, Math.PI / 2, D], [W / 2, 0, -Math.PI / 2, D]] as [number, number, number, number][]).map(([x, z, r, len], k) => (
        <group key={k} position={[x, 0, z]} rotation={[0, r, 0]}>
          <mesh position={[0, H / 2, 0]} material={wall} receiveShadow><planeGeometry args={[len, H]} /></mesh>
          {/* 腰板（木）と笠木 */}
          <mesh position={[0, 0.45, 0.01]} material={wood}><planeGeometry args={[len, 0.9]} /></mesh>
          <mesh position={[0, 0.91, 0.02]} material={wood}><boxGeometry args={[len, 0.05, 0.04]} /></mesh>
        </group>
      ))}
      {/* 扉（奥の壁の左、木の扉と金属の取っ手。小窓なし） */}
      <group position={[-0.9, 0, -D / 2 + 0.02]}>
        <mesh position={[0, 1.05, 0]} castShadow><boxGeometry args={[0.9, 2.1, 0.04]} /><meshStandardMaterial color="#6a4e34" roughness={0.6} /></mesh>
        <mesh position={[0.34, 1.0, 0.04]}><boxGeometry args={[0.04, 0.12, 0.03]} /><meshStandardMaterial color="#b0b2b2" metalness={0.7} roughness={0.3} /></mesh>
      </group>
      {/* 机（木の天板、鉄の脚） */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.04, 0.8]} /><meshStandardMaterial color="#9a7c58" roughness={0.6} /></mesh>
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.6, 0.36, sz * 0.34]} material={steel}><boxGeometry args={[0.04, 0.72, 0.04]} /></mesh>))}
      {chair(0, -0.72, 0)}
      {chair(0.05, 0.75, Math.PI + 0.12)}
      <mesh position={[0, H - 0.01, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[0.6, 1.2]} /><meshStandardMaterial color="#000" emissive="#f1f4ea" emissiveIntensity={0.9} side={THREE.DoubleSide} /></mesh>
      <pointLight position={[0, 2.3, 0]} intensity={7} distance={7} decay={1.6} color="#f2f0e6" />
    </group>
  );
};

export const InsertFbiOfficeLa014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (variant === "e") {
    // 聴取の部屋：部屋の隅の高めから、机の録音機とメモ帳、向かい合う椅子（止める。壁が画面の大部分にならない角度）
    const ce: CamKey = { pos: [1.35, 1.95, 1.55], target: [-0.1, 0.62, -0.15], fov: 46 };
    return (
      <Stage fog={0.01} exposure={1.05} bloom={0} bg="#2a2824" hemi={["#f0ece2", "#4a4238", 0.9]}>
        <Cam006 from={ce} to={ce} near={0.02} far={30} />
        <InterviewRoom014 />
        <Recorder97 position={[-0.12, 0.76, -0.02]} rotY={0.25} t={t} />
        <mesh position={[0.28, 0.762, 0.12]} rotation={[-Math.PI / 2, 0, -0.18]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(21)} roughness={0.95} /></mesh>
        <Pencil position={[0.36, 0.768, 0.26]} rotY={0.6} />
        <mesh position={[-0.42, 0.762, 0.2]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.24, 0.31]} /><meshStandardMaterial color="#cdb27e" roughness={0.9} /></mesh>
      </Stage>
    );
  }
  const cams: Record<string, [CamKey, CamKey]> = {
    // a：机でファイルを読む捜査官（右の後ろの肩越し。窓の外は昼の街。止める）
    a: [{ pos: [1.25, 1.62, -0.35], target: [-0.1, 0.95, -2.9], fov: 44 }, { pos: [1.25, 1.62, -0.35], target: [-0.1, 0.95, -2.9], fov: 44 }],
    // c：東の壁の証拠の棚（箱の上の袋と札に寄る。止める）
    c: [{ pos: [4.6, 1.62, 1.18], target: [5.16, 1.16, 0.6], fov: 36 }, { pos: [4.6, 1.62, 1.18], target: [5.16, 1.16, 0.6], fov: 36 }],
    // d：夜の窓辺の机で電話の受話器を耳に当てる捜査官（後ろから。窓の外は夜の街。止める）
    d: [{ pos: [2.75, 1.6, -0.95], target: [3.75, 1.3, -5.0], fov: 46 }, { pos: [2.75, 1.6, -0.95], target: [3.75, 1.3, -5.0], fov: 46 }],
    // f：机の上の電卓と明細、蛍光ペンを持つ手元（机の左の横から。止める）
    f: [{ pos: [-3.35, 1.42, 1.48], target: [-3.56, 0.68, 0.98], fov: 40 }, { pos: [-3.35, 1.42, 1.48], target: [-3.56, 0.68, 0.98], fov: 40 }],
    // g：夕方の部屋を南西の隅から。窓辺の机のファイルの箱と、東の壁の地図の前に立つ捜査官の遠い後ろ姿（止める）
    g: [{ pos: [-2.6, 1.75, 3.6], target: [3.9, 1.15, -3.2], fov: 46 }, { pos: [-2.6, 1.75, 3.6], target: [3.9, 1.15, -3.2], fov: 46 }],
    // h（2026-12-01 checks）：2000年の夜。東の壁のコルクの板（明細と小切手の写しを留めて糸で結んだ図）と、手前の机（止める）
    h: [{ pos: [2.75, 1.62, 0.55], target: [5.9, 1.35, -0.95], fov: 44 }, { pos: [2.75, 1.62, 0.55], target: [5.9, 1.35, -0.95], fov: 44 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant === "d" || variant === "h";
  const dusk = variant === "g";
  const view = night ? "night" : dusk ? "dusk" : "day";
  // 場面ごとに作る机（PODS の番号）
  const SKIP: Record<string, number[]> = { a: [1], f: [3], d: [2], g: [2], h: [2, 5] };
  const skip = SKIP[variant] ?? [];
  return (
    <Stage fog={0.01} exposure={night ? 1.3 : 1.0} bloom={0} bg={night ? "#0a0c12" : "#b0b0aa"} hemi={night ? ["#5a6680", "#14110e", 0.75] : ["#eef0ea", "#5a5246", dusk ? 0.8 : 0.9]}>
      <Cam006 from={from} to={to} near={0.02} far={80} />
      {/* 窓（北）からの光：昼は白く、夕方は西寄りの低いだいだい */}
      {!night ? (
        <directionalLight position={dusk ? [-10, 3.2, -9] : [3, 9, -12]} intensity={dusk ? 1.5 : 1.4} color={dusk ? "#ffb880" : "#fff4e2"} castShadow
          shadow-mapSize={[2048, 2048]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      ) : null}
      <LaOffice014 view={view} lights={night ? 0 : 1} />
      {PODS.map(([x, z], i) => (skip.includes(i) ? null : <PodDesk014 key={i} position={[x, 0, z]} seed={i} />))}
      {/* a：机（1）で開いたファイルを読む捜査官 */}
      {variant === "a" ? (
        <group position={[0, 0, -2.4]}>
          <Pod014 position={[0, 0, 0]} />
          <Computer97 position={[-0.48, DESK_TOP, -0.14]} rotY={0.18} glow={0.4} />
          <Phone97 position={[0.55, DESK_TOP, -0.1]} rotY={-0.4} />
          <OpenFile014 position={[0.02, DESK_TOP, 0.14]} rotY={0.05} seed={1} />
          <FolderPile position={[0.56, DESK_TOP, 0.22]} rotY={0.15} n={3} seed={7} />
          <OfficeChair position={[0.0, 0, 0.62]} rotY={Math.PI} color="#2e3036" />
          <Figure clip="Sitting_Idle_Loop" position={seat(0.0, 0.62, Math.PI)} rotationY={Math.PI} build={AGENT_97} glasses={false} pose={READ_SEATED} />
        </group>
      ) : null}
      {/* c：東の壁の証拠の棚と、その前の鉄の台。台の上の箱のふたに、かけらの袋と札 */}
      {variant === "c" ? (
        <group>
          <SteelShelf014 position={[5.7, 0, 0.6]} rotY={-Math.PI / 2} w={2.2} />
          {[0.075, 0.515, 0.955, 1.395].flatMap((y, r) => [-0.8, -0.3, 0.2, 0.72].map((dz, k) => (
            <FileBox key={`${r}${k}`} position={[5.72, y, 0.6 + dz]} rotY={Math.PI / 2 + (random(`es${r}${k}`) - 0.5) * 0.06} seed={r * 4 + k} />
          )))}
          <group position={[5.1, 0, 0.55]}>
            <mesh position={[0, 0.88, 0]} castShadow receiveShadow><boxGeometry args={[0.9, 0.04, 0.6]} /><meshStandardMaterial color="#8a8e90" roughness={0.45} metalness={0.4} /></mesh>
            {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => <mesh key={`${sx}${sz}`} position={[sx * 0.42, 0.44, sz * 0.27]}><boxGeometry args={[0.04, 0.88, 0.04]} /><meshStandardMaterial color="#6a6e70" roughness={0.45} metalness={0.4} /></mesh>))}
            <FileBox position={[0.05, 0.9, 0.0]} rotY={Math.PI / 2 + 0.05} seed={2} />
            <group position={[0.02, 0.9 + 0.31, 0.04]} rotation={[0, 0.5, 0]}><EvidenceBag014 position={[0, 0, 0]} /></group>
            <Tag014 position={[0.12, 1.212, -0.12]} rotY={0.9} />
          </group>
        </group>
      ) : null}
      {/* d：夜、窓辺の机で電話の受話器を耳に当てて立つ捜査官（窓の外を向く） */}
      {variant === "d" ? (
        <group>
          <SteelDesk position={[3.6, 0, -4.35]} w={1.5} />
          <Phone97 position={[3.95, DESK_TOP, -4.45]} rotY={-0.3} handset={false} />
          <mesh position={[3.45, DESK_TOP + 0.002, -4.3]} rotation={[-Math.PI / 2, 0, 0.1]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(31)} roughness={0.95} /></mesh>
          <DeskLamp position={[3.05, DESK_TOP, -4.55]} rotY={0.2} on={0.8} />
          <Figure clip="Idle_Loop" position={[3.62, 0, -3.62]} rotationY={Math.PI - 0.15} build={AGENT_97} glasses={false} pose={PHONE_ARM} />
          <mesh>
            <tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(3.9, DESK_TOP + 0.09, -4.4), new THREE.Vector3(3.86, 0.95, -4.05), new THREE.Vector3(3.8, 1.25, -3.75), new THREE.Vector3(3.74, 1.5, -3.7)]), 20, 0.006, 6, false]} />
            <meshStandardMaterial color="#b0a890" roughness={0.6} />
          </mesh>
          {/* 窓の外の街の明かりが、部屋にうっすら入る */}
          <pointLight position={[3.6, 1.8, -4.6]} intensity={1.4} distance={6} decay={1.6} color="#9aa6c4" />
          <pointLight position={[1.5, 2.4, -1.5]} intensity={1.2} distance={8} decay={1.6} color="#c8ccd8" />
        </group>
      ) : null}
      {/* f：机（3）の上の電卓、銀行の明細の束、蛍光ペンを持つ手元 */}
      {variant === "f" ? (
        <group position={[-3.6, 0, 0.8]}>
          <Pod014 position={[0, 0, 0]} />
          <PrintCalc position={[0.38, DESK_TOP, -0.12]} rotY={-0.25} />
          <DocStack position={[0.02, DESK_TOP, -0.04]} rotY={0.08} tex={listTex()} h={0.016} />
          <DocStack position={[-0.1, DESK_TOP, -0.22]} rotY={-0.12} tex={formTex(14)} h={0.03} />
          <mesh position={[0.05, DESK_TOP + 0.018, 0.0]} rotation={[-Math.PI / 2, 0, 0.08]}><planeGeometry args={[0.216, 0.279]} /><meshStandardMaterial map={statementTex()} roughness={0.95} /></mesh>
          <FolderPile position={[-0.5, DESK_TOP, 0.05]} rotY={0.3} n={2} seed={33} />
          {/* キャップを外した蛍光ペンと、そのキャップ（手は描かない：手が主役の寄りにしない。visuals.md） */}
          <Highlighter014 position={[0.12, DESK_TOP + 0.03, 0.08]} rotation={[0, 0.6, 0]} />
          <mesh position={[0.22, DESK_TOP + 0.0095, 0.17]} rotation={[0, 0.2, Math.PI / 2]}><cylinderGeometry args={[0.009, 0.009, 0.035, 12]} /><meshStandardMaterial color="#2a2a2a" roughness={0.5} /></mesh>
          <Pencil position={[-0.28, DESK_TOP + 0.006, 0.18]} rotY={0.4} />
        </group>
      ) : null}
      {/* h：夜、東の壁のコルクの板に、明細と小切手の写しを留め、色の糸で結んだ図。手前の机に書類の束と点いた卓上灯（人物なし） */}
      {variant === "h" ? (
        <group>
          <group position={[5.96, 1.45, -0.95]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 0, 0.005]}><boxGeometry args={[2.0, 1.3, 0.03]} /><meshStandardMaterial color="#5a4a3a" roughness={0.7} /></mesh>
            <mesh position={[0, 0, 0.022]}><planeGeometry args={[1.9, 1.2]} /><meshStandardMaterial color="#b48c5c" roughness={0.95} /></mesh>
            {([[-0.7, 0.35, 0], [-0.25, 0.4, 1], [0.25, 0.32, 2], [0.7, 0.38, 3], [-0.62, -0.12, 4], [-0.08, -0.05, 5], [0.42, -0.1, 6], [-0.35, -0.42, 7], [0.2, -0.4, 8], [0.72, -0.35, 9]] as [number, number, number][]).map(([x, y, k]) => (
              <group key={k} position={[x, y, 0.026 + k * 0.0004]} rotation={[0, 0, (random(`cb${k}`) - 0.5) * 0.12]}>
                <mesh><planeGeometry args={k % 3 === 1 ? [0.3, 0.13] : [0.2, 0.26]} /><meshStandardMaterial map={k % 3 === 1 ? checkTex(30 + k, true) : statementTex()} roughness={0.95} /></mesh>
                <mesh position={[0, k % 3 === 1 ? 0.05 : 0.11, 0.006]}><sphereGeometry args={[0.012, 8, 6]} /><meshStandardMaterial color={["#2a4a8a", "#2a7a4a", "#c8a020"][k % 3]} roughness={0.5} /></mesh>
              </group>
            ))}
            {/* 色の糸（紙と紙を結ぶ。太めにしてチラつきを抑える） */}
            {([[[-0.7, 0.46], [-0.25, 0.51], "#2a4a8a"], [[-0.25, 0.51], [0.25, 0.43], "#2a4a8a"], [[0.25, 0.43], [0.7, 0.49], "#2a7a4a"], [[-0.25, 0.51], [-0.08, 0.06], "#c8a020"],
               [[-0.08, 0.06], [0.42, 0.01], "#2a7a4a"], [[-0.62, -0.01], [-0.35, -0.31], "#2a4a8a"], [[-0.08, 0.06], [0.2, -0.29], "#c8a020"], [[0.42, 0.01], [0.72, -0.24], "#2a4a8a"]] as [[number, number], [number, number], string][]).map(([a, b, col], k) => {
              const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
              return <mesh key={k} position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.034]} rotation={[0, 0, Math.atan2(dy, dx)]}><boxGeometry args={[L, 0.008, 0.004]} /><meshStandardMaterial color={col} roughness={0.6} /></mesh>;
            })}
          </group>
          <SteelDesk position={[5.0, 0, -0.95]} rotY={-Math.PI / 2} w={1.4} />
          <DocStack position={[4.95, DESK_TOP, -1.2]} rotY={0.1} tex={formTex(22)} h={0.05} />
          <DocStack position={[4.9, DESK_TOP, -0.7]} rotY={-0.2} tex={listTex()} h={0.02} />
          <DeskLamp position={[5.25, DESK_TOP, -0.35]} rotY={-2.2} on={1} />
          <pointLight position={[4.6, 2.2, -0.9]} intensity={3.2} distance={5} decay={1.5} color="#e8dcc4" />
          <pointLight position={[1.5, 2.4, -1.5]} intensity={1.0} distance={8} decay={1.6} color="#c8ccd8" />
        </group>
      ) : null}
      {/* g：夕方の窓辺の机に積んだファイルの箱、東の壁の地図と、その前に立つ捜査官 */}
      {variant === "g" ? (
        <group>
          <SteelDesk position={[3.7, 0, -4.35]} w={1.5} />
          <FileBox position={[3.3, DESK_TOP, -4.35]} seed={1} />
          <FileBox position={[3.78, DESK_TOP, -4.33]} rotY={0.05} seed={2} />
          <FileBox position={[3.52, DESK_TOP + 0.31, -4.34]} rotY={-0.04} seed={0} />
          <FileBox position={[4.65, 0, -4.4]} rotY={0.1} seed={3} />
          <FileBox position={[4.65, 0.31, -4.38]} rotY={-0.05} seed={1} />
          <FileBox position={[2.6, 0, -4.45]} rotY={-0.12} seed={2} />
          <group position={[5.96, 1.5, -1.0]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 0, 0.005]}><boxGeometry args={[1.7, 1.25, 0.03]} /><meshStandardMaterial color="#5a4a3a" roughness={0.7} /></mesh>
            <mesh position={[0, 0, 0.022]}><planeGeometry args={[1.6, 1.15]} /><meshStandardMaterial map={cityMapTex()} roughness={0.9} /></mesh>
          </group>
          <FilingCabinet position={[5.65, 0, 1.2]} rotY={-Math.PI / 2} color="#6e726c" />
          <FilingCabinet position={[5.65, 0, 1.7]} rotY={-Math.PI / 2} color="#6e726c" />
          <Figure clip="Idle_Loop" position={[5.05, 0, -1.35]} rotationY={Math.PI / 2 + 0.35} build={AGENT_01} glasses={false} />
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- fbi_lab_97：1997年の FBI の研究所 ---------- */

/** 実験台（黒い天板と明るい灰色の引き出し） */
const LabBench014: React.FC<{ position: V3; w?: number }> = ({ position, w = 3.2 }) => (
  <group position={position}>
    <mesh position={[0, 0.9, 0]} receiveShadow castShadow><boxGeometry args={[w, 0.04, 0.8]} /><meshStandardMaterial color="#1c2023" roughness={0.45} /></mesh>
    <mesh position={[0, 0.44, 0.02]} receiveShadow><boxGeometry args={[w, 0.88, 0.74]} /><meshStandardMaterial color="#bcc0bc" roughness={0.7} /></mesh>
    {Array.from({ length: Math.floor(w / 0.8) }, (_, k) => <mesh key={k} position={[-w / 2 + 0.4 + k * 0.8, 0.72, 0.392]}><boxGeometry args={[0.7, 0.012, 0.01]} /><meshStandardMaterial color="#7d8280" roughness={0.6} /></mesh>)}
  </group>
);

/** ライトボックス（明るい乳白の面が光る、灰色の箱）。上の面は y=0.06 */
const LightBox014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.03, 0]} castShadow receiveShadow><boxGeometry args={[0.62, 0.06, 0.46]} /><meshStandardMaterial color="#8e9292" roughness={0.5} metalness={0.3} /></mesh>
    <mesh position={[0, 0.0605, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.56, 0.4]} /><meshStandardMaterial color="#f4f4f0" emissive="#f6f4ee" emissiveIntensity={0.75} roughness={0.4} /></mesh>
  </group>
);

/** 拡大鏡つきの台の明かり（腕を伸ばし、輪の拡大鏡をライトボックスの上へ） */
const MagArm014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d4d6d4", roughness: 0.55 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.02, 0]} material={m}><cylinderGeometry args={[0.07, 0.08, 0.04, 16]} /></mesh>
      <mesh position={[0, 0.24, 0]} material={m}><cylinderGeometry args={[0.014, 0.014, 0.44, 10]} /></mesh>
      <mesh position={[0.15, 0.42, 0]} rotation={[0, 0, -1.75]} material={m}><cylinderGeometry args={[0.012, 0.012, 0.32, 10]} /></mesh>
      <mesh position={[0.3, 0.39, 0]} material={m}><cylinderGeometry args={[0.01, 0.01, 0.06, 8]} /></mesh>
      <group position={[0.3, 0.33, 0]} rotation={[-Math.PI / 2 + 0.15, 0, 0]}>
        <mesh material={m}><torusGeometry args={[0.075, 0.016, 10, 28]} /></mesh>
        <mesh><circleGeometry args={[0.072, 28]} /><meshStandardMaterial color="#dfe8ee" roughness={0.05} metalness={0.1} transparent opacity={0.25} depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
};

/** 見本の部品の箱（浅い段ボールの箱に、赤とだいだいのレンズの見本が並ぶ。ラベルは読めない線） */
const SampleTray014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const mk = (color: string) => {
    const tx = lensTex().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1.5, 1.5); tx.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color, map: tx, roughness: 0.2, metalness: 0.08 });
  };
  const red = useMemo(() => mk("#9a2a22"), []);
  const amber = useMemo(() => mk("#c07a2e"), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.03, 0]} castShadow receiveShadow><boxGeometry args={[0.4, 0.06, 0.3]} /><meshStandardMaterial color="#b48c5a" roughness={0.9} /></mesh>
      <mesh position={[0, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.37, 0.27]} /><meshStandardMaterial color="#7a5c38" roughness={0.95} /></mesh>
      {[[-0.12, -0.07, 0], [0, -0.07, 1], [0.12, -0.07, 0], [-0.12, 0.07, 1], [0, 0.07, 0], [0.12, 0.07, 1]].map(([x, z, a], k) => (
        <group key={k} position={[x, 0.064, z]}>
          <mesh position={[0, 0.006, 0]}><boxGeometry args={[0.1, 0.012, 0.1]} /><meshStandardMaterial color="#3c3c3e" roughness={0.5} /></mesh>
          <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} material={a ? amber : red}><planeGeometry args={[0.085, 0.085]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.03, 0.151]}><planeGeometry args={[0.16, 0.035]} /><meshStandardMaterial color="#efece2" roughness={0.9} /></mesh>
    </group>
  );
};

/** 割れていない見本のレンズ（灰色の枠に、上は赤・下はだいだい。寝かせて置く） */
const SampleLens014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const mk = (color: string) => {
    const tx = lensTex().clone(); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(1.5, 2); tx.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ color, map: tx, roughness: 0.16, metalness: 0.08 });
  };
  const red = useMemo(() => mk("#a8261e"), []);
  const amber = useMemo(() => mk("#cf7a26"), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.01, 0]} castShadow><boxGeometry args={[0.16, 0.02, 0.28]} /><meshStandardMaterial color="#3c3c3e" roughness={0.5} /></mesh>
      <mesh position={[0, 0.0205, -0.035]} rotation={[-Math.PI / 2, 0, 0]} material={red}><planeGeometry args={[0.13, 0.16]} /></mesh>
      <mesh position={[0, 0.0205, 0.085]} rotation={[-Math.PI / 2, 0, 0]} material={amber}><planeGeometry args={[0.13, 0.075]} /></mesh>
    </group>
  );
};

export const InsertFbiLab97014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // a：検査官の右の後ろの少し高い所から。ライトボックスと拡大鏡、見本の箱（止める）
    a: [{ pos: [1.25, 1.85, 0.9], target: [-0.1, 0.95, -0.85], fov: 42 }, { pos: [1.25, 1.85, 0.9], target: [-0.1, 0.95, -0.85], fov: 42 }],
    // b：ライトボックスの上を斜め上から。かけらと見本のレンズ、右から伸びた手（止める）
    b: [{ pos: [-0.16, 1.72, -0.08], target: [-0.04, 0.96, -0.95], fov: 34 }, { pos: [-0.16, 1.72, -0.08], target: [-0.04, 0.96, -0.95], fov: 34 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#e2e2dc", roughness: 0.9 }), []);
  return (
    <Stage fog={0.012} exposure={1.0} bloom={0} bg="#202224" hemi={["#eef2f4", "#3a3e40", 0.75]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#9a9c98" roughness={0.6} /></mesh>
      <mesh position={[0, 1.6, -1.6]} material={wall} receiveShadow><planeGeometry args={[12, 3.2]} /></mesh>
      <mesh position={[-3.0, 1.6, 1.4]} rotation={[0, Math.PI / 2, 0]} material={wall}><planeGeometry args={[7, 3.2]} /></mesh>
      <mesh position={[0, 3.1, 0]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[12, 10]} /><meshStandardMaterial color="#e6e6e0" roughness={1} /></mesh>
      <CeilingLights y={3.09} xs={[-1.4, 1.4]} zs={[-0.5, 1.6]} glow={0.9} />
      <pointLight position={[0, 2.8, 0.2]} intensity={9} distance={10} color="#f2f6f8" />
      {/* 奥の壁の棚（灰色の箱と瓶。文字なし） */}
      <group position={[0.3, 1.8, -1.48]}>
        <mesh><boxGeometry args={[2.8, 0.03, 0.26]} /><meshStandardMaterial color="#c9ccca" roughness={0.6} /></mesh>
        {Array.from({ length: 10 }, (_, k) => (
          <mesh key={k} position={[-1.25 + k * 0.28, k % 3 === 0 ? 0.09 : 0.1, 0]}>
            {k % 3 === 0 ? <boxGeometry args={[0.2, 0.15, 0.18]} /> : <cylinderGeometry args={[0.045, 0.05, 0.17 + (k % 2) * 0.04, 12]} />}
            <meshStandardMaterial color={k % 3 === 0 ? "#a89a80" : "#8a9694"} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <LabBench014 position={[0.1, 0, -1.05]} />
      <LightBox014 position={[-0.08, 0.92, -0.95]} rotY={0.04} />
      <LensShards014 position={[-0.14, 0.92 + 0.0615, -0.95]} rotY={0.3} scale={0.85} seed={3} />
      <MagArm014 position={[-0.62, 0.92, -1.25]} rotY={0.25} />
      <SampleTray014 position={[0.62, 0.92, -1.08]} rotY={-0.15} />
      {variant === "b" ? (
        <group>
          {/* 見本のレンズをかけらの横に並べ、右から伸びた手（白衣の袖）がその縁に添える */}
          <SampleLens014 position={[0.12, 0.92 + 0.0615, -0.95]} rotY={0.15} />
          <Forearm position={[0.27, 0.92 + 0.085, -0.93]} rotation={[-0.15, -Math.PI / 2 + 0.3, 0]} sleeve="#d9d8d2" />
          <group position={[0.27, 0.92 + 0.085, -0.93]} rotation={[-0.15, -Math.PI / 2 + 0.3, 0]}>
            <mesh position={[0, 0, -0.7]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.05, 0.056, 0.6, 14]} /><meshStandardMaterial color="#d9d8d2" roughness={0.85} /></mesh>
          </group>
        </group>
      ) : (
        <group>
          <SampleLens014 position={[0.24, 0.92, -0.72]} rotY={-0.4} />
          <Figure clip="Idle_Loop" position={[-0.05, 0, -0.32]} rotationY={Math.PI} glasses={false} build={LAB_97} pose={BENCH_WORK} />
        </group>
      )}
    </Stage>
  );
};

/* ---------- law_office_97：1997年の弁護士事務所 ---------- */

/** 小切手帳（事業用の3列の小切手を綴じた、紺のビニールの表紙）。open で開いて、上の小切手が見える */
const Checkbook014: React.FC<{ position: V3; rotY?: number; open?: boolean; written?: boolean }> = ({ position, rotY = 0, open = false, written = false }) => {
  const cover = useMemo(() => new THREE.MeshStandardMaterial({ color: "#23304a", roughness: 0.45 }), []);
  const W = 0.33, D = 0.25;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.006, 0]} material={cover} castShadow receiveShadow><boxGeometry args={[W, 0.012, D]} /></mesh>
      {open ? (
        <group>
          {/* 開いた表紙（奥へ寝かせる）と、綴じた小切手の束 */}
          <mesh position={[0, 0.004, -D]} material={cover} receiveShadow><boxGeometry args={[W, 0.008, D]} /></mesh>
          <mesh position={[0, 0.016, 0.005]} receiveShadow><boxGeometry args={[W - 0.02, 0.008, D - 0.02]} /><meshStandardMaterial color="#8aa89c" roughness={0.9} /></mesh>
          {[-0.075, 0.0, 0.075].map((z, k) => (
            <mesh key={k} position={[0.0, 0.0205, z]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.03, 0.07]} /><meshStandardMaterial map={checkTex(k + 1, written && k === 0)} roughness={0.9} /></mesh>
          ))}
          {/* 綴じ金具（左の3つの輪） */}
          {[-0.08, 0, 0.08].map((z) => <mesh key={z} position={[-W / 2 + 0.02, 0.022, z]} rotation={[0, 0, Math.PI / 2]}><torusGeometry args={[0.008, 0.003, 6, 12]} /><meshStandardMaterial color="#b8b8b4" metalness={0.7} roughness={0.3} /></mesh>)}
        </group>
      ) : (
        <mesh position={[0, 0.0122, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.01, D - 0.01]} /><meshStandardMaterial color="#2a3854" roughness={0.4} /></mesh>
      )}
    </group>
  );
};

/** 輪ゴムでまとめた小切手の束（切り取った小切手。淡い青緑の紙の束と、茶色の輪ゴム） */
const CheckBundle014: React.FC<{ position: V3; rotY?: number; h?: number; seed?: number }> = ({ position, rotY = 0, h = 0.03, seed = 1 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.152, h, 0.07]} /><meshStandardMaterial color="#cbdcd4" roughness={0.9} /></mesh>
    <mesh position={[0, h + 0.0006, 0]} rotation={[-Math.PI / 2, 0, (random(`cb${seed}`) - 0.5) * 0.06]}><planeGeometry args={[0.152, 0.07]} /><meshStandardMaterial map={checkTex(10 + seed, true)} roughness={0.9} /></mesh>
    {[-0.045, 0.045].map((x) => (
      <mesh key={x} position={[x, h / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[Math.max(h, 0.07) * 0.53, 0.0022, 6, 24]} />
        <meshStandardMaterial color="#9a6a3a" roughness={0.7} />
      </mesh>
    ))}
  </group>
);

/** 封筒の束（白い無地の封筒を少しずらして重ねる） */
const Envelopes014: React.FC<{ position: V3; rotY?: number; n: number }> = ({ position, rotY = 0, n }) => {
  const tex = envelopeTex();
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {Array.from({ length: n }, (_, k) => (
        <mesh key={k} position={[(random(`ev${k}`) - 0.5) * 0.03, 0.002 + k * 0.0025, (random(`ew${k}`) - 0.5) * 0.02]} rotation={[-Math.PI / 2, 0, (random(`er${k}`) - 0.5) * 0.15]} castShadow receiveShadow>
          <planeGeometry args={[0.24, 0.105]} />
          <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

/** ペン（黒い軸と金の留め具） */
const Pen014: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation = [0, 0, 0] }) => (
  <group position={position} rotation={rotation}>
    <mesh castShadow><cylinderGeometry args={[0.0055, 0.0045, 0.14, 12]} /><meshStandardMaterial color="#141414" roughness={0.3} /></mesh>
    <mesh position={[0, -0.075, 0]}><coneGeometry args={[0.0045, 0.012, 10]} /><meshStandardMaterial color="#b8964e" metalness={0.7} roughness={0.3} /></mesh>
    <mesh position={[0.006, 0.04, 0]}><boxGeometry args={[0.002, 0.04, 0.004]} /><meshStandardMaterial color="#b8964e" metalness={0.7} roughness={0.3} /></mesh>
  </group>
);

/** 弁護士の事務所の部屋（x -2.6〜2.6、z -2.4〜2.6、高さ 2.7）。奥の壁に法律書の棚と無地の額、右の壁に窓。night で窓は夜の色 */
const LawRoom014: React.FC<{ night: boolean; emptyShelf?: boolean }> = ({ night, emptyShelf = false }) => {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cfc4ae", roughness: 0.92 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a3c26", roughness: 0.55 }), []);
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(carpetTex(), 5, 5), color: "#7a6e60", roughness: 1 }), []);
  const books = [booksTex(1), booksTex(2), booksTex(3), booksTex(4)];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[5.2, 5]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 2.7, 0.1]}><planeGeometry args={[5.2, 5]} /><meshStandardMaterial color="#e2ddd2" roughness={1} /></mesh>
      <mesh position={[0, 1.35, -2.4]} material={wall} receiveShadow><planeGeometry args={[5.2, 2.7]} /></mesh>
      <mesh position={[-2.6, 1.35, 0.1]} rotation={[0, Math.PI / 2, 0]} material={wall} receiveShadow><planeGeometry args={[5, 2.7]} /></mesh>
      <mesh position={[0, 1.35, 2.6]} rotation={[0, Math.PI, 0]} material={wall}><planeGeometry args={[5.2, 2.7]} /></mesh>
      {/* 右の壁（x=2.6）と窓（太い枠。外は昼の明るい面か、夜の暗い青） */}
      <group position={[2.6, 0, 0.1]} rotation={[0, -Math.PI / 2, 0]}>
        <mesh position={[0, 0.45, 0]} material={wall}><planeGeometry args={[5, 0.9]} /></mesh>
        <mesh position={[0, 2.45, 0]} material={wall}><planeGeometry args={[5, 0.5]} /></mesh>
        <mesh position={[-1.75, 1.55, 0]} material={wall}><planeGeometry args={[1.5, 1.3]} /></mesh>
        <mesh position={[1.75, 1.55, 0]} material={wall}><planeGeometry args={[1.5, 1.3]} /></mesh>
        <mesh position={[0, 1.55, -0.4]}><planeGeometry args={[3.0, 1.8]} /><meshStandardMaterial color="#000" emissive={night ? "#2a3450" : "#eef0ec"} emissiveIntensity={night ? 0.8 : 1.05} /></mesh>
        {[-1.0, 0, 1.0].map((x) => <mesh key={x} position={[x, 1.55, 0.0]}><boxGeometry args={[0.08, 1.3, 0.08]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
        {[0.9, 2.2].map((y) => <mesh key={y} position={[0, y, 0.0]}><boxGeometry args={[2.08, 0.08, 0.08]} /><meshStandardMaterial color="#e6e2d8" roughness={0.6} /></mesh>)}
      </group>
      {/* 奥の壁の作り付けの本棚（法律書の背。文字なし） */}
      <group position={[-0.9, 0, -2.2]}>
        <mesh position={[0, 1.1, -0.18]} material={wood}><boxGeometry args={[2.4, 2.2, 0.04]} /></mesh>
        {[0.06, 0.5, 0.94, 1.38, 1.82, 2.2].map((y) => <mesh key={y} position={[0, y, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[2.4, 0.04, 0.36]} /></mesh>)}
        {[-1.2, 1.2].map((x) => <mesh key={x} position={[x, 1.1, 0]} material={wood}><boxGeometry args={[0.04, 2.24, 0.36]} /></mesh>)}
        {emptyShelf ? null : [0.08, 0.52, 0.96, 1.4, 1.84].map((y, r) => (
          <mesh key={y} position={[0, y + 0.18, 0.02]}><boxGeometry args={[2.34, 0.34, 0.26]} /><meshStandardMaterial map={books[r % 4]} roughness={0.8} /></mesh>
        ))}
        {emptyShelf ? <mesh position={[0.4, 0.52 + 0.17, 0.02]}><boxGeometry args={[0.9, 0.32, 0.26]} /><meshStandardMaterial map={books[1]} roughness={0.8} /></mesh> : null}
      </group>
      {/* 奥の壁の無地の額（中は淡い紙。文字なし） */}
      {[[1.25, 1.75], [1.95, 1.75]].map(([x, y], k) => (
        <group key={k} position={[x, y, -2.38]}>
          <mesh><boxGeometry args={[0.46, 0.36, 0.03]} /><meshStandardMaterial color="#3a2a1c" roughness={0.5} /></mesh>
          <mesh position={[0, 0, 0.017]}><planeGeometry args={[0.38, 0.28]} /><meshStandardMaterial color="#ece6d6" roughness={0.9} /></mesh>
        </group>
      ))}
      <FilingCabinet position={[2.25, 0, -1.9]} color="#5a5a56" />
    </group>
  );
};

/** 木の大きな机（天板は濃い木目の色、前と横の板）。使う人の側が +z。天板の上は y=0.76 */
const LawDesk014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a2e1c", roughness: 0.45 }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a3a24", roughness: 0.35 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.74, 0]} material={top} castShadow receiveShadow><boxGeometry args={[1.7, 0.04, 0.85]} /></mesh>
      <mesh position={[0, 0.4, -0.4]} material={wood} castShadow><boxGeometry args={[1.66, 0.66, 0.03]} /></mesh>
      {[-1, 1].map((s) => <mesh key={s} position={[s * 0.63, 0.36, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[0.4, 0.72, 0.8]} /></mesh>)}
      {/* 卓上の緑の革の下敷き */}
      <mesh position={[0, 0.7605, 0.05]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.7, 0.45]} /><meshStandardMaterial color="#2e4434" roughness={0.7} /></mesh>
    </group>
  );
};

/** 背の高い革の椅子（後ろ向きに置く。前は +z） */
const LeatherChair014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const m = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a1e18", roughness: 0.45 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.48, 0]} material={m} castShadow><boxGeometry args={[0.56, 0.12, 0.52]} /></mesh>
      <mesh position={[0, 0.98, -0.24]} rotation={[-0.08, 0, 0]} material={m} castShadow><boxGeometry args={[0.56, 0.9, 0.12]} /></mesh>
      <mesh position={[0, 0.22, 0]}><cylinderGeometry args={[0.03, 0.03, 0.4, 10]} /><meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.4} /></mesh>
      <mesh position={[0, 0.04, 0]}><cylinderGeometry args={[0.3, 0.3, 0.04, 5]} /><meshStandardMaterial color="#2a2a2a" metalness={0.5} roughness={0.4} /></mesh>
    </group>
  );
};

export const InsertLawOffice97014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // a：昼の事務所を机の右前から（机、パソコン、奥の本棚、右の窓。止める）
    a: [{ pos: [1.75, 1.6, 1.45], target: [-0.3, 0.85, -0.75], fov: 46 }, { pos: [1.75, 1.6, 1.45], target: [-0.3, 0.85, -0.75], fov: 46 }],
    // b：開いた小切手帳に寄る（使う人の右の後ろの上から。袖と手は画面の右下の一部。止める）
    b: [{ pos: [0.42, 1.28, 0.28], target: [0.02, 0.76, -0.2], fov: 36 }, { pos: [0.42, 1.28, 0.28], target: [0.02, 0.76, -0.2], fov: 36 }],
    // c：夜の机。小切手の束と封筒、点いた卓上の灯り（斜め上から。止める）
    c: [{ pos: [0.75, 1.3, 0.55], target: [0.05, 0.76, -0.2], fov: 38 }, { pos: [0.75, 1.3, 0.55], target: [0.05, 0.76, -0.2], fov: 38 }],
    // d：夜、片付けた机を引いて（閉じた小切手帳、ファイルの箱の上の消えた灯り。止める）
    d: [{ pos: [1.75, 1.5, 1.3], target: [0.25, 0.8, -0.45], fov: 44 }, { pos: [1.75, 1.5, 1.3], target: [0.25, 0.8, -0.45], fov: 44 }],
    // e：床の段ボールの箱に詰めたファイルと小切手帳、空になった棚（止める）
    e: [{ pos: [0.35, 1.75, 0.55], target: [-0.85, 0.3, -1.2], fov: 46 }, { pos: [0.35, 1.75, 0.55], target: [-0.85, 0.3, -1.2], fov: 46 }],
    // f（2026-12-01 checks）：夜の机。タイプライターに挟んだ給料の税の書類と、横に重ねた同じ書式の紙（左の前の斜め上から。止める）
    f: [{ pos: [-0.62, 1.28, 0.62], target: [0.02, 0.8, -0.26], fov: 38 }, { pos: [-0.62, 1.28, 0.62], target: [0.02, 0.8, -0.26], fov: 38 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant === "c" || variant === "d" || variant === "f";
  const D = 0.76;
  return (
    <Stage fog={0.01} exposure={night ? 1.3 : 1.0} bloom={0} bg={night ? "#0e0f14" : "#a8a49a"} hemi={night ? ["#6a7088", "#1a1410", 0.7] : ["#f0ece2", "#5a4e40", 0.85]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      {!night ? (
        <directionalLight position={[8, 4.5, 0.6]} intensity={1.7} color="#fff2dc" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} />
      ) : (
        <group>
          {/* 夜：窓の外の街の明かりと、廊下からの弱い明かり（何の部屋か分かる明るさ：F-052） */}
          <pointLight position={[2.2, 1.8, 0.1]} intensity={3.2} distance={6} decay={1.5} color="#8a96bc" />
          <pointLight position={[-1.6, 2.3, 2.2]} intensity={variant === "d" ? 5.5 : 2.4} distance={7} decay={1.5} color="#e8d8c0" />
          {variant === "d" ? <pointLight position={[0.8, 2.2, 1.2]} intensity={3.0} distance={5} decay={1.5} color="#d8d0c0" /> : null}
        </group>
      )}
      {!night ? <pointLight position={[0, 2.5, 0.5]} intensity={3} distance={7} decay={1.6} color="#f2eee4" /> : null}
      <LawRoom014 night={night} emptyShelf={variant === "e"} />
      {variant !== "e" ? <LawDesk014 position={[0, 0, -0.35]} /> : null}
      {variant === "a" || variant === "d" ? <LeatherChair014 position={[-1.15, 0, 0.5]} rotY={Math.PI + 1.0} />
        : variant !== "e" ? <LeatherChair014 position={[0.05, 0, 0.45]} rotY={Math.PI + 0.15} /> : null}
      {/* 机の上（場面ごと） */}
      {variant !== "e" ? (
        <group>
          <Computer97 position={[-0.58, D, -0.5]} rotY={0.35} glow={variant === "a" || variant === "b" ? 0.35 : 0} keyboard={false} />
          {variant !== "f" ? <Phone97 position={[0.66, D, -0.55]} rotY={-0.4} /> : null}
        </group>
      ) : null}
      {variant === "a" ? (
        <group>
          <Checkbook014 position={[0.02, D + 0.001, -0.2]} rotY={0.08} />
          <DocStack position={[0.5, D, -0.18]} rotY={-0.15} tex={typedTex(91)} h={0.02} />
          <FolderPile position={[-0.45, D, -0.12]} rotY={0.1} n={2} seed={92} />
          <Pen014 position={[0.24, D + 0.006, -0.08]} rotation={[0, 0.4, Math.PI / 2]} />
        </group>
      ) : null}
      {variant === "b" ? (
        <group>
          <Checkbook014 position={[0.0, D + 0.001, -0.12]} rotY={0.06} open written />
          {/* 右から伸びた腕（スーツの袖）とペン。手は小切手の右の端 */}
          <Forearm position={[0.21, D + 0.07, -0.02]} rotation={[-0.4, Math.PI + 0.85, 0]} sleeve="#2a2d36" />
          <Pen014 position={[0.13, D + 0.055, -0.1]} rotation={[0.55, 0, 0.45]} />
        </group>
      ) : null}
      {variant === "c" ? (
        <group>
          <CheckBundle014 position={[-0.05, D, -0.18]} rotY={0.12} h={0.035} seed={1} />
          <CheckBundle014 position={[0.14, D, -0.06]} rotY={-0.2} h={0.025} seed={2} />
          <CheckBundle014 position={[0.03, D + 0.035, -0.17]} rotY={-0.05} h={0.02} seed={3} />
          <Envelopes014 position={[-0.3, D, 0.02]} rotY={0.25} n={6} />
          <Envelopes014 position={[0.36, D, 0.05]} rotY={-0.4} n={3} />
          <DeskLamp position={[0.6, D, -0.35]} rotY={-2.3} on={1} />
        </group>
      ) : null}
      {variant === "d" ? (
        <group>
          <Checkbook014 position={[0.0, D + 0.001, -0.15]} rotY={0.0} />
          <FileBox position={[1.3, 0, -1.15]} rotY={-0.1} seed={2} />
          <group position={[1.3, 0.31, -1.15]}><DeskLamp position={[-0.1, 0, 0.05]} rotY={-2.6} on={0} /></group>
        </group>
      ) : null}
      {variant === "f" ? (
        <group>
          <ElectricTypewriter014 position={[0.05, D, -0.22]} rotY={-0.12} paper={wageFormTex(1)} />
          {/* 横に重ねた同じ書式の紙（少しずらして） */}
          {[0, 1, 2].map((k) => (
            <mesh key={k} position={[0.48 + k * 0.012, D + 0.002 + k * 0.0015, -0.02 + k * 0.01]} rotation={[-Math.PI / 2, 0, -0.25 + k * 0.06]} receiveShadow>
              <planeGeometry args={[0.216, 0.17]} /><meshStandardMaterial map={wageFormTex(2 + k)} roughness={0.92} />
            </mesh>
          ))}
          <Pen014 position={[-0.32, D + 0.006, 0.08]} rotation={[0, 0.7, Math.PI / 2]} />
          <DeskLamp position={[-0.55, D, -0.4]} rotY={0.9} on={1} />
        </group>
      ) : null}
      {variant === "e" ? (
        <group>
          {/* 床の段ボールの箱（ふたなし）に、立てたファイルと小切手帳 */}
          {([[-0.9, -1.35, 0.1, 1], [-0.42, -1.3, -0.08, 2], [-1.25, -0.92, 0.25, 3]] as [number, number, number, number][]).map(([x, z, r, s], k) => (
            <group key={k} position={[x, 0, z]} rotation={[0, r, 0]}>
              <FileBox position={[0, 0, 0]} seed={s} lid={false} />
              {Array.from({ length: 6 }, (_, j) => (
                <mesh key={j} position={[-0.16 + j * 0.06, 0.26 + random(`lf${k}${j}`) * 0.03, 0]} rotation={[0, 0, (random(`lr${k}${j}`) - 0.5) * 0.12]}>
                  <boxGeometry args={[0.02, 0.24, 0.29]} />
                  <meshStandardMaterial color={["#d2b98a", "#c9ae7c", "#d8c294"][j % 3]} roughness={0.9} />
                </mesh>
              ))}
            </group>
          ))}
          {/* 箱の中のファイルの上に寝かせた小切手帳と、ふたを閉めた箱の上の小切手帳 */}
          <Checkbook014 position={[-0.42, 0.42, -1.3]} rotY={-0.3} />
          <FileBox position={[-0.05, 0, -0.95]} rotY={-0.25} seed={0} lid />
          <Checkbook014 position={[-0.05, 0.31, -0.95]} rotY={0.1} />
          <Checkbook014 position={[-0.08, 0.322, -0.97]} rotY={-0.15} />
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- case_files_03：判決の紙の束と箱 ---------- */

/** 大きな黒い紙ばさみ（クリップ） */
const BinderClip014: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0, 0]} castShadow><boxGeometry args={[0.05, 0.016, 0.03]} /><meshStandardMaterial color="#141414" roughness={0.35} metalness={0.3} /></mesh>
    {[-1, 1].map((s) => <mesh key={s} position={[s * 0.016, 0.02, 0.0]} rotation={[0.5, 0, 0]}><boxGeometry args={[0.004, 0.035, 0.003]} /><meshStandardMaterial color="#b8b8b4" metalness={0.8} roughness={0.3} /></mesh>)}
  </group>
);

export const InsertCaseFiles03014: React.FC<SceneProps> = () => {
  // 長い木の台の上に並んだ、ふたを閉めた箱と、いちばん手前の箱の上の判決の紙の束（台の高さから斜めに。止める）
  const cam: CamKey = { pos: [0.72, 1.45, 0.42], target: [-0.05, 1.02, -0.5], fov: 40 };
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.55 }), []);
  return (
    <Stage fog={0.015} exposure={1.05} bloom={0} bg="#30281f" hemi={["#f0d8bc", "#3a2e22", 0.8]}>
      <Cam006 from={cam} to={cam} near={0.02} far={40} />
      {/* 左の高い窓からの夕方の低い光 */}
      <directionalLight position={[-6, 2.6, 1.5]} intensity={2.2} color="#ffbe84" castShadow shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      <pointLight position={[1.5, 2.3, 1.5]} intensity={1.5} distance={6} decay={1.6} color="#d8d0c4" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[8, 8]} /><meshStandardMaterial color="#5a4a3a" roughness={0.9} /></mesh>
      <mesh position={[0, 1.5, -1.3]} receiveShadow><planeGeometry args={[8, 3]} /><meshStandardMaterial color="#b8a890" roughness={0.92} /></mesh>
      <mesh position={[-2.2, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 3]} /><meshStandardMaterial color="#b8a890" roughness={0.92} /></mesh>
      {/* 左の壁の高い窓（光る面だけ） */}
      <mesh position={[-2.19, 1.9, -0.2]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.2, 0.9]} /><meshStandardMaterial color="#000" emissive="#ffd2a0" emissiveIntensity={1.0} /></mesh>
      {/* 長い木の台 */}
      <group position={[-0.3, 0, -0.45]}>
        <mesh position={[0, 0.74, 0]} material={wood} castShadow receiveShadow><boxGeometry args={[2.6, 0.05, 0.8]} /></mesh>
        {[[-1.2, -0.33], [1.2, -0.33], [-1.2, 0.33], [1.2, 0.33]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]} material={wood}><boxGeometry args={[0.06, 0.72, 0.06]} /></mesh>)}
      </group>
      {/* 台の上の、ふたを閉めた箱の列 */}
      {[-1.25, -0.8, -0.35, 0.1].map((x, k) => <FileBox key={x} position={[x, 0.765, -0.5 + (k % 2) * 0.03]} rotY={(random(`cf${k}`) - 0.5) * 0.06} seed={k + 1} />)}
      <FileBox position={[-0.8, 0.765 + 0.31, -0.5]} rotY={0.04} seed={0} />
      {/* いちばん手前の箱の上：判決の紙の束（表紙の形）と大きなクリップ */}
      <group position={[0.1, 0.765 + 0.31, -0.48]} rotation={[0, -0.08, 0]}>
        <DocStack position={[0, 0, 0]} rotY={0} tex={typedTex(97, true)} h={0.028} />
        <BinderClip014 position={[0, 0.034, -0.13]} />
      </group>
      {/* 台の手前の床の箱（暗がり） */}
      <FileBox position={[0.85, 0, -0.1]} rotY={-0.2} seed={5} />
    </Stage>
  );
};
