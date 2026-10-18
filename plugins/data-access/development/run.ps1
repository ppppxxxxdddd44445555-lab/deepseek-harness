# Runs only the isolated TEST DATA profile. It never edits .dsh-local or the installed desktop profile.
param([switch]$Verify, [int]$Port = 0)
$ErrorActionPreference = 'Stop'
$repository = (Resolve-Path (Join-Path $PSScriptRoot '../../..')).Path
$fixture = Join-Path $repository '.artifacts/data-interconnect'
$previous = @{}
foreach ($key in @('DSH_HOME','DSH_DATA_DEVELOPMENT','NODE_ENV','DSH_DATA_TEST_URL')) {
  $previous[$key] = [Environment]::GetEnvironmentVariable($key, 'Process')
}
Push-Location $repository
try {
  node plugins/data-access/development/prepare.mjs
  if ($LASTEXITCODE -ne 0) { throw 'Development profile preparation failed' }
  $env:DSH_HOME = Join-Path $fixture 'home'
  $env:DSH_DATA_DEVELOPMENT = '1'
  $env:NODE_ENV = 'development'
  $launch = @('apps/cli/lib/bin.js','web','--patch','apps/web/tests/pin-browse-picker.overlay.yml','--port',"$Port",'--no-open')
  if (-not $Verify) {
    & node @launch
    if ($LASTEXITCODE -ne 0) { throw 'Development Web profile failed' }
    return
  }
  $process = Start-Process -FilePath (Get-Command node).Source -ArgumentList $launch -WorkingDirectory $repository -WindowStyle Hidden -PassThru -RedirectStandardOutput (Join-Path $fixture 'server.log') -RedirectStandardError (Join-Path $fixture 'server-error.log')
  $process.Id | Set-Content (Join-Path $fixture 'server.pid')
  try {
    $url = $null
    foreach ($attempt in 1..100) {
      $stream = [IO.File]::Open((Join-Path $fixture 'server.log'), [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
      try { $reader = [IO.StreamReader]::new($stream); $output = $reader.ReadToEnd() } finally { $stream.Dispose() }
      if ($output -match 'http://127.0.0.1:\d+/\?token=[^\s\x1b]+') { $url = $Matches[0]; break }
      if ($process.HasExited) { throw 'Development Web process exited before readiness; inspect server-error.log' }
      Start-Sleep -Milliseconds 100
    }
    if (-not $url) { throw 'Development Web did not become ready; inspect server logs' }
    $env:DSH_DATA_TEST_URL = $url
    node --test plugins/data-access/test/browser.mjs
    if ($LASTEXITCODE -ne 0) { throw 'Real browser integration checks failed' }
  } finally {
    if (-not $process.HasExited) { Stop-Process -Id $process.Id }
  }
} finally {
  Pop-Location
  foreach ($key in $previous.Keys) { [Environment]::SetEnvironmentVariable($key, $previous[$key], 'Process') }
}
