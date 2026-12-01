// 本編の字幕（F-105）の行を確かめる。名前・数字の途中で折れていないか、1行が長すぎないか（F-114）
//   node sub_check.mjs <回>            例：node sub_check.mjs 009-gardner
//   node sub_check.mjs <回> --all      全部の行も出す
// 区切りは remotion/src/lib/subcues.ts（画面の字幕と同じ作り）を esbuild でその場で組んで使う。
// 時刻は使わないので、episodes/<回>/narration.json の caption だけを読む。注意があれば終了コード 1
import { build } from "esbuild";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [ep, flag] = process.argv.slice(2);
if (!ep) {
  console.error("使い方：node sub_check.mjs <回> [--all]");
  process.exit(2);
}
const tmp = path.join(os.tmpdir(), `subcues_${process.pid}.mjs`);
await build({
  entryPoints: [path.join(here, "src/lib/subcues.ts")], bundle: true, format: "esm", platform: "node", outfile: tmp, logLevel: "silent",
});
const { linesOf, badBreaks, SUB_MAX_LINE } = await import(pathToFileURL(tmp).href);
fs.rmSync(tmp, { force: true });

const raw = JSON.parse(fs.readFileSync(path.join(here, "..", "episodes", ep, "narration.json"), "utf-8"));
const segs = Array.isArray(raw) ? raw : raw.segments;
let bad = 0;
let over = 0;
for (const s of segs) {
  const sentences = s.caption.split(/(?<=[。？！?!])/).map((x) => x.trim()).filter((x) => x.length);
  for (const sen of sentences) {
    const ls = linesOf(sen);
    if (flag === "--all") console.log(`${s.id}\t${ls.join(" ／ ")}`);
    over += ls.filter((l) => l.length > SUB_MAX_LINE).length;
    for (const b of badBreaks(ls)) {
      bad += 1;
      console.log(`注意: ${s.id}：${b}`);
    }
    // 2026-12-01（014 の checks）：badBreaks が見ない折れ。カタカナの地名と「州・市・郡」など（014 の「テキサス／州」）、
    //   「お・ご」と続く漢字（「残りのお／金」「お／金は」）。字幕の作り（subcues.ts）は変えず、ここで注意だけ出す
    for (let i = 0; i + 1 < ls.length; i++) {
      const a = ls[i], b = ls[i + 1];
      const place = /[ァ-ヶー]$/.test(a) && /^[州市郡町村島湾川港]/.test(b);
      const honor = /[おご]$/.test(a) && /^[一-鿿]/.test(b);
      if (place || honor) {
        bad += 1;
        console.log(`注意: ${s.id}：語の途中で折れている（「${a.slice(-6)}／${b.slice(0, 6)}」。前に読点を置くか言い方を替える。F-114）`);
      }
    }
  }
}
console.log(`字幕の行：語の途中の折れ ${bad}件、${SUB_MAX_LINE}字を超えた行 ${over}行（名前を折らないために超えた行。${SUB_MAX_LINE}+6字まで）`);
process.exit(bad ? 1 : 0);
