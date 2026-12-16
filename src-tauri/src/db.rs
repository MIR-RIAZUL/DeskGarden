use chrono::{Duration, Local, NaiveDate};
use rusqlite::{params, Connection, Result as SqlResult};
use serde::{Deserialize, Serialize};
use std::collections::HashSet;
use std::path::Path;
use uuid::Uuid;

/// Canonical unlock thresholds (species_id, required_total_focused_seconds)
pub const SPECIES_UNLOCKS: &[(&str, i64)] = &[
    ("mango", 0),
    ("oak", 0),
    ("banana", 25 * 60),
    ("birch", 40 * 60),
    ("lemon", 50 * 60),
    ("guava", 75 * 60),
    ("apple", 100 * 60),
    ("papaya", 120 * 60),
    ("pine", 150 * 60),
    ("bamboo", 180 * 60),
    ("orange", 225 * 60),
    ("neem", 270 * 60),
    ("fig", 300 * 60),
    ("coconut_palm", 360 * 60),
    ("peach", 420 * 60),
    ("date_palm", 480 * 60),
    ("cypress", 540 * 60),
    ("jackfruit", 600 * 60),
    ("juniper", 660 * 60),
    ("kadam", 750 * 60),
    ("olive", 810 * 60),
    ("teak", 900 * 60),
    ("willow", 960 * 60),
    ("eucalyptus", 1050 * 60),
    ("mahogany", 1080 * 60),
    ("maple", 1170 * 60),
    ("shimul", 1260 * 60),
    ("magnolia", 1320 * 60),
    ("krishnachura", 1440 * 60),
    ("ginkgo", 1500 * 60),
    ("jacaranda", 1620 * 60),
    ("banyan", 1680 * 60),
    ("cedar", 1800 * 60),
    ("cherry_blossom", 1980 * 60),
    ("baobab", 2160 * 60),
    ("sequoia", 2400 * 60),
];

