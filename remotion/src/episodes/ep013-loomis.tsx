/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）「時給8ドルの金庫番が運び出した1,700万ドル」（題は仮）
 * 構成案：episodes/013-loomis/plan.md ／ 台本と香盤表：episodes/013-loomis/narration.json（visual 欄）、shotlist.md
 *
 * 組み方は ep011 と同じ（カットの並びは台本の visual 欄から自動で作る。"same" は前のカットを続ける）。
 * 素材は remotion/public/013/（python pipeline/build_assets.py 013-loomis。手順は episode.yaml の assets_steps）。
 * 地図は 006 の部品（Map006）。episodes/013-loomis/make_maps_013.py が同じ形の JSON を書く（米国勢調査局の境界と Natural Earth）。
 * 航空写真（米農務省 NAIP）は動かさない（拡大・移動はチラつく）。施設の建物は資料で決まっていないので、輪で指さない（一角として見せる）。
 * この回に実写の映像はない（金庫の防犯カメラ・逮捕の写真は要確認：f022）。まだ作っていない場面は「素材待ち」の画面にする（止めずに全体を通して見られるように）。
 * 本編のナレーションの日本語字幕を焼き付ける（F-105。<SubsOn> で包み、最後に <NarrationSubs />）。字幕は画面の下の真ん中に出るので、
 * 航空写真の地名の札は字幕の帯（SUB_BAND）より上に置き、冒頭の日付と場所の文字（台本の visual.where。F-101）は左上に出す（動かさない）。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import current from "../data/current.json";
import { InsertDuration } from "../inserts/Inserts";
import { INSERT_SCENES } from "../inserts/registry";
import { FONT } from "../lib/font";
import { H, W } from "../lib/geo";
import { C, CardShot, CardV, DocMeta, FilmFrame, Label, PaperShot, Reveal, Source } from "../lib/shots";
import { NarrationSubs, SUB_BAND, SubsOn } from "../lib/subtitles";
import { CtaShot } from "../lib/cta";
import { bgmVolume } from "../lib/video";
import { Map006 } from "./ep006-map";
import { segs, TL } from "../lib/timeline";
import SIZES from "./ep013-assets.json";

const DIR = "013";
const XF = 12; // カットの切り替え（クロスフェード）
const LEAD = 8; // ナレーションより少し先に画面を変える

const CA4_G = "出典：第4巡回区連邦控訴裁判所（United States v. Ghantt, No. 99-4383）";
const CA4_C = "出典：第4巡回区連邦控訴裁判所（United States v. Chambers, No. 99-4735）";
const FBI = "出典：FBI シャーロット支局（2012年9月の写し、北テキサス大学の Web アーカイブ）";
// 2026-12-03（F-124）：貸し倉庫の130万ドルの夫の控訴の判決。名前は台本で出さないので、見出しと出典にも書かない（判決の名前は cuts.yaml で黒塗り）
const CA4_K = "出典：第4巡回区連邦控訴裁判所（No. 03-4152、2004年1月15日）";

/** 画面に出す素材の見出しと出典（cuts.yaml の name ごと）。写真は台本の label が見出しになる */
export const META: Record<string, DocMeta> = {
  ca4_ghantt_caption: { title: "連邦控訴裁判所の判決（ガント、2000年3月31日）", source: CA4_G },
  ca4_ghantt_theft: { title: "連邦控訴裁判所の判決（ガント、2000年3月31日）", source: CA4_G },
  ca4_ghantt_hiding: { title: "連邦控訴裁判所の判決（ガント、2000年3月31日）", source: CA4_G },
  ca4_ghantt_plea: { title: "連邦控訴裁判所の判決（ガント、2000年3月31日）", source: CA4_G },
  ca4_ghantt_4m: { title: "連邦控訴裁判所の判決（ガント、2000年3月31日）", source: CA4_G },
  ca4_chambers_caption: { title: "連邦控訴裁判所の判決（ミシェル・チェンバース、2001年3月20日）", source: CA4_C },
  ca4_chambers_theft: { title: "連邦控訴裁判所の判決（ミシェル・チェンバース、2001年3月20日）", source: CA4_C },
  ca4_chambers_hiding: { title: "連邦控訴裁判所の判決（ミシェル・チェンバース、2001年3月20日）", source: CA4_C },
  ca4_chambers_plea: { title: "連邦控訴裁判所の判決（ミシェル・チェンバース、2001年3月20日）", source: CA4_C },
  ca4_calloway_plea: { title: "連邦控訴裁判所の判決（貸し倉庫の130万ドルの夫、2004年1月15日）", source: CA4_K },
  fbi_charloot: { title: "FBI シャーロット支局のページ（2012年の写し）", source: FBI },
  fbi_plot: { title: "FBI シャーロット支局のページ（2012年の写し）", source: FBI },
  fbi_result: { title: "FBI シャーロット支局のページ（2012年の写し）", source: FBI },
  courthouse_1934: { title: "シャーロットの連邦の裁判所の建物（1934年）", source: "写真：連邦司法センター（パブリックドメイン、Wikimedia Commons）" },
};

