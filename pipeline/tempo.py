"""本編の声の速さ（F-104。2026-12-01 ユーザー決定）：文と文の間を詰め、声を速くする（高さは変えない）

tts_elevenlabs.py が、生成した声（まとまりごと）にかける。ElevenLabs のクレジットは増えない（キャッシュの声を後から加工する）。
設定は config/channel.yaml の tts.tempo（{speed: 1.1, max_pause: 0.5}）。回の episode.yaml で `tts: {tempo: null}` にすると、今までどおり（002〜006）。

  speed      声の速さ（1.2 なら1.2倍。ffmpeg の atempo）
  max_pause  速くしたあとの、声の切れ目（文と文の間、読点の間）の長さの上限（秒）。これより短い切れ目はそのまま

ショート（short_build.py）の tighten・stretch と同じ考え方。ショートは本編の素の声（build/segments_raw/）から作るので、二重に速くならない。
"""
import subprocess

import numpy as np

from common import ffmpeg_bin


def voiced_runs(a: np.ndarray, sr: int, thr_db: float = -42.0, min_gap: float = 0.09) -> list[tuple[float, float]]:
    """声のある区間（秒）。min_gap 未満の切れ目はつなぐ（short_build.py の voiced_runs と同じ）"""
    w = sr // 100
    n = len(a) // w
    if n == 0:
        return [(0.0, len(a) / sr)]
    db = 20 * np.log10(np.sqrt(np.mean(a[: n * w].reshape(n, w) ** 2, axis=1) + 1e-12))
    on = db > thr_db
    runs, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j < n and on[j]:
                j += 1
            runs.append([i / 100, j / 100])
            i = j
        else:
            i += 1
    merged: list[list[float]] = []
    for r in runs:
        if merged and r[0] - merged[-1][1] < min_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [tuple(r) for r in merged] or [(0.0, len(a) / sr)]


def cap_pauses(a: np.ndarray, sr: int, cap: float) -> tuple[np.ndarray, list[tuple[float, float]]]:
    """声の切れ目のうち cap 秒より長いものを cap 秒に詰める（頭と終わりの無音はそのまま）。
    返り値：詰めた声と、元の時刻→新しい時刻の対応（折れ線の点の列）"""
    n = len(a) / sr
    runs = voiced_runs(a, sr)
    keep: list[list[float]] = []
    for k, (r0, r1) in enumerate(runs):
        s0 = 0.0 if k == 0 else r0 - cap / 2
        s1 = n if k == len(runs) - 1 else r1 + cap / 2
        if keep and s0 <= keep[-1][1]:
            keep[-1][1] = max(keep[-1][1], s1)
        else:
            keep.append([max(0.0, s0), min(n, s1)])
    out, pts, t = [], [], 0.0
    xf = int(0.012 * sr)
    for s0, s1 in keep:
        seg = a[int(s0 * sr): int(s1 * sr)].copy()
        if out and len(seg) > 2 * xf and len(out[-1]) > 2 * xf:
            seg[:xf] *= np.linspace(0, 1, xf, dtype=np.float32)
            out[-1][-xf:] *= np.linspace(1, 0, xf, dtype=np.float32)
        pts += [(s0, t), (s1, t + (s1 - s0))]
        t += s1 - s0
        out.append(seg)
    return np.concatenate(out), pts


def stretch(a: np.ndarray, sr: int, speed: float) -> np.ndarray:
    """高さを変えずに速さだけ変える（ffmpeg の atempo）"""
    if abs(speed - 1.0) < 1e-3:
        return a
    r = subprocess.run([ffmpeg_bin(), "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "pipe:0",
                        "-af", f"atempo={speed}", "-f", "f32le", "-ar", str(sr), "-ac", "1", "pipe:1"],
                       input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()


def apply(a: np.ndarray, sr: int, tempo: dict | None):
    """声に tempo をかける。返り値：新しい声と、元の時刻（秒）→新しい時刻（秒）の関数"""
    if not tempo:
        return a, (lambda t: t)
    speed = float(tempo.get("speed") or 1.0)
    cap = tempo.get("max_pause")
    if cap:
        # 速くすると間も縮むので、詰める長さは「速くしたあとの上限 × 速さ」
        a2, pts = cap_pauses(a, sr, float(cap) * speed)
    else:
        a2, pts = a, [(0.0, 0.0), (len(a) / sr, len(a) / sr)]
    a3 = stretch(a2, sr, speed)
    ratio = len(a3) / max(1, len(a2))
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    n3 = len(a3) / sr

    def remap(t: float) -> float:
        return min(n3, float(np.interp(t, xs, ys)) * ratio)

    return a3, remap


def estimate(est: dict, tempo: dict | None) -> tuple[float, float]:
    """見積もり（estimate_timeline.py）の、話す速さ（字/秒）と文の間（秒）"""
    cps = float(est.get("chars_per_sec", 6.0))
    pause = float(est.get("pause_sec", 1.1))
    if tempo:
        cps *= float(tempo.get("speed") or 1.0)
        if tempo.get("max_pause"):
            pause = min(pause, float(tempo["max_pause"]))
    return cps, pause
