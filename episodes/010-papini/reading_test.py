"""010：読みの確かめ（F-051・F-056）。全編を作る前に、読み方の決まっていない語を含む文を、本番と同じ作り方
（Otani・eleven_v3・声の初期値、うしろに1文足して無音で切る）で短く読ませ、耳で確かめる。

  python episodes/010-papini/reading_test.py          # 文字数だけ表示（生成しない）
  python episodes/010-papini/reading_test.py --run    # 生成する（約400クレジット）。結果は build/reading_test/*.mp3

確かめる語：
  911（読み方が決まっている番号。F-051）：A 台本のまま／B ナインワンワン／C キュウイチイチ。耳で選んで、s043・s044 の tts に書く
  止めた（とめた。channel.yaml の ambiguous_readings）、州間高速5号線、約4万9,000ドル、309,902ドル（長い数字はかなに開かない。F-018）、
  身代金（みのしろきん）、拘束具（こうそくぐ）、飲み口（のみぐち）、元の夫（もとのおっと）、家族照合、任意の聴取、懲役、郵便詐欺
"""
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))
from common import build_dir, ffmpeg_bin, load_config, require_env  # noqa: E402
from tts_elevenlabs import SR, gen_chunk, show_quota  # noqa: E402

EP = "010-papini"
TAIL = "それでは。"  # うしろに足して切り捨てる文（聞こえない）
S043 = "午前4時30分ごろ、サクラメントの北西の州間高速5号線で、道路に女性がいるという{n}の電話が、何本も入りました。"
S044 = "{n}の電話の1本は、トラックを止めた運転手からでした。"
CASES = {
    "A_911_台本のまま": (S043 + S044).format(n="911"),
    "B_911_ナインワンワン": (S043 + S044).format(n="ナインワンワン"),
    "C_911_キュウイチイチ": (S043 + S044).format(n="キュウイチイチ"),
    "D_ほかの語_台本のまま": "集まったお金は、約4万9,000ドルでした。"
    "男性は身代金の申し出を取り下げ、居場所の情報への報奨金に切り替えると伝えます。"
    "この元の夫は、結婚は医療保険のためだったと話しています。"
    "刑事は、州の司法省に、DNAの家族照合を頼みました。"
    "瓶の飲み口のDNAが、服に残っていた男性のDNAと一致しました。"
    "彼女の体には、拘束具が付いていました。"
    "パピーニさんは、逮捕ではなく、任意の聴取に応じます。"
    "うその供述と郵便詐欺の罪を認める、答弁の合意書が、裁判所に出されました。"
    "判事は、それより長い懲役18か月を言い渡しました。"
    "パピーニさんが返すよう命じられたお金は、309,902ドル。",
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
