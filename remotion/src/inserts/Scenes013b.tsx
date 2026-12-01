/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）のイメージ映像（2）：室内の場面と模式図。
 * 一覧と角度は episodes/013-loomis/plan.md の「新しく作るイメージ映像」、何を映すかは narration.json の visual.note。
 *   fbi_office_97（1997〜1998年の FBI の事務所。実在の部屋に似せない。記章・紋章・文字なし。机は灰色の鉄、パソコンはベージュのブラウン管）
 *     a 朝、受話器を耳に当てる捜査官の後ろ姿  b 日曜の朝の事務所を引いて（何人もの後ろ姿）  c 冬、電卓と銀行の一覧の紙の手元
 *     d 夜の机のカセットの録音機とヘッドホン（リールだけが回る）  e ファイル棚と机のファイルの束  f 机の起訴の書類の束と電話
 *     g 夜の窓辺、受話器を置いた電話と書きかけのメモ  h 1998年の冬の終わり、厚いファイルを閉じる手元  i 壁の掲示板の紙と道路地図（捜査官の肩越し）
 *     j 夕方の机：受話器を置いた電話と、走り書きの伝言の紙が何枚も重なったメモ（人物なし）  k 冬の朝の窓辺の机：銀行の書式の紙を入れた茶封筒（人物なし）
 *   case_boxes（判決の紙と段ボールの箱。人物なし）  a 夕方、ふたを閉めた箱と紙の束  b 昼、机の判決の紙の束と眼鏡（冒頭）  c 箱の上の紙の束に寄る
 *   bank_97（1990年代の銀行。銀行の名前・しるしなし。窓口の人は描かない）
 *     a 窓口の前に立つ女性の後ろ姿  b 貸金庫の部屋（真ちゅうの扉の列を斜めから）  c カウンターの布のバッグと札の束の手元
 *     d 貸金庫の部屋の別の角度（机の上の細長い箱）  e 別の銀行の貸金庫の部屋の入口と捜査官2人  f 机に並べた細長い箱と捜査官の手元
 *     g 窓口の奥の事務机：書式の紙の束とスタンプ台・ゴム印（向こうに窓口のガラスの仕切り。人物なし）
 *   loomis_office（会社の施設の中。会社のしるし・制服なし。金庫の扉の鍵・時計・警報は描かない）
 *     a 金庫の扉の前の机に向かうガントの後ろ姿  b 休憩室の2人（遠目）  c 夜のだれもいない机と閉まった金庫の扉
 *     d 土曜の夕方の事務所（窓の外が暮れていく）  e 日曜、モニターの前に立つ捜査官2人
 *     f 事務所の机：コード付きの電話と、懸賞の告知のタイプ打ちの紙（人物なし）  g 夏の朝の休憩室のテーブル：たたんだ新聞と紙コップ（人物なし。窓の外は夏の光）
 *   vault_diagram a（模式図：金庫の部屋と防犯カメラ、金庫からバンまでの点線。右上に「模式図」、下に「報道による」。文字とカメラは動かさない）
 * チラつき対策：細かい並び（貸金庫の扉、格子、ファイル棚）の前ではカメラを止める。ブラインドは上げた形で板を描かない。壁は塗った平らな面（ブロックの目地を描かない）。
 * 表紙を回すときは、表と裏を同じ色にして、ゆっくり回す（010 の写真を裏返す場面のチラつき）。ブルームは使わない（室内の小さな光がにじまないように）。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { Build, Figure } from "../lib/Figure";
import { FONT } from "../lib/font";
import { CamKey, SceneProps, Stage, useInsertDur } from "./Inserts";
import { AGENT_97, AGENT_97B, CAMPBELL_97, GHANTT_97, MICHELLE_97 } from "./People013";
import { bokehTexture, CeilingLights, FileBox, FilingCabinet } from "./Props003";
import { Cam006 } from "./Scenes006a";
import { canvasTex } from "./Scenes009";
import { OfficeChair } from "./Scenes010a";
import { Forearm } from "./Scenes011b";
import { Van97 } from "./Scenes013a";

type V3 = [number, number, number];
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (x: number) => x * x * (3 - 2 * x);
const BEIGE = "#cdc5ae";
export const DESK_TOP = 0.758;
/** 座る人物は、椅子の位置から向いている方へ 0.3m（People010 の SEAT_OFFSET と同じ） */
const seat = (x: number, z: number, rotY: number): V3 => [x + 0.3 * Math.sin(rotY), 0, z + 0.3 * Math.cos(rotY)];
/** 電話を耳に当てる右腕（006 の sf_office と同じ形。後ろ姿で肘が上がって見える） */
export const PHONE_ARM: Record<string, [number, number, number]> = { "DEF-upper_armR": [1.15, 0, 0.55], "DEF-forearmR": [1.9, 0, 0] };

/** 事務所のほかの捜査官（遠い後ろ姿。上着を脱いだシャツ姿と、グレーのジャケット） */
const AGENT_SHIRT: Build = { shoulder: 0.92, width: 1.04, jacket: "#cfccc2", trousers: "#2e3240", shoes: "#141414", skin: "#16110e", hair: "#3a2a1e", suit: { shirt: "#cfccc2", tie: "#4a3c3c" } };
const AGENT_TAN: Build = { shoulder: 0.94, width: 1.1, jacket: "#6a6254", trousers: "#3c3a36", shoes: "#151311", skin: "#16110e", hair: "#20180f", suit: { shirt: "#d2cfc4", tie: "#2e3a4e" } };
const AGENT_W: Build = { shoulder: 0.76, width: 0.86, jacket: "#555a64", trousers: "#2a2d34", shoes: "#1a1816", skin: "#16110e", hair: "#4a3424", longHair: true, female: "blouse" };

export const rep = (t: THREE.Texture, rx: number, ry: number) => {
  const c = t.clone();
  c.wrapS = c.wrapT = THREE.RepeatWrapping;
  c.repeat.set(rx, ry);
  c.needsUpdate = true;
  return c;
};

/* ---------- 質感（文字は描かない。紙の文字は読めない線） ---------- */

export const carpetTex = () =>
  canvasTex("carpet013", 256, 256, (c) => {
    c.fillStyle = "#5c616a"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) { const v = random(`ct${i}`) < 0.5 ? "130,136,146" : "40,44,52"; c.fillStyle = `rgba(${v},0.22)`; c.fillRect(random(`cx${i}`) * 256, random(`cy${i}`) * 256, 2, 2); }
  });
/** 天井の板（60cm 角）。目地は淡く太め */
const ceilTex = () =>
  canvasTex("ceil013", 128, 128, (c) => {
    c.fillStyle = "#d8d5cc"; c.fillRect(0, 0, 128, 128);
    c.fillStyle = "rgba(120,118,110,0.35)"; c.fillRect(0, 0, 128, 5); c.fillRect(0, 0, 5, 128);
  });
/** 石の床（銀行のロビー）。目地は淡く */
const stoneTex = () =>
  canvasTex("stone013", 256, 256, (c) => {
    c.fillStyle = "#c9c0ae"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(120,105,85,${random(`sn${i}`) * 0.12})`; c.beginPath(); c.arc(random(`sx${i}`) * 256, random(`sy${i}`) * 256, 2 + random(`sr${i}`) * 5, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(90,80,64,0.25)"; c.fillRect(0, 0, 256, 4); c.fillRect(0, 0, 4, 256);
  });
const corkTex = () =>
  canvasTex("cork013", 256, 256, (c) => {
    c.fillStyle = "#a47c52"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3000; i++) { c.fillStyle = random(`ko${i}`) < 0.5 ? "rgba(70,45,25,0.3)" : "rgba(210,170,120,0.3)"; c.fillRect(random(`kx${i}`) * 256, random(`ky${i}`) * 256, 2, 2); }
  });
/** 道路地図（道と川と緑地だけ。地名・文字なし） */
const roadMapTex = () =>
  canvasTex("roadmap013", 512, 384, (c) => {
    c.fillStyle = "#ece6d2"; c.fillRect(0, 0, 512, 384);
    c.fillStyle = "#cddbb4";
    for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(random(`gm${i}`) * 512, random(`gn${i}`) * 384, 20 + random(`go${i}`) * 40, 14 + random(`gp${i}`) * 26, random(`gq${i}`) * 3, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "#9fbfd6"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(0, 300); c.bezierCurveTo(140, 250, 220, 360, 512, 280); c.stroke();
    c.strokeStyle = "#c9c4b4"; c.lineWidth = 2;
    for (let x = 20; x < 512; x += 34) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 20, 384); c.stroke(); }
    for (let y = 18; y < 384; y += 30) { c.beginPath(); c.moveTo(0, y); c.lineTo(512, y - 14); c.stroke(); }
    c.strokeStyle = "#e0b84a"; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, 120); c.bezierCurveTo(160, 160, 300, 80, 512, 140); c.stroke();
    c.beginPath(); c.moveTo(260, 0); c.bezierCurveTo(240, 140, 300, 250, 280, 384); c.stroke();
    c.strokeStyle = "#b8503c"; c.lineWidth = 7;
    c.beginPath(); c.moveTo(0, 220); c.bezierCurveTo(200, 200, 330, 230, 512, 190); c.stroke();
    c.beginPath(); c.moveTo(120, 0); c.bezierCurveTo(150, 120, 110, 260, 170, 384); c.stroke();
    c.strokeStyle = "rgba(60,60,60,0.35)"; c.lineWidth = 3; c.strokeRect(4, 4, 504, 376);
  });
/** タイプ打ちの書類（行の代わりの線） */
export const typedTex = (seed: number, caption = false) =>
  canvasTex(`typed013-${seed}-${caption ? 1 : 0}`, 256, 330, (c) => {
    c.fillStyle = "#efe9da"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "rgba(35,35,35,0.6)";
    let y = 26;
    if (caption) {
      // 判決の表紙のような形：上に中央ぞろえの短い行、横線、本文
      for (let k = 0; k < 4; k++) { const w = 60 + random(`cw${seed}${k}`) * 70; c.fillRect(128 - w / 2, y, w, 3); y += 10; }
      c.fillRect(30, y + 4, 196, 2); y += 20;
      for (let k = 0; k < 5; k++) { const w = 70 + random(`cv${seed}${k}`) * 60; c.fillRect(30, y, w, 3); y += 10; }
      c.fillRect(30, y + 4, 196, 2); y += 18;
    }
    for (; y < 312; y += 10) {
      if (random(`tg${seed}${y}`) < 0.1) continue;
      const len = y > 290 || random(`te${seed}${y}`) < 0.12 ? 60 + random(`tl${seed}${y}`) * 90 : 196;
      c.fillRect(30, y, len, 3);
    }
  });
/** 黄色い法律用箋の走り書き（読めない線） */
export const legalTex = (seed: number) =>
  canvasTex(`legal013-${seed}`, 256, 400, (c) => {
    c.fillStyle = "#efe39a"; c.fillRect(0, 0, 256, 400);
    c.strokeStyle = "rgba(110,140,180,0.55)"; c.lineWidth = 2;
    for (let y = 48; y < 400; y += 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(256, y); c.stroke(); }
    c.strokeStyle = "rgba(190,90,90,0.5)"; c.beginPath(); c.moveTo(34, 0); c.lineTo(34, 400); c.stroke();
    c.fillStyle = "#c9ba76"; c.fillRect(0, 0, 256, 22);
    c.strokeStyle = "rgba(30,30,60,0.7)"; c.lineWidth = 3;
    const rows = 6 + Math.floor(random(`lr${seed}`) * 6);
    for (let r = 0; r < rows; r++) {
      const y = 62 + r * 20;
      c.beginPath(); c.moveTo(42, y);
      for (let x = 42; x < 90 + random(`lw${seed}${r}`) * 140; x += 7) c.lineTo(x, y + (random(`ln${seed}${r}${x}`) - 0.5) * 7);
      c.stroke();
    }
  });
/** 銀行の一覧の紙：左の列に名前の代わりの線、右の列に数の代わりの短い線、鉛筆の印 */
export const listTex = () =>
  canvasTex("banklist013", 256, 330, (c) => {
    c.fillStyle = "#f1ede2"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "rgba(30,30,30,0.6)"; c.fillRect(30, 24, 120, 4);
    c.fillStyle = "rgba(30,30,30,0.3)"; c.fillRect(24, 40, 208, 2);
    for (let r = 0; r < 22; r++) {
      const y = 52 + r * 12;
      c.fillStyle = "rgba(30,30,30,0.55)"; c.fillRect(30, y, 50 + random(`bl${r}`) * 70, 3);
      c.fillRect(178, y, 18 + random(`bn${r}`) * 22, 3);
      if (random(`bk${r}`) < 0.45) { c.strokeStyle = "rgba(70,70,80,0.75)"; c.lineWidth = 2; c.beginPath(); c.moveTo(214, y - 1); c.lineTo(218, y + 4); c.lineTo(228, y - 6); c.stroke(); }
    }
  });
/** 勤務表（升目と、読めない線で埋めた欄） */
const rosterTex = () =>
  canvasTex("roster013", 256, 192, (c) => {
    c.fillStyle = "#f0ece0"; c.fillRect(0, 0, 256, 192);
    c.strokeStyle = "rgba(40,40,40,0.55)"; c.lineWidth = 2;
    for (let r = 0; r <= 8; r++) { c.beginPath(); c.moveTo(12, 24 + r * 20); c.lineTo(244, 24 + r * 20); c.stroke(); }
    for (let k = 0; k <= 8; k++) { c.beginPath(); c.moveTo(12 + k * 29, 24); c.lineTo(12 + k * 29, 184); c.stroke(); }
    c.fillStyle = "rgba(40,60,120,0.55)";
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) if (random(`ro${r}${k}`) < 0.5) c.fillRect(17 + k * 29, 32 + r * 20, 12 + random(`rw${r}${k}`) * 8, 3);
    c.fillStyle = "rgba(40,40,40,0.6)"; c.fillRect(12, 8, 90, 5);
  });
/** ブラウン管の画面（青白い光だけ。映像は映さない） */
const screenTex = () =>
  canvasTex("screen013", 128, 96, (c) => {
    const g = c.createRadialGradient(64, 48, 6, 64, 48, 80);
    g.addColorStop(0, "#bfcbd8"); g.addColorStop(1, "#4d5a6a");
    c.fillStyle = g; c.fillRect(0, 0, 128, 96);
  });
/** 自販機の窓（缶の並びの色だけ。商品名・ロゴなし） */
const vendTex = () =>
  canvasTex("vend013", 192, 384, (c) => {
    c.fillStyle = "#2a2c30"; c.fillRect(0, 0, 192, 384);
    const cols = ["#b8b0a0", "#7f8ea6", "#9aa77a", "#c7a86a", "#a48a9e", "#8aa3a0"];
    for (let r = 0; r < 6; r++) {
      c.fillStyle = "#e9e6dc"; c.fillRect(8, 56 + r * 56, 176, 4);
      for (let k = 0; k < 5; k++) { c.fillStyle = cols[(r + k * 2) % cols.length]; c.fillRect(14 + k * 34, 20 + r * 56, 26, 34); }
    }
  });
/** 貸金庫の扉の並び（1m 四方に 4列×8段。真ちゅうか鋼。番号の札は無地） */
const depositTex = (steel: boolean) =>
  canvasTex(`deposit013-${steel ? "s" : "b"}`, 512, 512, (c) => {
    const base = steel ? ["#a3a7ab", "#8a8e93"] : ["#c2a160", "#9c7b3f"];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 4; k++) {
      const x = k * 128, y = r * 64;
      const g = c.createLinearGradient(x, y, x, y + 64);
      g.addColorStop(0, base[0]); g.addColorStop(1, base[1]);
      c.fillStyle = g; c.fillRect(x, y, 128, 64);
      c.fillStyle = "rgba(30,24,14,0.55)"; c.fillRect(x, y, 128, 4); c.fillRect(x, y, 4, 64);
      c.fillStyle = "rgba(255,240,200,0.18)"; c.fillRect(x + 4, y + 4, 124, 3);
      c.fillStyle = steel ? "#d6d8da" : "#e6d6a8"; c.fillRect(x + 50, y + 14, 28, 12);
      c.fillStyle = "#2a2218";
      for (const dx of [96, 112]) { c.beginPath(); c.arc(x + dx, y + 40, 4.5, 0, Math.PI * 2); c.fill(); }
    }
  });
/** 20ドル札の束の見た目（図柄は写さない。灰緑の紙の重なりと帯だけ） */
const billTex = () =>
  canvasTex("bill013", 128, 64, (c) => {
    c.fillStyle = "#a3ab92"; c.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 16; i++) { c.fillStyle = `rgba(60,70,50,${0.1 + random(`bt${i}`) * 0.1})`; c.fillRect(0, i * 4, 128, 1); }
    c.fillStyle = "#8b7aa4"; c.fillRect(50, 0, 26, 64);
    c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, 0, 128, 8);
  });
const canvasBagTex = () =>
  canvasTex("bag013", 128, 128, (c) => {
    c.fillStyle = "#8e8774"; c.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${random(`bg${i}`) < 0.5 ? "60,55,45" : "170,160,140"},0.18)`; c.fillRect(random(`bx${i}`) * 128, random(`by${i}`) * 128, 2, 1); }
  });
