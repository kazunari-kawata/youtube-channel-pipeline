"""香盤表：台本（narration.json）の各区間に何を映すか（visual）をまとめ、足りない素材を一覧にする

  python pipeline/shotlist.py 002-dahmer        → episodes/<id>/shotlist.md

narration.json の visual
  {"kind": "...", ...}   その区間から新しい画面（カット）を始める
  "same"                 前の区間の画面を続ける
kind
  card    文字カード（style: title / chapter / date / fact / span / question / netflix / chance / timeline / recount）
  doc     資料のページ（src は remotion/public/<ep>/ の画像名、focus で寄る場所）
  photo   写真（src は同上）
  aerial  航空写真（src は同上、label を地図の上に出す）
  map     実データの地図（view と points）
  insert  イメージ映像（scene は remotion/src/inserts/registry.ts の名前）
  video   実写の映像（src は episodes/<id>/clips.yaml の name。pipeline/prep_clips.py が下ごしらえする。offset：切り出しの中の何秒から、volume：映像の音の大きさ）

区間に "hold": 秒 を書くと、その区間の声のあとに、その秒数だけナレーションを止める（実写の映像の音・会話を聞かせる間）。
尺が変わるので、書いたら estimate_timeline.py（本番の声なら tts_elevenlabs.py。声は作り直さない）を回し直す

効果音（F-012）：画面の種類ごとの既定は config/sfx.yaml の rules。区間に sfx を書くと変えられる
  "sfx": "none"                         そのカットの既定の効果音を付けない
  "sfx": "paper"  / ["paper", "pin"]    既定の代わりにこの音（カットの始まりの区間）／この区間の始まりに足す（続きの区間）
  "sfx": [{"key": "pin", "at": 2.0}]    区間の始まりから 2.0 秒後に鳴らす
区間に "reveal": N を書くと、年表の項目・地図の点の N 番目以降をその区間の頭（"reveal_at": 0〜1 で区間の途中）で出し、印の音（pin）を付ける
区間に "cut": {"at": 0〜1, "visual": {...}} を書くと、区間の途中で次のカットに替える（声を作り直さずに長い絵を分ける。"sfx" も書ける）
  1つの区間で2回以上替えるときは、"cut": [{"at": 0.3, "visual": ...}, {"at": 0.65, "visual": ...}] のようにリストで書く
間隔・強さの基準は config/channel.yaml の sfx。結果は shotlist.md の「効果音」と build/sfx_cues.json。

尺は build/timeline.json（本番の声 or estimate_timeline.py の見積もり）から取る。
守ること（CLAUDE.md）：イメージ映像は1回10秒まで・同じ場面を続けない、静止画は長く止めすぎない、文字カードは約4秒まで、
効果音は画面の動きに付け、間を空けすぎず詰めすぎない。
"""
import argparse
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import yaml  # noqa: E402

from common import ROOT, build_dir, episode_dir, load_config, load_narration, write_json  # noqa: E402

KIND_JA = {"card": "文字カード", "doc": "資料", "photo": "写真", "aerial": "航空写真", "map": "地図", "insert": "イメージ映像", "footage": "実写の映像", "video": "映像",
           "quote": "引用の静止画", "cta": "登録のお願い"}
INSERT_MAX = 10.0
STILL_MAX = 16.0


def seg_at(s: dict, frac: float) -> float:
    """区間の中の位置（0〜1）を秒に直す"""
    return s["start"] + frac * (s["end"] - s["start"])


def shots_of(segs: list[dict], lead_sec: float = 8 / 30) -> list[dict]:
    """区間をカットにまとめる。"same" は前のカットの続き、"cut": {at, visual} は区間の途中で次のカットを始める

    start は区間（声）の始まり。画面に絵が出る時刻は vis：Remotion の各回の定義は、声より LEAD（8フレーム）先に絵を替え、
    最初のカットは0秒から出す（区間の途中の cut はその時刻ちょうど）。効果音は vis に合わせる（F-067）"""
    shots = []
    for s in segs:
        v = s.get("visual")
        if v is None:
            sys.exit(f"{s['id']} に visual がありません（香盤表の欄を埋めてください）")
        if v == "same":
            if not shots:
                sys.exit(f"{s['id']}：最初の区間は same にできません")
            shots[-1]["segs"].append(s)
        else:
            shots.append({"v": v, "segs": [s], "start": s["start"]})
        cuts, ra = cuts_of(s), s.get("reveal_at", 0)
        rev = s.get("reveal") is not None
        # 後出し（reveal）は、その時刻に映っているカットに付く
        if rev and (not cuts or ra < cuts[0]["at"]):
            shots[-1].setdefault("reveals", []).append(seg_at(s, ra))
        for k, c in enumerate(cuts):
            shots.append({"v": c["visual"], "segs": [s], "start": seg_at(s, c["at"]), "mid": True, "cut": c})
            nxt_at = cuts[k + 1]["at"] if k + 1 < len(cuts) else 2.0
            if rev and c["at"] <= ra < nxt_at:
                shots[-1].setdefault("reveals", []).append(seg_at(s, ra))
    for i, sh in enumerate(shots):
        sh["vis"] = 0.0 if i == 0 else sh["start"] if sh.get("mid") else max(0.0, sh["start"] - lead_sec)
    for i, sh in enumerate(shots):
        sh["vis_end"] = shots[i + 1]["vis"] if i + 1 < len(shots) else sh["segs"][-1]["end"]
        sh["id"] = f"K{i + 1:02d}"
        nxt = shots[i + 1]["start"] if i + 1 < len(shots) else sh["segs"][-1]["end"] + float(sh["segs"][-1].get("hold") or 0)
        sh["end"] = nxt
        sh["dur"] = round(nxt - sh["start"], 1)
        # 動きのない時間（カットの頭と後出しの間の最長）
        marks = [sh["start"]] + sorted(sh.get("reveals", [])) + [nxt]
        sh["still"] = round(max(b - a for a, b in zip(marks, marks[1:])), 1)
    return shots


