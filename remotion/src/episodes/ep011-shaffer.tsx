/**
 * 011 オハイオの医学生の失踪（2006年、コロンバス）「防犯カメラは、本当にすべての出口を見ていたのか」
 * 構成案：episodes/011-shaffer/plan.md ／ 台本と香盤表：episodes/011-shaffer/narration.json（visual 欄）、shotlist.md
 *
 * 組み方は ep009 と同じ（カットの並びは台本の visual 欄から自動で作る。"same" は前のカットを続ける）。
 * 素材は remotion/public/011/（python pipeline/build_assets.py 011-shaffer。手順は episode.yaml の assets_steps）。
 * 地図は 006 の部品（Map006）。episodes/011-shaffer/make_maps_011.py が同じ形の JSON を書く（米国勢調査局の境界）。
 * 航空写真（米農務省 NAIP）は動かさない（拡大・移動はチラつく）。ビルの一角に琥珀色の輪を出す。
 * 防犯カメラの静止画・映像は使わない（2026-11-29 ユーザー決定。素材台帳で unusable）。この回に実写の映像はない。
 * まだ取れていない素材（FBI の警報とページ：manual_fbi）は「素材待ち」の画面にする（止めずに全体を通して見られるように）。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import current from "../data/current.json";
import { InsertDuration } from "../inserts/Inserts";
import { INSERT_SCENES } from "../inserts/registry";
import { FONT } from "../lib/font";
import { H, W } from "../lib/geo";
import { C, CardShot, CardV, DocMeta, FilmFrame, Label, PaperShot, Reveal, Source } from "../lib/shots";
import { bgmVolume } from "../lib/video";
import { Map006 } from "./ep006-map";
import { segs, TL } from "../lib/timeline";
import SIZES from "./ep011-assets.json";

const DIR = "011";
const XF = 12; // カットの切り替え（クロスフェード）
const LEAD = 8; // ナレーションより少し先に画面を変える

const FBI = "出典：FBI（ViCAP）";
const OHIO = "出典：オハイオ州司法長官・州の捜査局（BCI）";

/** 画面に出す素材の見出しと出典（cuts.yaml の name ごと）。写真は台本の label が見出しになる */
const META: Record<string, DocMeta> = {
  fbi_vicap_alert__name: { title: "FBI の警報（ViCAP）", source: FBI },
  fbi_vicap_alert__body: { title: "FBI の警報（ViCAP、2018年9月7日改訂）", source: FBI },
  fbi_vicap_page__desc: { title: "FBI の行方不明者のページ", source: FBI },
  ohio_bci_bulletin_2021__left: { title: "オハイオ州捜査局（BCI）の公報（2021年3月29日）", source: OHIO },
  commons_gateway_2015: { title: "サウス・キャンパス・ゲートウェイ（2015年）", source: "写真：Carvalho.26（CC BY-SA 4.0、Wikimedia Commons）" },
};

/** 航空写真：撮影の年月と、ビルの一角の位置（画像に対する割合）・輪の大きさ（画面の px） */
const AERIAL: Record<string, { date: string; at: [number, number]; r: number }> = {
  naip_gateway_2011: { date: "2011年10月", at: [0.64, 0.45], r: 70 },
  naip_gateway_2023: { date: "2023年5月", at: [0.63, 0.44], r: 70 },
  naip_gateway_2023__block: { date: "2023年5月", at: [0.48, 0.555], r: 150 },
};

const ASSET_SIZES = SIZES as unknown as Record<string, [number, number]>;
/** 台本の src と focus から、出す画像の名前を決める（同じ資料の別の所は <src>__<focus>） */
const assetName = (src: string, focus?: string) => (focus && ASSET_SIZES[`${src}__${focus}`] ? `${src}__${focus}` : src);

type Visual = { kind: string; [k: string]: any };
type Shot = { v: Visual; from: number; to: number; reveal?: Reveal };