/** 窓の外の夕方の空と、向かいの倉庫の屋根・木立の影（上が濃く、地平線が明るい） */
export const skyTex = (key: string, top: string, mid: string, low: string, sil: string) =>
  canvasTex(`win013-${key}`, 256, 192, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(0.8, low);
    c.fillStyle = g; c.fillRect(0, 0, 256, 192);
    c.fillStyle = sil;
    c.fillRect(0, 150, 256, 42);
    c.fillRect(20, 132, 110, 20); c.fillRect(150, 138, 90, 14);
    for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(i * 20 + random(`ts${i}`) * 10, 150, 10 + random(`tr${i}`) * 9, Math.PI, 0); c.fill(); }
  });

/** 告知の紙（タイプ打ち。上に太い題の行を中央に、本文の線、下に連絡先の短い行。文字・金額・しるしは描かない） */
const noticeTex = () =>
  canvasTex("notice013", 256, 330, (c) => {
    c.fillStyle = "#f2eee2"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "rgba(25,25,25,0.82)";
    c.fillRect(58, 30, 140, 9); c.fillRect(78, 48, 100, 6);
    c.fillStyle = "rgba(25,25,25,0.4)"; c.fillRect(30, 66, 196, 2);
    c.fillStyle = "rgba(35,35,35,0.6)";
    for (let y = 82; y < 236; y += 10) { if (random(`nt${y}`) < 0.08) continue; c.fillRect(30, y, y > 226 || random(`ne${y}`) < 0.12 ? 70 + random(`nl${y}`) * 80 : 196, 3); }
    c.fillStyle = "rgba(25,25,25,0.75)"; c.fillRect(88, 258, 80, 5); c.fillRect(70, 272, 116, 4); c.fillRect(96, 286, 64, 4);
  });
/** たたんだ新聞（上半分。太い見出しの帯は黒い線の塊、写真は灰色の四角、段組みの細い線。題字・読める文字は描かない） */
const newsTex = () =>
  canvasTex("news013", 320, 400, (c) => {
    c.fillStyle = "#dedad0"; c.fillRect(0, 0, 320, 400);
    c.fillStyle = "rgba(30,30,30,0.18)"; c.fillRect(14, 34, 292, 2);
    // 見出し（太い線を2段。字には見えない長さの塊）
    c.fillStyle = "rgba(20,20,20,0.78)"; c.fillRect(18, 46, 230, 16); c.fillRect(18, 68, 170, 16);
    // 写真（灰色の四角と、ぼんやりした明暗）
    const g = c.createLinearGradient(170, 100, 300, 210);
    g.addColorStop(0, "#8a8884"); g.addColorStop(1, "#5c5a56");
    c.fillStyle = g; c.fillRect(176, 100, 126, 104);
    // 段組み（細い線）
    c.fillStyle = "rgba(40,40,40,0.42)";
    for (const [x0, x1, y0, y1] of [[18, 92, 100, 392], [100, 166, 100, 392], [176, 302, 214, 392]]) {
      for (let y = y0; y < y1; y += 6) { if (random(`nw${x0}${y}`) < 0.06) continue; c.fillRect(x0, y, (x1 - x0) * (random(`nv${x0}${y}`) < 0.1 ? 0.55 : 1), 2); }
    }
    c.fillStyle = "rgba(40,40,40,0.3)"; c.fillRect(95, 100, 1, 292); c.fillRect(170, 100, 1, 292);
  });
/** 銀行の書式（升目の欄と、読めない短い線。上に太い題の行） */
export const formTex = (seed: number) =>
  canvasTex(`form013-${seed}`, 256, 330, (c) => {
    c.fillStyle = "#f0ede4"; c.fillRect(0, 0, 256, 330);
    c.fillStyle = "rgba(30,30,30,0.7)"; c.fillRect(24, 20, 110, 6);
    c.strokeStyle = "rgba(40,40,60,0.6)"; c.lineWidth = 2;
    let y = 40;
    for (let r = 0; r < 10; r++) {
      const h = r % 4 === 0 ? 34 : 22;
      c.strokeRect(20, y, 216, h);
      if (r % 3 !== 2) { c.beginPath(); c.moveTo(20 + 70 + random(`fm${seed}${r}`) * 60, y); c.lineTo(20 + 70 + random(`fm${seed}${r}`) * 60, y + h); c.stroke(); }
      c.fillStyle = "rgba(60,60,70,0.55)"; c.fillRect(26, y + 5, 30 + random(`fl${seed}${r}`) * 26, 2);
      if (random(`fk${seed}${r}`) < 0.6) { c.fillStyle = "rgba(30,40,90,0.55)"; c.fillRect(30, y + h - 9, 40 + random(`fw${seed}${r}`) * 90, 3); }
      y += h + 4;
    }
  });
/** 電話の伝言の紙（淡い桃色の小さな紙。上に太い線、罫線、走り書きの線。読める文字は描かない） */
const slipTex = (seed: number) =>
  canvasTex(`slip013-${seed}`, 128, 160, (c) => {
    c.fillStyle = seed % 2 ? "#f2c8c8" : "#f4d4cc"; c.fillRect(0, 0, 128, 160);
    c.fillStyle = "rgba(150,40,50,0.7)"; c.fillRect(14, 10, 70, 6);
    c.strokeStyle = "rgba(150,60,70,0.45)"; c.lineWidth = 1.5;
    for (let y = 30; y < 150; y += 16) { c.beginPath(); c.moveTo(10, y); c.lineTo(118, y); c.stroke(); }
    c.strokeStyle = "rgba(25,30,70,0.75)"; c.lineWidth = 2.4;
    const rows = 3 + Math.floor(random(`sl${seed}`) * 4);
    for (let r = 0; r < rows; r++) {
      const y = 27 + r * 16;
      c.beginPath(); c.moveTo(14, y);
      for (let x = 14; x < 40 + random(`sw${seed}${r}`) * 70; x += 6) c.lineTo(x, y + (random(`sn${seed}${r}${x}`) - 0.5) * 6);
      c.stroke();
    }
  });
/** 茶封筒（留め金つき、表は無地） */
const manilaEnvTex = () =>
  canvasTex("menv013", 256, 340, (c) => {
    c.fillStyle = "#c29a62"; c.fillRect(0, 0, 256, 340);
    for (let i = 0; i < 700; i++) { c.fillStyle = random(`me${i}`) < 0.5 ? "rgba(90,60,30,0.12)" : "rgba(230,200,150,0.12)"; c.fillRect(random(`mx${i}`) * 256, random(`my${i}`) * 340, 3, 1); }
    c.fillStyle = "rgba(90,62,30,0.4)"; c.fillRect(0, 0, 256, 3);
  });

/* ---------- 部品 ---------- */

/** 1990年代の鉄の事務机（天板は明るい化粧板、右に引き出しの袖。使う人の側が +z） */
export const SteelDesk: React.FC<{ position: V3; rotY?: number; w?: number }> = ({ position, rotY = 0, w = 1.5 }) => {
  const body = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7b7f7a", roughness: 0.5, metalness: 0.3 }), []);
  const top = useMemo(() => new THREE.MeshStandardMaterial({ color: "#b8ae98", roughness: 0.6 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.74, 0]} material={top} castShadow receiveShadow><boxGeometry args={[w, 0.035, 0.76]} /></mesh>
      <mesh position={[w / 2 - 0.24, 0.36, 0]} material={body} castShadow receiveShadow><boxGeometry args={[0.44, 0.72, 0.7]} /></mesh>
      {[0.16, 0.38, 0.6].map((y) => (
        <mesh key={y} position={[w / 2 - 0.24, y, 0.352]}><boxGeometry args={[0.14, 0.02, 0.014]} /><meshStandardMaterial color="#c4c6c1" roughness={0.3} metalness={0.6} /></mesh>
      ))}
      <mesh position={[-w / 2 + 0.03, 0.36, 0]} material={body} castShadow><boxGeometry args={[0.04, 0.72, 0.7]} /></mesh>
      <mesh position={[-0.2, 0.44, -0.33]} material={body}><boxGeometry args={[w - 0.5, 0.56, 0.02]} /></mesh>
    </group>
  );
};

/** ベージュのブラウン管とパソコンの本体（前が +z）。glow 0 で消えた画面 */
export const Computer97: React.FC<{ position: V3; rotY?: number; glow?: number; keyboard?: boolean }> = ({ position, rotY = 0, glow = 0.45, keyboard = true }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: BEIGE, roughness: 0.55 }), []);
  const tex = screenTex();
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {/* 本体（横置き）とフロッピーの差し込み口 */}
      <mesh position={[0, 0.065, 0]} material={shell} castShadow receiveShadow><boxGeometry args={[0.44, 0.13, 0.4]} /></mesh>
      <mesh position={[0.1, 0.075, 0.201]}><planeGeometry args={[0.1, 0.012]} /><meshStandardMaterial color="#3a3833" roughness={0.8} /></mesh>
      {/* 画面 */}
      <group position={[0, 0.13, -0.02]}>
        <mesh position={[0, 0.02, 0]} material={shell}><cylinderGeometry args={[0.12, 0.14, 0.04, 20]} /></mesh>
        <mesh position={[0, 0.23, 0.06]} material={shell} castShadow><boxGeometry args={[0.4, 0.36, 0.1]} /></mesh>
        <mesh position={[0, 0.22, -0.12]} material={shell} castShadow><boxGeometry args={[0.32, 0.29, 0.28]} /></mesh>
        <mesh position={[0, 0.24, 0.111]}>
          <planeGeometry args={[0.31, 0.24]} />
          <meshStandardMaterial map={tex} color={glow > 0 ? "#5d6870" : "#1c1f22"} emissive="#9fb2c4" emissiveMap={tex} emissiveIntensity={glow} roughness={0.25} />
        </mesh>
      </group>
      {/* キーボード（キーの並びは描かず、暗い面だけ） */}
      {keyboard ? (
        <group position={[0.02, 0, 0.36]} rotation={[0, 0.05, 0]}>
          <mesh position={[0, 0.015, 0]} material={shell} castShadow><boxGeometry args={[0.46, 0.03, 0.17]} /></mesh>
          <mesh position={[0, 0.0305, 0.005]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.42, 0.12]} /><meshStandardMaterial color="#a59d89" roughness={0.7} /></mesh>
        </group>
      ) : null}
      {glow > 0 ? <pointLight position={[0, 0.4, 0.4]} intensity={0.5 * glow} distance={1.4} color="#a8bccc" /> : null}
    </group>
  );
};

/** 事務用の電話（ベージュ、ボタンの多い箱。受話器は左）。handset=false で受話器を外した形 */
export const Phone97: React.FC<{ position: V3; rotY?: number; handset?: boolean }> = ({ position, rotY = 0, handset = true }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: BEIGE, roughness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.035, 0]} rotation={[0.12, 0, 0]} material={shell} castShadow><boxGeometry args={[0.21, 0.06, 0.22]} /></mesh>
      <mesh position={[-0.065, 0.07, 0]} rotation={[0.12, 0, 0]}><boxGeometry args={[0.07, 0.02, 0.21]} /><meshStandardMaterial color="#b6ae98" roughness={0.5} /></mesh>
      {handset ? (
        <group position={[-0.065, 0.1, 0]} rotation={[0.12, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={shell} castShadow><capsuleGeometry args={[0.02, 0.15, 4, 10]} /></mesh>
          {[-0.085, 0.085].map((z) => <mesh key={z} position={[0, -0.005, z]} scale={[1, 0.8, 1]} material={shell}><sphereGeometry args={[0.03, 14, 10]} /></mesh>)}
        </group>
      ) : null}
      {Array.from({ length: 12 }, (_, k) => (
        <mesh key={k} position={[0.02 + (k % 3) * 0.026, 0.07 - Math.floor(k / 3) * 0.003, -0.04 + Math.floor(k / 3) * 0.026]} rotation={[0.12, 0, 0]}>
          <boxGeometry args={[0.018, 0.008, 0.017]} />
          <meshStandardMaterial color="#8e877a" roughness={0.5} />
        </mesh>
      ))}
      {/* 受話器のコード（巻いたコードは太めの1本の管で） */}
      {handset ? (
        <mesh>
          <tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(-0.065, 0.09, 0.1), new THREE.Vector3(-0.13, 0.03, 0.12), new THREE.Vector3(-0.14, 0.01, 0.0), new THREE.Vector3(-0.105, 0.02, -0.08)]), 16, 0.006, 6, false]} />
          <meshStandardMaterial color="#b0a890" roughness={0.6} />
        </mesh>
      ) : null}
    </group>
  );
};

