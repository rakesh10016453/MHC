param(
    [int]$BackendPort = 5000,
    [int]$FrontendPort = 5174
)

$ErrorActionPreference = "Stop"

function Get-FreePort {
    param(
        [int]$PreferredPort,
        [int[]]$ReservedPorts = @()
    )

    $lastPort = [Math]::Min(65535, $PreferredPort + 100)

    for ($port = $PreferredPort; $port -le $lastPort; $port++) {
        if ($ReservedPorts -contains $port) {
            continue
        }

        $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Any, $port)
        try {
            $listener.Start()
            $listener.Stop()
            return $port
        }
        catch {
            try {
                $listener.Stop()
            }
            catch {}
        }
    }

    throw "No available port found from $PreferredPort to $lastPort."
}

function Test-HttpOk {
    param([string]$Url)

    try {
        $response = Invoke-WebRequest -UseBasicParsing -Uri $Url -TimeoutSec 5
        return $response.StatusCode -ge 200 -and $response.StatusCode -lt 500
    }
    catch {
        return $false
    }
}

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendDir = Join-Path $root "MHC_Backend"
$frontendDir = Join-Path $root "MHC_Frontend"
$pythonExe = Join-Path $backendDir "venv\Scripts\python.exe"

if (-not (Test-Path -LiteralPath $pythonExe)) {
    $pythonExe = "python"
}

$webPort = Get-FreePort -PreferredPort $FrontendPort
$reservedPorts = @($webPort)
$backendProcess = $null
$apiPort = $BackendPort

for ($attempt = 0; $attempt -lt 100; $attempt++) {
    $apiPort = Get-FreePort -PreferredPort ($BackendPort + $attempt) -ReservedPorts $reservedPorts
    $reservedPorts += $apiPort

    $env:PORT = "$apiPort"
    $env:FRONTEND_URL = "http://localhost:$webPort"
    $backendProcess = Start-Process -FilePath $pythonExe `
        -ArgumentList @("-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "$apiPort", "--log-level", "info") `
        -WorkingDirectory $backendDir `
        -WindowStyle Hidden `
        -PassThru

    Start-Sleep -Seconds 2
    if (-not $backendProcess.HasExited -and (Test-HttpOk -Url "http://localhost:$apiPort/api/health")) {
        break
    }

    if (-not $backendProcess.HasExited) {
        Stop-Process -Id $backendProcess.Id -Force
    }

    $backendProcess = $null
}

if ($null -eq $backendProcess) {
    throw "Backend did not start on any available port."
}

$env:PORT = "$webPort"
$env:API_HOST = "localhost"
$env:API_PORT = "$apiPort"
$frontendProcess = Start-Process -FilePath "node" `
    -ArgumentList @("start.mjs") `
    -WorkingDirectory $frontendDir `
    -WindowStyle Hidden `
    -PassThru

Start-Sleep -Seconds 1
if ($frontendProcess.HasExited) {
    throw "Frontend did not start on port $webPort."
}

Write-Host "MHC Dashboard started."
Write-Host "Frontend: http://localhost:$webPort/"
Write-Host "API:      http://localhost:$apiPort/api"
