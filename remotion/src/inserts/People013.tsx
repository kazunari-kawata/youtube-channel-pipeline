/**
 * 013 ルーミス・ファーゴの金庫の現金（1997年、ノースカロライナ州シャーロット）の人物。顔のないシルエット。本人を写実的に再現しない（CLAUDE.md）。
 * 人物の設定は episodes/013-loomis/plan.md の「人物の設定」：
 *   ガント：27歳の男性（AP 1997）、中くらいの体つき、短い暗い色の髪、眼鏡なし。使える本人の写真がない（f022）ので、体つきは記録の範囲（年齢・性別）から。
 *           仕事の服は記録にない（会社の制服は描かない決まり）。F-078 どおり2案：案A 無地の紺のワークシャツとグレーの作業ズボン／案B 無地の白い T シャツとジーンズ。
 *           返事が来るまで案A で場面に入れる（ask figure_ghantt）。人形の袖は長袖しかないので、半袖ではなく長袖のシャツにした。
 *           メキシコの場面は同じ体つきで、明るい色のシャツと薄い色のズボン（野球帽は人形の部品にないので、かぶせない）
 *   キャンベル：27歳の女性（報道）。90年代の普段着（ブラウスとジーンズ、肩までの髪）。女性と一目で分かる体つき（F-080 の female: "blouse"）。休憩室の遠い姿だけ
 *   スティーヴ・チェンバース：男性（年齢と体つきは記録にない）。ポロシャツとジーンズ。家の前の遠い姿と電話の手元だけ
 *   ミシェル・チェンバース：女性。銀行の窓口の後ろ姿だけ
 *   捜査官：90年代のスーツ（上着の襟・ネクタイを見せる。F-036）、記章なし。2人並べるときに見分けがつくよう、紺とグレーの2着
 *   研修中の同僚、ガントの妻、親類・友人、銀行の窓口の人、判事、マッキニーは描かない
 */
import React from "react";
import { Build, Figure } from "../lib/Figure";
import { SceneProps, Stage } from "./Inserts";
import { Cam006 } from "./Scenes006a";

const SKIN = "#16110e";

/** ガント（案A）：無地の紺のワークシャツ（しるし・文字なし）とグレーの作業ズボン。前は開いた襟（V の中は肌の色）で、シャツに見せる（F-036） */
/** 2026-12-08 から服・髪・肌は Blender で作ったもの（F-127、assets/models/outfit_workshirt.py）。色は案A のまま */
export const GHANTT_97: Build = { outfit: "props/outfit_workshirt.glb",  shoulder: 0.9, width: 1.02, jacket: "#2b3a56", trousers: "#5b5d5f", shoes: "#1c1a18", skin: SKIN, hair: "#231a14", suit: { shirt: SKIN, lapel: "#34466a" } };
/** ガント（案B）：無地の白い T シャツとジーンズ。首の V で T シャツに見せる（襟を立てたままだとタートルネックに見える） */
/** 比べる用（F-127）：Blender の服にする前の、コードで作った服 */
export const GHANTT_97_OLD: Build = { ...GHANTT_97, outfit: undefined };
export const GHANTT_97_BL = GHANTT_97;
export const GHANTT_97B: Build = { shoulder: 0.9, width: 1.02, jacket: "#cfccc4", trousers: "#34455f", shoes: "#d3cfc6", skin: SKIN, hair: "#231a14", suit: { shirt: SKIN } };
/** メキシコのガント（1997年秋〜1998年3月）：同じ体つきで、明るい色のシャツと薄いベージュのズボン */
export const GHANTT_MX: Build = { outfit: "props/outfit_polo.glb",  shoulder: 0.9, width: 1.02, jacket: "#7fb0b4", trousers: "#b7a98c", shoes: "#d6cfc0", skin: SKIN, hair: "#231a14", suit: { shirt: SKIN, lapel: "#8cbcc0" } };
/** キャンベル：ブラウスとジーンズ、肩までの髪（女性。F-080） */
export const CAMPBELL_97: Build = { outfit: "props/outfit_blouse.glb",  shoulder: 0.76, width: 0.84, jacket: "#9a6e7e", trousers: "#3a4864", shoes: "#2a2420", skin: SKIN, hair: "#6a4a2e", longHair: true, female: "blouse" };
/** スティーヴ・チェンバース：ポロシャツ（襟の開き）とジーンズ。2026-12-08 から服は Blender（outfit_polo。F-127） */
export const CHAMBERS_97: Build = { outfit: "props/outfit_polo.glb",  shoulder: 0.94, width: 1.1, jacket: "#4f6a56", trousers: "#33405a", shoes: "#1e1b18", skin: SKIN, hair: "#4a3624", suit: { shirt: SKIN, lapel: "#5b785f" } };
/** ミシェル・チェンバース：青みのブラウスと濃い色のズボン、肩までの髪（女性）。ベージュは肌の色に見えたのでやめた */
export const MICHELLE_97: Build = { outfit: "props/outfit_blouse.glb",  shoulder: 0.76, width: 0.86, jacket: "#6f86a0", trousers: "#2c2f3a", shoes: "#2a2420", skin: SKIN, hair: "#3c2a1c", longHair: true, female: "blouse" };
/** 捜査官（1997年）：紺のスーツ、白いシャツ、紺のネクタイ（記章・文字なし） */
export const AGENT_97: Build = { outfit: "props/outfit_suit.glb",  shoulder: 0.94, width: 1.06, jacket: "#252b3a", trousers: "#232836", shoes: "#111111", skin: SKIN, hair: "#2b2119", suit: { shirt: "#d5d1c7", tie: "#3a4562", lapel: "#2c3346" } };
/** 2人目の捜査官：グレーのスーツ（並んだときに見分けがつくように） */
export const AGENT_97B: Build = { outfit: "props/outfit_suit.glb",  shoulder: 0.9, width: 1.0, jacket: "#4b4c50", trousers: "#45464a", shoes: "#111111", skin: SKIN, hair: "#5a4632", suit: { shirt: "#cfd3d6", tie: "#5a4a3a", lapel: "#55565b" } };
/** 遠い作業員（施設の外の遠いシルエット。会社の制服にしない） */
export const WORKERS_97: Build[] = [
  { outfit: "props/outfit_workshirt.glb", shoulder: 0.92, width: 1.08, jacket: "#4a4e56", trousers: "#2e3036", shoes: "#1a1a1a", skin: SKIN, hair: "#2a2018" },
  { outfit: "props/outfit_workshirt.glb", shoulder: 0.88, width: 1.02, jacket: "#6a5a44", trousers: "#383632", shoes: "#1a1a1a", skin: SKIN, hair: "#3a2c20" },
];