/** 紙の束（厚みの箱と、上の1枚に模様）。w×d は紙の大きさ、h は厚み */
export const DocStack: React.FC<{ position: V3; rotY?: number; tex: THREE.Texture; h?: number; w?: number; d?: number; staple?: boolean }> = ({ position, rotY = 0, tex, h = 0.02, w = 0.216, d = 0.279, staple = false }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[w - 0.002, h, d - 0.002]} /><meshStandardMaterial color="#e3dccb" roughness={0.95} /></mesh>
    {/* 少しずれた下の紙 */}
    <mesh position={[0.004, h * 0.55, 0.003]} rotation={[-Math.PI / 2, 0, 0.03]}><planeGeometry args={[w, d]} /><meshStandardMaterial color="#e8e1d0" roughness={0.95} /></mesh>
    <mesh position={[0, h + 0.0008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[w, d]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
    {staple ? <mesh position={[-w / 2 + 0.02, h + 0.0015, -d / 2 + 0.02]} rotation={[0, 0.7, 0]}><boxGeometry args={[0.014, 0.001, 0.002]} /><meshStandardMaterial color="#8a8c8e" metalness={0.6} roughness={0.3} /></mesh> : null}
  </group>
);

/** 書類ばさみ（マニラの色、閉じたもの）を重ねた束 */
export const FolderPile: React.FC<{ position: V3; rotY?: number; n: number; seed: number }> = ({ position, rotY = 0, n, seed }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {Array.from({ length: n }, (_, k) => (
      <mesh key={k} position={[(random(`fp${seed}${k}`) - 0.5) * 0.03, 0.012 + k * 0.024, (random(`fq${seed}${k}`) - 0.5) * 0.03]} rotation={[0, (random(`fr${seed}${k}`) - 0.5) * 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.31, 0.022, 0.24]} />
        <meshStandardMaterial color={["#d2b98a", "#c9ae7c", "#d8c294"][k % 3]} roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** 鉛筆（黄色い六角の軸） */
export const Pencil: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[0.0048, 0.0048, 0.16, 6]} /><meshStandardMaterial color="#d6a73a" roughness={0.5} /></mesh>
    <mesh position={[0.09, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><coneGeometry args={[0.0048, 0.02, 6]} /><meshStandardMaterial color="#d9bf92" roughness={0.8} /></mesh>
    <mesh position={[-0.086, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.005, 0.005, 0.012, 10]} /><meshStandardMaterial color="#a9abad" metalness={0.6} roughness={0.3} /></mesh>
    <mesh position={[-0.098, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.0048, 0.0048, 0.012, 10]} /><meshStandardMaterial color="#c99a92" roughness={0.8} /></mesh>
  </group>
);

/** 紙のテープが出る卓上の電卓（ベージュ。表示は暗い緑の面だけで、数字は描かない）。press は押しているキーの沈み（0〜1） */
export const PrintCalc: React.FC<{ position: V3; rotY?: number; press?: number }> = ({ position, rotY = 0, press = 0 }) => {
  const shell = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9c2ae", roughness: 0.55 }), []);
  const tape = useMemo(() => canvasTex("calctape013", 64, 256, (c) => {
    c.fillStyle = "#f2efe6"; c.fillRect(0, 0, 64, 256);
    c.fillStyle = "rgba(40,40,40,0.6)";
    for (let y = 12; y < 256; y += 14) c.fillRect(64 - 10 - (14 + random(`tp${y}`) * 26), y, 14 + random(`tp${y}`) * 26, 3);
  }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.03, 0]} rotation={[0.08, 0, 0]} material={shell} castShadow receiveShadow><boxGeometry args={[0.22, 0.06, 0.27]} /></mesh>
      {/* 表示の窓 */}
      <mesh position={[0, 0.066, -0.075]} rotation={[-Math.PI / 2 + 0.08, 0, 0]}><planeGeometry args={[0.15, 0.028]} /><meshStandardMaterial color="#26302a" emissive="#4a6a50" emissiveIntensity={0.25} roughness={0.3} /></mesh>
      {/* キー（5列×5段、大きめ） */}
      {Array.from({ length: 25 }, (_, k) => {
        const cx = k % 5, r = Math.floor(k / 5);
        const down = cx === 3 && r === 2 ? press * 0.005 : 0;
        return (
          <mesh key={k} position={[-0.076 + cx * 0.038, 0.068 - r * 0.0045 - down, -0.035 + r * 0.032]} rotation={[0.08, 0, 0]}>
            <boxGeometry args={[0.029, 0.012, 0.025]} />
            <meshStandardMaterial color={cx === 4 ? "#5a5c60" : "#e8e3d6"} roughness={0.5} />
          </mesh>
        );
      })}
      {/* 後ろの紙の巻きと、上へ出たテープ */}
      <mesh position={[0, 0.085, -0.125]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.032, 0.032, 0.07, 16]} /><meshStandardMaterial color="#efece3" roughness={0.8} /></mesh>
      <mesh position={[0, 0.17, -0.15]} rotation={[-0.25, 0, 0]}><planeGeometry args={[0.058, 0.17]} /><meshStandardMaterial map={tape} roughness={0.9} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};

/** カセットの録音機（2つのリールがゆっくり回る。004 の面会室と同じ形） */
export const Recorder97: React.FC<{ position: V3; rotY?: number; t: number }> = ({ position, rotY = 0, t }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.04, 0]} castShadow><boxGeometry args={[0.32, 0.08, 0.2]} /><meshStandardMaterial color="#2a2b2e" roughness={0.45} /></mesh>
    <mesh position={[0, 0.081, -0.01]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.2, 0.09]} /><meshStandardMaterial color="#5a5450" roughness={0.6} /></mesh>
    {[-0.05, 0.05].map((dx) => (
      <group key={dx} position={[dx, 0.083, -0.01]} rotation={[0, t * 2.2, 0]}>
        <mesh><cylinderGeometry args={[0.026, 0.026, 0.004, 20]} /><meshStandardMaterial color="#e8e2d6" roughness={0.6} /></mesh>
        {[0, Math.PI / 2].map((r) => <mesh key={r} position={[0, 0.003, 0]} rotation={[0, r, 0]}><boxGeometry args={[0.04, 0.003, 0.008]} /><meshStandardMaterial color="#2a2624" roughness={0.6} /></mesh>)}
      </group>
    ))}
    {[-0.09, -0.03, 0.03, 0.09].map((dx) => <mesh key={dx} position={[dx, 0.085, 0.075]}><boxGeometry args={[0.045, 0.012, 0.03]} /><meshStandardMaterial color="#9a9690" roughness={0.5} /></mesh>)}
    {/* 録音中の小さな灯り（緑、弱く） */}
    <mesh position={[0.13, 0.081, 0.075]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.006, 12]} /><meshStandardMaterial color="#0a0a0a" emissive="#5fd07a" emissiveIntensity={0.8} /></mesh>
  </group>
);

/** 机に置いたヘッドホン（帯は平らに寝かせ、耳当ては上を向く）と、録音機へのコード */
const Headphones: React.FC<{ position: V3; rotY?: number; cordTo?: V3 }> = ({ position, rotY = 0, cordTo }) => {
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1e1f22", roughness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} material={dark}><torusGeometry args={[0.085, 0.009, 8, 28, Math.PI]} /></mesh>
      {[-0.085, 0.085].map((x) => (
        <group key={x} position={[x, 0.018, 0.012]}>
          <mesh material={dark}><cylinderGeometry args={[0.042, 0.044, 0.032, 22]} /></mesh>
          <mesh position={[0, 0.018, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.03, 0.011, 8, 20]} /><meshStandardMaterial color="#3a3a3c" roughness={0.8} /></mesh>
        </group>
      ))}
      {cordTo ? (
        <mesh>
          <tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(0.11, 0.01, 0.03), new THREE.Vector3(0.18, 0.004, 0.08), new THREE.Vector3((0.18 + cordTo[0]) / 2, 0.004, (0.1 + cordTo[2]) / 2), new THREE.Vector3(...cordTo)]), 24, 0.0035, 6, false]} />
          <meshStandardMaterial color="#141414" roughness={0.6} />
        </mesh>
      ) : null}
    </group>
  );
};

/** 畳んで置いた眼鏡（レンズは上を向く） */
export const Glasses: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const rim = useMemo(() => new THREE.MeshStandardMaterial({ color: "#3b332c", roughness: 0.35, metalness: 0.3 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {[-0.031, 0.031].map((x) => (
        <group key={x} position={[x, 0.012, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={rim}><torusGeometry args={[0.024, 0.0026, 8, 32]} /></mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.023, 28]} /><meshStandardMaterial color="#c9d6dc" transparent opacity={0.18} roughness={0.05} metalness={0.2} /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.014, -0.006]} rotation={[0, 0, Math.PI / 2]} material={rim}><cylinderGeometry args={[0.0022, 0.0022, 0.016, 6]} /></mesh>
      {/* 畳んだつる（レンズの下に重なる2本） */}
      {[0.008, 0.016].map((z, k) => <mesh key={z} position={[k ? 0.004 : -0.004, 0.004, z]} rotation={[0, k ? 0.06 : -0.06, 0]} material={rim}><boxGeometry args={[0.112, 0.003, 0.0035]} /></mesh>)}
    </group>
  );
};

/** 現金を入れた布のバッグ（口をひもで絞った形） */
const MoneyBag: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const geo = useMemo(() => {
    const pts = [[0, 0], [0.09, 0.004], [0.12, 0.03], [0.13, 0.09], [0.118, 0.15], [0.085, 0.19], [0.05, 0.215], [0.042, 0.228], [0.055, 0.25], [0.07, 0.27], [0.05, 0.278], [0, 0.28]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 28);
  }, []);
  const tex = canvasBagTex();
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[1, 1, 0.78]}>
      <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
      <mesh position={[0, 0.226, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.046, 0.006, 8, 20]} /><meshStandardMaterial color="#4a3f30" roughness={0.9} /></mesh>
    </group>
  );
};

/** 札の束（20ドル札の大きさ。帯つき） */
const CashBundle: React.FC<{ position: V3; rotY?: number; h?: number }> = ({ position, rotY = 0, h = 0.024 }) => {
  const tex = billTex();
  return <mesh position={[position[0], position[1] + h / 2, position[2]]} rotation={[0, rotY, 0]} castShadow receiveShadow><boxGeometry args={[0.156, h, 0.066]} /><meshStandardMaterial map={tex} roughness={0.75} /></mesh>;
};

/** スタンプ台（ふたを開けた金属の箱と、濃い紺のインクの面） */
const StampPad: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const tin = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5a5e64", roughness: 0.4, metalness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.008, 0]} material={tin} castShadow receiveShadow><boxGeometry args={[0.11, 0.016, 0.075]} /></mesh>
      <mesh position={[0, 0.0165, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.096, 0.062]} /><meshStandardMaterial color="#1e2436" roughness={0.75} /></mesh>
      {/* 後ろへ開いたふた */}
      <mesh position={[0, 0.03, -0.05]} rotation={[-1.3, 0, 0]} material={tin}><boxGeometry args={[0.11, 0.075, 0.006]} /></mesh>
    </group>
  );
};
/** ゴム印（木の持ち手と、下のゴムの台。立てて置く） */
const RubberStamp: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8a5a34", roughness: 0.5 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.006, 0]}><boxGeometry args={[0.06, 0.012, 0.024]} /><meshStandardMaterial color="#2a2420" roughness={0.8} /></mesh>
      <mesh position={[0, 0.02, 0]} material={wood} castShadow><boxGeometry args={[0.064, 0.016, 0.028]} /></mesh>
      <mesh position={[0, 0.05, 0]} material={wood} castShadow><cylinderGeometry args={[0.009, 0.012, 0.045, 12]} /></mesh>
      <mesh position={[0, 0.08, 0]} material={wood} castShadow><sphereGeometry args={[0.017, 14, 10]} /></mesh>
    </group>
  );
};
/** たたんだ新聞（2つ折りの束。上の面に見出しと写真の形） */
const FoldedPaper: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.006, 0]} castShadow receiveShadow><boxGeometry args={[0.3, 0.012, 0.37]} /><meshStandardMaterial color="#d4d0c4" roughness={0.95} /></mesh>
    <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.3, 0.37]} /><meshStandardMaterial map={newsTex()} roughness={0.95} /></mesh>
    {/* 折り目の側（手前）は丸く */}
    <mesh position={[0, 0.006, 0.185]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.006, 0.006, 0.3, 10]} /><meshStandardMaterial color="#d4d0c4" roughness={0.95} /></mesh>
  </group>
);
/** 紙コップ（白、少し細くなる胴。上のふちは巻いた形） */
const PaperCup: React.FC<{ position: V3 }> = ({ position }) => (
  <group position={position}>
    <mesh position={[0, 0.05, 0]} castShadow><cylinderGeometry args={[0.038, 0.029, 0.1, 22, 1, true]} /><meshStandardMaterial color="#ece8de" roughness={0.6} side={THREE.DoubleSide} /></mesh>
    <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.038, 0.0025, 6, 24]} /><meshStandardMaterial color="#f2eee6" roughness={0.6} /></mesh>
    <mesh position={[0, 0.082, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 22]} /><meshStandardMaterial color="#3a2618" roughness={0.2} /></mesh>
  </group>
);
/** 走り書きの伝言の紙を重ねた山（少しずつずらして何枚も） */
const SlipPile: React.FC<{ position: V3; rotY?: number; n: number }> = ({ position, rotY = 0, n }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    {Array.from({ length: n }, (_, k) => (
      <mesh key={k} position={[(random(`sp${k}`) - 0.5) * 0.09, 0.0008 + k * 0.0009, (random(`sq${k}`) - 0.5) * 0.07]} rotation={[-Math.PI / 2, 0, (random(`sr${k}`) - 0.5) * 0.7]} receiveShadow>
        <planeGeometry args={[0.1, 0.125]} />
        <meshStandardMaterial map={slipTex(k)} roughness={0.95} />
      </mesh>
    ))}
  </group>
);
/** 茶封筒（留め金つき。口から書式の紙の束が少し出ている） */
export const ManilaEnvelope: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.006, 0]} castShadow receiveShadow><boxGeometry args={[0.25, 0.012, 0.33]} /><meshStandardMaterial color="#b88f58" roughness={0.9} /></mesh>
    <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[0.25, 0.33]} /><meshStandardMaterial map={manilaEnvTex()} roughness={0.9} /></mesh>
    {/* 口のふた（奥）と留め金 */}
    <mesh position={[0, 0.0135, -0.15]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[0.25, 0.03]} /><meshStandardMaterial color="#a57f4c" roughness={0.9} /></mesh>
    <mesh position={[0, 0.015, -0.13]}><boxGeometry args={[0.026, 0.003, 0.01]} /><meshStandardMaterial color="#b8a060" metalness={0.6} roughness={0.35} /></mesh>
    {/* 中から出た書式の紙（3枚、少しずらして） */}
    {[0, 1, 2].map((k) => (
      <mesh key={k} position={[0.03 + k * 0.012, 0.0145 + k * 0.0009, -0.12 + k * 0.006]} rotation={[-Math.PI / 2, 0, 0.05 - k * 0.04]}><planeGeometry args={[0.216, 0.15]} /><meshStandardMaterial map={formTex(k)} roughness={0.95} /></mesh>
    ))}
  </group>
);

/** 貸金庫の細長い箱（ふたは閉じたまま、手前に取っ手） */
const DepositBox: React.FC<{ position: V3; rotY?: number }> = ({ position, rotY = 0 }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9ea1a4", roughness: 0.4, metalness: 0.45 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.038, 0]} material={steel} castShadow receiveShadow><boxGeometry args={[0.13, 0.075, 0.56]} /></mesh>
      <mesh position={[0, 0.0765, 0]}><boxGeometry args={[0.124, 0.002, 0.55]} /><meshStandardMaterial color="#8b8e91" roughness={0.45} metalness={0.45} /></mesh>
      <mesh position={[0, 0.04, 0.29]} material={steel}><boxGeometry args={[0.06, 0.016, 0.02]} /></mesh>
    </group>
  );
};

/** 貸金庫の壁（扉の並びは模様。扉の大きさは 0.25×0.125m）。前が +z */
const DepositWall: React.FC<{ position: V3; rotY?: number; w: number; h: number; steel?: boolean }> = ({ position, rotY = 0, w, h, steel = false }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(depositTex(steel), w, h), roughness: 0.4, metalness: 0.35 }), [w, h, steel]);
  const trim = steel ? "#5c6064" : "#5a3e26";
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.12 + h / 2, 0]} material={mat}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[0, 0.06, 0.02]}><boxGeometry args={[w + 0.1, 0.12, 0.06]} /><meshStandardMaterial color={trim} roughness={0.6} /></mesh>
      <mesh position={[0, 0.12 + h + 0.05, 0.02]}><boxGeometry args={[w + 0.1, 0.1, 0.06]} /><meshStandardMaterial color={trim} roughness={0.6} /></mesh>
    </group>
  );
};

