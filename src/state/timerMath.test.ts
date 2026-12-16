import { describe, expect, it } from "vitest";
import {
  clampBreakMinutes,
  clampFocusMinutes,
  computeFocusProgress,
  computeRemainingMs,
  formatCountdown,
} from "./timerMath";

describe("timerMath", () => {
  it("clamps focus minutes to 1..180 and break minutes to 1..30", () => {
    expect(clampFocusMinutes(0)).toBe(1);
    expect(clampFocusMinutes(-10)).toBe(1);
    expect(clampFocusMinutes(240)).toBe(180);
    expect(clampFocusMinutes(25)).toBe(25);
    expect(clampFocusMinutes(Number.NaN)).toBe(25);

    expect(clampBreakMinutes(0)).toBe(1);
    expect(clampBreakMinutes(45)).toBe(30);
    expect(clampBreakMinutes(5)).toBe(5);
  });

  it("computes remaining time accurately via timestamps across sleep/minimize", () => {
    const start = 1_700_000_000_000;
    const plannedMs = 25 * 60_000;
    const targetEnd = start + plannedMs;

    // 10 minutes elapsed while minimized
    const remAfter10m = computeRemainingMs(targetEnd, start + 10 * 60_000);
    expect(remAfter10m).toBe(15 * 60_000);
    expect(computeFocusProgress(plannedMs, remAfter10m)).toBeCloseTo(0.4, 5);

    // PC slept past targetEnd
    const remAfterSleep = computeRemainingMs(targetEnd, targetEnd + 30_000);
    expect(remAfterSleep).toBe(0);
    expect(computeFocusProgress(plannedMs, remAfterSleep)).toBe(1);
  });

  it("formats countdown cleanly including >99 minute sessions", () => {
    expect(formatCountdown(60_000)).toBe("01:00");
    expect(formatCountdown(59_200)).toBe("01:00");
    expect(formatCountdown(59_000)).toBe("00:59");
    expect(formatCountdown(500)).toBe("00:01");
    expect(formatCountdown(0)).toBe("00:00");
    expect(formatCountdown(120 * 60_000)).toBe("120:00");
  });
});
