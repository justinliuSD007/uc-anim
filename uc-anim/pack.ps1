param(
  [Parameter(Mandatory=$true)][string]$Version,
  [string]$Note = "内容更新"
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$opdev = Join-Path $env:APPDATA "npm\opdev.cmd"
if (-not (Test-Path $opdev)) { throw "找不到 opdev" }
$tokFile = Join-Path $env:USERPROFILE ".dsh\secrets\opdev_token.txt"
if (Test-Path $tokFile) { $env:OPDEV_TOKEN = (Get-Content $tokFile -Raw).Trim() }
Push-Location $root
try {
  & cmd /c "`"$opdev`" upload .\src -t block -v $Version -d `"$Note`""
} finally { Pop-Location }
