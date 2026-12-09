# Windows（GPU）で本番の書き出しをして、かかった時間を記録する（今後の見積もりに使う）
#   リポジトリのフォルダで：  powershell -ExecutionPolicy Bypass -File pipeline\render_windows.ps1 002-dahmer
# 先に stage.py で準備しておく（current.json の回と同じ回を書き出す）。
# 出力：episodes\<回>\build\video_render.mp4（音の上限処理と QA はこのあと Claude がつなぐ）、render_time.json（開始・終了・分・GPU・CPU）
# 解像度・画質は config\channel.yaml の video.render_scale（1.5 → 1920x1080）、render.jpeg_quality（92）、render.crf（18）に合わせている
# 2026-12-09（013）：既定の並列（6）で 1920x1080 を書き出すと、Blender の部品と服の多い場面で GPU のメモリが尽き、
#   シェーダーの検証の失敗のあと「WebGL context could not be created」で 429 コマ目に止まった。並列は既定で 3（-Concurrency で変えられる）
# -Gl：GPU の描き方（既定は config/channel.yaml の gl_windows = vulkan。NVIDIA の RTX 3050 で描く）。angle は Chrome が内蔵の Intel UHD を選ぶので使わない（F-128）
param([Parameter(Mandatory = $true)][string]$Episode, [int]$Concurrency = 3, [string]$Gl = "")
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$build = Join-Path $root "episodes\$Episode\build"
$out = Join-Path $build "video_render.mp4"
$cur = Get-Content (Join-Path $root "remotion\src\data\current.json") -Raw -Encoding UTF8 | ConvertFrom-Json
if ($cur.episode -ne $Episode) { throw "Remotion に準備されているのは $($cur.episode) です。先に stage.py $Episode を実行してください。" }
Set-Location (Join-Path $root "remotion")
$start = Get-Date
Write-Host "書き出しを始めます：$start"
# 1回で全編を書き出すと、長い回では Chrome のメモリが積み上がって止まった（F-128：013、3並列で 1950 コマ目）。
# 60秒ずつ新しいブラウザで書き出してつなぐ（止まっても、もう一度実行すると書き出し済みの区間は飛ばして続きから）
Set-Location $root
if ($Gl -ne "") { $env:RENDER_GL = $Gl } else { Remove-Item Env:RENDER_GL -ErrorAction SilentlyContinue }
python pipeline\render_chunks.py $Episode --final --concurrency $Concurrency
if ($LASTEXITCODE -ne 0) { throw "書き出しに失敗しました（終了コード $LASTEXITCODE）。もう一度同じコマンドを実行すると、書き出し済みの区間は飛ばして続きから書き出します" }
$end = Get-Date
$min = [math]::Round(($end - $start).TotalMinutes, 1)
$info = [ordered]@{
  episode = $Episode
  start   = $start.ToString("yyyy-MM-ddTHH:mm:ss")
  end     = $end.ToString("yyyy-MM-ddTHH:mm:ss")
  minutes = $min
  gpu     = ((Get-CimInstance Win32_VideoController | Select-Object -ExpandProperty Name) -join ", ")
  cpu     = ((Get-CimInstance Win32_Processor | Select-Object -ExpandProperty Name) -join ", ")
}
$info | ConvertTo-Json | Out-File -Encoding utf8 (Join-Path $build "render_time.json")
Write-Host "書き出し完了：$out（$min 分）"
