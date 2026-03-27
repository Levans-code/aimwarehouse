# 🌐 Network Access Setup Guide

## 📋 Project Overview

**AIM Warehouse Inventory Management System**
- **Type:** Laravel 12 + Inertia.js + React
- **Features:** Inventory Management, Transaction Tracking, Purchase Orders, Delivery Monitoring
- **Current Status:** ✅ Fully Operational (Local)
- **Your Laptop IP:** `192.168.1.16`
- **Network Interface:** Wi-Fi

---

## 🎯 Network Access Goals

1. ✅ Make app accessible via `http://192.168.1.16:8080` on local network
2. ✅ Configure Windows Firewall to allow connections
3. ✅ Setup Sophos Firewall rules (if applicable)
4. ✅ Enable HTTPS with self-signed certificate (optional)

---

## 🚀 Quick Start: Run Locally on Network

### Step 1: Configure Laravel for Network Access

Your `.env` file is already configured:
```env
APP_URL=http://192.168.1.16:8080
ASSET_URL=http://192.168.1.16:8080
```

✅ **Status:** Already configured!

### Step 2: Start the Application

Run the provided PowerShell script:
```powershell
.\start-local-network.ps1
```

This will:
- Start Laravel server on `0.0.0.0:8080` (accessible from network)
- Start queue worker for background jobs
- Start Vite dev server with HMR

**Alternative: Run individual commands**
```powershell
# Terminal 1: Laravel Server
php artisan serve --host=0.0.0.0 --port=8080

# Terminal 2: Queue Worker
php artisan queue:work --tries=3

# Terminal 3: Vite Dev Server
npm run dev
```

### Step 3: Access from Other Devices

Open browser on any device in the network:
```
http://192.168.1.16:8080
```

---

## 🔥 Windows Firewall Configuration

### Option 1: Use Provided Script (Administrator Required)
```powershell
# Run as Administrator
.\setup-windows-firewall.ps1
```

### Option 2: Manual Configuration

**Using PowerShell (Administrator):**
```powershell
# Allow inbound traffic on port 8080
New-NetFirewallRule -DisplayName "AIM Warehouse - Laravel" `
    -Direction Inbound `
    -Protocol TCP `
    -LocalPort 8080 `
    -Action Allow `
    -Profile Domain,Private `
    -Enabled True

# Allow Vite HMR port (optional, for development)
New-NetFirewallRule -DisplayName "AIM Warehouse - Vite HMR" `
    -Direction Inbound `
    -Protocol TCP `
    -LocalPort 5173 `
    -Action Allow `
    -Profile Domain,Private `
    -Enabled True
```

**Using GUI:**
1. Open `wf.msc` (Windows Defender Firewall with Advanced Security)
2. Click **Inbound Rules** → **New Rule**
3. Rule Type: **Port**
4. Protocol: **TCP**, Port: **8080**
5. Action: **Allow the connection**
6. Profile: Check **Domain** and **Private**
7. Name: **AIM Warehouse - Laravel**
8. Click **Finish**

### Verify Firewall Rules
```powershell
Get-NetFirewallRule -DisplayName "*AIM Warehouse*" | Format-Table DisplayName, Enabled, Direction, Action
```

---

## 🛡️ Sophos Firewall Configuration

### Understanding Sophos Setup

**Sophos Firewall Deployment Scenarios:**

#### Scenario 1: Sophos XG/XGS on Network Gateway
If Sophos is your network gateway/router:

1. **Access Sophos Admin Panel**
   - Usually at: `https://<sophos-ip>:4444` or `https://<sophos-ip>:443`
   - Login with admin credentials

2. **Navigate to Firewall Rules**
   - Go to: **Rules and Policies** → **Firewall Rules**
   - Or: **Protect** → **Firewall** (newer versions)

3. **Create New Rule**
   - **Rule Name:** AIM Warehouse Access
   - **Source Zone:** LAN
   - **Source Networks:** Any (or specific internal subnet)
   - **Destination Zone:** LAN
   - **Destination:** 192.168.1.16
   - **Services:** HTTP (TCP/8080) - Create custom service
   - **Action:** Accept
   - **Log:** Enable (for monitoring)

