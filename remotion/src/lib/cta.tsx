/**
 * 本編の登録のお願い（F-116。2026-12-01 ユーザー指示「チャンネル登録のお願いを、最適なタイミングで毎回入れたい」）。
 * 1本に1回、最初の章の終わり（冒頭の大きな離脱を越え、物語の最初の山を見せたあと）に、声で頼む。文は config/channel.yaml の cta.lines。
 *
 * 台本の visual：{"kind": "cta", "docs": [この回で使った本物の記録 2〜3枚（cuts.yaml の name）]}
 *   区間の途中で {"kind": "cta", "docs": [同じ], "button": true} に cut する（2文目の「登録をお願いします」の所）。
 * 見た目：背に、この回の本物の記録（FBI の発表文、裁判の書類、図面など）を少し傾けて並べ、順に出す（「記録から」を絵で言う）。
 *   button のときは記録を少し暗くし、真ん中に赤い「チャンネル登録」のボタンを出す。
 *   文字は出さない（声と字幕で言う。字幕と同じ文をカードに書かない：F-099）。動かさない・拡大しない（チラつき：F-001 の系統）。出し方は不透明度だけ
 *   字幕の帯（SUB_BAND）より上に収める。記録は切らずに全体を入れ、紙の上に寄せる（横長の発表文の左右が切れて読めなかった）
 */
import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./font";
import { FilmFrame } from "./shots";
import { SUB_BAND, useSubsOn } from "./subtitles";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fadeAt = (f: number, at: number, len = 14) => interpolate(f, [at, at + len], [0, 1], { ...clamp, easing: Easing.inOut(Easing.ease) });

/** 赤い「チャンネル登録」のボタン（ショートの SubButton と同じ見た目） */
export const SubscribeButton: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div style={{ display: "inline-block", background: "#D7261E", borderRadius: size * 0.5, padding: `${size * 0.32}px ${size * 0.9}px`, boxShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color: "#fff", letterSpacing: 2 }}>チャンネル登録</span>
  </div>
);

// 3枚の置き方（作業解像度 1280x720）。上の方に並べ、ボタンと字幕の場所を空ける
const SLOTS = [
  { left: 120, top: 44, rot: -3.5 },
  { left: 470, top: 26, rot: 2 },
  { left: 820, top: 52, rot: -2.5 },
];
const BOX_W = 340;
const BOX_H = 380;

export const CtaShot: React.FC<{ dir: string; docs: string[]; button?: boolean }> = ({ dir, docs, button }) => {
  const f = useCurrentFrame();
  const subs = useSubsOn();
  const bottom = 720 - (subs ? SUB_BAND : 40);
  return (
    <FilmFrame bg="radial-gradient(ellipse at 50% 40%, #2a2420 0%, #0d0b0a 78%)">
      {docs.slice(0, 3).map((d, i) => {
        const s = SLOTS[i];
        // button のカットでは記録は最初から出ている（前のカットと重ねて替えるので、出し直さない）
        const o = button ? 0.5 : 0.88 * fadeAt(f, 4 + i * 12);
        return (
          <div key={d} style={{ position: "absolute", left: s.left, top: s.top, width: BOX_W, height: BOX_H, background: "#ece6d8", padding: 8, transform: `rotate(${s.rot}deg)`,
            opacity: o, boxShadow: "0 14px 34px rgba(0,0,0,0.65)", overflow: "hidden" }}>
            <Img src={staticFile(`${dir}/${d}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "top", display: "block", filter: "grayscale(1) sepia(0.25) contrast(1.1)" }} />
          </div>
        );
      })}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)" }} />
      {button ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: bottom - 118, textAlign: "center", opacity: fadeAt(f, 2) }}>
          <SubscribeButton size={44} />
        </div>
      ) : null}
    </FilmFrame>
  );
};
