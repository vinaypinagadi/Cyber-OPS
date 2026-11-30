# CyberOPS — Interactive Defense-First Cybersecurity Lab

<div align="center">

![CyberOPS Animated Banner](public/cyberops-animated-readme.svg)

[![Local First](https://img.shields.io/badge/Architecture-100%25_Local--First-06b6d4?style=for-the-badge&logo=offline&logoColor=white)](https://github.com)
[![Zero Login](https://img.shields.io/badge/Auth-Zero_Login_%2F_IndexedDB-10b981?style=for-the-badge&logo=databricks&logoColor=white)](https://github.com)
[![Curriculum](https://img.shields.io/badge/Curriculum-14_Modules_%2F_106_Lessons-3b82f6?style=for-the-badge&logo=book&logoColor=white)](https://github.com)
[![Cheat Sheets](https://img.shields.io/badge/Cheat_Sheets-31_Printable-f59e0b?style=for-the-badge&logo=gnubash&logoColor=white)](https://github.com)
[![Classroom LAN](https://img.shields.io/badge/Classroom-Offline_Wi--Fi_Ready-a855f7?style=for-the-badge&logo=wifi&logoColor=white)](https://github.com)

<p align="center">
  <b>A free, offline-capable, interactive cybersecurity learning platform inside Orbit Bank's simulated enterprise network.</b><br/>
  Featuring animated isometric packet flows, Attacker vs Defender perspectives, simulated SIEM telemetry, and live voice narration.
</p>

---

### ⚡ [Launch Interactive Auto-Playing Animated README](README.html) ⚡
> **Double-click `README.html` in your file manager or visit `http://localhost:3000/readme`!**<br/>
> Automatically steps topic-by-topic through all 14 modules with simulated terminal output, packet animations, sound effects, and Next/Previous navigation buttons.

---

</div>

## 📺 Animated Tour & Interactive README

This repository features a **self-contained, auto-playing animated presentation** that guides you through every single module and topic in the entire curriculum:

* 🖥️ **Standalone HTML (`README.html`)**: Double-click `README.html` from any folder. Works 100% offline without running any server or installing any package!
* 🌐 **In-App Tour Route (`/readme`)**: Run `npm run dev` and navigate to `http://localhost:3000/readme` or click **"Tour"** in the top navigation bar.

### 🎮 Autoplay & Interactive Controls

| Control | Action | Keyboard Shortcut |
| :--- | :--- | :---: |
| **Auto-Play** | Plays topic after topic automatically with a visual countdown timer bar | — |
| **`[ ◀ PREVIOUS ]`** | Jump back to the previous topic or module at any moment | <kbd>←</kbd> |
| **`[ ⏸ PAUSE / ▶ PLAY ]`** | Freeze the current topic to inspect terminal commands & logs, or resume | <kbd>Space</kbd> |
| **`[ NEXT ▶ ]`** | Skip immediately forward to the next topic or module | <kbd>→</kbd> |
| **Speed Selector** | Choose between `0.5x` (slow reading), `1.0x` (normal), `1.5x`, and `2.0x` | — |
| **Topic Scrubber** | Click any topic dot (`1` to `N`) in the current module to jump directly to it | — |
| **Module Tabs** | Instant access tabs to jump directly across all 14 curriculum tracks | <kbd>↑</kbd> / <kbd>↓</kbd> |
| **Voice Narration** | Native browser `SpeechSynthesis` reads mission concepts aloud | — |
| **Cyber SFX** | Web Audio API synthesizer generates futuristic terminal blips & audio cues | <kbd>M</kbd> |
| **Fullscreen** | Expand the interactive HUD into full presentation theater mode | <kbd>F</kbd> |

---

## 🛡️ Core Highlights

- **Zero-Login · Instant Persistence**: Students launch the app and learn immediately. Progress rings, quiz attempts, bookmarks, and player preferences persist locally in browser **`IndexedDB`** (export/import JSON anytime via `/progress`).
- **100% Offline & Local-First**: Zero external CDNs, tracking telemetry, or cloud database dependencies. The entire system can be broadcast to an entire classroom over an isolated Wi-Fi router via `npm run classroom`.
- **Interactive Isometric Scene Engine**: Every lesson features an interactive SVG isometric stage depicting realistic enterprise architectures (workstations, firewalls, reverse proxies, IAM providers, database clusters, and AI copilots).
- **Split Attacker & Defender Perspective**: Toggle between the adversary's offensive technique (mapped to **MITRE ATT&CK®**) and the Blue Team's defensive mitigation (mapped to **MITRE D3FEND™**).
- **Printable Cheat Sheets & Fast Search**: 31 comprehensive cheat sheets with one-click copyable bash commands, expected terminal outputs, and offline `MiniSearch` (`Ctrl + K`) covering 470+ glossary terms.

---

## 🗺️ Curriculum Matrix (14 Modules · 106 Lessons)

| # | Module | Lessons | Primary Focus & Topics Covered | Cheat Sheets |
| :-: | :--- | :-: | :--- | :--- |
| **01** | **Linux Fundamentals** | 10 | Filesystem layout, permissions, processes, `/var/log`, SSH keys, cron, systemd, and server hardening | `linux-filesystem-permissions`, `linux-processes-logs`, `linux-ssh-firewall` |
| **02** | **Networking Fundamentals** | 12 | OSI vs TCP/IP, CIDR subnetting, ARP, routing, TCP handshake, sockets, DNS, DHCP, NAT, and TLS handshake | `networking-basics`, `tcpip-and-dns`, `subnetting-cidr` |
| **03** | **Security Foundations** | 5 | CIA Triad, STRIDE threat modeling, risk scoring (Likelihood × Impact), Cyber Kill Chain, MITRE ATT&CK | `security-foundations`, `mitre-attack` |
| **04** | **Network & Identity Security** | 8 | Defender packet analysis, stateless/stateful firewalls, IDS/IPS, IAM least privilege, MFA, SSO/SAML, OAuth 2.0/OIDC, Kerberos | `firewalls`, `ids-and-ips`, `iam-and-oauth` |
| **05** | **The Tool Track** | 15 | Nmap scanning (3 scenarios), Burp Suite proxy & repeaters (3), Metasploit defense (3), Wireshark packet triage (3), Aircrack-ng Wi-Fi defense (3) | `nmap`, `burp-suite`, `metasploit`, `wireshark`, `aircrack-ng` |
| **06** | **Web & Application Security** | 8 | OWASP Top 10, broken access control, SQL injection, XSS vectors, CSRF & SSRF, session flaws, and secure coding | `owasp-top-10`, `sqli-and-xss-defences` |
| **07** | **Cloud Security** | 6 | Shared responsibility model, cloud misconfigurations, IAM policies, Secrets Manager & Key Vaults, Zero Trust, cloud logging | `cloud-security`, `cloud-iam-secrets` |
| **08** | **SOC Operations** | 6 | Centralized log ingestion, SIEM correlation rules, alert triage queues, Sigma detection engineering, SOAR playbooks, threat hunting | `soc-and-siem`, `sigma-detection-rules` |
| **09** | **Incident Response & Forensics** | 6 | PICERL incident response lifecycle, containment playbooks, forensic disk/memory triage, chain of custody, ransomware response, postmortems | `incident-response`, `forensics-triage` |
| **10** | **Vulnerability Mgmt & DevSecOps** | 6 | CVE / CVSS scoring, patch management, Software Bill of Materials (SBOM), software supply chain attacks, CI/CD security gates, secrets scanning | `devsecops`, `cvss-and-sboms` |
| **11** | **AI Security** | 5 | Direct/indirect prompt injection, AI agent & MCP tool scoping, training data leakage, LLM guardrails, AI threat modeling | `ai-security` |
| **12** | **Cryptography** | 8 | Symmetric AES, asymmetric RSA/ECC, hashing & salting (Argon2/bcrypt), digital signatures, PKI certificate chains, TLS 1.3, post-quantum crypto | `cryptography-openssl`, `tls-and-pki` |
| **13** | **Steganography** | 6 | Steganography vs cryptography, Least Significant Bit (LSB) image hiding, audio/video carriers, file-format slack space, network covert channels, steganalysis | `steganography` |
| **14** | **GRC (Governance, Risk & Compliance)** | 5 | NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover), ISO/IEC 27001 ISMS, GDPR & PCI DSS, risk registers, security audits & policies | `grc` |

---

## 🚀 Quick Start

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/your-org/cyberops.git
cd cyberops
npm install
```

### 2. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to explore the interactive courses, or visit [http://localhost:3000/readme](http://localhost:3000/readme) for the auto-playing animated tour!

### 3. Open the Standalone Animated README

Simply double-click:
```text
README.html
```
No internet or Node.js runtime required! It runs 100% in your local browser.

### 4. Broadcast Across Classroom Wi-Fi LAN

To host CyberOPS across a local classroom network with automatic LAN IP discovery and zero cloud dependencies:

```bash
npm run classroom
```
Students connect using their laptops or tablets at `http://<HOST-IP>:3000`.

---

## 🛠️ Verification & Quality Assurance

CyberOPS enforces rigorous Zod schema validation across all lessons, cheat sheets, and glossary items:

```bash
# Validate all 14 modules, 106 lessons, 31 cheat sheets, 478 glossary terms
npm run validate

# Type-check TypeScript definitions
npm run typecheck

# Run unit tests
npm run test:unit

# Run end-to-end Playwright tests
npm run test:e2e

# Rebuild the standalone animated README data & HTML
npm run readme:build
```

---

## 🏛️ Architecture & Technologies

```
CyberOPS Architecture
├── content/              # Zod-validated curriculum JSON schemas
│   ├── modules.json      # 14 core module definitions & syllabus
│   ├── lessons/          # 106 interactive lesson scenarios
│   ├── cheatsheets/      # 31 printable terminal cheat sheets
│   └── glossary.json     # 478 cybersecurity terms & definitions
├── src/
│   ├── app/              # Next.js App Router (/modules, /cheatsheets, /readme, /progress)
│   ├── components/       # Isometric SVG engine, PlayerControls, CaptionBar, QuizSection
│   └── lib/              # IndexedDB client, Web Speech API synthesizer, MiniSearch
├── public/
│   ├── readme.html       # Standalone auto-playing animated presentation
│   ├── readme-topics.json# Complete structured curriculum metadata
│   └── cyberops-animated-readme.svg # Pure CSS keyframe animated SVG hero banner
└── README.html           # Root standalone offline animated README
```

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, TailwindCSS, Framer Motion, Lucide Icons
- **Local Storage**: Native browser IndexedDB (zero account registration, exportable progress JSON)
- **Audio & Accessibility**: Native browser Web Speech API (`speechSynthesis`) with highlighted real-time captions and Web Audio synthesizer SFX
- **Search Engine**: MiniSearch client-side indexing with full-text instant fuzzy matching

---

## ⚖️ Ethics & Authorised Testing Notice

> **Educational & Defensive Purpose Only**  
> CyberOPS is built strictly for defensive cybersecurity education and defensive engineering. All simulated attack scenarios, commands, and packet traces are executed within Orbit Bank's synthetic, non-existent lab domain (`.orbitbank.lab`, `10.10.0.0/16`). Running reconnaissance or penetration tools against systems without explicit, written authorisation is illegal under the Computer Fraud and Abuse Act (CFAA) and international cyber laws.

---

<div align="center">
  <b>CyberOPS</b> • Powered by Beyond Binary • Built for the Defenders of Tomorrow.
</div>
