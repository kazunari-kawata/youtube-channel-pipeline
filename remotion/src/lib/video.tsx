/**
 * 実写の映像（警察のボディカメラ・車載カメラ・取調室、監視カメラなど）を画面に出す部品（2026-11-29 ユーザー決定。CLAUDE.md「実写の映像」）。
 *
 * 映像は pipeline/prep_clips.py が下ごしらえしたもの（remotion/public/<番号>/clips/<name>.mp4）だけを出す。
 * ぼかし・音消しはそこでファイルに焼き込んである（ここでは重ねない）。大きさや長さは prep_clips.py が書く
 * remotion/src/episodes/ep<番号>-clips.json を、回の定義が読み込んで meta に渡す（書き出しの途中で読みに行かない）。
 *
 * 決まり（CLAUDE.md）
 * - 本物の映像には色あせ・粒子などのフィルムの加工を掛けない（イメージ映像と見分けがつかなくなる）。そのまま出す
 * - 撮った機関と日付を画面の隅に小さく出す（credit）
 * - 台本の visual：{"kind": "video", "src": "<name>", "offset": 秒（切り出しの中の何秒から。既定0）, "volume": 映像の音の大きさ（既定1、0で消す）, "title": 見出し（既定は clips.yaml の title）}
 * - 映像が画面のカットより短いときは、最後のコマで止める（<name>_last.jpg）
 * - 英語の会話の訳は画面の下に出す（F-076）。visual の subs：[{"t": 秒, "end": 秒, "ja": "…"}]。t・end は切り出しの中の秒（offset を含む。footage と同じ書き方）
 */
import React from "react";
import { AbsoluteFill, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { useInsertDur } from "../inserts/Inserts";
import { FONT } from "./font";
import { H, W } from "./geo";
import { C, Label } from "./shots";

/** prep_clips.py が書く、1つの切り出しの情報 */
export type ClipMeta = { name: string; w: number; h: number; dur: number; frames: number; audio: boolean; title: string; credit: string };
export type VideoSub = { t: number; end: number; ja: string };
export type VideoV = { kind: "video"; src: string; offset?: number; volume?: number; title?: string; subs?: VideoSub[] };

const FPS = 30;
const FADE = 12; // 音の出入り（カットの切り替えと同じ長さ）

/** 撮った機関と日付（左下に小さく。映像の上でも読めるように薄い下地） */
const Credit: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", left: 34, bottom: 22, maxWidth: W - 68, fontFamily: FONT, fontSize: 15, color: "rgba(239,228,208,0.86)", letterSpacing: 1,
    background: "rgba(8,8,10,0.55)", padding: "4px 10px", lineHeight: 1.45 }}>{text}</div>
);

