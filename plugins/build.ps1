# Build this checkout's branded Web assets and maintained UI bundles.
$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$previousClientTitle = $env:DSH_CLIENT_TITLE
$previousPluginDependencies = $env:DSH_PLUGIN_DEPENDENCIES
Push-Location -LiteralPath $repository
try {
    $env:DSH_CLIENT_TITLE = 'OLDA AI'
    node plugins/olda-skin/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'OLDA appearance compatibility build failed' }
    node plugins/platform-workbench/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Platform navigation build failed' }
    node plugins/market-analysis/scripts/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Market analysis build failed' }
    node plugins/selection-agent/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Product research build failed' }
    $env:DSH_PLUGIN_DEPENDENCIES = @((Join-Path $repository 'packages/client/ui-renderer/node_modules'), (Join-Path $repository 'node_modules/.pnpm/node_modules'), (Join-Path $repository '.dsh-local/profiles/web/node_modules')) -join [IO.Path]::PathSeparator
    node plugins/erp/scripts/build-client.mjs
    if ($LASTEXITCODE -ne 0) { throw 'ERP interface build failed' }
    pnpm run build
    if ($LASTEXITCODE -ne 0) { throw 'OLDA application build failed' }
    node --import tsx/esm scripts/verify-product-branding.ts
    if ($LASTEXITCODE -ne 0) { throw 'OLDA product branding verification failed' }
} finally {
    $env:DSH_CLIENT_TITLE = $previousClientTitle
    $env:DSH_PLUGIN_DEPENDENCIES = $previousPluginDependencies
    Pop-Location
}
