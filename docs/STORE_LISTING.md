# DeskGarden — Microsoft Store Listing & Handover Guide

This document holds the **Microsoft Store submission metadata**, **privacy policy hosting instructions**, **MSIX rebuild instructions**, and **final QA & handover report** for **DeskGarden — Focus Timer** (`v1.0.0.0`).

---

## 1. Store Listing Draft (Partner Center)

### App Name & Category
- **App display name:** `DeskGarden — Focus Timer` (backup if taken: `DeskGarden: Focus & Tree Timer`)
- **Primary category:** `Productivity`
- **Pricing:** `Free` (all 36 species included forever, zero in-app purchases, zero ads)

### Short Description (236 / 270 characters max)
> Grow a calm illustrated garden on your screen while you focus. Start 25, 50, or custom work sessions, watch 36 real tree species grow stage by stage on your windowsill, and track your rhythm completely offline. Free forever, no account.

### Full Description
DeskGarden turns focus blocks into a quiet botanical corner on your Windows desktop. Pick a tree species, choose 25 minutes, 50 minutes, or any custom duration from 1 to 180 minutes, and watch your seedling grow across natural stages—from seed and sprout to sapling, young tree, and flowering or fruiting maturity—as you work.

As morning turns to afternoon, evening dusk, and lamplit night outside the illustrated window, your desk sill reflects the real time of day. Pause your timer and your plant pauses beside you; finish a session and your grown tree stays on the windowsill while counting toward your collection.

**Built to stay calm and respect your attention**
- **36 real tree species:** 16 Bangladesh & South Asia species (including Mango, Jackfruit, Banyan, Neem, Coconut Palm, Bamboo, Shimul, Kadam, and Krishnachura with English and Bengali names) and 20 global favourites (Oak, Cherry Blossom, Olive, Sequoia, Baobab, Ginkgo, Magnolia, and more). Every tree is custom botanical line-art with species-accurate bark, branching, leaves, flowers, or fruit.
- **Continuous natural growth:** Trunk thickness, branching limbs, foliage density, and blooms progress continuously with elapsed wall-clock time—accurate even when minimized or after brief PC sleep.
- **Always-on-top Mini mode & system tray:** Float a compact `224×276` plant-and-timer card over your notes or code, or close the main window to keep focusing quietly in the Windows tray.
- **Gentle stats without guilt:** View today's minutes, weekly totals, completed sessions, current streak, and a 7-day chart with zero red warnings or streak-shaming.
- **100% offline, local-only data:** No accounts, no tracking, no network permission, and no subscription. Your garden stays in a single local SQLite file on your PC.

Made for students, writers, developers, and anyone who wants a quiet desk companion instead of a noisy timer.

### Feature List (11 bullets, max 20 allowed)
- Layered illustrated windowsill garden with morning, day, evening, and night lighting
- 25-minute, 50-minute, and custom 1–180 minute focus sessions plus configurable breaks
- Continuous botanical growth across seed, sprout, sapling, young, mature, and flowering/fruiting stages
- 36 free real tree species (16 South Asia + 20 World) unlocked purely by total focus minutes
- Always-on-top draggable Mini mode (`224×276`) synchronized live with the main timer
- Windows system tray controls (`Open DeskGarden`, `Start / Pause`, `Mini mode`, `Quit`)
- Timestamp-accurate timing that stays exact when minimized or across brief PC sleep
- Soft local Web Audio completion chimes and Windows notifications
- Today, weekly, total sessions, streak, and 7-day focus chart
- Keyboard accessible (`Ctrl+Space` start/pause shortcut) with Respect Reduced Motion option
- 100% offline local SQLite storage with full data reset and no accounts, ads, or telemetry

### Search Keywords (7 max recommended)
`focus timer`, `pomodoro timer`, `study timer`, `botanical focus`, `offline timer`, `mini timer`, `desk garden`

