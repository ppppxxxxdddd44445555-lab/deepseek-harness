# Launch this checkout's plugin-enabled Web profile; forward arguments to dsh web.
$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$previousDshHome = $env:DSH_HOME
$previousPath = $env:PATH
Push-Location -LiteralPath $repository
try {
    $env:DSH_HOME = Join-Path $repository '.dsh-local'
    $env:PATH = (Join-Path $repository 'node_modules\.bin') + [IO.Path]::PathSeparator + $previousPath
    if (-not (Test-Path -LiteralPath (Join-Path $env:DSH_HOME 'profiles\web\package.json'))) {
        throw 'Run plugins/install.ps1 before launching this profile.'
    }
    pnpm dsh web @args
    if ($LASTEXITCODE -ne 0) { throw "DSH Web exited with code $LASTEXITCODE" }
} finally {
    $env:DSH_HOME = $previousDshHome
    $env:PATH = $previousPath
    Pop-Location
}
