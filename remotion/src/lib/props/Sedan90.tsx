/**
 * 1990年代の4ドアのセダン（無地。会社のしるし・車名・ナンバーなし）。どの回でも使える共通の小道具（2026-12-08、F-127）
 * 寸法と向きは Sedan06 と同じ（前は +X、長さ約 4.85m、幅 1.8m、屋根 1.42m、荷室のふたの高さ 1.0）。color は車体の色（材質 Paint）
 * 形は assets/models/sedan90.py（Blender）→ assets/models/sedan90.glb
 */
import React from "react";
import { GlbProp } from "./GlbProp";

type V3 = [number, number, number];

export const Sedan90: React.FC<{ position: V3; rotationY?: number; color: string; wet?: boolean }> = ({ position, rotationY = 0, color }) => (
  <GlbProp src="props/sedan90.glb" position={position} rotationY={rotationY} colors={{ Paint: color }} receive={false} />
);
