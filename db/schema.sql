-- Personal dashboard schema (Turso / libSQL, SQLite-compatible)

CREATE TABLE IF NOT EXISTS habits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  frequency TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'custom')),
  custom_days TEXT, -- JSON array of weekday ints (0=Sun..6=Sat), only used when frequency='custom'
  archived INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS habit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  date TEXT NOT NULL, -- 'YYYY-MM-DD'
  completed INTEGER NOT NULL DEFAULT 1,
  UNIQUE (habit_id, date)
);

CREATE INDEX IF NOT EXISTS idx_habit_logs_habit_date ON habit_logs (habit_id, date);

CREATE TABLE IF NOT EXISTS goals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  target_date TEXT, -- 'YYYY-MM-DD'
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'done')),
  progress INTEGER CHECK (progress IS NULL OR (progress >= 0 AND progress <= 100)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  date_achieved TEXT NOT NULL, -- 'YYYY-MM-DD'
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_achievements_date ON achievements (date_achieved);

CREATE TABLE IF NOT EXISTS weekly_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  week_start TEXT NOT NULL UNIQUE, -- 'YYYY-MM-DD', Monday of the week
  content TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Health tracking --------------------------------------------------------

CREATE TABLE IF NOT EXISTS workouts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL, -- 'YYYY-MM-DD'
  name TEXT, -- optional label, e.g. "Push day"
  calories_burned INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_workouts_date ON workouts (date);

CREATE TABLE IF NOT EXISTS workout_sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  workout_id INTEGER NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  exercise_name TEXT NOT NULL,
  set_order INTEGER NOT NULL DEFAULT 0,
  weight REAL, -- nullable for bodyweight exercises
  weight_unit TEXT NOT NULL DEFAULT 'lb' CHECK (weight_unit IN ('lb', 'kg')),
  reps INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_workout_sets_workout ON workout_sets (workout_id, set_order);

-- Reference catalog of foods with known calories/macros, decoupled from the food log.
CREATE TABLE IF NOT EXISTS foods (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  calories INTEGER NOT NULL, -- per serving
  serving_size TEXT, -- freeform, e.g. "1 cup (240ml)"
  protein_g REAL,
  carbs_g REAL,
  fat_g REAL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS food_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  food_id INTEGER REFERENCES foods(id) ON DELETE SET NULL, -- nullable: freeform entries aren't tied to the catalog
  name TEXT NOT NULL, -- snapshot of the food name at log time
  quantity REAL NOT NULL DEFAULT 1, -- number of servings
  calories INTEGER NOT NULL, -- snapshot of total calories at log time (quantity * foods.calories)
  meal TEXT CHECK (meal IS NULL OR meal IN ('breakfast', 'lunch', 'dinner', 'snack')),
  date TEXT NOT NULL, -- 'YYYY-MM-DD'
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_food_logs_date ON food_logs (date);

CREATE TABLE IF NOT EXISTS body_measurements (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date TEXT NOT NULL UNIQUE, -- 'YYYY-MM-DD', one entry per day
  weight REAL,
  weight_unit TEXT NOT NULL DEFAULT 'lb' CHECK (weight_unit IN ('lb', 'kg')),
  body_fat_pct REAL,
  notes TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Time tracking ----------------------------------------------------------

CREATE TABLE IF NOT EXISTS time_categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  archived INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Only one entry should have a NULL end_time at a time (enforced in app logic:
-- starting a new timer stops whichever one is currently running).
CREATE TABLE IF NOT EXISTS time_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category_id INTEGER NOT NULL REFERENCES time_categories(id) ON DELETE CASCADE,
  start_time TEXT NOT NULL, -- ISO datetime
  end_time TEXT, -- ISO datetime, NULL while running
  duration_seconds INTEGER, -- NULL while running
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_time_entries_category ON time_entries (category_id);
CREATE INDEX IF NOT EXISTS idx_time_entries_start ON time_entries (start_time);
