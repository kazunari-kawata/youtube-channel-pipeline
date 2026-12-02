/**
 * 015 ダネモラ刑務所の脱獄（2015年6月5〜6日、ニューヨーク州クリントン矯正施設）「100年破られなかった刑務所の塀を、2人の殺人犯が抜けた夜」（題は仮）
 * 構成案：episodes/015-dannemora/plan.md ／ 台本と香盤表：episodes/015-dannemora/narration.json（visual 欄）、shotlist.md
 *
 * 組み方は ep014 と同じ（カットの並びは台本の visual 欄から自動で作る。"same" は前のカットを続ける）。
 * 素材は remotion/public/015/（python pipeline/build_assets.py 015-dannemora。手順は episode.yaml の assets_steps）。
 * 地図は 006 の部品（Map006）。episodes/015-dannemora/make_maps_015.py が同じ形の JSON を書く（米国勢調査局の境界と Natural Earth）。
 * 航空写真（米農務省 NAIP 2015年5月）は動かさない（拡大・移動はチラつく）。マンホールの点だけを重ねる（Aerial015 の pins。家は指さない。
 *   発電所は資料で位置が決まらないので点を打たない：cuts.yaml）。点の位置は切り出しに対する割合（PINS）。
 * 監察総監の報告書の写真・段落と2人の写真は、ユーザーの判断待ち（ask ig_photos・f022）。台本は返事まで3Dで組んである（make_narration.py の DOCCS・IGPHOTOS）。
 *   使えるようになったときに止まらないよう、META に見出しを先に書いておく（F-113）。
 * この回に実写の映像はない。まだ作っていない場面は「素材待ち」の画面にする（止めずに全体を通して見られるように）。
 * 本編のナレーションの日本語字幕を焼き付ける（F-105。<SubsOn> で包み、最後に <NarrationSubs />）。字幕は画面の下の真ん中に出るので、
 * 航空写真の地名の札と点は字幕の帯（SUB_BAND）より上に置き、日付と場所の文字（台本の visual.where。F-101）は左上に出す（動かさない）。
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
import SIZES from "./ep015-assets.json";

const DIR = "015";
const XF = 12; // カットの切り替え（クロスフェード）
const LEAD = 8; // ナレーションより少し先に画面を変える

const IG = "出典：ニューヨーク州監察総監の報告書（2016年6月）";
const CREC = "出典：連邦議会の記録（Congressional Record）";

/** 画面に出す素材の見出しと出典（cuts.yaml の name ごと）。写真は台本の label が見出しになる。
 *  画像がまだ届いていない素材も見出しを先に書く（F-113。画像が無いだけなら「素材待ち」の画面になる） */
const META: Record<string, DocMeta> = {
  usgs_dannemora_1913: { title: "地形図「Dannemora」（米地質調査所　1913年）", source: "出典：米地質調査所（USGS）歴史的な地形図" },
  nlm_clinton_1912: { title: "州の刑務所の冊子の表紙（1912年）", source: "出典：米国立医学図書館（NLM 101602588）" },
  crec_2015_manhunt: { title: "連邦議会の記録（下院　2015年7月10日）", source: CREC },
  crec_2016_titus: { title: "連邦議会の記録（下院　2016年1月7日）", source: CREC },
  commons_clinton_wall: { title: "国道沿いの塀と見張りの塔（2011年ごろ）", source: "写真：Bubby1124（Wikimedia Commons、CC BY-SA 3.0）" },
  // 監察総監の報告書の写真と段落（要確認：ig_photos。使えると決まるまで台本では使わない：make_narration.py の IGPHOTOS）
  ig_p5_escape: { title: "監察総監の報告書（2016年）：脱獄のあらまし", source: IG },
  ig_p10_counts: { title: "監察総監の報告書（2016年）：夜の点検", source: IG },
  ig_p10_search: { title: "監察総監の報告書（2016年）：房の検査", source: IG },
  ig_dummy: { title: "ベッドの人形（州警察の写真　2015年6月6日）", source: IG },
  ig_brick_wall: { title: "地下のれんがの壁の穴（州警察の写真）", source: IG },
  ig_steam_entry: { title: "塀の内側の蒸気管の入り口の穴（州の総務局の写真）", source: IG },
  ig_tower2: { title: "見張りの塔からの眺め（監察総監の写真）", source: IG },
  ig_manhole: { title: "2人が出たマンホール（州警察の写真）", source: IG },
  // 2人の写真（要確認：f022。make_narration.py の DOCCS）
  ig_doccs_photo: { title: "スウェット（左）とマット（ニューヨーク州矯正局の写真）", source: IG },
};

