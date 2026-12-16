# DeskGarden Architecture

## Overview

DeskGarden uses **Tauri 2** with a **React + TypeScript** frontend rendered in Windows Edge WebView2 and a **Rust** backend managing local SQLite persistence and native window geometry.

## Local Persistence (`src-tauri/src/db.rs`)

Data is stored locally in `%LOCALAPPDATA%\app.deskgarden.focustimer\deskgarden.db` using SQLite in WAL mode (`PRAGMA user_version = 4`). On startup, `init_db` runs `PRAGMA quick_check(1)` and recovers automatically by backing up corrupted or empty files and initializing a clean database:

| Table | Purpose |
| :--- | :--- |
| `garden_profile` | Single-row garden name, active species ID, onboarding state, creation timestamp |
| `settings` | Focus/break duration defaults, break reminder toggle, sound toggle, `start_with_windows` (default `0`), `reduced_motion`, mini-window coordinates |
| `focus_sessions` | Completed and early-reset (`'completed' \| 'reset'`) focus sessions with `local_date` (`YYYY-MM-DD`) and `time_of_day` |
| `unlocked_trees` | Unlocked species IDs, unlock timestamps, completion counts, and focused seconds per species |
| `garden_plants` | Every completed tree grown; the 4 most recent appear on the windowsill shelf (`MAX_SHELF_PLANTS = 4`) while older plants remain recorded for Collection |
| `window_bounds` | Saved window `(x, y, width, height)` for `main` and `mini` restored after validating against active monitor bounds |

## Desktop Integration (`src-tauri/src/`)

- **System Tray (`tray.rs`):** Builds the Windows notification-area icon with `Open DeskGarden`, dynamic `Start focusing` / `Pause` / `Resume`, `Mini mode`, and `Quit`. Closing the main window hides it to the tray so active sessions continue running uninterrupted.
- **Mini Mode (`mini.html` / `MiniModeScreen.tsx`):** Always-on-top `224×276` frameless window synchronized with the main timer over Tauri events (`deskgarden://timer-sync`, `deskgarden://mini-toggle`).
- **Start with Windows (`startup.rs`):** Off by default; manages `HKCU\Software\Microsoft\Windows\CurrentVersion\Run\DeskGarden` cleanly on Windows.
- **Notifications (`lib.rs`):** Dispatches desktop toasts via `tauri-plugin-notification` with an `on_action` handler that focuses the main window when clicked while on screen.

## Botanical Art & Registry (`src/trees/`)

- **`registry.ts`:** Metadata, Bangla names, unlock thresholds, fruit/flowering tags, and botanical facts for all 36 species.
- **`art/southAsiaArt.tsx` & `art/worldArt.tsx`:** Species-accurate SVG artwork supporting continuous growth scaling and muted warm-taupe locked silhouettes (`.species-silhouette`).

## Timer & Continuous Growth Engine (`src/state/`)

- **`timerMath.ts` / `useTimerEngine.ts`:** Computes remaining time from wall-clock target timestamps (`targetEndMs - Date.now()`) and re-syncs on `visibilitychange` and `focus`, staying accurate across minimized windows or brief sleep. Uses a `500ms` active / `1000ms` background-tray interval that only updates React state when displayed seconds change.
- **`growthMath.ts`:** Maps session progress `[0, 1]` to overlapping ease-out anatomical curves (`seedVisibility`, `sproutGrowth`, `trunkThickness`, `trunkHeightScale`, staggered `leftBranchSpread` / `rightBranchSpread`, `crownFill`, `outerCanopyFill`, `bloomFruitScale`) so trees thicken, branch, and fill asymmetrically. Pausing freezes elapsed time and leaf sway.

## Time-of-Day Scene Lighting (`src/state/useTimeOfDay.ts`)

The Home garden scene (`src/components/GardenScene.tsx`) updates sky tint, horizon silhouette, sun/moon placement, and light shafts based on local system hours:

- **Morning (`05:00 – 10:59`):** Warm dawn cream and soft apricot light shaft
- **Day (`11:00 – 16:59`):** Sunlit linen sky and subtle sage daylight
- **Evening (`17:00 – 20:29`):** Warm clay-terracotta sunset glow
- **Night (`20:30 – 04:59`):** Deep moss-slate night sky outside the window with warm indoor paper-lamp light on the sill

## Frontend-Backend Bridge (`src/services/tauriBridge.ts`)

All IPC calls invoke typed Tauri commands in `src-tauri/src/lib.rs` (`get_bootstrap_state`, `cmd_complete_onboarding`, `cmd_update_garden_name`, `cmd_set_active_species`, `cmd_update_settings`, `cmd_record_focus_session`, `cmd_get_stats`). When running in a standalone browser preview outside Tauri, `tauriBridge.ts` falls back to `localStorage`.

## Microsoft Store Packaging (`packaging/msix/`)

- **`AppxManifest.xml`:** Targets Windows 10/11 `x64` (`10.0.17763.0` minimum), requests only `rescap:Capability Name="runFullTrust"` and opt-in `windows.startupTask` (`Enabled="false"`), with zero `internetClient` or hardware capabilities. Partner Center identity placeholders (`REPLACE-WITH-PARTNER-CENTER-*`) are filled in at build time.
- **`build-msix.ps1`:** Runs `npm run build` and `npx tauri build --no-bundle`, stages `deskgarden.exe` with the 34 custom PNG Store assets under `packaging/msix/assets/`, and invokes Windows 11 SDK `makeappx.exe` (plus `signtool.exe` under `-DevTest`).
