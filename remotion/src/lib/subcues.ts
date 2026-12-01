/**
 * 本編の日本語字幕（F-105）の区切りと時刻。画面の部品は subtitles.tsx（ここは React を使わない。確かめのスクリプトからも読める）
 */
import type { Seg } from "./timeline";

export const SUB_MAX_LINE = 22; // 1行の字数
export const SUB_LINES = 2; // 1つの画面の行数
const GAP_HOLD = 20; // 区間の間がこのフレーム数までなら、前の字幕を残す

export type Cue = { from: number; to: number; lines: string[]; seg: string };
type Page = string[] & { open?: boolean };
const SHORT_SENTENCE = 8; // この字数までの1行の文は、次の1行の文と同じ画面に並べる

const HIRA = /[ぁ-ゟ]/;
const NO_HEAD = /[ー〜、。，．・」』）)！？!?]/; // 行の頭に置かない字
/** 1語として折らない字（カタカナ・長音・中黒・英数字）。名前（イザベラ・スチュワート・ガードナー）や数字の途中で折らない（F-114） */
const WORD = /[ァ-ヺー・A-Za-z0-9０-９,.％%]/;
const KANJI = /[一-龯々〆ヵヶ]/;
/** 読めないほど長い語だけは、1行の字数を超えてよい（名前を途中で折るよりよい。F-114） */
export const SUB_MAX_OVER = 6;

/** 「その前で折る」ときの重み（小さいほど折りたい）。text の i 文字目の前で折る */
const breakCost = (text: string, i: number): number => {
  const a = text[i - 1];
  const b = text[i];
  if (a === "、") return 0; // 読点の後ろ（句の切れ目）
  if (NO_HEAD.test(b)) return 100;
  const open = (text.slice(0, i).match(/[「『（(]/g) ?? []).length;
  const close = (text.slice(0, i).match(/[」』）)]/g) ?? []).length;
  if (open > close) return 30; // かぎかっこの中
  if (WORD.test(a) && WORD.test(b)) return a === "・" ? 12 : 60; // 名前・数字の途中（中黒の後ろだけ、どうしても要るとき）
  if (/(この|その|あの|どの)$/.test(text.slice(0, i))) return 9; // 「この／館」と折らない
  if (a === "の" && !HIRA.test(b)) return 6; // 「2人の／狙い」のような、の でつながる名詞の間
  if (HIRA.test(b) && !HIRA.test(a) && a !== "、") return 7; // 行の頭を「も」「を」などの助詞・送りがなにしない（『…』／も）
  if (/[たるな]/.test(a) && !HIRA.test(b)) return 3; // 「盗まれた／13点」「大きな／絵」のような、名詞にかかる言い方の間
  if (HIRA.test(a) && !HIRA.test(b)) return 1; // ひらがな → 漢字・カタカナ・数字（たいてい文節の切れ目）
  if (/[」』）)]/.test(a)) return 1;
  if (WORD.test(a) !== WORD.test(b) && !HIRA.test(b)) return /[0-9０-９]/.test(a) ? 6 : 3; // カタカナ ↔ 漢字
  if (KANJI.test(a) && HIRA.test(b)) return 7; // 送りがなの前
  if (HIRA.test(a) && HIRA.test(b)) return 8;
  if (KANJI.test(a) && KANJI.test(b)) return 8;
  return 5;
};

/** 1行の重み（行の数を少なく、字数は SUB_MAX_LINE まで。名前が折れないときだけ SUB_MAX_OVER 字まで超えてよい） */
const lineCost = (line: string, max: number, single: boolean): number => {
  const len = line.length;
  if (len > max + SUB_MAX_OVER) return 1000;
  let c = 2;
  if (len > max) c += 2 + (len - max); // 少し超えるのは、名前や「の」でつながる語を折るよりよい
  if (!single && len < 6 && !line.endsWith("、")) c += 3; // 「起きます」だけの短い行を作らない（「名前は、」のような句はよい）
  return c;
};