/** 窓（外は光る面。ブラインドは上まで上げて、板は描かない）。前が +z（部屋の内側） */
export const Window13: React.FC<{ position: V3; rotY?: number; w: number; h: number; outside: React.ReactNode }> = ({ position, rotY = 0, w, h, outside }) => {
  const al = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a7a9a6", roughness: 0.4, metalness: 0.4 }), []);
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      {outside}
      {[-1, 1].map((s) => <mesh key={`v${s}`} position={[s * (w / 2 + 0.03), 0, 0.03]} material={al}><boxGeometry args={[0.06, h + 0.12, 0.06]} /></mesh>)}
      {[-1, 1].map((s) => <mesh key={`h${s}`} position={[0, s * (h / 2 + 0.03), 0.03]} material={al}><boxGeometry args={[w + 0.12, 0.06, 0.06]} /></mesh>)}
      <mesh position={[0, 0, 0.03]} material={al}><boxGeometry args={[0.05, h, 0.05]} /></mesh>
      <mesh position={[0, -h / 2 - 0.08, 0.1]}><boxGeometry args={[w + 0.2, 0.04, 0.2]} /><meshStandardMaterial color="#cfcac0" roughness={0.7} /></mesh>
      {/* 上げたブラインドの束 */}
      <mesh position={[0, h / 2 - 0.07, 0.08]}><boxGeometry args={[w + 0.06, 0.12, 0.05]} /><meshStandardMaterial color="#dedad0" roughness={0.7} /></mesh>
    </group>
  );
};
/** 窓の外：光る面（色）か、夜の街の灯り（ぼけた点） */
export const Outside: React.FC<{ w: number; h: number; color?: string; tex?: THREE.Texture; k?: number; opacity?: number; z?: number }> = ({ w, h, color = "#dfe4e6", tex, k = 1, opacity = 1, z = 0.004 }) => (
  <mesh position={[0, 0, z]}>
    <planeGeometry args={[w, h]} />
    <meshStandardMaterial color="#000" emissive={tex ? "#ffffff" : color} emissiveMap={tex ?? null} emissiveIntensity={k} roughness={1} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);

/** 部屋の床・天井・壁（x0〜x1、z0〜z1、高さ h）。床の材質を渡す */
export const Room: React.FC<{ x0: number; x1: number; z0: number; z1: number; h: number; wall: string; floor: THREE.Material; tiles?: boolean }> = ({ x0, x1, z0, z1, h, wall, floor, tiles = true }) => {
  const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const ceil = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(ceilTex(), w / 0.6, d / 0.6), roughness: 0.95 }), [w, d]);
  const wm = useMemo(() => new THREE.MeshStandardMaterial({ color: wall, roughness: 0.92 }), [wall]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0, cz]} material={floor} receiveShadow><planeGeometry args={[w, d]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[cx, h, cz]} material={tiles ? ceil : wm}><planeGeometry args={[w, d]} /></mesh>
      <mesh position={[cx, h / 2, z0]} material={wm} receiveShadow><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[cx, h / 2, z1]} rotation={[0, Math.PI, 0]} material={wm}><planeGeometry args={[w, h]} /></mesh>
      <mesh position={[x0, h / 2, cz]} rotation={[0, Math.PI / 2, 0]} material={wm} receiveShadow><planeGeometry args={[d, h]} /></mesh>
      <mesh position={[x1, h / 2, cz]} rotation={[0, -Math.PI / 2, 0]} material={wm} receiveShadow><planeGeometry args={[d, h]} /></mesh>
      {/* 床の際の帯（幅木） */}
      <mesh position={[cx, 0.05, z0 + 0.006]}><planeGeometry args={[w, 0.1]} /><meshStandardMaterial color="#3e3a36" roughness={0.7} /></mesh>
      <mesh position={[x0 + 0.006, 0.05, cz]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[d, 0.1]} /><meshStandardMaterial color="#3e3a36" roughness={0.7} /></mesh>
      <mesh position={[x1 - 0.006, 0.05, cz]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[d, 0.1]} /><meshStandardMaterial color="#3e3a36" roughness={0.7} /></mesh>
    </group>
  );
};

/** 机の上の灯り（首の曲がる卓上灯。笠の中だけ光る） */
export const DeskLamp: React.FC<{ position: V3; rotY?: number; on?: number }> = ({ position, rotY = 0, on = 1 }) => {
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#2a2c2a", roughness: 0.5, metalness: 0.3 }), []);
  const spot = useMemo(() => {
    const l = new THREE.SpotLight("#ffd9a8", 0, 2.6, 0.9, 0.7, 1.6);
    l.position.set(0.2, 0.42, 0);
    l.target.position.set(0.32, -0.1, 0);
    l.castShadow = true;
    l.shadow.mapSize.set(1024, 1024);
    return l;
  }, []);
  spot.intensity = 3.2 * on;
  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <mesh position={[0, 0.012, 0]} material={dark} castShadow><cylinderGeometry args={[0.08, 0.09, 0.024, 20]} /></mesh>
      <mesh position={[0.06, 0.22, 0]} rotation={[0, 0, -0.32]} material={dark}><cylinderGeometry args={[0.009, 0.009, 0.42, 8]} /></mesh>
      <mesh position={[0.2, 0.44, 0]} rotation={[0, 0, 0.9]} material={dark}><cylinderGeometry args={[0.04, 0.1, 0.14, 18, 1, true]} /></mesh>
      <mesh position={[0.21, 0.425, 0]} rotation={[0, 0, 0.9]}><circleGeometry args={[0.04, 16]} /><meshStandardMaterial color="#000" emissive="#ffe0b8" emissiveIntensity={1.2 * on} side={THREE.DoubleSide} /></mesh>
      <primitive object={spot} />
      <primitive object={spot.target} />
    </group>
  );
};

/* ---------- fbi_office_97：1997〜1998年の FBI の事務所 ---------- */

/** 机6つの並び（使う人の側が +z）。机の中心 */
const FBI_DESKS: [number, number][] = [[-2.6, -1.6], [0, -1.6], [2.6, -1.6], [-2.6, 1.0], [0, 1.0], [2.6, 1.0]];

/** 事務所の部屋（x -5〜5、z -4〜4、高さ 2.75）。東の壁（x=5）に窓3つ、奥の壁（z=-4）に掲示板とファイル棚 */
const FbiRoom: React.FC<{ outside: (w: number, h: number) => React.ReactNode; lights: number; skip?: number[] }> = ({ outside, lights, skip = [] }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(carpetTex(), 10, 8), roughness: 1 }), []);
  const cork = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(corkTex(), 2, 1.2), roughness: 1 }), []);
  return (
    <group>
      <Room x0={-5} x1={5} z0={-4} z1={4} h={2.75} wall="#cbc6b8" floor={floor} />
      {[-2.6, 0, 2.6].map((z) => <Window13 key={z} position={[4.99, 1.55, z]} rotY={-Math.PI / 2} w={1.5} h={1.3} outside={outside(1.5, 1.3)} />)}
      <CeilingLights y={2.74} xs={[-2.6, 0, 2.6]} zs={[-1.6, 1.4]} w={0.55} d={1.15} glow={0.9 * lights} />
      {lights > 0.2 ? [[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.4], [2.6, 1.4], [0, 0]].map(([x, z], k) => <pointLight key={k} position={[x, 2.4, z]} intensity={6 * lights} distance={9} decay={1.6} color="#eef2e8" />) : null}
      {/* 奥の壁の掲示板（コルク）：紙と道路地図。写真は貼らない */}
      <group position={[-1.6, 1.5, -3.985]}>
        <mesh position={[0, 0, 0.005]}><boxGeometry args={[1.9, 1.08, 0.03]} /><meshStandardMaterial color="#6e5236" roughness={0.7} /></mesh>
        <mesh position={[0, 0, 0.022]} material={cork}><planeGeometry args={[1.8, 0.98]} /></mesh>
        <mesh position={[0.2, 0.05, 0.026]} rotation={[0, 0, -0.02]}><planeGeometry args={[0.72, 0.54]} /><meshStandardMaterial map={roadMapTex()} roughness={0.9} /></mesh>
        {[[-0.6, 0.18, 0.04, 1], [-0.62, -0.25, -0.03, 2], [0.72, 0.22, 0.05, 3], [0.7, -0.24, -0.04, 4], [-0.25, -0.33, 0.02, 0]].map(([x, y, r, s], k) => (
          <mesh key={k} position={[x, y, 0.027 + k * 0.0005]} rotation={[0, 0, r]}><planeGeometry args={[0.216 * 0.95, 0.279 * 0.95]} /><meshStandardMaterial map={typedTex(10 + s)} roughness={0.95} /></mesh>
        ))}
        {[[0.2 - 0.33, 0.3], [0.2 + 0.33, 0.3], [-0.6, 0.3], [0.72, 0.34], [-0.62, -0.12], [0.7, -0.12], [-0.25, -0.2]].map(([x, y], k) => (
          <mesh key={`p${k}`} position={[x, y, 0.035]}><sphereGeometry args={[0.009, 10, 8]} /><meshStandardMaterial color={["#3a5a8a", "#d8c05a", "#2e6a4a"][k % 3]} roughness={0.4} /></mesh>
        ))}
      </group>
      {/* 奥の壁のファイル棚（4段の引き出し）の列 */}
      {[0.9, 1.4, 1.9, 2.4, 2.9, 3.4, 3.9].map((x) => <FilingCabinet key={x} position={[x, 0, -3.66]} color="#6e726c" />)}
      {/* 西の壁の棚とファイルの箱 */}
      <group position={[-4.7, 0, 1.0]} rotation={[0, Math.PI / 2, 0]}>
        {[0.04, 0.5, 0.96, 1.42, 1.88].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[2.4, 0.03, 0.42]} /><meshStandardMaterial color="#76797c" roughness={0.5} metalness={0.4} /></mesh>)}
        {[-1.18, 1.18].map((x) => <mesh key={x} position={[x, 0.95, 0]}><boxGeometry args={[0.04, 1.9, 0.42]} /><meshStandardMaterial color="#686b6e" roughness={0.5} metalness={0.4} /></mesh>)}
        {[0.055, 0.515, 0.975, 1.435].flatMap((y, r) => [-0.85, -0.4, 0.05, 0.5, 0.92].map((x, k) => (random(`sh${r}${k}`) < 0.8 ? <FileBox key={`${r}${k}`} position={[x, y, 0.02]} rotY={(random(`sr${r}${k}`) - 0.5) * 0.08} seed={r + k} /> : null)))}
      </group>
      {/* 机の並び（skip の机は場面ごとに作る） */}
      {FBI_DESKS.map(([x, z], i) => (skip.includes(i) ? null : <FbiDesk key={i} position={[x, 0, z]} seed={i} />))}
    </group>
  );
};

/** ふつうの机のひとそろい（机・パソコン・電話・紙・椅子） */
const FbiDesk: React.FC<{ position: V3; seed: number; chair?: boolean; phone?: boolean }> = ({ position, seed, chair = true, phone = true }) => (
  <group position={position}>
    <SteelDesk position={[0, 0, 0]} />
    <Computer97 position={[-0.38, DESK_TOP, -0.1]} rotY={0.12} glow={random(`dg${seed}`) < 0.6 ? 0.4 : 0} />
    {phone ? <Phone97 position={[0.5, DESK_TOP, -0.12]} rotY={-0.35} /> : null}
    <DocStack position={[0.22, DESK_TOP, 0.12]} rotY={(random(`dr${seed}`) - 0.5) * 0.3} tex={typedTex(seed)} h={0.012 + random(`dh${seed}`) * 0.02} />
    <FolderPile position={[0.5, DESK_TOP, 0.22]} rotY={0.2} n={1 + Math.floor(random(`df${seed}`) * 3)} seed={seed} />
    {chair ? <OfficeChair position={[-0.2, 0, 0.62]} rotY={Math.PI + (random(`dc${seed}`) - 0.5) * 0.4} color="#2e3036" /> : null}
  </group>
);

/** 窓辺の机（東の窓の前。背が窓、使う人は西を向く）。g・h で使う */
const WINDOW_DESK: V3 = [4.45, 0, -2.6];

