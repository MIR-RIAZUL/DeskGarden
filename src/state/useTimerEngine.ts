import { useCallback, useEffect, useRef, useState } from "react";
import type { TimeOfDay } from "../types/garden";
import {
  clampBreakMinutes,
  clampFocusMinutes,
  computeFocusProgress,
  computeRemainingMs,
  formatCountdown,
} from "./timerMath";

export type TimerPhase =
  | "idle"
  | "focusing"
  | "paused"
  | "completed"
  | "kept_early"
  | "break"
  | "break_paused"
  | "break_done";

export interface SessionCompletedPayload {
  speciesId: string;
  startedAt: number;
  endedAt: number;
  plannedSeconds: number;
  focusedSeconds: number;
  status: "completed" | "reset";
  timeOfDay: TimeOfDay;
}

interface UseTimerEngineOptions {
  initialFocusMinutes: number;
  breakMinutes: number;
  speciesId: string;
  timeOfDay: TimeOfDay;
  onFocusComplete: (payload: SessionCompletedPayload) => Promise<void>;
  onFocusEndedEarly: (payload: SessionCompletedPayload) => Promise<void>;
  onBreakComplete: () => void;
}

export function useTimerEngine({
  initialFocusMinutes,
  breakMinutes,
  speciesId,
  timeOfDay,
  onFocusComplete,
  onFocusEndedEarly,
  onBreakComplete,
}: UseTimerEngineOptions) {
  const [focusMinutes, setFocusMinutesState] = useState<number>(() =>
    clampFocusMinutes(initialFocusMinutes)
  );
  const [phase, setPhase] = useState<TimerPhase>("idle");
  const [remainingMs, setRemainingMs] = useState<number>(
    () => clampFocusMinutes(initialFocusMinutes) * 60_000
  );
  const [keptProgress, setKeptProgress] = useState<number>(0);

  const targetEndMsRef = useRef<number | null>(null);
  const sessionStartedAtRef = useRef<number | null>(null);
  const plannedMsRef = useRef<number>(clampFocusMinutes(initialFocusMinutes) * 60_000);
  const completionGuardRef = useRef<boolean>(false);

  const callbacksRef = useRef({
    onFocusComplete,
    onFocusEndedEarly,
    onBreakComplete,
    speciesId,
    timeOfDay,
  });
  callbacksRef.current = {
    onFocusComplete,
    onFocusEndedEarly,
    onBreakComplete,
    speciesId,
    timeOfDay,
  };

  const setFocusMinutes = useCallback(
    (minutes: number) => {
      if (phase === "focusing" || phase === "paused" || phase === "break" || phase === "break_paused") {
        return;
      }
      const clamped = clampFocusMinutes(minutes);
      const nextMs = clamped * 60_000;
      setFocusMinutesState(clamped);
      plannedMsRef.current = nextMs;
      setRemainingMs(nextMs);
      setPhase("idle");
      setKeptProgress(0);
    },
    [phase]
  );

  const startFocus = useCallback(() => {
    const now = Date.now();
    const plannedMs = clampFocusMinutes(focusMinutes) * 60_000;
    plannedMsRef.current = plannedMs;
    sessionStartedAtRef.current = now;
    targetEndMsRef.current = now + plannedMs;
    completionGuardRef.current = false;
    setRemainingMs(plannedMs);
    setKeptProgress(0);
    setPhase("focusing");
  }, [focusMinutes]);

  const pause = useCallback(() => {
    if (phase === "focusing" && targetEndMsRef.current !== null) {
      const rem = computeRemainingMs(targetEndMsRef.current, Date.now());
      targetEndMsRef.current = null;
      setRemainingMs(rem);
      setPhase("paused");
    } else if (phase === "break" && targetEndMsRef.current !== null) {
      const rem = computeRemainingMs(targetEndMsRef.current, Date.now());
      targetEndMsRef.current = null;
      setRemainingMs(rem);
      setPhase("break_paused");
    }
  }, [phase]);

  const resume = useCallback(() => {
    const now = Date.now();
    if (phase === "paused") {
      targetEndMsRef.current = now + remainingMs;
      setPhase("focusing");
    } else if (phase === "break_paused") {
      targetEndMsRef.current = now + remainingMs;
      setPhase("break");
    }
  }, [phase, remainingMs]);

  const endFocusEarly = useCallback(async () => {
    if (phase !== "focusing" && phase !== "paused") return;
    const now = Date.now();
    const rem =
      phase === "focusing" && targetEndMsRef.current !== null
        ? computeRemainingMs(targetEndMsRef.current, now)
        : remainingMs;
    const plannedMs = plannedMsRef.current;
    const focusedSeconds = Math.max(0, Math.round((plannedMs - rem) / 1000));
    const currentProgress = computeFocusProgress(plannedMs, rem);

    targetEndMsRef.current = null;
    setKeptProgress(currentProgress);
    setRemainingMs(plannedMs);
    setPhase("kept_early");

    await callbacksRef.current.onFocusEndedEarly({
      speciesId: callbacksRef.current.speciesId,
      startedAt: sessionStartedAtRef.current ?? now,
      endedAt: now,
      plannedSeconds: Math.round(plannedMs / 1000),
      focusedSeconds,
      status: "reset",
      timeOfDay: callbacksRef.current.timeOfDay,
    });
  }, [phase, remainingMs]);

  const startBreak = useCallback(() => {
    const now = Date.now();
    const breakMs = clampBreakMinutes(breakMinutes) * 60_000;
    plannedMsRef.current = breakMs;
    targetEndMsRef.current = now + breakMs;
    completionGuardRef.current = false;
    setRemainingMs(breakMs);
    setPhase("break");
  }, [breakMinutes]);

  const resetToIdle = useCallback(() => {
    targetEndMsRef.current = null;
    completionGuardRef.current = false;
    const nextMs = clampFocusMinutes(focusMinutes) * 60_000;
    plannedMsRef.current = nextMs;
    setRemainingMs(nextMs);
    setKeptProgress(0);
    setPhase("idle");
  }, [focusMinutes]);

  // Timestamp-driven tick + wake/visibility sync (low-CPU cadence when hidden in tray)
  useEffect(() => {
    if (phase !== "focusing" && phase !== "break") {
      return;
    }

    let lastRenderedSecond = -1;

    const syncClock = () => {
      if (targetEndMsRef.current === null || completionGuardRef.current) return;
      const now = Date.now();
      const rem = computeRemainingMs(targetEndMsRef.current, now);
      const nextSecond = Math.ceil(rem / 1000);

      if (rem <= 0) {
        completionGuardRef.current = true;
        targetEndMsRef.current = null;
        setRemainingMs(0);

        if (phase === "focusing") {
          const plannedSecs = Math.round(plannedMsRef.current / 1000);
          setPhase("completed");
          void callbacksRef.current.onFocusComplete({
            speciesId: callbacksRef.current.speciesId,
            startedAt: sessionStartedAtRef.current ?? now - plannedMsRef.current,
            endedAt: now,
            plannedSeconds: plannedSecs,
            focusedSeconds: plannedSecs,
            status: "completed",
            timeOfDay: callbacksRef.current.timeOfDay,
          });
        } else {
          setPhase("break_done");
          callbacksRef.current.onBreakComplete();
        }
        return;
      }

      if (nextSecond !== lastRenderedSecond) {
        lastRenderedSecond = nextSecond;
        setRemainingMs(rem);
      }
    };

    syncClock();
    let intervalId = window.setInterval(
      syncClock,
      document.hidden ? 1000 : 500
    );

    const onVisibilityOrFocus = () => {
      syncClock();
      window.clearInterval(intervalId);
      intervalId = window.setInterval(
        syncClock,
        document.hidden ? 1000 : 500
      );
    };

    document.addEventListener("visibilitychange", onVisibilityOrFocus);
    window.addEventListener("focus", onVisibilityOrFocus);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibilityOrFocus);
      window.removeEventListener("focus", onVisibilityOrFocus);
    };
  }, [phase]);

  let growthProgress = 0;
  if (phase === "focusing" || phase === "paused") {
    growthProgress = computeFocusProgress(plannedMsRef.current, remainingMs);
  } else if (phase === "completed" || phase === "break" || phase === "break_paused" || phase === "break_done") {
    growthProgress = 1;
  } else if (phase === "kept_early") {
    growthProgress = keptProgress;
  }

  return {
    phase,
    focusMinutes,
    remainingMs,
    formattedTime: formatCountdown(remainingMs),
    growthProgress,
    setFocusMinutes,
    startFocus,
    pause,
    resume,
    endFocusEarly,
    startBreak,
    resetToIdle,
  };
}