/** 1文を行に分ける（読点・文節の切れ目で、名前の途中では折らずに、行の数が少なくなるように） */
export const linesOf = (sentence: string, max = SUB_MAX_LINE): string[] => {
  const text = sentence.replace(/。$/, "");
  const n = text.length;
  if (n <= max) return [text];
  const best: number[] = new Array(n + 1).fill(Infinity);
  const prev: number[] = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let i = 1; i <= n; i++) {
    const bc = i < n ? breakCost(text, i) : 0;
    for (let j = Math.max(0, i - max - SUB_MAX_OVER); j < i; j++) {
      if (best[j] === Infinity) continue;
      const c = best[j] + lineCost(text.slice(j, i), max, j === 0 && i === n) + bc;
      if (c < best[i]) {
        best[i] = c;
        prev[i] = j;
      }
    }
  }
  const lines: string[] = [];
  for (let i = n; i > 0; i = prev[i]) lines.unshift(text.slice(prev[i], i));
  // 行末の読点は残す（区切りが分かる）
  return lines;
};

/** 字幕の行が語の途中で折れていないか（確かめ用。sub_check.mjs が使う） */
export const badBreaks = (lines: string[], max = SUB_MAX_LINE): string[] => {
  const out: string[] = [];
  lines.forEach((l, k) => {
    if (l.length > max + SUB_MAX_OVER) out.push(`1行が${l.length}字：「${l}」`);
    const nx = lines[k + 1];
    if (nx && WORD.test(l[l.length - 1]) && WORD.test(nx[0]) && l[l.length - 1] !== "・") out.push(`語の途中で折れている：「${l}／${nx}」`);
  });
  return out;
};

/** 1区間の字幕（文ごとに、SUB_LINES 行ずつの画面に分け、字数で時刻を割り振る。短い文は次の文と同じ画面に並べる） */
export const cuesOfSeg = (s: Seg): Cue[] => {
  const sentences = s.caption.split(/(?<=[。？！?!])/).map((x) => x.trim()).filter((x) => x.length);
  const pages: Page[] = [];
  for (const sen of sentences) {
    const ls = linesOf(sen);
    // 1行で終わる短い文（「27歳。」など）は、次の1行の文と同じ画面に2行で並べる（1秒足らずで消える字幕を作らない）
    const last = pages[pages.length - 1];
    if (ls.length === 1 && last && last.length === 1 && last.open) {
      last.push(ls[0]);
      last.open = false;
      continue;
    }
    for (let i = 0; i < ls.length; i += SUB_LINES) {
      const page: Page = ls.slice(i, i + SUB_LINES);
      page.open = ls.length === 1 && ls[0].replace(/[、。]/g, "").length <= SHORT_SENTENCE;
      pages.push(page);
    }
  }
  const weight = (p: string[]) => Math.max(1, p.join("").replace(/[、。「」『』（）]/g, "").length);
  const total = pages.reduce((a, p) => a + weight(p), 0);
  const span = Math.max(1, s.endFrame - s.startFrame);
  const out: Cue[] = [];
  let acc = 0;
  for (const p of pages) {
    const from = s.startFrame + Math.round((acc / total) * span);
    acc += weight(p);
    const to = s.startFrame + Math.round((acc / total) * span);
    out.push({ from, to, lines: p, seg: s.id });
  }
  return out;
};

/** 全編の字幕。区間の間が短ければ前の字幕を残し、1〜3フレームの切れ目を作らない（チラつきに見える） */
export const allCues = (list: Seg[]): Cue[] => {
  const cues = list.flatMap(cuesOfSeg);
  for (let i = 0; i + 1 < cues.length; i++) {
    const gap = cues[i + 1].from - cues[i].to;
    if (gap > 0 && gap <= GAP_HOLD) cues[i].to = cues[i + 1].from;
  }
  return cues;
};
