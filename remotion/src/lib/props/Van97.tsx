/**
 * 1990年代の大型の荷物用バン（無地。会社のしるし・車名・ナンバーなし）。どの回でも使える共通の小道具（2026-12-08、F-127）
 * 前は +X、長さ 5.6m、幅 2.0m、高さ 2.15m、地面は y=0。color は車体の色（Blender の材質 Paint）
 * 形は assets/models/van97.py（Blender）→ assets/models/van97.glb
 */
import React from "react";
import { GlbProp } from "./GlbProp";

type V3 = [number, number, number];

export const Van97: React.FC<{ position: V3; rotationY?: number; color?: string }> = ({ position, rotationY = 0, color = "#d6d5cf" }) => (
  <GlbProp src="props/van97.glb" position={position} rotationY={rotationY} colors={{ Paint: color }} />
);
