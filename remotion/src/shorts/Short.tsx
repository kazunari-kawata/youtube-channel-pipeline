/**
 * ショート動画（縦 720x1280、書き出しは1.5倍の 1080x1920）。決まりは CLAUDE.md の「ショート動画」（F-058）。
 * 中身は pipeline/short_build.py が public/shorts/<id>/data.json に書く（本編の current.json とは別）。
 *   npx remotion render src/index.ts Short out.mp4 --props='{"id":"002a"}' --scale=1.5
 *
 * 1フレーム目はサムネイル（本人の写真・名前・数字の一言）。フェードなしで最初から出す。
 * 字幕は画面の高さの約6割に、1回13字まで。動かさない（拡大・揺れはチラつく）。
 * 文字は YouTube の表示に隠れない所（x 40〜620、y 193〜833）に置く。右はボタン、下は題名に隠れる。
 */
import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Easing, Freeze, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ASSETS as ASSETS_002, JA as JA_002 } from "../episodes/ep002-dahmer";
import { META as META_003 } from "../episodes/ep003-db-cooper";
import SIZES_003 from "../episodes/ep003-assets.json";
import { META as META_004 } from "../episodes/ep004-bundy";
import SIZES_004 from "../episodes/ep004-assets.json";
import FOOTAGE_004 from "../episodes/ep004-footage.json";
import { META as META_006 } from "../episodes/ep006-alcatraz";
import SIZES_006 from "../episodes/ep006-assets.json";
import { META as META_009 } from "../episodes/ep009-gardner";
import SIZES_009 from "../episodes/ep009-assets.json";
import { META as META_010 } from "../episodes/ep010-papini";
import SIZES_010 from "../episodes/ep010-assets.json";
import { META as META_013 } from "../episodes/ep013-loomis";
import SIZES_013 from "../episodes/ep013-assets.json";
import { FILM_GRADE, InsertDuration, PortraitAim, PortraitZoom } from "../inserts/Inserts";
import { INSERT_SCENES } from "../inserts/registry";
import { FONT } from "../lib/font";
import { C } from "../lib/shots";

type Visual = { kind: string; [k: string]: any };
type Shot = { from: number; to: number; visual: Visual };
type Caption = { from: number; to: number; text: string; hl: string[]; note?: string };
export type ShortData = {
  id: string; dir: string; fps: number; durationInFrames: number; audio: string;
  thumb: { frames: number; photo: string; doc: string; tag: string; name: string; name_en?: string; big: string; line: string };
  end: { from: number; text: string; subscribe?: boolean }; shots: Shot[]; captions: Caption[];
  /** 動く絵の上に0秒から重ねる一言（F-059。止まったサムネイルの代わり） */
  hook?: { from: number; to: number; tag?: string; lines: string[]; hl?: string[]; sub?: string; source?: string; top?: number } | null;
};
type Props = { id: string; data?: ShortData };