SFX_DIR = ROOT / "assets" / "sfx"
LEVEL_JA = {"bed": "下に流す", "light": "小", "mid": "中", "hit": "強"}
RANK = {"bed": 0, "light": 1, "mid": 2, "hit": 3}


def load_sfx() -> dict:
    lib = yaml.safe_load((ROOT / "config" / "sfx.yaml").read_text(encoding="utf-8"))
    words = [str(w).lower() for w in lib.get("forbidden", [])]
    names = [f"{k} {s.get('search', '')} {s.get('ja', '')}" for k, s in lib["sounds"].items()]
    names += [p.name for p in SFX_DIR.glob("*") if p.suffix.lower() in (".wav", ".mp3", ".flac", ".ogg")]
    for n in names:
        hit = [w for w in words if w in n.lower()]
        if hit:
            sys.exit(f"使わない音（{', '.join(hit)}）が効果音の台帳かファイルにあります：{n}")
    return lib


def rule_key(v: dict) -> str:
    if v["kind"] == "card":
        return f"card/{v.get('style', '')}"
    if v["kind"] == "insert":
        return f"insert/{v['scene']}"
    if v["kind"] == "cta":  # 登録のお願い（F-116）：記録が出る所は紙の音、ボタンの所は音なし
        return "cta/button" if v.get("button") else "cta/docs"
    return v["kind"]


def parse_sfx(x, default_at=0.15):
    if x is None:
        return None
    if x == "none":
        return []
    items = [x] if isinstance(x, (str, dict)) else x
    return [{"key": e, "at": default_at} if isinstance(e, str) else {"key": e["key"], "at": float(e.get("at", default_at))}
            for e in items]


def cuts_of(s: dict) -> list[dict]:
    """区間の途中で画面を替える指定（"cut"）を、時刻の順のリストにする（1つなら dict、2つ以上ならリストで書ける）"""
    c = s.get("cut")
    if not c:
        return []
    return sorted(c if isinstance(c, list) else [c], key=lambda x: x["at"])


def own_sfx(sh: dict):
    """カットに指定した効果音（区間の途中で始まるカットは cut の sfx、それ以外は最初の区間の sfx）"""
    if sh.get("mid"):
        return parse_sfx(sh["cut"].get("sfx"))
    return parse_sfx(sh["segs"][0].get("sfx"))


def plan_sfx(shots: list[dict], lib: dict, scfg: dict, speech_end: float):
    """カットごとの効果音を決め、近すぎる音を落とし、間隔を集計する"""
    raw = []
    for sh in shots:
        own = own_sfx(sh)
        base = own if own is not None else lib["rules"].get(rule_key(sh["v"]), [])
        for c in base:  # カットの効果音は、絵が画面に出る時刻（vis）から数える（F-067）
            raw.append({"t": sh.get("vis", sh["start"]) + c["at"], "key": c["key"], "shot": sh["id"], "shot_end": sh.get("vis_end", sh["end"])})
        for s in sh["segs"][1:]:
            for c in parse_sfx(s.get("sfx")) or []:
                raw.append({"t": s["start"] + c["at"], "key": c["key"], "shot": sh["id"]})
        for r in sh.get("reveals", []):
            if r > sh["start"] + 0.3:  # 後から項目・点を出す（reveal）ときは印の音
                raw.append({"t": r + 0.15, "key": "pin", "shot": sh["id"]})
    for c in raw:
        if c["key"] not in lib["sounds"]:
            sys.exit(f"{c['shot']}：効果音「{c['key']}」が config/sfx.yaml にありません")
        c["level"] = lib["sounds"][c["key"]]["level"]
    raw.sort(key=lambda c: c["t"])
    kept, dropped = [], []
    for c in raw:
        prev = next((k for k in reversed(kept) if k["level"] != "bed"), None)
        if c["level"] != "bed" and prev and c["t"] - prev["t"] < scfg["min_gap_sec"]:
            if RANK[c["level"]] > RANK[prev["level"]]:
                kept.remove(prev)
                dropped.append(prev)
            else:
                dropped.append(c)
                continue
        kept.append(c)
    count: dict[str, int] = {}
    for c in kept:
        s = lib["sounds"][c["key"]]
        n = count.get(c["key"], 0)
        count[c["key"]] = n + 1
        c["file"] = f"{c['key']}_{n % s.get('variants', 1) + 1}.wav"
        c["t"] = round(c["t"], 2)
        c["db_below_voice"] = scfg["db_below_voice"][c["level"]]
        if c["level"] == "bed":  # 環境音はカットの終わりまで流す（Remotion でフェードイン・アウト）
            c["dur"] = round(max(0.5, c.get("shot_end", c["t"] + 4) - c["t"]), 2)
        c.pop("shot_end", None)
    # 空白は最後のナレーションの終わりまでで測る（そのあとの余韻はBGMだけで終える）
    times = [0.0] + [c["t"] for c in kept] + [max(speech_end, kept[-1]["t"] if kept else 0.0)]
    gaps = [(times[i], times[i + 1] - times[i]) for i in range(len(times) - 1)]
    return kept, dropped, gaps


def status(ep: str, v: dict) -> str:
    k = v["kind"]
    if k in ("doc", "photo", "aerial", "quote"):
        f = ROOT / "remotion" / "public" / ep.split("-")[0] / f"{v['src']}.jpg"
        return "あり" if f.exists() else "切り出し待ち"
    if k == "footage":  # 実写の映像（F-076）。切り出した区間を public/<回>/footage/<src>.mp4 に置く
        f = ROOT / "remotion" / "public" / ep.split("-")[0] / "footage" / f"{v['src']}.mp4"
        return "あり" if f.exists() else "切り出し待ち"
    if k == "video":
        f = ROOT / "remotion" / "public" / ep.split("-")[0] / "clips" / f"{v['src']}.mp4"
        return "あり" if f.exists() else "下ごしらえ待ち"
    if k == "insert":
        reg = ROOT / "remotion" / "src" / "inserts" / "registry.ts"
        txt = reg.read_text(encoding="utf-8") if reg.exists() else ""
        return "あり" if re.search(rf'\b{re.escape(v["scene"])}\s*:', txt) else "作る"
    return "部品で描く"


