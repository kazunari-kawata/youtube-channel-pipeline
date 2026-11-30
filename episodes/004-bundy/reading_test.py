"""004：読みの確かめ（F-051・F-056）。全編を作る前に、読み方の決まっていない語を含む文を、本番と同じ作り方
（Otani・eleven_v3・声の初期値、うしろに1文足して無音で切る）で短く読ませ、耳で確かめる。

  python episodes/004-bundy/reading_test.py          # 文字数だけ表示（生成しない）
  python episodes/004-bundy/reading_test.py --run    # 生成する（約270クレジット）。結果は build/reading_test/*.mp3

確かめる語（plan.md の「読み方」と、channel.yaml の tts.ambiguous_readings に当たった語）：
  優等（ゆうとう）、止められます（とめられます）、1年から15年、およそ9メートル（きゅう）、下宿（げしゅく）、
  10大重要指名手配（じゅうだい）、審理を開きます（ひらきます）、弁が立ち（べんがたち）、最大36件、執行を止める（とめる）
A は台本のまま。読み違いがあった語だけ、案を足して聞き比べる（数字はかなに開かない。F-018）
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))
from common import build_dir, ffmpeg_bin, load_config, require_env  # noqa: E402
from tts_elevenlabs import SR, gen_chunk, show_quota  # noqa: E402

EP = "004-bundy"
TAIL = "それでは。"  # うしろに足して切り捨てる文（聞こえない）
CASES = {
    "A_台本のまま_前半": "学位は「優等」で取っています。1975年8月、ユタ州で、本人の車が警察に止められます。刑は、1年から15年。"
    "アスペンの裁判所の図書室の窓から、本人は、およそ9メートル下へ飛び降りて逃げました。"
    "本人は、フロリダ州立大学の近くの下宿に、部屋を借りていました。",
    "A_台本のまま_後半": "その翌日、FBIは本人を、10大重要指名手配に加えました。"
    "1987年、連邦裁判所は、本人に裁判を受ける能力があったかを確かめる審理を開きます。"
    "最も頭のいい被告の一人。とても弁が立ち、礼儀正しい。"
    "5つの州で最大36件の殺人について、事情を聞く対象だった、と説明しています。"
    "フロリダ州最高裁は、執行を止めるよう求めた最後の申し立てを退けました。",
}


def main():
    chars = sum(len(v) + len(TAIL) for v in CASES.values())
    print(f"{len(CASES)}案 / {chars}文字（約{chars}クレジット）")
    if "--run" not in sys.argv:
        return
    t = load_config(EP)["tts"]
    key = require_env("ELEVENLABS_API_KEY")
    out = build_dir(EP) / "reading_test"
    out.mkdir(parents=True, exist_ok=True)
    import numpy as np
    import soundfile as sf
    for name, text in CASES.items():
        a, spans, cut, billed, _ = gen_chunk([{"id": name, "caption": text}], TAIL, t, key, out, False)
        s0, s1 = spans[0]
        x = a[int(s0 * SR): int(min(cut, s1 + 0.12) * SR)].copy()
        fo = int(0.08 * SR)
        x[-fo:] *= np.linspace(1, 0, fo, dtype=np.float32) ** 2
        x = x / (np.abs(x).max() + 1e-9) * 0.7
        wav = out / f"{name}.wav"
        sf.write(wav, x.astype(np.float32), SR)
        subprocess.run([ffmpeg_bin(), "-v", "error", "-y", "-i", str(wav), "-b:a", "160k", str(out / f"{name}.mp3")], check=True)
        print(f"{name}：{len(x) / SR:.1f}秒、{'生成' if billed else 'キャッシュ'}（{billed}文字）")
    show_quota(key)


if __name__ == "__main__":
    main()
