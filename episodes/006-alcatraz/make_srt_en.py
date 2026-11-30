"""006 本編のナレーションの英語字幕（SRT）を作る（2026-11-30、ユーザーの依頼）

  python episodes/006-alcatraz/make_srt_en.py

時刻：区間の始まりと終わりは build/timeline.json（本番の声。書き出した本編と同じ）。
区間の中で文を分ける所は、区間の声（build/segments/<id>.wav）の無音で決める（字数の割合で見当をつけ、近くの無音に合わせる）。
訳：台本（narration.json）の caption を英語にした。FBI の書類と保安官局の発表から引いている所は、原文の言い回しに合わせた
（"dead man or a dummy"、"undoubtedly dead"、"no way conclusive"、"still can't be concluded"、"probably drowned in San Francisco Bay"、
"Identification Order fugitives"、"presumed to be dead"、"positively determined to be deceased or reach the age of 99"）。
出力：episodes/006-alcatraz/captions_en.srt（YouTube の字幕に英語としてアップロードする）
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

EP = Path(__file__).resolve().parent
BUILD = EP / "build"

# 区間ごとに（台本の部分, 英語）。台本の部分をつなぐと caption と同じになる（時刻の見当に使う）
EN: dict[str, list[tuple[str, str]]] = {
    "s001": [("看守が、起きてこない受刑者の頭をたたくと、", "A guard reached in to tap the head of an inmate who wouldn't wake up,"),
             ("頭は、床に転がりました。", "and the head rolled onto the floor.")],
    "s002": [("1962年。アルカトラズ刑務所から、3人が消えた朝です。", "1962. The morning three men vanished from Alcatraz prison.")],
    "s003": [("その1人は、連邦保安官局の記録で数えると、2026年9月に100歳。", "By U.S. Marshals Service records, one of them turned 100 in September 2026."),
             ("サイトには今も、3人の手配ページが載っています。", "Its website still lists wanted pages for all three.")],
    "s005": [("FBIの支局は1971年、こう書きました。", "In 1971, the FBI's San Francisco office wrote"),
             ("3人は、間違いなく死亡している。", "that the three men were “undoubtedly dead.”")],
    "s006": [("3人の手配は、なぜ64年たっても消えないのか。", "So why are they still wanted, 64 years later?")],
    "s007": [("FBIの捜査ファイル17冊と、連邦保安官局の記録で、確かめます。", "We'll go through 17 volumes of FBI case files and the U.S. Marshals' records.")],
    "s008": [("午前7時15分、朝の点検。", "7:15 a.m., the morning count."),
             ("看守の1人が、別の職員の机へ駆け込みました。", "One guard rushed to another officer's desk.")],
    "s009": [("「死人か、人形かだ。起こしても起きない」。", "“We either have a dead man or a dummy… I can't wake him up.”")],
    "s010": [("職員が向かったのは、Bブロックの150番。", "The officer went to B Block, cell 150."),
             ("頭が床に転がった、あの房です。", "The cell where the head rolled onto the floor.")],
    "s011": [("152番も、138番も、人形でした。", "Cells 152 and 138 held dummies, too.")],
    "s012": [("いるはずだったのは、銀行強盗などで服役していた3人。", "They should have held three men serving time for bank robbery and other crimes:"),
             ("フランク・モリスと、ジョン、クラレンスのアングリン兄弟です。", "Frank Morris, and brothers John and Clarence Anglin.")],
    "s013": [("3人がいたのは、サンフランシスコ湾に浮かぶ島の、連邦刑務所です。", "They were held in a federal prison on an island in San Francisco Bay.")],
    "s014": [("1934年から、14回、36人が脱獄を試み、", "Since 1934, 36 men had tried to escape in 14 attempts,"),
             ("ほぼ全員が、捕まるか、命を落としています。", "and nearly all of them were caught or died.")],
    "s015": [("3人は、どこから出たのか。", "How did the three get out?"),
             ("残された跡を、房から順にたどります。", "Let's follow the traces they left, starting from the cells.")],
    "s016": [("房の奥、通気口のまわりの壁に、穴。", "At the back of the cells, holes in the wall around the vents."),
             ("偽の格子で、隠されていました。", "They were hidden behind fake grilles.")],
    "s017": [("穴の先は、房の裏を走る、配管の通路です。", "Beyond them was the utility corridor running behind the cells."),
             ("3人はここを上り、房棟の屋根へ出ました。", "The three climbed up through it and out onto the cellhouse roof.")],
    "s018": [("屋根からは、建物の裏の管を伝って下り、柵を越えて、", "From the roof, they slid down a pipe behind the building and climbed the fence"),
             ("島の北東の岸へ。", "to the island's northeast shore.")],
    "s019": [("持ち出したのは、レインコートで作った、いかだと救命胴衣でした。", "They took a raft and life vests made from raincoats.")],
    "s020": [("計画には、4人目がいました。", "There was a fourth man in the plan.")],
    "s021": [("壁の穴を広げるのが間に合わず、屋根に出たとき、3人の姿は見えません。", "He couldn't widen his hole in time. When he reached the roof, the others were gone."),
             ("4人目は、房へ戻りました。", "He went back to his cell.")],
    "s022": [("この4人目が、最後に3人の1人を見たのは、前の晩の午後9時37分。", "He last saw one of the three at 9:37 p.m. the night before."),
             ("朝の発見まで、およそ9時間半ありました。", "That left about nine and a half hours before the discovery.")],
    "s023": [("なぜ、朝まで分からなかったのか。", "Why did no one notice until morning?")],
    "s024": [("アルカトラズの受刑者は、1日に十数回、点検を受けていました。", "Alcatraz inmates were counted more than ten times a day.")],
    "s025": [("夜勤についていた職員は、FBIにこう説明しています。", "An officer on the night shift explained it to the FBI."),
             ("午後5時半の点検では、全員を、房の扉の前に立たせる。", "At the 5:30 p.m. count, every inmate had to stand at his cell door.")],
    "s026": [("しかし、午後8時から11時15分までの3回は、立たせません。", "But for the three counts from 8:00 to 11:15 p.m., they didn't have to stand."),
             ("歩きながら、目で見るだけでした。", "The officer just looked in as he walked by.")],
    "s027": [("寝台に置かれていたのは、絵の具を塗り、人の髪を付けた、人形の頭です。", "What lay on the beds were dummy heads, painted and fitted with real human hair.")],
    "s028": [("所長の話も、残っています。", "The warden's account also survives.")],
    "s028b": [("脱獄の夜、看守は、寝台の人形を数えていたとみられる。", "On the night of the escape, the guards “evidently counted the dummies in bed.”"),
              ("それまでにも、何度かあったようだ、と。", "Apparently, it had happened several times before.")],
    "s029": [("所長によれば、夜の点検を担当していた看守は、停職処分を受けました。", "According to the warden, the guards who took the night counts were suspended.")],
    "s030": [("では、建物を出た3人は、どこへ向かったのか。", "So where did the three go after leaving the building?")],
    "s031": [("4人目の受刑者は、計画をこう話しています。", "The fourth inmate described the plan.")],
    "s032": [("目指すのは、北に見えるエンジェル島。", "The goal: Angel Island, visible to the north."),
             ("そこから本土へ渡り、盗みに入って銃と服を手に入れ、", "From there, cross to the mainland, break in somewhere for guns and clothes,"),
             ("車を盗んで、遠くへ離れる。", "steal a car, and get far away.")],
    "s033": [("エンジェル島までは、約2キロ。", "Angel Island was about 2 km (1.2 miles) away.")],
    "s034": [("ただ、水温は、摂氏10度から12度。", "But the water was 10 to 12°C (50 to 54°F)."),
             ("4人目の話では、レインコートのいかだは、一度も水に浮かべて試していませんでした。", "According to the fourth man, the raincoat raft had never been tested in the water.")],
    "s035": [("そして、潮です。", "And then, the tide."),
             ("陸軍工兵隊の事務所は、FBIにこう説明しました。", "The Army Corps of Engineers office explained it to the FBI."),
             ("その夜は、午後10時に潮が止まり、そのあと、湾の水は外の海へ流れ出した。", "That night, the tide went slack at 10 p.m. After that, the bay drained out to sea.")],
    "s036": [("午後10時より後に水に入った浮く物は、", "Anything afloat that entered the water after 10 p.m."),
             ("ゴールデンゲートブリッジの下から太平洋へ。", "would be carried under the Golden Gate Bridge into the Pacific."),
             ("流れは、真夜中にいちばん速くなります。", "The current was strongest around midnight."),
             ("目指す島は、北でした。", "Their target island lay to the north.")],
    "s037": [("4人目の見立てでは、3人が島を出られたのは、午後10時半、遅くとも11時です。", "The fourth man estimated they left the island at 10:30, or 11 p.m. at the latest.")],
    "s038": [("ただし、3人が実際に何時に水に入ったのかを、確かめた記録はありません。", "But no record confirms when they actually entered the water.")],
    "s039": [("では、湾で何が見つかったのか。", "So what was found in the bay?"),
             ("日付の順に、地図に置いていきます。", "Let's place it on the map, in date order.")],
    "s040": [("脱獄が分かった日の夜、午後10時15分ごろ。", "Around 10:15 p.m. on the day the escape was discovered,"),
             ("沿岸警備隊の艇が、エンジェル島の岸から200メートルたらずの沖で、", "a Coast Guard boat, less than 200 meters off Angel Island,"),
             ("手作りの櫂を拾いました。", "picked up a homemade paddle.")],
    "s041": [("目指していた島の、すぐ沖です。", "Just off the island they were aiming for."),
             ("しかしFBIのメモは、これだけでは決め手にならない、と書いています。", "But an FBI memo said this was “no way conclusive.”")],
    "s042": [("エンジェル島は、陸軍の兵士134人とFBIの捜査官が、", "Angel Island was searched by 134 Army soldiers and FBI agents,"),
             ("100棟を超える空き家まで捜しました。", "right down to more than 100 empty buildings."),
             ("島に着いた形跡は、ありません。", "There was no sign that anyone had reached the island.")],
    "s043": [("泳いだ人はいます。", "People have swum it."),
             ("新聞社とテレビ局が用意した、泳ぎの達人2人。", "Two expert swimmers, arranged by a newspaper and a TV station."),
             ("エンジェル島まで53分、という報告です。", "They reportedly reached Angel Island in 53 minutes.")],
    "s044": [("その2人も、渦と波のため、岸には上がれず、", "But even they couldn't get ashore through the eddies and waves,"),
             ("船に引き上げられています。", "and had to be pulled into a boat.")],
    "s045": [("6月14日。清掃船が、アルカトラズの東およそ800メートルの渦で、", "June 14. In an eddy about 800 meters east of Alcatraz,"),
             ("包みを2つ拾います。", "a debris boat picked up two packages.")],
    "s046": [("中には、ジョン・アングリンの身の回り品と書類が入っていました。", "Inside were John Anglin's personal belongings and papers.")],
    "s047": [("翌日、6月15日。ゴールデンゲートブリッジの外、太平洋に面した浜に、救命胴衣が打ち上がります。", "Next day, June 15, a life vest washed up on an ocean beach past the Golden Gate.")],
    "s048": [("4人目は、岸に着いたら、胴衣は切り裂いて海に捨てる計画だった、と話していました。", "The fourth man said the plan was to slash the vests and sink them once ashore."),
             ("浜の胴衣は、切り裂かれていません。", "The vest on the beach had not been slashed.")],
    "s049": [("FBIの鑑識は、胴衣をふくらませて、おもりを載せました。", "The FBI lab inflated the vest and loaded it with weights."),
             ("見つかった胴衣は、1時間ほどで、空気の大半が抜けます。", "The recovered vest lost most of its air in about an hour."),
             ("一方で、口で吹き足せば保てる、とも書いています。", "But the lab also noted that topping it up by mouth would keep it inflated.")],
    "s050": [("捜索は続きます。", "The search went on."),
             ("沿岸警備隊の艇2隻が、24時間。", "Two Coast Guard boats, around the clock."),
             ("ヘリコプターは、11日間、毎日。", "Helicopters, every day for 11 days.")],
    "s051": [("FBIは、湾岸で盗まれた車を、逃げる手段の候補としてすべて調べ、", "The FBI checked every car stolen around the bay as a possible getaway car"),
             ("家族や知人にも聞き取りを重ねました。", "and interviewed family and acquaintances again and again."),
             ("3人に結びつく車も、連絡も、出てきません。", "No car and no contact linked to the three ever turned up.")],
    "s052": [("7月、ノルウェーの貨物船の乗組員が、", "In July, a crewman on a Norwegian freighter later reported"),
             ("ゴールデンゲートブリッジの西北西およそ30キロの海で、遺体らしいものを見た、とのちに話しています。", "seeing what looked like a body some 30 km west-northwest of the Golden Gate Bridge.")],
    "s052b": [("だれのものかは、確かめられていません。", "Whose it was has never been confirmed.")],
    "s053": [("FBI本部は、捜索3日目のメモに、すでにこう書いていました。", "On day three of the search, an FBI headquarters memo already noted:"),
             ("本土に着いた証拠は、まだない。", "no evidence yet that they had made it to the mainland."),
             ("同じく、着かなかったことを示す情報もない。", "“Likewise, however, there is no information to show that they did not.”")],
    "s054": [("ここまでの記録を並べます。潮、水温、そして、無かった物。", "Lining up the records so far: the tide, the cold water, and what was never found."),
             ("資料は、渡れなかった側に傾いています。", "The evidence leans toward the view that they didn't make it.")],
    "s055": [("ただ、死を確かめた物は、一つもありません。", "Yet nothing has ever confirmed their deaths.")],
    "s055b": [("9年後、FBIの支局は、間違いなく死亡、と書きます。", "Nine years later, the FBI's San Francisco office wrote “undoubtedly dead.”"),
              ("なぜ、そこで終わらなかったのか。", "So why didn't it end there?")],
    "s056": [("FBIの言葉は、年を追って強くなります。", "The FBI's wording grew stronger year by year."),
             ("1962年、支局長は、まだ結論できない、と述べています。", "In 1962, the office chief said it “still can't be concluded.”")],
    "s057": [("1963年、アルカトラズ刑務所は閉鎖されます。", "In 1963, Alcatraz prison was closed.")],
    "s058": [("1964年、本部の書類には、おそらく湾で溺れた、とあります。", "In 1964, a headquarters document said they “probably drowned in San Francisco Bay.”"),
             ("ただし事件は閉じず、1年後に見直すことにしました。", "But the case was not closed. It was to be reviewed in a year.")],
    "s059": [("そして1971年。サンフランシスコ支局は、27冊の記録を見直して、こう書きました。", "Then, in 1971, the San Francisco office reviewed 27 volumes of records and wrote:"),
             ("3人は、間違いなく死亡している。", "the three are “undoubtedly dead.”"),
             ("事件を、終結とする。", "“This case is being closed.”")],
    "s060": [("同じ報告書の終わりには、こうあります。", "The end of the same report says:"),
             ("手配書は、有効のまま残す。", "the wanted flyers “will remain in effect.”"),
             ("確かな情報が出れば、ただちに捜査を再開する。", "If any positive information develops, the case “would be immediately reopened.”")],
    "s061": [("2週間後、本部の返事が届きます。", "Two weeks later, headquarters replied."),
             ("3人は、手配書の出ている逃亡者である。", "The three are “Identification Order fugitives.”"),
             ("終結ではなく、保留に戻すこと。", "Not closed. Put the case back on pending status.")],
    "s062": [("翌年の書類も、結びは同じ「保留」。", "The next year's papers ended the same way: pending."),
             ("支局が「死亡と推定」と書いた1979年の初めも、同じでした。", "So did early 1979, when the office wrote they were “presumed to be dead.”")],
    "s063": [("その年の12月31日、事件は連邦保安官局へ移されます。", "On December 31 that year, the case was transferred to the U.S. Marshals Service."),
             ("本部の通信には、司法省の指示による、とあります。", "A headquarters message says this was on Justice Department instructions.")],
    "s064": [("引き継いだ保安官局は、のちに、いつまで追うかを発表しています。", "The Marshals later announced how long they would keep searching.")],
    "s065": [("2012年、脱獄から50年の年。", "In 2012, 50 years after the escape,"),
             ("連邦保安官局は、発表でこう述べました。", "the U.S. Marshals Service announced it would pursue the escapees")],
    "s066": [("3人が逮捕されるか、", "until they are “either arrested,"),
             ("死亡が確かめられるか、", "positively determined to be deceased"),
             ("99歳になるまで、追い続ける。", "or reach the age of 99.”")],
    "s067": [("保安官局の手配書には、FBIが作った、年齢を進めた顔の絵が載りました。", "The Marshals' wanted posters carried FBI age-progressed images of their faces.")],
    "s068": [("保安官局の記録の生年月日で数えると、", "Going by the birth dates in the Marshals' records,"),
             ("2026年の秋、ジョン・アングリンは96歳、クラレンスは95歳。", "in the fall of 2026, John Anglin is 96, and Clarence is 95.")],
    "s068b": [("逮捕も、死亡の確認も、発表されていません。", "No arrest and no confirmed death has been announced."),
              ("99歳にも、達していません。", "And neither has reached 99.")],
    "s069": [("フランク・モリスは、同じ記録で数えると、99歳を過ぎ、2026年9月に100歳です。", "By the same records, Frank Morris passed 99 and turned 100 in September 2026.")],
    "s070": [("2026年11月の時点で、保安官局のサイトには、3人の手配ページが載っています。", "As of November 2026, the Marshals' website still lists wanted pages for all three.")],
    "s071": [("モリスのページが残っている理由も、令状がいま有効かどうかも、発表されていません。", "Nobody has said why Morris's page remains, or whether the warrant is still active.")],
    "s072": [("FBIの本部が終結を認めなかった理由は、書類では1つ。", "In the files, FBI headquarters gave one reason for refusing to close the case:"),
             ("手配書の出ている逃亡者だから、でした。", "they were “Identification Order fugitives.”")],
    "s073": [("分かっているのは、3人が建物を出て、岸を離れたところまでです。", "All we know is that the three got out of the building and left the shore.")],
    "s074": [("その先を確かめるには、本人と分かる遺体か、指紋か、筆跡が要ります。", "To confirm more, you'd need an identified body, fingerprints, or handwriting."),
             ("64年間、そうした物が出たという発表は、ありません。", "In 64 years, nothing like that has ever been announced.")],
    "s075": [("最後までご覧いただき、ありがとうございました。", "Thank you for watching to the end."),
             ("他にどのような事件を扱ってほしいか、コメント欄で教えてください。", "Let us know in the comments which cases you'd like us to cover next.")],
}

MAX_LINE = 42
HOLD = 0.35        # 声が終わってから字幕を残す秒数
MIN_CUE = 1.0


def wrap(text: str) -> str:
    """42字までの2行に、なるべく均等に折る"""
    if len(text) <= MAX_LINE:
        return text
    words = text.split(" ")
    best = None
    for k in range(1, len(words)):
        a, b = " ".join(words[:k]), " ".join(words[k:])
        if len(a) <= MAX_LINE and len(b) <= MAX_LINE:
            score = abs(len(a) - len(b))
            if best is None or score < best[0]:
                best = (score, a, b)
    if best is None:
        sys.exit(f"2行に入りません：{text}")
    return best[1] + "\n" + best[2]


def env_db(x: np.ndarray, sr: int) -> np.ndarray:
    hop = sr // 100
    n = len(x) // hop
    fr = x[: n * hop].reshape(n, hop)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)


def runs(mask: np.ndarray) -> list[tuple[int, int]]:
    out, s = [], None
    for i, m in enumerate(mask):
        if m and s is None:
            s = i
        elif not m and s is not None:
            out.append((s, i)); s = None
    if s is not None:
        out.append((s, len(mask)))
    return out


def plain(s: str) -> str:
    return re.sub(r"[、。「」・\s]", "", s)


def seg_cues(seg: dict, parts: list[tuple[str, str]]) -> list[tuple[float, float, str]]:
    x, sr = sf.read(BUILD / "segments" / f"{seg['id']}.wav", dtype="float32")
    if x.ndim > 1:
        x = x.mean(1)
    e = env_db(x, sr)
    voiced = e > e.max() - 38
    v = runs(voiced)
    v0, v1 = v[0][0] / 100, v[-1][1] / 100
    # 無音（0.08秒以上）
    sil = [(a / 100, b / 100) for a, b in runs(~voiced) if (b - a) >= 8 and a / 100 > v0 and b / 100 < v1]
    lens = [len(plain(jp)) for jp, _ in parts]
    tot = sum(lens)
    cuts, prev, cum = [], v0, 0
    for L in lens[:-1]:
        cum += L
        guess = v0 + (v1 - v0) * cum / tot
        cand = [s for s in sil if s[0] > prev + 0.3]
        if not cand:
            sys.exit(f"{seg['id']}：区切りの無音が見つかりません")
        s = min(cand, key=lambda s: abs((s[0] + s[1]) / 2 - guess) - 0.6 * (s[1] - s[0]))
        cuts.append(s)
        prev = s[1]
    bounds = [v0] + [c for s in cuts for c in s] + [v1]
    out = []
    for k, (_, en) in enumerate(parts):
        a, b = bounds[2 * k], bounds[2 * k + 1]
        out.append((seg["start"] + a, seg["start"] + b, en))
    return out


def ts(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    narr = {s["id"]: s for s in json.loads((EP / "narration.json").read_text(encoding="utf-8"))}
    tl = json.loads((BUILD / "timeline.json").read_text(encoding="utf-8"))
    if tl.get("estimated"):
        sys.exit("timeline.json が見積もりです。本番の声の尺で作ってください")
    cues = []
    for seg in tl["segments"]:
        parts = EN.get(seg["id"])
        if not parts:
            sys.exit(f"{seg['id']} の訳がありません")
        if plain("".join(jp for jp, _ in parts)) != plain(narr[seg["id"]]["caption"]):
            sys.exit(f"{seg['id']}：訳の台本の部分が caption と合いません")
        cues += seg_cues(seg, parts)
    # 残す時間を足し、次の字幕と重ねない。短すぎる字幕は次の字幕の手前まで延ばす
    final = []
    for i, (a, b, en) in enumerate(cues):
        nxt = cues[i + 1][0] if i + 1 < len(cues) else tl["totalSeconds"]
        end = min(b + HOLD, nxt - 0.05)
        if end - a < MIN_CUE:
            end = min(a + MIN_CUE, nxt - 0.05)
        final.append((a, end, en))
    lines, warn = [], []
    for n, (a, b, en) in enumerate(final, 1):
        lines += [str(n), f"{ts(a)} --> {ts(b)}", wrap(en), ""]
        cps = len(en) / (b - a)
        if cps > 21 or b - a > 7.5:
            warn.append(f"{n}: {b - a:.1f}秒 {cps:.0f}字/秒 {en}")
    out = EP / "captions_en.srt"
    out.write_text("\n".join(lines), encoding="utf-8")
    print(f"{out}：{len(final)}字幕、最後 {ts(final[-1][1])}")
    for w in warn:
        print("  注意", w)


if __name__ == "__main__":
    main()
