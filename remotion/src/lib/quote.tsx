/**
 * 引用の静止画（テレビ番組・映画などの著作物の1コマ）。2026-11-30、009 のザ・シンプソンズの場面でユーザーが決めた（F-089）。
 * 日本の著作権法32条の引用の要件に合わせて出す（根拠のまとめは CLAUDE.md の「著作物の静止画を引用する」）：
 * - 明瞭区別：画像を白い枠で囲み、左上に「引用」の札と作品名を出す。自分の画面（イメージ映像・資料）と見た目を分ける
 * - 改変しない：色の加工（フィルムの色・粒子・光のにじみ）、切り抜き、拡大・寄り、文字の重ね書きをしない。1コマをそのまま、止めて出す
 * - 出所の明示：枠の下に、作品名・回・放送日・放送局・著作権者
 * - 必要な範囲：ナレーションがその場面の中身を語る区間だけ（香盤表が shots.quote_max_sec を超えたら注意）
 * 台本の visual：{"kind": "quote", "src": "<cuts.yaml の name>", "title": "左上の作品名", "credit": "下の出典"}
 */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { FONT } from "./font";
import { SUB_BAND, useSubsOn } from "./subtitles";

export type QuoteV = { kind: "quote"; src: string; title: string; credit: string };

export const QuoteStill: React.FC<{ file: string; aspect: number; title: string; credit: string }> = ({ file, aspect, title, credit }) => {
  // 1280x720 の画面で、上の札と下の出典の間に収める（最大 1000x540）。
  // 本編の字幕を焼き付ける回（F-105。<SubsOn> の中）は、出典の行が字幕に隠れないよう、画像を小さくして字幕の場所（SUB_BAND）の上に収める
  // （2026-12-01：009 で出典の行が字幕の下に隠れた。出所の明示は引用の要件）
  const subs = useSubsOn();
  const maxW = 1000, maxH = subs ? 720 - SUB_BAND - 78 - 18 - 30 : 540;
  const w = Math.min(maxW, maxH * aspect);
  const h = w / aspect;
  return (
    <AbsoluteFill style={{ background: "#121110" }}>
      {/* 左上：引用の札と作品名（動かさない） */}
      <div style={{ position: "absolute", left: 40, top: 26, display: "flex", alignItems: "center", gap: 14, fontFamily: FONT }}>
        <div style={{ background: "#e8c35a", color: "#121110", fontSize: 20, fontWeight: 700, padding: "3px 12px", letterSpacing: 3 }}>引用</div>
        <div style={{ color: "#efe9dc", fontSize: 24, fontWeight: 700, letterSpacing: 1 }}>{title}</div>
      </div>
      {/* 画像：白い枠で囲む。加工しない */}
      <div style={{ position: "absolute", left: (1280 - w) / 2 - 4, top: 78 - 4 + (maxH - h) / 2, width: w + 8, height: h + 8, background: "#f2efe8", boxShadow: "0 6px 24px rgba(0,0,0,0.6)" }}>
        <Img src={staticFile(file)} style={{ position: "absolute", left: 4, top: 4, width: w, height: h }} />
      </div>
      {/* 下：出典 */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 78 + maxH + 18, textAlign: "center", fontFamily: FONT, color: "#cfc8b8", fontSize: 18, letterSpacing: 1 }}>{credit}</div>
    </AbsoluteFill>
  );
};
