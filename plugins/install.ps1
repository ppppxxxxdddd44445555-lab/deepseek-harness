# Install the checked plugin catalog through DSH into this checkout's Web profile.
$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$previousDshHome = $env:DSH_HOME
$previousPath = $env:PATH
Push-Location -LiteralPath $repository
try {
    $env:DSH_HOME = Join-Path $repository '.dsh-local'
    $env:PATH = (Join-Path $repository 'node_modules\.bin') + [IO.Path]::PathSeparator + $previousPath
    $catalog = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'installation.json') -Raw | ConvertFrom-Json
    $runtime = (Get-Content -LiteralPath (Join-Path $repository 'package.json') -Raw | ConvertFrom-Json).version
    if ($runtime -ne $catalog.runtimeVersion) { throw "Plugin catalog requires DSH $($catalog.runtimeVersion), found $runtime" }
    $archives = foreach ($plugin in $catalog.plugins) {
        $archive = Join-Path $PSScriptRoot $plugin.archive
        if ((Get-FileHash -LiteralPath $archive -Algorithm SHA256).Hash -ne $plugin.sha256) {
            throw "Plugin archive checksum mismatch: $($plugin.name)"
        }
        $archive
    }
    New-Item -ItemType Directory -Path $env:DSH_HOME -Force | Out-Null
    Set-Content -LiteralPath (Join-Path $env:DSH_HOME '.gitignore') -Value '*' -Encoding utf8
    pnpm dsh plugin --profile web add @archives
    if ($LASTEXITCODE -ne 0) { throw "DSH plugin installation failed with exit code $LASTEXITCODE" }
} finally {
    $env:DSH_HOME = $previousDshHome
    $env:PATH = $previousPath
    Pop-Location
}