/// Number of grown plants displayed on the windowsill shelf beside the hero pot.
pub const MAX_SHELF_PLANTS: i64 = 4;

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GardenProfile {
    pub garden_name: String,
    pub active_species_id: String,
    pub onboarding_completed: bool,
    pub created_at: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct AppSettings {
    pub default_focus_minutes: i64,
    pub break_minutes: i64,
    pub break_reminder_enabled: bool,
    pub sound_enabled: bool,
    pub start_with_windows: bool,
    pub reduced_motion: bool,
    pub mini_pos_x: Option<i64>,
    pub mini_pos_y: Option<i64>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct UnlockedTreeRecord {
    pub species_id: String,
    pub unlocked_at: i64,
    pub times_completed: i64,
    pub total_focused_seconds: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GardenPlantRecord {
    pub id: String,
    pub species_id: String,
    pub grown_at: i64,
    pub focused_seconds: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct FocusSessionRecord {
    pub id: String,
    pub species_id: String,
    pub started_at: i64,
    pub ended_at: i64,
    pub planned_seconds: i64,
    pub focused_seconds: i64,
    pub status: String,
    pub local_date: String,
    pub time_of_day: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DailyFocusPoint {
    pub date: String,
    pub label: String,
    pub focused_seconds: i64,
    pub sessions_count: i64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct GardenStats {
    pub today_seconds: i64,
    pub today_sessions: i64,
    pub week_seconds: i64,
    pub week_sessions: i64,
    pub total_seconds: i64,
    pub total_sessions: i64,
    pub current_streak: i64,
    pub last_seven_days: Vec<DailyFocusPoint>,
    pub recent_sessions: Vec<FocusSessionRecord>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BootstrapState {
    pub profile: GardenProfile,
    pub settings: AppSettings,
    pub unlocked_trees: Vec<UnlockedTreeRecord>,
    pub shelf_plants: Vec<GardenPlantRecord>,
    pub total_plants_count: i64,
    pub stats: GardenStats,
    pub db_path: String,
}

#[derive(Debug, Clone, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordSessionInput {
    pub species_id: String,
    pub started_at: i64,
    pub ended_at: i64,
    pub planned_seconds: i64,
    pub focused_seconds: i64,
    pub status: String,
    pub time_of_day: String,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct RecordSessionResult {
    pub newly_unlocked_species_ids: Vec<String>,
    pub unlocked_trees: Vec<UnlockedTreeRecord>,
    pub shelf_plants: Vec<GardenPlantRecord>,
    pub total_plants_count: i64,
    pub stats: GardenStats,
}

fn try_open_and_migrate(db_path: &Path) -> SqlResult<Connection> {
    let conn = Connection::open(db_path)?;
    let check: String = conn.query_row("PRAGMA quick_check(1)", [], |row| row.get(0))?;
    if check.to_lowercase() != "ok" {
        return Err(rusqlite::Error::InvalidQuery);
    }
    conn.execute_batch(
        "
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA foreign_keys = ON;
        ",
    )?;
    migrate(&conn)?;
    Ok(conn)
}

/// Opens the SQLite database at `db_path`, recovering gracefully with a fresh
/// database if the existing file is empty or corrupted.
pub fn init_db(db_path: &Path) -> SqlResult<Connection> {
    if let Some(parent) = db_path.parent() {
        let _ = std::fs::create_dir_all(parent);
    }

    match try_open_and_migrate(db_path) {
        Ok(conn) => Ok(conn),
        Err(_) => {
            if db_path.exists() {
                let ts = Local::now().timestamp();
                let backup = db_path.with_extension(format!("db.corrupt.{}", ts));
                let _ = std::fs::rename(db_path, backup);
            }
            for suffix in ["db-wal", "db-shm"] {
                let sidecar = db_path.with_extension(suffix);
                if sidecar.exists() {
                    let _ = std::fs::remove_file(sidecar);
                }
            }
            try_open_and_migrate(db_path)
        }
    }
}

fn migrate(conn: &Connection) -> SqlResult<()> {
    let version: i64 = conn.query_row("PRAGMA user_version", [], |row| row.get(0))?;
    if version < 1 {
        let now_ms = Local::now().timestamp_millis();
        conn.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS garden_profile (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                garden_name TEXT NOT NULL DEFAULT 'My Desk Garden',
                active_species_id TEXT NOT NULL DEFAULT 'mango',
                onboarding_completed INTEGER NOT NULL DEFAULT 0,
                created_at INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS settings (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                default_focus_minutes INTEGER NOT NULL DEFAULT 25,
                break_minutes INTEGER NOT NULL DEFAULT 5,
                break_reminder_enabled INTEGER NOT NULL DEFAULT 1,
                sound_enabled INTEGER NOT NULL DEFAULT 1,
                start_with_windows INTEGER NOT NULL DEFAULT 0,
                mini_pos_x INTEGER,
                mini_pos_y INTEGER
            );

            CREATE TABLE IF NOT EXISTS focus_sessions (
                id TEXT PRIMARY KEY,
                species_id TEXT NOT NULL,
                started_at INTEGER NOT NULL,
                ended_at INTEGER NOT NULL,
                planned_seconds INTEGER NOT NULL,
                focused_seconds INTEGER NOT NULL,
                status TEXT NOT NULL CHECK (status IN ('completed', 'reset')),
                local_date TEXT NOT NULL,
                time_of_day TEXT NOT NULL CHECK (time_of_day IN ('morning', 'day', 'evening', 'night'))
            );

            CREATE INDEX IF NOT EXISTS idx_focus_sessions_date
                ON focus_sessions (local_date, status);

            CREATE TABLE IF NOT EXISTS unlocked_trees (
                species_id TEXT PRIMARY KEY,
                unlocked_at INTEGER NOT NULL,
                times_completed INTEGER NOT NULL DEFAULT 0,
                total_focused_seconds INTEGER NOT NULL DEFAULT 0
            );
            ",
        )?;

        conn.execute(
            "INSERT OR IGNORE INTO garden_profile (id, garden_name, active_species_id, onboarding_completed, created_at)
             VALUES (1, 'Sunny Sill', 'mango', 0, ?1)",
            params![now_ms],
        )?;
        conn.execute(
            "INSERT OR IGNORE INTO settings (id, default_focus_minutes, break_minutes, break_reminder_enabled, sound_enabled, start_with_windows)
             VALUES (1, 25, 5, 1, 1, 0)",
            [],
        )?;

        for (species_id, threshold) in SPECIES_UNLOCKS {
            if *threshold == 0 {
                conn.execute(
                    "INSERT OR IGNORE INTO unlocked_trees (species_id, unlocked_at, times_completed, total_focused_seconds)
                     VALUES (?1, ?2, 0, 0)",
                    params![species_id, now_ms],
                )?;
            }
        }

        conn.execute("PRAGMA user_version = 1", [])?;
    }
    if version < 2 {
        conn.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS window_bounds (
                window_label TEXT PRIMARY KEY,
                x INTEGER NOT NULL,
                y INTEGER NOT NULL,
                width INTEGER NOT NULL,
                height INTEGER NOT NULL
            );
            ",
        )?;
        conn.execute("PRAGMA user_version = 2", [])?;
    }
    if version < 3 {
        conn.execute_batch(
            "
            CREATE TABLE IF NOT EXISTS garden_plants (
                id TEXT PRIMARY KEY,
                species_id TEXT NOT NULL,
                grown_at INTEGER NOT NULL,
                focused_seconds INTEGER NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_garden_plants_grown_at
                ON garden_plants (grown_at DESC);
            ",
        )?;
        conn.execute("PRAGMA user_version = 3", [])?;
    }
    if version < 4 {
        let _ = conn.execute(
            "ALTER TABLE settings ADD COLUMN reduced_motion INTEGER NOT NULL DEFAULT 0",
            [],
        );
        conn.execute("PRAGMA user_version = 4", [])?;
    }
    Ok(())
}

#[derive(Debug, Clone, Copy)]
pub struct WindowBounds {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

pub fn get_window_bounds(conn: &Connection, label: &str) -> SqlResult<Option<WindowBounds>> {
    let mut stmt = conn.prepare(
        "SELECT x, y, width, height FROM window_bounds WHERE window_label = ?1",
    )?;
    let mut rows = stmt.query(params![label])?;
    if let Some(row) = rows.next()? {
        let width: i64 = row.get(2)?;
        let height: i64 = row.get(3)?;
        Ok(Some(WindowBounds {
            x: row.get(0)?,
            y: row.get(1)?,
            width: width.max(760) as u32,
            height: height.max(580) as u32,
        }))
    } else {
        Ok(None)
    }
}

pub fn save_window_bounds(
    conn: &Connection,
    label: &str,
    bounds: WindowBounds,
) -> SqlResult<()> {
    conn.execute(
        "INSERT INTO window_bounds (window_label, x, y, width, height)
         VALUES (?1, ?2, ?3, ?4, ?5)
         ON CONFLICT(window_label) DO UPDATE SET
           x = excluded.x,
           y = excluded.y,
           width = excluded.width,
           height = excluded.height",
        params![
            label,
            bounds.x,
            bounds.y,
            bounds.width as i64,
            bounds.height as i64
        ],
    )?;
    Ok(())
}

pub fn get_shelf_plants(conn: &Connection) -> SqlResult<(Vec<GardenPlantRecord>, i64)> {
    let total_count: i64 = conn.query_row(
        "SELECT COUNT(*) FROM garden_plants",
        [],
        |row| row.get(0),
    )?;
    let mut stmt = conn.prepare(
        "SELECT id, species_id, grown_at, focused_seconds
         FROM garden_plants
         ORDER BY grown_at DESC
         LIMIT ?1",
    )?;
    let rows = stmt
        .query_map(params![MAX_SHELF_PLANTS], |row| {
            Ok(GardenPlantRecord {
                id: row.get(0)?,
                species_id: row.get(1)?,
                grown_at: row.get(2)?,
                focused_seconds: row.get(3)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;
    Ok((rows, total_count))
}

pub fn load_bootstrap_state(conn: &Connection, db_path: &Path) -> SqlResult<BootstrapState> {
    let profile = get_profile(conn)?;
    let settings = get_settings(conn)?;
    let unlocked_trees = get_unlocked_trees(conn)?;
    let (shelf_plants, total_plants_count) = get_shelf_plants(conn)?;
    let today = Local::now().date_naive();
    let stats = compute_stats(conn, today)?;
    Ok(BootstrapState {
        profile,
        settings,
        unlocked_trees,
        shelf_plants,
        total_plants_count,
        stats,
        db_path: db_path.to_string_lossy().to_string(),
    })
}

pub fn get_profile(conn: &Connection) -> SqlResult<GardenProfile> {
    conn.query_row(
        "SELECT garden_name, active_species_id, onboarding_completed, created_at
         FROM garden_profile WHERE id = 1",
        [],
        |row| {
            Ok(GardenProfile {
                garden_name: row.get(0)?,
                active_species_id: row.get(1)?,
                onboarding_completed: row.get::<_, i64>(2)? != 0,
                created_at: row.get(3)?,
            })
        },
    )
}

pub fn get_settings(conn: &Connection) -> SqlResult<AppSettings> {
    conn.query_row(
        "SELECT default_focus_minutes, break_minutes, break_reminder_enabled, sound_enabled, start_with_windows, reduced_motion, mini_pos_x, mini_pos_y
         FROM settings WHERE id = 1",
        [],
        |row| {
            Ok(AppSettings {
                default_focus_minutes: row.get(0)?,
                break_minutes: row.get(1)?,
                break_reminder_enabled: row.get::<_, i64>(2)? != 0,
                sound_enabled: row.get::<_, i64>(3)? != 0,
                start_with_windows: row.get::<_, i64>(4)? != 0,
                reduced_motion: row.get::<_, i64>(5)? != 0,
                mini_pos_x: row.get(6)?,
                mini_pos_y: row.get(7)?,
            })
        },
    )
}

pub fn get_unlocked_trees(conn: &Connection) -> SqlResult<Vec<UnlockedTreeRecord>> {
    let mut stmt = conn.prepare(
        "SELECT species_id, unlocked_at, times_completed, total_focused_seconds
         FROM unlocked_trees
         ORDER BY unlocked_at ASC, species_id ASC",
    )?;
    let rows = stmt.query_map([], |row| {
        Ok(UnlockedTreeRecord {
            species_id: row.get(0)?,
            unlocked_at: row.get(1)?,
            times_completed: row.get(2)?,
            total_focused_seconds: row.get(3)?,
        })
    })?;
    rows.collect()
}

pub fn complete_onboarding(
    conn: &Connection,
    garden_name: &str,
    starter_species_id: &str,
) -> SqlResult<GardenProfile> {
    let trimmed = garden_name.trim();
    let final_name = if trimmed.is_empty() {
        "Sunny Sill"
    } else {
        trimmed
    };
    let species = if starter_species_id == "oak" {
        "oak"
    } else {
        "mango"
    };
    conn.execute(
        "UPDATE garden_profile
         SET garden_name = ?1, active_species_id = ?2, onboarding_completed = 1
         WHERE id = 1",
        params![final_name, species],
    )?;
    get_profile(conn)
}

pub fn update_garden_name(conn: &Connection, garden_name: &str) -> SqlResult<GardenProfile> {
    let trimmed = garden_name.trim();
    let final_name = if trimmed.is_empty() {
        "My Desk Garden"
    } else {
        trimmed
    };
    conn.execute(
        "UPDATE garden_profile SET garden_name = ?1 WHERE id = 1",
        params![final_name],
    )?;
    get_profile(conn)
}

pub fn set_active_species(conn: &Connection, species_id: &str) -> SqlResult<GardenProfile> {
    let is_unlocked: bool = conn.query_row(
        "SELECT EXISTS(SELECT 1 FROM unlocked_trees WHERE species_id = ?1)",
        params![species_id],
        |row| row.get(0),
    )?;
    if is_unlocked {
        conn.execute(
            "UPDATE garden_profile SET active_species_id = ?1 WHERE id = 1",
            params![species_id],
        )?;
    }
    get_profile(conn)
}

pub fn update_settings(conn: &Connection, next: &AppSettings) -> SqlResult<AppSettings> {
    let focus_mins = next.default_focus_minutes.clamp(1, 180);
    let break_mins = next.break_minutes.clamp(1, 30);
    conn.execute(
        "UPDATE settings
         SET default_focus_minutes = ?1,
             break_minutes = ?2,
             break_reminder_enabled = ?3,
             sound_enabled = ?4,
             start_with_windows = ?5,
             reduced_motion = ?6,
             mini_pos_x = ?7,
             mini_pos_y = ?8
         WHERE id = 1",
        params![
            focus_mins,
            break_mins,
            if next.break_reminder_enabled { 1 } else { 0 },
            if next.sound_enabled { 1 } else { 0 },
            if next.start_with_windows { 1 } else { 0 },
            if next.reduced_motion { 1 } else { 0 },
            next.mini_pos_x,
            next.mini_pos_y,
        ],
    )?;
    get_settings(conn)
}

pub fn reset_all_data(conn: &mut Connection, db_path: &Path) -> SqlResult<BootstrapState> {
    let now_ms = Local::now().timestamp_millis();
    let tx = conn.transaction()?;
    tx.execute("DELETE FROM focus_sessions", [])?;
    tx.execute("DELETE FROM garden_plants", [])?;
    tx.execute("DELETE FROM unlocked_trees", [])?;
    tx.execute(
        "UPDATE garden_profile
         SET garden_name = 'Sunny Sill', active_species_id = 'mango', onboarding_completed = 0, created_at = ?1
         WHERE id = 1",
        params![now_ms],
    )?;
    tx.execute(
        "UPDATE settings
         SET default_focus_minutes = 25, break_minutes = 5, break_reminder_enabled = 1, sound_enabled = 1, start_with_windows = 0, reduced_motion = 0, mini_pos_x = NULL, mini_pos_y = NULL
         WHERE id = 1",
        [],
    )?;
    for (species_id, threshold) in SPECIES_UNLOCKS {
        if *threshold == 0 {
            tx.execute(
                "INSERT INTO unlocked_trees (species_id, unlocked_at, times_completed, total_focused_seconds)
                 VALUES (?1, ?2, 0, 0)",
                params![species_id, now_ms],
            )?;
        }
    }
    tx.commit()?;
    load_bootstrap_state(conn, db_path)
}

pub fn record_session_with_date(
    conn: &mut Connection,
    input: &RecordSessionInput,
    local_date: NaiveDate,
) -> SqlResult<RecordSessionResult> {
    let date_str = local_date.format("%Y-%m-%d").to_string();
    let status = if input.status == "completed" {
        "completed"
    } else {
        "reset"
    };
    let tod = match input.time_of_day.as_str() {
        "morning" | "day" | "evening" | "night" => input.time_of_day.as_str(),
        _ => "day",
    };

    let tx = conn.transaction()?;
    let id = Uuid::new_v4().to_string();
    let focused_secs = input.focused_seconds.max(0);
    let planned_secs = input.planned_seconds.max(1);

    tx.execute(
        "INSERT INTO focus_sessions (id, species_id, started_at, ended_at, planned_seconds, focused_seconds, status, local_date, time_of_day)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)",
        params![
            id,
            input.species_id,
            input.started_at,
            input.ended_at,
            planned_secs,
            focused_secs,
            status,
            date_str,
            tod,
        ],
    )?;

    let mut newly_unlocked = Vec::new();

    if status == "completed" {
        let now_ms = input.ended_at;
        let plant_id = Uuid::new_v4().to_string();

        tx.execute(
            "INSERT INTO garden_plants (id, species_id, grown_at, focused_seconds)
             VALUES (?1, ?2, ?3, ?4)",
            params![plant_id, input.species_id, now_ms, focused_secs],
        )?;

        tx.execute(
            "UPDATE unlocked_trees
             SET times_completed = times_completed + 1,
                 total_focused_seconds = total_focused_seconds + ?2
             WHERE species_id = ?1",
            params![input.species_id, focused_secs],
        )?;

        let total_focused_seconds: i64 = tx.query_row(
            "SELECT COALESCE(SUM(focused_seconds), 0) FROM focus_sessions WHERE status = 'completed'",
            [],
            |row| row.get(0),
        )?;

        for (species_id, threshold) in SPECIES_UNLOCKS {
            if total_focused_seconds >= *threshold {
                let inserted = tx.execute(
                    "INSERT OR IGNORE INTO unlocked_trees (species_id, unlocked_at, times_completed, total_focused_seconds)
                     VALUES (?1, ?2, 0, 0)",
                    params![species_id, now_ms],
                )?;
                if inserted > 0 {
                    newly_unlocked.push((*species_id).to_string());
                }
            }
        }
    }

    tx.commit()?;

    let unlocked_trees = get_unlocked_trees(conn)?;
    let (shelf_plants, total_plants_count) = get_shelf_plants(conn)?;
    let stats = compute_stats(conn, local_date)?;

    Ok(RecordSessionResult {
        newly_unlocked_species_ids: newly_unlocked,
        unlocked_trees,
        shelf_plants,
        total_plants_count,
        stats,
    })
}

pub fn compute_stats(conn: &Connection, today: NaiveDate) -> SqlResult<GardenStats> {
    let today_str = today.format("%Y-%m-%d").to_string();
    let week_start = (today - Duration::days(6)).format("%Y-%m-%d").to_string();

    let (today_seconds, today_sessions): (i64, i64) = conn.query_row(
        "SELECT COALESCE(SUM(focused_seconds), 0), COUNT(*)
         FROM focus_sessions
         WHERE status = 'completed' AND local_date = ?1",
        params![today_str],
        |row| Ok((row.get(0)?, row.get(1)?)),
    )?;

    let (week_seconds, week_sessions): (i64, i64) = conn.query_row(
        "SELECT COALESCE(SUM(focused_seconds), 0), COUNT(*)
         FROM focus_sessions
         WHERE status = 'completed' AND local_date >= ?1 AND local_date <= ?2",
        params![week_start, today_str],
        |row| Ok((row.get(0)?, row.get(1)?)),
    )?;

    let (total_seconds, total_sessions): (i64, i64) = conn.query_row(
        "SELECT COALESCE(SUM(focused_seconds), 0), COUNT(*)
         FROM focus_sessions
         WHERE status = 'completed'",
        [],
        |row| Ok((row.get(0)?, row.get(1)?)),
    )?;

    let mut active_dates = HashSet::new();
    {
        let mut stmt = conn.prepare(
            "SELECT DISTINCT local_date FROM focus_sessions WHERE status = 'completed'",
        )?;
        let rows = stmt.query_map([], |row| row.get::<_, String>(0))?;
        for r in rows {
            active_dates.insert(r?);
        }
    }

    let mut streak = 0;
    let mut cursor = if active_dates.contains(&today_str) {
        today
    } else {
        today - Duration::days(1)
    };
    while active_dates.contains(&cursor.format("%Y-%m-%d").to_string()) {
        streak += 1;
        cursor -= Duration::days(1);
    }

    let mut last_seven_days = Vec::with_capacity(7);
    for offset in (0..7).rev() {
        let day = today - Duration::days(offset);
        let day_str = day.format("%Y-%m-%d").to_string();
        let label = day.format("%a").to_string();
        let (sec, cnt): (i64, i64) = conn.query_row(
            "SELECT COALESCE(SUM(focused_seconds), 0), COUNT(*)
             FROM focus_sessions
             WHERE status = 'completed' AND local_date = ?1",
            params![day_str],
            |row| Ok((row.get(0)?, row.get(1)?)),
        )?;
        last_seven_days.push(DailyFocusPoint {
            date: day_str,
            label,
            focused_seconds: sec,
            sessions_count: cnt,
        });
    }

    let mut recent_stmt = conn.prepare(
        "SELECT id, species_id, started_at, ended_at, planned_seconds, focused_seconds, status, local_date, time_of_day
         FROM focus_sessions
         WHERE status = 'completed'
         ORDER BY ended_at DESC
         LIMIT 10",
    )?;
    let recent_sessions = recent_stmt
        .query_map([], |row| {
            Ok(FocusSessionRecord {
                id: row.get(0)?,
                species_id: row.get(1)?,
                started_at: row.get(2)?,
                ended_at: row.get(3)?,
                planned_seconds: row.get(4)?,
                focused_seconds: row.get(5)?,
                status: row.get(6)?,
                local_date: row.get(7)?,
                time_of_day: row.get(8)?,
            })
        })?
        .collect::<SqlResult<Vec<_>>>()?;

    Ok(GardenStats {
        today_seconds,
        today_sessions,
        week_seconds,
        week_sessions,
        total_seconds,
        total_sessions,
        current_streak: streak,
        last_seven_days,
        recent_sessions,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn species_unlocks_has_36_unique_entries_sorted() {
        assert_eq!(SPECIES_UNLOCKS.len(), 36);
        let mut seen = HashSet::new();
        let mut prev = 0;
        for (id, threshold) in SPECIES_UNLOCKS {
            assert!(seen.insert(*id), "Duplicate species id: {}", id);
            assert!(*threshold >= prev, "Non-monotonic unlock at {}", id);
            prev = *threshold;
        }
    }

    #[test]
    fn db_initializes_defaults_unlocks_and_shelf_limit() {
        let mut conn = Connection::open_in_memory().unwrap();
        migrate(&conn).unwrap();

        let profile = get_profile(&conn).unwrap();
        assert!(!profile.onboarding_completed);
        assert_eq!(profile.active_species_id, "mango");

        let settings = get_settings(&conn).unwrap();
        assert!(!settings.start_with_windows);
        assert!(settings.sound_enabled);
        assert_eq!(settings.break_minutes, 5);

        let unlocked = get_unlocked_trees(&conn).unwrap();
        assert_eq!(unlocked.len(), 2);

        let day1 = NaiveDate::from_ymd_opt(2026, 12, 15).unwrap();
        let day2 = NaiveDate::from_ymd_opt(2026, 12, 16).unwrap();

        let res1 = record_session_with_date(
            &mut conn,
            &RecordSessionInput {
                species_id: "mango".into(),
                started_at: 1000,
                ended_at: 2000,
                planned_seconds: 1500,
                focused_seconds: 1500,
                status: "completed".into(),
                time_of_day: "day".into(),
            },
            day1,
        )
        .unwrap();
        assert!(res1.newly_unlocked_species_ids.contains(&"banana".to_string()));
        assert_eq!(res1.total_plants_count, 1);
        assert_eq!(res1.shelf_plants.len(), 1);

        // Ended-early reset session is recorded in focus_sessions without growing a plant
        let reset_res = record_session_with_date(
            &mut conn,
            &RecordSessionInput {
                species_id: "mango".into(),
                started_at: 2100,
                ended_at: 2400,
                planned_seconds: 1500,
                focused_seconds: 300,
                status: "reset".into(),
                time_of_day: "day".into(),
            },
            day1,
        )
        .unwrap();
        assert_eq!(reset_res.total_plants_count, 1);
        assert_eq!(reset_res.stats.total_sessions, 1);

        // Complete 4 more sessions to exceed MAX_SHELF_PLANTS (4)
        for i in 0..4 {
            record_session_with_date(
                &mut conn,
                &RecordSessionInput {
                    species_id: "oak".into(),
                    started_at: 3000 + i * 1000,
                    ended_at: 3500 + i * 1000,
                    planned_seconds: 1500,
                    focused_seconds: 1500,
                    status: "completed".into(),
                    time_of_day: "evening".into(),
                },
                day2,
            )
            .unwrap();
        }

        let (shelf, total) = get_shelf_plants(&conn).unwrap();
        assert_eq!(total, 5);
        assert_eq!(shelf.len(), 4);
        assert_eq!(compute_stats(&conn, day2).unwrap().current_streak, 2);

        // Reset all data clears sessions, plants, unlocks, and restores defaults
        let dummy_path = Path::new("in_memory");
        let reset_state = reset_all_data(&mut conn, dummy_path).unwrap();
        assert_eq!(reset_state.total_plants_count, 0);
        assert_eq!(reset_state.stats.total_sessions, 0);
        assert_eq!(reset_state.unlocked_trees.len(), 2);
        assert_eq!(reset_state.profile.garden_name, "Sunny Sill");
        assert!(!reset_state.settings.start_with_windows);
    }

    #[test]
    fn init_db_recovers_gracefully_from_corrupt_or_empty_file() {
        let dir = std::env::temp_dir().join(format!("deskgarden_corrupt_test_{}", Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let db_path = dir.join("deskgarden.db");

        // Write corrupt non-SQLite bytes
        std::fs::write(&db_path, b"corrupted garbage bytes not sqlite").unwrap();
        let conn = init_db(&db_path).expect("init_db should recover from corrupt bytes");
        assert_eq!(get_profile(&conn).unwrap().garden_name, "Sunny Sill");
        drop(conn);

        // Write 0-byte empty file and confirm it still recovers cleanly
        std::fs::write(&db_path, b"").unwrap();
        let conn2 = init_db(&db_path).expect("init_db should recover from 0-byte file");
        assert_eq!(get_settings(&conn2).unwrap().break_minutes, 5);
        drop(conn2);

        let _ = std::fs::remove_dir_all(&dir);
    }
}