export const InsertFbiOffice013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const p = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const cams: Record<string, [CamKey, CamKey]> = {
    // 受話器を耳に当てる捜査官の後ろ姿（右後ろから。少しだけ寄る）
    a: [{ pos: [1.05, 1.55, 3.6], target: [-0.05, 1.25, 0.6], fov: 40 }, { pos: [1.0, 1.55, 3.45], target: [-0.05, 1.25, 0.6], fov: 40 }],
    // 事務所を引いて（南東の隅の高めから）
    b: [{ pos: [-4.3, 1.8, 3.6], target: [1.7, 0.95, -2.0], fov: 50 }, { pos: [-4.2, 1.8, 3.45], target: [1.7, 0.95, -2.0], fov: 50 }],
    // 冬の机の手元：電卓と一覧の紙（上から斜めに）
    c: [{ pos: [-1.72, 1.42, 1.18], target: [-2.55, 0.78, 0.94], fov: 38 }, { pos: [-1.74, 1.41, 1.17], target: [-2.55, 0.78, 0.94], fov: 38 }],
    // 夜の机：録音機とヘッドホン
    d: [{ pos: [3.05, 1.22, 1.78], target: [2.55, 0.8, 0.95], fov: 38 }, { pos: [3.02, 1.21, 1.73], target: [2.55, 0.8, 0.95], fov: 38 }],
    // ファイル棚と、手前の机のファイルの束（カメラは止める）
    e: [{ pos: [3.4, 1.35, -0.55], target: [2.2, 0.85, -3.7], fov: 44 }, { pos: [3.4, 1.35, -0.55], target: [2.2, 0.85, -3.7], fov: 44 }],
    // 起訴の書類の束と電話（少しだけ寄る）
    f: [{ pos: [0.42, 1.28, -0.72], target: [0.08, 0.77, -1.55], fov: 38 }, { pos: [0.4, 1.26, -0.78], target: [0.08, 0.77, -1.55], fov: 38 }],
    // 夜の窓辺の机：受話器を置いた電話とメモ、窓の外の街の灯り
    // 2026-12-01 checks：電話とメモが画面の下で字幕（F-105）の帯に隠れたので、少し下を向けた（約7度）
    g: [{ pos: [3.3, 1.28, -2.05], target: [4.6, 0.78, -2.75], fov: 42 }, { pos: [3.34, 1.27, -2.08], target: [4.6, 0.78, -2.75], fov: 42 }],
    // 冬の終わりの窓辺の机：厚いファイルを閉じる手元
    h: [{ pos: [4.25, 1.5, -1.55], target: [4.36, 0.8, -2.52], fov: 40 }, { pos: [4.25, 1.5, -1.55], target: [4.36, 0.8, -2.52], fov: 40 }],
    // 掲示板（捜査官の肩越し）
    i: [{ pos: [-0.62, 1.66, -2.05], target: [-1.55, 1.45, -4], fov: 42 }, { pos: [-0.66, 1.66, -2.12], target: [-1.55, 1.45, -4], fov: 42 }],
    // 夕方の机（0）：電話と、走り書きの伝言の紙の山（斜め上から。止める）
    j: [{ pos: [1.95, 1.34, -0.82], target: [2.85, 0.8, -1.75], fov: 42 }, { pos: [1.95, 1.34, -0.82], target: [2.85, 0.8, -1.75], fov: 42 }],
    // 冬の朝の窓辺の机：銀行の書式を入れた茶封筒（窓の白い光。止める）
    k: [{ pos: [3.55, 1.35, -2.0], target: [4.4, 0.78, -2.62], fov: 40 }, { pos: [3.55, 1.35, -2.0], target: [4.4, 0.78, -2.62], fov: 40 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant === "d" || variant === "g";
  const winter = variant === "c" || variant === "h" || variant === "k";
  const evening = variant === "j";
  const city = bokehTexture("charlotte013", ["#ffd9a0", "#ffe9c8", "#cfe0ff", "#ffc27a"], 46);
  const outside = (w: number, h: number) =>
    night ? <Outside w={w} h={h} tex={city} k={0.9} /> : evening ? <Outside w={w} h={h} tex={skyTex("sunset", "#7f8cb0", "#f0a46a", "#f8cf98", "#3a302a")} k={1.3} /> : <Outside w={w} h={h} color={winter ? "#d3d9de" : "#efe4cf"} k={winter ? 1.0 : 1.1} />;
  // 電卓のキーを押す動き（約1.6秒ごとに1回、ゆっくり）
  const press = variant === "c" ? Math.max(0, Math.sin((t * Math.PI * 2) / 1.6)) ** 3 : 0;
  // h：表紙を閉じる（2.6 rad の開きから 0 へ。はじめの1割は止め、6割で閉じる）
  const phi = variant === "h" ? 2.6 * (1 - interpolate(p, [0.1, 0.7], [0, 1], { ...clamp, easing: ease })) : 0;
  const SKIP: Record<string, number[]> = { a: [4], c: [3], d: [5], f: [1], j: [2] };
  const deskSkip = SKIP[variant] ?? [];
  return (
    <Stage fog={0.012} exposure={night ? 1.25 : 1.0} bloom={0} bg={night ? "#0a0c11" : "#a9aca8"} hemi={night ? ["#6a7286", "#14110e", 0.8] : ["#eef0ea", "#5a5246", winter ? 0.75 : 0.85]}>
      <Cam006 from={from} to={to} near={0.02} far={60} />
      {/* 窓から差す光（朝は低く暖かく、冬は白く弱く） */}
      {!night ? (
        <directionalLight position={evening ? [14, 2.4, 1] : [14, 6, winter ? -3 : 3]} intensity={evening ? 1.3 : winter ? 0.9 : 1.6} color={evening ? "#ffb47a" : winter ? "#e4ecf2" : "#ffe6c4"} castShadow
          shadow-mapSize={[2048, 2048]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      ) : null}
      <FbiRoom outside={outside} lights={night ? 0 : 1} skip={deskSkip} />
      {/* 夜：窓の外の街の明かりがうっすら入る（窓の枠と壁が見える程度） */}
      {night ? <pointLight position={[4.2, 1.9, -1.4]} intensity={1.6} distance={5} decay={1.6} color="#9aa6c4" /> : null}
      {/* a：机（4）で受話器を耳に当てて立つ捜査官。椅子は横へ */}
      {variant === "a" ? (
        <group>
          <FbiDesk position={[0, 0, 1.0]} seed={4} chair={false} phone={false} />
          <Phone97 position={[0.5, DESK_TOP, 0.92]} rotY={-0.35} handset={false} />
          <OfficeChair position={[0.75, 0, 1.95]} rotY={Math.PI - 0.9} color="#2e3036" />
          <Figure clip="Idle_Loop" position={[0.08, 0, 1.75]} rotationY={Math.PI - 0.2} build={AGENT_97} glasses={false} pose={PHONE_ARM} />
          <mesh>
            <tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(0.42, 0.85, 0.98), new THREE.Vector3(0.38, 0.98, 1.3), new THREE.Vector3(0.28, 1.3, 1.62), new THREE.Vector3(0.2, 1.52, 1.7)]), 20, 0.006, 6, false]} />
            <meshStandardMaterial color="#b0a890" roughness={0.6} />
          </mesh>
        </group>
      ) : null}
      {/* b：日曜の朝の事務所。座る人、立って話す人（みな後ろ姿か遠目） */}
      {variant === "b" ? (
        <group>
          <Figure clip="Sitting_Idle_Loop" position={seat(-2.8, -0.98, Math.PI)} rotationY={Math.PI} build={AGENT_SHIRT} glasses={false} />
          <Figure clip="Sitting_Talking_Loop" position={seat(-0.2, -0.98, Math.PI)} rotationY={Math.PI} build={AGENT_TAN} glasses={false} timeOffset={0.8} />
          <Figure clip="Sitting_Idle_Loop" position={seat(-2.8, 1.62, Math.PI)} rotationY={Math.PI} build={AGENT_W} glasses={false} timeOffset={1.6} />
          <Figure clip="Idle_Talking_Loop" position={[1.75, 0, -0.55]} rotationY={-2.2} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Loop" position={[1.15, 0, -0.95]} rotationY={0.9} build={AGENT_97B} glasses={false} timeOffset={0.5} />
          <Figure clip="Idle_Loop" position={[-1.3, 0, -3.1]} rotationY={Math.PI + 0.15} build={AGENT_SHIRT} glasses={false} timeOffset={1.1} />
        </group>
      ) : null}
      {/* c：冬の机（3）の手元。電卓、銀行の一覧の紙、札の量を書いた法律用箋、鉛筆 */}
      {variant === "c" ? (
        <group position={[-2.6, 0, 1.0]}>
          <SteelDesk position={[0, 0, 0]} />
          <Computer97 position={[-0.45, DESK_TOP, -0.12]} rotY={0.15} glow={0.4} keyboard={false} />
          <PrintCalc position={[0.12, DESK_TOP, -0.12]} rotY={-0.12} press={press} />
          <DocStack position={[-0.14, DESK_TOP, 0.12]} rotY={0.1} tex={listTex()} h={0.006} />
          <mesh position={[0.36, DESK_TOP + 0.002, 0.08]} rotation={[-Math.PI / 2, 0, -0.15]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(2)} roughness={0.95} /></mesh>
          <Pencil position={[0.3, DESK_TOP + 0.006, 0.2]} rotY={0.5} />
          {/* 右手の指がキーに、左手は一覧の紙に */}
          <Forearm position={[0.18, DESK_TOP + 0.12 - press * 0.006, 0.042]} rotation={[-0.35, Math.PI + 0.15, 0]} sleeve="#2a3040" point />
          <Forearm position={[-0.12, DESK_TOP + 0.03, 0.26]} rotation={[-0.1, Math.PI - 0.35, 0]} sleeve="#2a3040" />
        </group>
      ) : null}
      {/* d：夜の机（5）。録音機とヘッドホン、卓上灯だけが点いている */}
      {variant === "d" ? (
        <group position={[2.6, 0, 1.0]}>
          <SteelDesk position={[0, 0, 0]} />
          <Computer97 position={[-0.42, DESK_TOP, -0.12]} rotY={0.15} glow={0} keyboard={false} />
          <Recorder97 position={[0.05, DESK_TOP, -0.02]} rotY={-0.2} t={t} />
          <Headphones position={[0.0, DESK_TOP, 0.2]} rotY={0.35} cordTo={[0.12, 0.04, -0.2]} />
          <mesh position={[0.4, DESK_TOP + 0.002, 0.12]} rotation={[-Math.PI / 2, 0, 0.2]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(5)} roughness={0.95} /></mesh>
          <DeskLamp position={[0.55, DESK_TOP, -0.22]} rotY={-2.59} />
        </group>
      ) : null}
      {/* e：手前の机（2）にファイルの束を高く */}
      {variant === "e" ? (
        <group position={[2.6, 0, -1.6]}>
          <FolderPile position={[-0.2, DESK_TOP + 0.02, 0.05]} rotY={0.1} n={7} seed={21} />
          <FolderPile position={[0.25, DESK_TOP + 0.02, 0.12]} rotY={-0.15} n={4} seed={22} />
        </group>
      ) : null}
      {/* f：机（1）に起訴の書類の束（とじた束が2つ）と、受話器を置いた電話 */}
      {variant === "f" ? (
        <group position={[0, 0, -1.6]}>
          <SteelDesk position={[0, 0, 0]} />
          <Computer97 position={[-0.45, DESK_TOP, -0.12]} rotY={0.15} glow={0.4} keyboard={false} />
          <DocStack position={[0.06, DESK_TOP, 0.06]} rotY={0.06} tex={typedTex(31, true)} h={0.03} staple />
          <DocStack position={[0.12, DESK_TOP, -0.2]} rotY={-0.1} tex={typedTex(32)} h={0.018} staple />
          <Phone97 position={[0.48, DESK_TOP, -0.05]} rotY={-0.5} />
          <OfficeChair position={[-0.2, 0, 0.66]} rotY={Math.PI + 0.3} color="#2e3036" />
        </group>
      ) : null}
      {/* g・h：窓辺の机 */}
      {variant === "g" || variant === "h" ? (
        <group position={WINDOW_DESK}>
          <SteelDesk position={[0, 0, 0]} rotY={-Math.PI / 2} w={1.4} />
          <group rotation={[0, -Math.PI / 2, 0]}>
            {variant === "g" ? (
              <group>
                <Phone97 position={[0.3, DESK_TOP, -0.1]} rotY={-0.3} />
                <mesh position={[-0.05, DESK_TOP + 0.002, 0.08]} rotation={[-Math.PI / 2, 0, 0.12]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(8)} roughness={0.95} /></mesh>
                <Pencil position={[0.05, DESK_TOP + 0.006, 0.12]} rotY={-0.7} />
                <DeskLamp position={[-0.5, DESK_TOP, -0.2]} rotY={-0.3} />
              </group>
            ) : (
              <group>
                <ClosingFile position={[0.05, DESK_TOP, 0.06]} phi={phi} />
                <FolderPile position={[-0.42, DESK_TOP, -0.05]} rotY={0.1} n={3} seed={41} />
              </group>
            )}
          </group>
        </group>
      ) : null}
      {/* j：夕方の机（2。窓のそば）。受話器を置いた電話と、走り書きの伝言の紙が重なった山、黄色い法律用箋 */}
      {variant === "j" ? (
        <group position={[2.6, 0, -1.6]}>
          <SteelDesk position={[0, 0, 0]} />
          <Computer97 position={[-0.45, DESK_TOP, -0.12]} rotY={0.15} glow={0.4} keyboard={false} />
          <Phone97 position={[0.3, DESK_TOP, -0.1]} rotY={-0.35} />
          <SlipPile position={[0.02, DESK_TOP, 0.1]} rotY={0.1} n={11} />
          <mesh position={[0.42, DESK_TOP + 0.002, 0.16]} rotation={[-Math.PI / 2, 0, -0.25]}><planeGeometry args={[0.216, 0.356]} /><meshStandardMaterial map={legalTex(12)} roughness={0.95} /></mesh>
          <Pencil position={[0.2, DESK_TOP + 0.006, 0.25]} rotY={0.4} />
          <OfficeChair position={[-0.2, 0, 0.7]} rotY={Math.PI + 0.5} color="#2e3036" />
        </group>
      ) : null}
      {/* k：冬の朝の窓辺の机。茶封筒（中に銀行の書式の紙） */}
      {variant === "k" ? (
        <group position={WINDOW_DESK}>
          <SteelDesk position={[0, 0, 0]} rotY={-Math.PI / 2} w={1.4} />
          <group rotation={[0, -Math.PI / 2, 0]}>
            <ManilaEnvelope position={[0.02, DESK_TOP, 0.08]} rotY={-0.12} />
            <FolderPile position={[-0.45, DESK_TOP, -0.05]} rotY={0.1} n={2} seed={45} />
            <Pencil position={[0.3, DESK_TOP + 0.005, 0.2]} rotY={-0.5} />
          </group>
        </group>
      ) : null}
      {/* i：掲示板の前に立つ捜査官（肩越し） */}
      {variant === "i" ? <Figure clip="Idle_Loop" position={[-1.05, 0, -2.95]} rotationY={Math.PI + 0.12} build={AGENT_97B} glasses={false} /> : null}
    </Stage>
  );
};

/** 厚いファイル（マニラの表紙、中に紙の束）。phi は表紙の開き（0 で閉じた形、π で左に開ききった形）。表紙をつまむ右手がついて動く */
const ClosingFile: React.FC<{ position: V3; phi: number }> = ({ position, phi }) => {
  const manila = useMemo(() => new THREE.MeshStandardMaterial({ color: "#cdb27e", roughness: 0.9 }), []);
  const W = 0.24, D = 0.31, T = 0.045;
  const hinge: V3 = [-W / 2, T + 0.004, 0];
  // 表紙のふち（ちょうつがいの反対側）の位置
  const ex = hinge[0] + W * Math.cos(phi), ey = hinge[1] + W * Math.sin(phi);
  return (
    <group position={position}>
      <mesh position={[0, 0.002, 0]} material={manila} receiveShadow><boxGeometry args={[W + 0.01, 0.004, D + 0.01]} /></mesh>
      <mesh position={[0, 0.004 + T / 2, 0]} castShadow receiveShadow><boxGeometry args={[W - 0.008, T, D - 0.01]} /><meshStandardMaterial color="#e6dfcd" roughness={0.95} /></mesh>
      <mesh position={[0.002, T + 0.0045, 0]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[W - 0.02, D - 0.03]} /><meshStandardMaterial map={typedTex(44)} roughness={0.95} /></mesh>
      {/* 背（左の厚み） */}
      <mesh position={[-W / 2 - 0.002, (T + 0.008) / 2, 0]} material={manila}><boxGeometry args={[0.004, T + 0.008, D + 0.01]} /></mesh>
      {/* 表紙：ちょうつがいを軸に回す。表と裏は同じ色（裏返しの明暗の反転を出さない） */}
      <group position={hinge} rotation={[0, 0, phi]}>
        <mesh position={[W / 2 + 0.005, 0.002, 0]} material={manila} castShadow><boxGeometry args={[W + 0.01, 0.004, D + 0.01]} /></mesh>
      </group>
      <Forearm position={[ex + 0.012, ey + 0.03, 0.09]} rotation={[-0.2, Math.PI + 0.35, 0]} sleeve="#2a3040" />
    </group>
  );
};

/* ---------- case_boxes：判決の紙と段ボールの箱 ---------- */

