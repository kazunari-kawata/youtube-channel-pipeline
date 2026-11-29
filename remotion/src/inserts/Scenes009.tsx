/**
 * 009 ガードナー美術館の盗難（1990年3月、ボストン）のイメージ映像。一覧と角度は episodes/009-gardner/plan.md の「新しく作るイメージ映像」。
 *
 * 人物（顔のないシルエット。記章・文字・実在の警察のしるしは付けない）
 *   FAKE_OFFICER_A・B：警官の服装の2人（1990年の濃紺の制服と制帽の形。OFFICER_90S を土台に、別の人物として少し体つきを変える）
 *   GUARD_90：美術館の夜の警備員（20代の男性、1990年の警備員の灰青の上着）。守衛室の机に座る・モニターを見るまで。縛られた姿は描かない
 *   ガードナー本人は人物にしない（1904年の写真と記録で見せる）
 * 人物を作ったら figures_009 で前後左右を静止画にして、ユーザーの OK をもらってから場面に入れる（F-008、F-010）
 */
import React from "react";
import { Build, OFFICER_90S } from "../lib/Figure";
import { SceneProps } from "./Inserts";
import { FigureCheck006 } from "./Scenes006c";

/** 警官の服装の2人。A は肩幅が広くがっしり、B は少し細い（並んだとき見分けられるように） */
export const FAKE_OFFICER_A: Build = { ...OFFICER_90S, shoulder: 0.97, width: 1.12, jacket: "#1e2536", trousers: "#1b202c" };
export const FAKE_OFFICER_B: Build = { ...OFFICER_90S, shoulder: 0.9, width: 1.0, jacket: "#222a3b", trousers: "#1d2230" };
/**
 * 美術館の夜の警備員（1990年）。帽子なし、茶色の短い髪。警官の服装の2人（濃紺の制服と制帽）と見分けがつくように
 *   案1 GUARD_90：濃い灰色のブレザーに白いシャツとネクタイ（美術館の警備の服）
 *   案2 GUARD_90B：薄い水色の制服のシャツ（半袖ではなく長袖）に濃紺のズボン（警備会社の制服）。記章・文字は付けない
 * 2026-11-29：最初の灰青の上着は、確認の照明で白っぽく見え、ユーザーに「警備員らしく見えない」と言われた → 2案を並べて選んでもらう
 */
export const GUARD_90: Build = { shoulder: 0.86, width: 0.98, jacket: "#3a3b40", trousers: "#2a2b30", shoes: "#151515", skin: "#16110e", hair: "#4a3626", suit: { shirt: "#d9d6cf", tie: "#5a2a2a" } };
export const GUARD_90B: Build = { shoulder: 0.86, width: 0.98, jacket: "#8fa3b8", trousers: "#1f2533", shoes: "#151515", skin: "#16110e", hair: "#4a3626", suit: { shirt: "#8fa3b8", tie: "#1f2533" } };

/** 確認用：灰色の背景で前後左右から（本編には使わない） */
export const InsertFigures009: React.FC<SceneProps> = ({ variant = "officer_a" }) => {
  const map: Record<string, [Build, string]> = {
    officer_a: [FAKE_OFFICER_A, FAKE_OFFICER_A.jacket],
    officer_b: [FAKE_OFFICER_B, FAKE_OFFICER_B.jacket],
    guard: [GUARD_90, ""],
    guard_b: [GUARD_90B, ""],
  };
  return <FigureCheck006 builds={[map[variant] ?? map.officer_a]} />;
};