/** 確認用：灰色の背景で前後左右から（本編には使わない）。a＝ガントの案A（左の4体）と案B（右の4体）、b＝ほかの人物（前と後ろ） */
export const InsertFigures013: React.FC<SceneProps> = ({ variant = "a" }) => {
  const turns = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const others: Build[] = [CAMPBELL_97, MICHELLE_97, CHAMBERS_97, AGENT_97, AGENT_97B, GHANTT_MX];
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" grade="none" hemi={["#ffffff", "#444444", 2.0]}>
      <Cam006 from={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} to={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} near={0.1} far={100} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {variant === "c"
        ? [GHANTT_97_OLD, GHANTT_97_BL].map((b, i) => turns.map((r, k) => (
            // テスト（F-127）：左の4体がいまの作り、右の4体が Blender の服。前・右・後ろ・左
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-4.9 + (i * 4 + k) * 1.25 + i * 0.4, 0, 0]} rotationY={r} build={b} glasses={false} />
          )))
        : null}
      {variant === "d"
        ? ([["Walk_Loop", 0], ["Walk_Loop", Math.PI / 2], ["Sitting_Idle_Loop", Math.PI / 4], ["Interact", 0], ["Jog_Fwd_Loop", Math.PI / 2], ["Idle_Talking_Loop", -Math.PI / 4]] as const).map(([c, r], k) => (
            // テスト（F-127）：Blender の服が、歩く・座る・手を伸ばす・走る・話す動きで体についてくるか
            <Figure key={k} clip={c} position={[-4.6 + k * 1.85, 0, 0]} rotationY={r} build={GHANTT_97_BL} glasses={false} />
          ))
        : null}
      {variant === "c" || variant === "d" ? null : variant === "b"
        ? others.map((b, i) => [0, Math.PI].map((r, k) => (
            // 左から キャンベル・ミシェル・チェンバース・捜査官（紺）・捜査官（グレー）・メキシコのガント。各2体（前・後ろ）
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-5.4 + i * 2.05 + k * 0.78, 0, -k * 0.5]} rotationY={r} build={b} glasses={false} />
          )))
        : [GHANTT_97, GHANTT_97B].map((b, i) => turns.map((r, k) => (
            // 左の4体が案A（紺のワークシャツ）、右の4体が案B（白い T シャツとジーンズ）。前・右・後ろ・左
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-4.9 + (i * 4 + k) * 1.25 + i * 0.4, 0, 0]} rotationY={r} build={b} glasses={false} />
          )))}
      {/* 背の高さの目安：1.8m の細い柱 */}
      <mesh position={[5.7, 0.9, 0]}>
        <boxGeometry args={[0.06, 1.8, 0.06]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
    </Stage>
  );
};
