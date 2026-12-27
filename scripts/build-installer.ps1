$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$version = "0.1.0"
$package = Get-Content -LiteralPath (Join-Path $root "package.json") -Raw | ConvertFrom-Json
if ($package.version) {
  $version = [string]$package.version
}
if ($env:APP_VERSION) {
  $version = $env:APP_VERSION
}

$compilerCandidates = @(
  "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
  "$env:ProgramFiles\Inno Setup 6\ISCC.exe"
)
$compiler = $compilerCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
if (-not $compiler) {
  throw "Inno Setup 6 compiler not found. Install Inno Setup 6 and retry."
}

$packedRootFile = Join-Path $root "dist-win\packed-root.txt"
$packedRoot = Join-Path $root "dist-win\win-unpacked"
if (Test-Path -LiteralPath $packedRootFile) {
  $packedRoot = (Get-Content -LiteralPath $packedRootFile -Raw).Trim()
}
$unpacked = Join-Path $packedRoot "ROB RUN Desk.exe"
if (-not (Test-Path -LiteralPath $unpacked)) {
  throw "Packed app not found at $unpacked. Run npm run pack first."
}
$packedMap = Join-Path $packedRoot "maps-api\maps-api.exe"
if (-not (Test-Path -LiteralPath $packedMap)) {
  throw "Packed map app not found at $packedMap. Run npm run pack first."
}

New-Item -ItemType Directory -Path (Join-Path $root "artifacts") -Force | Out-Null
Push-Location (Join-Path $root "installer")
try {
  & $compiler "/DAppVersion=$version" "/DPackedDir=$packedRoot" "ROBRUNDesk.iss"
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }
} finally {
  Pop-Location
}

$setup = Join-Path $root "artifacts\ROBRUNDesk-Setup-v$version.exe"
if (-not (Test-Path -LiteralPath $setup)) {
  throw "Installer was not created at $setup"
}
Write-Host "Installer: $setup"