### Screenshots (`packaging/store-assets/screenshots/`, exact `1366×768` PNGs)
1. `01-home-day.png` — Home garden windowsill in afternoon light with grown trees on the shelf
2. `02-home-evening.png` — Home scene in warm evening dusk lighting
3. `03-growing-mid-session.png` — Active focus session showing Mango young tree at ~56% growth
4. `04-collection.png` — Tree Collection showing unlocked cards (English + Bengali names, botanical facts) and locked species silhouettes
5. `05-stats.png` — Focus rhythm stats view with 7-day bar chart
6. `06-mini-mode.png` — Real always-on-top `DeskGarden Mini` window floating over a writing workspace

---

## 2. Age Rating Questionnaire Draft (IARC)

Answer **No** to all sensitive content categories in Partner Center:
- Violence, fear, profanity, sexual content, gambling, controlled substances: **No**
- User-to-user communication / online content sharing: **No**
- Location sharing / personal information collection: **No**
- In-app purchases / digital goods: **No**
- **Expected rating:** **Everyone / 3+** (PEGI 3, ESRB Everyone)

---

## 3. Privacy Policy Hosting Requirement

Microsoft Partner Center requires a **public HTTPS URL** for your privacy policy before certification:
1. Edit [PRIVACY.md](../PRIVACY.md) and replace `REPLACE_WITH_SUPPORT_EMAIL` with your real support email address, then commit and push to `main`.
2. Recommended public URL options:
   - **GitHub Pages (cleanest):** In your GitHub repo **Settings → Pages**, deploy from `main` / `/ (root)` or `/docs`, then use your live Pages URL (e.g. `https://mir-riazul.github.io/DeskGarden/PRIVACY`).
   - **Direct repository page:** `https://github.com/MIR-RIAZUL/DeskGarden/blob/main/PRIVACY.md` (works in Partner Center as long as it resolves publicly over HTTPS without login).

---

## 4. Packaging & Rebuild Commands

### Identity Values You Must Replace After Reserving App Name
Open [AppxManifest.xml](../packaging/msix/AppxManifest.xml) (or pass CLI flags to `build-msix.ps1`) using the exact values shown in Partner Center under **Product Management → Product Identity**:
1. `Name="REPLACE-WITH-PARTNER-CENTER-PACKAGE-NAME"` → e.g. `12345YourPublisher.DeskGardenFocusTimer` (`[-.A-Za-z0-9]+`)
2. `Publisher="CN=REPLACE-WITH-PARTNER-CENTER-PUBLISHER-ID"` → exact `CN=...` GUID string assigned by Partner Center
3. `<PublisherDisplayName>REPLACE-WITH-PUBLISHER-DISPLAY-NAME</PublisherDisplayName>` → your publisher display name in Partner Center

### Commands to Rebuild Yourself
**1. Build Store upload MSIX (unsigned — Microsoft Store signs it during certification):**
```powershell
powershell -ExecutionPolicy Bypass -File .\packaging\msix\build-msix.ps1 `
  -PackageName "YOUR_PARTNER_CENTER_PACKAGE_NAME" `
  -Publisher "CN=YOUR_PARTNER_CENTER_PUBLISHER_ID" `
  -PublisherDisplayName "Your Publisher Display Name" `
  -Version "1.0.0.0"
```
Output: `packaging\msix\out\DeskGarden-1.0.0.0-store.msix`

**2. Build self-signed local test MSIX (requires importing `DeskGardenDevTest.cer` into `LocalMachine\TrustedPeople` from an elevated PowerShell prompt to install as `.msix`, or registering `staging\AppxManifest.xml` under Windows Developer Mode):**
```powershell
powershell -ExecutionPolicy Bypass -File .\packaging\msix\build-msix.ps1 -DevTest
```
Output: `packaging\msix\out\DeskGarden-1.0.0.0-dev.msix` and `packaging\msix\out\DeskGardenDevTest.cer`

**3. Optional elevated Windows App Certification Kit (WACK) pre-check:**
```powershell
& "C:\Program Files (x86)\Windows Kits\10\App Certification Kit\appcert.exe" `
  test -appxpackagepath ".\packaging\msix\out\DeskGarden-1.0.0.0-dev.msix" `
  -reportoutputpath "$env:TEMP\deskgarden-wack.xml"
```

