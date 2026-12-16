import { TREE_SPECIES } from "../trees/registry";
import type { TreeSpeciesMeta } from "../types/tree";

/** Deterministic tree of the day: same species all day, rotates daily, offline. */
export function treeOfTheDay(date: Date = new Date(), species: TreeSpeciesMeta[] = TREE_SPECIES): TreeSpeciesMeta {
  const dayNumber = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  const index = ((dayNumber % species.length) + species.length) % species.length;
  return species[index];
}

export interface NextUnlock {
  tree: TreeSpeciesMeta;
  remainingMinutes: number;
  /** Progress from the previous unlock threshold to this one, 0-100. */
  progressPct: number;
}

/** Next species to unlock by total focus time, or null when all 36 are unlocked. */
export function nextUnlock(totalSeconds: number, species: TreeSpeciesMeta[] = TREE_SPECIES): NextUnlock | null {
  const totalMinutes = Math.max(0, totalSeconds) / 60;
  const sorted = [...species].sort((a, b) => a.unlockMinutes - b.unlockMinutes);
  const next = sorted.find((t) => t.unlockMinutes > totalMinutes);
  if (!next) return null;
  const previous = [...sorted].reverse().find((t) => t.unlockMinutes <= totalMinutes);
  const from = previous ? previous.unlockMinutes : 0;
  const span = Math.max(1, next.unlockMinutes - from);
  const progressPct = Math.min(100, Math.max(0, Math.round(((totalMinutes - from) / span) * 100)));
  return { tree: next, remainingMinutes: Math.max(1, Math.ceil(next.unlockMinutes - totalMinutes)), progressPct };
}
