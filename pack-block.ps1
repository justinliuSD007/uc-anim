param(
  [Parameter(Mandatory=$true)][string]$Version,
  [string]$Note = "内容更新",
  [ValidateSet("record","data")]
  [string]$View = "record",
  [switch]$SkipUpload
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$web  = Join-Path $root "web"
$block = Join-Path $root "block"
$dest = Join-Path $block "src\block"

if (-not (Test-Path $web)) { throw "找不到内容目录：$web" }
if (-not (Test-Path $dest)) { throw "找不到小组件工程：$dest" }

Write-Output "[1/4] 同步内容到小组件工程"
Copy-Item (Join-Path $web "index.html") $dest -Force
foreach ($sub in @("data", "assets", "vendor")) {
  $s = Join-Path $web $sub
  if (Test-Path $s) {
    $d = Join-Path $dest $sub
    New-Item -ItemType Directory -Force -Path $d | Out-Null
    Copy-Item "$s\*" $d -Force -Recurse
  }
}


# 数据表视图（block-data）：同步 graph.html 并改写 SDK 路径
$bd = Join-Path $block "src\block-data"
$g  = Join-Path $web "graph.html"
if ((Test-Path $g) -and (Test-Path $bd)) {
  Write-Output "[1.5/4] 同步数据表视图"
  $h = [System.IO.File]::ReadAllText($g, [System.Text.Encoding]::UTF8)
  $h = $h.Replace('import("./vendor/sdk/index.mjs")','import("../block/vendor/sdk/index.mjs")')
  [System.IO.File]::WriteAllText((Join-Path $bd "index.html"), $h, (New-Object System.Text.UTF8Encoding($false)))
}
Write-Output "[2/4] 清理 JSON 的 BOM"
Get-ChildItem $block -Recurse -File -Filter *.json | ForEach-Object {
  $t = [System.IO.File]::ReadAllText($_.FullName, [System.Text.Encoding]::UTF8)
  [System.IO.File]::WriteAllText($_.FullName, $t, (New-Object System.Text.UTF8Encoding($false)))
}

Write-Output "[3/4] 检查包体积"
$size = (Get-ChildItem $block -Recurse -File | Measure-Object Length -Sum).Sum
$mb = [math]::Round($size / 1MB, 2)
Write-Output "      当前 $mb MB（上限 10 MB）"
if ($mb -gt 10) { throw "包体积超限：$mb MB" }

if ($SkipUpload) {
  Write-Output "[4/4] 已跳过上传（-SkipUpload）"
  exit 0
}

$cfg = Join-Path $block "src\project.config.json"
$cfgBak = $cfg + ".bak"
Copy-Item $cfg $cfgBak -Force
$target = if ($View -eq "data") { "block-data/index" } else { "block/index" }
$json = [System.IO.File]::ReadAllText($cfg, [System.Text.Encoding]::UTF8)
$json = [regex]::Replace($json, '"blocks":\s*\[[^\]]*\]', '"blocks": ["' + $target + '"]')
[System.IO.File]::WriteAllText($cfg, $json, (New-Object System.Text.UTF8Encoding($false)))
Write-Output ("      本次上传的 block：" + $target)

Write-Output "[4/4] 上传版本 $Version"

$tokenFile = Join-Path $env:USERPROFILE ".dsh\secrets\opdev_token.txt"
if (Test-Path $tokenFile) {
  $env:OPDEV_TOKEN = (Get-Content $tokenFile -Raw).Trim()
  Write-Output "      使用个人 token 免登录"
} else {
  Write-Output "      未找到 token，依赖当前登录态"
}
$opdev = Join-Path $env:APPDATA "npm\opdev.cmd"
if (-not (Test-Path $opdev)) { throw "找不到 opdev，请先 npm i -g @lark-opdev/cli 或安装开发者工具" }

Push-Location $block
try {
  $log = Join-Path $env:TEMP "opdev-upload-$Version.log"
  Remove-Item $log -ErrorAction SilentlyContinue
  & cmd /c "`"$opdev`" upload .\src -t block -v $Version -d `"$Note`" > `"$log`" 2>&1"
  $out = Get-Content $log -Raw -ErrorAction SilentlyContinue
  $clean = ($out -replace "Loading", "").Trim()
  Write-Output $clean
  if ($clean -match "Upload succeed") {
    Write-Output ""
    Write-Output "上传成功。下一步去后台配置版本与图标："
    Write-Output "  https://open.feishu.cn/app/cli_ab9a592ac5f85d3f/blocks/"
  } else {
    throw "上传失败，详见日志：$log"
  }
} finally {
  Pop-Location
  if (Test-Path $cfgBak) { Move-Item $cfgBak $cfg -Force }
}
