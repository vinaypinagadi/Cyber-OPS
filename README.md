# CyberOPS

**CyberOPS** is a 100% local-first, offline-capable, **no-login** cybersecurity learning platform powered by **IndexedDB**, interactive isometric SVG diagrams, live voice captions, and Zod-validated JSON content in `/content`.

## Key Features

- **Zero Login · IndexedDB Persistence**: Students open and learn immediately. Progress, quiz scores, bookmarks, and player preferences persist cleanly in browser `IndexedDB` (`/progress` supports JSON export/import).
- **100% Local & Offline-Capable**: Zero cloud services or external runtime CDNs. Host across a classroom Wi-Fi via `npm run classroom`.
- **14-Module Curriculum Map & Cheat Sheets**: Progress rings, "Continue Learning", MiniSearch (`Ctrl+K`), glossary directory (`/glossary`), and printable cheat sheets (`/cheatsheets`) with one-click copy buttons.
- **Interactive Isometric Scene Engine**: Animated packet flows, metric cards, code cards, Attacker/Defender toggle, collapsible logs panel, browser `SpeechSynthesis` narration + highlighted captions, and quizzes.

## Quick Start

```bash
npm install
npm run dev
```

See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) and [docs/CLASSROOM.md](docs/CLASSROOM.md).
