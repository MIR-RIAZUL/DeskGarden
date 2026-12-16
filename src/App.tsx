import { useEffect, useState } from "react";
import { NavHeader } from "./components/NavHeader";
import { CollectionScreen } from "./screens/CollectionScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { StatsScreen } from "./screens/StatsScreen";
import {
  getBootstrapState,
  setActiveSpecies,
  updateGardenName,
  updateSettings,
} from "./services/tauriBridge";
import type { AppRoute, AppSettings, BootstrapState } from "./types/garden";

export function App() {
  const [state, setState] = useState<BootstrapState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [route, setRoute] = useState<AppRoute>("home");

  useEffect(() => {
    let active = true;
    getBootstrapState()
      .then((data) => {
        if (active) setState(data);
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

  if (!state) {
    return (
      <main className="app-shell" style={{ alignItems: "center", justifyContent: "center" }}>
        <span className="text-secondary">Opening your garden…</span>
      </main>
    );
  }

  async function handleSelectSpecies(speciesId: string) {
    const profile = await setActiveSpecies(speciesId);
    setState((prev) => (prev ? { ...prev, profile } : prev));
    setRoute("home");
  }

  async function handleRenameGarden(name: string) {
    const profile = await updateGardenName(name);
    setState((prev) => (prev ? { ...prev, profile } : prev));
  }

  async function handleUpdateSettings(next: AppSettings) {
    const settings = await updateSettings(next);
    setState((prev) => (prev ? { ...prev, settings } : prev));
  }

  return (
    <div className="app-shell">
      <NavHeader
        activeRoute={route}
        onNavigate={setRoute}
      />
      <main
        className="app-main"
        style={{ padding: "12px 24px 16px" }}
      >
        {route === "home" && (
          <HomeScreen profile={state.profile} settings={state.settings} />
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
          />
        )}
      </main>
    </div>
  );
}

export default App;
