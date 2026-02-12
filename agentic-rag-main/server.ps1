# Server Setup and Start Script for Windows

Write-Host '=== Agentic RAG Server Setup ===' -ForegroundColor Cyan
Write-Host ''

# Check if Python is installed
if (Get-Command 'python' -ErrorAction SilentlyContinue) {
    Write-Host '✓ Python found' -ForegroundColor Green
    python --version
} else {
    Write-Host '✗ Python not found. Please install Python 3.8 or higher.' -ForegroundColor Red
    exit 1
}

# Create virtual environment if it doesn't exist
if (-Not (Test-Path 'venv')) {
    Write-Host ''
    Write-Host '[1/3] Creating virtual environment...' -ForegroundColor Yellow
    python -m venv venv
    Write-Host '✓ Virtual environment created' -ForegroundColor Green
} else {
    Write-Host ''
    Write-Host '[1/3] Virtual environment already exists' -ForegroundColor Green
}

# Activate virtual environment
Write-Host ''
Write-Host '[2/3] Activating virtual environment...' -ForegroundColor Yellow
. .\venv\Scripts\Activate.ps1

# Install/Update dependencies
Write-Host ''
Write-Host '[3/3] Installing dependencies...' -ForegroundColor Yellow
pip install --upgrade pip
pip install -r requirements.txt
Write-Host '✓ Dependencies installed' -ForegroundColor Green

# Start the server
Write-Host ''
Write-Host '=== Starting Server ===' -ForegroundColor Cyan
Write-Host 'Server will be available at: http://localhost:8000' -ForegroundColor Green
Write-Host 'API docs available at: http://localhost:8000/docs' -ForegroundColor Green
Write-Host ''
Write-Host 'Press Ctrl+C to stop the server' -ForegroundColor Yellow
Write-Host ''

uvicorn backend.main:app --reload
