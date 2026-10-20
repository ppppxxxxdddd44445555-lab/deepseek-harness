# Launch the repository Desktop with private configuration, browser state, and business data.
$ErrorActionPreference = 'Stop'
$developmentRepository = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\..\..')).Path
$developmentRoot = Join-Path $developmentRepository 'apps\desktop\.desktop-build\development'
$env:DSH_HOME = Join-Path $developmentRoot 'home'
$env:DSH_DESKTOP_USER_DATA_DIR = Join-Path $developmentRoot 'electron-user-data'
$env:OLDAAI_DATA_DIR = Join-Path $env:DSH_HOME 'oldaai-data'
$env:DSH_DESKTOP_OPEN_DEVTOOLS = '0'
$developmentInstance = Get-CimInstance Win32_Process -Filter "Name = 'electron.exe'" | Where-Object {
    $_.CommandLine -and $_.CommandLine.Contains('--user-data-dir=' + $env:DSH_DESKTOP_USER_DATA_DIR) -and
    -not $_.CommandLine.Contains('--type=')
} | Select-Object -First 1
if ($developmentInstance) {
    $developmentShell = New-Object -ComObject WScript.Shell
    $null = $developmentShell.AppActivate([int]$developmentInstance.ProcessId)
    Write-Host 'Development Desktop is already running. Exit it before rebuilding through this shortcut.'
    exit 0
}
Set-Location -LiteralPath $developmentRepository
$developmentPnpm = Join-Path $developmentRepository 'apps\desktop\node_modules\pnpm\bin\pnpm.mjs'
if (-not (Test-Path -LiteralPath $developmentPnpm)) {
    throw 'Install the repository dependencies before launching Desktop development.'
}
& node $developmentPnpm run dev:desktop
exit $LASTEXITCODE
