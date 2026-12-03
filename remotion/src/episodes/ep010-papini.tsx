/**
 * 010 偽装誘拐（2016年、カリフォルニア州レディング）「4年間だれも崩せなかった『誘拐』の話を、最後に崩したのは何だったのか」
 * 構成案：episodes/010-papini/plan.md ／ 台本と香盤表：episodes/010-papini/narration.json（visual 欄）、shotlist.md
 *
 * 組み方は ep009 と同じ（カットの並びは台本の visual 欄から自動で作る。"same" は前のカットを続ける）。
 * 素材は remotion/public/010/（python pipeline/build_assets.py 010-papini。手順は episode.yaml の assets_steps）。
 * 資料は連邦の文書（宣誓供述書・起訴状・答弁の合意書）の切り出し（episodes/010-papini/cuts.yaml）。
 * 地図は 006 の部品（Map006）をそのまま使う（episodes/010-papini/make_maps_010.py が同じ形の JSON を書く）。
 * 実写の映像（保安官事務所の事情聴取の録画）は、公式の公開先が見つかって切り出したら lib/video.tsx の VideoShot で出す
 * （台本の make_narration.py の INTERVIEW。それまでは宣誓供述書と3Dで組む）。
 * 本編のナレーションの日本語字幕を焼き付ける（F-105。<SubsOn> で包み、最後に <NarrationSubs />）。
 */
