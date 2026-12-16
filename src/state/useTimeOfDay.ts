import { useEffect, useState } from "react";
import type { TimeOfDay } from "../types/garden";

const VALID_PHASES: TimeOfDay[] = ["morning", "day", "evening", "night"];

function readQueryOverride(): TimeOfDay | null {
  if (typeof window === "undefined") return null;
  const param = new URLSearchParams(window.location.search).get("tod");
  if (param && VALID_PHASES.includes(param as TimeOfDay)) {
    return param as TimeOfDay;
  }
  return null;
}

export function resolveTimeOfDay(date: Date = new Date()): TimeOfDay {
  const override = readQueryOverride();
  if (override) return override;
  const hour = date.getHours();
  if (hour >= 5 && hour < 11) return "morning";
  if (hour >= 11 && hour < 17) return "day";
  if (hour >= 17 && hour < 21) return "evening";
  return "night";
}

export const TIME_OF_DAY_GREETINGS: Record<TimeOfDay, string> = {
  morning: "Good morning — fresh light on the sill",
  day: "Quiet afternoon — steady light for deep work",
  evening: "Good evening — warm dusk across the desk",
  night: "Quiet night — calm lamplight by the window",
};

export const TIME_OF_DAY_LABELS: Record<TimeOfDay, string> = {
  morning: "Morning",
  day: "Day",
  evening: "Evening",
  night: "Night",
};

export function useTimeOfDay(): TimeOfDay {
  const [phase, setPhase] = useState<TimeOfDay>(() => resolveTimeOfDay());

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = resolveTimeOfDay();
      setPhase((prev) => (prev === next ? prev : next));
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return phase;
}
