param(
    [switch]$Install
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

# Prefer Windows Python.org installs (MSYS/Cygwin "python" often has no pip).
$candidates = @(
    "$env:LOCALAPPDATA\Programs\Python\Python313\python.exe",
    "$env:LOCALAPPDATA\Programs\Python\Python312\python.exe",
    "$env:LOCALAPPDATA\Programs\Python\Python311\python.exe"
)
$py = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $py) {
    Write-Host "No Python found under $env:LOCALAPPDATA\Programs\Python\Python3xx" -ForegroundColor Red
    Write-Host "Install Python from https://www.python.org/downloads/ (check 'Add to PATH') or run this repo from a shell where 'python -m pip' works." -ForegroundColor Yellow
    exit 1
}

Write-Host "Using: $py" -ForegroundColor Cyan

if ($Install) {
    & $py -m pip install -r requirements.txt
}

& $py app.py