export const InsertCaseBoxes013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const cams: Record<string, [CamKey, CamKey]> = {
    // 夕方：床に置いた箱の山と、上の紙の束（少しだけ寄る）
    a: [{ pos: [1.0, 1.3, 1.5], target: [0.0, 0.42, -0.05], fov: 40 }, { pos: [0.96, 1.28, 1.42], target: [0.0, 0.42, -0.05], fov: 40 }],
    // 昼：机の判決の紙の束と眼鏡
    b: [{ pos: [0.5, 1.22, 0.62], target: [0.02, 0.77, -0.05], fov: 36 }, { pos: [0.47, 1.2, 0.58], target: [0.02, 0.77, -0.05], fov: 36 }],
    // 夕方：箱の上の紙の束に寄る
    c: [{ pos: [0.3, 1.05, 0.36], target: [0.02, 0.63, -0.04], fov: 36 }, { pos: [0.28, 1.03, 0.33], target: [0.02, 0.63, -0.04], fov: 36 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const evening = variant !== "b";
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a5a48", roughness: 0.85 }), []);
  return (
    <Stage fog={0.02} exposure={1.0} bloom={0} bg={evening ? "#3a3026" : "#9a968c"} hemi={evening ? ["#f0dcc0", "#4a3c2c", 0.9] : ["#eef0ea", "#5a5246", 0.85]}>
      <Cam006 from={from} to={to} near={0.02} far={40} />
      {/* 窓（右奥）からの光：昼は白く、夕方は低く橙色 */}
      <directionalLight position={evening ? [6, 2.2, -3] : [5, 5, -2]} intensity={evening ? 2.0 : 1.4} color={evening ? "#ffc58e" : "#fff1dc"} castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      <Room x0={-3} x1={2.2} z0={-2.2} z1={3} h={2.7} wall={evening ? "#bfae96" : "#cfc8b8"} floor={floor} tiles={false} />
      <Window13 position={[2.19, 1.5, -0.9]} rotY={-Math.PI / 2} w={1.2} h={1.3} outside={<Outside w={1.2} h={1.3} color={evening ? "#f0b878" : "#e6eaea"} k={evening ? 1.0 : 1.1} />} />
      {/* 奥の棚の箱（ぼんやりと） */}
      <group position={[-0.6, 0, -2.0]}>
        {[0.04, 0.5, 0.96, 1.42].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[2.2, 0.03, 0.4]} /><meshStandardMaterial color="#6f7275" roughness={0.5} metalness={0.4} /></mesh>)}
        {[0.055, 0.515, 0.975].flatMap((y, r) => [-0.8, -0.35, 0.1, 0.55].map((x, k) => <FileBox key={`${r}${k}`} position={[x, y, 0.02]} seed={r * 3 + k} />))}
      </group>
      {/* 木の机（b だけ。a・c は床に置いた箱） */}
      <group position={[0, 0, -0.1]} visible={variant === "b"}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[1.5, 0.04, 0.8]} /><meshStandardMaterial color="#6a4a30" roughness={0.55} /></mesh>
        {[[-0.7, -0.35], [0.7, -0.35], [-0.7, 0.35], [0.7, 0.35]].map(([x, z], k) => <mesh key={k} position={[x, 0.36, z]}><boxGeometry args={[0.05, 0.72, 0.05]} /><meshStandardMaterial color="#5a3e28" roughness={0.6} /></mesh>)}
      </group>
      {variant === "b" ? (
        <group>
          <DocStack position={[0.02, 0.76, -0.06]} rotY={0.05} tex={typedTex(51, true)} h={0.022} staple />
          <DocStack position={[-0.32, 0.76, -0.18]} rotY={-0.12} tex={typedTex(52)} h={0.014} />
          <Glasses position={[0.12, 0.783, 0.02]} rotY={-0.5} />
          <Pencil position={[-0.12, 0.765, 0.14]} rotY={0.3} />
        </group>
      ) : (
        <group>
          {/* 床に置いた、ふたを閉めた箱を2段と、その上の判決の紙の束 */}
          <group position={[0.0, 0, -0.05]}>
            <FileBox position={[-0.24, 0, 0]} rotY={0.04} seed={2} />
            <FileBox position={[0.22, 0, 0.02]} rotY={-0.03} seed={3} />
            <FileBox position={[0.0, 0.31, 0.0]} rotY={0.06} seed={1} />
            <DocStack position={[0.01, 0.62, 0.0]} rotY={-0.05} tex={typedTex(53, true)} h={0.02} staple />
          </group>
          <FileBox position={[-0.62, 0, 0.35]} rotY={0.3} seed={0} />
          <FileBox position={[0.75, 0, -0.35]} rotY={-0.2} seed={5} />
        </group>
      )}
    </Stage>
  );
};

/* ---------- bank_97：1990年代の銀行 ---------- */

/** 窓口のカウンター（木の腰板、石の天板、ガラスの仕切り）。x0〜x1、z は客の側の面。窓口の人は描かない */
const TellerCounter: React.FC<{ x0: number; x1: number; z: number }> = ({ x0, x1, z }) => {
  const w = x1 - x0, cx = (x0 + x1) / 2;
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.55 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a8894f", roughness: 0.35, metalness: 0.5 }), []);
  const sp = w / Math.floor(w / 1.5);
  const posts = Array.from({ length: Math.floor(w / 1.5) + 1 }, (_, k) => x0 + k * sp);
  return (
    <group>
      <mesh position={[cx, 0.52, z - 0.3]} material={wood} castShadow receiveShadow><boxGeometry args={[w, 1.04, 0.6]} /></mesh>
      {/* 腰板の枠（少し前に出す） */}
      {posts.slice(0, -1).map((x, k) => (
        <mesh key={k} position={[x + sp / 2, 0.55, z + 0.012]}><boxGeometry args={[sp - 0.25, 0.7, 0.02]} /><meshStandardMaterial color="#7a573c" roughness={0.5} /></mesh>
      ))}
      <mesh position={[cx, 1.06, z - 0.3]} castShadow receiveShadow><boxGeometry args={[w + 0.06, 0.04, 0.68]} /><meshStandardMaterial color="#d6cfc2" roughness={0.3} /></mesh>
      {/* ガラスの仕切り（窓口ごと）と真ちゅうの柱 */}
      {posts.map((x) => <mesh key={x} position={[x, 1.42, z - 0.5]} material={brass}><boxGeometry args={[0.05, 0.7, 0.05]} /></mesh>)}
      {posts.slice(0, -1).map((x, k) => (
        <group key={`g${k}`}>
          <mesh position={[x + (posts[k + 1] - x) / 2, 1.5, z - 0.5]}><planeGeometry args={[posts[k + 1] - x - 0.05, 0.54]} /><meshStandardMaterial color="#cfdde2" transparent opacity={0.16} roughness={0.05} metalness={0.3} side={THREE.DoubleSide} depthWrite={false} /></mesh>
          <mesh position={[x + (posts[k + 1] - x) / 2, 1.78, z - 0.5]} material={brass}><boxGeometry args={[posts[k + 1] - x, 0.04, 0.05]} /></mesh>
        </group>
      ))}
    </group>
  );
};

/** 銀行のロビー（x -6〜6、z -4〜4）。窓口は z=-1.6 */
const BankLobby: React.FC = () => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex(), 12, 8), roughness: 0.35 }), []);
  return (
    <group>
      <Room x0={-6} x1={6} z0={-4} z1={4} h={3.2} wall="#d6cbb4" floor={floor} />
      <TellerCounter x0={-4.5} x1={4.5} z={-1.6} />
      {/* 窓口の奥の壁：木の羽目板と戸棚（文字・しるしなし） */}
      <mesh position={[0, 1.1, -3.98]}><planeGeometry args={[12, 2.2]} /><meshStandardMaterial color="#7a5a3e" roughness={0.6} /></mesh>
      {[-3, -1, 1, 3].map((x) => <mesh key={x} position={[x, 0.55, -3.7]}><boxGeometry args={[1.6, 1.1, 0.5]} /><meshStandardMaterial color="#6a4a32" roughness={0.55} /></mesh>)}
      {/* 客の側の記入台と、植木 */}
      <group position={[-4.6, 0, 1.8]}>
        <mesh position={[0, 1.02, 0]} castShadow><boxGeometry args={[1.2, 0.05, 0.6]} /><meshStandardMaterial color="#d6cfc2" roughness={0.3} /></mesh>
        <mesh position={[0, 0.5, 0]}><boxGeometry args={[1.0, 1.0, 0.4]} /><meshStandardMaterial color="#6a4a32" roughness={0.55} /></mesh>
      </group>
      <group position={[5.2, 0, 2.6]}>
        <mesh position={[0, 0.25, 0]}><cylinderGeometry args={[0.25, 0.2, 0.5, 18]} /><meshStandardMaterial color="#5e4a36" roughness={0.7} /></mesh>
        {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[Math.cos(k * 1.3) * 0.15, 0.85 + k * 0.08, Math.sin(k * 1.3) * 0.15]}><sphereGeometry args={[0.3, 12, 10]} /><meshStandardMaterial color="#3e5a36" roughness={0.9} /></mesh>)}
      </group>
      <CeilingLights y={3.19} xs={[-3, 0, 3]} zs={[-0.6, 2.0]} w={0.6} d={0.6} glow={1.0} />
      {[[-3, -0.6], [0, -0.6], [3, -0.6], [0, 2.2]].map(([x, z], k) => <pointLight key={k} position={[x, 2.9, z]} intensity={9} distance={10} decay={1.6} color="#fff2dc" />)}
    </group>
  );
};

/** 貸金庫の部屋（銀行A：真ちゅう）。奥の壁 z=-3 と左の壁 x=-3 が貸金庫、真ん中に机 */
const DepositRoomA: React.FC = () => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(carpetTex(), 6, 6), color: "#a39a8e", roughness: 1 }), []);
  return (
    <group>
      <Room x0={-3} x1={3} z0={-3} z1={3} h={2.6} wall="#d2c8b4" floor={floor} />
      <DepositWall position={[0, 0, -2.97]} w={5.8} h={2.0} />
      <DepositWall position={[-2.97, 0, 0]} rotY={Math.PI / 2} w={5.8} h={2.0} />
      {/* 真ん中の机（箱を置いて中を見る台） */}
      <group position={[0, 0, -0.6]}>
        <mesh position={[0, 0.88, 0]} castShadow receiveShadow><boxGeometry args={[1.3, 0.04, 0.62]} /><meshStandardMaterial color="#d6cfc2" roughness={0.3} /></mesh>
        <mesh position={[0, 0.43, 0]}><boxGeometry args={[1.1, 0.86, 0.46]} /><meshStandardMaterial color="#6a4a32" roughness={0.55} /></mesh>
      </group>
      <CeilingLights y={2.59} xs={[-1.4, 1.4]} zs={[-1.5, 1.0]} w={0.6} d={0.6} glow={1.0} />
      {[[-1.4, -1.5], [1.4, -1.5], [0, 1.0]].map(([x, z], k) => <pointLight key={k} position={[x, 2.35, z]} intensity={6} distance={8} decay={1.6} color="#fff2dc" />)}
    </group>
  );
};

/** 別の銀行の貸金庫の部屋の入口（銀行B：鋼の扉）。手前の壁 z=0 の開口に格子の扉、奥に鋼の貸金庫 */
const DepositRoomB: React.FC = () => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ map: rep(stoneTex(), 6, 6), color: "#b8b4ac", roughness: 0.4 }), []);
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4e5256", roughness: 0.4, metalness: 0.5 }), []);
  const bars = Array.from({ length: 8 }, (_, k) => -0.56 + k * 0.16);
  return (
    <group>
      <Room x0={-4} x1={4} z0={-4} z1={4} h={2.8} wall="#c9c4b8" floor={floor} />
      {/* 手前の壁（開口 1.2×2.2 を残して3枚で） */}
      <mesh position={[-2.3, 1.4, 0]}><boxGeometry args={[3.4, 2.8, 0.4]} /><meshStandardMaterial color="#c3bdb0" roughness={0.8} /></mesh>
      <mesh position={[2.3, 1.4, 0]}><boxGeometry args={[3.4, 2.8, 0.4]} /><meshStandardMaterial color="#c3bdb0" roughness={0.8} /></mesh>
      <mesh position={[0, 2.5, 0]}><boxGeometry args={[1.2, 0.6, 0.4]} /><meshStandardMaterial color="#c3bdb0" roughness={0.8} /></mesh>
      {/* 開口の枠と格子の扉（棒は太く、数を少なく） */}
      {[-0.62, 0.62].map((x) => <mesh key={x} position={[x, 1.1, 0.21]} material={steel}><boxGeometry args={[0.08, 2.2, 0.06]} /></mesh>)}
      <mesh position={[0, 2.22, 0.21]} material={steel}><boxGeometry args={[1.32, 0.08, 0.06]} /></mesh>
      <group position={[0, 0, 0.12]}>
        {bars.map((x) => <mesh key={x} position={[x, 1.08, 0]} material={steel}><boxGeometry args={[0.035, 2.08, 0.035]} /></mesh>)}
        {[0.08, 1.05, 2.08].map((y) => <mesh key={y} position={[0, y, 0]} material={steel}><boxGeometry args={[1.16, 0.05, 0.04]} /></mesh>)}
      </group>
      {/* 奥の鋼の貸金庫（開口の向こう） */}
      <DepositWall position={[0, 0, -2.6]} w={3.2} h={2.0} steel />
      <DepositWall position={[-1.4, 0, -1.2]} rotY={Math.PI / 2} w={2.6} h={2.0} steel />
      <DepositWall position={[1.4, 0, -1.2]} rotY={-Math.PI / 2} w={2.6} h={2.0} steel />
      <pointLight position={[0, 2.4, -1.3]} intensity={6} distance={6} decay={1.6} color="#eef4f6" />
      <CeilingLights y={2.79} xs={[-1.5, 1.5]} zs={[1.8]} w={0.6} d={0.6} glow={1.0} />
      {[[-1.5, 1.8], [1.5, 1.8]].map(([x, z], k) => <pointLight key={k} position={[x, 2.5, z]} intensity={7} distance={8} decay={1.6} color="#fff2dc" />)}
    </group>
  );
};

