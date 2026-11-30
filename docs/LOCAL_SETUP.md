# CyberOPS Local Setup Guide

CyberOPS runs **100% locally and offline** on Windows, Linux, and macOS with **no login required** — every student's progress, quiz scores, bookmarks, and preferences persist automatically in browser **IndexedDB**.

## Prerequisites

- **Node.js 22+** (LTS recommended; tested on Node v24.13.0)
- **npm 10+**

## 1. Install Dependencies

```bash
npm install
```

## 2. Run in Development or Production Mode

### Development (hot reload)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production (local / offline classroom)

```bash
npm run build
npm run start
```

### Validate All Lesson & Cheat Sheet JSON

```bash
npm run validate
```

### Run Unit & Playwright E2E Tests

```bash
npm run test:unit
npx playwright install chromium   # one-time browser download
npm run test:e2e
```

## 3. Backing Up Student Progress (IndexedDB)

Students can visit `/progress` anytime to view their local completion stats or export/import a `.json` backup of their IndexedDB store without needing any account.
