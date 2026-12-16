# DeskGarden — Focus Timer

A calm Windows desktop focus timer where a small illustrated garden grows on your screen while you work.

- **Free forever** — all 36 tree species included, nothing behind a paywall
- **100% offline** — no accounts, no network requests, no ads, no telemetry
- **Local-only data** — your garden and focus history stay in a local SQLite file on your PC

---

## Current Status

DeskGarden is built in incremental milestones. Currently implemented:

- **Tauri 2 + React + TypeScript** desktop application shell with monitor-aware window size and position persistence
- **Botanical paper design system** (`#F7F3EA` warm cream, `#244232` deep green, `#7E9A82` sage, `#C86D51` terracotta, `#3A2E26` espresso ink) with self-hosted **Fraunces** and **Inter** fonts
- **Timestamp-based focus & break timer** (`25` / `50` / `Custom 1–180 min`), resilient to minimized windows or brief PC sleep, with start, pause, resume, calm early-reset confirmation (`"Your plant will stay as it is."`), offline Web Audio chimes, and Windows notifications
- **Continuous botanical plant growth** (`seed -> sprout -> sapling -> young tree -> mature tree -> flowering/fruiting`) for **Mango** (*Mangifera indica*) and **Oak** (*Quercus robur*), pausing when the timer pauses, and placing up to 4 completed trees onto the windowsill shelf (with older ones stored in Collection)
- **Layered SVG Home garden scene** with time-of-day window lighting (`morning`, `day`, `evening`, `night`) and subtle leaf-sway motion (`prefers-reduced-motion` aware)
- **Corruption-resilient SQLite database** (`deskgarden.db`, WAL mode) persisting `garden_profile`, `settings`, `focus_sessions`, `unlocked_trees`, `garden_plants`, and `window_bounds`, with unit tests in Vitest and Cargo

Upcoming milestones: Collection & Stats screen polish, remaining botanical SVG illustrations for all 36 species, always-on-top Mini Mode + System Tray, and MSIX Microsoft Store packaging.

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

# Run Rust SQLite unit tests
cd src-tauri
cargo test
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
├── docs/                 # Architecture & design documentation
├── CONTRIBUTING.md
├── PRIVACY.md
└── LICENSE
```

---

## Documentation

- [Architecture & Data Model](docs/ARCHITECTURE.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Privacy Policy](PRIVACY.md)

## License

Released under the [MIT License](LICENSE).
