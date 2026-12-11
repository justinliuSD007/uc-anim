param(
  [Parameter(Mandatory=$true)][string]$Version,
  [string]$Note = "功能可视化更新",
  [switch]$SkipUpload
)

# 「功能可视化」数据表视图小组件：拉仓库最新页面 → 重建包 → 上传
# 用法：powershell -ExecutionPolicy Bypass -File pack-data.ps1 -Version 1.0.4 -Note "说明"

$ErrorActionPreference = "Stop"
$root   = $PSScriptRoot
$srcDir = Join-Path $root "view-data-src"
$dist   = Join-Path $root "view-dist-data"

$APP_ID   = "cli_a939c2f8ec3b9cb2"
$BLOCK_ID = "blk_69b37ee54d034cbdebb53ff8"
$TOKEN_FILE = Join-Path $env:USERPROFILE ".dsh\secrets\github_pat.txt"

New-Item -ItemType Directory -Force -Path $srcDir, "$dist\vendor" | Out-Null

Write-Output "[1/5] 拉取仓库最新页面"
if (Test-Path $TOKEN_FILE) {
  $env:GITHUB_TOKEN = (Get-Content $TOKEN_FILE -Raw).Trim()
  $bytes = $null
  for ($i = 1; $i -le 4; $i++) {
    try {
      $r = Invoke-RestMethod -Uri "https://api.github.com/repos/justinliuSD007/uc-anim/contents/block/src/block-data/index.html?ref=main" `
        -Headers @{ Authorization = "Bearer $env:GITHUB_TOKEN"; Accept = "application/vnd.github+json"; "User-Agent" = "dsh-agent" } -TimeoutSec 30
      $bytes = [Convert]::FromBase64String(($r.content -replace "\s", ""))
      break
    } catch {
      Write-Output ("      第 " + $i + " 次拉取失败，重试")
      Start-Sleep -Seconds (2 * $i)
    }
  }
  if (-not $bytes) { throw "拉取仓库页面失败（已重试 4 次）" }
  [System.IO.File]::WriteAllBytes("$srcDir\index.html", $bytes)
  Write-Output ("      " + [math]::Round($bytes.Length / 1KB, 1) + " KB")
} else {
  Write-Output "      无 GitHub token，使用本地已有页面"
}
Copy-Item "$srcDir\index.html" "$dist\index.html" -Force

Write-Output "[2/5] 写入清单"
$indexJson = @{ blockTypeID = $BLOCK_ID; blockRenderType = "offlineWeb" } | ConvertTo-Json
$projJson = @{
  setting = @{ es6 = $true; minified = $true }
  appid = $APP_ID; projectname = "uc-anim-data"; blocks = @("index")
} | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText("$dist\index.json", $indexJson, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText("$dist\project.config.json", $projJson, (New-Object System.Text.UTF8Encoding($false)))

Write-Output "[3/5] 备齐 vendor"
$sdkSrc = Join-Path $root "view-dist\vendor\sdk"
if (Test-Path $sdkSrc) {
  if (Test-Path "$dist\vendor\sdk") { Remove-Item "$dist\vendor\sdk" -Recurse -Force }
  New-Item -ItemType Directory -Force -Path "$dist\vendor\sdk" | Out-Null
  Copy-Item "$sdkSrc\*" "$dist\vendor\sdk\" -Recurse -Force
}
if (Test-Path (Join-Path $root "view-dist\vendor\api-bundle.js")) {
  Copy-Item (Join-Path $root "view-dist\vendor\api-bundle.js") "$dist\vendor\" -Force
}

Write-Output "[4/5] 检查体积"
$mb = [math]::Round(((Get-ChildItem $dist -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 2)
Write-Output "      $mb MB（上限 10 MB）"
if ($mb -gt 10) { throw "包体积超限：$mb MB" }
if ($SkipUpload) { Write-Output "[5/5] 已跳过上传"; exit 0 }

Write-Output "[5/5] 上传版本 $Version"
$tokFile = Join-Path $env:USERPROFILE ".dsh\secrets\opdev_token.txt"
if (Test-Path $tokFile) { $env:OPDEV_TOKEN = (Get-Content $tokFile -Raw).Trim() }
$opdev = Join-Path $env:APPDATA "npm\opdev.cmd"
$log = Join-Path $env:TEMP "opdev-data-$Version.log"
Remove-Item $log -ErrorAction SilentlyContinue
& cmd /c "`"$opdev`" upload `"$dist`" -t block -v $Version -d `"$Note`" > `"$log`" 2>&1"
$out = (Get-Content $log -Raw -ErrorAction SilentlyContinue) -replace "Loading", ""
($out -split "`r?`n" | Where-Object { $_ -match "succeed|failed|Error|Go to" }) -join "`n"
if ($out -notmatch "Upload succeed") { throw "上传失败，见 $log" }
Write-Output ""
Write-Output "上传成功。后台切换版本：https://open.feishu.cn/app/$APP_ID/blocks/"
