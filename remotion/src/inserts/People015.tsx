/**
 * 015 ダネモラ刑務所の脱獄（2015年6月、ニューヨーク州クリントン矯正施設）の人物。顔のないシルエット。本人を写実的に再現しない（CLAUDE.md）。
 * 人物の設定は episodes/015-dannemora/plan.md の「人物の設定」（体つきは DOCCS の写真と報告書の記録から。写真を使うかは f022）：
 *   マット：男性、40代後半。がっしりした太めの体つき、肩幅が広い、ごく短い暗い色の髪。眼鏡なし。
 *           服は優良棟の決まり（緑の刑務所のズボン、上は私物。報告書 p.23）→ 緑のズボンと無地の灰色のトレーナー（MATT_15）
 *   スウェット：男性、30代半ば。痩せ型、細い肩、短い明るい茶色の髪（ひげは顔のない人形では描かない）。
 *           昼は緑のズボンと私物の無地の紺のシャツ（SWEAT_15）。地下へ下りるときは記録の服（緑のズボン、茶色の長袖シャツ。p.48）→ SWEAT_15U。
 *           頭に巻いた T シャツは人形の部品にないので描かない（遠い姿・光だけで見せるので見えない）
 *   ミッチェル：女性、50代。民間の職員。服装は記録にない → F-078 の2案（案A 無地のカーディガンとズボン MITCHELL_15／案B 無地のブラウスと膝丈のスカート MITCHELL_15B）。
 *           女性の体つき（F-080）、肩までの髪。返事が来るまで案A で場面に入れる（ask figure_mitchell）。2人と同じ画面で親しげな動きはさせない
 *   パーマー（看守）：男性、50代、灰色の髪。制服は記録の写真がない → F-078 の2案（案A 無地の灰色のシャツと濃い緑のズボン OFFICER_15／
 *           案B 同じシャツの上に濃い緑の上着 OFFICER_15B）。記章・文字・州のしるしは付けない。返事が来るまで案A（ask figure_officer）
 *   夜勤の看守・検査の看守：パーマーと同じ形で、髪は暗い色（GUARDS_15。帽子なし）
 *   州警察・捜索の警官：濃い灰色の上着と制帽の遠い姿（SEARCH_15。記章なし。OFFICER_90S が土台）
 *   受刑者（背景）：緑のズボンと私物の上着の遠い姿（INMATES_15）
 *   描かないもの：撃つ・撃たれる、もみ合い、銃を向ける姿、ミッチェルと2人が親しげにする場面、地下で道具を使う手元
 */
import React from "react";
import { Build, Figure, OFFICER_90S } from "../lib/Figure";
import { SceneProps, Stage } from "./Inserts";
import { Cam006 } from "./Scenes006a";

const SKIN = "#16110e";
/** ニューヨーク州の刑務所の緑のズボン（受刑者の決まりの服。しるし・番号は描かない） */
export const PRISON_GREEN = "#3f5236";

