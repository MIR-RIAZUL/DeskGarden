# DeskGarden — Focus Timer

![License: MIT](https://img.shields.io/badge/license-MIT-244232) ![Free forever](https://img.shields.io/badge/free-forever-C86D51) ![100% offline](https://img.shields.io/badge/100%25-offline-7E9A82)

![DeskGarden home screen](packaging/store-assets/screenshots/01-home-day.png)

A calm Windows desktop focus timer where a small illustrated garden grows on your screen while you work.

- **Free forever** — all 36 tree species included, nothing behind a paywall
- **100% offline** — no accounts, no network requests, no ads, no telemetry
- **Local-only data** — your garden and focus history stay in a local SQLite file on your PC

---

## Why DeskGarden

Most focus timers are a red circle and a guilt trip. DeskGarden is a quiet windowsill:

- **Name your intention** — say what the session is for, and it stays in front of you while you work
- **Grow a real tree, not a cartoon** — 36 species-accurate trees from Bangladesh, South Asia, and the world, each with its own bark, leaves, flowers, and fruit
- **Always know your next tree** — clear progress toward the next unlock, earned only by focusing, never by paying
- **A tree of the day** — a new species and a true botanical fact every morning
- **Calm by design** — no accounts, no ads, no streak-shaming, no network at all

## Current Status

DeskGarden is built in incremental milestones. Currently implemented:

- **Tauri 2 + React + TypeScript** desktop application shell with monitor-aware window size and position persistence
- **Botanical paper design system** (`#F7F3EA` warm cream, `#244232` deep green, `#7E9A82` sage, `#C86D51` terracotta, `#3A2E26` espresso ink) with self-hosted **Fraunces** and **Inter** fonts
- **Timestamp-based focus & break timer** (`25` / `50` / `Custom 1–180 min`), resilient to minimized windows or brief PC sleep, with `Ctrl+Space` start/pause shortcut, calm early-reset confirmation (`"Your plant will stay as it is."`), offline Web Audio chimes, and Windows notifications (clicking the toast brings DeskGarden to front)
- **All 36 species-accurate botanical SVG trees** (16 Bangladesh & South Asia with Bangla names + 20 World favourites), continuous growth (`seed -> sprout -> sapling -> young tree -> mature tree -> flowering/fruiting`), and up to 4 completed trees on the windowsill shelf
- **First-run onboarding:** 2-step skippable welcome flow to name your garden and pick your starter seed (Mango or Oak), shown once on first run
- **Collection, Stats & Settings screens:** Region/Fruit/Flowering filters, search, realistic locked silhouettes with exact unlock hours, true botanical facts, 7-day bar chart, streak tracking without guilt messaging, low-volume chime preview, reduced-motion toggle, optional Start with Windows (off by default), and full local data reset confirmation
- **Always-on-top Mini Mode & System Tray:** Draggable `224×276` Mini window synced live with the main timer, position memory, close-to-tray background timer persistence, and tray menu (`Open DeskGarden`, `Start / Pause`, `Mini mode`, `Quit`)
- **Corruption-resilient SQLite database** (`deskgarden.db`, WAL mode) with unit tests in Vitest and Cargo
- **Microsoft Store MSIX packaging & assets:** Schema-validated `AppxManifest.xml` (`runFullTrust` + `windows.startupTask`, no `internetClient`), custom terracotta/mango tile assets across all Store scales, `build-msix.ps1` build script, `1366×768` Store screenshots, and [Store Listing & Handover Guide](docs/STORE_LISTING.md)

---

## Tech Stack

- **Desktop shell & backend:** [Tauri 2](https://v2.tauri.app/) (Rust)
- **Frontend:** React 19, TypeScript, Vite
- **Local database:** SQLite via `rusqlite` (bundled, WAL mode)
- **Typography:** Self-hosted `@fontsource-variable/fraunces` & `@fontsource/inter`

---

## Getting Started (Windows)

### Prerequisites

- **Node.js** 20+ and **npm**
- **Rust** (`rustup` stable toolchain)
- **Microsoft Edge WebView2 Runtime** (preinstalled on Windows 11 and modern Windows 10)

### Run Locally

```powershell
# Install frontend dependencies
npm install

# Run the desktop app in development mode
npm run tauri dev
```

### Build & Verify

```powershell
# Type-check and build the frontend bundle
npm run build

# Run frontend unit tests
npm test

# Run Rust SQLite unit tests
cd src-tauri
cargo test

# Package self-signed local test MSIX (from repo root)
powershell -ExecutionPolicy Bypass -File .\packaging\msix\build-msix.ps1 -DevTest
```

---

## Project Structure

```text
DeskGarden/
├── src/
│   ├── components/       # GardenScene, MangoYoungTree, NavHeader, CustomIcons
│   ├── screens/          # HomeScreen, CollectionScreen, StatsScreen, SettingsScreen, OnboardingScreen
│   ├── services/         # Tauri IPC bridge (with browser preview fallback)
│   ├── state/            # Time-of-day lighting watcher
│   ├── styles/           # CSS design tokens, typography, motion, global styles
│   ├── trees/            # Modular 36-species botanical registry
│   └── types/            # Shared TypeScript interfaces
├── src-tauri/
│   ├── capabilities/     # Tauri 2 least-privilege permissions
│   ├── icons/            # App & tray icons
│   └── src/              # Rust entry point, SQLite db.rs, window state persistence
├── packaging/
│   ├── msix/             # AppxManifest.xml, build-msix.ps1, and Store icon assets
│   └── store-assets/     # 1366×768 Microsoft Store screenshots
├── docs/                 # Architecture, Store listing & handover documentation
├── CONTRIBUTING.md
├── PRIVACY.md
└── LICENSE
```

---

## Documentation

- [Architecture & Data Model](docs/ARCHITECTURE.md)
- [Store Listing & Handover Guide](docs/STORE_LISTING.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Privacy Policy](PRIVACY.md)
- [Security Policy](SECURITY.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)

## License

Released under the [MIT License](LICENSE).
