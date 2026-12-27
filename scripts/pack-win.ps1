$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$electronDist = Join-Path $root "node_modules\electron\dist"
$electronInstall = Join-Path $root "node_modules\electron\install.js"
$outDir = Join-Path $root "dist-win\win-unpacked"
$appDir = Join-Path $outDir "resources\app"

if (-not (Test-Path -LiteralPath (Join-Path $electronDist "electron.exe"))) {
  if (-not (Test-Path -LiteralPath $electronInstall)) {
    throw "Electron runtime not found at $electronDist"
  }
  node $electronInstall
}
if (-not (Test-Path -LiteralPath (Join-Path $electronDist "electron.exe"))) {
  throw "Electron runtime not found at $electronDist"
}
if (-not (Test-Path -LiteralPath (Join-Path $root "out\main\index.js"))) {
  throw "Built app not found. Run npm run build first."
}
$mapExe = Join-Path $root "maps-api\maps-api.exe"
if (-not (Test-Path -LiteralPath $mapExe)) {
  throw "Map app not found at $mapExe"
}

if (Test-Path -LiteralPath $outDir) {
  try {
    Remove-Item -LiteralPath $outDir -Recurse -Force
  } catch {
    $outDir = Join-Path $root ("dist-win\win-unpacked-" + [guid]::NewGuid().ToString("N").Substring(0, 8))
    $appDir = Join-Path $outDir "resources\app"
  }
}

New-Item -ItemType Directory -Path $outDir -Force | Out-Null
Copy-Item -Path (Join-Path $electronDist "*") -Destination $outDir -Recurse -Force

New-Item -ItemType Directory -Path $appDir -Force | Out-Null
if (Test-Path -LiteralPath (Join-Path $appDir "out")) {
  Remove-Item -LiteralPath (Join-Path $appDir "out") -Recurse -Force
}
Copy-Item -LiteralPath (Join-Path $root "out") -Destination (Join-Path $appDir "out") -Recurse -Force
Copy-Item -LiteralPath (Join-Path $root "package.json") -Destination (Join-Path $appDir "package.json") -Force

$mapDest = Join-Path $outDir "maps-api"
New-Item -ItemType Directory -Path $mapDest -Force | Out-Null
Copy-Item -LiteralPath $mapExe -Destination (Join-Path $mapDest "maps-api.exe") -Force

$packedRootFile = Join-Path $root "dist-win\packed-root.txt"
New-Item -ItemType Directory -Path (Join-Path $root "dist-win") -Force | Out-Null
Set-Content -LiteralPath $packedRootFile -Value $outDir -Encoding ascii

$electronExe = Join-Path $outDir "electron.exe"
$appExe = Join-Path $outDir "ROB RUN Desk.exe"
if (Test-Path -LiteralPath $electronExe) {
  if (Test-Path -LiteralPath $appExe) {
    Remove-Item -LiteralPath $appExe -Force
  }
  Rename-Item -LiteralPath $electronExe -NewName "ROB RUN Desk.exe"
}

Write-Host "Packed app: $appExe"