export const VideoShot: React.FC<{ dir: string; v: VideoV; meta: ClipMeta }> = ({ dir, v, meta }) => {
  const frame = useCurrentFrame();
  const dur = useInsertDur();
  const start = Math.round((v.offset ?? 0) * FPS);
  if (start >= meta.frames) throw new Error(`映像 ${meta.name} の offset ${v.offset}秒が長さ ${meta.dur}秒を超えています`);
  const avail = meta.frames - start; // この切り出しで流せるコマ数。足りなければ最後のコマで止める
  const play = Math.min(avail, dur);
  const vol = meta.audio ? (v.volume ?? 1) : 0;
  // 画面に収める（横長の画素は prep_clips.py で正方形にしてある）。上下か左右に黒い帯
  const s = Math.min(W / meta.w, H / meta.h);
  const w = meta.w * s, h = meta.h * s;
  const box: React.CSSProperties = { position: "absolute", left: (W - w) / 2, top: (H - h) / 2, width: w, height: h };
  const labelIn = interpolate(frame, [6, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // 訳は、映像が流れている間だけ（最後のコマで止まったあとは出さない）
  const t = (start + Math.min(frame, play - 1)) / FPS;
  const sub = frame < play ? (v.subs ?? []).find((x) => t >= x.t && t < x.end) : undefined;
  return (
    <AbsoluteFill style={{ background: "#050506" }}>
      <Sequence durationInFrames={play} layout="none">
        <OffthreadVideo
          src={staticFile(`${dir}/clips/${meta.name}.mp4`)}
          trimBefore={start}
          muted={vol <= 0}
          volume={(f) => vol * interpolate(f, [0, FADE, Math.max(FADE + 1, play - FADE), play], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
          style={box}
        />
      </Sequence>
      {play < dur ? (
        <Sequence from={play} layout="none">
          <Img src={staticFile(`${dir}/clips/${meta.name}_last.jpg`)} style={box} />
        </Sequence>
      ) : null}
      <div style={{ opacity: labelIn }}>
        <Label kind="映像" title={v.title ?? meta.title} />
        <Credit text={meta.credit} />
      </div>
      {/* 英語の会話の訳（下。出どころの上に置く。文字は動かさない） */}
      {sub ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 64, display: "flex", justifyContent: "center" }}>
          <div style={{ maxWidth: 1040, fontFamily: FONT, fontSize: 34, fontWeight: 700, lineHeight: 1.45, color: "#fff", textAlign: "center",
            background: "rgba(0,0,0,0.62)", padding: "8px 22px", letterSpacing: 1 }}>{sub.ja}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** 映像の音が鳴っているフレームの範囲（BGM を声と同じだけ下げる所）。shots は回の定義のカットの並び */
export const clipSoundRanges = (shots: { v: { kind: string; [k: string]: any }; from: number; to: number }[], clips: Record<string, ClipMeta>): [number, number][] =>
  shots
    .filter((sh) => sh.v.kind === "video" && clips[sh.v.src]?.audio && (sh.v.volume ?? 1) > 0)
    .map((sh) => {
      const m = clips[sh.v.src];
      const left = m.frames - Math.round((sh.v.offset ?? 0) * FPS);
      return [sh.from, Math.min(sh.to, sh.from + left)] as [number, number];
    });

/**
 * BGM の音量（各回の Sound で使う）。声の区間と、映像の音が鳴っている所では下げ（bgmSpeech）、どちらもない所では上げる（bgmGap）。
 * 切り替えは duckFrames かけてなめらかに。声がまだない仮の尺では、映像の音の所だけ下げる
 */
export const bgmVolume = (f: number, segs: { startFrame: number; endFrame: number }[], clipRanges: [number, number][],
  mix: { bgmSpeech: number; bgmGap: number; duckFrames: number }, voice: boolean): number => {
  const spans: [number, number][] = [...(voice ? segs.map((s) => [s.startFrame, s.endFrame] as [number, number]) : []), ...clipRanges];
  if (!spans.length) return mix.bgmGap;
  let d = Infinity;
  for (const [a, b] of spans) {
    if (f >= a && f <= b) return mix.bgmSpeech;
    d = Math.min(d, Math.abs(f - a), Math.abs(f - b));
  }
  const k = Math.min(1, d / mix.duckFrames);
  return mix.bgmSpeech + (mix.bgmGap - mix.bgmSpeech) * (k * k * (3 - 2 * k));
};

/**
 * 確認用：1つの切り出しを、見出し・出どころつきで流す（Video-Check）。
 *   npx remotion render src/index.ts Video-Check out.mp4 --props='{"id":"009","name":"desk_0047"}'
 * 長さは切り出しの長さ＋1秒（最後のコマで止まるところまで見る）。情報は public/<id>/clips/<name>.json から読む
 */
type CheckProps = { id: string; name: string; meta?: ClipMeta };
export const VideoCheck: React.FC<CheckProps> = ({ id, meta }) =>
  meta ? (
    <VideoShot dir={id} v={{ kind: "video", src: meta.name }} meta={meta} />
  ) : (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center", fontFamily: FONT, color: C.cream, fontSize: 24 }}>
      切り出しの情報がありません（python pipeline/prep_clips.py を実行）
    </AbsoluteFill>
  );
export const calcVideoCheck = async ({ props }: { props: CheckProps }) => {
  const meta = (await fetch(staticFile(`${props.id}/clips/${props.name}.json`)).then((r) => r.json())) as ClipMeta;
  return { durationInFrames: meta.frames + FPS, props: { ...props, meta } };
};