def material_key(v: dict) -> str | None:
    """同じ見た目かどうかの鍵。写真・資料・航空写真は素材の名前、地図は見せ方と点、イメージ映像は場面と種類"""
    k = v.get("kind")
    if k in ("doc", "photo", "aerial", "quote"):
        return f"{k}:{v['src']}"
    if k == "map":
        return f"map:{v.get('view')}:{','.join(v.get('points', []))}"
    if k == "insert":
        return f"insert:{v.get('scene')}.{v.get('var', '')}"
    if k == "footage":  # 同じ映像の同じ区間（切り出しの名前）。別の区間は別の素材として数える
        return f"footage:{v.get('src')}"
    if k == "video":  # 同じ映像の同じ区間（同じ切り出しの同じ所から）。別の区間は別の素材として数える
        return f"video:{v['src']}:{v.get('offset', 0)}"
    return None


def lead_warnings(episode: str, cfg: dict) -> list[str]:
    """回の定義（ep<番号>-*.tsx）の LEAD が config の shots.lead_frames と食い違っていないか（F-067）。
    食い違うと、効果音が絵より前か後ろにずれる（006 では最初のカットの音が絵より1.35秒遅れた）"""
    want = cfg.get("shots", {}).get("lead_frames", 8)
    out = []
    for f in (ROOT / "remotion" / "src" / "episodes").glob(f"ep{episode.split('-')[0]}-*.tsx"):
        m = re.search(r"const LEAD\s*=\s*(\d+)", f.read_text(encoding="utf-8"))
        if m and int(m.group(1)) != want:
            out.append(f"{f.name} の LEAD（{m.group(1)}フレーム）が config/channel.yaml の shots.lead_frames（{want}）と違う。効果音が絵とずれる（F-067）")
    return out


def meta_warnings(episode: str, shots: list[dict]) -> list[str]:
    """資料・写真の見出し（回の定義 ep<番号>-*.tsx の META / ASSETS）が足りないと、Studio と書き出しがその絵の所で止まる
    （F-113。009 の gardner_1888：画像はまだ届いていない素材で、香盤表は「足りないもの」に数えていたが、見出しも無く Studio がエラーで止まった）。
    画像が無いだけなら「素材待ち」の画面になるので、見出しは素材より先に書く"""
    out = []
    for f in (ROOT / "remotion" / "src" / "episodes").glob(f"ep{episode.split('-')[0]}-*.tsx"):
        t = f.read_text(encoding="utf-8")
        m = re.search(r"const (META|ASSETS)\b[^=]*=\s*\{", t)
        if not m:
            continue
        end = t.find("\n};", m.end())
        block = t[m.end():end if end > 0 else len(t)]
        keys = set(re.findall(r"^\s*\"?([A-Za-z0-9_]+)\"?\s*:", block, re.M))
        seen = set()
        for sh in shots:
            v = sh["v"]
            if v.get("kind") in ("doc", "photo") and v.get("src") and v["src"] not in keys and v["src"] not in seen:
                seen.add(v["src"])
                out.append(f"{sh['id']}：素材 {v['src']} の見出しが {f.name} の {m.group(1)} にない（Studio と書き出しがこの絵で止まる。画像が届く前でも見出しは書く。F-113）")
    return out


def sub_break_warnings(episode: str, cfg: dict) -> list[str]:
    """本編の字幕（F-105）が名前・数字の途中で折れていないか（F-114。009 の「イザベラ・スチュワート・ガード／ナー美術館です」）。
    区切りは画面と同じ remotion/src/lib/subcues.ts を remotion/sub_check.mjs で動かして確かめる（node が無い PC では確かめない）"""
    if not (cfg.get("subtitles") or {}).get("burn"):
        return []
    import shutil
    import subprocess
    node = shutil.which("node")
    script = ROOT / "remotion" / "sub_check.mjs"
    if not node or not script.exists():
        return []
    try:
        r = subprocess.run([node, str(script), episode], cwd=ROOT / "remotion", capture_output=True, text=True, encoding="utf-8", timeout=120)
    except Exception:
        return []
    return [l[len("注意: "):] + "（F-114。台本の言い方を替えるか、subcues.ts の折り方を直す）" for l in r.stdout.splitlines() if l.startswith("注意: ")]


DIST_RE = re.compile(r"約?\s*[\d.,]+\s*(km|キロ|マイル|メートル|m)(?![a-zA-Z])")


def distance_warnings(shots: list[dict]) -> list[str]:
    """地図で2地点の距離（「約2km」など）を文字で出すのに、2点を結ぶ点線（visual.line）がない所（F-068）。
    文字だけでは距離の感じがつかめない。経路が分かっていないときも、直線の距離として点線で結ぶ（矢じりは付けない）"""
    out = []
    for sh in shots:
        v = sh["v"]
        if v.get("kind") != "map" or v.get("line"):
            continue
        hit = [str(t) for t in (v.get("labels") or {}).values() if DIST_RE.search(str(t))]
        if hit and len(v.get("points", [])) >= 2:
            out.append(f"{sh['id']}：地図に距離（{hit[0]}）を書いているのに、2点を結ぶ点線（visual.line）がない（F-068）")
    return out


def name_warnings(shots: list[dict], cfg: dict) -> list[str]:
    """画面と声に出す言葉に、使わない呼び方（config/channel.yaml の names）が残っていないか（F-069。金門橋 → ゴールデンゲートブリッジ）"""
    names = cfg.get("names", {}) or {}
    out, seen = [], set()
    for sh in shots:
        v = sh["v"]
        texts = [s.get("caption", "") for s in sh["segs"]] + [s.get("read", "") for s in sh["segs"]]
        texts += [str(x) for x in (v.get("labels") or {}).values()] + [str(x) for x in (v.get("ja") or [])]
        texts += [str(v.get(k, "")) for k in ("text", "sub", "label", "title")]
        for bad, good in names.items():
            if (sh["id"], bad) not in seen and any(bad in t for t in texts):
                seen.add((sh["id"], bad))
                out.append(f"{sh['id']}：「{bad}」ではなく「{good}」と書く・読む（F-069）")
    return out


