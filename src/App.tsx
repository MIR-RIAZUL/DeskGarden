import { emit, listen } from "@tauri-apps/api/event";
import { useCallback, useEffect, useRef, useState } from "react";
import { NavHeader } from "./components/NavHeader";
import { CollectionScreen } from "./screens/CollectionScreen";
import { HomeScreen } from "./screens/HomeScreen";
import type { TimerSyncPayload } from "./screens/MiniModeScreen";
import { OnboardingScreen } from "./screens/OnboardingScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { StatsScreen } from "./screens/StatsScreen";
import { playBreakEndChime, playCompletionChime } from "./services/audioChimes";
import { notifyDesktop } from "./services/notifications";
import {
  completeOnboarding,
  getBootstrapState,
  openMiniMode,
  recordFocusSession,
  resetAllData,
  setActiveSpecies,
  syncTrayState,
  updateGardenName,
  updateSettings,
} from "./services/tauriBridge";
import { useTimeOfDay } from "./state/useTimeOfDay";
import { type SessionCompletedPayload, useTimerEngine } from "./state/useTimerEngine";
import { getTreeById } from "./trees/registry";
import type { AppRoute, AppSettings, BootstrapState } from "./types/garden";

function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

function ActiveGardenApp({
  initialState,
  onResetComplete,
}: {
  initialState: BootstrapState;
  onResetComplete: (fresh: BootstrapState) => void;
}) {
  const [state, setState] = useState<BootstrapState>(initialState);
  const [route, setRoute] = useState<AppRoute>("home");
  const [justUnlockedNames, setJustUnlockedNames] = useState<string[]>([]);
  const timeOfDay = useTimeOfDay();

  useEffect(() => {
    document.documentElement.dataset.reducedMotion = state.settings.reducedMotion
      ? "true"
      : "false";
  }, [state.settings.reducedMotion]);

  const activeTree = getTreeById(state.profile.activeSpeciesId);

  const handleRecordSession = useCallback(
    async (payload: SessionCompletedPayload): Promise<string[]> => {
      const result = await recordFocusSession(payload);
      setState((prev) => ({
        ...prev,
        unlockedTrees: result.unlockedTrees,
        shelfPlants: result.shelfPlants,
        totalPlantsCount: result.totalPlantsCount,
        stats: result.stats,
      }));
      return result.newlyUnlockedSpeciesIds;
    },
    []
  );

  const timer = useTimerEngine({
    initialFocusMinutes: state.settings.defaultFocusMinutes || 25,
    breakMinutes: state.settings.breakMinutes || 5,
    speciesId: state.profile.activeSpeciesId,
    timeOfDay,
    onFocusComplete: async (payload) => {
      if (state.settings.soundEnabled) {
        playCompletionChime();
      }
      if (state.settings.breakReminderEnabled) {
        void notifyDesktop(
          `${activeTree.name} grown`,
          `Your focus session is complete. Take a ${state.settings.breakMinutes}-minute break when ready.`
        );
      }
      const newlyUnlocked = await handleRecordSession(payload);
      setJustUnlockedNames(newlyUnlocked.map((id) => getTreeById(id).name));
    },
    onFocusEndedEarly: async (payload) => {
      await handleRecordSession(payload);
    },
    onBreakComplete: () => {
      if (state.settings.soundEnabled) {
        playBreakEndChime();
      }
      if (state.settings.breakReminderEnabled) {
        void notifyDesktop("Break complete", "Ready for another quiet session whenever you are.");
      }
    },
  });

  const togglePrimaryAction = useCallback(() => {
    if (timer.phase === "idle" || timer.phase === "kept_early") {
      setJustUnlockedNames([]);
      timer.startFocus();
    } else if (timer.phase === "focusing" || timer.phase === "break") {
      timer.pause();
    } else if (timer.phase === "paused" || timer.phase === "break_paused") {
      timer.resume();
    } else if (timer.phase === "completed" || timer.phase === "break_done") {
      setJustUnlockedNames([]);
      timer.resetToIdle();
    }
  }, [timer]);

  const toggleRef = useRef(togglePrimaryAction);
  toggleRef.current = togglePrimaryAction;

  const syncPayload: TimerSyncPayload = {
    phase: timer.phase,
    formattedTime: timer.formattedTime,
    growthProgress: timer.growthProgress,
    speciesId: state.profile.activeSpeciesId,
    timeOfDay,
    gardenName: state.profile.gardenName,
    reducedMotion: state.settings.reducedMotion,
  };

  const syncPayloadRef = useRef(syncPayload);
  syncPayloadRef.current = syncPayload;

  // Broadcast live state to Mini Mode & System Tray
  useEffect(() => {
    let toggleLabel = "Start focusing";
    if (timer.phase === "focusing" || timer.phase === "break") toggleLabel = "Pause";
    else if (timer.phase === "paused" || timer.phase === "break_paused") toggleLabel = "Resume";
    else if (timer.phase === "completed" || timer.phase === "break_done") {
      toggleLabel = "Focus again";
    }

    const tooltip =
      timer.phase === "focusing" || timer.phase === "paused"
        ? `DeskGarden — ${timer.formattedTime} (${activeTree.name})`
        : timer.phase === "break" || timer.phase === "break_paused"
        ? `DeskGarden — Break ${timer.formattedTime}`
        : `DeskGarden — ${state.profile.gardenName}`;

    void syncTrayState(toggleLabel, tooltip);
    if (isTauriRuntime()) {
      void emit("deskgarden://timer-sync", syncPayload);
    }
  }, [
    timer.phase,
    timer.formattedTime,
    timer.growthProgress,
    state.profile.activeSpeciesId,
    state.profile.gardenName,
    state.settings.reducedMotion,
    timeOfDay,
    activeTree.name,
  ]);

  // Listen to System Tray and Mini Mode commands
  useEffect(() => {
    if (!isTauriRuntime()) return;

    const u1 = listen("deskgarden://tray-toggle", () => toggleRef.current());
    const u2 = listen("deskgarden://mini-toggle", () => toggleRef.current());
    const u3 = listen("deskgarden://mini-ready", () => {
      void emit("deskgarden://timer-sync", syncPayloadRef.current);
    });

    return () => {
      void u1.then((fn) => fn());
      void u2.then((fn) => fn());
      void u3.then((fn) => fn());
    };
  }, []);

  // Global in-app Ctrl+Space shortcut (without conflicting with inputs)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if (e.ctrlKey && e.code === "Space") {
        e.preventDefault();
        toggleRef.current();
      } else if (e.ctrlKey && (e.key === "m" || e.key === "M")) {
        e.preventDefault();
        void openMiniMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleSelectSpecies(speciesId: string) {
    const profile = await setActiveSpecies(speciesId);
    setState((prev) => ({ ...prev, profile }));
    setRoute("home");
  }

  async function handleRenameGarden(name: string) {
    const profile = await updateGardenName(name);
    setState((prev) => ({ ...prev, profile }));
  }

  async function handleUpdateSettings(next: AppSettings) {
    const saved = await updateSettings(next);
    setState((prev) => ({ ...prev, settings: saved }));
    if (
      timer.phase === "idle" &&
      saved.defaultFocusMinutes !== state.settings.defaultFocusMinutes
    ) {
      timer.setFocusMinutes(saved.defaultFocusMinutes);
    }
  }

  function handleChangeDefaultFocusMinutes(minutes: number) {
    if (state.settings.defaultFocusMinutes === minutes) return;
    void handleUpdateSettings({ ...state.settings, defaultFocusMinutes: minutes });
  }

  async function handleResetAllData() {
    const fresh = await resetAllData();
    setState(fresh);
    setJustUnlockedNames([]);
    timer.setFocusMinutes(fresh.settings.defaultFocusMinutes);
    setRoute("home");
    onResetComplete(fresh);
  }

  return (
    <div className="app-shell">
      <NavHeader
        activeRoute={route}
        onNavigate={setRoute}
        onOpenMiniMode={() => void openMiniMode()}
      />
      <main className="app-main" style={{ padding: "12px 24px 16px" }}>
        {route === "home" && (
          <HomeScreen
            profile={state.profile}
            settings={state.settings}
            stats={state.stats}
            shelfPlants={state.shelfPlants}
            timeOfDay={timeOfDay}
            timer={timer}
            justUnlockedNames={justUnlockedNames}
            onClearJustUnlocked={() => setJustUnlockedNames([])}
            onChangeDefaultFocusMinutes={handleChangeDefaultFocusMinutes}
          />
        )}
        {route === "collection" && (
          <CollectionScreen
            profile={state.profile}
            unlockedTrees={state.unlockedTrees}
            stats={state.stats}
            onSelectSpecies={handleSelectSpecies}
            onRenameGarden={handleRenameGarden}
          />
        )}
        {route === "stats" && <StatsScreen stats={state.stats} />}
        {route === "settings" && (
          <SettingsScreen
            settings={state.settings}
            dbPath={state.dbPath}
            onUpdateSettings={handleUpdateSettings}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>
    </div>
  );
}

export function App() {
  const [initialState, setInitialState] = useState<BootstrapState | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getBootstrapState()
      .then((data) => {
        if (active) setInitialState(data);
      })
      .catch((err) => {
        if (active) setError(String(err));
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <main
        className="app-shell"
        style={{ alignItems: "center", justifyContent: "center", padding: "32px" }}
      >
        <div className="paper-card" style={{ padding: "24px", maxWidth: "420px" }}>
          <h1 className="text-h2">Could not open local garden</h1>
          <p className="text-secondary" style={{ marginTop: "8px" }}>
            {error}
          </p>
        </div>
      </main>
    );
  }

  if (!initialState) {
    return (
      <main className="app-shell" style={{ alignItems: "center", justifyContent: "center" }}>
        <span className="text-secondary">Opening your garden…</span>
      </main>
    );
  }

  if (!initialState.profile.onboardingCompleted) {
    return (
      <OnboardingScreen
        initialGardenName={initialState.profile.gardenName}
        onComplete={async (gardenName, starterSpeciesId) => {
          const profile = await completeOnboarding(gardenName, starterSpeciesId);
          setInitialState((prev) => (prev ? { ...prev, profile } : prev));
        }}
      />
    );
  }

  return (
    <ActiveGardenApp
      initialState={initialState}
      onResetComplete={setInitialState}
    />
  );
}

export default App;
