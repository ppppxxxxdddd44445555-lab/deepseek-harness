# Build this checkout's branded Web assets and the two homepage bundles.
$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$previousClientTitle = $env:DSH_CLIENT_TITLE
Push-Location -LiteralPath $repository
try {
    $env:DSH_CLIENT_TITLE = 'OLDA AI'
    node plugins/olda-skin/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'OLDA skin build failed' }
    node plugins/platform-workbench/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Platform navigation build failed' }
    pnpm run build
    if ($LASTEXITCODE -ne 0) { throw 'OLDA application build failed' }
} finally {
    $env:DSH_CLIENT_TITLE = $previousClientTitle
    Pop-Location
}