CREDIT_END = re.compile(r"(提供|撮影|資料|公開|館|局|省|庁|署|FBI|ＦＢＩ)$")


def subs_note_warnings(episode: str, shots: list[dict], cfg: dict) -> list[str]:
    """本編の字幕を焼き付ける回（F-105）で、資料の日本語の説明（visual.ja）の箱が画面の下の字幕にかかりそうなものに注意を出す（F-107）。

    010 で、横長と縦長の間の資料（縦横比 1.2〜4 くらい）は説明の箱が資料の幅に合わせて狭くなり、行が増えて字幕に重なった（7枚）。
    配置は remotion/src/lib/shots.tsx の PaperShot・DocNote と同じ計算（<SubsOn> の中）。あちらを変えたら、ここの数も合わせる。
    文字の幅は全角を1字、半角を0.55字として数える（見積もり。最後は静止画で確かめる）
    """
    import math
    import unicodedata
    if not (cfg.get("subtitles") or {}).get("burn"):
        return []
    num = episode.split("-")[0]
    p = ROOT / "remotion" / "src" / "episodes" / f"ep{num}-assets.json"
    if not p.exists():
        return []
    sizes = json.loads(p.read_text(encoding="utf-8"))
    W, H = 1280, 720
    sub_top = H - (50 + math.ceil(34 * 1.3 * 2) + 8) - 6  # subtitles.tsx の SUB_BAND（2行のとき）と少しの余白

    def nlines(text: str, inner: float, fs: float) -> int:
        w = sum(fs if unicodedata.east_asian_width(ch) in "WF" else fs * 0.55 for ch in text)
        return max(1, math.ceil(w / inner))

    out = []
    for sh in shots:
        v = sh["v"]
        ja = v.get("ja") or []
        if v.get("kind") != "doc" or not ja:
            continue
        name = v["src"]
        if v.get("focus") and f"{name}__{v['focus']}" in sizes:
            name = f"{name}__{v['focus']}"
        if name not in sizes:
            continue
        aw, ah = sizes[name]
        aspect = aw / ah
        tall = aspect < 1.2
        max_w, max_h = (1120, 470) if tall else (1080, 230)
        w = max_w
        h = w / aspect
        if h > max_h:
            h, w = max_h, max_h * aspect
        if tall:
            left = W / 2 - 190 + w / 2 + 44
            width, top, hf, bf, pad = min(420, W - left - 40), H / 2 - 120, 22, 20, 32
        else:
            width, top, hf, bf, pad = min(w, 1000), H / 2 - 125 + h * 1.06 / 2 + 26, 21, 19, 24
        inner = width - 43
        bottom = top + pad + 23 + nlines(ja[0], inner, hf) * hf * 1.55 + sum(nlines(b, inner, bf) * bf * 1.55 + 4 for b in ja[1:])
        if bottom > sub_top:
            out.append(f"{sh['id']}：資料 {v['src']} の日本語の説明が字幕にかかりそう（説明の箱の下が y={bottom:.0f}、字幕は y={sub_top + 6:.0f} から。"
                       f"箱の幅 {width:.0f}px。見出しと本文を短くする：F-020 の見出し1行＋本文2〜3行。F-107）")
    return out


def repeat_warnings(tl: dict, cfg: dict) -> list[str]:
    """同じ言い回しのくり返し（F-111。2026-12-01 ユーザー：「くどいのはやめてください」）。
    010 で、冒頭の切り口で言った「携帯電話は置かれたようだった、という夫の言葉」を、第1章でもう一度言っていた。
    ここで見つけられるのは、ほぼ同じ言い回しが2つの区間に出る所だけ（repeat_min 字以上の同じ並び）。言い方を替えた同じ事実のくり返しは、台本を読んで探す。
    人名・地名だけの並び（カタカナが半分以上）は数えない。わざと同じ言葉を返す所（結びで冒頭の問いに答えるなど）は、後の区間に "repeat": 理由 を書く"""
    from difflib import SequenceMatcher
    sc = cfg.get("shots", {})
    if not sc.get("pacing", True):
        return []
    n = int(sc.get("repeat_min", 13))
    norm = lambda t: re.sub(r"[、。「」『』（）？！\s・]", "", t)
    segs = [(s["id"], norm(s.get("caption", "")), s) for s in tl["segments"]]
    out = []
    for i in range(len(segs)):
        for j in range(i + 1, len(segs)):
            a, b, sj = segs[i][1], segs[j][1], segs[j][2]
            if str(sj.get("repeat", "")).strip():
                continue
            m = SequenceMatcher(None, a, b, autojunk=False).find_longest_match(0, len(a), 0, len(b))
            if m.size < n:
                continue
            common = a[m.a:m.a + m.size]
            kata = sum(1 for ch in common if "ァ" <= ch <= "ヺ" or ch == "ー")
            if kata * 2 >= len(common):
                continue
            out.append(f"{segs[i][0]} と {segs[j][0]}：同じ言い回しのくり返し「{common}」（くどい。後の区間は新しい事実だけにするか言い方を替える。わざと返すなら後の区間に repeat と理由。F-111）")
    return out


def photo_label_warnings(shots: list[dict]) -> list[str]:
    """写真の左上（visual.label）が、出典や撮った年だけになっていないか（F-073。006 で「FBI提供　1962年」だけを出し、何の写真か分からなかった）。
    label は左上の題名を置き換えるので、何が写っているか（「手作りの櫂」など）を先に書き、出典は括弧で添える"""
    out = []
    for sh in shots:
        v = sh["v"]
        if v.get("kind") != "photo" or not v.get("label"):
            continue
        t = re.sub(r"[（(][^）)]*[）)]", "", str(v["label"]))
        t = re.sub(r"[0-9０-９]+年([0-9０-９]+月)?([0-9０-９]+日)?", "", t)
        t = re.sub(r"[\s　・、。：:]", "", t)
        if not t or CREDIT_END.search(t):
            out.append(f"{sh['id']}：写真の左上が出典だけ（「{v['label']}」）。何が写っているかを書き、出典は括弧で添える（F-073）")
    return out


