"""ショートだけの文（チャンネル登録の呼びかけなど）の声を、本編と同じ作り方で作る（F-099）

  python pipeline/short_lines.py 004-bundy a          # 文字数だけ表示（生成しない）
  python pipeline/short_lines.py 004-bundy a --run    # 生成する（1文字1クレジット）

対象は episodes/<回>/shorts/<名前>.json の区間のうち "text" を書いたもの（本編にない文）。
声・モデル・設定・seed は config/channel.yaml の tts（本編と同じ）。v3 は終わりを打ち切るので、うしろに1文足して、その手前の無音で切る（F-019）。
出力：build/segments/<id>.wav（本編の区間と同じ大きさにそろえる）と、文字ごとの時刻 build/tts_cache/chunk_<id>_*.json・.mp3
（short_build.py がそのまま読む）。同じ文・同じ設定ならキャッシュを使い、再課金しない。
ElevenLabs のキーは .env にあるので、Windows の作業用シェルで回す。
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import pyloudnorm as pyln
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from common import build_dir, episode_dir, load_config, require_env  # noqa: E402
from tts_elevenlabs import SR, gen_chunk, show_quota  # noqa: E402

TAIL = "それでは。"  # うしろに足して切り捨てる文（聞こえない）


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    ap.add_argument("name")
    ap.add_argument("--run", action="store_true")
    args = ap.parse_args()
    spec = json.loads((episode_dir(args.episode) / "shorts" / f"{args.name}.json").read_text(encoding="utf-8"))
    lines = [s for s in spec["segments"] if s.get("text")]
    if not lines:
        sys.exit("text を書いた区間がありません")
    narr = {s["id"] for s in json.loads((episode_dir(args.episode) / "narration.json").read_text(encoding="utf-8"))}
    for s in lines:
        if s["id"] in narr:
            sys.exit(f"{s['id']} は本編の区間と同じ名前です。ショートだけの名前にしてください（本編の声を上書きしてしまう）")
    chars = sum(len(s["text"]) + len(TAIL) for s in lines)
    print(f"{len(lines)}文 / {chars}文字（キャッシュがなければ約{chars}クレジット）")
    for s in lines:
        print(f"  {s['id']}：{s['text']}")
    if not args.run:
        return
    t = load_config(args.episode)["tts"]
    key = require_env("ELEVENLABS_API_KEY")
    build = build_dir(args.episode)
    cache, seg_dir = build / "tts_cache", build / "segments"
    meter = pyln.Meter(SR)
    # 本編の区間の大きさ（中央値）にそろえる
    ref = [meter.integrated_loudness(sf.read(f, dtype="float32")[0]) for f in sorted(seg_dir.glob("s0*.wav"))[:20]]
    target = float(np.median([x for x in ref if np.isfinite(x)]))
    for s in lines:
        a, spans, cut, billed, _ = gen_chunk([{"id": s["id"], "caption": s["text"]}], TAIL, t, key, cache, False)
        s0, s1 = spans[0]
        x = a[int(s0 * SR): int(min(cut, s1 + 0.12) * SR)].copy()
        fi, fo = int(0.005 * SR), int(0.08 * SR)
        x[:fi] *= np.linspace(0, 1, fi, dtype=np.float32)
        x[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32) ** 2
        x *= 10 ** ((target - meter.integrated_loudness(x)) / 20)
        sf.write(seg_dir / f"{s['id']}.wav", x.astype(np.float32), SR)
        print(f"{s['id']}：{len(x) / SR:.1f}秒、{'生成' if billed else 'キャッシュ'}（{billed}文字）")
    show_quota(key)


if __name__ == "__main__":
    main()
