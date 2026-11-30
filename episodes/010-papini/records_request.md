# 公開記録の請求の下書き（シャスタ郡保安官事務所。送るのはユーザー）

状態：下書き（2026-11-30）。まだ送っていない。2026-11-30 15:50、第2稿で 911 の通報の録音を使うと決まったので、4 を足した（Subject も直す）。

## なぜ請求するか

- 2026-11-30、ユーザーが事情聴取の録画（`sso_interview_2020`）をフェアユースで使うと決めた。ただし前提は「保安官事務所・郡の公式の公開か、公開記録の請求で入手したもの」（CLAUDE.md「警察の映像を使う回のルール」：ニュース局やほかのチャンネルの写しは使わない）
- 2026-11-30 の時点で、保安官事務所・郡の公式の公開先（公式サイト、公式の YouTube）は見つかっていない。見つかったのは ABC10・KRCR などニュース局の写しだけ（中身の確認にだけ使う）
- だから原本を、カリフォルニア州の公開記録法（CPRA）で請求する。届くまで、台本は録画なしの組み方（`make_narration.py` の `INTERVIEW = False`）のまま

## 送り先（要確認）

- シャスタ郡保安官事務所 Services Division（記録の担当）：300 Park Marina Circle, Redding, CA 96001
- これまでの他の人の請求は、メールで受け付けられている（MuckRock に残る2019〜2022年のやり取り。2019年は「email で受け取った」と返事）。いまのメールの窓口は郡のサイトで確かめる（個人の職員のアドレスは使わない）
- 郡の方針（Policy 805）：請求は CPRA（Gov. Code § 7920.000 以下）に沿って扱う
- 2019年の例では、映像は DVD で郵送された。電子のファイル（元の形式）を希望すると書いておく

## 請求文（英語。名前と連絡先はユーザーが入れる）

Subject: California Public Records Act request, Sherri Papini interview recording (August 13, 2020) and 911 call audio (November 2, 2016)

To the Custodian of Records, Shasta County Sheriff's Office:

Under the California Public Records Act (Government Code section 7920.000 et seq.), I request copies of the following records:

1. The video recording of the interview of Sherri Papini conducted on August 13, 2020, by Shasta County Sheriff's Office detectives and an FBI agent, as released by the Sheriff's Office to the public on or about September 20, 2022 (approximately 1 hour 25 minutes).
2. Any other video or photographs that the Sheriff's Office released to the public together with that recording in September 2022.
3. The surveillance video from November 24, 2016 (Yolo County, about 4:15 a.m.) that the Sheriff's Office released to the public in 2017, if the Sheriff's Office holds a copy.
4. The audio recording of the 911 call made on November 2, 2016, reporting Sherri Papini missing, as released by the Sheriff's Office to the public on or about October 25, 2017.

I am asking only for records that the Sheriff's Office has already released to the public. Please provide the versions as released, including any redactions the Sheriff's Office applied.

Electronic copies are preferred, in the original file format and resolution if available (a download link is fine). If any record or part of a record is withheld, please cite the exemption that applies and release the remainder. If the cost will exceed 50 US dollars, please send an estimate before starting the work.

I plan to use these records in a documentary video with commentary.

Thank you for your help.

[Name]
[Email]
[Mailing address or phone]

## 送る前にユーザーが決めること

- 名義（個人か BRIDGES合同会社か）と連絡先
- 手数料の上限（下書きは50ドル）
- 3（2016年の教会の監視カメラ映像）も一緒に頼むか（いまの台本では使っていない。素材台帳 `sso_church_video_2016` は check）

## 届いたら

1. 原本を `episodes/010-papini/build/materials/sso/` に置き、素材台帳の `sso_interview_2020` に入手先（請求の日付と返事）を書く
2. `clips.yaml` に使う区間を書き、`python pipeline/prep_clips.py 010-papini`（夫の顔はぼかさない：2026-11-30 ユーザー決定。住所・電話番号が読まれる所は音を消す）
3. `make_narration.py` の `INTERVIEW = True` にして台本を作り直し、香盤表を回す（F-022 の注意が消える）。
   911 の録音（4）が届いたら、`CALL911 = True` にする。音だけの素材なので、prep_clips.py で波形などの映像にしてから出す（左上の札は「映像」ではなく「音声」にする：visuals の工程で部品に足す）。
   生年月日・住所・通りの名・電話番号の所は音を消す。訳の時刻は faster-whisper で聞き取って `CALL911_SUBS` に書く
4. 会話の英語は、日本語の訳を画面の下に出す（F-076）
