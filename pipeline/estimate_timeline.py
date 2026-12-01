"""声を作る前の「仮の尺」：narration.json の読み（read）の文字数から区間の長さを見積もり、timeline.json を作る

  python pipeline/estimate_timeline.py 002-dahmer

本番は tts_elevenlabs.py が実際の声の長さで timeline.json を作り直す（この見積もりは上書きされる）。
区間の hold（秒）は、声のあとに実写の映像の音を流す時間。次の区間の声はそのあとから始まる（F-076）。
見積もりの速さは config/channel.yaml の estimate.chars_per_sec（読みの文字数／秒。読点も1文字に数える）。
"""
import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from common import build_dir, load_config, load_narration, write_json  # noqa: E402
import tempo  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    a = ap.parse_args()
    cfg = load_config(a.episode)
    t, fps = cfg["tts"], cfg["video"]["fps"]
    est = cfg.get("estimate") or {}
    est.setdefault("pause_sec", t["gap"])  # 文と文の間（章ごとにまとめて生成する v3 は、モデルの自然な間になる）
    # 本編の声の速さ（F-104。tts.tempo）：速さの分だけ速く、文の間は max_pause まで
    cps, pause = tempo.estimate(est, t.get("tempo"))
    d = build_dir(a.episode)
    # 本番の声の尺（tts_elevenlabs.py が書いた timeline.json）を、見積もりで上書きしない
    if (d / "narration.wav").exists() and (d / "timeline.json").exists():
        old = json.loads((d / "timeline.json").read_text(encoding="utf-8"))
        if not old.get("estimated"):
            print(f"本番の声の尺があるので、見積もりは作りません（{d / 'timeline.json'}）")
            return
    segs = load_narration(a.episode)
    pos = t["lead"]
    out = []
    for i, s in enumerate(segs):
        if i > 0:
            pos += t["chapter_gap"] if s.get("chapter") else pause
        text = s.get("tts") or s.get("read") or s["caption"]
        dur = max(1.2, len(text) / cps)
        out.append({**s, "start": round(pos, 3), "end": round(pos + dur, 3),
                    "startFrame": int(round(pos * fps)), "endFrame": int(round((pos + dur) * fps))})
        pos += dur
        # 実写の映像の音を聞かせる間（hold。F-076・F-077）。本番の声では tts_elevenlabs.py が同じ長さの無音を差し込む
        pos += float(s.get("hold") or 0)
    pos += t["tail"]
    write_json(d / "timeline.json", {"fps": fps, "totalSeconds": round(pos, 3), "totalFrames": int(round(pos * fps)),
                                     "estimated": True, "segments": out})
    print(f"仮の尺：{len(out)}区間、{pos / 60:.1f}分（{cps:.2f}文字/秒・文の間 {pause:g}秒で見積もり）→ {d / 'timeline.json'}")


if __name__ == "__main__":
    main()
