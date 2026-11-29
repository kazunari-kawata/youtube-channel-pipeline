/**
 * 実写の映像（F-076：004 の1979年の裁判の中継。ボディカメラのシリーズでも使う）
 *
 * 台本の visual：
 *   {"kind": "footage", "src": "trial_0730_face", "from": 52.0, "label": "1979年の裁判の中継", "date": "1979年7月30日",
 *    "audio": false, "crop": [0.12, 0.0, 0.88, 1.0], "subs": [{"t": 0.0, "end": 2.6, "ja": "…"}]}
 *   src   remotion/public/<回>/footage/<src>.mp4（回の prepare_materials_<回>.py が元の映像から切り出す）
 *   from  切り出した映像の何秒目から流すか（既定 0）
 *   audio true なら映像の音を流す（区間の hold で声を止めた間に、元の会話を聞かせる）。false は音なし（ナレーションの下で絵だけ）
 *   crop  元の映像のどこを見せるか（左・上・右・下を 0〜1 で）。黒い帯や、写した人の加工を外すのに使う
 *   subs  英語の会話の日本語の訳（画面の下）。t・end は切り出した映像の秒（from を含む元の時刻）
 *
 * 決まり（CLAUDE.md「犯罪・事件の回のルール」の放送局の映像の項）：画面の隅に出どころと日付を出す。
 * イメージ映像をこの見た目に寄せない（どれが本物か分からなくなる）。
 */
import React from "react";
import { AbsoluteFill, Freeze, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { useInsertDur } from "../inserts/Inserts";
import { FONT } from "./font";
import { H, W } from "./geo";

export type FootageSub = { t: number; end: number; ja: string };
export type FootageV = {
  src: string;
  from?: number;
  label: string;
  date?: string;
  audio?: boolean;
  volume?: number;
  crop?: [number, number, number, number];
  aspect?: number; // 元の映像の縦横比（既定 16:9）
  subs?: FootageSub[];
};

const AMBER = "#e6a35a";
const CREAM = "#efe4d0";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** clipDur：切り出した映像の長さ（秒。回の ep<番号>-footage.json）。画面の方が長いときは、最後のコマで止める（黒くしない） */
export const FootageShot: React.FC<{ dir: string; v: FootageV; clipDur?: number }> = ({ dir, v, clipDur }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = useInsertDur();
  const from = v.from ?? 0;
  const t = from + frame / fps; // 切り出した映像の中の時刻
  // crop：元の映像の一部を画面いっぱいに（縦横比は保ったまま、はみ出した所は切る）
  const [x0, y0, x1, y1] = v.crop ?? [0, 0, 1, 1];
  const srcAspect = v.aspect ?? 16 / 9;
  const cw = x1 - x0;
  const ch = y1 - y0;
  const regionAspect = (cw * srcAspect) / ch;
  // 見せる範囲が画面より縦長なら高さで合わせて左右に帯、横長なら幅で合わせる
  const fitH = regionAspect < W / H;
  const vidH = fitH ? H / ch : W / regionAspect / ch;
  const vidW = vidH * srcAspect;
  const left = (fitH ? (W - (cw * vidW)) / 2 : 0) - x0 * vidW;
  const top = (fitH ? 0 : (H - ch * vidH) / 2) - y0 * vidH;
  // 音：始まりと終わりを短くフェード（つなぎ目のプツッという音を防ぐ）
  const fade = Math.min(6, Math.floor(dur / 4));
  const vol = v.audio ? (v.volume ?? 1) * interpolate(frame, [0, fade, Math.max(fade + 1, dur - fade), dur], [0, 1, 1, 0], clamp) : 0;
  const sub = (v.subs ?? []).find((s) => t >= s.t && t < s.end);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left, top, width: vidW, height: vidH }}>
        {(() => {
          const video = (
            <OffthreadVideo
              src={staticFile(`${dir}/footage/${v.src}.mp4`)}
              trimBefore={Math.round(from * fps)}
              volume={vol}
              muted={!v.audio}
              style={{ width: "100%", height: "100%", objectFit: "fill" }}
            />
          );
          // 映像の終わりより2コマ手前で止める（最後のコマの読み出しが外れないように）
          const last = clipDur ? Math.floor((clipDur - from) * fps) - 2 : Infinity;
          return frame >= last ? <Freeze frame={last}>{video}</Freeze> : video;
        })()}
      </div>
      {/* 出どころと日付（左上。本物の映像の印） */}
      <div style={{ position: "absolute", left: 40, top: 30, fontFamily: FONT, display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontSize: 14, color: "#0d0e12", background: AMBER, padding: "3px 10px", letterSpacing: 3, fontWeight: 700 }}>実際の映像</span>
        <span style={{ fontSize: 19, color: CREAM, letterSpacing: 1, textShadow: "0 1px 6px rgba(0,0,0,0.95)" }}>
          {v.label}
          {v.date ? `　${v.date}` : ""}
        </span>
      </div>
      {/* 英語の会話の訳（下） */}
      {sub ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 56, display: "flex", justifyContent: "center" }}>
          <div
            style={{
              maxWidth: 1040, fontFamily: FONT, fontSize: 34, fontWeight: 700, lineHeight: 1.45, color: "#fff", textAlign: "center",
              background: "rgba(0,0,0,0.62)", padding: "8px 22px", letterSpacing: 1,
            }}
          >
            {sub.ja}
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** 映像の音を流している間（区間の hold）は、BGM を声のある時と同じ大きさに下げる。ep の Sound から使う */
export const holdWindows = (segs: { endFrame: number; hold?: number }[], fps: number): [number, number][] =>
  segs.filter((s) => (s.hold ?? 0) > 0).map((s) => [s.endFrame, s.endFrame + Math.round((s.hold ?? 0) * fps)]);
