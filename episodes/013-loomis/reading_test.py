"""013：読みの確かめ（F-051・F-056）。全編を作る前に、読み方の決まっていない語を含む文を、本番と同じ作り方
（Otani・eleven_v3・声の初期値、うしろに1文足して無音で切る）で短く読ませ、耳で確かめる。

  python episodes/013-loomis/reading_test.py          # 文字数だけ表示（生成しない）
  python episodes/013-loomis/reading_test.py --run    # 生成する。結果は build/reading_test/*.mp3

確かめる語（plan.md の「読み方」）：
  2ドル札（にドルさつ）：A 台本のまま／B 「2ドルさつ」と書く（F-056 の例外。短い語だけかなに）
  リンカーン郡、多額（たがく。channel.yaml の ambiguous_readings の「額」）、突き止め（つきとめ。「止め」）、
  1,704万4200ドル、8ドル15セント、63万5000ドル、9,500ドル（長い数字はかなに開かない。F-018）
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))
from common import build_dir, ffmpeg_bin, load_config, require_env  # noqa: E402
from tts_elevenlabs import SR, gen_chunk, show_quota  # noqa: E402

EP = "013-loomis"
TAIL = "それでは。"  # うしろに足して切り捨てる文（聞こえない）
S083H = "2000年、夫婦は逮捕・起訴されます。FBIは、家とボート、車2台とオートバイ、{x}のコレクションまで差し押さえました。"
OTHER = ("報道によると、運び出しから4日後、仲間たちは現金を、北どなりのリンカーン郡の、貸し倉庫にも運び込みました。"
         "FBIの記録にはまた、チェンバースが多額の現金を使い、預け始めたことで、疑いが強まったとあります。"
         "FBIは、メキシコへの電話に使っていた公衆電話を突き止めました。"
         "バンに積まれていたのは、1,704万4200ドル。ガントの時給は8ドル15セントでした。"
         "家の代金は63万5000ドル。窓口では、9,500ドルを預けています。")
CASES = {
    "A_2ドル札_台本のまま": S083H.format(x="2ドル札"),
    "B_2ドル札_2ドルさつ": S083H.format(x="2ドルさつ"),
    "C_ほかの語_台本のまま": OTHER,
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