def year_warnings(shots: list[dict]) -> list[str]:
    """文字カードの年と、カードと同時に読むナレーションの年が食い違っていないか（F-025）。
    カードに「1988〜1990」のような期間があるのに、ナレーションが期間の外の年（1991年など）から始まると、時間が飛んだように見える"""
    out = []
    for sh in shots:
        v = sh["v"]
        if v.get("kind") != "card":
            continue
        cyears = [int(y) for y in re.findall(r"(1[89]\d\d|20\d\d)", f"{v.get('text', '')} {v.get('sub', '')}")]
        if not cyears:
            continue
        lo, hi = min(cyears), max(cyears)
        nyears = [int(y) for y in re.findall(r"(1[89]\d\d|20\d\d)年", sh["segs"][0]["caption"])]
        bad = [y for y in nyears if not lo <= y <= hi]
        if bad:
            out.append(f"{sh['id']}：カードの年（{lo}〜{hi}）と、同時に読むナレーションの年（{'、'.join(map(str, bad))}年）が食い違っている")
    return out


def reuse_warnings(shots: list[dict], cfg: dict) -> list[str]:
    """素材の使い回し（F-021）と、本人の姿が出るまでの時間（F-022）"""
    r = cfg.get("shots", {})
    mat_max, ins_max, first = r.get("material_max", 2), r.get("insert_variant_max", 3), r.get("person_first_sec", 30)
    uses: dict[str, list[str]] = {}
    for sh in shots:
        k = material_key(sh["v"])
        if k:
            uses.setdefault(k, []).append(f"{sh['id']}（{int(sh['start'] // 60)}:{sh['start'] % 60:04.1f}）")
    out = []
    for k, u in uses.items():
        lim = ins_max if k.startswith("insert:") else mat_max
        if len(u) > lim:
            out.append(f"同じ素材 {k} を {len(u)}回使っている（{lim}回まで）：{'、'.join(u)}")
    # 2回目からは、ナレーションがその素材の中身を指す理由（visual.reuse）を書く。空いた時間を埋めるためだけの使い回しは不可（F-029）。
    # イメージ映像も同じ角度（同じ var）なら同じ。別の角度（別の var）は別の素材として数える
    if r.get("reuse_needs_reason", True):
        seen: set[str] = set()
        for sh in shots:
            k = material_key(sh["v"])
            if not k:
                continue
            if k in seen and not str(sh["v"].get("reuse", "")).strip():
                out.append(f"{sh['id']}：{k} の2回目以降に理由がない（ナレーションが中身を指すなら visual.reuse に理由を書く。埋めるためだけなら、別の角度・新しい切り出し・次の絵の前倒しにする。F-029）")
            seen.add(k)
    people = set(cfg.get("person_photos", []))
    if people:
        t = next((sh["start"] for sh in shots if sh["v"].get("src") in people), None)
        if t is None or t > first:
            out.append(f"本人の姿（{'、'.join(sorted(people))}）が最初に出るのが {('なし' if t is None else f'{t:.1f}秒')}（{first}秒以内に出す）")
    return out


def video_warnings(ep: str, shots: list[dict]) -> list[str]:
    """実写の映像のカットが、切り出しより長くないか（足りない分は最後のコマで止まる。1秒を超えたら注意）"""
    f = ROOT / "remotion" / "src" / "episodes" / f"ep{ep.split('-')[0]}-clips.json"
    clips = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    out = []
    for sh in shots:
        v = sh["v"]
        if v.get("kind") != "video":
            continue
        m = clips.get(v["src"])
        if not m:
            out.append(f"{sh['id']}：映像 {v['src']} の切り出しがない（clips.yaml に書いて prep_clips.py を回す）")
            continue
        left = m["dur"] - float(v.get("offset", 0))
        if sh["dur"] > left + 1.0:
            out.append(f"{sh['id']}：映像 {v['src']} のカットが {sh['dur']}秒、切り出しの残りは {left:.1f}秒（最後のコマで {sh['dur'] - left:.1f}秒止まる。"
                       f"clips.yaml の out を延ばすか、次の絵を早めに出す）")
    return out


# 視聴を保つ作り（2026-12-01 ユーザー決定。根拠は docs/retention-2026-12-01.md）
QUESTION = re.compile(r"なぜ|どうして|どうやって|どのように|何が|何を|何だった|だれが|誰が|いったい|のか|でしょうか|ですか|か。|？|\?")
DATE_HEAD = re.compile(r"^\s*((\d|[０-９一二三四五六七八九十百千〇])+\s*(年|月|日|時|世紀)|(午前|午後|未明|深夜)|(19|20)\d\d)")
OPENING_META = ["この動画では", "この動画で", "たどります", "たどっていきます", "追っていきます", "探します", "見ていきます",
                "確かめていきます", "扱いません", "使いません", "触れません", "お伝えします", "解説します",
                # 挨拶・チャンネルの紹介・題名の読み上げ（F-108）
                "こんにちは", "こんばんは", "チャンネル登録", "今回は", "今回の動画", "紹介します", "ご紹介"]


