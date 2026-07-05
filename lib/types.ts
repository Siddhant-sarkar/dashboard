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

export type WeightUnit = "lb" | "kg";

export type WorkoutSet = {
  id: number;
  workoutId: number;
  exerciseName: string;
  setOrder: number;
  weight: number | null;
  weightUnit: WeightUnit;
  reps: number;
};

export type Workout = {
  id: number;
  date: string; // YYYY-MM-DD
  name: string | null;
  caloriesBurned: number | null;
  notes: string | null;
  createdAt: string;
  sets: WorkoutSet[];
};

export type Food = {
  id: number;
  name: string;
  calories: number; // per serving
  servingSize: string | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  createdAt: string;
};

export type Meal = "breakfast" | "lunch" | "dinner" | "snack";

export type FoodLog = {
  id: number;
  foodId: number | null;
  name: string;
  quantity: number;
  calories: number;
  meal: Meal | null;
  date: string; // YYYY-MM-DD
  createdAt: string;
};

export type BodyMeasurement = {
  id: number;
  date: string; // YYYY-MM-DD
  weight: number | null;
  weightUnit: WeightUnit;
  bodyFatPct: number | null;
  notes: string | null;
  updatedAt: string;
};

export type TimeCategory = {
  id: number;
  name: string;
  archived: boolean;
  sortOrder: number;
  createdAt: string;
};

export type TimeEntry = {
  id: number;
  categoryId: number;
  startTime: string; // ISO datetime
  endTime: string | null; // null while running
  durationSeconds: number | null; // null while running
  createdAt: string;
};
