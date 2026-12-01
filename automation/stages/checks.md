# 工程 checks：人に見せる前の確かめ

クラウドは CPU で描く（毎秒約1フレーム）。全編は書き出さず、静止画と短い区間で確かめる。全編の仮の動画は Windows で作る（`automation/windows/draft_review.ps1`）。

## 手順

1. 準備：`python pipeline/fetch_data.py`（フォント・人物のモデル。初回だけ）、`cd remotion && npm ci`、`python pipeline/build_assets.py <回>`
2. 仮の尺で Remotion に配る：`python pipeline/draft_preview.py <回>`（声なし。BGM の曲がクラウドにないときは BGM なしで配られる）
3. 静止画：各カットの真ん中のフレームを `python pipeline/render.py <回> --stills <フレーム,…>` で書き出し（30〜60枚ずつに分けてよい）、Read で開いて見る
   - 見ること：何の場面か一目で分かるか（F-049、F-052）、主役が真ん中か（F-050）、資料の日本語の説明が重なっていないか・見出しだけでないか（F-020、F-041）、
     文字のはみ出し、人物の体（F-008、F-053）、赤い光、時代に合わない物、画面の下の日本語字幕（F-105）が地図の地名・カードの文字・資料の説明・会話の訳と重なっていないか（資料の説明は香盤表も見積もって注意を出す：F-107。注意が出たら説明を見出し1行＋本文2〜3行に短くする。地図は主な点を画面の高さの約7割より上に置く）。
     イメージ映像の主役（机の上のメモ・新聞・書式・電話など）も、字幕の帯（画面の下から約2割）に隠れていないか。字幕は区間の文で出るので、静止画は回の本編（Main）で書き出して見る（Scene-Check には字幕が出ない。2026-12-01、013 で4角度が隠れていた：物を奥へ寄せるか、カメラを少し下へ向ける）
   - 直したら、その工程（visuals）のファイルを直してもう一度
4. チラつき：新しい場面の角度ごとに、区間の長さ分（最大10秒）を書き出して検査する。CPU で描くので1本に数分かかる。1回の実行で数本ずつでよい
   ```bash
   cd remotion && npx remotion render src/index.ts Scene-Check ../episodes/<回>/build/scene_<場面>_<角度>.mp4 \
     --props='{"scene":"<場面>","variant":"<角度>"}' --frames=0-<区間の長さ×30−1> --gl=swangle --concurrency=1 && cd ..
   python qa/check_video.py <回> --partial --video episodes/<回>/build/scene_<場面>_<角度>.mp4
   ```
   本編の区間で確かめるなら `python pipeline/render.py <回> --frames <開始>-<終了>`（build/preview.mp4）→ `python qa/check_video.py <回> --partial`
   何本もまとめるなら `cd remotion && node scene_clips.mjs <フォルダ> 場面:角度:コマ数,…` → `python episodes/006-alcatraz/check_scenes.py <フォルダ>`（単体の動画の最初と最後のフェードは数えない）。
   クラウドの swangle で同時に2つ描く（concurrency 2）と、2つ目のタブのコマだけ画面が2×2に崩れて、チラつきと誤って判定される（2026-12-01、013 の visuals で約45コマ）。
   1つずつ描く（scene_clips.mjs は既定で 1。CLI は `--concurrency=1`）。2コアでは時間はほぼ変わらない
4b. 冒頭と区間（F-101〜F-103。CLAUDE.md の「視聴を保つ作り」）：`python pipeline/estimate_timeline.py <回>` → `python pipeline/shotlist.py <回>` で、F-101・F-103 の注意が0件か確かめる。
   注意が出たら、台本（make_narration.py）の冒頭を直す（1文目を問いに、日付・地名は画面の文字に、前置き・断りを外す）。資料が2割を超えたら、決め手でない資料を実写の映像かイメージ映像に替える。
   出来事のない説明が30秒より長く続く所（生い立ち、事件を描いた作品の話、資料の説明）も、次の出来事の直前の1〜2文に縮める。
   2026-12-01 より前に台本を作った回（009〜014）も、ここで直してから review に入れる。直したら、新しいカットの静止画を 3 と同じく見る
4b2. 字幕の折れ（F-114）：`node remotion/sub_check.mjs <回>` の注意を0件にする。`--all` で全部の画面の行を出し、読点でない所で折れている行（「お／金」「テキサス／州」など）を読んで確かめる。
   2026-12-01（014 の checks）から、カタカナの地名と「州・市・郡」など、「お・ご」と続く漢字の折れも注意に出す。直すときは台本で、折れる所の前に読点を置くか、言い方を替える（地名は地図の名前に任せて外してもよい）
4c. 登録のお願い（F-116）：香盤表に「登録のお願い」の注意が出たら、最初の章の終わり（次の章の扉の直前）に cta の区間を足す（書き方は `automation/stages/script.md`。009 の s019c が手本）。回の定義に `case "cta"` がなければ足す（`remotion/src/lib/cta.tsx` の `CtaShot`）
5. 人に見せるものの一覧を plan.md の「確認してほしいこと（自動の回）」に書く
   - 問いと題（ask の question・title）、新しい人物（Figure-Check の静止画を書き出したファイル名）、仮の BGM、権利の判断待ちの素材、
     手作業で取ってほしい素材、香盤表で残った注意、確かめきれなかった事実（plan.md の「要確認」）
6. コミットして push、`auto.py done <回> checks` → 回は review（人の確認待ち）に入る

## 終わりの条件

- 静止画をすべて見て、直すべき所が残っていない（残したものは「確認してほしいこと」に理由つき）
- 新しい角度のチラつきが0件