def pacing_warnings(tl: dict, shots: list[dict], cfg: dict) -> list[str]:
    """冒頭の入り方（F-101）と資料の割合（F-103）。003 では問いが出る 0:40〜0:50 までに半分が離れ、
    002 では前置き・断り・生い立ちの約3分で、残っていた人の約半分が離れた"""
    sc = cfg.get("shots", {})
    if not sc.get("pacing", True):
        return []
    out, segs = [], tl["segments"]
    if segs:
        sents = [x for s in segs[:3] for x in re.split(r"(?<=[。？])", s["caption"]) if x.strip()]
        if sents and not QUESTION.search(sents[0]):
            out.append(f"{segs[0]['id']}：1文目が問いになっていない（その回の問いそのものから始める。F-101）：「{sents[0][:30]}」")
        for x in sents[:2]:
            if DATE_HEAD.match(x):
                out.append(f"冒頭の文が日付・時刻で始まっている（日付・時刻・地名は声で言わず画面の文字で見せる。F-101）：「{x[:30]}」")
        lim = float(sc.get("opening_story_sec", 30))
        # 冒頭の文は短く（F-108。長い文は ElevenLabs の抑揚が平らになり、AIの読み上げと気づかれて離れる）
        mx_len = int(sc.get("opening_sentence_max", 40))
        for s in segs:
            if s["start"] >= lim:
                break
            for x in re.split(r"(?<=[。？])", s["caption"]):
                if len(x.strip()) > mx_len:
                    out.append(f"{s['id']}（{s['start']:.0f}秒）：冒頭の文が{len(x.strip())}字（{mx_len}字まで。句点で切るか、体言止めを混ぜる。F-108）：「{x.strip()[:24]}…」")
        for s in segs:
            if s["start"] >= lim:
                break
            hit = [m for m in OPENING_META if m in s["caption"]]
            if hit:
                out.append(f"{s['id']}（{s['start']:.0f}秒）：最初の{lim:g}秒に前置き・断り（「{hit[0]}」）がある。出典や方針は概要欄へ回し、"
                           f"「この動画で何が分かるか」は問いの答えの形で言う（F-101）")
    mx = sc.get("doc_share_max")
    total = sum(sh["dur"] for sh in shots)
    if mx and total > 0:
        doc = sum(sh["dur"] for sh in shots if sh["v"].get("kind") == "doc")
        if doc / total > float(mx):
            out.append(f"資料の画面が全体の {doc / total:.0%}（{float(mx):.0%}まで。決め手の場面だけに減らし、実写の映像かイメージ映像に替える。F-103）")
    return out


def cta_warnings(episode: str, tl: dict, cfg: dict) -> list[str]:
    """本編の登録のお願い（F-116。2026-12-01 ユーザー指示「最適なタイミングで毎回入れたい」）。
    1本に1回、声で。冒頭の大きな離脱（002・003 は最初の30〜45秒で約半分）を越え、物語の最初の山を見せたあとの、最初の章の終わり（次の章の扉の直前）。
    公開済みの 001〜006（shots.pacing: false）と、config に cta がないときは数えない"""
    cc = cfg.get("cta")
    if not cc or not cfg.get("shots", {}).get("pacing", True):
        return []
    a, b = float(cc.get("after_sec", 60)), float(cc.get("before_sec", 240))
    narr = {s["id"]: s for s in load_narration(episode)}
    segs = tl["segments"]
    marked = [s for s in segs if narr.get(s["id"], {}).get("cta")]
    out = []
    if not marked:
        return [f"登録のお願い（声）がない。最初の章の終わり（{a:g}〜{b:g}秒の、次の章の扉の直前）に、config/channel.yaml の cta.lines を1区間で入れ、"
                f"区間に \"cta\": true（F-116）"]
    if len(marked) > 1:
        out.append(f"登録のお願いの区間が{len(marked)}つ（{'、'.join(s['id'] for s in marked)}）。1本に1回（くどい。F-111・F-116）")
    for s in segs:
        if s not in marked and "チャンネル登録" in s["caption"]:
            out.append(f"{s['id']}：cta の区間のほかでも「チャンネル登録」と言っている（登録のお願いは1本に1回。締めの一言はコメントのお願いだけ。F-116）")
    s = marked[0]
    m, sec = divmod(s["start"], 60)
    if not a <= s["start"] <= b:
        out.append(f"{s['id']}：登録のお願いが {int(m)}:{sec:04.1f}（{a:g}〜{b:g}秒に置く。前は冒頭の離脱の中、後ろは見ている人が減っている。F-116）")
    want = "".join(cc.get("lines", []))
    if want and s["caption"] != want:
        out.append(f"{s['id']}：登録のお願いの文が config/channel.yaml の cta.lines と違う（全部の回で同じ文にする。変えるなら cta.lines を直す。F-116）")
    i = segs.index(s)
    nxt = segs[i + 1] if i + 1 < len(segs) else None
    if nxt is None or not narr.get(nxt["id"], {}).get("chapter"):
        out.append(f"{s['id']}：登録のお願いのすぐあとが章の扉になっていない（話の場面の途中で頼まない。章の終わりに置く。F-116）")
    v = narr[s["id"]].get("visual")
    if not (isinstance(v, dict) and v.get("kind") == "cta"):
        out.append(f"{s['id']}：登録のお願いの画面が kind: cta でない（この回の本物の記録と、赤いボタン。lib/cta.tsx。F-116）")
    return out


