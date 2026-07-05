export type HabitFrequency = "daily" | "weekly" | "custom";

export type Habit = {
  id: number;
  name: string;
  frequency: HabitFrequency;
  customDays: number[] | null; // 0=Sun .. 6=Sat, only for 'custom'
  archived: boolean;
  sortOrder: number;
  createdAt: string;
};

export type HabitLog = {
  id: number;
  habitId: number;
  date: string; // YYYY-MM-DD
  completed: boolean;
};

export type GoalStatus = "not_started" | "in_progress" | "done";

export type Goal = {
  id: number;
  title: string;
  description: string | null;
  targetDate: string | null;
  status: GoalStatus;
  progress: number | null;
  createdAt: string;
  updatedAt: string;
};

export type Achievement = {
  id: number;
  title: string;
  description: string | null;
  dateAchieved: string; // YYYY-MM-DD
  createdAt: string;
};

export type WeeklyNote = {
  id: number;
  weekStart: string; // YYYY-MM-DD, Monday
  content: string;
  updatedAt: string;
};
