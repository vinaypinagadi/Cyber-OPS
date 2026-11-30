import fs from 'node:fs';
import path from 'node:path';

const dataPath = path.join(process.cwd(), 'public', 'readme-topics.json');
if (!fs.existsSync(dataPath)) {
  console.error('readme-topics.json not found! Run generate-readme-data.ts first.');
  process.exit(1);
}

const rawData = fs.readFileSync(dataPath, 'utf-8');
const modulesData = JSON.parse(rawData);

const htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CyberOPS — Animated Interactive README & Curriculum Tour</title>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2306b6d4'><path d='M12 2L3 7v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-9-5z'/></svg>">
  <style>
    :root {
      --bg-dark: #060913;
      --bg-surface: #0b1120;
      --bg-card: #0f172a;
      --bg-card-hover: #1e293b;
      --border-cyan: #06b6d4;
      --border-subtle: #1e293b;
      --border-glow: rgba(6, 182, 212, 0.4);
      --text-main: #f8fafc;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --accent-cyan: #06b6d4;
      --accent-emerald: #10b981;
      --accent-amber: #f59e0b;
      --accent-red: #ef4444;
      --accent-purple: #a855f7;
      --font-mono: 'JetBrains Mono', 'Fira Code', 'Courier New', monospace;
      --font-sans: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background-color: var(--bg-dark);
      color: var(--text-main);
      font-family: var(--font-sans);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      overflow-x: hidden;
      line-height: 1.5;
      background-image: 
        radial-gradient(ellipse at 50% 0%, rgba(6, 182, 212, 0.12) 0%, transparent 60%),
        radial-gradient(circle at 100% 100%, rgba(16, 185, 129, 0.08) 0%, transparent 50%),
        linear-gradient(rgba(14, 26, 50, 0.4) 1px, transparent 1px),
        linear-gradient(90deg, rgba(14, 26, 50, 0.4) 1px, transparent 1px);
      background-size: 100% 100%, 100% 100%, 32px 32px, 32px 32px;
    }

    /* Top Timer Progress Bar */
    .top-progress-container {
      position: sticky;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: rgba(15, 23, 42, 0.8);
      z-index: 100;
    }
    .top-progress-bar {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #06b6d4, #10b981);
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.8);
      transition: width 0.1s linear;
    }

    /* Header Bar */
    header {
      background: rgba(11, 17, 32, 0.85);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border-subtle);
      padding: 12px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      z-index: 90;
    }

    .brand-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .shield-badge {
      width: 36px;
      height: 36px;
      background: rgba(6, 182, 212, 0.15);
      border: 1px solid var(--border-cyan);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 12px rgba(6, 182, 212, 0.3);
    }
    .brand-title {
      font-size: 1.25rem;
      font-weight: 800;
      letter-spacing: -0.5px;
      color: #fff;
    }
    .brand-title span {
      color: var(--accent-cyan);
    }
    .brand-badge {
      font-family: var(--font-mono);
      font-size: 10px;
      font-weight: 700;
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid var(--accent-emerald);
      color: #34d399;
      padding: 2px 8px;
      border-radius: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    /* Header Controls */
    .header-controls {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    .status-pill {
      font-family: var(--font-mono);
      font-size: 12px;
      padding: 6px 12px;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid var(--border-subtle);
    }
    .status-pill.playing {
      border-color: rgba(16, 185, 129, 0.5);
      color: #34d399;
    }
    .status-pill.paused {
      border-color: rgba(245, 158, 11, 0.5);
      color: #fbbf24;
    }
    .pulse-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
      animation: pulseAnim 1.4s infinite;
    }
    .status-pill.paused .pulse-dot {
      background: #f59e0b;
      box-shadow: 0 0 8px #f59e0b;
      animation: none;
    }

    @keyframes pulseAnim {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.85); }
    }

    .btn-toggle {
      background: rgba(30, 41, 59, 0.7);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      padding: 6px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-family: var(--font-mono);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
    }
    .btn-toggle:hover {
      background: rgba(6, 182, 212, 0.15);
      border-color: var(--accent-cyan);
      color: #fff;
    }
    .btn-toggle.active {
      background: rgba(6, 182, 212, 0.2);
      border-color: var(--accent-cyan);
      color: #38bdf8;
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.25);
    }

    .speed-select {
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      padding: 4px 8px;
      border-radius: 6px;
      font-size: 12px;
      font-family: var(--font-mono);
      cursor: pointer;
      outline: none;
    }
    .speed-select:focus {
      border-color: var(--accent-cyan);
    }

    /* Module Navigation Bar */
    .module-nav-bar {
      background: rgba(15, 23, 42, 0.6);
      border-bottom: 1px solid rgba(30, 41, 59, 0.8);
      padding: 8px 24px;
      display: flex;
      align-items: center;
      gap: 8px;
      overflow-x: auto;
      white-space: nowrap;
      scrollbar-width: thin;
      scrollbar-color: var(--border-cyan) transparent;
    }
    .module-nav-bar::-webkit-scrollbar {
      height: 4px;
    }
    .module-nav-bar::-webkit-scrollbar-thumb {
      background: var(--accent-cyan);
      border-radius: 2px;
    }
    .module-tab {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-muted);
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .module-tab:hover {
      color: #fff;
      background: rgba(30, 41, 59, 0.6);
    }
    .module-tab.active {
      color: #38bdf8;
      background: rgba(6, 182, 212, 0.12);
      border-color: rgba(6, 182, 212, 0.4);
      box-shadow: 0 0 12px rgba(6, 182, 212, 0.15);
    }
    .module-tab .num {
      font-family: var(--font-mono);
      font-size: 10px;
      background: rgba(148, 163, 184, 0.15);
      padding: 1px 6px;
      border-radius: 4px;
    }
    .module-tab.active .num {
      background: rgba(6, 182, 212, 0.25);
      color: #38bdf8;
    }

    /* Main Showcase Stage */
    main {
      flex: 1;
      max-width: 1400px;
      margin: 0 auto;
      width: 100%;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    /* Breadcrumbs & Module Overview */
    .stage-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: rgba(15, 23, 42, 0.7);
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      padding: 14px 20px;
    }
    .breadcrumbs {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-family: var(--font-mono);
      font-size: 12px;
    }
    .bc-mod {
      color: var(--accent-cyan);
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .bc-sep {
      color: var(--text-dim);
    }
    .bc-topic {
      color: #fff;
      font-weight: 600;
    }
    .scenario-pill {
      font-family: var(--font-mono);
      font-size: 11px;
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid rgba(148, 163, 184, 0.2);
      color: var(--text-muted);
      padding: 4px 10px;
      border-radius: 6px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .scenario-pill .pulse-green {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #10b981;
    }

    /* Two-Column Showcase Layout */
    .showcase-grid {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 20px;
    }
    @media (max-width: 1024px) {
      .showcase-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Left Card: Intel & Mitigations */
    .card-intel {
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 18px;
      position: relative;
      overflow: hidden;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    }
    .card-intel::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, var(--accent-cyan), transparent);
    }

    .topic-meta-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .level-badge {
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      padding: 2px 8px;
      border-radius: 4px;
      background: rgba(59, 130, 246, 0.15);
      border: 1px solid rgba(59, 130, 246, 0.4);
      color: #60a5fa;
    }

    .topic-title {
      font-size: 1.6rem;
      font-weight: 800;
      color: #fff;
      line-height: 1.25;
      letter-spacing: -0.5px;
    }

    .concept-box {
      font-size: 0.95rem;
      color: #cbd5e1;
      line-height: 1.6;
      background: rgba(30, 41, 59, 0.4);
      border-left: 3px solid var(--accent-cyan);
      padding: 12px 16px;
      border-radius: 0 8px 8px 0;
    }

    /* Attack vs Defence Split Boxes */
    .sec-split {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }
    @media (max-width: 640px) {
      .sec-split {
        grid-template-columns: 1fr;
      }
    }

    .box-attack {
      background: rgba(239, 68, 68, 0.06);
      border: 1px solid rgba(239, 68, 68, 0.3);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .box-attack .box-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      color: #f87171;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .mitre-pill {
      background: rgba(239, 68, 68, 0.2);
      border: 1px solid rgba(239, 68, 68, 0.5);
      color: #fca5a5;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 10px;
    }
    .box-attack p {
      font-size: 0.85rem;
      color: #fca5a5;
      line-height: 1.45;
    }

    .box-defence {
      background: rgba(16, 185, 129, 0.06);
      border: 1px solid rgba(16, 185, 129, 0.3);
      border-radius: 10px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .box-defence .box-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      color: #34d399;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .defense-pill {
      background: rgba(16, 185, 129, 0.2);
      border: 1px solid rgba(16, 185, 129, 0.5);
      color: #6ee7b7;
      padding: 1px 6px;
      border-radius: 4px;
      font-size: 10px;
    }
    .box-defence p {
      font-size: 0.85rem;
      color: #a7f3d0;
      line-height: 1.45;
    }

    /* SIEM Telemetry Log */
    .siem-log-box {
      background: #050811;
      border: 1px solid var(--border-subtle);
      border-radius: 8px;
      padding: 10px 14px;
      font-family: var(--font-mono);
      font-size: 11.5px;
      display: flex;
      align-items: center;
      gap: 10px;
      overflow-x: auto;
    }
    .siem-badge {
      color: var(--accent-cyan);
      font-weight: 700;
      font-size: 10px;
      background: rgba(6, 182, 212, 0.15);
      border: 1px solid rgba(6, 182, 212, 0.3);
      padding: 2px 6px;
      border-radius: 4px;
      white-space: nowrap;
    }
    .siem-msg {
      color: #94a3b8;
      white-space: nowrap;
    }

    /* Right Card: Stage & Terminal */
    .card-terminal {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    /* Animated Isometric SVG Stage */
    .isometric-stage-card {
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 18px;
      position: relative;
      overflow: hidden;
      min-height: 200px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .stage-badge-top {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-dim);
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
    }
    .stage-svg-wrap {
      width: 100%;
      height: 160px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    /* Terminal Simulation Box */
    .terminal-box {
      background: #050811;
      border: 1px solid var(--border-subtle);
      border-radius: 12px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(0,0,0,0.5);
    }
    .term-titlebar {
      background: rgba(30, 41, 59, 0.5);
      border-bottom: 1px solid var(--border-subtle);
      padding: 8px 14px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-muted);
    }
    .term-dots {
      display: flex;
      gap: 6px;
    }
    .term-dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
    }
    .term-dot.r { background: #ef4444; }
    .term-dot.y { background: #f59e0b; }
    .term-dot.g { background: #10b981; }

    .btn-copy {
      background: transparent;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-family: var(--font-mono);
      font-size: 10px;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 2px 6px;
      border-radius: 4px;
      transition: all 0.2s;
    }
    .btn-copy:hover {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
    }

    .term-body {
      padding: 16px;
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.6;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .term-prompt-line {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .term-prompt {
      color: var(--accent-emerald);
      font-weight: 700;
    }
    .term-cmd {
      color: #38bdf8;
      font-weight: 600;
    }
    .term-explain {
      color: var(--text-dim);
      font-size: 11px;
      font-style: italic;
    }
    .term-output {
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(30, 41, 59, 0.6);
      border-radius: 6px;
      padding: 10px 12px;
      color: #94a3b8;
      font-size: 11px;
      white-space: pre-wrap;
      max-height: 110px;
      overflow-y: auto;
    }

    /* Action Links Bar */
    .action-links-row {
      display: flex;
      gap: 10px;
    }
    .btn-action-primary {
      flex: 1;
      background: linear-gradient(135deg, rgba(6, 182, 212, 0.2), rgba(16, 185, 129, 0.2));
      border: 1px solid var(--accent-cyan);
      color: #fff;
      padding: 10px 16px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 12.5px;
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-action-primary:hover {
      background: linear-gradient(135deg, rgba(6, 182, 212, 0.35), rgba(16, 185, 129, 0.35));
      box-shadow: 0 0 16px rgba(6, 182, 212, 0.3);
      transform: translateY(-1px);
    }
    .btn-action-secondary {
      background: rgba(30, 41, 59, 0.6);
      border: 1px solid var(--border-subtle);
      color: var(--text-muted);
      padding: 10px 16px;
      border-radius: 8px;
      font-weight: 600;
      font-size: 12.5px;
      text-decoration: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-action-secondary:hover {
      background: rgba(30, 41, 59, 0.9);
      color: #fff;
    }

    /* Bottom Control Dock */
    .control-dock {
      background: rgba(11, 17, 32, 0.95);
      backdrop-filter: blur(12px);
      border: 1px solid var(--border-subtle);
      border-radius: 16px;
      padding: 16px 24px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6);
      margin-top: auto;
    }

    .dock-main-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 16px;
    }

    .playback-btn-group {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .btn-nav {
      background: rgba(30, 41, 59, 0.7);
      border: 1px solid var(--border-subtle);
      color: var(--text-main);
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 700;
      font-size: 13px;
      font-family: var(--font-mono);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
    }
    .btn-nav:hover {
      background: rgba(6, 182, 212, 0.15);
      border-color: var(--accent-cyan);
      color: #38bdf8;
      box-shadow: 0 0 14px rgba(6, 182, 212, 0.2);
    }
    .btn-nav.play-pause {
      background: rgba(6, 182, 212, 0.2);
      border-color: var(--accent-cyan);
      color: #fff;
      padding: 10px 22px;
      box-shadow: 0 0 12px rgba(6, 182, 212, 0.25);
    }
    .btn-nav.play-pause:hover {
      background: var(--accent-cyan);
      color: #000;
      box-shadow: 0 0 20px rgba(6, 182, 212, 0.6);
    }

    /* Topic Scrubber Dots */
    .scrubber-wrap {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
    .topic-dot {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: rgba(30, 41, 59, 0.5);
      border: 1px solid var(--border-subtle);
      color: var(--text-dim);
      font-family: var(--font-mono);
      font-size: 11px;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .topic-dot:hover {
      border-color: var(--accent-cyan);
      color: #fff;
      transform: translateY(-2px);
    }
    .topic-dot.active {
      background: rgba(6, 182, 212, 0.25);
      border-color: var(--accent-cyan);
      color: #38bdf8;
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.4);
    }
    .topic-dot.completed {
      border-color: rgba(16, 185, 129, 0.4);
      color: #34d399;
      background: rgba(16, 185, 129, 0.1);
    }

    .keyboard-tips {
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-dim);
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .kbd {
      background: rgba(30, 41, 59, 0.8);
      border: 1px solid var(--border-subtle);
      padding: 2px 6px;
      border-radius: 4px;
      color: var(--text-muted);
    }

    /* Module Celebration Toast */
    .module-toast {
      position: fixed;
      bottom: 120px;
      left: 50%;
      transform: translateX(-50%) translateY(30px);
      background: linear-gradient(135deg, rgba(6, 182, 212, 0.95), rgba(16, 185, 129, 0.95));
      color: #000;
      font-weight: 800;
      font-size: 14px;
      font-family: var(--font-mono);
      padding: 12px 24px;
      border-radius: 30px;
      box-shadow: 0 10px 40px rgba(6, 182, 212, 0.6);
      display: flex;
      align-items: center;
      gap: 10px;
      opacity: 0;
      pointer-events: none;
      transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 1000;
    }
    .module-toast.show {
      opacity: 1;
      transform: translateX(-50%) translateY(0);
    }

    /* Footer */
    footer {
      border-top: 1px solid var(--border-subtle);
      padding: 16px 24px;
      font-family: var(--font-mono);
      font-size: 11px;
      color: var(--text-dim);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    footer a {
      color: var(--accent-cyan);
      text-decoration: none;
    }
    footer a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <!-- Top Progress Bar -->
  <div class="top-progress-container">
    <div id="topProgressBar" class="top-progress-bar"></div>
  </div>

  <!-- Header HUD -->
  <header>
    <div class="brand-wrap">
      <div class="shield-badge">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#06b6d4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          <path d="m9 12 2 2 4-4"/>
        </svg>
      </div>
      <div>
        <div class="brand-title">CYBER<span>OPS</span></div>
      </div>
      <span class="brand-badge">Animated Tour</span>
    </div>

    <div class="header-controls">
      <!-- Status Pill -->
      <div id="statusPill" class="status-pill playing">
        <span class="pulse-dot"></span>
        <span id="statusText">AUTO-PLAYING (7s)</span>
      </div>

      <!-- Playback Speed -->
      <select id="speedSelect" class="speed-select" title="Playback Speed">
        <option value="0.5">0.5x (Slow)</option>
        <option value="1" selected>1.0x (Normal)</option>
        <option value="1.5">1.5x (Fast)</option>
        <option value="2">2.0x (Hyper)</option>
      </select>

      <!-- Audio / Narration Toggles -->
      <button id="btnVoice" class="btn-toggle" title="Toggle Voice Narration">
        <span>🔊</span> Voice: <span id="voiceState">Off</span>
      </button>

      <button id="btnSfx" class="btn-toggle active" title="Toggle Cyber Sound Effects">
        <span>⚡</span> SFX: <span id="sfxState">On</span>
      </button>

      <!-- Continuous vs Loop Toggle -->
      <button id="btnLoop" class="btn-toggle" title="Toggle Loop Module vs Advance to Next Module">
        <span>🔁</span> <span id="loopState">All Modules</span>
      </button>

      <!-- Fullscreen -->
      <button id="btnFullscreen" class="btn-toggle" title="Toggle Fullscreen">
        <span>⛶</span> Fullscreen
      </button>
    </div>
  </header>

  <!-- Module Navigation Tabs -->
  <nav id="moduleTabs" class="module-nav-bar" aria-label="Curriculum Modules">
    <!-- Rendered via JS -->
  </nav>

  <!-- Main Presentation Stage -->
  <main id="mainStage">
    <!-- Breadcrumbs & Scenario Bar -->
    <div class="stage-header">
      <div class="breadcrumbs">
        <span id="bcModule" class="bc-mod">MODULE 01: LINUX FUNDAMENTALS</span>
        <span class="bc-sep">/</span>
        <span id="bcTopic" class="bc-topic">TOPIC 01 OF 10: FILESYSTEM LAYOUT</span>
      </div>
      <div class="scenario-pill">
        <span class="pulse-green"></span>
        <span id="scenarioText">Orbit Bank Lab · web01.orbitbank.lab</span>
      </div>
    </div>

    <!-- Showcase Grid -->
    <div class="showcase-grid">
      <!-- Left: Intelligence, Concepts, Attack vs Defense -->
      <div class="card-intel">
        <div class="topic-meta-row">
          <span id="topicBadge" class="level-badge">BEGINNER</span>
          <span id="topicCounter" style="font-family: var(--font-mono); font-size: 11px; color: var(--text-dim);">TOPIC 1 / 10</span>
        </div>

        <h1 id="topicTitle" class="topic-title">Linux: Filesystem Layout &amp; Sensitive Paths</h1>

        <div id="topicConcept" class="concept-box">
          Explore the Linux Filesystem Hierarchy Standard inside Orbit Bank's lab servers, learn what lives in /etc, /var/log, /home, /tmp, and /usr/bin, and see how defenders protect sensitive paths.
        </div>

        <!-- Attack vs Defence Grid -->
        <div class="sec-split">
          <div class="box-attack">
            <div class="box-header">
              <span>🔴 Threat Vector</span>
              <span id="mitreBadge" class="mitre-pill">MITRE T1083</span>
            </div>
            <p id="attackText">Adversaries look for world-readable secrets in /etc or unmonitored scripts in /tmp.</p>
          </div>

          <div class="box-defence">
            <div class="box-header">
              <span>🟢 Defense Safeguard</span>
              <span class="defense-pill">Blue Team</span>
            </div>
            <p id="defenceText">Enforce chmod 0600 on secrets, mount /tmp with noexec/nodev, and forward logs to SIEM.</p>
          </div>
        </div>

        <!-- SIEM Telemetry Stream -->
        <div class="siem-log-box">
          <span class="siem-badge">SIEM TELEMETRY</span>
          <span id="siemLogText" class="siem-msg">[10:00:01] SYS: Ops Agent connected to mcp.orbitbank.internal</span>
        </div>
      </div>

      <!-- Right: Isometric Scene & Terminal Simulation -->
      <div class="card-terminal">
        <!-- Isometric Cyber Stage -->
        <div class="isometric-stage-card">
          <div class="stage-badge-top">
            <span>NETWORK TOPOLOGY SIMULATION</span>
            <span id="nodeCountText" style="color: var(--accent-cyan);">4 NODES ACTIVE</span>
          </div>

          <div class="stage-svg-wrap">
            <svg id="stageSvg" viewBox="0 0 540 160" width="100%" height="100%">
              <!-- Rendered dynamically -->
            </svg>
          </div>
        </div>

        <!-- Terminal Box -->
        <div class="terminal-box">
          <div class="term-titlebar">
            <div class="term-dots">
              <span class="term-dot r"></span>
              <span class="term-dot y"></span>
              <span class="term-dot g"></span>
            </div>
            <span id="termHostname">root@web01.orbitbank.lab:~#</span>
            <button id="btnCopyCmd" class="btn-copy" title="Copy command">
              📋 Copy
            </button>
          </div>

          <div class="term-body">
            <div class="term-prompt-line">
              <span class="term-prompt">$</span>
              <span id="termCommand" class="term-cmd">ls -la /etc/shadow /var/log/auth.log</span>
            </div>
            <div id="termExplain" class="term-explain">Inspect file permissions and sensitive credentials.</div>
            <pre id="termOutput" class="term-output">-rw-r----- 1 root shadow 1240 Nov 29 10:00 /etc/shadow
-rw-r----- 1 syslog adm   4890 Nov 29 10:00 /var/log/auth.log</pre>
          </div>
        </div>

        <!-- Direct Actions -->
        <div class="action-links-row">
          <a id="btnOpenLesson" href="/" class="btn-action-primary" target="_blank">
            <span>🚀 Open in CyberOPS App</span>
          </a>
          <a id="btnOpenCheatSheet" href="/cheatsheets" class="btn-action-secondary" target="_blank">
            <span>📄 Cheat Sheet</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Bottom Controls & Scrubber Dock -->
    <div class="control-dock">
      <div class="dock-main-row">
        <!-- Large Tactile Next & Previous Buttons -->
        <div class="playback-btn-group">
          <button id="btnPrev" class="btn-nav" title="Previous Topic (Left Arrow)">
            ◀ PREVIOUS
          </button>
          <button id="btnPlayPause" class="btn-nav play-pause" title="Pause / Resume (Spacebar)">
            ⏸ PAUSE
          </button>
          <button id="btnNext" class="btn-nav" title="Next Topic (Right Arrow)">
            NEXT ▶
          </button>
        </div>

        <!-- Topic Scrubber Pills -->
        <div id="topicScrubber" class="scrubber-wrap" aria-label="Topic Selector">
          <!-- Rendered via JS -->
        </div>

        <!-- Keyboard Guide -->
        <div class="keyboard-tips">
          <span><span class="kbd">◀</span> / <span class="kbd">▶</span> Next/Prev</span>
          <span><span class="kbd">Space</span> Pause</span>
          <span><span class="kbd">M</span> Mute</span>
        </div>
      </div>
    </div>
  </main>

  <!-- Module Completed Celebration Toast -->
  <div id="moduleToast" class="module-toast">
    <span>🏆</span>
    <span id="toastMessage">MODULE 01 COMPLETE! Advancing to Module 02...</span>
  </div>

  <!-- Footer -->
  <footer>
    <div>
      <strong>CyberOPS</strong> — 100% Local-First Offline Cybersecurity Learning Platform.
    </div>
    <div>
      Powered by Beyond Binary • IndexedDB • Zod • Framer Motion • Next.js
    </div>
  </footer>

  <!-- Embedded Curriculum Data -->
  <script>
    window.CYBER_OPS_DATA = ${JSON.stringify(modulesData)};
  </script>

  <!-- Interactive Player Logic -->
  <script>
    (function() {
      const modules = window.CYBER_OPS_DATA || [];
      if (!modules.length) return;

      // State
      let curModuleIdx = 0;
      let curTopicIdx = 0;
      let isPlaying = true;
      let playbackSpeed = 1.0;
      let topicBaseDuration = 7000; // ms
      let voiceEnabled = false;
      let sfxEnabled = true;
      let loopCurrentModule = false;

      // Animation / Timer state
      let timerStart = null;
      let elapsedPaused = 0;
      let animFrameId = null;

      // DOM Elements
      const topProgressBar = document.getElementById('topProgressBar');
      const statusPill = document.getElementById('statusPill');
      const statusText = document.getElementById('statusText');
      const speedSelect = document.getElementById('speedSelect');
      const btnVoice = document.getElementById('btnVoice');
      const voiceState = document.getElementById('voiceState');
      const btnSfx = document.getElementById('btnSfx');
      const sfxState = document.getElementById('sfxState');
      const btnLoop = document.getElementById('btnLoop');
      const loopState = document.getElementById('loopState');
      const btnFullscreen = document.getElementById('btnFullscreen');
      const moduleTabs = document.getElementById('moduleTabs');

      const bcModule = document.getElementById('bcModule');
      const bcTopic = document.getElementById('bcTopic');
      const scenarioText = document.getElementById('scenarioText');

      const topicBadge = document.getElementById('topicBadge');
      const topicCounter = document.getElementById('topicCounter');
      const topicTitle = document.getElementById('topicTitle');
      const topicConcept = document.getElementById('topicConcept');
      const mitreBadge = document.getElementById('mitreBadge');
      const attackText = document.getElementById('attackText');
      const defenceText = document.getElementById('defenceText');
      const siemLogText = document.getElementById('siemLogText');

      const stageSvg = document.getElementById('stageSvg');
      const nodeCountText = document.getElementById('nodeCountText');
      const termHostname = document.getElementById('termHostname');
      const termCommand = document.getElementById('termCommand');
      const termExplain = document.getElementById('termExplain');
      const termOutput = document.getElementById('termOutput');
      const btnCopyCmd = document.getElementById('btnCopyCmd');
      const btnOpenLesson = document.getElementById('btnOpenLesson');
      const btnOpenCheatSheet = document.getElementById('btnOpenCheatSheet');

      const btnPrev = document.getElementById('btnPrev');
      const btnPlayPause = document.getElementById('btnPlayPause');
      const btnNext = document.getElementById('btnNext');
      const topicScrubber = document.getElementById('topicScrubber');
      const moduleToast = document.getElementById('moduleToast');
      const toastMessage = document.getElementById('toastMessage');

      // Web Audio Synthesizer for High-Tech Sound Effects
      let audioCtx = null;
      function getAudioContext() {
        if (!audioCtx) {
          const AudioContextClass = window.AudioContext || window.webkitAudioContext;
          if (AudioContextClass) audioCtx = new AudioContextClass();
        }
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
        return audioCtx;
      }

      function playCyberSfx(type) {
        if (!sfxEnabled) return;
        try {
          const ctx = getAudioContext();
          if (!ctx) return;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          const now = ctx.currentTime;
          if (type === 'next') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(540, now);
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
          } else if (type === 'prev') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(680, now);
            osc.frequency.exponentialRampToValueAtTime(420, now + 0.08);
            gain.gain.setValueAtTime(0.08, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            osc.start(now);
            osc.stop(now + 0.08);
          } else if (type === 'complete') {
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(440, now);
            osc.frequency.setValueAtTime(554.37, now + 0.1);
            osc.frequency.setValueAtTime(659.25, now + 0.2);
            gain.gain.setValueAtTime(0.12, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
            osc.start(now);
            osc.stop(now + 0.35);
          }
        } catch (e) {
          // Audio blocked by browser policy
        }
      }

      // Voice Narration
      function speakNarration(text) {
        if (!voiceEnabled || !window.speechSynthesis) return;
        try {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.rate = playbackSpeed;
          utterance.pitch = 1.0;
          window.speechSynthesis.speak(utterance);
        } catch (e) {}
      }

      // Render Module Tabs
      function renderModuleTabs() {
        moduleTabs.innerHTML = '';
        modules.forEach((mod, idx) => {
          const tab = document.createElement('button');
          tab.className = 'module-tab' + (idx === curModuleIdx ? ' active' : '');
          tab.innerHTML = \`<span class="num">\${String(mod.order).padStart(2, '0')}</span> \${mod.title}\`;
          tab.addEventListener('click', () => {
            selectModule(idx);
          });
          moduleTabs.appendChild(tab);
        });
      }

      // Render Topic Scrubber Pills
      function renderTopicScrubber() {
        topicScrubber.innerHTML = '';
        const currentMod = modules[curModuleIdx];
        if (!currentMod) return;

        currentMod.topics.forEach((t, idx) => {
          const dot = document.createElement('div');
          dot.className = 'topic-dot';
          if (idx < curTopicIdx) dot.classList.add('completed');
          if (idx === curTopicIdx) dot.classList.add('active');
          dot.textContent = idx + 1;
          dot.title = \`Topic \${idx + 1}: \${t.title}\`;
          dot.addEventListener('click', () => {
            selectTopic(idx);
          });
          topicScrubber.appendChild(dot);
        });
      }

      // Render Dynamic Isometric SVG Stage
      function renderStageSvg(topic) {
        const nodes = topic.nodes && topic.nodes.length ? topic.nodes : ['Client', 'Firewall', 'Server', 'DB'];
        const nodeIcons = {
          client: '💻',
          workstation: '💻',
          firewall: '🛡️',
          waf: '🛡️',
          server: '🖥️',
          database: '🗄️',
          agent: '🤖',
          mcp: '⚙️',
          cloud: '☁️',
          proxy: '🔀',
          router: '📡'
        };

        const totalNodes = nodes.length;
        const spacing = 500 / Math.max(totalNodes, 1);
        let svgContent = '';

        // Draw connections
        for (let i = 0; i < totalNodes - 1; i++) {
          const x1 = 40 + i * spacing + 35;
          const x2 = 40 + (i + 1) * spacing + 35;
          const y = 80;
          svgContent += \`
            <line x1="\${x1}" y1="\${y}" x2="\${x2}" y2="\${y}" stroke="#1e293b" stroke-width="2" stroke-dasharray="4 4" />
            <circle cx="\${x1 + 30}" cy="\${y}" r="3.5" fill="#06b6d4">
              <animate attributeName="cx" from="\${x1}" to="\${x2}" dur="2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0;1;1;0" dur="2s" repeatCount="indefinite" />
            </circle>
          \`;
        }

        // Draw nodes
        nodes.forEach((name, i) => {
          const x = 40 + i * spacing;
          const y = 50;
          const isAttacked = i === 0 && topic.attackTitle;
          const isDefended = i === 1 || i === totalNodes - 1;
          const borderColor = isAttacked ? '#ef4444' : (isDefended ? '#10b981' : '#06b6d4');

          svgContent += \`
            <g transform="translate(\${x}, \${y})">
              <!-- Node Box -->
              <rect width="70" height="60" rx="8" fill="#090e1a" stroke="\${borderColor}" stroke-width="1.5" />
              <!-- Status dot -->
              <circle cx="60" cy="12" r="3" fill="\${borderColor}" />
              <!-- Icon & Label -->
              <text x="35" y="30" text-anchor="middle" font-size="16">🖥️</text>
              <text x="35" y="48" text-anchor="middle" fill="#cbd5e1" font-size="9" font-family="monospace" font-weight="700">
                \${name.length > 9 ? name.substring(0, 8) + '…' : name}
              </text>
            </g>
          \`;
        });

        stageSvg.innerHTML = svgContent;
        nodeCountText.textContent = \`\${totalNodes} NODES ONLINE\`;
      }

      // Update Topic Display
      function updateDisplay() {
        const mod = modules[curModuleIdx];
        if (!mod) return;
        const topic = mod.topics[curTopicIdx];
        if (!topic) return;

        // Breadcrumbs & Scenario
        bcModule.textContent = \`MODULE \${String(mod.order).padStart(2, '0')}: \${mod.title.toUpperCase()}\`;
        bcTopic.textContent = \`TOPIC \${String(curTopicIdx + 1).padStart(2, '0')} OF \${String(mod.topicCount).padStart(2, '0')}: \${topic.title.toUpperCase()}\`;
        scenarioText.textContent = topic.scenario || \`Orbit Bank Lab Environment\`;

        // Left Card
        topicBadge.textContent = (topic.level || 'BEGINNER').toUpperCase();
        topicCounter.textContent = \`TOPIC \${curTopicIdx + 1} / \${mod.topicCount}\`;
        topicTitle.textContent = topic.title;
        topicConcept.textContent = topic.concept || topic.description;

        // MITRE & Attack
        const mitre = (topic.mitre && topic.mitre[0]) ? topic.mitre[0] : null;
        mitreBadge.textContent = mitre ? \`MITRE \${mitre.id}\` : 'THREAT VECTOR';
        attackText.textContent = topic.attack || 'Adversaries exploit unvalidated input and weak privilege boundaries.';

        // Defence
        defenceText.textContent = topic.defence || 'Apply least-privilege scoping, rigorous zero-trust checks, and real-time SIEM logging.';

        // SIEM log
        siemLogText.textContent = topic.log || \`[\${new Date().toLocaleTimeString()}] SYS: Security boundary enforced on node.\`;

        // Terminal Box
        termHostname.textContent = \`student@orbit-lab:\${topic.route.split('/')[0]}#\`;
        termCommand.textContent = topic.command || 'systemctl status orbit-defense';
        termExplain.textContent = topic.commandExplain || 'Inspect service telemetry and logs.';
        termOutput.textContent = topic.commandOutput || '[OK] Process verified clean.';

        // Action links
        btnOpenLesson.href = \`/\${topic.route}\`;
        btnOpenCheatSheet.href = \`/cheatsheets/\${mod.slug}\`;

        // Stage SVG
        renderStageSvg(topic);

        // Update tabs and scrubber
        renderModuleTabs();
        renderTopicScrubber();

        // Audio
        speakNarration(topic.concept || topic.description);
      }

      // Timer & Autoplay Engine
      function getDuration() {
        return topicBaseDuration / playbackSpeed;
      }

      function startTimer() {
        timerStart = performance.now() - elapsedPaused;
        cancelAnimationFrame(animFrameId);
        animFrameId = requestAnimationFrame(tick);
      }

      function pauseTimer() {
        if (timerStart) {
          elapsedPaused = performance.now() - timerStart;
        }
        cancelAnimationFrame(animFrameId);
      }

      function resetTimer() {
        timerStart = null;
        elapsedPaused = 0;
        topProgressBar.style.width = '0%';
      }

      function tick(now) {
        if (!isPlaying) return;
        if (!timerStart) timerStart = now;

        const duration = getDuration();
        const elapsed = now - timerStart;
        const pct = Math.min(100, (elapsed / duration) * 100);

        topProgressBar.style.width = pct + '%';

        const remainingSec = Math.max(0, Math.ceil((duration - elapsed) / 1000));
        statusText.textContent = \`AUTO-PLAYING (\${remainingSec}s)\`;

        if (elapsed >= duration) {
          // Topic finished! Advance topic
          handleTopicFinished();
        } else {
          animFrameId = requestAnimationFrame(tick);
        }
      }

      // Handle Topic Completion
      function handleTopicFinished() {
        const mod = modules[curModuleIdx];
        if (!mod) return;

        if (curTopicIdx < mod.topics.length - 1) {
          // Next topic in current module
          curTopicIdx++;
          playCyberSfx('next');
          resetTimer();
          updateDisplay();
          startTimer();
        } else {
          // Module Completed!
          playCyberSfx('complete');
          showModuleToast(\`🏆 \${mod.title.toUpperCase()} COMPLETE!\`);

          if (loopCurrentModule) {
            // Loop back to topic 0 of same module
            curTopicIdx = 0;
            resetTimer();
            updateDisplay();
            startTimer();
          } else {
            // Advance to next module
            if (curModuleIdx < modules.length - 1) {
              curModuleIdx++;
            } else {
              curModuleIdx = 0; // Wrap around to Module 1
            }
            curTopicIdx = 0;
            resetTimer();
            updateDisplay();
            startTimer();
          }
        }
      }

      function showModuleToast(msg) {
        toastMessage.textContent = msg;
        moduleToast.classList.add('show');
        setTimeout(() => {
          moduleToast.classList.remove('show');
        }, 3200);
      }

      // Navigation Actions
      function nextTopic() {
        playCyberSfx('next');
        const mod = modules[curModuleIdx];
        if (curTopicIdx < mod.topics.length - 1) {
          curTopicIdx++;
        } else {
          // Next module
          if (curModuleIdx < modules.length - 1) {
            curModuleIdx++;
          } else {
            curModuleIdx = 0;
          }
          curTopicIdx = 0;
        }
        resetTimer();
        updateDisplay();
        if (isPlaying) startTimer();
      }

      function prevTopic() {
        playCyberSfx('prev');
        if (curTopicIdx > 0) {
          curTopicIdx--;
        } else {
          // Previous module's last topic
          if (curModuleIdx > 0) {
            curModuleIdx--;
          } else {
            curModuleIdx = modules.length - 1;
          }
          curTopicIdx = modules[curModuleIdx].topics.length - 1;
        }
        resetTimer();
        updateDisplay();
        if (isPlaying) startTimer();
      }

      function selectTopic(idx) {
        curTopicIdx = idx;
        playCyberSfx('next');
        resetTimer();
        updateDisplay();
        if (isPlaying) startTimer();
      }

      function selectModule(idx) {
        curModuleIdx = idx;
        curTopicIdx = 0;
        playCyberSfx('next');
        resetTimer();
        updateDisplay();
        if (isPlaying) startTimer();
      }

      function togglePlayPause() {
        isPlaying = !isPlaying;
        if (isPlaying) {
          btnPlayPause.textContent = '⏸ PAUSE';
          btnPlayPause.classList.add('play-pause');
          statusPill.className = 'status-pill playing';
          startTimer();
        } else {
          btnPlayPause.textContent = '▶ PLAY';
          btnPlayPause.classList.remove('play-pause');
          statusPill.className = 'status-pill paused';
          statusText.textContent = 'PAUSED';
          pauseTimer();
          if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
      }

      // Event Listeners
      btnNext.addEventListener('click', nextTopic);
      btnPrev.addEventListener('click', prevTopic);
      btnPlayPause.addEventListener('click', togglePlayPause);

      speedSelect.addEventListener('change', (e) => {
        playbackSpeed = parseFloat(e.target.value);
        if (isPlaying) {
          resetTimer();
          startTimer();
        }
      });

      btnVoice.addEventListener('click', () => {
        voiceEnabled = !voiceEnabled;
        btnVoice.classList.toggle('active', voiceEnabled);
        voiceState.textContent = voiceEnabled ? 'On' : 'Off';
        if (voiceEnabled) {
          const mod = modules[curModuleIdx];
          const topic = mod.topics[curTopicIdx];
          speakNarration(topic.concept || topic.description);
        } else {
          if (window.speechSynthesis) window.speechSynthesis.cancel();
        }
      });

      btnSfx.addEventListener('click', () => {
        sfxEnabled = !sfxEnabled;
        btnSfx.classList.toggle('active', sfxEnabled);
        sfxState.textContent = sfxEnabled ? 'On' : 'Off';
        if (sfxEnabled) playCyberSfx('next');
      });

      btnLoop.addEventListener('click', () => {
        loopCurrentModule = !loopCurrentModule;
        btnLoop.classList.toggle('active', loopCurrentModule);
        loopState.textContent = loopCurrentModule ? 'Loop Module' : 'All Modules';
      });

      btnFullscreen.addEventListener('click', () => {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        } else {
          document.exitFullscreen().catch(() => {});
        }
      });

      btnCopyCmd.addEventListener('click', () => {
        const cmd = termCommand.textContent;
        navigator.clipboard.writeText(cmd).then(() => {
          btnCopyCmd.textContent = '✓ COPIED!';
          setTimeout(() => {
            btnCopyCmd.textContent = '📋 Copy';
          }, 2000);
        });
      });

      // Keyboard Shortcuts
      window.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.target.tagName === 'TEXTAREA') return;
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextTopic();
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevTopic();
        } else if (e.key === ' ') {
          e.preventDefault();
          togglePlayPause();
        } else if (e.key === 'm' || e.key === 'M') {
          sfxEnabled = !sfxEnabled;
          btnSfx.classList.toggle('active', sfxEnabled);
          sfxState.textContent = sfxEnabled ? 'On' : 'Off';
        } else if (e.key === 'f' || e.key === 'F') {
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
          } else {
            document.exitFullscreen().catch(() => {});
          }
        }
      });

      // Initialize
      renderModuleTabs();
      updateDisplay();
      startTimer();
    })();
  </script>
</body>
</html>
`;

// Write to README.html in root
const rootReadmeHtmlPath = path.join(process.cwd(), 'README.html');
fs.writeFileSync(rootReadmeHtmlPath, htmlTemplate, 'utf-8');

// Write to public/readme.html
const publicReadmeHtmlPath = path.join(process.cwd(), 'public', 'readme.html');
fs.writeFileSync(publicReadmeHtmlPath, htmlTemplate, 'utf-8');

console.log('Successfully built standalone animated README files:');
console.log(' -', rootReadmeHtmlPath);
console.log(' -', publicReadmeHtmlPath);