type AssetMeta = { title: string; source: string; aspect: number };
/** 003：資料の題と出典は ep003 の META、縦横比は切り出した画像の大きさ（<src>__<focus> も） */
const ASSETS_003: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_003 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_003[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
/** 004：003 と同じ作り（題と出典は ep004 の META、縦横比は切り出した画像の大きさ） */
const ASSETS_004: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_004 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_004[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
/** 006：003 と同じ作り（題と出典は ep006 の META、縦横比は切り出した画像の大きさ） */
const ASSETS_006: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_006 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_006[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
/** 009：003 と同じ作り（題と出典は ep009 の META。<src>__<focus> は META にあればその題） */
const ASSETS_009: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_009 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_009[k] ?? META_009[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
/** 010：009 と同じ作り（題と出典は ep010 の META） */
const ASSETS_010: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_010 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_010[k] ?? META_010[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
/** 013：010 と同じ作り（題と出典は ep013 の META） */
const ASSETS_013: Record<string, AssetMeta> = Object.fromEntries(
  Object.entries(SIZES_013 as unknown as Record<string, [number, number]>).map(([k, [w, h]]) => {
    const m = META_013[k] ?? META_013[k.split("__")[0]];
    return [k, { title: m?.title ?? k, source: m?.source ?? "", aspect: w / h }];
  }),
);
const DOCS: Record<string, { assets: Record<string, AssetMeta>; ja: Record<string, string[]> }> = {
  "002": { assets: ASSETS_002, ja: JA_002 },
  "003": { assets: ASSETS_003, ja: {} },
  "004": { assets: ASSETS_004, ja: {} },
  "006": { assets: ASSETS_006, ja: {} },
  "009": { assets: ASSETS_009, ja: {} },
  "010": { assets: ASSETS_010, ja: {} },
  "013": { assets: ASSETS_013, ja: {} },
};
/** 台本の src と focus から、出す画像の名前（同じ資料の別の所は <src>__<focus>） */
const imgName = (dir: string, v: Visual) => (v.focus && DOCS[dir].assets[`${v.src}__${v.focus}`] ? `${v.src}__${v.focus}` : v.src);

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const XF = 8; // カットの切り替え（なめらかに）
const CAP_Y = 787; // 字幕の中心（1080x1920 の y=1180）
const CAP_X = 330; // 字幕の中心（右のボタンを避けて少し左）
const CAP_W = 560;
const STROKE = "#000";

export const calcShort: CalculateMetadataFunction<Props> = async ({ props }) => {
  const res = await fetch(staticFile(`shorts/${props.id}/data.json`));
  const data = (await res.json()) as ShortData;
  return { durationInFrames: data.durationInFrames, fps: data.fps, props: { ...props, data } };
};

/** 縦の画面のフィルムの質感（本編の FilmFrame と同じ色・粒子・周辺減光） */
const Film: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = C.bg }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const seed = Math.floor(frame / 2);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ background: bg, filter: FILM_GRADE }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "rgba(255,190,140,0.035)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)" }} />
      <svg width={width} height={height} style={{ position: "absolute", opacity: 0.12, mixBlendMode: "overlay" }}>
        <filter id={`sg${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#sg${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** 黒いフチの太い文字。フチを下に、塗りを上に重ねる（フチが文字の中に食い込まない） */
const Outlined: React.FC<{ text: string; size: number; color: string; stroke?: number; hl?: string[]; hlColor?: string; style?: React.CSSProperties }> = ({
  text, size, color, stroke = 8, hl = [], hlColor = "#FFD400", style,
}) => {
  const parts: { t: string; c: string }[] = [];
  let rest = text;
  while (rest.length) {
    let hit: { i: number; h: string } | null = null;
    for (const h of hl) {
      const i = rest.indexOf(h);
      if (i >= 0 && (!hit || i < hit.i)) hit = { i, h };
    }
    if (!hit) {
      parts.push({ t: rest, c: color });
      break;
    }
    if (hit.i > 0) parts.push({ t: rest.slice(0, hit.i), c: color });
    parts.push({ t: hit.h, c: hlColor });
    rest = rest.slice(hit.i + hit.h.length);
  }
  const base: React.CSSProperties = { fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.18, whiteSpace: "pre", letterSpacing: 1, ...style };
  return (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{ ...base, color: STROKE, WebkitTextStroke: `${stroke}px ${STROKE}`, position: "absolute", inset: 0 }}>{text}</div>
      <div style={{ ...base, position: "relative" }}>
        {parts.map((p, i) => (
          <span key={i} style={{ color: p.c }}>{p.t}</span>
        ))}
      </div>
    </div>
  );
};

/* ---------- 1フレーム目：サムネイル ---------- */

const Thumb: React.FC<{ d: ShortData }> = ({ d }) => {
  const t = d.thumb;
  return (
    <AbsoluteFill style={{ background: "#0b0807" }}>
      {/* FBIファイルの表紙（上の部分）を暗くして背景に */}
      <div style={{ position: "absolute", left: -60, top: 120, width: 860, height: 330, overflow: "hidden", transform: "rotate(-4deg)", opacity: 0.5 }}>
        <Img src={staticFile(`${d.dir}/${t.doc}.jpg`)} style={{ width: 860, position: "absolute", top: -120, filter: "grayscale(1) sepia(0.35) brightness(0.8) contrast(1.1)" }} />
      </div>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(95,0,0,0.75) 100%)" }} />
      {/* 本人の写真（逮捕時。身長の目盛りごと） */}
      <div style={{ position: "absolute", left: 352, top: 216, width: 320, height: 400, overflow: "hidden", border: "5px solid #ece6d8", boxShadow: "0 14px 40px rgba(0,0,0,0.75)" }}>
        <Img src={staticFile(`${d.dir}/${t.photo}.jpg`)} style={{ width: "100%", display: "block", filter: "grayscale(0.7) contrast(1.15)" }} />
      </div>
      <div style={{ position: "absolute", left: 40, top: 200, background: "#FFD400", padding: "4px 14px", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#000", letterSpacing: 2 }}>{t.tag}</div>
      {/* 名前（写真の左下） */}
      <div style={{ position: "absolute", left: 36, top: 440, width: 330 }}>
        {t.name.split("・").map((s, i, a) => (
          <div key={i}>
            <Outlined text={s + (i < a.length - 1 ? "・" : "")} size={54} color="#fff" stroke={9} />
          </div>
        ))}
        {t.name_en ? <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 20, color: C.cream, letterSpacing: 3, marginTop: 6, textShadow: "0 2px 6px #000" }}>{t.name_en}</div> : null}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 612, textAlign: "center" }}>
        <Outlined text={t.big} size={168} color="#E8231F" stroke={14} style={{ letterSpacing: 4 }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 796, textAlign: "center" }}>
        <Outlined text={t.line} size={56} color="#fff" stroke={10} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 0秒からの一言（F-059） ---------- */

/**
 * 動く絵の上に、最初のフレームから大きく重ねる一言。止まったサムネイルで始めない（002 のショートAは「視聴された」20.2%）。
 * 見ている人は最初の1〜2秒で残るか決めるので、何の話かを文字でも一目で伝える。文字は動かさない（拡大・揺れはチラつく）
 */
const Hook: React.FC<{ h: NonNullable<ShortData["hook"]> }> = ({ h }) => (
  <AbsoluteFill>
    {/* 文字の下だけ少し暗く（絵の上でも読めるように） */}
    <div style={{ position: "absolute", left: 0, right: 0, top: (h.top ?? 610) - 50, height: 330, background: "linear-gradient(rgba(0,0,0,0) 0%, rgba(0,0,0,0.5) 30%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0) 100%)" }} />
    {h.tag && h.top == null ? (
      <div style={{ position: "absolute", left: 40, top: 200, background: "#FFD400", padding: "4px 14px", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#000", letterSpacing: 2 }}>{h.tag}</div>
    ) : null}
    {/* 一言を下げたとき（左上に実写の映像の出どころがある）は、札を一言のすぐ上の真ん中に */}
    {h.tag && h.top != null ? (
      <div style={{ position: "absolute", left: 0, right: 0, top: h.top - 50, textAlign: "center" }}>
        <span style={{ background: "#FFD400", padding: "4px 14px", fontFamily: FONT, fontWeight: 900, fontSize: 26, color: "#000", letterSpacing: 2 }}>{h.tag}</span>
      </div>
    ) : null}
    {/* 画面の真ん中（x=360）にそろえる（2026-11-28 ユーザーの指摘：字幕と同じ左寄せ x=330 で、左にずれて見えた）。
        右のボタンにかからないよう、文字は76の大きさで幅を約540に収める */}
    {/* top：顔の寄りの実写の上では、顔にかからないよう少し下げる（004 のショートA。字幕の帯 y 833 までに収める） */}
    <div style={{ position: "absolute", left: 60, width: 600, top: h.top ?? 610, textAlign: "center" }}>
      {h.lines.map((l, i) => (
        <div key={i}>
          <Outlined text={l} size={76} color="#fff" stroke={12} hl={h.hl ?? []} />
        </div>
      ))}
      {h.sub ? (
        <div style={{ marginTop: 6 }}>
          <Outlined text={h.sub} size={40} color="#FFD400" stroke={8} />
        </div>
      ) : null}
      {h.source ? <div style={{ marginTop: 6, fontFamily: FONT, fontSize: 15, color: "rgba(239,228,208,0.85)", textShadow: "0 2px 6px #000" }}>{h.source}</div> : null}
    </div>
  </AbsoluteFill>
);

/* ---------- 画面の種類 ---------- */

const Label: React.FC<{ kind: string; title?: string; sub?: string }> = ({ kind, title, sub }) => (
  <div style={{ position: "absolute", left: 40, top: 200, right: 100, fontFamily: FONT }}>
    <span style={{ fontSize: 18, color: C.bg, background: C.amber, padding: "3px 10px", letterSpacing: 3, fontWeight: 700 }}>{kind}</span>
    {title ? <div style={{ fontSize: 24, color: C.cream, marginTop: 10, fontWeight: 700, lineHeight: 1.35, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>{title}</div> : null}
    {sub ? <div style={{ fontSize: 20, color: "rgba(239,228,208,0.85)", marginTop: 4, textShadow: "0 2px 8px rgba(0,0,0,0.9)" }}>{sub}</div> : null}
  </div>
);

const Source: React.FC<{ text?: string; top: number }> = ({ text, top }) =>
  text ? <div style={{ position: "absolute", left: 40, top, fontFamily: FONT, fontSize: 15, color: "rgba(239,228,208,0.62)", letterSpacing: 1 }}>{text}</div> : null;

const InsertV: React.FC<{ v: Visual; dur: number }> = ({ v, dur }) => {
  const Scene = INSERT_SCENES[v.scene];
  return (
    <AbsoluteFill>
      <InsertDuration.Provider value={dur}>
        <PortraitZoom.Provider value={v.zoom ?? 0.8}>
          <PortraitAim.Provider value={(v.aim ?? [0, 0]) as [number, number]}>{Scene ? <Scene variant={v.var} /> : null}</PortraitAim.Provider>
        </PortraitZoom.Provider>
      </InsertDuration.Provider>
      {v.label ? (
        <div style={{ position: "absolute", left: 40, top: 200, fontFamily: FONT }}>
          <div style={{ display: "inline-block", fontSize: 24, fontWeight: 900, color: C.bg, background: C.amber, padding: "4px 12px", letterSpacing: 1 }}>{v.label}</div>
          {v.sub ? <div style={{ fontSize: 20, color: C.cream, marginTop: 8, textShadow: "0 2px 8px #000" }}>{v.sub}</div> : null}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** 資料：横幅いっぱいに置き、下に日本語の説明（F-020）。動かさない */
const DocV: React.FC<{ v: Visual; dir: string }> = ({ v, dir }) => {
  const reg = DOCS[dir];
  const name = imgName(dir, v);
  const meta = reg.assets[name];
  const ja: string[] = v.ja ?? reg.ja[v.src] ?? [];
  const w = 640;
  let h = w / meta.aspect;
  let ww = w;
  // 資料と説明は字幕の帯（y 750〜）より上に収める
  if (h > 280) {
    h = 280;
    ww = h * meta.aspect;
  }
  const top = 270;
  const [head, ...body] = ja;
  return (
    <Film bg="radial-gradient(ellipse at 50% 35%, #2a2420 0%, #110e0c 75%)">
      <Label kind="資料" title={meta.title} />
      <div style={{ position: "absolute", left: (720 - ww) / 2, top, width: ww, height: h, background: "#ece6d8", boxShadow: "0 18px 50px rgba(0,0,0,0.7)" }}>
        <Img src={staticFile(`${dir}/${name}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", filter: "contrast(1.08)" }} />
      </div>
      {head ? (
        <div style={{ position: "absolute", left: 40, top: top + h + 22, width: 560, fontFamily: FONT, color: C.cream, background: "rgba(13,14,18,0.78)", borderLeft: `3px solid ${C.amber}`, padding: "10px 16px" }}>
          <div style={{ fontSize: 15, color: C.amber, letterSpacing: 3, marginBottom: 4 }}>書かれていること</div>
          <div style={{ fontSize: 21, lineHeight: 1.5, fontWeight: 700 }}>{head}</div>
          {body.map((l, i) => (
            <div key={i} style={{ fontSize: 18, lineHeight: 1.5, marginTop: 3, color: "rgba(239,228,208,0.92)" }}>{l}</div>
          ))}
        </div>
      ) : null}
      <Source text={meta.source} top={1060} />
    </Film>
  );
};

