# Start Vite dev server with an in-process ExecutionPolicy bypass for this PowerShell session.
# Run this from a PowerShell prompt (if your policy allows running local scripts), or run the batch wrapper start-dev.bat instead.

# Start a new PowerShell process with Bypass to run npm so we don't alter machine policy.
Start-Process -FilePath pwsh -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-Command','npm run dev' -NoNewWindow -WorkingDirectory (Get-Location)

# If you're using Windows PowerShell (v5.1) rather than PowerShell Core (pwsh), uncomment the line below and comment the Start-Process line above:
# Start-Process -FilePath powershell -ArgumentList '-NoProfile','-ExecutionPolicy','Bypass','-Command','npm run dev' -NoNewWindow -WorkingDirectory (Get-Location)
