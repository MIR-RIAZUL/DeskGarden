import { useState } from "react";
import { PencilIcon } from "../components/CustomIcons";
import { TREE_SPECIES, formatUnlockDuration } from "../trees/registry";
import type { GardenProfile, GardenStats, UnlockedTreeRecord } from "../types/garden";

interface CollectionScreenProps {
  profile: GardenProfile;
  unlockedTrees: UnlockedTreeRecord[];
  stats: GardenStats;
  onSelectSpecies: (speciesId: string) => Promise<void>;
  onRenameGarden: (name: string) => Promise<void>;
}

type FilterTab = "all" | "unlocked" | "south-asia" | "world";

export function CollectionScreen({
  profile,
  unlockedTrees,
  stats,
  onSelectSpecies,
  onRenameGarden,
}: CollectionScreenProps) {
  const [filter, setFilter] = useState<FilterTab>("all");
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(profile.gardenName);

  const unlockedSet = new Set(unlockedTrees.map((t) => t.speciesId));
  const totalMinutes = Math.floor(stats.totalSeconds / 60);

  const visibleTrees = TREE_SPECIES.filter((tree) => {
    if (filter === "unlocked") return unlockedSet.has(tree.id);
    if (filter === "south-asia") return tree.region === "south-asia";
    if (filter === "world") return tree.region === "world";
    return true;
  });

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    await onRenameGarden(draftName);
    setEditingName(false);
  }

  return (
    <div className="screen-enter" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          {editingName ? (
            <form onSubmit={saveName} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <input
                className="paper-input"
                style={{ width: "240px", padding: "6px 10px" }}
                value={draftName}
                maxLength={40}
                onChange={(e) => setDraftName(e.target.value)}
                autoFocus
              />
              <button type="submit" className="btn btn-primary" style={{ padding: "7px 14px" }}>
                Save
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setDraftName(profile.gardenName);
                  setEditingName(false);
                }}
              >
                Cancel
              </button>
            </form>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 className="text-h1">{profile.gardenName}</h1>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  setDraftName(profile.gardenName);
                  setEditingName(true);
                }}
                title="Rename garden"
                style={{ padding: "6px" }}
              >
                <PencilIcon size={14} />
              </button>
            </div>
          )}
          <p className="text-secondary" style={{ margin: 0 }}>
            {unlockedTrees.length} of {TREE_SPECIES.length} trees unlocked · {totalMinutes} min
            total focus
          </p>
        </div>

        <div style={{ display: "flex", gap: "6px" }}>
          {(
            [
              { id: "all", label: `All (${TREE_SPECIES.length})` },
              { id: "unlocked", label: `Unlocked (${unlockedTrees.length})` },
              { id: "south-asia", label: "South Asia (16)" },
              { id: "world", label: "World (20)" },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              style={{
                padding: "6px 12px",
                borderRadius: "var(--radius-pill)",
                fontSize: "13px",
                fontWeight: filter === tab.id ? 600 : 500,
                backgroundColor: filter === tab.id ? "var(--sage-wash)" : "transparent",
                color: filter === tab.id ? "var(--green-deep)" : "var(--ink-secondary)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
          gap: "16px",
        }}
      >
        {visibleTrees.map((tree) => {
          const isUnlocked = unlockedSet.has(tree.id);
          const isActive = profile.activeSpeciesId === tree.id;

          return (
            <article
              key={tree.id}
              className="paper-card"
              style={{
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "12px",
                opacity: isUnlocked ? 1 : 0.78,
                borderColor: isActive ? "var(--green-deep)" : "var(--border-warm)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="text-caption">
                    {tree.region === "south-asia" ? "South Asia" : "World"}
                  </span>
                  {isActive && (
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: "var(--radius-pill)",
                        backgroundColor: "var(--sage-wash)",
                        color: "var(--green-deep)",
                      }}
                    >
                      Active
                    </span>
                  )}
                </div>

                <h2 className="text-h2" style={{ marginTop: "4px" }}>
                  {tree.name}
                </h2>
                <span className="text-caption" style={{ fontStyle: "italic" }}>
                  {tree.latinName}
                </span>
              </div>

              <p className="text-caption" style={{ margin: 0, color: "var(--ink-secondary)" }}>
                {tree.silhouetteNote}
              </p>

              <div style={{ paddingTop: "6px", borderTop: "1px solid var(--border-warm)" }}>
                {isUnlocked ? (
                  <button
                    type="button"
                    className={isActive ? "btn btn-secondary" : "btn btn-primary"}
                    style={{ width: "100%", padding: "7px 12px", fontSize: "13px" }}
                    disabled={isActive}
                    onClick={() => onSelectSpecies(tree.id)}
                  >
                    {isActive ? "Growing in garden" : "Select to grow"}
                  </button>
                ) : (
                  <span className="text-caption">
                    Unlocks at {formatUnlockDuration(tree.unlockMinutes)}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