export const InsertBank013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const p = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const cams: Record<string, [CamKey, CamKey]> = {
    // 窓口の前に立つ女性の後ろ姿（ロビーの後ろから。ほとんど止める）
    a: [{ pos: [1.55, 1.6, 3.2], target: [0.1, 1.2, -1.6], fov: 40 }, { pos: [1.5, 1.6, 3.1], target: [0.1, 1.2, -1.6], fov: 40 }],
    // 貸金庫の部屋：奥と左の壁が出会う隅を斜めから（止める）
    b: [{ pos: [2.2, 1.5, 1.9], target: [-2.0, 1.15, -2.5], fov: 46 }, { pos: [2.2, 1.5, 1.9], target: [-2.0, 1.15, -2.5], fov: 46 }],
    // カウンターの上のバッグと札の束（女性の側から。ゆっくり寄る。2026-11-30 checks：手元は丸い塊と腕の切り口に見えたので、手を描かない）
    c: [{ pos: [0.8, 1.52, -1.32], target: [-0.04, 1.1, -1.86], fov: 38 }, { pos: [0.7, 1.46, -1.42], target: [-0.04, 1.1, -1.86], fov: 38 }],
    // 貸金庫の部屋の別の角度：机の細長い箱と、奥の壁（止める）
    d: [{ pos: [-1.5, 1.4, 1.55], target: [0.25, 0.9, -1.2], fov: 42 }, { pos: [-1.5, 1.4, 1.55], target: [0.25, 0.9, -1.2], fov: 42 }],
    // 別の銀行：格子の扉の前の捜査官2人（止める）
    e: [{ pos: [0.35, 1.62, 3.7], target: [0, 1.2, -1.2], fov: 42 }, { pos: [0.35, 1.62, 3.7], target: [0, 1.2, -1.2], fov: 42 }],
    // 机に並べた箱と捜査官の手元（止める）
    f: [{ pos: [0.5, 1.5, 0.35], target: [0.02, 0.88, -0.62], fov: 40 }, { pos: [0.5, 1.5, 0.35], target: [0.02, 0.88, -0.62], fov: 40 }],
    // 窓口の奥の事務机（係の席の後ろから、机の上の書式とスタンプ台、その向こうの窓口のガラス。止める）
    // 2026-12-01 checks：書式と鉛筆が画面の下で字幕（F-105）の帯に隠れたので、少し下を向けた（約6度）
    g: [{ pos: [4.25, 1.52, -3.25], target: [2.45, 0.69, -2.45], fov: 46 }, { pos: [4.25, 1.52, -3.25], target: [2.45, 0.69, -2.45], fov: 46 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const lobby = variant === "a" || variant === "c" || variant === "g";
  return (
    <Stage fog={0.01} exposure={1.0} bloom={0} bg="#9a958a" hemi={["#f2ece0", "#5a4e40", 0.85]}>
      <Cam006 from={from} to={to} near={0.02} far={60} />
      <directionalLight position={[6, 8, 5]} intensity={0.7} color="#fff1dc" castShadow={variant === "c" || variant === "f"} shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-3} shadow-camera-right={3} shadow-camera-top={3} shadow-camera-bottom={-3} />
      {lobby ? <BankLobby /> : variant === "e" ? <DepositRoomB /> : <DepositRoomA />}
      {variant === "a" ? <Figure clip="Idle_Loop" position={[0.15, 0, -1.28]} rotationY={Math.PI + 0.1} build={MICHELLE_97} glasses={false} /> : null}
      {variant === "c" ? (
        <group position={[0, 1.08, -1.85]}>
          <MoneyBag position={[-0.28, 0, -0.05]} rotY={0.3} />
          {/* 窓口の方へ差し出した札の束（止めて置く） */}
          <group position={[0.08, 0, 0.06]}>
            <CashBundle position={[0, 0, 0]} rotY={0.08} />
            <CashBundle position={[0.004, 0.024, 0.003]} rotY={0.1} />
            <CashBundle position={[0.17, 0, -0.01]} rotY={-0.04} />
          </group>
        </group>
      ) : null}
      {variant === "d" ? <DepositBox position={[0.1, 0.9, -0.6]} rotY={0.25} /> : null}
      {/* g：窓口の奥の事務机（係は窓口の方を向いて座る。机の上に書式の束、スタンプ台、ゴム印、鉛筆）。人物なし */}
      {variant === "g" ? (
        <group>
          <SteelDesk position={[2.95, 0, -2.78]} rotY={Math.PI} w={1.3} />
          <group position={[2.95, 0, -2.78]} rotation={[0, Math.PI, 0]}>
            <DocStack position={[0.12, DESK_TOP, 0.05]} rotY={-0.08} tex={formTex(7)} h={0.022} />
            <DocStack position={[-0.2, DESK_TOP, 0.12]} rotY={0.14} tex={formTex(8)} h={0.008} />
            <StampPad position={[0.42, DESK_TOP, -0.02]} rotY={0.2} />
            <RubberStamp position={[0.4, DESK_TOP, 0.12]} rotY={-0.3} />
            <RubberStamp position={[0.5, DESK_TOP, 0.1]} rotY={0.4} />
            <Pencil position={[-0.05, DESK_TOP + 0.005, 0.24]} rotY={0.6} />
          </group>
          <OfficeChair position={[3.3, 0, -3.35]} rotY={0.4} color="#3a3a40" />
          <pointLight position={[2.9, 2.6, -2.9]} intensity={5} distance={4} decay={1.6} color="#fff2dc" />
        </group>
      ) : null}
      {variant === "e" ? (
        <group>
          <Figure clip="Idle_Loop" position={[-0.42, 0, 1.25]} rotationY={Math.PI + 0.12} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[0.48, 0, 1.2]} rotationY={Math.PI - 0.18} build={AGENT_97B} glasses={false} timeOffset={0.6} />
        </group>
      ) : null}
      {variant === "f" ? (
        <group position={[0, 0.9, -0.6]}>
          {[-0.36, -0.19, -0.02, 0.32].map((x, k) => <DepositBox key={x} position={[x, 0, (random(`df${k}`) - 0.5) * 0.04]} rotY={(random(`dr${k}`) - 0.5) * 0.05} />)}
          {/* 5つ目の箱を、手で奥へ押して列にそろえる */}
          <group position={[0.15, 0, 0.12 - interpolate(p, [0.1, 0.75], [0, 0.12], { ...clamp, easing: ease })]}>
            <DepositBox position={[0, 0, 0]} rotY={0.02} />
            <Forearm position={[0.0, 0.085, 0.37]} rotation={[-0.25, Math.PI, 0]} sleeve="#252b3a" />
          </group>
        </group>
      ) : null}
    </Stage>
  );
};

/* ---------- loomis_office：会社の施設の事務所・休憩室 ---------- */

/** 金庫の扉（閉じた厚い鉄の扉。ちょうつがいと取っ手だけ。鍵・時計・警報は描かない）。前が +z */
const VaultDoor: React.FC<{ position: V3 }> = ({ position }) => {
  const steel = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8d9194", roughness: 0.42, metalness: 0.35 }), []);
  const dark = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4a4d50", roughness: 0.5, metalness: 0.4 }), []);
  return (
    <group position={position}>
      <mesh position={[0, 1.17, 0.03]} material={dark}><boxGeometry args={[1.8, 2.34, 0.06]} /></mesh>
      <mesh position={[0, 1.1, 0.12]} material={steel} castShadow receiveShadow><boxGeometry args={[1.36, 2.08, 0.12]} /></mesh>
      {/* 扉の面の段（横の帯2本） */}
      {[0.55, 1.65].map((y) => <mesh key={y} position={[0, y, 0.184]} material={dark}><boxGeometry args={[1.2, 0.04, 0.01]} /></mesh>)}
      {/* ちょうつがい（左） */}
      {[0.45, 1.1, 1.75].map((y) => <mesh key={y} position={[-0.72, y, 0.16]} material={dark}><cylinderGeometry args={[0.05, 0.05, 0.26, 16]} /></mesh>)}
      {/* 縦の取っ手（右） */}
      <mesh position={[0.5, 1.1, 0.25]} material={dark}><cylinderGeometry args={[0.025, 0.025, 0.5, 12]} /></mesh>
      {[0.88, 1.32].map((y) => <mesh key={y} position={[0.5, y, 0.21]} rotation={[Math.PI / 2, 0, 0]} material={dark}><cylinderGeometry args={[0.02, 0.02, 0.08, 10]} /></mesh>)}
    </group>
  );
};

/** 飲み物の自販機（缶の並びの色だけ。商品名・ロゴなし）。前が +z */
const VendingMachine: React.FC<{ position: V3; rotY?: number; body?: string }> = ({ position, rotY = 0, body = "#d9d5cb" }) => (
  <group position={position} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.92, 0]} castShadow receiveShadow><boxGeometry args={[0.92, 1.84, 0.78]} /><meshStandardMaterial color={body} roughness={0.5} /></mesh>
    <mesh position={[-0.12, 1.08, 0.392]}><planeGeometry args={[0.58, 1.3]} /><meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={vendTex()} emissiveIntensity={0.55} roughness={0.3} /></mesh>
    <mesh position={[0.31, 1.2, 0.395]}><boxGeometry args={[0.16, 0.5, 0.01]} /><meshStandardMaterial color="#3a3c40" roughness={0.5} /></mesh>
    {[0, 1, 2, 3, 4].map((k) => <mesh key={k} position={[0.31, 1.38 - k * 0.08, 0.402]}><boxGeometry args={[0.1, 0.04, 0.01]} /><meshStandardMaterial color="#cfcac0" roughness={0.4} /></mesh>)}
    <mesh position={[-0.12, 0.24, 0.392]}><boxGeometry args={[0.5, 0.18, 0.01]} /><meshStandardMaterial color="#1e1f22" roughness={0.5} /></mesh>
  </group>
);

/** 施設の事務所（x -3.5〜3.5、z -3.2〜3）：奥の壁に金庫の扉、その前に机。右の壁に窓と勤務表、窓辺の机。右奥にモニターの台 */
const LoomisOfficeRoom: React.FC<{ look: "day" | "night" | "dusk"; dusk?: number; ghantt?: boolean; agents?: boolean; notice?: boolean }> = ({ look, dusk = 0, ghantt = false, agents = false, notice = false }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7e7a72", roughness: 0.6 }), []);
  const roster = useMemo(() => rosterTex(), []);
  // d：窓の外が夕焼けから宵へ（2枚の空を重ねて移す。向かいの屋根と木立の影で、外の景色と分かるように）
  const sunset = skyTex("sunset", "#7f8cb0", "#f0a46a", "#f8cf98", "#3a302a");
  const evening = skyTex("evening", "#141a34", "#34416e", "#5c5c80", "#0e0f14");
  const outside = look === "night" ? (
    <Outside w={1.4} h={1.1} tex={evening} k={0.5} />
  ) : look === "dusk" ? (
    <group>
      <Outside w={1.4} h={1.1} tex={evening} k={0.9} />
      <Outside w={1.4} h={1.1} tex={sunset} k={1.0} opacity={1 - dusk} z={0.006} />
    </group>
  ) : (
    <Outside w={1.4} h={1.1} color="#e9ecec" k={1.1} />
  );
  return (
    <group>
      <Room x0={-3.5} x1={3.5} z0={-3.2} z1={3} h={2.7} wall="#cfcbb8" floor={floor} />
      <VaultDoor position={[-0.4, 0, -3.2]} />
      <Window13 position={[3.49, 1.5, -1.2]} rotY={-Math.PI / 2} w={1.4} h={1.1} outside={outside} />
      {/* 勤務表（升目だけ）と、壁のコルクの板 */}
      <mesh position={[3.48, 1.55, -2.55]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.8, 0.6]} /><meshStandardMaterial map={roster} roughness={0.9} /></mesh>
      <mesh position={[3.49, 1.55, -2.55]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[0.86, 0.66]} /><meshStandardMaterial color="#6a6c6e" roughness={0.6} /></mesh>
      {/* 金庫の前の机（使う人は金庫を向く） */}
      <SteelDesk position={[-0.3, 0, -2.0]} />
      <Computer97 position={[-0.7, DESK_TOP, -2.1]} rotY={0.2} glow={look === "night" ? 0 : 0.4} keyboard={false} />
      {/* notice（f）：手前に懸賞の告知の紙（タイプ打ち）と、その横の電話。ほかの紙は奥へ寄せ、椅子は横へ引く */}
      <DocStack position={notice ? [-0.32, DESK_TOP, -2.02] : [-0.05, DESK_TOP, -1.88]} rotY={0.1} tex={typedTex(61)} h={0.01} />
      {notice ? <DocStack position={[-0.02, DESK_TOP, -1.84]} rotY={0.06} tex={noticeTex()} h={0.004} /> : null}
      {notice ? null : <mesh position={[0.22, DESK_TOP + 0.002, -1.84]} rotation={[-Math.PI / 2, 0, -0.2]}><planeGeometry args={[0.23, 0.32]} /><meshStandardMaterial color="#8a6a44" roughness={0.8} /></mesh>}
      {notice ? null : <DocStack position={[0.22, DESK_TOP + 0.004, -1.84]} rotY={-0.2} tex={typedTex(62)} h={0.003} w={0.2} d={0.27} />}
      <Phone97 position={notice ? [0.26, DESK_TOP, -1.96] : [0.2, DESK_TOP, -2.18]} rotY={-0.3} />
      <OfficeChair position={notice ? [-1.15, 0, -1.2] : [-0.5, 0, -1.38]} rotY={Math.PI + (ghantt ? 0 : 0.35)} color="#34363a" />
      {ghantt ? <Figure clip="Sitting_Idle_Loop" position={seat(-0.5, -1.38, Math.PI)} rotationY={Math.PI} build={GHANTT_97} glasses={false} /> : null}
      {/* 窓辺の机（使う人は窓に背を向ける） */}
      <SteelDesk position={[2.75, 0, -1.2]} rotY={-Math.PI / 2} />
      <group position={[2.75, 0, -1.2]} rotation={[0, -Math.PI / 2, 0]}>
        <DocStack position={[0.1, DESK_TOP, 0.05]} rotY={0.15} tex={typedTex(63)} h={0.015} />
        <FolderPile position={[-0.35, DESK_TOP, 0.0]} rotY={-0.1} n={2} seed={63} />
      </group>
      {/* 右奥：モニターとビデオデッキの台（画面は青白い光だけ） */}
      <group position={[1.55, 0, -2.75]}>
        <mesh position={[0, 0.4, 0]} castShadow><boxGeometry args={[0.8, 0.8, 0.5]} /><meshStandardMaterial color="#4a4c50" roughness={0.6} metalness={0.2} /></mesh>
        <mesh position={[0, 0.85, 0.02]}><boxGeometry args={[0.43, 0.1, 0.32]} /><meshStandardMaterial color="#26262a" roughness={0.5} /></mesh>
        <mesh position={[-0.05, 0.86, 0.181]}><planeGeometry args={[0.2, 0.025]} /><meshStandardMaterial color="#050505" /></mesh>
        <Computer97 position={[0, 0.9, -0.02]} glow={agents ? 0.75 : 0} keyboard={false} />
      </group>
      {agents ? (
        <group>
          <Figure clip="Idle_Loop" position={[1.3, 0, -1.75]} rotationY={Math.PI + 0.12} build={AGENT_97} glasses={false} />
          <Figure clip="Idle_Talking_Loop" position={[1.95, 0, -1.7]} rotationY={Math.PI - 0.25} build={AGENT_97B} glasses={false} timeOffset={0.4} />
        </group>
      ) : null}
      <CeilingLights y={2.69} xs={[-1.6, 1.6]} zs={[-1.6, 1.2]} w={0.3} d={1.2} glow={look === "night" ? 0.9 : 1.0} />
      {(look === "night" ? [[-1.6, -1.6]] : [[-1.6, -1.6], [1.6, -1.6], [0, 1.2]]).map(([x, z], k) => (
        <pointLight key={k} position={[x, 2.45, z]} intensity={look === "night" ? 3 : 7} distance={9} decay={1.6} color="#eef4e6" />
      ))}
    </group>
  );
};