### Capabilities Verification
[AppxManifest.xml](../packaging/msix/AppxManifest.xml) declares only:
- `rescap:Capability Name="runFullTrust"` (required for Tauri Rust desktop backend)
- `windows.startupTask` extension (`Enabled="false"`, opt-in Windows Startup)
- **No** `internetClient`, **no** hardware permissions (`webcam`, `microphone`, `location`).

---

## 5. Folder & File Guide

- `src/` — React 19 + TypeScript UI, screens (`Home`, `Collection`, `Stats`, `Settings`, `Onboarding`, `MiniMode`), 36 botanical SVG renderers, Web Audio chimes, timestamp timer engine
- `src-tauri/` — Tauri 2 Rust host, SQLite WAL storage (`db.rs`), Windows tray (`tray.rs`), window bounds persistence, startup helper (`startup.rs`), least-privilege capabilities (`capabilities/default.json`)
- `packaging/msix/` — `AppxManifest.xml`, `build-msix.ps1`, and all 34 custom terracotta/mango PNG Store tile/icon assets (`assets/`)
- `packaging/store-assets/screenshots/` — Six `1366×768` Store listing screenshots
- `PRIVACY.md` — Offline privacy policy ready for hosting

---

## 6. Microsoft Store Submission Checklist (In Order)

1. **Reserve app name** in Microsoft Partner Center (`DeskGarden — Focus Timer`).
2. **Copy identity values** from Partner Center (**Product Identity**) and either update [AppxManifest.xml](../packaging/msix/AppxManifest.xml) or pass `-PackageName`, `-Publisher`, `-PublisherDisplayName` to `build-msix.ps1`.
3. **Rebuild Store `.msix`** (`DeskGarden-1.0.0.0-store.msix`, ~5.2 MB) and run elevated WACK (`appcert.exe`) if desired.
4. **Upload `.msix`** under Partner Center → Packages.
5. **Fill Store listing**: paste Short description, Full description, 11 features, keywords, `Productivity` category, and upload the 6 `1366×768` screenshots from `packaging/store-assets/screenshots/`.
6. **Complete Age Rating (IARC)** (all "No" → `3+` / `Everyone`) and set your public **Privacy Policy HTTPS URL**.
7. **Review Store test notes** (offline standalone app, no login required) and click **Submit to the Store**.

---

## 7. Known Minor Issues & Suggested v1.1 Ideas

### Known Minor Issues (Verified Honestly)
1. **Start with Windows inside MSIX sandbox:** Registry writes to `HKCU\...\Run` inside a Store MSIX container are virtualized per MSIX rules. [AppxManifest.xml](../packaging/msix/AppxManifest.xml) already declares a native `windows.startupTask` (`DeskGardenStartup`, `Enabled="false"`) so Windows Settings → Apps → Startup controls Store autostart reliably; non-MSIX builds use `HKCU\...\Run`.
2. **Windows toast notification click focus:** Windows `tauri-plugin-notification` dispatches `on_action` reliably while a toast banner is visible on screen; once dismissed into Windows Action Center without activation, clicking the tray icon restores the app.
3. **High-DPI WebView2 warm start:** Cold startup takes ~0.5–1.5s depending on WebView2 readiness; once hidden to tray, idle background CPU stays minimal (Rust loop sleeps when timer is inactive, UI ticks every `1000ms` only when visible-second text changes).
4. **WACK (`appcert.exe`) local run:** Requires Administrator elevation to run locally; package structure, schema validation via `makeappx.exe`, clean install/launch/uninstall/reinstall via `Add-AppxPackage`, and zero-network capability audit all passed in user mode.

### Suggested v1.1 Ideas (Not Built in v1)
- Native WinRT `StartupTask` API binding in Rust so the in-app **Start with Windows** toggle directly toggles the Store `DeskGardenStartup` task ID inside MSIX installs.
- Optional export/import backup of `deskgarden.db` as JSON so users migrating PCs can carry their forest along offline.
- Custom windowsill pot/shelf theme options (terracotta, unglazed clay, speckled ceramic) unlocked alongside tree milestones.
- Additional regional tree collections (e.g., Sundarbans mangroves, Alpine conifers) via the existing `src/trees/` registry without schema changes.
