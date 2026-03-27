# Quick Fix: Add Firewall Rule for Port 3000
# Run this script as Administrator

Write-Host "Adding Windows Firewall rule for port 3000..." -ForegroundColor Cyan

try {
    # Remove old rule if exists
    Remove-NetFirewallRule -DisplayName "AIM Warehouse - Port 3000" -ErrorAction SilentlyContinue
    
    # Create new rule
    New-NetFirewallRule -DisplayName "AIM Warehouse - Port 3000" `
        -Description "Allow inbound connections to AIM Warehouse on port 3000" `
        -Direction Inbound `
        -Protocol TCP `
        -LocalPort 3000 `
        -Action Allow `
        -Profile Domain,Private `
        -Enabled True | Out-Null
    
    Write-Host "✅ Firewall rule added successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your application is now accessible at:" -ForegroundColor Yellow
    Write-Host "   http://192.168.1.16:3000" -ForegroundColor Green -BackgroundColor DarkGray
    Write-Host ""
    Write-Host "📝 Update your Sophos firewall rule:" -ForegroundColor Yellow
    Write-Host "   Change port from 8080 to 3000" -ForegroundColor White
    
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Make sure you're running PowerShell as Administrator" -ForegroundColor Yellow
}

Read-Host "Press Enter to exit"
