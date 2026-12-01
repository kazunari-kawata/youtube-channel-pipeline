/**
 * 009 ガードナー美術館の盗難（1990年）「『犯人は分かっている』とFBIは言った。それでも、なぜ13点のうち1点も戻らないのか」
 * 構成案：episodes/009-gardner/plan.md ／ 台本と香盤表：episodes/009-gardner/narration.json（visual 欄）、shotlist.md
 *
 * 組み方は ep006 と同じ（カットの並びは台本の visual 欄から自動で作る。"same" は前のカットを続ける）。
 * 素材は remotion/public/009/（python pipeline/build_assets.py 009-gardner。手順は episode.yaml の assets_steps）。
 * 同じ資料の別の所は <src>__<focus>.jpg（平面図の部屋の印は __hl。episodes/009-gardner/assets_009.py）。
 * 地図は 006 の部品（Map006）をそのまま使う（episodes/009-gardner/make_maps_009.py が同じ形の JSON を書く）。
 * 実写の映像（前夜の監視カメラ映像）は lib/video.tsx の VideoShot。切り出しは episodes/009-gardner/clips.yaml（机のカメラのコマはぼかし済み）。
 * まだ取れていない素材（連邦検事局の発表文2本）と、まだ作っていない場面は「素材待ち」の画面にする（止めずに全体を通して見られるように）。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import current from "../data/current.json";
import { InsertDuration } from "../inserts/Inserts";
import { INSERT_SCENES } from "../inserts/registry";
import { FONT } from "../lib/font";
import { C, CardShot, CardV, DocMeta, FilmFrame, PaperShot, Reveal } from "../lib/shots";
import { bgmVolume, ClipMeta, clipSoundRanges, VideoShot, VideoV } from "../lib/video";
import { QuoteStill } from "../lib/quote";
import { CtaShot } from "../lib/cta";
import { NarrationSubs, SubsOn } from "../lib/subtitles";
import { Map006 } from "./ep006-map";
import { segs, TL } from "../lib/timeline";
import SIZES from "./ep009-assets.json";
import CLIPS_JSON from "./ep009-clips.json";

const DIR = "009";
const XF = 12; // カットの切り替え（クロスフェード）
const LEAD = 8; // ナレーションより少し先に画面を変える

const USAO = "出典：マサチューセッツ州連邦検事局";
const LOC = "出典：米議会図書館（HABS）";
const LOC_PHOTO = "出典：米議会図書館";

/** 画面に出す素材の見出しと出典（cuts.yaml の name ごと）。写真は台本の label が見出しになる */
export const META: Record<string, DocMeta> = {
  // 連邦検事局（盗まれた作品のまとめ、発表文、前夜の映像の静止画）
  usao_summary_p1: { title: "連邦検事局「盗まれた作品のまとめ」1ページ目", source: USAO },
  usao_summary_p2: { title: "連邦検事局「盗まれた作品のまとめ」2ページ目", source: USAO },
  usao_2015_release: { title: "連邦検事局の発表（2015年8月6日）", source: USAO },
  usao_fbi_2013_release: { title: "FBIボストン支局・連邦検事局の発表（2013年3月18日）", source: USAO },
  usao_2015_release__video: { title: "連邦検事局の発表（2015年8月6日）の続き", source: USAO },
  usao_fbi_2013_release__id: { title: "FBIボストン支局・連邦検事局の発表（2013年3月18日）", source: USAO },
  usao_fbi_2013_release__immunity: { title: "FBIボストン支局・連邦検事局の発表（2013年3月18日）", source: USAO },
  usao_still_man: { title: "前夜の監視カメラ映像の静止画", source: USAO },
  usao_still_car1: { title: "前夜の監視カメラ映像の静止画", source: USAO },
  usao_still_car2: { title: "前夜の監視カメラ映像の静止画", source: USAO },
  // 盗まれた作品（連邦検事局が公開した画像）
  art_rembrandt_storm: { title: "レンブラント『ガリラヤの海の嵐』", source: USAO },
  art_rembrandt_couple: { title: "レンブラント『黒い服の婦人と紳士』", source: USAO },
  art_rembrandt_etching: { title: "レンブラント『若いころの自画像』", source: USAO },
  art_vermeer_concert: { title: "フェルメール『合奏』", source: USAO },
  art_flinck: { title: "フリンク『オベリスクのある風景』", source: USAO },
  art_gu: { title: "中国・殷の青銅の器", source: USAO },
  art_degas_paddock: { title: "ドガ『計量場を出て』", source: USAO },
  art_degas_program1: { title: "ドガ『芸術の夕べのプログラムの習作』", source: USAO },
  art_finial: { title: "旗の先の鷲の飾り", source: USAO },
  art_manet: { title: "マネ『トルトーニにて』", source: USAO },
  // 議会図書館の歴史的建造物の記録（HABS MA-1334、2008年）と、1904年の写真
  habs_data_title: { title: "議会図書館の歴史的建造物の記録（HABS）の表紙", source: LOC },
  habs_data_collection: { title: "議会図書館の記録（HABS）より：ガードナーの収集", source: LOC },
  habs_data_open: { title: "議会図書館の記録（HABS）より：開館の夜", source: LOC },
  habs_data_home: { title: "議会図書館の記録（HABS）より", source: LOC },
  habs_data_will: { title: "議会図書館の記録（HABS）より：ガードナーの遺言", source: LOC },
  habs_floor2: { title: "議会図書館の実測図（2008年）：2階", source: LOC },
  habs_floor2__front: { title: "議会図書館の実測図（2008年）：2階の正面側", source: LOC },
  habs_floor1__front: { title: "議会図書館の実測図（2008年）：1階の正面側", source: LOC },
  habs_courtyard: { title: "中庭（2008年撮影）", source: LOC },
  habs_courtyard_s: { title: "中庭（2008年撮影）", source: LOC },
  habs_cloister: { title: "1階の回廊（2008年撮影）", source: LOC },
  habs_dutch_fireplace: { title: "オランダの間の暖炉（2008年撮影）", source: LOC },
  habs_north: { title: "美術館の正面（2008年撮影）", source: LOC },
  habs_west: { title: "美術館の西側（2008年撮影）", source: LOC },
  habs_nw: { title: "美術館の北西の角（2008年撮影）", source: LOC },
  // ガードナー本人の写真（1888年。ガードナー美術館 ARC.008034、Wikimedia Commons。F-096）。左上の題は台本の label
  gardner_1888: { title: "イザベラ・スチュワート・ガードナー", source: "出典：本人の肖像写真（1924年より前の撮影、パブリックドメイン）" },
  loc_1904_fens: { title: "1904年の美術館", source: `${LOC_PHOTO}（Detroit Publishing Company）` },
  loc_1904_street: { title: "1904年の美術館", source: `${LOC_PHOTO}（Detroit Publishing Company）` },
};