4. **Create Custom Service (if needed)**
   - Go to: **Definitions** → **Services**
   - Click **Add**
   - **Name:** Laravel-8080
   - **Protocol:** TCP
   - **Source Port:** 1-65535
   - **Destination Port:** 8080

#### Scenario 2: Sophos Endpoint Protection on This Laptop
If Sophos is only endpoint protection:

1. **Open Sophos Central/Endpoint**
   - System tray icon → **Open Sophos Central**

2. **Configure Application Control**
   - Go to **Configure** → **Web Protection**
   - Add exception for: `http://192.168.1.16:8080`

3. **Allow Laravel/PHP in Firewall**
   - Sophos usually doesn't block outbound local network traffic
   - If blocked, add `php.exe` to allowed applications

#### Scenario 3: Sophos UTM (Unified Threat Management)

1. **Access UTM WebAdmin**
   - Navigate to: **Network Protection** → **Firewall**
   - Click **New Firewall Rule**

2. **Configure Rule**
   - **Sources:** Internal Network (LAN)
   - **Services:** HTTP (Custom port 8080)
   - **Destinations:** 192.168.1.16
   - **Action:** Allow
   - Enable **Log traffic**

### Quick Sophos Checklist

- [ ] Determine Sophos deployment type (Gateway vs Endpoint)
- [ ] Access admin panel (or endpoint GUI)
- [ ] Create/verify firewall rule allowing TCP/8080
- [ ] Add source network (LAN) to destination (192.168.1.16)
- [ ] Test connectivity from another device
- [ ] Monitor logs for blocked connections

### Sophos CLI Commands (For XG/UTM)

If you have SSH/console access:
```bash
# View firewall rules
system firewall-rule show

# Check if port 8080 is blocked
system firewall-rule show | grep 8080

# View live connection logs
tail -f /log/firewall.log
```

---

## 🧪 Testing Network Access

### From This Laptop
```powershell
# Test if server is listening
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080
```

Expected output:
```
TcpTestSucceeded : True
```

### From Another Device on Network

**Windows PC:**
```powershell
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080
```

**Mac/Linux:**
```bash
nc -zv 192.168.1.16 8080
# or
telnet 192.168.1.16 8080
```

**Using Browser:**
1. Open: `http://192.168.1.16:8080`
2. Should see login/dashboard page

**Using curl:**
```bash
curl -I http://192.168.1.16:8080
```

Should return `HTTP/1.1 200 OK` or `302 Redirect`

---

## 🔍 Troubleshooting

### Issue 1: Cannot Access from Other Devices

**Check Laravel Server Binding:**
```powershell
# Ensure server is bound to 0.0.0.0, not 127.0.0.1
netstat -ano | findstr ":8080"
```

Should show: `0.0.0.0:8080` (not `127.0.0.1:8080`)

**Solution:** Restart with:
```powershell
php artisan serve --host=0.0.0.0 --port=8080
```

### Issue 2: Firewall Blocking Connections

**Test firewall:**
```powershell
# Check if port is open
Test-NetConnection -ComputerName 192.168.1.16 -Port 8080
```

**If TcpTestSucceeded: False**
- Run firewall setup script as Administrator
- Check Sophos rules
- Verify network profile is "Private" not "Public"

**Change network to Private:**
```powershell
Get-NetConnectionProfile
Set-NetConnectionProfile -InterfaceAlias "Wi-Fi" -NetworkCategory Private
```

### Issue 3: Assets Not Loading (CSS/JS)

**Symptoms:** Page loads but no styling/functionality

**Solution 1:** Ensure Vite is running
```powershell
npm run dev
```

**Solution 2:** Build assets for production
```powershell
npm run build
```

Then restart Laravel server.

### Issue 4: CORS Issues

