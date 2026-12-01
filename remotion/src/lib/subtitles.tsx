/**
 * 本編のナレーションの日本語字幕（画面に焼き付ける。F-105。2026-12-01 ユーザー決定で F-004 の「字幕を入れない」を本編でも改めた）
 *
 * 使い方（各回の定義 ep<id>.tsx）：いちばん外側を <SubsOn> で包み、最後（<Sound /> の前）に <NarrationSubs /> を置く。
 *   <SubsOn> の中では、資料の日本語の説明（shots.tsx の PaperShot）が字幕の場所を空けて上に寄る。
 *   公開済みの 001〜006 は使わない（episode.yaml の subtitles.burn: false。公開した画面を変えない）
 *
 * 文：台本の caption（画面にはこれを出す。tts の言い換えは出さない）。句点は出さない
 * 区切り：句点で文に、読点で句に分け、1行 SUB_MAX_LINE 字まで・SUB_LINES 行までに詰める。1つの画面に2つの文をまたがせない。
 *   折る所は subcues.ts の linesOf が文全体で選ぶ（行の数が少なく、読点・文節の切れ目を優先）。名前・数字（カタカナ・中黒・英数字の並び）の途中では折らず、
 *   どうしても収まらないときは1行を SUB_MAX_OVER 字まで超えてよい（F-114：009 の「イザベラ・スチュワート・ガード／ナー美術館です」）。かぎかっこの中、「の」「この」の後ろ、助詞の前では折りにくくする。
 *   確かめは node remotion/sub_check.mjs <回>（香盤表も呼ぶ）
 * 時刻：timeline.json の区間の声の始まり・終わり（声を速くした回は、速くしたあとの時刻。見積もりの尺なら見積もりの時刻）を、
 *   区間の中では字数で割り振る。区間と区間の間が短い（GAP_HOLD フレームまで）ときは前の字幕を残す（消えてすぐ出るのを繰り返さない）
 * 見た目：白の太字に黒いフチ（ショートの字幕と同じ作り）。画面の下の真ん中、右下の出典の行より上。動かさない（拡大・揺れはチラつく）
 */
import React, { createContext, useContext, useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { FONT } from "./font";
import { allCues, SUB_LINES } from "./subcues";
import { segs } from "./timeline";

export const SUB_SIZE = 34; // 文字の大きさ（作業解像度 1280x720）
export const SUB_BOTTOM = 50; // 画面の下からの余白（右下の出典の行 bottom 24 より上）
/** 字幕が使う画面の下の高さ（2行のとき）。資料の説明などはこれより上に置く */
export const SUB_BAND = SUB_BOTTOM + Math.ceil(SUB_SIZE * 1.3 * SUB_LINES) + 8;
const STROKE = "#000";

const SubsCtx = createContext(false);
/** この中では字幕を焼き付ける前提で画面を組む（資料の説明が字幕の場所を空ける） */
export const SubsOn: React.FC<{ children: React.ReactNode }> = ({ children }) => <SubsCtx.Provider value={true}>{children}</SubsCtx.Provider>;
export const useSubsOn = () => useContext(SubsCtx);

const Line: React.FC<{ text: string }> = ({ text }) => {
  const base: React.CSSProperties = {
    fontFamily: FONT, fontWeight: 900, fontSize: SUB_SIZE, lineHeight: 1.3, whiteSpace: "pre", letterSpacing: 1,
  };
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{ ...base, color: STROKE, WebkitTextStroke: `7px ${STROKE}`, position: "absolute", inset: 0 }}>{text}</div>
      <div style={{ ...base, color: "#fff", position: "relative" }}>{text}</div>
    </div>
  );
};

/** ナレーションの字幕を画面の下に出す（各回の定義の最後、<Sound /> の前に置く） */
export const NarrationSubs: React.FC = () => {
  const frame = useCurrentFrame();
  const cues = useMemo(() => allCues(segs), []);
  const cue = cues.find((c) => frame >= c.from && frame < c.to);
  if (!cue) return null;
  return (
    <div
      style={{
        position: "absolute", left: 0, right: 0, bottom: SUB_BOTTOM, display: "flex", flexDirection: "column", alignItems: "center", pointerEvents: "none",
      }}
    >
      {cue.lines.map((l, i) => (
        <Line key={i} text={l} />
      ))}
    </div>
  );
};