/** 写真：縦長の写真を大きく。ふつうは動かさない。
 * push（例 0.1）を書いた写真だけ、カットの長さでゆっくり寄る（最初のカットを写真にするとき、0秒から絵が動くように。F-059、006 のショートA） */
const PhotoV: React.FC<{ v: Visual; dir: string; dur?: number }> = ({ v, dir, dur = 90 }) => {
  const f = useCurrentFrame();
  const push = v.push ? 1 + v.push * interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) }) : 1;
  const name = imgName(dir, v);
  const meta = DOCS[dir].assets[name];
  // 写真は、題（ラベル）の下から字幕の帯（y 750〜）の手前までの枠に収める。縦長は高さで、横長は幅 580 で合わせる
  const top0 = v.label ? (v.sub ? 330 : 292) : 210;
  const boxH = 712 - top0;
  let h = boxH;
  let w = h * meta.aspect;
  if (w > 580) {
    w = 580;
    h = w / meta.aspect;
  }
  const top = top0 + (boxH - h) / 2;
  return (
    <Film bg="radial-gradient(ellipse at 50% 40%, #2a2420 0%, #110e0c 75%)">
      {v.label ? <Label kind="写真" title={v.label} sub={v.sub} /> : null}
      <div style={{ position: "absolute", left: (720 - w) / 2 - 20, top, width: w, height: h, padding: 12, background: "#f4efe4", boxShadow: "0 18px 50px rgba(0,0,0,0.7)", transform: `rotate(0.8deg) scale(${push})` }}>
        <Img src={staticFile(`${dir}/${name}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      </div>
      {v.caption ? <div style={{ position: "absolute", left: 40, top: Math.min(top + h + 30, 718), fontFamily: FONT, fontSize: 18, color: "rgba(239,228,208,0.8)" }}>{v.caption}</div> : null}
      <Source text={meta.source} top={1060} />
    </Film>
  );
};

/** 絵画を全面の背景に（盗まれた実物の絵。ショートの0〜3秒＝サムネイルの1コマにも使う。2026-12-02 ユーザー指示「実際に盗まれた名画を背景に」）。
 * 縦の画面に合わせて横を切る（x：残す位置 %）。push はごくゆっくり（細かい筆の線がちらつかない範囲） */
const WallV: React.FC<{ v: Visual; dir: string; dur?: number }> = ({ v, dir, dur = 90 }) => {
  const f = useCurrentFrame();
  const push = 1 + (v.push ?? 0.04) * interpolate(f, [0, dur], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
  const name = imgName(dir, v);
  const meta = DOCS[dir].assets[name];
  return (
    <Film bg="#0b0908">
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <Img
          src={staticFile(`${dir}/${name}.jpg`)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${v.x ?? 50}% ${v.y ?? 50}%`, display: "block", transform: `scale(${push})`, transformOrigin: `${v.x ?? 50}% 45%`, filter: "brightness(0.82) contrast(1.06)" }}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)" }} />
      {v.label ? <div style={{ position: "absolute", left: 40, top: 1010, right: 100, fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.cream, textShadow: "0 2px 8px #000" }}>{v.label}</div> : null}
      <Source text={meta.source} top={1060} />
    </Film>
  );
};

