# Launch this checkout's plugin-enabled Web profile; forward arguments to dsh web.
$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$previousDshHome = $env:DSH_HOME
$previousPath = $env:PATH
$previousOldaaiDataDir = $env:OLDAAI_DATA_DIR
Push-Location -LiteralPath $repository
try {
    $env:DSH_HOME = Join-Path $repository '.dsh-local'
    $env:PATH = (Join-Path $repository 'node_modules\.bin') + [IO.Path]::PathSeparator + $previousPath
    # Keep @oldaai/dsh-content-studio data inside this home instead of inheriting
    # the machine-wide value that belongs to the installed instance.
    $env:OLDAAI_DATA_DIR = Join-Path $env:DSH_HOME 'oldaai-data'
    node plugins/current-web.mjs start @args
    if ($LASTEXITCODE -ne 0) { throw "DSH Web exited with code $LASTEXITCODE" }
} finally {
    $env:DSH_HOME = $previousDshHome
    $env:PATH = $previousPath
    $env:OLDAAI_DATA_DIR = $previousOldaaiDataDir
    Pop-Location
}