/** 航空写真の撮影の年月 */
const AERIAL: Record<string, string> = {
  naip_suttle_2012: "2012年6月",
  naip_suttle_2025: "2025年6月",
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

/** 地名・日付の札の見た目（航空写真の地名と、冒頭の日付と場所の文字で同じ。動かさない） */
const PLACE_TAG: React.CSSProperties = { fontFamily: FONT, fontSize: 24, color: C.cream, background: "rgba(13,14,18,0.78)", padding: "6px 14px", borderLeft: `3px solid ${C.amber}`, whiteSpace: "nowrap" };

/** 日付と場所の文字（台本の visual.where。声では言わず画面の文字で見せる：F-101）。左上に置く（下の真ん中は字幕：F-105） */
const WhereTag: React.FC<{ text: string }> = ({ text }) => <div style={{ position: "absolute", left: 60, top: 46, ...PLACE_TAG }}>{text}</div>;

/**
 * 航空写真（動かさない）。画面いっぱいに出し、左下に何の一角かを書く。施設の建物は資料で決まっていないので、輪で指さない
 */
const Aerial013: React.FC<{ src: string; label: string }> = ({ src, label }) => {
  const [iw, ih] = ASSET_SIZES[src];
  const s = Math.max(W / iw, H / ih);
  const dw = iw * s, dh = ih * s;
  return (
    <FilmFrame bg="#000">
      <Img src={staticFile(`${DIR}/${src}.jpg`)} style={{ position: "absolute", left: (W - dw) / 2, top: (H - dh) / 2, width: dw, height: dh }} />
      <AbsoluteFill style={{ background: "rgba(10,12,20,0.12)" }} />
      {/* 字幕（F-105）の帯より上に置く（字幕と重ねない） */}
      <div style={{ position: "absolute", left: 60, bottom: SUB_BAND + 12, ...PLACE_TAG }}>{label}</div>
      <Label kind="航空写真" />
      <Source text={`航空写真：米農務省 NAIP（${AERIAL[src] ?? ""}撮影）`} />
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
      if (!m) throw new Error(`素材 ${v.src} の見出しがありません（ep013-loomis.tsx の META）`);
      if (!size) return <Pending what={v.kind === "photo" ? "写真" : "資料"} id={v.src} note={v.note} />;
      const meta = v.kind === "photo" && v.label ? { ...m, title: v.label } : m;
      return <PaperShot src={`${DIR}/${name}.jpg`} meta={meta} photo={v.kind === "photo"} aspect={size[0] / size[1]} ja={v.ja} />;
    }
    case "cta":
      // 登録のお願い（F-116。lib/cta.tsx）。背にこの回の本物の記録、button で赤いボタン
      return <CtaShot dir={DIR} docs={v.docs ?? []} button={!!v.button} />;
    case "map":
      return <Map006 file={`${DIR}/map_${v.view}.json`} points={v.points ?? []} route={v.route} line={v.line} reveal={reveal} hl={v.hl} labels={v.labels} />;
    case "aerial":
      return ASSET_SIZES[v.src] ? <Aerial013 src={v.src} label={v.label} /> : <Pending what="航空写真" id={v.src} note={v.label} />;
    case "insert": {
      const Scene = INSERT_SCENES[v.scene];
      if (!Scene) return <Pending what="イメージ映像" id={`${v.scene}:${v.var}`} note={v.note} />;
      return v.where ? (
        <AbsoluteFill>
          <Scene variant={v.var} />
          <WhereTag text={v.where} />
        </AbsoluteFill>
      ) : (
        <Scene variant={v.var} />
      );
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
  if (cur.episode !== "013-loomis") return null;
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

export const Ep013: React.FC = () => {
  const shots = useMemo(buildShots, []);
  // 本編の日本語字幕を焼き付ける（F-105）。<SubsOn> の中では資料の説明が上に寄って字幕の場所を空ける
  return (
    <SubsOn>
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
      <NarrationSubs />
      <Sound />
    </AbsoluteFill>
    </SubsOn>
  );
};