def load_shots(episode: str) -> tuple[dict, list[dict]]:
    """timeline.json の時刻に台本の画面指定を重ねて、カットの列にする（qa/check_video.py からも使う）"""
    tl = json.loads((build_dir(episode) / "timeline.json").read_text(encoding="utf-8"))
    # 画面の指定は台本（narration.json）が正本。時刻だけ timeline.json から取る
    narr = {s["id"]: s for s in load_narration(episode)}
    ids = [s["id"] for s in tl["segments"]]
    if ids != list(narr):
        sys.exit("timeline.json と narration.json の区間が違います。estimate_timeline.py（または tts_elevenlabs.py）を先に実行してください。")
    # 画面・効果音・後出しの指定は台本が正本（timeline.json は時刻だけ使う）
    segs = [{**{k: v for k, v in s.items() if k not in ("sfx", "reveal", "reveal_at", "cut")}, "visual": narr[s["id"]].get("visual"),
             "caption": narr[s["id"]]["caption"],
             **{k: narr[s["id"]][k] for k in ("sfx", "reveal", "reveal_at", "cut") if k in narr[s["id"]]}} for s in tl["segments"]]
    lead = load_config(episode).get("shots", {}).get("lead_frames", 8) / tl.get("fps", 30)
    return tl, shots_of(segs, lead)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("episode")
    a = ap.parse_args()
    tl, shots = load_shots(a.episode)

    warn = []
    for i, sh in enumerate(shots):
        v = sh["v"]
        if v["kind"] == "insert":
            if sh["dur"] > INSERT_MAX:
                warn.append(f"{sh['id']}：イメージ映像が {sh['dur']}秒（{INSERT_MAX:.0f}秒まで）")
            # 同じ場所で続く1つの動き（声をかける → 並んで歩く など）は、visual.cont に理由を書けば続けてよい（F-074）
            if i > 0 and shots[i - 1]["v"]["kind"] == "insert" and shots[i - 1]["v"]["scene"] == v["scene"] and not str(v.get("cont", "")).strip():
                warn.append(f"{sh['id']}：同じイメージ映像（{v['scene']}）が続いている")
        elif v["kind"] in ("doc", "photo", "card") and sh["still"] > STILL_MAX:
            warn.append(f"{sh['id']}：静止画が {sh['still']}秒動かない（{STILL_MAX:.0f}秒を超えたら分けるか動きを足す）")

    total = tl["totalSeconds"]
    cfg = load_config(a.episode)
    scfg = cfg["sfx"]
    # 文字カードは約4秒まで（F-023。長く見せると、その間に離脱されやすい）
    card_max = cfg.get("shots", {}).get("card_max_sec", 5.0)
    for sh in shots:
        # 遺族の言葉のように、途中で絵を替えないと決めたカードは visual.keep に理由を書く
        if sh["v"]["kind"] == "card" and sh["dur"] > card_max and not str(sh["v"].get("keep", "")).strip():
            warn.append(f"{sh['id']}：文字カードが {sh['dur']}秒（約4秒まで。{card_max:g}秒を超えたら区間の途中で cut して資料・地図・イメージ映像に替える。F-023）")
    # 著作物の静止画の引用（F-089）は、ナレーションがその中身を語る長さまで（必要な範囲。主従）。出典の文字（credit）と作品名（title）も要る
    quote_max = cfg.get("shots", {}).get("quote_max_sec", 9.0)
    for sh in shots:
        if sh["v"]["kind"] == "quote":
            if sh["dur"] > quote_max:
                warn.append(f"{sh['id']}：引用の静止画が {sh['dur']}秒（{quote_max:g}秒まで。必要な範囲だけ出す。F-089）")
            if not str(sh["v"].get("credit", "")).strip() or not str(sh["v"].get("title", "")).strip():
                warn.append(f"{sh['id']}：引用の静止画に作品名（title）か出典（credit）がない（F-089）")
    # 資料（日本語の説明つき）は、読み切れる長さだけ出す（F-044：003 で服装の段落が約5秒、直前のネクタイの写真が約11秒と偏っていた）
    doc_min = cfg.get("shots", {}).get("doc_min_sec", 5.0)
    for sh in shots:
        if sh["v"]["kind"] == "doc" and sh["dur"] < doc_min:  # 資料にはどれも説明が付く（F-020。回の定義の JA も）
            warn.append(f"{sh['id']}：説明つきの資料が {sh['dur']}秒しか出ない（{doc_min:g}秒より短いと読み切れない。前後の絵と長さをそろえる。F-044）")
    # 絵が短い間隔で続けて替わると、せわしない（F-034：文字カードを約4秒で切ったあと、3秒台のイメージ映像とカードを交互に続けた）。
    # 続くカードは1枚にまとめるか、イメージ映像を区間をまたいで長めに出す（次の区間は same）
    run_n, run_sec = cfg.get("shots", {}).get("busy_run", 5), cfg.get("shots", {}).get("busy_sec", 5.0)
    # 冒頭（最初の opening_fast_sec 秒）は2〜3秒ごとに絵を替えてよい（F-108。冒頭30秒の型。pacing: false の回は今までどおり数える）
    fast = float(cfg.get("shots", {}).get("opening_fast_sec", 0)) if cfg.get("shots", {}).get("pacing", True) else 0.0
    run: list[dict] = []
    for sh in shots + [{"dur": 1e9, "id": "", "start": 0}]:
        if sh["start"] < fast and sh["dur"] < run_sec:
            continue
        if sh["dur"] < run_sec:
            run.append(sh)
            continue
        if len(run) >= run_n:
            warn.append(f"{run[0]['id']}〜{run[-1]['id']}（{int(run[0]['start'] // 60)}:{run[0]['start'] % 60:04.1f}から）：{run_sec:g}秒未満の絵が {len(run)}回続く（せわしない。カードをまとめるか、イメージ映像を区間をまたいで長めに出す。F-034）")
        run = []
    warn += video_warnings(a.episode, shots)
    warn += reuse_warnings(shots, cfg)
    warn += year_warnings(shots)
    warn += lead_warnings(a.episode, cfg)
    warn += meta_warnings(a.episode, shots)
    warn += sub_break_warnings(a.episode, cfg)
    warn += distance_warnings(shots)
    warn += name_warnings(shots, cfg)
    warn += photo_label_warnings(shots)
    warn += subs_note_warnings(a.episode, shots, cfg)
    warn += repeat_warnings(tl, cfg)
    warn += pacing_warnings(tl, shots, cfg)
    warn += cta_warnings(a.episode, tl, cfg)
    lib = load_sfx()
    cues, dropped, gaps = plan_sfx(shots, lib, scfg, shots[-1]["segs"][-1]["end"])
    for sh in shots:
        sh["sfx"] = [c for c in cues if c["shot"] == sh["id"]]
    n_cue = len(cues)
    avg = total / n_cue if n_cue else total
    hits = sum(1 for c in cues if c["level"] == "hit")
    hit_rate = hits / (total / 60)
    lo, hi = scfg["target_interval_sec"]
    # わざと音を付けないカット（遺族の言葉など、rules が [] か sfx: none）にかかる空白は注意に出さない
    # 実写の映像のカットも数えない（映像の音を聞かせる。足す効果音は付けない）
    quiet = [(sh["start"], sh["end"]) for sh in shots
             if own_sfx(sh) == [] or (own_sfx(sh) is None and lib["rules"].get(rule_key(sh["v"])) == []) or sh["v"]["kind"] == "video"]
    long_gaps = [(t0, g) for t0, g in gaps if g > scfg["max_gap_sec"]
                 and not any(q0 < t0 + g and t0 < q1 for q0, q1 in quiet)]
    if not lo <= avg <= hi:
        warn.append(f"効果音の平均の間隔が {avg:.1f}秒（目安 {lo}〜{hi}秒）")
    if hit_rate > scfg["hit_per_min_max"]:
        warn.append(f"強い効果音が1分に {hit_rate:.1f}回（{scfg['hit_per_min_max']}回まで）")
    for t0, g in long_gaps:
        m0, s0 = divmod(t0, 60)
        warn.append(f"効果音のない時間が {g:.1f}秒（{int(m0)}:{s0:04.1f}から。{scfg['max_gap_sec']}秒まで）")
    for x, y in zip(cues, cues[1:]):
        # 環境音（bed）は続いてよい（同じ街の音が続くのは自然）。慣れで効かなくなるのは鳴らす音
        if x["file"] == y["file"] and y["level"] != "bed" and scfg.get("same_in_row_max", 1) <= 1:
            warn.append(f"{y['shot']}：同じ効果音のファイル（{y['file']}）が続いている")
    missing = sorted({c["file"] for c in cues if not (SFX_DIR / c["file"]).exists()})
    write_json(build_dir(a.episode) / "sfx_cues.json",
               {"cues": cues, "dropped": dropped, "avg_interval": round(avg, 2), "hits_per_min": round(hit_rate, 2)})

    by_kind: dict[str, float] = {}
    for sh in shots:
        by_kind[sh["v"]["kind"]] = by_kind.get(sh["v"]["kind"], 0) + sh["dur"]

    L = [f"# 香盤表：{a.episode}", "",
         f"尺 {total / 60:.1f}分（{'台本の文字数から見積もった仮の尺' if tl.get('estimated') else '本番の声の長さ'}）、カット {len(shots)}、区間 {len(tl['segments'])}。",
         "`python pipeline/shotlist.py " + a.episode + "` で作り直す（台本の visual 欄が正本。この表は手で直さない）。", "",
         "## 画面の内訳", "", "| 種類 | 合計 | 割合 |", "| --- | --- | --- |"]
    for k, sec in sorted(by_kind.items(), key=lambda x: -x[1]):
        L.append(f"| {KIND_JA.get(k, k)} | {sec:.0f}秒 | {sec / total * 100:.0f}% |")
    L += ["", "## 香盤表", "", "| カット | 時間 | 秒 | 画面 | 素材・場面 | 見せ方 | 効果音 | 状態 | ナレーション（区間） |",
          "| --- | --- | --- | --- | --- | --- | --- | --- | --- |"]
    for sh in shots:
        v = sh["v"]
        what = v.get("src") or v.get("scene") or v.get("view") or v.get("style", "")
        if v["kind"] == "insert" and v.get("var"):
            what += f"（{v['var']}）"
        how = v.get("note") or v.get("text") or v.get("label") or ""
        narr = " / ".join(f"{s['id']} {s['caption'][:26]}…" for s in sh["segs"])
        m, sec = divmod(sh["start"], 60)
        se = "、".join(f"{lib['sounds'][c['key']]['ja'].split('（')[0]}（{LEVEL_JA[c['level']]}）" for c in sh["sfx"]) or "なし"
        L.append(f"| {sh['id']} | {int(m)}:{sec:04.1f} | {sh['dur']} | {KIND_JA.get(v['kind'], v['kind'])} | {what} | "
                 f"{how.replace(chr(10), ' ')} | {se} | {status(a.episode, v)} | {narr} |")
    todo = sorted({(KIND_JA[sh['v']['kind']], sh['v'].get('src') or sh['v'].get('scene'), status(a.episode, sh['v']))
                   for sh in shots if status(a.episode, sh['v']) not in ("あり", "部品で描く")})
    by_level: dict[str, int] = {}
    for c in cues:
        by_level[c["level"]] = by_level.get(c["level"], 0) + 1
    longest = max(gaps, key=lambda x: x[1])
    L += ["", "## 効果音", "",
          f"- {n_cue}回、平均 {avg:.1f}秒に1回（目安 {lo}〜{hi}秒）。"
          + "、".join(f"{LEVEL_JA[k]} {by_level.get(k, 0)}回" for k in ("hit", "mid", "light", "bed")),
          f"- 強い音は1分に {hit_rate:.1f}回（{scfg['hit_per_min_max']}回まで）。最長の空白は {longest[1]:.1f}秒"
          f"（{int(longest[0] // 60)}:{longest[0] % 60:04.1f}から）",
          f"- 近すぎて落とした音 {len(dropped)}回。音量は声より 強 {scfg['db_below_voice']['hit']}dB／中 {scfg['db_below_voice']['mid']}dB"
          f"／小 {scfg['db_below_voice']['light']}dB／環境音 {scfg['db_below_voice']['bed']}dB 小さく（耳で確かめて直す）",
          "- 一つずつの時刻とファイルは build/sfx_cues.json"]
    L += ["", "## 足りないもの", ""]
    L += [f"- {k}：{n}（{st}）" for k, n, st in todo]
    if missing:
        L.append(f"- 効果音のファイル {len(missing)}本（assets/sfx/。取得して LICENSES.md に記録する）：" + "、".join(missing))
    if not todo and not missing:
        L.append("- なし")
    L += ["", "## 注意（CLAUDE.md のルールに照らして）", ""]
    L += [f"- {w}" for w in warn] or ["- なし"]
    out = episode_dir(a.episode) / "shotlist.md"
    out.write_text("\n".join(L) + "\n", encoding="utf-8")
    print(f"香盤表：{len(shots)}カット → {out}")
    print(f"効果音 {n_cue}回（平均 {avg:.1f}秒に1回、強い音 {hit_rate:.1f}回/分、最長の空白 {max(g for _, g in gaps):.1f}秒）、未取得のファイル {len(missing)}本")
    print(f"足りないもの {len(todo)}件、注意 {len(warn)}件")
    for w in warn:
        print("  注意:", w)


if __name__ == "__main__":
    main()
