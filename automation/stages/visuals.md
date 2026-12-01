# 工程 visuals：画面を作る（地図・資料・イメージ映像・動画の定義）

CLAUDE.md の「イメージ映像のルール」「時代とアメリカらしさ」と、チラつきの例をすべて守る。手本は 003（`remotion/src/episodes/ep003-db-cooper.tsx`、`remotion/src/inserts/Scenes003*.tsx`）。

## 作るもの

1. 地図：`episodes/<回>/maps.yaml` → `python pipeline/make_maps.py <回>`（実データだけ。範囲は面で：F-055、地点は赤く：F-026）
2. 資料：fetch の工程の cuts.yaml の切り出し（足りなければ足す）
3. イメージ映像：回の場面は `remotion/src/inserts/Scenes<番号>*.tsx` に新しく作る。人物の設定は plan.md のとおり、前の回の体つきを流用しない（F-010）
   - 記録に服装がない人物（警備員など）は、ありふれた形の案を2つ作り、Figure-Check の静止画を並べて残す（F-078）。定期実行では案を1つ選んで進め、`ask <回> figure_<名前>` に2案の静止画のファイル名を書く。色は値ではなく静止画で確かめる（明るい色は確認の照明で白く飛ぶ）
   - 場面の登録は共有の `remotion/src/inserts/registry.ts` に1行ずつ足す（ほかの回の行は変えない）
   - 新しい角度は、静止画（`cd remotion && node scene_stills.mjs <出力> 場面:角度,… [フレーム]`。回を登録する前でも、setup.sh が置いた 003 の仮の尺で描ける）と、区間の長さ分の短い動画でチラつきを確かめる（checks の工程でまとめてもよい）
   - 手元の寄り（`Scenes011b` の `Forearm`）は、画面の大きさの3分の1を超えると、手が丸い塊（茶色の手袋や動物の頭）に、袖が切り口の見える筒に見える（2026-11-30、013 の checks で3角度を直した：電話の受話器・窓口の札束・ホテルの紙袋）。
     手は画面の小さな一部（キーを押す指先、箱を押す手など、腕が画面を横切る形）にとどめ、腕の切り口は画面の外へ。手が主役になる寄りは、人物の全身（受話器を耳に当てて立つ姿など）か、物だけで見せる
   - 字幕（F-105）を焼き付ける回では、画面の下から約2割に字幕が出る。机の上の小物など主役は、画面の高さの約7割より上に置く（013 の checks で、手前に置いたメモ・新聞・書式・電話の4角度が字幕に隠れた）
4. 実写の映像（台本に `video` があれば）：`clips.yaml` → `python pipeline/prep_clips.py <回>`。`build/clips_check/` の静止画で、ぼかしが顔・番号を覆っているか確かめる。
   動画の定義では `remotion/src/lib/video.tsx` の `VideoShot`（`ep<番号>-clips.json` を読み込んで meta に渡す）を使い、Sound の BGM は `bgmVolume`（映像の音の所でも下げる）
5. 動画の定義：`remotion/src/episodes/ep<回>.tsx`（資料の日本語の説明 `JA` を含む）。本編の日本語字幕（F-105）：いちばん外側を `<SubsOn>` で包み、最後（`<Sound />` の前）に `<NarrationSubs />`（`../lib/subtitles`）。2026-12-01 より前に作った定義（009〜013）にも足す。`remotion/src/episodes/index.ts` への登録は、
   画面に出す資料・写真は、画像がまだ届いていない素材（ユーザーが保存する写真など）も、META に見出しを先に書く（F-113。無いと Studio と書き出しがその絵で止まる。画像が無いだけなら「素材待ち」の画面になる）。香盤表が META にない素材に注意を出す
   `cd remotion && npx tsc --noEmit` が通ってから（書き間違いがあると、ほかの回の Studio と書き出しも止まる）
6. 素材から画面用のファイルまでを `python pipeline/build_assets.py <回>` で作り直せるようにする（Windows で同じものを作るため）

## 区切り方

量が多いので、数回に分けてよい。progress の note に、できた場面・残りの場面・登録の状態を書く。
例：「地図3枚と資料12枚まで。イメージ映像は 6場面のうち2つ（gallery a・b）。ep009 は未作成」

## 止める判断

- 共有の部品（`remotion/src/lib/`）を変えないと作れない → 変えてよいのは、指定したときだけ効く足し算（003 の `suit` のように、ほかの回の見た目が変わらないもの）。
  それ以外は `ask <回> shared_<名前> --q "…" --blocks visuals`
- 権利の判断待ちの素材が章の中心 → その章は代わりの絵で組み、ask に残す（止めるのは中心が作れないときだけ）

## 終わりの条件

- `cd remotion && npx tsc --noEmit` が通る
- `python pipeline/build_assets.py <回>` が通り、`python pipeline/shotlist.py <回>` の注意が0件
- index.ts に登録済み
