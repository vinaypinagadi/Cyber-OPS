# CyberOPS Classroom LAN Hosting Guide

Teachers can host CyberOPS directly from their laptop over a local classroom Wi-Fi network or lab Ethernet switch—even with **no internet access** and **zero student logins**.

## 1. Build & Start Classroom LAN Mode

On the instructor's computer:

```bash
npm install
npm run build
npm run classroom
```

`npm run classroom` binds Next.js to `0.0.0.0:3000` and prints the exact LAN address(es), for example:

```text
==================================================
 CyberOPS Classroom LAN Server (No Login · IndexedDB)
==================================================
 Local URL:     http://localhost:3000
 Student URL:   http://192.168.1.20:3000
==================================================
```

Share the **Student URL** (`http://192.168.1.20:3000`) on the whiteboard or projector. Students on the same Wi-Fi/subnet open it directly in their browser—no passwords or accounts required, and all progress saves directly in each student's **IndexedDB**.

## 2. Allow Port 3000 on Your Local Firewall

- **Windows (PowerShell as Administrator):**
  ```powershell
  New-NetFirewallRule -DisplayName "CyberOPS Classroom LAN" -Direction Inbound -Protocol TCP -LocalPort 3000 -Action Allow -Profile Private
  ```
- **Ubuntu / Debian (`ufw`):**
  ```bash
  sudo ufw allow 3000/tcp
  ```
- **macOS:** Allow incoming connections when prompted after starting `npm run classroom`.
