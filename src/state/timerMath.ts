export function clampFocusMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return 25;
  return Math.min(180, Math.max(1, Math.round(minutes)));
}

export function clampBreakMinutes(minutes: number): number {
  if (!Number.isFinite(minutes)) return 5;
  return Math.min(30, Math.max(1, Math.round(minutes)));
}

/**
 * Computes remaining milliseconds using wall-clock target timestamp so
 * minimized windows or brief PC sleep never cause timer drift.
 */
export function computeRemainingMs(targetEndMs: number, nowMs: number): number {
  return Math.max(0, targetEndMs - nowMs);
}

/**
 * Computes elapsed focus progress in [0, 1].
 */
export function computeFocusProgress(plannedMs: number, remainingMs: number): number {
  if (plannedMs <= 0) return 0;
  const elapsed = plannedMs - Math.max(0, remainingMs);
  return Math.min(1, Math.max(0, elapsed / plannedMs));
}

/**
 * Formats milliseconds into MM:SS (supports >99 minutes cleanly, e.g. 120:00).
 */
export function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}
