# Setup Windows Firewall for AIM Warehouse
# Run this script as Administrator

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "❌ ERROR: This script must be run as Administrator" -ForegroundColor Red
    Write-Host ""
    Write-Host "Right-click PowerShell and select 'Run as Administrator', then run:" -ForegroundColor Yellow
    Write-Host "   .\setup-windows-firewall.ps1" -ForegroundColor Cyan
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "🔥 Windows Firewall Setup for AIM Warehouse" -ForegroundColor Cyan
Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""

# Function to create or update firewall rule
function Set-FirewallRule {
    param(
        [string]$DisplayName,
        [int]$Port,
        [string]$Description
    )
    
    # Check if rule already exists
    $existingRule = Get-NetFirewallRule -DisplayName $DisplayName -ErrorAction SilentlyContinue
    
    if ($existingRule) {
        Write-Host "⚠️  Rule '$DisplayName' already exists. Updating..." -ForegroundColor Yellow
        Remove-NetFirewallRule -DisplayName $DisplayName -ErrorAction SilentlyContinue
    }
    
    # Create new rule
    try {
        New-NetFirewallRule -DisplayName $DisplayName `
            -Description $Description `
            -Direction Inbound `
            -Protocol TCP `
            -LocalPort $Port `
            -Action Allow `
            -Profile Domain,Private `
            -Enabled True `
            -ErrorAction Stop | Out-Null
        
        Write-Host "✅ Created rule: $DisplayName (Port $Port)" -ForegroundColor Green
        return $true
    } catch {
        Write-Host "❌ Failed to create rule: $DisplayName" -ForegroundColor Red
        Write-Host "   Error: $_" -ForegroundColor Red
        return $false
    }
}

# Create firewall rules
Write-Host "📋 Creating firewall rules..." -ForegroundColor Yellow
Write-Host ""

$success = $true

# Rule 1: Laravel Server (Port 8080)
$success = $success -and (Set-FirewallRule `
    -DisplayName "AIM Warehouse - Laravel Server" `
    -Port 8080 `
    -Description "Allow inbound connections to AIM Warehouse Laravel application on port 8080")

# Rule 2: Vite Dev Server (Port 5173) - Optional, for development with HMR
$success = $success -and (Set-FirewallRule `
    -DisplayName "AIM Warehouse - Vite HMR" `
    -Port 5173 `
    -Description "Allow inbound connections to Vite dev server for Hot Module Replacement (HMR)")

# Optional: HTTPS port if using SSL
$httpsResponse = Read-Host "`nWould you like to add HTTPS support (port 8443)? (y/n)"
if ($httpsResponse -eq "y") {
    $success = $success -and (Set-FirewallRule `
        -DisplayName "AIM Warehouse - HTTPS" `
        -Port 8443 `
        -Description "Allow inbound HTTPS connections to AIM Warehouse on port 8443")
}

Write-Host ""
Write-Host "=" * 60 -ForegroundColor Gray

if ($success) {
    Write-Host "✅ All firewall rules created successfully!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some firewall rules failed to create" -ForegroundColor Yellow
    Write-Host "   Check the errors above" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📋 Verifying rules..." -ForegroundColor Yellow
Write-Host ""

# Display created rules
$rules = Get-NetFirewallRule -DisplayName "AIM Warehouse*" | 
    Select-Object DisplayName, Enabled, Direction, Action |
    Format-Table -AutoSize

$rules | Out-String | Write-Host

Write-Host "=" * 60 -ForegroundColor Gray
Write-Host ""
Write-Host "🌐 Network Configuration:" -ForegroundColor Cyan
Write-Host "   Your IP: 192.168.1.16" -ForegroundColor White
Write-Host "   Allowed Ports: 8080 (HTTP), 5173 (Vite HMR)" -ForegroundColor White

if ($httpsResponse -eq "y") {
    Write-Host "   HTTPS Port: 8443" -ForegroundColor White
}

Write-Host ""
Write-Host "🧪 Testing firewall configuration..." -ForegroundColor Yellow

# Test if ports are now open
$testResult = Test-NetConnection -ComputerName 127.0.0.1 -Port 8080 -WarningAction SilentlyContinue -InformationLevel Quiet

Write-Host ""
Write-Host "✅ Firewall setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Next steps:" -ForegroundColor Yellow
Write-Host "   1. Run: .\start-local-network.ps1" -ForegroundColor White
Write-Host "   2. Access from any device: http://192.168.1.16:8080" -ForegroundColor White
Write-Host "   3. If using Sophos, see NETWORK_ACCESS_SETUP.md for configuration" -ForegroundColor White
Write-Host ""
Write-Host "🔍 To view all rules:" -ForegroundColor Yellow
Write-Host "   Get-NetFirewallRule -DisplayName 'AIM Warehouse*' | Format-Table" -ForegroundColor White
Write-Host ""
Write-Host "🗑️  To remove rules:" -ForegroundColor Yellow
Write-Host "   Get-NetFirewallRule -DisplayName 'AIM Warehouse*' | Remove-NetFirewallRule" -ForegroundColor White
Write-Host ""

Read-Host "Press Enter to exit"