/** 文字カード：数字・期間・問い */
const CardV: React.FC<{ v: Visual }> = ({ v }) => {
  // 数字の大きさは、文字の数で決める（「20万ドル」が170では画面からはみ出した）。数字と英字は幅0.6字で数える
  const est = [...String(v.text).split("\n")[0]].reduce((a, ch) => a + (/[ -~]/.test(ch) ? 0.6 : 1), 0);
  const big = v.style === "question" ? 64 : v.style === "span" ? 96 : Math.min(170, Math.floor(540 / Math.max(1, est)));
  const color = v.style === "question" ? "#fff" : C.amber;
  return (
    <Film bg="radial-gradient(ellipse at 50% 40%, #241d18 0%, #0d0b0a 78%)">
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: v.style === "question" ? 330 : 300 }}>
        <div style={{ textAlign: "center", maxWidth: 580, marginLeft: -40 }}>
          <Outlined text={v.text} size={big} color={color} stroke={v.style === "question" ? 9 : 10} style={{ textAlign: "center" }} />
        </div>
        {v.sub ? (
          <div style={{ marginTop: 18, maxWidth: 560, textAlign: "center" }}>
            <Outlined text={v.sub} size={v.style === "span" ? 64 : 26} color={v.style === "span" ? "#fff" : C.cream} stroke={v.style === "span" ? 9 : 5} style={{ whiteSpace: "pre-wrap" }} />
          </div>
        ) : null}
      </AbsoluteFill>
      <Source text={v.source} top={1060} />
    </Film>
  );
};

