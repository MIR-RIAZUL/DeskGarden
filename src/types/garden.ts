export type TimeOfDay = "morning" | "day" | "evening" | "night";

export type AppRoute = "home" | "collection" | "stats" | "settings";

export interface GardenProfile {
  gardenName: string;
  activeSpeciesId: string;
  onboardingCompleted: boolean;
  createdAt: number;
}

export interface AppSettings {
  defaultFocusMinutes: number;
  breakMinutes: number;
  breakReminderEnabled: boolean;
  soundEnabled: boolean;
  startWithWindows: boolean;
  reducedMotion: boolean;
  miniPosX: number | null;
  miniPosY: number | null;
}

export interface UnlockedTreeRecord {
  speciesId: string;
  unlockedAt: number;
  timesCompleted: number;
  totalFocusedSeconds: number;
}

export interface GardenPlantRecord {
  id: string;
  speciesId: string;
  grownAt: number;
  focusedSeconds: number;
}

export interface FocusSessionRecord {
  id: string;
  speciesId: string;
  startedAt: number;
  endedAt: number;
  plannedSeconds: number;
  focusedSeconds: number;
  status: "completed" | "reset";
  localDate: string;
  timeOfDay: TimeOfDay;
}

export interface DailyFocusPoint {
  date: string;
  label: string;
  focusedSeconds: number;
  sessionsCount: number;
}

export interface GardenStats {
  todaySeconds: number;
  todaySessions: number;
  weekSeconds: number;
  weekSessions: number;
  totalSeconds: number;
  totalSessions: number;
  currentStreak: number;
  lastSevenDays: DailyFocusPoint[];
  recentSessions: FocusSessionRecord[];
}

export interface BootstrapState {
  profile: GardenProfile;
  settings: AppSettings;
  unlockedTrees: UnlockedTreeRecord[];
  shelfPlants: GardenPlantRecord[];
  totalPlantsCount: number;
  stats: GardenStats;
  dbPath: string;
}

export interface RecordSessionInput {
  speciesId: string;
  startedAt: number;
  endedAt: number;
  plannedSeconds: number;
  focusedSeconds: number;
  status: "completed" | "reset";
  timeOfDay: TimeOfDay;
}

export interface RecordSessionResult {
  newlyUnlockedSpeciesIds: string[];
  unlockedTrees: UnlockedTreeRecord[];
  shelfPlants: GardenPlantRecord[];
  totalPlantsCount: number;
  stats: GardenStats;
}
