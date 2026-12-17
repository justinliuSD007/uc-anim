param(
  [switch]$DryRun
)

# 一句话更新：检查两个小组件的仓库页面，有变化才打包上传，版本号自动递增
# 用法：powershell -ExecutionPolicy Bypass -File pack-all.ps1
#       powershell -ExecutionPolicy Bypass -File pack-all.ps1 -DryRun   （只看有没有变化，不上传）

$ErrorActionPreference = "Stop"
$root = $PSScriptRoot

$APP_ID = "cli_a939c2f8ec3b9cb2"
$STATE_FILE = Join-Path $root ".build-state.json"
$GH_TOK = Join-Path $env:USERPROFILE ".dsh\secrets\github_pat.txt"
$OP_TOK = Join-Path $env:USERPROFILE ".dsh\secrets\opdev_token.txt"
$OPDEV  = Join-Path $env:APPDATA "npm\opdev.cmd"

$PLUGINS = @(
  @{
    key = "record"
    name = "UC动画渲染"
    blockId = "blk_69b37ee54d034cbdeba8b48a"
    repoPath = "web/index.html"
    projectName = "uc-anim"
    dist = Join-Path $root "view-dist"
  },
  @{
    key = "data"
    name = "功能可视化"
    blockId = "blk_69b37ee54d034cbdeba8b48a_REPLACE"
    repoPath = "block/src/block-data/index.html"
    projectName = "uc-anim-data"
    dist = Join-Path $root "view-dist-data"
  }
)
$PLUGINS[1].blockId = "blk_69b37ee54d034cbdebb53ff8"

