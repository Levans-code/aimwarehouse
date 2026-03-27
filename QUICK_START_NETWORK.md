# 🚀 Quick Start: Network Deployment

## Step-by-Step Guide to Get AIM Warehouse Running on Your Network

---

## ⚡ Option 1: Automated Setup (Recommended)

### 1️⃣ Configure Firewall (Run Once)
```powershell
# Right-click PowerShell → "Run as Administrator"
.\setup-windows-firewall.ps1
```

**What this does:**
- ✅ Creates Windows Firewall rules for ports 8080 and 5173
- ✅ Allows inbound connections from local network
- ✅ Verifies rules are created correctly

### 2️⃣ Start the Application
```powershell
# Regular PowerShell (no admin needed)
.\start-local-network.ps1
```

**What this does:**
- ✅ Starts Laravel on 0.0.0.0:8080
- ✅ Starts Queue Worker for background jobs
- ✅ Starts Vite dev server with HMR
- ✅ Shows access URL: http://192.168.1.16:8080

### 3️⃣ Access from Any Device
Open browser on any device in your network:
```
http://192.168.1.16:8080
```

**That's it!** 🎉

---

## 🛠️ Option 2: Manual Setup

### Terminal 1: Laravel Server
```powershell
php artisan serve --host=0.0.0.0 --port=8080
```

### Terminal 2: Queue Worker
```powershell
php artisan queue:work --tries=3
```

### Terminal 3: Vite Dev Server
```powershell
npm run dev
```

---

## 🛡️ Sophos Firewall Configuration

### If You Have Sophos XG/UTM on Network Gateway:

1. **Login to Sophos Admin Panel**
   - URL: `https://<sophos-ip>:4444` or `https://<sophos-ip>`
   - Use admin credentials

2. **Create Firewall Rule**
   - Navigate: **Rules and Policies** → **Firewall Rules** (or **Protect** → **Firewall**)
   - Click **Add Firewall Rule**
   
3. **Configure Rule**
   ```
   Rule Name: AIM Warehouse Access
   Source Zone: LAN
   Source Networks: Any (or specific subnet)
   Destination Zone: LAN  
   Destination: 192.168.1.16
   Services: HTTP (Custom TCP/8080)
   Action: Accept
   Log: Enabled
   ```

4. **Create Custom Service (if needed)**
   - Navigate: **Definitions** → **Services**
   - Name: Laravel-8080
   - Protocol: TCP
   - Destination Port: 8080

5. **Apply Changes**

### If You Have Sophos Endpoint Protection Only:

No additional configuration needed! Sophos Endpoint typically doesn't block local network traffic.

If you have issues:
1. Open **Sophos Central**
2. Go to **Web Protection**
3. Add exception: `http://192.168.1.16:8080`

---

## 🧪 Testing

### From This Laptop
```powershell
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080
```

Expected: `TcpTestSucceeded : True`

### From Another Device

**Browser Test:**
```
http://192.168.1.16:8080
```

**Command Line Test (Windows):**
```powershell
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080
```

**Command Line Test (Mac/Linux):**
```bash
nc -zv 192.168.1.16 8080
```

---

## 📱 Accessing from Mobile

1. Connect phone to same Wi-Fi network
2. Open browser (Safari/Chrome)
3. Navigate to: `http://192.168.1.16:8080`
4. Optional: Add to home screen for quick access

---

## 🔧 Troubleshooting

### Problem: Can't access from other devices

**Solution 1: Check if server is listening**
```powershell
netstat -ano | findstr ":8080"
```
Should show `0.0.0.0:8080` (not `127.0.0.1:8080`)

**Solution 2: Restart with correct host**
```powershell
php artisan serve --host=0.0.0.0 --port=8080
```

### Problem: Firewall blocking

**Check firewall rules:**
```powershell
Get-NetFirewallRule -DisplayName "*AIM Warehouse*"
```

**Re-run setup script:**
```powershell
# As Administrator
.\setup-windows-firewall.ps1
```

### Problem: Network profile is "Public"

**Change to Private:**
```powershell
Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private
```

### Problem: Assets not loading

**Build production assets:**
```powershell
npm run build
```

Then restart Laravel server.

---

## 🎯 Quick Commands Reference

```powershell
# Start everything
.\start-local-network.ps1

# Stop everything (Ctrl+C then):
Get-Job | Stop-Job; Get-Job | Remove-Job

# Check what's running
Get-Job

# View logs
Get-Content storage\logs\laravel.log -Tail 50 -Wait

# Test connection
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080

# Clear caches
php artisan optimize:clear

# View routes
php artisan route:list

# Access database
php artisan tinker
```

---

## 📚 Full Documentation

For comprehensive information, see:
- **[NETWORK_ACCESS_SETUP.md](NETWORK_ACCESS_SETUP.md)** - Complete network setup guide
- **[PROJECT_REVIEW.md](PROJECT_REVIEW.md)** - Full project review
- **[README.md](README.md)** - Project overview

---

## 🆘 Need Help?

1. Check [NETWORK_ACCESS_SETUP.md](NETWORK_ACCESS_SETUP.md) for detailed troubleshooting
2. View logs: `storage\logs\laravel.log`
3. Check Laravel status: `php artisan about`
4. Verify database: `php artisan migrate:status`

---

**Your IP:** 192.168.1.16  
**Port:** 8080  
**URL:** http://192.168.1.16:8080

**Status:** ✅ Ready to deploy!
