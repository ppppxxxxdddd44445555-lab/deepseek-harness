param([ValidateSet('Start','Build','Plugins','Refresh','Restart','Stop','Backup')][string]$Action='Start')
$ErrorActionPreference = 'Stop'
$repository = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..\..'))
$application = Join-Path $repository 'apps\desktop'
$dataRoot = Join-Path $repository '.artifacts\desktop-dev'
$node = (Get-Command node -ErrorAction Stop).Source
$pnpm = Join-Path $repository 'node_modules\pnpm\bin\pnpm.mjs'
$electron = Join-Path $application 'node_modules\electron\dist\electron.exe'
$env:DSH_HOME = Join-Path $dataRoot 'home'
$env:OLDAAI_DATA_DIR = Join-Path $env:DSH_HOME 'oldaai-data'
$env:DSH_DESKTOP_DSH_DIR = Join-Path $dataRoot 'project'
$env:DSH_DESKTOP_PRIMARY_RUNTIME_DIR = Join-Path $application '.desktop-build\targets\win-x64\runtime\primary-runtime'
$env:DSH_DESKTOP_OPEN_DEVTOOLS = '0'
$env:NODE_ENV = 'development'
$env:npm_config_store_dir = Join-Path (Split-Path $repository -Parent) '.pnpm-store'
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
$userData = Join-Path $dataRoot 'electron'
$logs = Join-Path $dataRoot 'logs'
New-Item -ItemType Directory -Path $logs -Force | Out-Null
Set-Location -LiteralPath $repository
function Build-ErpSource {
    Push-Location (Join-Path $repository 'plugins\erp')
    try {
        & $node scripts/build.mjs
        if ($LASTEXITCODE -ne 0) { throw 'ERP source build failed.' }
    } finally { Pop-Location }
}
$running = @(Get-CimInstance Win32_Process -Filter "Name='electron.exe'" | Where-Object {
    $_.CommandLine -and $_.CommandLine.Contains("--user-data-dir=$userData") -and $_.CommandLine -notmatch '--type='
})
if ($Action -in @('Stop','Restart')) {
    if ($running.Count -gt 0) {
        & $node (Join-Path $PSScriptRoot 'control.mjs') quit
        if ($LASTEXITCODE -ne 0) { throw 'Could not request a graceful shutdown; quit the development app from its tray menu.' }
        foreach ($client in $running) {
            try { Wait-Process -Id $client.ProcessId -Timeout 20 -ErrorAction Stop }
            catch { if (Get-Process -Id $client.ProcessId -ErrorAction SilentlyContinue) { throw 'The app is still running; complete its quit confirmation first.' } }
        }
    }
    if ($Action -eq 'Stop') { return }
    $running = @()
}
if ($Action -eq 'Refresh') {
    & $node (Join-Path $PSScriptRoot 'control.mjs') refresh
    if ($LASTEXITCODE -ne 0) { throw 'Could not refresh the development window.' }
    return
}
if ($Action -eq 'Backup') {
    if ($running.Count -gt 0) { throw 'Stop the development client before backing up its databases and settings.' }
    $destination = Join-Path $repository ('.artifacts\desktop-dev-backups\' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff'))
    New-Item -ItemType Directory -Path $destination -Force | Out-Null
    foreach ($name in @('home','electron')) {
        $source = Join-Path $dataRoot $name
        if (Test-Path -LiteralPath $source) { Copy-Item -LiteralPath $source -Destination $destination -Recurse }
    }
    Write-Output "Test data backup: $destination"
    return
}
if ($Action -eq 'Build') {
    Build-ErpSource
    & $node $pnpm run build
    if ($LASTEXITCODE -ne 0) { throw 'Desktop source build failed.' }
    & $node plugins/data-access/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Shared data query source build failed.' }
    return
}
if ($Action -eq 'Plugins') {
    Build-ErpSource
    & $node plugins/data-access/build.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Shared data query source build failed.' }
    & $node plugins/builtin-web.mjs --build
    if ($LASTEXITCODE -ne 0) { throw 'Business plugin build failed.' }
    & $node --test plugins/development/desktop/source-plugins.test.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Business plugin source verification failed.' }
    return
}
if ($running.Count -eq 0) {
    Build-ErpSource
    & $node --import tsx/esm (Join-Path $PSScriptRoot 'prepare.mjs')
    if ($LASTEXITCODE -ne 0) { throw 'Desktop development preparation failed.' }
}
$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
$arguments = @("--user-data-dir=$userData", '--inspect=127.0.0.1:19339', '--remote-debugging-port=19332', $application)
$client = Start-Process -FilePath $electron -ArgumentList $arguments -WorkingDirectory $repository -RedirectStandardOutput (Join-Path $logs "$timestamp.stdout.log") -RedirectStandardError (Join-Path $logs "$timestamp.stderr.log") -PassThru
$client.Id | Set-Content (Join-Path $dataRoot 'client.pid')
Write-Output "OLDA AI development PID: $($client.Id)"