If you get CORS errors, add to `config/cors.php`:
```php
'allowed_origins' => [
    'http://192.168.1.16:8080',
    'http://localhost:8080',
],
```

### Issue 5: Session/CSRF Token Mismatch

Update `.env`:
```env
SESSION_DOMAIN=192.168.1.16
SESSION_SECURE_COOKIE=false
```

Then clear cache:
```powershell
php artisan config:clear
php artisan cache:clear
```

---

## 🔒 Security Considerations

### For Development (Current Setup)
✅ **Good for:**
- Internal network testing
- Team development
- Local demonstrations

⚠️ **Not recommended for:**
- Public internet access
- Production use
- Sensitive data without HTTPS

### Hardening for Production

1. **Enable HTTPS**
   - Generate SSL certificate
   - Configure Laravel to use HTTPS
   - Force HTTPS in middleware

2. **Restrict Access**
   - Limit firewall rules to specific IPs
   - Use VPN for remote access
   - Implement authentication

3. **Environment Security**
   ```env
   APP_ENV=production
   APP_DEBUG=false
   ```

---

## 📱 Mobile Device Access

### iOS/Android
1. Connect to same Wi-Fi network
2. Open browser
3. Navigate to: `http://192.168.1.16:8080`

### Save to Home Screen
**iOS:**
1. Open in Safari
2. Tap share icon
3. "Add to Home Screen"

**Android:**
1. Open in Chrome
2. Menu → "Add to Home Screen"

---

## 🎓 Advanced: HTTPS Setup (Optional)

### Generate Self-Signed Certificate

```powershell
# Create certificate directory
New-Item -ItemType Directory -Force -Path ".\storage\ssl"

# Generate certificate (requires OpenSSL)
openssl req -x509 -nodes -days 365 -newkey rsa:2048 `
    -keyout .\storage\ssl\server.key `
    -out .\storage\ssl\server.crt `
    -subj "/CN=192.168.1.16"
```

### Run Laravel with HTTPS

```powershell
php artisan serve --host=0.0.0.0 --port=8443 `
    --ssl-cert=.\storage\ssl\server.crt `
    --ssl-key=.\storage\ssl\server.key
```

### Update Firewall for HTTPS

```powershell
New-NetFirewallRule -DisplayName "AIM Warehouse - HTTPS" `
    -Direction Inbound `
    -Protocol TCP `
    -LocalPort 8443 `
    -Action Allow
```

Access via: `https://192.168.1.16:8443`

Note: Browser will show security warning (expected for self-signed cert)

---

## 📊 Monitoring & Logs

### Laravel Logs
```powershell
Get-Content storage\logs\laravel.log -Tail 50 -Wait
```

### Real-time Request Monitoring
```powershell
php artisan pail
```

### Network Connection Monitoring
```powershell
# Watch active connections to port 8080
netstat -ano | findstr ":8080"
```

---

## 🎯 Next Steps

1. ✅ Run `.\start-local-network.ps1`
2. ✅ Configure Windows Firewall (Administrator)
3. ✅ Configure Sophos (if applicable)
4. ✅ Test access from another device
5. ✅ Share `http://192.168.1.16:8080` with team

---

## 📞 Quick Reference

| Component | Address/Port | Status |
|-----------|-------------|---------|
| **Laravel App** | http://192.168.1.16:8080 | 🟢 Ready |
| **Vite HMR** | http://192.168.1.16:5173 | 🟢 Dev Mode |
| **Database** | SQLite (local) | 🟢 Configured |
| **Queue Worker** | Background Process | 🟢 Required |

**Default Login** (if seeded):
- Check database or use Laravel Fortify registration

---

## 🆘 Support Commands

```powershell
# Check Laravel status
php artisan about

# View routes
php artisan route:list

# Check database
php artisan db:show

# Clear all caches
php artisan optimize:clear

# Test database connection
php artisan migrate:status

# View queue jobs
php artisan queue:work --once
```

---

**Last Updated:** December 11, 2025  
**System Status:** 🟢 Ready for Network Deployment