/** 休憩室（自販機2台、机と椅子、流しの台）。座って話す2人を遠目に */
const BreakRoom: React.FC<{ summer?: boolean }> = ({ summer = false }) => {
  const floor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8c8676", roughness: 0.6 }), []);
  // summer（g）：夏の朝。人はいない。左の壁の窓から光が入り、テーブルにたたんだ新聞と紙コップ
  const summerSky = skyTex("summer", "#8fb6d8", "#cfe0ea", "#eef0e6", "#4e5e3e");
  return (
    <group>
      <Room x0={-3} x1={3} z0={-3} z1={3} h={2.7} wall="#cfcbb8" floor={floor} />
      {summer ? <Window13 position={[-1.9, 1.78, -2.99]} w={1.3} h={1.0} outside={<Outside w={1.3} h={1.0} tex={summerSky} k={1.2} />} /> : null}
      <VendingMachine position={[1.9, 0, -2.58]} />
      <VendingMachine position={[0.9, 0, -2.58]} body="#c4c8cc" />
      {/* 流しの台とコーヒーの機械 */}
      <group position={[-1.6, 0, -2.7]}>
        <mesh position={[0, 0.45, 0]} castShadow><boxGeometry args={[1.6, 0.9, 0.6]} /><meshStandardMaterial color="#8a7a62" roughness={0.6} /></mesh>
        <mesh position={[0, 0.92, 0]}><boxGeometry args={[1.64, 0.04, 0.64]} /><meshStandardMaterial color="#d8d2c4" roughness={0.4} /></mesh>
        <mesh position={[0.45, 1.1, -0.1]} castShadow><boxGeometry args={[0.24, 0.34, 0.26]} /><meshStandardMaterial color="#26272a" roughness={0.5} /></mesh>
        <mesh position={[0.45, 1.0, 0.02]}><cylinderGeometry args={[0.07, 0.07, 0.12, 16]} /><meshStandardMaterial color="#3a2c22" transparent opacity={0.8} roughness={0.2} /></mesh>
      </group>
      {/* 机と椅子2つ（2人は向かい合って座る） */}
      <group position={[-0.5, 0, -0.9]}>
        <mesh position={[0, 0.74, 0]} castShadow receiveShadow><boxGeometry args={[0.8, 0.04, 0.8]} /><meshStandardMaterial color="#c8c0ae" roughness={0.5} /></mesh>
        <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.05, 0.05, 0.72, 10]} /><meshStandardMaterial color="#4a4c50" roughness={0.5} metalness={0.4} /></mesh>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.28, 0.3, 0.04, 20]} /><meshStandardMaterial color="#4a4c50" roughness={0.5} metalness={0.4} /></mesh>
        {/* 紙コップ。summer（g）はテーブルの奥（2026-12-01 checks：手前だと画面の下で字幕 F-105 の帯に隠れた） */}
        <mesh position={summer ? [-0.02, 0.81, -0.3] : [0.15, 0.81, 0.1]}><cylinderGeometry args={[0.04, 0.035, 0.1, 16]} /><meshStandardMaterial color="#e6e2d8" roughness={0.5} /></mesh>
      </group>
      <OfficeChair position={[-1.15, 0, -0.9]} rotY={Math.PI / 2 + (summer ? 0.3 : 0)} color="#5a5048" />
      <OfficeChair position={summer ? [0.3, 0, -1.6] : [0.15, 0, -0.9]} rotY={-Math.PI / 2 - (summer ? 0.7 : 0)} color="#5a5048" />
      {summer ? null : <Figure clip="Sitting_Talking_Loop" position={seat(-1.15, -0.9, Math.PI / 2)} rotationY={Math.PI / 2} build={GHANTT_97} glasses={false} />}
      {summer ? null : <Figure clip="Sitting_Talking_Loop" position={seat(0.15, -0.9, -Math.PI / 2)} rotationY={-Math.PI / 2} build={CAMPBELL_97} glasses={false} timeOffset={1.3} />}
      {summer ? <FoldedPaper position={[-0.62, 0.762, -1.02]} rotY={0.35} /> : null}
      <CeilingLights y={2.69} xs={[-1.2, 1.2]} zs={[-1.0, 1.2]} w={0.3} d={1.2} glow={1.0} />
      {[[-1.2, -1.0], [1.2, -1.0], [0, 1.2]].map(([x, z], k) => <pointLight key={k} position={[x, 2.45, z]} intensity={13} distance={9} decay={1.6} color="#eef4e6" />)}
    </group>
  );
};

export const InsertLoomisOffice013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const p = interpolate(frame, [0, dur - 1], [0, 1], clamp);
  const cams: Record<string, [CamKey, CamKey]> = {
    // 金庫の扉の前の机に向かうガントの後ろ姿（後ろから。少しだけ寄る）
    a: [{ pos: [0.55, 1.55, 1.25], target: [-0.45, 1.05, -2.8], fov: 42 }, { pos: [0.52, 1.55, 1.12], target: [-0.45, 1.05, -2.8], fov: 42 }],
    // 休憩室を引いて（止める）
    b: [{ pos: [2.3, 1.6, 2.4], target: [-0.6, 0.95, -1.4], fov: 44 }, { pos: [2.3, 1.6, 2.4], target: [-0.6, 0.95, -1.4], fov: 44 }],
    // 夜：閉まった金庫の扉と、だれもいない机（横から。止める）
    c: [{ pos: [1.9, 1.5, -0.2], target: [-0.6, 1.05, -2.8], fov: 44 }, { pos: [1.9, 1.5, -0.2], target: [-0.6, 1.05, -2.8], fov: 44 }],
    // 土曜の夕方：窓と勤務表、窓辺の机の書類（止める）
    d: [{ pos: [0.3, 1.45, 0.7], target: [3.4, 1.2, -1.75], fov: 44 }, { pos: [0.3, 1.45, 0.7], target: [3.4, 1.2, -1.75], fov: 44 }],
    // 日曜：モニターの前の捜査官2人（後ろから。少しだけ寄る）
    e: [{ pos: [2.2, 1.62, 1.15], target: [1.5, 1.15, -2.7], fov: 42 }, { pos: [2.17, 1.61, 1.02], target: [1.5, 1.15, -2.7], fov: 42 }],
    // 事務所の机の、懸賞の告知の紙と電話（右手前の斜め上から。止める）
    f: [{ pos: [0.42, 1.3, -1.12], target: [0.02, 0.76, -1.98], fov: 38 }, { pos: [0.42, 1.3, -1.12], target: [0.02, 0.76, -1.98], fov: 38 }],
    // 夏の朝の休憩室：テーブルの新聞と紙コップ、奥に窓（止める）
    // 2026-12-01 checks：新聞と紙コップが字幕（F-105）の帯にかかったので、物をテーブルの奥へ寄せ、少しだけ下を向けた
    g: [{ pos: [0.18, 1.23, -0.24], target: [-0.78, 0.82, -1.4], fov: 42 }, { pos: [0.18, 1.23, -0.24], target: [-0.78, 0.82, -1.4], fov: 42 }],
  };
  const [from, to] = cams[variant] ?? cams.a;
  const night = variant === "c";
  const dusk = variant === "d" ? interpolate(p, [0.05, 0.95], [0, 1], { ...clamp, easing: ease }) : 0;
  return (
    <Stage fog={0.012} exposure={night ? 1.15 : 1.0} bloom={0} bg={night ? "#0c0d10" : "#a6a8a2"} hemi={night ? ["#7a8292", "#16130f", 0.35] : ["#eef0ea", "#5a5246", 0.8]}>
      <Cam006 from={from} to={to} near={0.02} far={60} />
      {variant === "b" || variant === "g" ? (
        <group>
          {/* g：夏の朝の光（左の窓から低く差す） */}
          {variant === "g" ? <directionalLight position={[-5, 5, -12]} intensity={1.6} color="#ffeccc" castShadow shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-4} shadow-camera-right={4} shadow-camera-top={4} shadow-camera-bottom={-4} /> : null}
          <BreakRoom summer={variant === "g"} />
        </group>
      ) : (
        <group>
          {variant === "d" ? <directionalLight position={[12, 2.5, -2]} intensity={2.0 * (1 - dusk * 0.85)} color="#ffb47a" /> : null}
          {variant === "a" || variant === "e" || variant === "f" ? <directionalLight position={[12, 7, 2]} intensity={0.8} color="#fff0dc" /> : null}
          <LoomisOfficeRoom look={night ? "night" : variant === "d" ? "dusk" : "day"} dusk={dusk} ghantt={variant === "a"} agents={variant === "e"} notice={variant === "f"} />
        </group>
      )}
    </Stage>
  );
};

/* ---------- vault_diagram：金庫からバンまでの模式図 ---------- */

/** 点線の道すじ（金庫の中 → 金庫の出口 → 廊下 → 搬入口 → バンの後ろ）。模式図なので位置は目安 */
const PATH13: [number, number][] = [[-4.2, -1.6], [-3.2, -1.0], [-2.0, -1.0], [0.5, -1.0], [2.6, -0.2], [3.9, 0.0], [4.7, 0.0]];
const DIAG_CAM: CamKey = { pos: [1.8, 12.5, 11.5], target: [1.6, 0, -0.6], fov: 40 };

/** 3D の点を画面の位置（1280×720 の座標）に。カメラは止めているので、文字は動かない */
const project = (pt: V3, w: number, h: number) => {
  const cam = new THREE.PerspectiveCamera(DIAG_CAM.fov, w / h, 0.1, 100);
  cam.position.set(...DIAG_CAM.pos);
  cam.lookAt(new THREE.Vector3(...DIAG_CAM.target));
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...pt).project(cam);
  return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h };
};

export const InsertVaultDiagram013: React.FC<SceneProps> = () => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  // 点を道すじに沿って 0.42m おきに並べる
  const dots = useMemo(() => {
    const out: V3[] = [];
    for (let i = 0; i < PATH13.length - 1; i++) {
      const [ax, az] = PATH13[i], [bx, bz] = PATH13[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      const n = Math.max(1, Math.round(len / 0.42));
      for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, 0.04, az + ((bz - az) * k) / n]);
    }
    out.push([PATH13[PATH13.length - 1][0], 0.04, PATH13[PATH13.length - 1][1]]);
    return out;
  }, []);
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#7d8288", roughness: 0.8 }), []);
  const vaultWall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#5e646c", roughness: 0.7 }), []);
  const dotMat = (k: number) => {
    // 1.0秒から3.6秒で、金庫の側から順に、1つずつなめらかに出す
    const a = interpolate(t, [1.0 + (k / dots.length) * 2.6, 1.3 + (k / dots.length) * 2.6], [0, 1], { ...clamp, easing: ease });
    return a;
  };
  const labels: { text: string; at: V3 }[] = [
    { text: "金庫", at: [-4.0, 1.4, -2.6] },
    { text: "搬入口", at: [4.0, 2.2, -1.4] },
    { text: "バン", at: [6.8, 2.6, 0] },
  ];
  // 縦の画面で使うときの文字の位置は考えない（本編だけで使う）
  const sx = width / 1280;
  const labelOn = interpolate(t, [0.3, 0.9], [0, 1], { ...clamp, easing: ease });
  return (
    <AbsoluteFill>
      <Stage fog={0} exposure={1.0} bloom={0} bg="#1c1f24" hemi={["#dfe5ec", "#2b2b2e", 1.4]}>
        <Cam006 from={DIAG_CAM} to={DIAG_CAM} near={0.1} far={100} />
        <directionalLight position={[-6, 12, 8]} intensity={1.1} color="#ffffff" castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
        {/* 床（建物の中は明るい灰色、外は暗い灰色） */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.5, -0.01, -0.5]} receiveShadow><planeGeometry args={[22, 16]} /><meshStandardMaterial color="#3a3e44" roughness={0.9} /></mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.75, 0, -0.75]} receiveShadow><planeGeometry args={[10.5, 7.5]} /><meshStandardMaterial color="#a9aeb3" roughness={0.9} /></mesh>
        {/* 建物の外壁（低く切った形）。右の壁に搬入口の開き */}
        {[
          [-0.75, -4.5, 10.5, 0.2], [-0.75, 3.0, 10.5, 0.2],
        ].map(([x, z, w, d], k) => <mesh key={k} position={[x, 0.45, z]} material={wall} castShadow><boxGeometry args={[w, 0.9, d]} /></mesh>)}
        <mesh position={[-6.0, 0.45, -0.75]} material={wall} castShadow><boxGeometry args={[0.2, 0.9, 7.7]} /></mesh>
        <mesh position={[4.5, 0.45, -2.6]} material={wall} castShadow><boxGeometry args={[0.2, 0.9, 3.8]} /></mesh>
        <mesh position={[4.5, 0.45, 2.0]} material={wall} castShadow><boxGeometry args={[0.2, 0.9, 2.0]} /></mesh>
        {/* 金庫の部屋（厚い壁、右の壁に出口） */}
        <mesh position={[-4.0, 0.6, -3.6]} material={vaultWall} castShadow><boxGeometry args={[4.2, 1.2, 0.4]} /></mesh>
        <mesh position={[-4.0, 0.6, 0.6]} material={vaultWall} castShadow><boxGeometry args={[4.2, 1.2, 0.4]} /></mesh>
        <mesh position={[-2.1, 0.6, -2.55]} material={vaultWall} castShadow><boxGeometry args={[0.4, 1.2, 2.5]} /></mesh>
        <mesh position={[-2.1, 0.6, 0.2]} material={vaultWall} castShadow><boxGeometry args={[0.4, 1.2, 0.4]} /></mesh>
        {/* 開いたままの金庫の扉 */}
        <mesh position={[-1.55, 0.55, -0.15]} rotation={[0, -0.9, 0]} castShadow><boxGeometry args={[0.12, 1.1, 1.2]} /><meshStandardMaterial color="#8d9399" roughness={0.5} metalness={0.3} /></mesh>
        {/* 金庫の中の棚（現金の束は色の帯だけ） */}
        {[-3.2, -2.3].map((z) => (
          <group key={z} position={[-4.6, 0, z]}>
            <mesh position={[0, 0.35, 0]} castShadow><boxGeometry args={[1.8, 0.7, 0.5]} /><meshStandardMaterial color="#6d737a" roughness={0.6} /></mesh>
            <mesh position={[0, 0.72, 0]}><boxGeometry args={[1.6, 0.06, 0.4]} /><meshStandardMaterial color="#a9a27a" roughness={0.7} /></mesh>
          </group>
        ))}
        {/* 防犯カメラ（金庫の中の壁の上。形だけ） */}
        <group position={[-5.6, 1.35, 0.25]} rotation={[0, -0.7, 0]}>
          <mesh position={[0, -0.12, 0]}><boxGeometry args={[0.06, 0.25, 0.06]} /><meshStandardMaterial color="#c9ced4" roughness={0.5} /></mesh>
          <mesh position={[0.12, 0, 0]} rotation={[0, 0, -0.3]}><boxGeometry args={[0.36, 0.16, 0.16]} /><meshStandardMaterial color="#e2e6ea" roughness={0.5} /></mesh>
          <mesh position={[0.31, -0.06, 0]} rotation={[0, 0, Math.PI / 2 - 0.3]}><cylinderGeometry args={[0.055, 0.055, 0.05, 16]} /><meshStandardMaterial color="#202226" roughness={0.3} /></mesh>
        </group>
        {/* 搬入口の外のバン（後ろを搬入口へ向ける） */}
        <Van97 position={[7.6, 0, 0]} rotationY={0} color="#d9d8d2" />
        {/* 点線（動かさない。金庫の側から順に出す） */}
        {dots.map((d, k) => {
          const a = dotMat(k);
          return a > 0.001 ? (
            <mesh key={k} position={d} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.11, 18]} />
              <meshStandardMaterial color="#e6c35a" emissive="#e6c35a" emissiveIntensity={0.35} transparent opacity={a} depthWrite={false} />
            </mesh>
          ) : null;
        })}
      </Stage>
      {labels.map((l) => {
        const s = project(l.at, 1280, 720);
        return (
          <div key={l.text} style={{ position: "absolute", left: s.x * sx, top: s.y * sx, transform: "translate(-50%, -100%)", fontFamily: FONT, fontSize: 26 * sx, color: "#f2ece0", letterSpacing: 2, opacity: labelOn, textShadow: "0 0 8px rgba(0,0,0,0.8)" }}>{l.text}</div>
        );
      })}
      <div style={{ position: "absolute", right: 56 * sx, top: 44 * sx, fontFamily: FONT, fontSize: 20 * sx, color: "#d9d4c8", letterSpacing: 2, opacity: 0.85 }}>模式図</div>
      <div style={{ position: "absolute", left: 60 * sx, bottom: 66 * sx, display: "flex", alignItems: "center", gap: 14 * sx, fontFamily: FONT, fontSize: 24 * sx, color: "#efe4d0", background: "rgba(13,14,18,0.72)", padding: `${8 * sx}px ${16 * sx}px`, opacity: interpolate(t, [3.2, 3.8], [0, 1], { ...clamp, easing: ease }) }}>
        <div style={{ display: "flex", gap: 6 * sx }}>{[0, 1, 2].map((k) => <div key={k} style={{ width: 10 * sx, height: 10 * sx, borderRadius: "50%", background: "#e6c35a" }} />)}</div>
        金庫からバンまで（報道による）
      </div>
    </AbsoluteFill>
  );
};
