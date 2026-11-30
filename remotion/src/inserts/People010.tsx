/**
 * 010 偽装誘拐（2016年、カリフォルニア州レディング）の人物。顔のないシルエット。本人を写実的に再現しない（CLAUDE.md）。
 * 人物の設定は episodes/010-papini/plan.md の「人物の設定」：
 *   本人：女性、30代半ば、細身、長い金髪。2016年11月はジョギングの服装（体に沿った長袖の上と、黒い長いタイツ、明るい色の運動靴）。
 *         2020年8月の事情聴取は、夏の私服（明るい色の上と、濃い色のズボン）。顔なし・遠目。家・子どもは描かない
 *   夫・刑事・元交際相手・運転手・警官は人物にしない（plan.md）。捜索の人たちと、夜明けの路肩の2人は、遠い「人」のシルエットとして作る
 *   （だれかを特定する服装にしない。警官の制服・制帽にしない）
 * 本人の服の色は記録で確かめたものではない（記録にあるのは「ランニングに出た」まで）。ありふれた形を選んだ（F-078 のように、OK をもらうまでは案）
 */
import React from "react";
import { Build, Figure } from "../lib/Figure";
import { SceneProps, Stage } from "./Inserts";
import { Cam006 } from "./Scenes006a";
import { OfficeChair } from "./Scenes010a";

/** 2016年11月、ジョギングの服装の本人。肩は細く、胴も細め。長い金髪（longHair） */
export const PAPINI_16: Build = { shoulder: 0.76, width: 0.82, jacket: "#4b5466", trousers: "#18181c", shoes: "#c9c7c2", skin: "#16110e", hair: "#c8a86c", longHair: true, female: "blouse" };
/** 2020年8月、事情聴取の部屋の本人（夏の私服。座る） */
export const PAPINI_20: Build = { shoulder: 0.76, width: 0.82, jacket: "#a9a196", trousers: "#2c2f37", shoes: "#3a3530", skin: "#16110e", hair: "#c8a86c", longHair: true, female: "blouse" };
/** 座る本人を椅子に置くときの、椅子の位置から人物の原点までの前への距離（m）。座る動きは腰が原点より約0.33m 後ろに来る（F-080） */
export const SEAT_OFFSET = 0.3;
/** 捜索の人たち（2016年11月の昼。上着の色を散らす。顔なし・遠目） */
export const SEARCHERS_16: Build[] = [
  { shoulder: 0.9, width: 1.05, jacket: "#5a5a3e", trousers: "#3a3a34", shoes: "#2a2420", skin: "#16110e", hair: "#3a2c20" },
  { shoulder: 0.86, width: 1.0, jacket: "#7a5a3a", trousers: "#2e3548", shoes: "#2a2420", skin: "#16110e", hair: "#5a4430" },
  { shoulder: 0.78, width: 0.9, jacket: "#4e5e6e", trousers: "#33363c", shoes: "#2a2420", skin: "#16110e", hair: "#6a4e34", longHair: true },
  { shoulder: 0.92, width: 1.08, jacket: "#6a6a62", trousers: "#3a3a36", shoes: "#2a2420", skin: "#16110e", hair: "#2a2018" },
  { shoulder: 0.88, width: 1.02, jacket: "#3e4a3c", trousers: "#3a3530", shoes: "#2a2420", skin: "#16110e", hair: "#4a3828" },
];
/** 夜明けの路肩の2人（止まったトラックのそば。遠い小さなシルエット。制服にしない） */
export const ROADSIDE_16: Build[] = [
  { shoulder: 0.92, width: 1.08, jacket: "#3a3e46", trousers: "#2a2c30", shoes: "#1a1a1a", skin: "#16110e", hair: "#2a2018" },
  { shoulder: 0.88, width: 1.02, jacket: "#4a4438", trousers: "#2e3036", shoes: "#1a1a1a", skin: "#16110e", hair: "#3a2c20" },
];

/** 確認用：灰色の背景で前後左右から（本編には使わない）。a＝2016年のジョギングの服装、b＝2020年の夏の私服（座る姿を横から） */
export const InsertFigures010: React.FC<SceneProps> = ({ variant = "a" }) => {
  const turns = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
  return (
    <Stage fog={0} exposure={1.0} bloom={0} bg="#7a7a7a" grade="none" hemi={["#ffffff", "#444444", 2.0]}>
      <Cam006 from={{ pos: [0, 1.15, 9.5], target: [0, 0.9, 0], fov: 34 }} to={{ pos: [0, 1.15, 9.5], target: [0, 0.9, 0], fov: 34 }} near={0.1} far={100} />
      <directionalLight position={[3, 5, 6]} intensity={2.2} />
      {variant === "b"
        ? [Math.PI / 2, 0].map((r, k) => (
            <group key={k} position={[-1.4 + k * 2.8, 0, 0]}>
              {/* 聴取の部屋と同じ椅子に、同じずらし方で座らせる（横と前から、腰が座面に乗っているか） */}
              <group rotation={[0, r, 0]}>
                <OfficeChair position={[0, 0, -SEAT_OFFSET]} />
                <Figure clip="Sitting_Idle_Loop" position={[0, 0, 0]} rotationY={0} build={PAPINI_20} glasses={false} />
              </group>
            </group>
          ))
        : turns.map((r, k) => (
            <Figure key={k} clip="Idle_Loop" position={[-3.0 + k * 2.0, 0, 0]} rotationY={r} build={PAPINI_16} glasses={false} />
          ))}
      {/* 背の高さの目安：1.65m の細い柱 */}
      <mesh position={[4.2, 0.825, 0]}>
        <boxGeometry args={[0.06, 1.65, 0.06]} />
        <meshStandardMaterial color="#d8d2c4" />
      </mesh>
    </Stage>
  );
};
