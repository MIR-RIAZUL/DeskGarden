# DeskGarden Architecture

## Overview

DeskGarden uses **Tauri 2** with a **React + TypeScript** frontend rendered in Windows Edge WebView2 and a **Rust** backend managing local SQLite persistence and native window geometry.

## Local Persistence (`src-tauri/src/db.rs`)

Data is stored locally in `%LOCALAPPDATA%\app.deskgarden.focustimer\deskgarden.db` using SQLite in WAL mode (`PRAGMA user_version = 3`). On startup, `init_db` runs `PRAGMA quick_check(1)` and recovers automatically by backing up corrupted or empty files and initializing a clean database:

| Table | Purpose |
| :--- | :--- |
| `garden_profile` | Single-row garden name, active species ID, onboarding state, creation timestamp |
| `settings` | Focus/break duration defaults, break reminder toggle, sound toggle, `start_with_windows` (default `0`), mini-window coordinates |
| `focus_sessions` | Completed and early-reset (`'completed' \| 'reset'`) focus sessions with `local_date` (`YYYY-MM-DD`) and `time_of_day` |
| `unlocked_trees` | Unlocked species IDs, unlock timestamps, completion counts, and focused seconds per species |
| `garden_plants` | Every completed tree grown; the 4 most recent appear on the windowsill shelf (`MAX_SHELF_PLANTS = 4`) while older plants remain recorded for Collection |
| `window_bounds` | Saved window `(x, y, width, height)` restored on launch after validating against active monitor bounds |

## Timer & Continuous Growth Engine (`src/state/`)

- **`timerMath.ts` / `useTimerEngine.ts`:** Computes remaining time from wall-clock target timestamps (`targetEndMs - Date.now()`) and re-syncs on `visibilitychange` and `focus`, staying accurate across minimized windows or brief sleep.
- **`growthMath.ts`:** Maps session progress `[0, 1]` to overlapping ease-out anatomical curves (`seedVisibility`, `sproutGrowth`, `trunkThickness`, `trunkHeightScale`, staggered `leftBranchSpread` / `rightBranchSpread`, `crownFill`, `outerCanopyFill`, `bloomFruitScale`) so trees thicken, branch, and fill asymmetrically. Pausing freezes elapsed time and leaf sway.

## Time-of-Day Scene Lighting (`src/state/useTimeOfDay.ts`)

The Home garden scene (`src/components/GardenScene.tsx`) updates sky tint, horizon silhouette, sun/moon placement, and light shafts based on local system hours:

- **Morning (`05:00 – 10:59`):** Warm dawn cream and soft apricot light shaft
- **Day (`11:00 – 16:59`):** Sunlit linen sky and subtle sage daylight
- **Evening (`17:00 – 20:29`):** Warm clay-terracotta sunset glow
- **Night (`20:30 – 04:59`):** Deep moss-slate night sky outside the window with warm indoor paper-lamp light on the sill

## Frontend-Backend Bridge (`src/services/tauriBridge.ts`)

All IPC calls invoke typed Tauri commands in `src-tauri/src/lib.rs` (`get_bootstrap_state`, `cmd_complete_onboarding`, `cmd_update_garden_name`, `cmd_set_active_species`, `cmd_update_settings`, `cmd_record_focus_session`, `cmd_get_stats`). When running in a standalone browser preview outside Tauri, `tauriBridge.ts` falls back to `localStorage`.