/** マット：がっしりした太め、肩幅が広い。無地の灰色のトレーナーと緑のズボン */
export const MATT_15: Build = { shoulder: 1.02, width: 1.24, jacket: "#7b7d80", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#1d1915" };
/** スウェット（昼）：痩せ型、細い肩。無地の紺のシャツ（襟の開き）と緑のズボン */
export const SWEAT_15: Build = { shoulder: 0.82, width: 0.94, jacket: "#2f3e57", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#7a5c3c", suit: { shirt: SKIN, lapel: "#3a4b68" } };
/** スウェット（地下へ下りるとき）：茶色の長袖シャツと緑のズボン（報告書 p.48 の記録の服） */
export const SWEAT_15U: Build = { ...SWEAT_15, jacket: "#5a4330", suit: { shirt: SKIN, lapel: "#664c37" } };
/** ミッチェル（案A）：無地の紺がかった灰色のカーディガン（腰の下まで）と濃い色のズボン、肩までの髪（女性。F-080） */
export const MITCHELL_15: Build = { shoulder: 0.8, width: 0.94, jacket: "#5b6272", trousers: "#2c2d33", shoes: "#2a2420", skin: SKIN, hair: "#8c7455", longHair: true, female: "coat" };
/** ミッチェル（案B）：無地のくすんだ赤のブラウスと膝丈の濃い色のスカート、肩までの髪 */
export const MITCHELL_15B: Build = { shoulder: 0.8, width: 0.94, jacket: "#8a5a5c", trousers: "#3a3330", shoes: "#2a2420", skin: SKIN, hair: "#8c7455", longHair: true, female: "blouse", skirt: "#33353c" };
/** パーマー（案A）：無地の灰色の制服のシャツ（襟の開き）と濃い緑のズボン、灰色の髪。記章・文字なし。明るい灰色は確認の照明で白く飛んだので暗めにした（2026-12-02） */
export const OFFICER_15: Build = { shoulder: 0.96, width: 1.12, jacket: "#6f7376", trousers: "#2d3a2c", shoes: "#111111", skin: SKIN, hair: "#8a8782", suit: { shirt: SKIN, lapel: "#7b7f82" } };
/** パーマー（案B）：濃い緑の上着（前を閉じ、灰色のシャツの襟だけ見える）と濃い緑のズボン */
export const OFFICER_15B: Build = { shoulder: 0.96, width: 1.12, jacket: "#2f3d30", trousers: "#2d3a2c", shoes: "#111111", skin: SKIN, hair: "#8a8782", suit: { shirt: "#6f7376", lapel: "#364636" } };
/** 夜勤の看守・検査の看守：パーマーと同じ制服の形で、髪は暗い色。案を替えたら一緒に替える（guardOf） */
export const GUARDS_15: Build[] = [
  { ...OFFICER_15, hair: "#231b15", shoulder: 0.94, width: 1.06 },
  { ...OFFICER_15, hair: "#3a2c20", shoulder: 0.98, width: 1.16 },
];
/** 州警察・捜索の警官（遠い姿）：濃い灰色の上着とズボン、制帽（Figure の hat）。記章なし */
export const SEARCH_15: Build = { ...OFFICER_90S, jacket: "#34373b", trousers: "#2a2c30" };
/** 受刑者（背景の遠い姿）：緑のズボンと、私物の無地の上着 */
export const INMATES_15: Build[] = [
  { shoulder: 0.92, width: 1.06, jacket: "#6a6e72", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#201a16" },
  { shoulder: 0.96, width: 1.14, jacket: "#5a3a3c", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#141110" },
  { shoulder: 0.88, width: 1.0, jacket: "#7a6650", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#4a3828" },
  { shoulder: 0.94, width: 1.1, jacket: "#2c2e31", trousers: PRISON_GREEN, shoes: "#1c1b19", skin: SKIN, hair: "#2a2018" },
];

/**
 * 確認用：灰色の背景で前後左右から（本編には使わない）。
 *   a＝ミッチェルの案A（左の4体）と案B（右の4体）、b＝看守の案A（左の4体）と案B（右の4体）、
 *   c＝マット・スウェット（昼）・スウェット（地下）・受刑者2人・捜索の警官（各2体：前・後ろ）
 */
export const InsertFigures015: React.FC<SceneProps> = ({ variant = "a" }) => {
  const turns = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const pair: [Build, Build] = variant === "b" ? [OFFICER_15, OFFICER_15B] : [MITCHELL_15, MITCHELL_15B];
  const others: [Build, string | undefined][] = [[MATT_15, undefined], [SWEAT_15, undefined], [SWEAT_15U, undefined], [INMATES_15[0], undefined], [INMATES_15[1], undefined], [SEARCH_15, "#2a2c30"]];
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" grade="none" hemi={["#ffffff", "#444444", 2.0]}>
      <Cam006 from={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} to={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} near={0.1} far={100} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {variant === "c"
        ? others.map(([b, hat], i) => [0, Math.PI].map((r, k) => (
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-5.6 + i * 2.0 + k * 0.7, 0, -k * 0.5]} rotationY={r} build={b} glasses={false} hat={hat} />
          )))
        : pair.map((b, i) => turns.map((r, k) => (
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-4.9 + (i * 4 + k) * 1.25 + i * 0.4, 0, 0]} rotationY={r} build={b} glasses={false} />
          )))}
      {/* 背の高さの目安：1.8m の細い柱 */}
      <mesh position={[5.9, 0.9, 0]}>
        <boxGeometry args={[0.06, 1.8, 0.06]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
    </Stage>
  );
};
