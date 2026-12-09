// GPU で書き出せない原因を調べる（2026-12-09、F-128。013 が Windows の GPU で 429 コマ目に止まった）
//
//   cd remotion
//   node gpu_diag.mjs            → ../build/gpu_diag/report.txt（と各テストのブラウザの記録 log_*.txt）
//
// 1) 描き方（angle / angle-egl / vulkan）ごとに、使っている GPU の名前と WebGL の上限を出す
// 2) 描き方ごとに、013 の止まった場面（夜明けの倉庫 loomis_lot a、金庫 vault_97 g）を 1.5倍で 45コマ書き出す
//    そのまま／Blender の小道具なし（diagNoGlb）／Blender の服なし（diagNoOutfit）の3通りで、どれが落ちるかを見る
// 3) 比べるため、Blender の部品を使わない前の回の場面（010 の聴取の部屋 interview_room a）も書き出す
// 1つのテストが落ちても次へ進む。全部で 20〜30分ほど
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
import fs from "fs";
import os from "os";

const out = path.resolve("../build/gpu_diag");
fs.mkdirSync(out, { recursive: true });
const report = path.join(out, "report.txt");
const say = (s) => { console.log(s); fs.appendFileSync(report, s + "\n"); };
fs.writeFileSync(report, `GPU の診断 ${new Date().toISOString()}  ${os.platform()} ${os.release()}  cpu=${os.cpus()[0]?.model}  ram=${Math.round(os.totalmem() / 2 ** 30)}GB\n`);

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const GLS = (process.env.DIAG_GLS ?? "angle,angle-egl,vulkan").split(",");
const TESTS = [
  ["loomis_lot", "a", {}], ["loomis_lot", "a", { diagNoGlb: true }], ["loomis_lot", "a", { diagNoOutfit: true }],
  ["vault_97", "g", {}], ["vault_97", "g", { diagNoGlb: true, diagNoOutfit: true }],
  ["interview_room", "a", {}],
];
const keep = (s) => /GLINFO|Shader|WebGL|context|VALIDATE|error|Error|lost|memory/i.test(s);

for (const gl of GLS) {
  say(`\n===== 描き方 ${gl} =====`);
  const logs = [];
  const onBrowserLog = (l) => { const t = `[${l.type}] ${l.text}`; logs.push(t); if (l.text.startsWith("GLINFO")) say("  " + l.text); };
  try {
    const comp = await selectComposition({ serveUrl, id: "GL-Info", chromiumOptions: { gl } });
    await renderStill({ serveUrl, composition: comp, output: path.join(out, `glinfo_${gl}.png`), chromiumOptions: { gl }, onBrowserLog });
  } catch (e) { say(`  GL-Info 失敗：${String(e.message ?? e).split("\n")[0]}`); }
  for (const [scene, variant, extra] of TESTS) {
    const inputProps = { scene, variant, ...extra };
    const name = `${gl}_${scene}_${variant}${Object.keys(extra).map((k) => "_" + k).join("")}`;
    const tl = [];
    const t0 = Date.now();
    try {
      const base = await selectComposition({ serveUrl, id: "Scene-Check", inputProps, chromiumOptions: { gl } });
      await renderMedia({ serveUrl, composition: { ...base, durationInFrames: 45 }, inputProps, codec: "h264", crf: 20, scale: 1.5,
        outputLocation: path.join(out, `${name}.mp4`), chromiumOptions: { gl }, concurrency: 1, timeoutInMilliseconds: 120000,
        onBrowserLog: (l) => tl.push(`[${l.type}] ${l.text}`) });
      say(`  OK   ${name}（${Math.round((Date.now() - t0) / 1000)}秒）`);
    } catch (e) {
      say(`  失敗 ${name}（${Math.round((Date.now() - t0) / 1000)}秒）：${String(e.message ?? e).split("\n")[0]}`);
    }
    const bad = tl.filter(keep);
    if (bad.length) say(`       ブラウザの記録 ${bad.length}行（最初：${bad[0].slice(0, 160)}）`);
    fs.writeFileSync(path.join(out, `log_${name}.txt`), tl.join("\n"));
  }
}
fs.rmSync(serveUrl.replace("file://", ""), { recursive: true, force: true });
say("\n終わり");
