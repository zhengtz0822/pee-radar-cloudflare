# Local Cloudflare Worker development on Windows.
# Usage: .\dev.ps1
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force .tmp | Out-Null
# Workerd uses TMP for its local Email store; the default temp path can be blocked.
$env:TMP = Join-Path $PSScriptRoot '.tmp'
$env:TEMP = $env:TMP
npx wrangler dev --persist-to .wrangler/state
