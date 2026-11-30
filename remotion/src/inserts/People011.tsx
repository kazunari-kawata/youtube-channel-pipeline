/**
 * 011 オハイオの医学生（2006年、コロンバス）の人物。顔のないシルエット。本人を写実的に再現しない（CLAUDE.md）。
 * 人物の設定は episodes/011-shaffer/plan.md の「人物の設定」：
 *   本人：男性、27歳、背が高く細身（6フィート2インチ＝約188cm）、短い茶色の髪。
 *         その夜の服装はオハイオ州の資料のとおり「ジーンズ、青か緑の縞のシャツ、テニスシューズ」。縞は描かない（服の輪郭まで）。眼鏡は付けない
 *         シャツの色は記録が「青か緑」なので、2案（青寄り・緑寄り）を Figure-Check で並べてユーザーに選んでもらう（F-078 と同じ）
 *   ほかの客：遠いシルエットだけ。友人・店の外で話した2人の女性を、特定の人物として作らない（色と体つきを散らした「客」として使い回す）
 * 背の高さは、人物を 1.04 倍にして出す（マネキンの身長はおよそ 1.8m）
 */
import React from "react";
import { Build, Figure } from "../lib/Figure";
import { Stage } from "./Inserts";
import { SceneProps } from "./Inserts";
import { Cam006 } from "./Scenes006a";

/** 本人（案A：青寄りの縞のシャツ）。肩幅は狭め、胴と手足も細め */
// 前は開いた襟（V の中は肌の色）。上着の襟だけだとタートルネックに見えるので（F-036）、suit の V を「シャツの襟の開き」に使う。ネクタイなし
export const SHAFFER_06: Build = { shoulder: 0.83, width: 0.94, jacket: "#3f5d78", trousers: "#34445e", shoes: "#b9b4a8", skin: "#16110e", hair: "#4e3a28", suit: { shirt: "#16110e", lapel: "#4a6984" } };
/** 本人（案B：緑寄りの縞のシャツ）。体つきは案Aと同じ */
export const SHAFFER_06B: Build = { ...SHAFFER_06, jacket: "#4e6a52", suit: { shirt: "#16110e", lapel: "#59775d" } };
/** 本人の背の高さ（188cm） */
export const TALL = 1.04;

/** ほかの客（2006年の春の私服）。遠目の群れに使う。男女と色を散らす */
export const CROWD_06: Build[] = [
  { shoulder: 0.9, width: 1.04, jacket: "#5a4c3c", trousers: "#2e3a52", shoes: "#1a1a1a", skin: "#16110e", hair: "#2e231a" },
  { shoulder: 0.86, width: 1.0, jacket: "#2c2f36", trousers: "#3a4660", shoes: "#d0ccc2", skin: "#16110e", hair: "#6b5136" },
  { shoulder: 0.78, width: 0.9, jacket: "#6e4a56", trousers: "#2a3144", shoes: "#1a1a1a", skin: "#16110e", hair: "#3b2a1e", bun: true },
  { shoulder: 0.92, width: 1.08, jacket: "#7a6a52", trousers: "#3d3b36", shoes: "#2a2622", skin: "#16110e", hair: "#1f1812" },
  { shoulder: 0.78, width: 0.9, jacket: "#9a8466", trousers: "#2c3448", shoes: "#cfcac0", skin: "#16110e", hair: "#7a5c3a", bun: true },  // 本人（青いシャツ）と見分けがつく色に
  { shoulder: 0.88, width: 1.0, jacket: "#5e5e58", trousers: "#2f3850", shoes: "#1a1a1a", skin: "#16110e", hair: "#3a2c20" },
];

/** 背の高い本人（1.04倍）。Figure と同じ引数 */
export const Shaffer: React.FC<{ clip: string; position: [number, number, number]; rotationY?: number; path?: (t: number) => [number, number, number]; timeOffset?: number; build?: Build }> = ({
  clip, position, rotationY = 0, path, timeOffset = 0, build = SHAFFER_06,
}) => (
  <group position={position} scale={TALL}>
    <Figure clip={clip} position={[0, 0, 0]} rotationY={rotationY} path={path ? (t) => { const p = path(t); return [(p[0] - position[0]) / TALL, (p[1] - position[1]) / TALL, (p[2] - position[2]) / TALL]; } : undefined}
      timeOffset={timeOffset} build={build} glasses={false} />
  </group>
);

/** 確認用：灰色の背景で前後左右から（本編には使わない）。a＝本人の案A・案B、b＝ほかの客 */
export const InsertFigures011: React.FC<SceneProps> = ({ variant = "a" }) => {
  const rows: Build[] = variant === "b" ? CROWD_06 : [SHAFFER_06, SHAFFER_06B];
  const turns = variant === "b" ? [0, Math.PI] : [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" grade="none" hemi={["#ffffff", "#444444", 2.0]}>
      <Cam006 from={{ pos: [0, 1.25, variant === "b" ? 11 : 11.5], target: [0, 0.98, 0], fov: 34 }} to={{ pos: [0, 1.25, variant === "b" ? 11 : 11.5], target: [0, 0.98, 0], fov: 34 }} near={0.1} far={100} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {variant === "b"
        ? rows.map((b, i) => turns.map((r, k) => (
            <Figure key={`${i}-${k}`} clip="Idle_Loop" position={[-5.2 + i * 1.75 + k * 0.62, 0, -k * 0.6]} rotationY={r} build={b} glasses={false} />
          )))
        : rows.map((b, i) => turns.map((r, k) => (
            // 左の4体が案A（青寄り）、右の4体が案B（緑寄り）。前・右・後ろ・左
            <group key={`${i}-${k}`} position={[-4.9 + (i * 4 + k) * 1.3 + i * 0.4, 0, 0]} scale={TALL}>
              <Figure clip="Idle_Loop" position={[0, 0, 0]} rotationY={r} build={b} glasses={false} />
            </group>
          )))}
      {/* 背の高さの目安：1.8m の細い柱（本人は約1.88m） */}
      {variant === "a" ? (
        <mesh position={[5.7, 0.9, 0]}>
          <boxGeometry args={[0.06, 1.8, 0.06]} />
          <meshStandardMaterial color="#d8d2c4" />
        </mesh>
      ) : null}
    </Stage>
  );
};
