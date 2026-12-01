/**
 * 本編の日本語字幕（F-105）の区切りと時刻。画面の部品は subtitles.tsx（ここは React を使わない。確かめのスクリプトからも読める）
 */
import type { Seg } from "./timeline";

export const SUB_MAX_LINE = 22; // 1行の字数
export const SUB_LINES = 2; // 1つの画面の行数
const GAP_HOLD = 20; // 区間の間がこのフレーム数までなら、前の字幕を残す

export type Cue = { from: number; to: number; lines: string[]; seg: string };
type Page = string[] & { open?: boolean };
const SHORT_TAIL = 6; // 文の最後の行がこの字数より短ければ、前の行と折り直す
const SHORT_SENTENCE = 8; // この字数までの1行の文は、次の1行の文と同じ画面に並べる

const HIRA = /[ぁ-ゟ]/;
const NO_HEAD = /[ー〜、。，．・」』）)！？!?]/; // 行の頭に置かない字
/** text の i 文字目の前で折ってよいか（ひらがな → ひらがな以外 の境目。かぎかっこの中は折らない） */
const canBreak = (text: string, i: number): boolean => {
  if (i <= 0 || i >= text.length) return false;
  if (NO_HEAD.test(text[i])) return false;
  const open = (text.slice(0, i).match(/[「『（(]/g) ?? []).length;
  const close = (text.slice(0, i).match(/[」』）)]/g) ?? []).length;
  if (open > close) return false;
  return HIRA.test(text[i - 1]) && !HIRA.test(text[i]);
};

/** 長い句を max 字以下に分ける（折れる所がなければ max 字で切る） */
const wrap = (text: string, max: number): string[] => {
  const out: string[] = [];
  let rest = text;
  while (rest.length > max) {
    let k = -1;
    for (let i = max; i >= Math.ceil(max * 0.4); i--) {
      if (canBreak(rest, i)) {
        k = i;
        break;
      }
    }
    if (k < 0) k = max;
    out.push(rest.slice(0, k));
    rest = rest.slice(k);
  }
  if (rest) out.push(rest);
  return out;
};

/** 1文を行に分ける（読点で句に分け、行に詰める） */
export const linesOf = (sentence: string, max = SUB_MAX_LINE): string[] => {
  const clauses = sentence.split(/(?<=、)/).filter((c) => c.length);
  const lines: string[] = [];
  let cur = "";
  for (const c of clauses) {
    if ((cur + c).length <= max) {
      cur += c;
      continue;
    }
    if (cur) lines.push(cur);
    cur = "";
    const parts = wrap(c, max);
    lines.push(...parts.slice(0, -1));
    cur = parts[parts.length - 1];
  }
  if (cur) lines.push(cur);
  // 最後の行が短すぎる（「起きます」だけ、など）ときは、前の行と合わせて長さが近くなる所で折り直す
  if (lines.length >= 2 && lines[lines.length - 1].replace(/[。、]/g, "").length < SHORT_TAIL) {
    const both = lines[lines.length - 2] + lines[lines.length - 1];
    let best = -1;
    for (let i = 1; i < both.length; i++) {
      const ok = both[i - 1] === "、" || canBreak(both, i);
      if (!ok || i > max || both.length - i > max) continue;
      if (best < 0 || Math.abs(i - both.length / 2) < Math.abs(best - both.length / 2)) best = i;
    }
    if (best > 0) lines.splice(lines.length - 2, 2, both.slice(0, best), both.slice(best));
  }
  // 行末の読点は残す（区切りが分かる）。句点は消す
  return lines.map((l) => l.replace(/。$/, ""));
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
