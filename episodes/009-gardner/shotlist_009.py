"""009 の仮の尺・香盤表・読みやすい台本を作る（この回のイメージ映像と実写の映像の効果音を足してから、共有の pipeline を呼ぶ）

  python episodes/009-gardner/make_narration.py episodes/009-gardner/narration.json
  python episodes/009-gardner/shotlist_009.py        # 見積もり → 香盤表（注意0件にする）→ script.md

共有の config/sfx.yaml は、この回の場面（museum_side など、visuals で作る）をまだ知らない。006 の shotlist_006.py と同じく、
この回の中で足してから呼ぶ（共有ファイルは1行も変えない）。場面を registry.ts に登録したら、下の RULES を config/sfx.yaml に移してよい。
音は、いまある環境音を使い回す（新しい音を取らない。assets/sfx/LICENSES.md に記録済みの種類だけ）。
実写の映像（video）は音がないので、映像が出るところに、ブラウン管のスイッチの小さな音（tv_click）だけ付ける。
"""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "pipeline"))

import estimate_timeline  # noqa: E402
import script_md  # noqa: E402
import shotlist  # noqa: E402

EP = "009-gardner"

# イメージ映像の場面（visuals の工程で remotion/src/inserts/ に作る。一覧は plan.md の「新しく作るイメージ映像」）
RULES = {
    "video":                [{"key": "tv_click", "at": 0.1}],
    "insert/museum_side":   [{"key": "amb_street", "at": 0.0}],   # 夜の通用口（遠い車、街灯のジー）
    "insert/fenway_night":  [{"key": "amb_street", "at": 0.0}],
    "insert/guard_desk":    [{"key": "amb_room", "at": 0.0}],     # 守衛室（静かな室内。無線・電話の声は入れない）
    "insert/basement_hall": [{"key": "amb_room", "at": 0.0}],
    "insert/museum_hall":   [{"key": "amb_room", "at": 0.0}],
    "insert/dutch_room":    [{"key": "amb_room", "at": 0.0}],
    "insert/case_room":     [{"key": "amb_room", "at": 0.0}],
}

_load_sfx = shotlist.load_sfx


def load_sfx():
    lib = _load_sfx()
    for k, v in RULES.items():
        lib["rules"].setdefault(k, v)
    return lib


shotlist.load_sfx = load_sfx


def main():
    for mod in (estimate_timeline, shotlist, script_md):
        sys.argv = [mod.__name__, EP]
        mod.main()


if __name__ == "__main__":
    main()
