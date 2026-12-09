/** GPU の診断（gpu_diag.mjs）：この描き方で使っている GPU（WebGL の renderer）と上限を console に出す */
import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

export const GlInfo: React.FC = () => {
  const [handle] = useState(() => delayRender("glinfo"));
  const [text, setText] = useState("");
  useEffect(() => {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGL2RenderingContext | null;
    let out = "GLINFO no-webgl";
    if (gl) {
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const p = (k: number) => String(gl.getParameter(k));
      out = [
        "GLINFO",
        "renderer=" + (ext ? p(ext.UNMASKED_RENDERER_WEBGL) : p(gl.RENDERER)),
        "vendor=" + (ext ? p(ext.UNMASKED_VENDOR_WEBGL) : p(gl.VENDOR)),
        "version=" + p(gl.VERSION),
        "maxTex=" + p(gl.MAX_TEXTURE_SIZE),
        "fragUniforms=" + p(gl.MAX_FRAGMENT_UNIFORM_VECTORS),
        "vertUniforms=" + p(gl.MAX_VERTEX_UNIFORM_VECTORS),
        "texUnits=" + p(gl.MAX_TEXTURE_IMAGE_UNITS),
        "vertTexUnits=" + p(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
      ].join(" | ");
    }
    console.log(out);
    setText(out);
    continueRender(handle);
  }, [handle]);
  return <div style={{ fontSize: 10, color: "white", background: "black", width: "100%", height: "100%" }}>{text}</div>;
};
