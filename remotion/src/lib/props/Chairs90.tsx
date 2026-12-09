/**
 * 1990年代の椅子（Blender の部品。F-127）。どの回でも使える共通の小道具
 *   OfficeChair90：事務の回転椅子（swivel_chair90。座の上 0.53、背は -z。color は布 Fabric）。010 の箱の OfficeChair と同じ置き方
 *   CourtChair90：法廷の革の肘掛け椅子（court_chair90。座 0.53、背は -z。color は革 Leather）
 *   StackChair90：休憩室の椅子（stack_chair90。座 0.53、背は -z）
 * 形は assets/models/office013.py・court013.py
 */
import React from "react";
import { GlbProp } from "./GlbProp";

type V3 = [number, number, number];
type ChairProps = { position: V3; rotY?: number; color?: string };

export const OfficeChair90: React.FC<ChairProps> = ({ position, rotY = 0, color = "#2c2e33" }) => (
  <GlbProp src="props/swivel_chair90.glb" position={position} rotationY={rotY} colors={{ Fabric: color }} />
);

export const CourtChair90: React.FC<ChairProps> = ({ position, rotY = 0, color = "#3a2a22" }) => (
  <GlbProp src="props/court_chair90.glb" position={position} rotationY={rotY} colors={{ Leather: color }} />
);

export const StackChair90: React.FC<ChairProps> = ({ position, rotY = 0, color = "#5a5048" }) => (
  <GlbProp src="props/stack_chair90.glb" position={position} rotationY={rotY} colors={{ Fabric: color }} />
);
