/**
 * 014 ダンバーの基地の強盗（1997年9月、ロサンゼルス）の人物。顔のないシルエット。本人を写実的に再現しない（CLAUDE.md）。
 * 人物の設定は episodes/014-dunbar/plan.md の「人物の設定」：
 *   ペース：男性、30歳前後の見た目（2000年に30歳前後。年齢は資料で割れるので言わない）。体つき・髪型は記録にない（使える本人の写真がない：f022）→
 *           中くらいの体つき、短い暗い色の髪、眼鏡なし。013 のガント（GHANTT_97）と同じ形にしない（肩をやや広く、服の形と色で分ける）。
 *           仕事の服は記録にない（会社の制服は描かない決まり）。F-078 どおり2案：案A 無地の白いワイシャツと紺のスラックス（安全の点検の係）／案B 無地の紺のポロシャツとベージュのチノパン。
 *           返事が来るまで案A で場面に入れる（ask figure_pace）。クリップボードは人形の部品にないので、場面の小物として置く（手に持たせない）。
 *           パーティーに戻る場面と法廷は、濃い色のスーツの遠い姿（PACE_SUIT。「正装に着替えて戻った」の記録。ほかの男たちも同じ）
 *   ヒル：男性。体つき・服装は記録にない。第5章の逮捕の遠い姿だけ（無地のシャツとジーンズ、両手を後ろ：F-030）
 *   黒い服の男たち：パーティーの家の裏へ向かう遠い姿だけ（「黒い服に着替えた」検事の説明）。武器・手袋・覆面は描かない
 *   パーティーの客：90年代の普段着の男女の遠いシルエット（窓の中）。女性は F-080 の体つき
 *   捜査官：013 と同じ90年代のスーツ（AGENT_97・AGENT_97B。記章なし）
 *   研究所の検査官：003 の白衣（LAB_2001）を使ってよい
 *   弁護士・元責任者・従業員・情報提供者・判事・ボイドは描かない
 */
import React from "react";
import { Build, Figure } from "../lib/Figure";
import { SceneProps, Stage } from "./Inserts";
import { AGENT_97, AGENT_97B } from "./People013";
import { LAB_2001 } from "./Props003";
import { Cam006 } from "./Scenes006a";

const SKIN = "#16110e";

/** ペース（案A）：無地の白いワイシャツ（開いた襟。V の中は肌の色）と紺のスラックス。白は確認の照明で飛ぶので、少し灰色に寄せる */
/** 2026-12-09 から服は Blender（assets/models/outfit.py の型。F-127）。スカートの客と研究所の白衣は前のまま */
export const PACE_97: Build = { outfit: "props/outfit_workshirt.glb", shoulder: 0.95, width: 1.06, jacket: "#c9c7c0", trousers: "#222a3c", shoes: "#141312", skin: SKIN, hair: "#1d1612", suit: { shirt: SKIN, lapel: "#d8d6cf" } };
/** ペース（案B）：無地の紺のポロシャツ（襟の開き）とベージュのチノパン、茶色の靴 */
export const PACE_97B: Build = { outfit: "props/outfit_workshirt.glb", shoulder: 0.95, width: 1.06, jacket: "#27334c", trousers: "#a99877", shoes: "#3a2a1e", skin: SKIN, hair: "#1d1612", suit: { shirt: SKIN, lapel: "#31405e" } };
/** ペースの正装（パーティーに戻る夜明け前・法廷）：濃い炭色のスーツ、白いシャツ、暗い赤のネクタイ。捜査官の紺・グレーと見分ける */
export const PACE_SUIT: Build = { outfit: "props/outfit_suit.glb", shoulder: 0.95, width: 1.06, jacket: "#232326", trousers: "#202023", shoes: "#0f0f0f", skin: SKIN, hair: "#1d1612", suit: { shirt: "#d3d0c8", tie: "#5a2a2e", lapel: "#2c2c30" } };
/** ペースの言い渡しの日（2001年6月18日）の服装：記録（LA Times 2001年6月19日「wearing a green jacket and sandals」）の緑の上着。シャツは記録にないので無地の淡い色、ネクタイなし。
 *  サンダルは遠い後ろ姿では見えないので、靴は暗い色のまま（2026-12-01 checks。F-036：服は記録にある服装に合わせる） */
