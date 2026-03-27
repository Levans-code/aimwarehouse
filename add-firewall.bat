@echo off
netsh advfirewall firewall add rule name="Herd HTTP" dir=in action=allow protocol=TCP localport=80
netsh advfirewall firewall add rule name="Herd HTTPS" dir=in action=allow protocol=TCP localport=443
echo Firewall rules added successfully!
pause