const ASSET_SIZES = SIZES as unknown as Record<string, [number, number]>;
const CLIPS = CLIPS_JSON as unknown as Record<string, ClipMeta>;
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

const ShotView: React.FC<{ v: Visual; reveal?: Reveal }> = ({ v, reveal }) => {
  switch (v.kind) {
    case "card":
      return <CardShot v={v as unknown as CardV} reveal={reveal} />;
    case "doc":
    case "photo": {
      const name = assetName(v.src, v.focus);
      const size = ASSET_SIZES[name];
      const m = META[v.src];
      if (!m) throw new Error(`素材 ${v.src} の見出しがありません（ep009-gardner.tsx の META）`);
      if (!size) return <Pending what={v.kind === "photo" ? "写真" : "資料"} id={v.src} note={v.note} />;
      const meta = v.kind === "photo" && v.label ? { ...m, title: v.label } : m;
      return <PaperShot src={`${DIR}/${name}.jpg`} meta={meta} photo={v.kind === "photo"} aspect={size[0] / size[1]} ja={v.ja} />;
    }
    case "quote": {
      // 著作物の静止画の引用（F-089。lib/quote.tsx）。加工せず、枠と出典を付けて止めて出す
      const size = ASSET_SIZES[v.src];
      if (!size) return <Pending what="引用の静止画" id={v.src} note={v.note} />;
      return <QuoteStill file={`${DIR}/${v.src}.jpg`} aspect={size[0] / size[1]} title={v.title} credit={v.credit} />;
    }
    case "cta":
      // 登録のお願い（F-116。lib/cta.tsx）。背にこの回の本物の記録、button で赤いボタン
      return <CtaShot dir={DIR} docs={v.docs ?? []} button={!!v.button} />;
    case "map":
      return <Map006 file={`${DIR}/map_${v.view}.json`} points={v.points ?? []} route={v.route} reveal={reveal} hl={v.hl} labels={v.labels} />;
    case "video": {
      const meta = CLIPS[v.src];
      if (!meta) return <Pending what="映像" id={v.src} note={v.note} />;
      return <VideoShot dir={DIR} v={v as unknown as VideoV} meta={meta} />;
    }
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

/** 声・BGM・効果音。声がまだない（仮の尺）あいだは、BGM を声のない区間の音量で通す。映像の音が鳴る所でも BGM を下げる（この回の映像は音なし） */
const Sound: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const files = getStaticFiles().map((f) => f.name);
  const cur = current as any;
  if (cur.episode !== "009-gardner") return null;
  const voice = !(TL as any).estimated && files.includes("narration.wav");
  const withBgm = cur.bgm === true && files.includes("bgm.wav");
  const ranges = clipSoundRanges(shots, CLIPS);
  return (
    <>
      {voice ? <Audio src={staticFile("narration.wav")} /> : null}
      {withBgm ? <Audio src={staticFile("bgm.wav")} volume={(f) => bgmVolume(f, segs, ranges, cur.mix, voice)} /> : null}
      <Sfx />
    </>
  );
};

export const Ep009: React.FC = () => {
  const shots = useMemo(buildShots, []);
  // 本編の字幕を焼き付ける（F-105）。SubsOn の中では資料の説明が字幕の場所を空けて上に寄る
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
      <Sound shots={shots} />
    </AbsoluteFill>
    </SubsOn>
  );
};
