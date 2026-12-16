import { invoke } from "@tauri-apps/api/core";
import type {
  AppSettings,
  BootstrapState,
  GardenProfile,
  GardenStats,
  RecordSessionInput,
  RecordSessionResult,
} from "../types/garden";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

const FALLBACK_KEY = "deskgarden_browser_preview_v1";

function getBrowserFallbackState(): BootstrapState {
  const raw = localStorage.getItem(FALLBACK_KEY);
  if (raw) {
    return JSON.parse(raw) as BootstrapState;
  }
  const now = Date.now();
  const initial: BootstrapState = {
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
      miniPosX: null,
      miniPosY: null,
    },
    unlockedTrees: [
      { speciesId: "mango", unlockedAt: now, timesCompleted: 0, totalFocusedSeconds: 0 },
      { speciesId: "oak", unlockedAt: now, timesCompleted: 0, totalFocusedSeconds: 0 },
    ],
    stats: {
      todaySeconds: 0,
      todaySessions: 0,
      weekSeconds: 0,
      weekSessions: 0,
      totalSeconds: 0,
      totalSessions: 0,
      currentStreak: 0,
      lastSevenDays: [],
      recentSessions: [],
    },
    dbPath: "Browser Preview (localStorage)",
  };
  localStorage.setItem(FALLBACK_KEY, JSON.stringify(initial));
  return initial;
}

function saveBrowserFallbackState(state: BootstrapState): void {
  localStorage.setItem(FALLBACK_KEY, JSON.stringify(state));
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
  saveBrowserFallbackState(state);
  return {
    newlyUnlockedSpeciesIds: [],
    unlockedTrees: state.unlockedTrees,
    stats: state.stats,
  };
}

export async function getStats(): Promise<GardenStats> {
  if (isTauriRuntime()) {
    return invoke<GardenStats>("cmd_get_stats");
  }
  return getBrowserFallbackState().stats;
}