/** 航空写真の撮影の年月 */
const AERIAL: Record<string, string> = {
  naip_dannemora_2015: "2015年5月",
  naip_dannemora_wall: "2015年5月",
};

/** 航空写真に重ねる点（切り出しに対する割合）。台本の visual.pins の名前で出す。家は指さない */
const PINS: Record<string, Record<string, [number, number]>> = {
  // マンホール：Barker Street と Bouck Street の交差点（TIGER の道路で 北緯44.721187度・西経73.720368度。cuts.yaml）
  naip_dannemora_wall: { manhole: [0.502, 0.55] },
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

const HL = "#e0504a";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/**
 * 航空写真（動かさない）。画面いっぱいに出し、左下に何の一角かを書く。
 * pins（台本の visual.pins：名前 → 札の文字）があれば、PINS の位置に点を順に出す（地図の点と同じ見た目。hl は赤く大きく：F-026）。点は動かさない
 */
const Aerial015: React.FC<{ src: string; label: string; pins?: Record<string, string>; hl?: string[] }> = ({ src, label, pins = {}, hl = [] }) => {
  const frame = useCurrentFrame();
  const [iw, ih] = ASSET_SIZES[src];
  const s = Math.max(W / iw, H / ih);
  const dw = iw * s, dh = ih * s;
  const ox = (W - dw) / 2, oy = (H - dh) / 2;
  return (
    <FilmFrame bg="#000">
      <Img src={staticFile(`${DIR}/${src}.jpg`)} style={{ position: "absolute", left: ox, top: oy, width: dw, height: dh }} />
      <AbsoluteFill style={{ background: "rgba(10,12,20,0.12)" }} />
      {Object.entries(pins).map(([k, text], i) => {
        const at = PINS[src]?.[k];
        if (!at) throw new Error(`航空写真 ${src} に点 ${k} の位置がありません（ep015-dannemora.tsx の PINS）`);
        const x = ox + at[0] * dw, y = oy + at[1] * dh;
        if (y > H - SUB_BAND - 20) throw new Error(`航空写真 ${src} の点 ${k} が字幕の帯にかかります（y=${Math.round(y)}）`);
        const o = interpolate(frame, [14 + i * 14, 28 + i * 14], [0, 1], clamp);
        const h = hl.includes(k);
        const r = h ? 12 : 8;
        return (
          <div key={k} style={{ opacity: o }}>
            <div style={{ position: "absolute", left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: "50%", background: h ? HL : C.amber,
              boxShadow: h ? "0 0 0 8px rgba(224,80,74,0.35)" : "0 0 0 6px rgba(230,163,90,0.3)" }} />
            <div style={{ position: "absolute", left: x + r + 12, top: y - 21, ...PLACE_TAG, fontSize: h ? 26 : 24, fontWeight: 700, color: h ? "#ffb3ab" : C.cream }}>{text}</div>
          </div>
        );
      })}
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
      if (!m) throw new Error(`素材 ${v.src} の見出しがありません（ep015-dannemora.tsx の META）`);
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
      return ASSET_SIZES[v.src] ? <Aerial015 src={v.src} label={v.label} pins={v.pins} hl={v.hl} /> : <Pending what="航空写真" id={v.src} note={v.label} />;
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
  if (cur.episode !== "015-dannemora") return null;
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

export const Ep015: React.FC = () => {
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