function Get-RemoteBytes($path) {
  $tok = (Get-Content $GH_TOK -Raw).Trim()
  for ($i = 1; $i -le 5; $i++) {
    try {
      $r = Invoke-RestMethod -Uri "https://api.github.com/repos/justinliuSD007/uc-anim/contents/$path`?ref=main" `
        -Headers @{ Authorization = "Bearer $tok"; Accept = "application/vnd.github+json"; "User-Agent" = "dsh-agent" } -TimeoutSec 30
      return [Convert]::FromBase64String(($r.content -replace "\s", ""))
    } catch {
      Start-Sleep -Seconds (2 * $i)
    }
  }
  throw "拉取 $path 失败（重试 5 次）"
}

function Get-Hash([byte[]]$bytes) {
  $sha = [System.Security.Cryptography.SHA256]::Create()
  return [BitConverter]::ToString($sha.ComputeHash($bytes)).Replace("-", "").Substring(0, 16).ToLower()
}

function Bump-Version([string]$v) {
  if (-not $v) { return "1.0.0" }
  $p = $v.Split(".")
  $major = [int]$p[0]; $minor = [int]$p[1]; $patch = [int]$p[2]
  # 子版本上限 20：到 20 之后下一次直接进大版本，即 1.0.20 -> 2.0.0
  if ($patch -ge 20) { return "$($major + 1).0.0" }
  return "$major.$minor.$($patch + 1)"
}

$state = @{}
if (Test-Path $STATE_FILE) {
  $raw = Get-Content $STATE_FILE -Raw | ConvertFrom-Json
  foreach ($k in $raw.PSObject.Properties.Name) {
    $state[$k] = @{ version = $raw.$k.version; hash = $raw.$k.hash; at = $raw.$k.at }
  }
}

if (Test-Path $GH_TOK) { $env:GITHUB_TOKEN = (Get-Content $GH_TOK -Raw).Trim() }
if (Test-Path $OP_TOK) { $env:OPDEV_TOKEN = (Get-Content $OP_TOK -Raw).Trim() }

$report = @()

foreach ($pl in $PLUGINS) {
  Write-Output "=== $($pl.name) ==="
  $bytes = Get-RemoteBytes $pl.repoPath
  $hash = Get-Hash $bytes
  $prevHash = if ($state.ContainsKey($pl.key)) { $state[$pl.key].hash } else { "" }
  $prevVer  = if ($state.ContainsKey($pl.key)) { $state[$pl.key].version } else { "" }

  Write-Output ("  仓库页面 " + [math]::Round($bytes.Length / 1KB, 1) + " KB，哈希 $hash")
  if ($hash -eq $prevHash) {
    Write-Output "  与已发布版本一致，跳过"
    $report += [pscustomobject]@{ 插件 = $pl.name; 结果 = "无变化"; 版本 = $prevVer }
    continue
  }

  $newVer = Bump-Version $prevVer
  Write-Output "  发现更新，版本 $prevVer -> $newVer"

  # 组装 dist
  New-Item -ItemType Directory -Force -Path "$($pl.dist)\vendor" | Out-Null
  [System.IO.File]::WriteAllBytes("$($pl.dist)\index.html", $bytes)
  $indexJson = @{ blockTypeID = $pl.blockId; blockRenderType = "offlineWeb" } | ConvertTo-Json
  $projJson = @{
    setting = @{ es6 = $true; minified = $true }
    appid = $APP_ID; projectname = $pl.projectName; blocks = @("index")
  } | ConvertTo-Json -Depth 4
  [System.IO.File]::WriteAllText("$($pl.dist)\index.json", $indexJson, (New-Object System.Text.UTF8Encoding($false)))
  [System.IO.File]::WriteAllText("$($pl.dist)\project.config.json", $projJson, (New-Object System.Text.UTF8Encoding($false)))

  # vendor 统一从 web/vendor 复制，避免逐个文件列举时漏文件
  $vendorSrc = Join-Path $root "web\vendor"
  if (Test-Path $vendorSrc) {
    if (Test-Path "$($pl.dist)\vendor") { Remove-Item "$($pl.dist)\vendor" -Recurse -Force }
    New-Item -ItemType Directory -Force -Path "$($pl.dist)\vendor" | Out-Null
    Copy-Item "$vendorSrc\*" "$($pl.dist)\vendor\" -Recurse -Force
    # 记录视图不需要 mermaid / 数据视图脚本，剔除以减小包体积
    if ($pl.key -eq "record") {
      foreach ($rm in @("mermaid-bundle.js", "tree.js", "seq.js", "ucview.js", "ucplay.js")) {
        $rp = Join-Path "$($pl.dist)\vendor" $rm
        if (Test-Path $rp) { Remove-Item $rp -Force }
      }
      foreach ($rm2 in @("tree.js", "seq.js", "ucview.js", "ucplay.js")) {
        $rp2 = Join-Path "$($pl.dist)" $rm2
        if (Test-Path $rp2) { Remove-Item $rp2 -Force }
      }
    }
    Write-Output ("  vendor 文件 " + (Get-ChildItem "$($pl.dist)\vendor" -Recurse -File).Count + " 个")
    if ($pl.key -eq "data") {
      foreach ($extra in @("tree.js", "seq.js", "ucview.js", "ucplay.js")) {
        $srcJs = Join-Path $root "web\$extra"
        if (Test-Path $srcJs) { Copy-Item $srcJs "$($pl.dist)\" -Force; Write-Output "  已附带 $extra" }
        else { Write-Output "  警告：web\$extra 不存在" }
      }
    }
  } else {
    Write-Output "  警告：web\vendor 不存在"
  }

  $mb = [math]::Round(((Get-ChildItem $pl.dist -Recurse -File | Measure-Object Length -Sum).Sum) / 1MB, 2)
  Write-Output "  包体积 $mb MB"

  if ($DryRun) {
    Write-Output "  DryRun：不执行上传"
    $report += [pscustomobject]@{ 插件 = $pl.name; 结果 = "待上传"; 版本 = $newVer }
    continue
  }

  $log = Join-Path $env:TEMP "opdev-all-$($pl.key)-$newVer.log"
  Remove-Item $log -ErrorAction SilentlyContinue
  & cmd /c "`"$OPDEV`" upload `"$($pl.dist)`" -t block -v $newVer -d `"check update`" > `"$log`" 2>&1"
  $out = (Get-Content $log -Raw -ErrorAction SilentlyContinue) -replace "Loading", ""
  if ($out -match "Upload succeed") {
    Write-Output "  上传成功"
    $report += [pscustomobject]@{ 插件 = $pl.name; 结果 = "已更新"; 版本 = $newVer }
    $state[$pl.key] = @{ version = $newVer; hash = $hash; at = (Get-Date -Format "yyyy-MM-dd HH:mm") }
  } else {
    Write-Output "  上传失败"
    $err = ($out -split "`r?`n" | Where-Object { $_ -match "Error|failed" }) -join " "
    $report += [pscustomobject]@{ 插件 = $pl.name; 结果 = "失败：$err"; 版本 = $prevVer }
  }
}

($state | ConvertTo-Json -Depth 5) | Set-Content $STATE_FILE -Encoding UTF8

Write-Output ""
Write-Output "=== 汇总 ==="
$report | ForEach-Object { "{0,-14} {1,-8} {2}" -f $_.插件, $_.结果, $_.版本 }
Write-Output ""
Write-Output "后台切换版本：https://open.feishu.cn/app/$APP_ID/blocks/"