const buildShots = (): Shot[] => {
  const out: Shot[] = [];
  const at = (s: any, frac: number) => Math.round(s.startFrame + frac * (s.endFrame - s.startFrame));
  for (const s of segs) {
    const v = (s as any).visual as Visual | "same" | undefined;
    if (!v) throw new Error(`${s.id} に visual がありません（香盤表）`);
    if (v === "same") {
      if (!out.length) throw new Error("最初の区間は same にできません");
    } else {
      out.push({ v, from: out.length ? Math.max(0, s.startFrame - LEAD) : 0, to: 0 });
    }
    // 区間の途中で画面を替える（cut。1つなら {at, visual}、2つ以上ならリスト）
    const raw = (s as any).cut;
    const cuts: { at: number; visual: Visual }[] = (raw ? (Array.isArray(raw) ? raw : [raw]) : []).slice().sort((a: any, b: any) => a.at - b.at);
    const r = (s as any).reveal;
    const ra = (s as any).reveal_at ?? 0;
    const addReveal = () => {
      const sh = out[out.length - 1];
      sh.reveal = { from: r, frame: Math.max(0, at(s, ra) - sh.from) };
    };
    // 後出し（reveal）は、その時刻に映っているカットに付く
    if (typeof r === "number" && (!cuts.length || ra < cuts[0].at)) addReveal();
    cuts.forEach((c, k) => {
      out.push({ v: c.visual, from: at(s, c.at), to: 0 });
      const nxt = k + 1 < cuts.length ? cuts[k + 1].at : 2;
      if (typeof r === "number" && c.at <= ra && ra < nxt) addReveal();
    });
  }
  // 最後のカットは、ナレーションのあとの余韻（tail）まで
  out.forEach((sh, i) => (sh.to = i + 1 < out.length ? out[i + 1].from : TL.totalFrames));
  return out;
};

/** まだ素材・場面がないところ。何が入るかを小さく出す（確認用。公開する動画には残さない） */
const Pending: React.FC<{ what: string; id: string; note?: string }> = ({ what, id, note }) => (
  <FilmFrame bg="radial-gradient(ellipse at 50% 45%, #1d1a17 0%, #0b0a09 80%)">
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontFamily: FONT, textAlign: "center" }}>
      <div style={{ color: C.amber, fontSize: 22, letterSpacing: 6 }}>素材待ち：{what}</div>
      <div style={{ color: C.cream, fontSize: 30, fontWeight: 700, marginTop: 14 }}>{id}</div>
      {note ? <div style={{ color: C.muted, fontSize: 20, marginTop: 14, maxWidth: 900, lineHeight: 1.6 }}>{note}</div> : null}
    </AbsoluteFill>
  </FilmFrame>
);

/**
 * 航空写真（動かさない）。大きい画像は画面いっぱい、小さい画像（2011年の 512px）は引き伸ばしすぎないよう枠に入れる。
 * ビルの一角に琥珀色の輪（最初の1秒でゆっくり出す）
 */
const Aerial011: React.FC<{ src: string; label: string }> = ({ src, label }) => {
  const f = useCurrentFrame();
  const [iw, ih] = ASSET_SIZES[src];
  const a = AERIAL[src] ?? { date: "", at: [0.5, 0.5] as [number, number], r: 70 };
  const full = iw >= 800;
  // 画面いっぱい（cover）か、枠（高さ 600px）か
  const s = full ? Math.max(W / iw, H / ih) : 600 / ih;
  const dw = iw * s, dh = ih * s;
  const x0 = (W - dw) / 2, y0 = full ? (H - dh) / 2 : 48;
  const cx = x0 + a.at[0] * dw, cy = y0 + a.at[1] * dh;
  const o = interpolate(f, [10, 34], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <FilmFrame bg={full ? "#000" : "#15171b"}>
      <Img src={staticFile(`${DIR}/${src}.jpg`)} style={{ position: "absolute", left: x0, top: y0, width: dw, height: dh }} />
      <AbsoluteFill style={{ background: full ? "rgba(10,12,20,0.12)" : "transparent" }} />
      <div style={{ position: "absolute", left: cx - a.r, top: cy - a.r, width: a.r * 2, height: a.r * 2, borderRadius: "50%", border: `4px solid ${C.amber}`, opacity: o, boxShadow: "0 0 10px rgba(0,0,0,0.7)" }} />
      <div style={{ position: "absolute", left: 60, bottom: 70, fontFamily: FONT, fontSize: 24, color: C.cream, background: "rgba(13,14,18,0.78)", padding: "6px 14px", borderLeft: `3px solid ${C.amber}` }}>{label}</div>
      <Label kind="航空写真" />
      <Source text={`航空写真：米農務省 NAIP（${a.date}撮影）`} />
    </FilmFrame>
  );
};

