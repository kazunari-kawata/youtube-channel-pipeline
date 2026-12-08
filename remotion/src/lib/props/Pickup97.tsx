/**
 * 1990年代の小型のピックアップ（無地。会社のしるし・車名・ナンバーなし）。どの回でも使える共通の小道具（2026-12-08、F-127）
 * 前は +X、長さ約 4.9m、幅 1.72m、屋根 1.6m、地面は y=0。color は車体の色（Blender の材質 Paint）
 * 形は assets/models/pickup97.py（Blender）→ assets/models/pickup97.glb。ドアの合わせ目と取っ手はいつも付いている
 */
import React from "react";
import { GlbProp } from "./GlbProp";

type V3 = [number, number, number];

export const Pickup97: React.FC<{ position: V3; rotationY?: number; color?: string; doorSeam?: boolean }> = ({ position, rotationY = 0, color = "#7e1d1b" }) => (
  <GlbProp src="props/pickup97.glb" position={position} rotationY={rotationY} colors={{ Paint: color }} />
);
