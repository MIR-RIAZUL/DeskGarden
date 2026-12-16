import { invoke } from "@tauri-apps/api/core";
import { TREE_SPECIES } from "../trees/registry";
import type {
  AppSettings,
  BootstrapState,
  DailyFocusPoint,
  GardenProfile,
  GardenStats,
  RecordSessionInput,
  RecordSessionResult,
} from "../types/garden";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

const FALLBACK_KEY = "deskgarden_browser_preview_v1";

function buildEmptySevenDays(): DailyFocusPoint[] {
  const days: DailyFocusPoint[] = [];
  const today = new Date();
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    days.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-US", { weekday: "short" }),
      focusedSeconds: 0,
      sessionsCount: 0,
    });
  }
  return days;
}

function createInitialFallbackState(): BootstrapState {
  const now = Date.now();
  return {
    profile: {
      gardenName: "Sunny Sill",
      activeSpeciesId: "mango",
      onboardingCompleted: false,
      createdAt: now,
    },
    settings: {
      defaultFocusMinutes: 25,
      breakMinutes: 5,
      breakReminderEnabled: true,
      soundEnabled: true,
      startWithWindows: false,
      reducedMotion: false,
      miniPosX: null,
      miniPosY: null,
    },
    unlockedTrees: [
      { speciesId: "mango", unlockedAt: now, timesCompleted: 0, totalFocusedSeconds: 0 },
      { speciesId: "oak", unlockedAt: now, timesCompleted: 0, totalFocusedSeconds: 0 },
    ],
    shelfPlants: [],
    totalPlantsCount: 0,
    stats: {
      todaySeconds: 0,
      todaySessions: 0,
      weekSeconds: 0,
      weekSessions: 0,
      totalSeconds: 0,
      totalSessions: 0,
      currentStreak: 0,
      lastSevenDays: buildEmptySevenDays(),
      recentSessions: [],
    },
    dbPath: "Browser Preview (localStorage)",
  };
}

function getBrowserFallbackState(): BootstrapState {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BootstrapState>;
      if (parsed && parsed.profile && parsed.settings && parsed.stats) {
        const base = createInitialFallbackState();
        return {
          ...base,
          ...parsed,
          settings: { ...base.settings, ...parsed.settings },
          stats: {
            ...base.stats,
            ...parsed.stats,
            lastSevenDays:
              Array.isArray(parsed.stats.lastSevenDays) &&
              parsed.stats.lastSevenDays.length === 7
                ? parsed.stats.lastSevenDays
                : base.stats.lastSevenDays,
          },
          shelfPlants: Array.isArray(parsed.shelfPlants) ? parsed.shelfPlants : [],
          totalPlantsCount:
            typeof parsed.totalPlantsCount === "number" ? parsed.totalPlantsCount : 0,
        };
      }
    }
  } catch {
    // Corrupted localStorage falls back cleanly
  }
  const initial = createInitialFallbackState();
  saveBrowserFallbackState(initial);
  return initial;
}

function saveBrowserFallbackState(state: BootstrapState): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function getBootstrapState(): Promise<BootstrapState> {
  if (isTauriRuntime()) {
    return invoke<BootstrapState>("get_bootstrap_state");
  }
  return getBrowserFallbackState();
}

export async function completeOnboarding(
  gardenName: string,
  starterSpeciesId: string
): Promise<GardenProfile> {
  if (isTauriRuntime()) {
    return invoke<GardenProfile>("cmd_complete_onboarding", {
      gardenName,
      starterSpeciesId,
    });
  }
  const state = getBrowserFallbackState();
  state.profile.gardenName = gardenName.trim() || "Sunny Sill";
  state.profile.activeSpeciesId = starterSpeciesId === "oak" ? "oak" : "mango";
  state.profile.onboardingCompleted = true;
  saveBrowserFallbackState(state);
  return state.profile;
}

export async function updateGardenName(gardenName: string): Promise<GardenProfile> {
  if (isTauriRuntime()) {
    return invoke<GardenProfile>("cmd_update_garden_name", { gardenName });
  }
  const state = getBrowserFallbackState();
  state.profile.gardenName = gardenName.trim() || "My Desk Garden";
  saveBrowserFallbackState(state);
  return state.profile;
}

