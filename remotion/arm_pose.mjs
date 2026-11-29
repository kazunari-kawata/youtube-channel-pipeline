// 人物の腕の形（Figure の fixed）を、肘と手首を置きたい位置から求める（F-074：004 のつり布の腕、女性の腕に添える手、財布を見せる手）
//   node arm_pose.mjs <動き> <秒> <L|R> 肘x 肘y 肘z 手首x 手首y 手首z
//   例：node arm_pose.mjs Walk_Loop 0.3 R -0.30 1.13 -0.03 -0.53 1.15 0.07
// 座標は人物の足元が原点、+z が人物の前、+x が人物の左（m）。出力の "DEF-upper_armR": [...] をそのまま fixed に書く。
// 上腕と前腕の長さはそれぞれ約0.27m。届かない位置を指定すると、近い形で止まる（cost が大きい）
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import fs from "fs";
const buf = fs.readFileSync("public/figures/mannequin.glb");
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
const [clip, tStr, side, ex, ey, ez, wx, wy, wz] = process.argv.slice(2);
new GLTFLoader().parse(ab, "", (g) => {
  const obj = g.scene;
  const mixer = new THREE.AnimationMixer(obj);
  mixer.clipAction(g.animations.find((a) => a.name === clip)).play();
  const b = {};
  obj.traverse((o) => { if (o.name.startsWith("DEF-")) b[o.name] = o; });
  const wp = (n) => new THREE.Vector3().setFromMatrixPosition(b[n].matrixWorld);
  const S = side;
  mixer.setTime(Number(tStr));
  obj.updateMatrixWorld(true);
  const ua0 = new THREE.Euler().setFromQuaternion(b[`DEF-upper_arm${S}`].quaternion), fa0 = new THREE.Euler().setFromQuaternion(b[`DEF-forearm${S}`].quaternion);
  console.log("start elbow", wp(`DEF-forearm${S}`).toArray().map((v) => v.toFixed(3)), "wrist", wp(`DEF-hand${S}`).toArray().map((v) => v.toFixed(3)));
  const evalP = (ua, fa) => {
    mixer.setTime(Number(tStr));
    b[`DEF-upper_arm${S}`].quaternion.setFromEuler(new THREE.Euler(...ua));
    b[`DEF-forearm${S}`].quaternion.setFromEuler(new THREE.Euler(...fa));
    obj.updateMatrixWorld(true);
    return [wp(`DEF-forearm${S}`), wp(`DEF-hand${S}`)];
  };
  const tE = new THREE.Vector3(+ex, +ey, +ez), tW = new THREE.Vector3(+wx, +wy, +wz);
  const cost = (ua, fa) => { const [e, w] = evalP(ua, fa); return e.distanceTo(tE) + w.distanceTo(tW) * 2 + Math.abs(fa[1]) * 0.05 + Math.abs(fa[2]) * 0.05; };
  let ua = [ua0.x, ua0.y, ua0.z], fa = [fa0.x, fa0.y, fa0.z];
  let best = cost(ua, fa), step = 0.6;
  for (let it = 0; it < 8000; it++) {
    const nu = ua.map((v) => v + (Math.random() - 0.5) * step), nf = fa.map((v) => v + (Math.random() - 0.5) * step);
    const c = cost(nu, nf);
    if (c < best) { best = c; ua = nu; fa = nf; }
    if (it % 2000 === 1999) step *= 0.4;
  }
  const [e, w] = evalP(ua, fa);
  console.log("cost", best.toFixed(4), `"DEF-upper_arm${S}": [${ua.map((v) => v.toFixed(3)).join(", ")}], "DEF-forearm${S}": [${fa.map((v) => v.toFixed(3)).join(", ")}]`);
  console.log("elbow", e.toArray().map((v) => v.toFixed(3)), "wrist", w.toArray().map((v) => v.toFixed(3)));
});