/** 切り出した実写の映像の長さ（秒）。画面の方が長いときは最後のコマで止める */
const FOOTAGE_LEN: Record<string, Record<string, number>> = { "004": FOOTAGE_004 as Record<string, number> };

/**
 * 実写の映像（F-076・F-099：004 の1979年の裁判の中継）を縦の画面いっぱいに。
 * crop は元の映像の使える範囲（黒い帯を除く。左・上・右・下を 0〜1）、focus は画面の真ん中に置く点（元の映像の 0〜1）、zoom は覆う大きさに掛ける倍率。
 * 本物の映像なのでフィルムの色・粒子は掛けない。音は short_build.py が混ぜた audio.wav にあるので、ここでは鳴らさない。左上に「実際の映像」と出どころ・日付
 */
const FootageV: React.FC<{ v: Visual; dir: string }> = ({ v, dir }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const aspect = v.aspect ?? 16 / 9;
  const [x0, y0, x1, y1] = (v.crop ?? [0, 0, 1, 1]) as number[];
  const s = Math.max(W / ((x1 - x0) * aspect), H / (y1 - y0)) * (v.zoom ?? 1);
  const vidW = aspect * s;
  const vidH = s;
  const [fx, fy] = (v.focus ?? [(x0 + x1) / 2, (y0 + y1) / 2]) as number[];
  // 画面を覆う大きさなら focus を真ん中に（はみ出さない範囲で）。zoom を1より小さくして画面に収まらないときは真ん中に置く（上下は暗い地）
  const place = (lo: number, hi: number, want: number) => (lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, want)));
  const left = place(W - x1 * vidW, -x0 * vidW, W / 2 - fx * vidW);
  const top = place(H - y1 * vidH, -y0 * vidH, H / 2 - fy * vidH);
  const from = v.from ?? 0;
  const len = FOOTAGE_LEN[dir]?.[v.src];
  const last = len ? Math.floor((len - from) * fps) - 2 : Infinity;
  const video = <OffthreadVideo src={staticFile(`${dir}/footage/${v.src}.mp4`)} trimBefore={Math.round(from * fps)} muted style={{ width: "100%", height: "100%", objectFit: "fill" }} />;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <div style={{ position: "absolute", left, top, width: vidW, height: vidH }}>{f >= last ? <Freeze frame={last}>{video}</Freeze> : video}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 330, background: "linear-gradient(rgba(0,0,0,0.55), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 40, top: 200, width: 560, fontFamily: FONT }}>
        <span style={{ fontSize: 18, color: "#0d0e12", background: C.amber, padding: "3px 10px", letterSpacing: 3, fontWeight: 700 }}>実際の映像</span>
        <div style={{ fontSize: 22, color: C.cream, marginTop: 8, fontWeight: 700, lineHeight: 1.35, textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}>{v.label}</div>
        {v.date ? <div style={{ fontSize: 18, color: C.cream, marginTop: 2, textShadow: "0 2px 8px rgba(0,0,0,0.95)" }}>{v.date}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** チャンネル登録の赤いボタン（YouTube のロゴは使わない） */
const SubButton: React.FC<{ size?: number }> = ({ size = 40 }) => (
  <div style={{ display: "inline-block", background: "#D7261E", borderRadius: size * 0.5, padding: `${size * 0.32}px ${size * 0.9}px`, boxShadow: "0 10px 30px rgba(0,0,0,0.6)" }}>
    <span style={{ fontFamily: FONT, fontWeight: 900, fontSize: size, color: "#fff", letterSpacing: 2 }}>チャンネル登録</span>
  </div>
);

/**
 * 登録の呼びかけ（F-099）。value：何のチャンネルか（登録する理由）を、本物の記録（FBIの文書）を背にして大きく。
 * subscribe：赤いボタンと、ショートの画面の登録ボタン（左下、チャンネル名の横）を指す矢印。字幕の帯（y 750〜）より上に置く
 */
const CtaV: React.FC<{ v: Visual; dir: string }> = ({ v, dir }) => (
  <Film bg="radial-gradient(ellipse at 50% 40%, #2a2420 0%, #0d0b0a 78%)">
    {/* 背に、この回で使った本物の記録（判決文・FBIの文書など）を2〜3枚、重ねて薄く */}
    {((v.docs ?? []) as string[]).map((d, i) => (
      <div key={d} style={{ position: "absolute", left: [-30, 110, 20][i % 3], top: [250, 420, 560][i % 3], width: 640, background: "#ece6d8", padding: 10, transform: `rotate(${[-4, 3, -1.5][i % 3]}deg)`, opacity: 0.4, boxShadow: "0 12px 30px rgba(0,0,0,0.6)" }}>
        <Img src={staticFile(`${dir}/${d}.jpg`)} style={{ width: "100%", display: "block", filter: "grayscale(1) sepia(0.25) contrast(1.1)" }} />
      </div>
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.7) 100%)" }} />
    <div style={{ position: "absolute", left: 60, width: 600, top: v.style === "subscribe" ? 250 : 330, textAlign: "center" }}>
      {(v.lines ?? []).map((l: string, i: number) => (
        <div key={i}>
          <Outlined text={l} size={60} color="#fff" stroke={11} hl={v.hl ?? []} />
        </div>
      ))}
      {v.style === "subscribe" ? (
        <div style={{ marginTop: 36 }}>
          <SubButton size={46} />
        </div>
      ) : null}
    </div>
    {v.style === "subscribe" ? (
      // 画面の左下（チャンネル名の横）の登録ボタンを指す
      <svg width={200} height={170} style={{ position: "absolute", left: 120, top: 600 }} viewBox="0 0 200 170">
        <path d="M150 10 Q120 90 52 136 M40 86 L46 146 L104 138" stroke={C.amber} strokeWidth={13} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </Film>
);

const ShotView: React.FC<{ s: Shot; dir: string }> = ({ s, dir }) => {
  const v = s.visual;
  if (v.kind === "footage") return <FootageV v={v} dir={dir} />;
  if (v.kind === "cta") return <CtaV v={v} dir={dir} />;
  if (v.kind === "insert") return <InsertV v={v} dur={s.to - s.from + XF} />;
  if (v.kind === "doc") return <DocV v={v} dir={dir} />;
  if (v.kind === "wall") return <WallV v={v} dir={dir} dur={s.to - s.from + XF} />;
  if (v.kind === "photo") return <PhotoV v={v} dir={dir} dur={s.to - s.from + XF} />;
  return <CardV v={v} />;
};

/** 前のカットの上に、なめらかに重ねて出す */
const FadeIn: React.FC<{ children: React.ReactNode; instant?: boolean }> = ({ children, instant }) => {
  const f = useCurrentFrame();
  const o = instant ? 1 : interpolate(f, [0, XF], [0, 1], { ...clamp, easing: Easing.inOut(Easing.ease) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** 一言を、次のカットの切り替えと同じ長さでなめらかに消す（1コマで消すと、文字の所が暗くなってから次の絵で明るくなり、チラつきになる） */
const FadeOut: React.FC<{ children: React.ReactNode; len: number }> = ({ children, len }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [len, len + XF], [1, 0], { ...clamp, easing: Easing.inOut(Easing.ease) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

const Captions: React.FC<{ caps: Caption[] }> = ({ caps }) => {
  const f = useCurrentFrame();
  const c = caps.find((x) => f >= x.from && f < x.to);
  if (!c) return null;
  return (
    <>
      {c.note ? (
        // 字幕の上に小さく足す説明（金額の円換算など）。字幕と同じく動かさない
        <div style={{ position: "absolute", left: CAP_X - CAP_W / 2, width: CAP_W, top: CAP_Y - 86, textAlign: "center" }}>
          <Outlined text={c.note} size={32} color="#FFD400" stroke={7} />
        </div>
      ) : null}
      <div style={{ position: "absolute", left: CAP_X - CAP_W / 2, width: CAP_W, top: CAP_Y - 34, textAlign: "center" }}>
        <Outlined text={c.text} size={44} color="#fff" stroke={9} hl={c.hl} />
      </div>
    </>
  );
};

const EndCard: React.FC<{ text: string; sub?: boolean }> = ({ text, sub }) => (
  <Film bg="radial-gradient(ellipse at 50% 40%, #241d18 0%, #0d0b0a 78%)">
    {sub ? (
      // 最後の画面にも登録のボタンを残す（F-099。ショートの目的は本編への案内とチャンネル登録の2つ）
      <div style={{ position: "absolute", left: 40, right: 100, top: 470, textAlign: "center" }}>
        <SubButton size={40} />
      </div>
    ) : null}
    <div style={{ position: "absolute", left: 40, right: 100, top: 640, textAlign: "center" }}>
      <Outlined text={text} size={40} color="#fff" stroke={8} />
    </div>
    {/* 関連動画のリンク（画面の下、チャンネル名の下）を指す矢印 */}
    <svg width={120} height={150} style={{ position: "absolute", left: 270, top: 730 }} viewBox="0 0 120 150">
      <path d="M60 6 V118 M22 82 L60 122 L98 82" stroke={C.amber} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </Film>
);

export const Short: React.FC<Props> = ({ data }) => {
  if (!data) return null;
  const d = data;
  const tf = d.thumb.frames;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {d.shots.map((s, i) => (
        <Sequence key={i} from={s.from} durationInFrames={s.to - s.from + XF} layout="none">
          <FadeIn instant={i === 0}>
            <ShotView s={s} dir={d.dir} />
          </FadeIn>
        </Sequence>
      ))}
      <Sequence from={d.end.from} layout="none">
        <FadeIn>
          <EndCard text={d.end.text} sub={d.end.subscribe} />
        </FadeIn>
      </Sequence>
      {tf > 0 ? (
        <Sequence from={0} durationInFrames={tf} layout="none">
          <Thumb d={d} />
        </Sequence>
      ) : null}
      {d.hook ? (
        <Sequence from={d.hook.from} durationInFrames={d.hook.to - d.hook.from + XF} layout="none">
          <FadeOut len={d.hook.to - d.hook.from}>
            <Hook h={d.hook} />
          </FadeOut>
        </Sequence>
      ) : null}
      <Captions caps={d.captions} />
      <Audio src={staticFile(d.audio)} />
    </AbsoluteFill>
  );
};
