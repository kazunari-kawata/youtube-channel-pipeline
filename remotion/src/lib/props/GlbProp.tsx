/**
 * Blender で作った小道具（glb）を場面に置く部品（2026-12-08、モデルのブラッシュアップのテスト）
 *
 *   <GlbProp src="props/van97.glb" position={[4, 0, 3.6]} rotationY={-Math.PI / 2} colors={{ Paint: "#d6d5cf" }} />
 *
 * glb の正本は assets/models/<名前>.glb（Git に入る。作り方は同じ名前の .py、python3 で回すと書き出す）。
 * stage.py・draft_preview.py が remotion/public/props/ に置く（public は Git に入らない）。
 * colors は Blender の材質の名前 → 色（回ごとに車体の色を替えるなど）。影は落として受ける。
 */
import React, { useEffect, useMemo, useState } from "react";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";
import * as THREE from "three";
import { GLTF, GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

type V3 = [number, number, number];

const cache = new Map<string, Promise<GLTF>>();
const load = (src: string) => {
  if (!cache.has(src)) cache.set(src, new GLTFLoader().loadAsync(staticFile(src)));
  return cache.get(src)!;
};

export const GlbProp: React.FC<{
  src: string;
  position: V3;
  rotationY?: number;
  scale?: number;
  colors?: Record<string, string>;
  shadows?: boolean;
}> = ({ src, position, rotationY = 0, scale = 1, colors = {}, shadows = true }) => {
  const [gltf, setGltf] = useState<GLTF | null>(null);
  const [handle] = useState(() => delayRender(`glb: ${src}`));
  useEffect(() => {
    load(src)
      .then((g) => {
        setGltf(g);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [src, handle]);
  const key = JSON.stringify(colors);
  const obj = useMemo(() => {
    if (!gltf) return null;
    const root = gltf.scene.clone(true);
    const mats = new Map<THREE.Material, THREE.Material>();
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = shadows;
      m.receiveShadow = shadows;
      const src0 = m.material as THREE.MeshStandardMaterial;
      if (!mats.has(src0)) {
        const c = src0.clone();
        const want = colors[src0.name];
        if (want) c.color = new THREE.Color(want);
        mats.set(src0, c);
      }
      m.material = mats.get(src0)!;
    });
    return root;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gltf, key, shadows]);
  if (!obj) return null;
  return <primitive object={obj} position={position} rotation={[0, rotationY, 0]} scale={scale} />;
};
