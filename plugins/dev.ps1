# Manage this checkout's isolated plugin-development instance: Start, Stop, or Status.
# The instance always runs with DSH_HOME=<repo>\.dsh-local, one dedicated port, and an
# OLDAAI_DATA_DIR inside .dsh-local, so it shares no data, credentials, or browser
# origin with any installed instance.
param(
  [Parameter(Position = 0)]
  [ValidateSet('Start', 'Stop', 'Status')]
  [string]$Action = 'Start',
  [int]$Port = 3210,
  [string[]]$Patch = @()
)

$ErrorActionPreference = 'Stop'
$repository = Split-Path -Parent $PSScriptRoot
$dshHome = Join-Path $repository '.dsh-local'
$stateFile = Join-Path $dshHome 'dev-server.json'
$logFile = Join-Path $dshHome 'dev-server.log'
$errorLogFile = Join-Path $dshHome 'dev-server-error.log'

function Read-DevState {
  if (Test-Path -LiteralPath $stateFile) {
    return (Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json)
  }
  return $null
}

function Test-InstanceAlive([int]$ProcessId) {
  return [bool](Get-Process -Id $ProcessId -ErrorAction SilentlyContinue)
}

function Get-PortListener([int]$CheckPort) {
  return @(Get-NetTCPConnection -State Listen -LocalPort $CheckPort -ErrorAction SilentlyContinue)
}

function Read-SharedLog([string]$Path) {
  if (-not (Test-Path -LiteralPath $Path)) { return '' }
  $stream = [IO.File]::Open($Path, [IO.FileMode]::Open, [IO.FileAccess]::Read, [IO.FileShare]::ReadWrite)
  try {
    $reader = New-Object IO.StreamReader($stream)
    return $reader.ReadToEnd()
  } finally {
    $stream.Dispose()
  }
}

$state = Read-DevState

switch ($Action) {
  'Status' {
    if ($null -eq $state) {
      Write-Output 'Dev instance: not running (no recorded state).'
      return
    }
    $alive = Test-InstanceAlive $state.pid
    $listening = [bool](Get-PortListener $state.port)
    Write-Output "Dev instance PID: $($state.pid) (alive: $alive)"
    Write-Output "Port: $($state.port) (listening: $listening)"
    Write-Output "URL: $($state.url)"
    Write-Output "DSH_HOME: $dshHome"
    if (-not $alive) { Write-Output 'Recorded state is stale; run Start to launch a fresh instance.' }
    return
  }

  'Stop' {
    if ($null -eq $state) {
      Write-Output 'Dev instance: not running (no recorded state).'
      return
    }
    if (Test-InstanceAlive $state.pid) {
      taskkill /F /T /PID $state.pid | Out-Null
      foreach ($attempt in 1..20) {
        if (-not (Get-PortListener $state.port)) { break }
        Start-Sleep -Milliseconds 250
      }
      if (Get-PortListener $state.port) {
        throw "Port $($state.port) is still bound after stopping PID $($state.pid); check the listener before starting again."
      }
      Write-Output "Stopped dev instance PID $($state.pid) and its child processes."
    } else {
      Write-Output "Recorded dev instance PID $($state.pid) was not running."
    }
    Remove-Item -LiteralPath $stateFile -Force
    return
  }

  'Start' {
    if ($null -ne $state -and (Test-InstanceAlive $state.pid)) {
      if (Get-PortListener $state.port) {
        if ($Patch.Count -gt 0 -and ($Patch -join "`n") -ne (@($state.patches) -join "`n")) {
          throw 'The running instance uses different patches; stop it before changing startup overlays.'
        }
        Write-Output "Dev instance already running: PID $($state.pid), port $($state.port)."
        Write-Output "URL: $($state.url)"
        Write-Output "DSH_HOME: $dshHome"
        return
      }
      throw "Recorded PID $($state.pid) is alive but port $($state.port) is not listening; run Stop first, then Start again."
    }
    Remove-Item -LiteralPath $stateFile -Force -ErrorAction SilentlyContinue

    $profilePackage = Join-Path $dshHome 'profiles\web\package.json'
    if (-not (Test-Path -LiteralPath $profilePackage)) {
      throw 'No installed Web profile found in .dsh-local; run plugins\install.ps1 first.'
    }
    $existing = Get-PortListener $Port
    if ($existing) {
      throw "Port $Port is already in use by PID $($existing[0].OwningProcess); pass another -Port or stop that process first."
    }

    $previousDshHome = $env:DSH_HOME
    $previousPath = $env:PATH
    $previousOldaaiDataDir = $env:OLDAAI_DATA_DIR
    try {
      $env:DSH_HOME = $dshHome
      $env:PATH = (Join-Path $repository 'node_modules\.bin') + [IO.Path]::PathSeparator + $previousPath
      # Keep @oldaai/dsh-content-studio data inside this home; the machine-wide
      # value belongs to the installed instance and is outside this sandbox.
      $env:OLDAAI_DATA_DIR = Join-Path $dshHome 'oldaai-data'
      $pnpm = Join-Path $repository 'node_modules\.bin\pnpm.CMD'
      $launchArguments = @('dsh', 'web')
      foreach ($overlayPath in $Patch) {
        $overlayFile = Get-Item -LiteralPath $overlayPath -ErrorAction Stop
        if ($overlayFile.PSIsContainer) { throw "Patch must be a file: $overlayPath" }
        $launchArguments += @('--patch', ('"{0}"' -f $overlayFile.FullName))
      }
      $launchArguments += @('--port', "$Port", '--no-open')
      $process = Start-Process -FilePath $pnpm `
        -ArgumentList $launchArguments `
        -WorkingDirectory $repository `
        -WindowStyle Hidden `
        -PassThru `
        -RedirectStandardOutput $logFile `
        -RedirectStandardError $errorLogFile

      $url = $null
      foreach ($attempt in 1..360) {
        Start-Sleep -Milliseconds 500
        if ($process.HasExited) {
          $tail = @()
          $tail += (Read-SharedLog $logFile) -split "`r?`n" | Select-Object -Last 15
          $tail += (Read-SharedLog $errorLogFile) -split "`r?`n" | Select-Object -Last 15
          throw "dsh web exited with code $($process.ExitCode) during startup:`n$($tail -join "`n")"
        }
        $match = [regex]::Match((Read-SharedLog $logFile), '^dsh web: (https?://\S+)', 'Multiline')
        if ($match.Success) {
          $url = $match.Groups[1].Value
          break
        }
      }
      if (-not $url) {
        taskkill /F /T /PID $process.Id | Out-Null
        throw "Timed out waiting for the dev instance URL; inspect $logFile and $errorLogFile."
      }

      $record = [ordered]@{
        pid = $process.Id
        port = $Port
        url = $url
        dshHome = $dshHome
        startedAt = (Get-Date -Format 'o')
        patches = $Patch
      }
      Set-Content -LiteralPath $stateFile -Value ($record | ConvertTo-Json) -Encoding utf8
      Write-Output "Dev instance started: PID $($process.Id), port $Port."
      Write-Output "URL: $url"
      Write-Output "DSH_HOME: $dshHome"
      Write-Output "Log: $logFile"
    } finally {
      $env:DSH_HOME = $previousDshHome
      $env:PATH = $previousPath
      $env:OLDAAI_DATA_DIR = $previousOldaaiDataDir
    }
  }
}