export const PACE_GREEN: Build = { outfit: "props/outfit_suit.glb", shoulder: 0.95, width: 1.06, jacket: "#4a5e3e", trousers: "#2a2c2e", shoes: "#2a2622", skin: SKIN, hair: "#1d1612", suit: { shirt: "#cfccc2", tie: "#cfccc2", lapel: "#53684a" } };
/** ボイドの父（証言台の遠い姿だけ。灰色の髪、地味な茶色の上着。2026-12-01 checks。名前・顔は出さない） */
export const FATHER_01: Build = { outfit: "props/outfit_suit.glb", shoulder: 0.96, width: 1.12, jacket: "#5a4a3c", trousers: "#3a3632", shoes: "#1c1a18", skin: SKIN, hair: "#8c8a84", suit: { shirt: "#d6d2c6", tie: "#3a3a40", lapel: "#62523f" } };
/** 正装に着替えて戻るほかの男たち（夜明け前の遠い姿）。スーツの色を少しずつ替える */
export const SUITS_97: Build[] = [
  { outfit: "props/outfit_suit.glb", shoulder: 0.98, width: 1.12, jacket: "#2a2e38", trousers: "#262a33", shoes: "#111111", skin: SKIN, hair: "#1a1410", suit: { shirt: "#cfccc4", tie: "#2c3348", lapel: "#323744" } },
  { outfit: "props/outfit_suit.glb", shoulder: 0.92, width: 1.04, jacket: "#3a3732", trousers: "#34322e", shoes: "#111111", skin: SKIN, hair: "#241a12", suit: { shirt: "#d6d2c8", tie: "#3c3a30", lapel: "#43403a" } },
];
/** 黒い服に着替えた男たち（パーティーの家の裏へ向かう遠い姿。武器・手袋・覆面は描かない） */
export const BLACK_97: Build[] = [
  { outfit: "props/outfit_workshirt.glb", shoulder: 0.95, width: 1.08, jacket: "#18181b", trousers: "#16161a", shoes: "#0d0d0d", skin: SKIN, hair: "#141010" },
  { outfit: "props/outfit_workshirt.glb", shoulder: 1.0, width: 1.14, jacket: "#1c1c1f", trousers: "#18181c", shoes: "#0d0d0d", skin: SKIN, hair: "#141010" },
  { outfit: "props/outfit_workshirt.glb", shoulder: 0.9, width: 1.02, jacket: "#1a1a1e", trousers: "#151518", shoes: "#0d0d0d", skin: SKIN, hair: "#141010" },
];
/** ヒル：無地のくすんだ緑のシャツ（襟の開き）とジーンズ（逮捕の遠い姿だけ） */
export const HILL_97: Build = { outfit: "props/outfit_workshirt.glb", shoulder: 0.98, width: 1.12, jacket: "#5b6452", trousers: "#33445e", shoes: "#1c1a18", skin: SKIN, hair: "#161210", suit: { shirt: SKIN, lapel: "#667060" } };
/** パーティーの客（90年代の普段着。窓の中の遠いシルエット）。女性は F-080 の体つき（female: "blouse"） */
export const GUESTS_97: Build[] = [
  { outfit: "props/outfit_polo.glb", shoulder: 0.94, width: 1.08, jacket: "#7a5a46", trousers: "#2f3a52", shoes: "#1c1a18", skin: SKIN, hair: "#1a1410" },
  { outfit: "props/outfit_blouse.glb", shoulder: 0.76, width: 0.84, jacket: "#a2566a", trousers: "#2a2f3c", shoes: "#2a2420", skin: SKIN, hair: "#2a1c14", longHair: true, female: "blouse" },
  { outfit: "props/outfit_polo.glb", shoulder: 0.92, width: 1.04, jacket: "#3f5a6e", trousers: "#5a5248", shoes: "#1c1a18", skin: SKIN, hair: "#201812" },
  { shoulder: 0.74, width: 0.82, jacket: "#5f7f9a", trousers: "#3a3330", shoes: "#2a2420", skin: SKIN, hair: "#3c2618", longHair: true, female: "blouse", skirt: "#3a3330" },
];
/** 研究所の検査官（1997年）。003 の白衣 */
export const LAB_97: Build = LAB_2001;
export { AGENT_97, AGENT_97B };

/** 確認用：灰色の背景で前後左右から（本編には使わない）。a＝ペースの案A（左の4体）と案B（右の4体）、b＝ほかの人物（前と後ろ） */
export const InsertFigures014: React.FC<SceneProps> = ({ variant = "a" }) => {
  const turns = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  const others: Build[] = [PACE_SUIT, HILL_97, BLACK_97[0], GUESTS_97[0], GUESTS_97[1], GUESTS_97[3], LAB_97, PACE_GREEN, FATHER_01];
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" grade="none" hemi={["#ffffff", "#444444", 2.0]}>
      <Cam006 from={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} to={{ pos: [0, 1.2, 11.5], target: [0, 0.95, 0], fov: 34 }} near={0.1} far={100} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {variant === "b"
        ? others.map((b, i) => [0, Math.PI].map((r, k) => (
            // 左から ペースの正装・ヒル・黒い服の男・客（男）・客（女、ズボン）・客（女、スカート）・検査官・ペースの言い渡しの日の緑の上着・ボイドの父。各2体（前・後ろ）
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-6.4 + i * 1.5 + k * 0.6, 0, -k * 0.5]} rotationY={r} build={b} glasses={false} />
          )))
        : [PACE_97, PACE_97B].map((b, i) => turns.map((r, k) => (
            // 左の4体が案A（白いワイシャツと紺のスラックス）、右の4体が案B（紺のポロシャツとベージュのチノパン）。前・右・後ろ・左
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