const ShotView: React.FC<{ v: Visual; reveal?: Reveal }> = ({ v, reveal }) => {
  switch (v.kind) {
    case "card":
      return <CardShot v={v as unknown as CardV} reveal={reveal} />;
    case "doc":
    case "photo": {
      const name = assetName(v.src, v.focus);
      const size = ASSET_SIZES[name];
      const m = META[v.src];
      if (!m) throw new Error(`素材 ${v.src} の見出しがありません（ep011-shaffer.tsx の META）`);
      if (!size) return <Pending what={v.kind === "photo" ? "写真" : "資料"} id={v.src} note={v.note} />;
      const meta = v.kind === "photo" && v.label ? { ...m, title: v.label } : m;
      return <PaperShot src={`${DIR}/${name}.jpg`} meta={meta} photo={v.kind === "photo"} aspect={size[0] / size[1]} ja={v.ja} />;
    }
    case "map":
      return <Map006 file={`${DIR}/map_${v.view}.json`} points={v.points ?? []} route={v.route} reveal={reveal} hl={v.hl} labels={v.labels} />;
    case "aerial":
      return ASSET_SIZES[v.src] ? <Aerial011 src={v.src} label={v.label} /> : <Pending what="航空写真" id={v.src} note={v.label} />;
    case "insert": {
      const Scene = INSERT_SCENES[v.scene];
      if (!Scene) return <Pending what="イメージ映像" id={`${v.scene}:${v.var}`} note={v.note} />;
      return <Scene variant={v.var} />;
    }
    default:
      throw new Error(`知らない画面の種類 ${v.kind}`);
  }
};

const Fade: React.FC<{ children: React.ReactNode; first: boolean }> = ({ children, first }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, XF], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** 効果音（stage.py が current.json の sfx に置く）。組み方は ep006 と同じ */
type SfxCue = { file: string; frame: number; gain: number; bed: boolean; frames?: number };
const BedVolume = (gain: number, frames: number) => (f: number) =>
  gain * interpolate(f, [0, 15, Math.max(16, frames - 21), frames], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const Sfx: React.FC = () => {
  const cues = ((current as any).sfx ?? []) as SfxCue[];
  return (
    <>
      {cues.map((c, i) =>
        c.bed ? (
          <Sequence key={i} from={c.frame} durationInFrames={Math.max(1, c.frames ?? 120)} layout="none">
            <Audio src={staticFile(`sfx/${c.file}`)} volume={BedVolume(c.gain, c.frames ?? 120)} loop />
          </Sequence>
        ) : (
          <Sequence key={i} from={c.frame} layout="none">
            <Audio src={staticFile(`sfx/${c.file}`)} volume={c.gain} />
          </Sequence>
        ),
      )}
    </>
  );
};

/** 声・BGM・効果音。声がまだない（仮の尺）あいだは、BGM を声のない区間の音量で通す（この回に実写の映像はない） */
const Sound: React.FC = () => {
  const files = getStaticFiles().map((f) => f.name);
  const cur = current as any;
  if (cur.episode !== "011-shaffer") return null;
  const voice = !(TL as any).estimated && files.includes("narration.wav");
  const withBgm = cur.bgm === true && files.includes("bgm.wav");
  const ranges: [number, number][] = [];
  return (
    <>
      {voice ? <Audio src={staticFile("narration.wav")} /> : null}
      {withBgm ? <Audio src={staticFile("bgm.wav")} volume={(f) => bgmVolume(f, segs, ranges, cur.mix, voice)} /> : null}
      <Sfx />
    </>
  );
};

export const Ep011: React.FC = () => {
  const shots = useMemo(buildShots, []);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((sh, i) => {
        const dur = sh.to - sh.from + (i + 1 < shots.length ? XF : 0);
        return (
          <Sequence key={i} from={sh.from} durationInFrames={dur} name={`${sh.v.kind} ${i}`}>
            <InsertDuration.Provider value={dur}>
              <Fade first={i === 0}>
                <ShotView v={sh.v} reveal={sh.reveal} />
              </Fade>
            </InsertDuration.Provider>
          </Sequence>
        );
      })}
      <Sound />
    </AbsoluteFill>
  );
};