import React, { useMemo } from "react";
import { AbsoluteFill, Audio, Easing, getStaticFiles, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import current from "../data/current.json";
import { InsertDuration } from "../inserts/Inserts";
import { INSERT_SCENES } from "../inserts/registry";
import { FONT } from "../lib/font";
import { CtaShot } from "../lib/cta";
import { C, CardShot, CardV, DocMeta, FilmFrame, PaperShot, Reveal } from "../lib/shots";
import { NarrationSubs, SubsOn } from "../lib/subtitles";
import { bgmVolume, ClipMeta, clipSoundRanges, VideoShot, VideoV } from "../lib/video";
import { Map006 } from "./ep006-map";
import { segs, TL } from "../lib/timeline";
import SIZES from "./ep010-assets.json";

const DIR = "010";
const XF = 12; // カットの切り替え（クロスフェード）
const LEAD = 8; // ナレーションより少し先に画面を変える（config/channel.yaml の shots.lead_frames と同じ：F-067）

const COURT = "出典：カリフォルニア州東部地区連邦地裁の記録（連邦検事局の公開）";

/** 画面に出す素材の見出しと出典（cuts.yaml の name ごと） */
export const META: Record<string, DocMeta> = {
  // 2026-12-03：ユーザーが用意した写真（materials.yaml の sso_interview_2020・papini_lake・papini_couple・fbi_sketches_2017）。写真の左上は台本の label で置き換える
  sso_interview_2020: { title: "事情聴取の録画の1コマ（2020年8月13日）", source: "シャスタ郡保安官事務所の録画（2020年8月13日。2022年9月に公開）",
    sub: "白い服がパピーニさん。ほかの3人は、夫と、捜査官と刑事" },
  papini_lake: { title: "シェリー・パピーニ（事件の前の写真）", source: "個人の写真（事件の報道で使われたもの）" },
  papini_couple: { title: "シェリー・パピーニと夫（事件の前の写真）", source: "個人の写真（事件の報道で使われたもの）" },
  fbi_sketches_2017: { title: "FBIの似顔絵：パピーニさんの話の2人の女性（2017年）", source: "FBI（2017年に公開）",
    sub: "どちらも実在しない人の顔" },
  usao_complaint_p1: { title: "刑事告訴（2022年3月2日）", source: COURT },
  usao_affidavit_summary: { title: "FBI特別捜査官の宣誓供述書（2022年3月）：要約", source: COURT },
  usao_affidavit_interview: { title: "FBI特別捜査官の宣誓供述書：2020年8月13日の事情聴取", source: COURT },
  usao_affidavit_dna: { title: "FBI特別捜査官の宣誓供述書：事情聴取で告げたDNA", source: COURT },
  usao_affidavit_familial: { title: "FBI特別捜査官の宣誓供述書：州のDNAの家族照合", source: COURT },
  usao_affidavit_bottle: { title: "FBI特別捜査官の宣誓供述書：捨てられた瓶のDNA", source: COURT },
  usao_affidavit_rental: { title: "FBI特別捜査官の宣誓供述書：2台のレンタカー", source: COURT },
  usao_affidavit_end: { title: "FBI特別捜査官の宣誓供述書：事情聴取の終わり", source: COURT },
  usao_information_p1: { title: "起訴状（2022年4月12日）", source: COURT },
  usao_info_story: { title: "起訴状：見つかった日の話と、その後", source: COURT },
  usao_info_calvcb: { title: "起訴状：補償の委員会への申請", source: COURT },
  usao_plea_p1: { title: "答弁の合意書（2022年4月）", source: COURT },
  usao_plea_factual: { title: "答弁の合意書「認めた事実」", source: COURT },
  usao_plea_factual__return: { title: "答弁の合意書「認めた事実」：北へ戻った2日間", source: COURT },
  usao_plea_factual__interview: { title: "答弁の合意書「認めた事実」：2020年8月13日の供述", source: COURT },
  // 宣誓供述書の別のページの切り出し（cuts.yaml の aff_*）
  aff_p4_search: { title: "FBI特別捜査官の宣誓供述書：捜索の広がり", source: COURT },
  aff_p5_marriage: { title: "FBI特別捜査官の宣誓供述書：夫の話", source: COURT },
  aff_p5_men: { title: "FBI特別捜査官の宣誓供述書：携帯電話の中の2つの番号", source: COURT },
  aff_p5_person1: { title: "FBI特別捜査官の宣誓供述書：昔を知る人たちの話", source: COURT },
  aff_p6_man3: { title: "FBI特別捜査官の宣誓供述書：昔を知る人たちの話（続き）", source: COURT },
  aff_p6_man3_13: { title: "FBI特別捜査官の宣誓供述書：最初の夫の話", source: COURT },
  aff_p6_found: { title: "FBI特別捜査官の宣誓供述書：見つかった朝", source: COURT },
  aff_p7_recorder: { title: "FBI特別捜査官の宣誓供述書：病院と救急車での聞き取り", source: COURT },
  aff_p8_suv: { title: "FBI特別捜査官の宣誓供述書：彼女の話（2016年11月24日）", source: COURT },
  aff_p8_women: { title: "FBI特別捜査官の宣誓供述書：彼女の話（続き）", source: COURT },
  aff_p8_buyer: { title: "FBI特別捜査官の宣誓供述書：彼女の話（続き）", source: COURT },
  aff_p8_fn2: { title: "FBI特別捜査官の宣誓供述書：脚注2", source: COURT },
  aff_p12_song: { title: "FBI特別捜査官の宣誓供述書：脚注8", source: COURT },
  aff_p31_exbf: { title: "FBI特別捜査官の宣誓供述書：元交際相手の話（2020年8月10日）", source: COURT },
  aff_p31_fn15: { title: "FBI特別捜査官の宣誓供述書：脚注15", source: COURT },
  aff_p34_closet: { title: "FBI特別捜査官の宣誓供述書：元交際相手の家の部屋", source: COURT },
  aff_p46_gofundme: { title: "FBI特別捜査官の宣誓供述書：寄付の呼びかけ", source: COURT },
};

const ASSET_SIZES = SIZES as unknown as Record<string, [number, number]>;
/** 実写の映像の切り出し（事情聴取の録画。公式の公開先が見つかり、clips.yaml で切り出すまでは空） */
const CLIPS: Record<string, ClipMeta> = {};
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
      if (!m) throw new Error(`素材 ${v.src} の見出しがありません（ep010-papini.tsx の META）`);
      if (!size) return <Pending what={v.kind === "photo" ? "写真" : "資料"} id={v.src} note={v.note} />;
      const meta = v.kind === "photo" && v.label ? { ...m, title: v.label } : m;
      return <PaperShot src={`${DIR}/${name}.jpg`} meta={meta} photo={v.kind === "photo"} aspect={size[0] / size[1]} ja={v.ja} />;
    }
    case "map":
      return <Map006 file={`${DIR}/map_${v.view}.json`} points={v.points ?? []} route={v.route} line={v.line} reveal={reveal} hl={v.hl} labels={v.labels} />;
    case "video": {
      const meta = CLIPS[v.src];
      if (!meta) return <Pending what="映像" id={v.src} note={v.note} />;
      return <VideoShot dir={DIR} v={v as unknown as VideoV} meta={meta} />;
    }
    case "cta":
      // 登録のお願い（F-116。lib/cta.tsx）。背にこの回の本物の記録、button で赤いボタン
      return <CtaShot dir={DIR} docs={v.docs ?? []} button={!!v.button} />;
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

/** 声・BGM・効果音。声がまだない（仮の尺）あいだは、BGM を声のない区間の音量で通す。映像の音が鳴る所（事情聴取の会話）では BGM を下げる */
const Sound: React.FC<{ shots: Shot[] }> = ({ shots }) => {
  const files = getStaticFiles().map((f) => f.name);
  const cur = current as any;
  if (cur.episode !== "010-papini") return null;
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

export const Ep010: React.FC = () => {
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
      <Sound shots={shots} />
    </AbsoluteFill>
    </SubsOn>
  );
};
