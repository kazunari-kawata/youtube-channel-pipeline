# Studio で開いている回（Main）を変えずに、別の回を並べて見る（F-095。2つの会話で別々の回を確かめるとき）
#   2つ目の Studio（ポート 3001）：powershell -ExecutionPolicy Bypass -File automation\windows\side_studio.ps1 -Episode 009-gardner
#   動画に書き出す：               powershell -ExecutionPolicy Bypass -File automation\windows\side_studio.ps1 -Episode 009-gardner -Render
# 写しは remotion\side\<回>\（Git に入らない）。pipeline/side_copy.py が src の写しと、その回の資料・BGM・効果音を置く。
# 元の remotion\src\data と remotion\public には触らないので、開いている Studio の画面と音は変わらない（F-033 の心配がない）。
# 2つの Studio を同時に再生すると GPU が重くなる。見るのは片方ずつにする。書き出し（-Render）の間も、もう片方の Studio は遅くなる
# 写しを作り直すときは、2つ目の Studio を Ctrl+C で止めてから実行する（開いているファイルは Windows では差し替えられない）
param([Parameter(Mandatory = $true)][string]$Episode, [switch]$Render, [int]$Port = 3001)
$ErrorActionPreference = "Continue"
$env:PYTHONUTF8 = "1"
$env:PYTHONIOENCODING = "utf-8"
# Python の出力（UTF-8）を PowerShell が Shift_JIS として読み、ログの日本語が化けた（2026-12-03）。外のコマンドの出力を UTF-8 で読む
# （コンソールのない定期実行では設定できないので、失敗しても続ける）
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
Set-Location $root
& python pipeline/side_copy.py $Episode
if ($LASTEXITCODE -ne 0) { Write-Host "準備に失敗しました（上のエラーを見てください）"; exit 1 }
Set-Location (Join-Path $root "remotion")
$entry = "side/$Episode/src/index.ts"
$pub = "side/$Episode/public"
if ($Render) {
  $out = Join-Path $root "episodes\$Episode\build\draft.mp4"
  $t0 = Get-Date
  npx remotion render $entry Main "$out" --public-dir $pub --gl=vulkan --scale=1 --jpeg-quality=80 --crf=23
  Write-Host ("書き出し：{0}（{1:N1}分）" -f $out, ((Get-Date) - $t0).TotalMinutes)
} else {
  Write-Host "ブラウザで http://localhost:$Port を開き、Main を選んでください（止めるときは Ctrl+C）"
  npx remotion studio $entry --port $Port --public-dir $pub --force-new
}