export async function setActiveSpecies(speciesId: string): Promise<GardenProfile> {
  if (isTauriRuntime()) {
    return invoke<GardenProfile>("cmd_set_active_species", { speciesId });
  }
  const state = getBrowserFallbackState();
  if (state.unlockedTrees.some((t) => t.speciesId === speciesId)) {
    state.profile.activeSpeciesId = speciesId;
    saveBrowserFallbackState(state);
  }
  return state.profile;
}

export async function updateSettings(settings: AppSettings): Promise<AppSettings> {
  if (isTauriRuntime()) {
    return invoke<AppSettings>("cmd_update_settings", { settings });
  }
  const state = getBrowserFallbackState();
  state.settings = settings;
  saveBrowserFallbackState(state);
  return settings;
}

export async function recordFocusSession(
  input: RecordSessionInput
): Promise<RecordSessionResult> {
  if (isTauriRuntime()) {
    return invoke<RecordSessionResult>("cmd_record_focus_session", { input });
  }

  const state = getBrowserFallbackState();
  const todayStr = new Date().toISOString().slice(0, 10);
  const newlyUnlocked: string[] = [];

  if (input.status === "completed") {
    const newPlant = {
      id: `${input.endedAt}-${Math.random().toString(36).slice(2, 8)}`,
      speciesId: input.speciesId,
      grownAt: input.endedAt,
      focusedSeconds: input.focusedSeconds,
    };
    state.shelfPlants = [newPlant, ...state.shelfPlants].slice(0, 4);
    state.totalPlantsCount += 1;

    state.stats.todaySeconds += input.focusedSeconds;
    state.stats.todaySessions += 1;
    state.stats.weekSeconds += input.focusedSeconds;
    state.stats.weekSessions += 1;
    state.stats.totalSeconds += input.focusedSeconds;
    state.stats.totalSessions += 1;
    state.stats.currentStreak = Math.max(1, state.stats.currentStreak);

    const todayPoint = state.stats.lastSevenDays.find((d) => d.date === todayStr);
    if (todayPoint) {
      todayPoint.focusedSeconds += input.focusedSeconds;
      todayPoint.sessionsCount += 1;
    }

    state.stats.recentSessions = [
      {
        id: newPlant.id,
        speciesId: input.speciesId,
        startedAt: input.startedAt,
        endedAt: input.endedAt,
        plannedSeconds: input.plannedSeconds,
        focusedSeconds: input.focusedSeconds,
        status: "completed" as const,
        localDate: todayStr,
        timeOfDay: input.timeOfDay,
      },
      ...state.stats.recentSessions,
    ].slice(0, 10);

    const existing = state.unlockedTrees.find((t) => t.speciesId === input.speciesId);
    if (existing) {
      existing.timesCompleted += 1;
      existing.totalFocusedSeconds += input.focusedSeconds;
    }

    for (const species of TREE_SPECIES) {
      if (
        state.stats.totalSeconds >= species.unlockMinutes * 60 &&
        !state.unlockedTrees.some((t) => t.speciesId === species.id)
      ) {
        state.unlockedTrees.push({
          speciesId: species.id,
          unlockedAt: input.endedAt,
          timesCompleted: 0,
          totalFocusedSeconds: 0,
        });
        newlyUnlocked.push(species.id);
      }
    }
  }

  saveBrowserFallbackState(state);
  return {
    newlyUnlockedSpeciesIds: newlyUnlocked,
    unlockedTrees: state.unlockedTrees,
    shelfPlants: state.shelfPlants,
    totalPlantsCount: state.totalPlantsCount,
    stats: state.stats,
  };
}

export async function getStats(): Promise<GardenStats> {
  if (isTauriRuntime()) {
    return invoke<GardenStats>("cmd_get_stats");
  }
  return getBrowserFallbackState().stats;
}

export async function resetAllData(): Promise<BootstrapState> {
  if (isTauriRuntime()) {
    return invoke<BootstrapState>("cmd_reset_all_data");
  }
  localStorage.removeItem(FALLBACK_KEY);
  return getBrowserFallbackState();
}

export async function openMiniMode(): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("cmd_open_mini_mode");
  }
}

export async function closeMiniMode(): Promise<void> {
  if (isTauriRuntime()) {
    await invoke("cmd_close_mini_mode");
  }
}

export async function syncTrayState(toggleLabel: string, tooltip: string): Promise<void> {
  if (isTauriRuntime()) {
    try {
      await invoke("cmd_sync_tray_state", { toggleLabel, tooltip });
    } catch {
      // Ignore if tray unavailable
    }
  }
}
