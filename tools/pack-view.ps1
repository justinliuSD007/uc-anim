param(
  [Parameter(Mandatory=$true)][string]$Version,
  [string]$Note = "内容更新",
  [switch]$SkipUpload
)

# 记录视图小组件打包上传（官方 dist 结构）
# 用法：powershell -ExecutionPolicy Bypass -File pack-view.ps1 -Version 1.0.5 -Note "说明"

$ErrorActionPreference = "Stop"
$root  = $PSScriptRoot
$web   = Join-Path $root "web"
$dist  = Join-Path $root "view-dist"
$apiSrc = Join-Path $root "view-app\node_modules\@lark-opdev\block-bitable-api\dist\index.js"
$sdkSrc = Join-Path $root "view-app\node_modules\@lark-base-open\js-sdk\dist"

$APP_ID  = "cli_a939c2f8ec3b9cb2"
$BLOCK_ID = "blk_69b37ee54d034cbdeba8b48a"

if (-not (Test-Path $web)) { throw "找不到内容目录：$web" }

Write-Output "[1/5] 拉取仓库页面"
$ghTok = Join-Path $env:USERPROFILE ".dsh\secrets\github_pat.txt"
$bytes = $null
if (Test-Path $ghTok) {
  for ($i = 1; $i -le 5; $i++) {
    try {
      $r = Invoke-RestMethod -Uri "https://api.github.com/repos/justinliuSD007/uc-anim/contents/web/index.html?ref=main" `
        -Headers @{ Authorization = "Bearer " + (Get-Content $ghTok -Raw).Trim(); Accept = "application/vnd.github+json"; "User-Agent" = "dsh-agent" } -TimeoutSec 30
      $bytes = [Convert]::FromBase64String(($r.content -replace "\s", ""))
      break
    } catch { Start-Sleep -Seconds (2 * $i) }
  }
}
if (-not $bytes) {
  if (-not (Test-Path "$web\index.html")) { throw "仓库拉取失败，且本地无页面" }
  $bytes = [System.IO.File]::ReadAllBytes("$web\index.html")
  Write-Output "      仓库拉取失败，改用本地页面"
}
New-Item -ItemType Directory -Force -Path "$dist\data", "$dist\assets" | Out-Null
[System.IO.File]::WriteAllBytes("$dist\index.html", $bytes)
Copy-Item "$web\data\*" "$dist\data\" -Force
Copy-Item "$web\assets\*" "$dist\assets\" -Force
Write-Output ("      " + [math]::Round($bytes.Length / 1KB, 1) + " KB")

Write-Output "[2/5] 写入清单（官方 dist 结构）"
$indexJson = @{
  blockTypeID      = $BLOCK_ID
  blockRenderType  = "offlineWeb"
} | ConvertTo-Json
$projJson = @{
  setting     = @{ es6 = $true; minified = $true }
  appid       = $APP_ID
  projectname = "uc-anim"
  blocks      = @("index")
} | ConvertTo-Json -Depth 4
[System.IO.File]::WriteAllText("$dist\index.json", $indexJson, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText("$dist\project.config.json", $projJson, (New-Object System.Text.UTF8Encoding($false)))

Write-Output "[3/5] 确保 vendor 目录"
# 通用 SDK（后备路径）
if (Test-Path $sdkSrc) {
  if (Test-Path "$dist\vendor\sdk") { Remove-Item "$dist\vendor\sdk" -Recurse -Force }
  New-Item -ItemType Directory -Force -Path "$dist\vendor\sdk" | Out-Null
  Copy-Item "$sdkSrc\*" "$dist\vendor\sdk\" -Recurse -Force
}
# 官方 bitable API（主路径，webpack 打成 UMD）
$apiBundle = Join-Path $dist "vendor\api-bundle.js"
if (-not (Test-Path $apiBundle)) {
  Write-Output "      api-bundle.js 不存在，尝试构建"
  Push-Location (Join-Path $root "view-app")
  $env:TEMP = (Resolve-Path '.').Path + "\tmp"
  New-Item -ItemType Directory -Force -Path $env:TEMP | Out-Null
  & npx.cmd webpack --config webpack.config.js 2>&1 | Select-Object -Last 3
  Pop-Location
}
if (-not (Test-Path $apiBundle)) { throw "缺少 vendor\api-bundle.js，先跑 webpack 构建" }

Write-Output "[4/5] 检查体积"
$mb = [math]::Round(((Get-ChildItem $dist -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 2)
Write-Output "      $mb MB（上限 10 MB）"
if ($mb -gt 10) { throw "包体积超限：$mb MB" }

if ($SkipUpload) { Write-Output "[5/5] 已跳过上传"; exit 0 }

Write-Output "[5/5] 上传版本 $Version"
$tokenFile = Join-Path $env:USERPROFILE ".dsh\secrets\opdev_token.txt"
if (Test-Path $tokenFile) { $env:OPDEV_TOKEN = (Get-Content $tokenFile -Raw).Trim() }
$opdev = Join-Path $env:APPDATA "npm\opdev.cmd"
$log = Join-Path $env:TEMP "opdev-view-$Version.log"
Remove-Item $log -ErrorAction SilentlyContinue
& cmd /c "`"$opdev`" upload `"$dist`" -t block -v $Version -d `"$Note`" > `"$log`" 2>&1"
$out = (Get-Content $log -Raw -ErrorAction SilentlyContinue) -replace "Loading", ""
($out -split "`r?`n" | Where-Object { $_ -match "succeed|failed|Error|Go to" }) -join "`n"
if ($out -notmatch "Upload succeed") { throw "上传失败，见 $log" }
Write-Output ""
Write-Output "上传成功。后台配置：https://open.feishu.cn/app/$APP_ID/blocks/"
