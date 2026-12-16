mod db;

use chrono::Local;
use db::{
    complete_onboarding, compute_stats, get_window_bounds, init_db, load_bootstrap_state,
    record_session_with_date, save_window_bounds, set_active_species, update_garden_name,
    update_settings, AppSettings, BootstrapState, GardenProfile, GardenStats, RecordSessionInput,
    RecordSessionResult, WindowBounds,
};
use rusqlite::Connection;
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{Manager, PhysicalPosition, PhysicalSize, State, WindowEvent};

struct AppState {
    db: Mutex<Connection>,
    db_path: PathBuf,
}

#[tauri::command]
fn get_bootstrap_state(state: State<AppState>) -> Result<BootstrapState, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    load_bootstrap_state(&conn, &state.db_path).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_complete_onboarding(
    state: State<AppState>,
    garden_name: String,
    starter_species_id: String,
) -> Result<GardenProfile, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    complete_onboarding(&conn, &garden_name, &starter_species_id).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_update_garden_name(
    state: State<AppState>,
    garden_name: String,
) -> Result<GardenProfile, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    update_garden_name(&conn, &garden_name).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_set_active_species(
    state: State<AppState>,
    species_id: String,
) -> Result<GardenProfile, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    set_active_species(&conn, &species_id).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_update_settings(
    state: State<AppState>,
    settings: AppSettings,
) -> Result<AppSettings, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    update_settings(&conn, &settings).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_record_focus_session(
    state: State<AppState>,
    input: RecordSessionInput,
) -> Result<RecordSessionResult, String> {
    let mut conn = state.db.lock().map_err(|e| e.to_string())?;
    let today = Local::now().date_naive();
    record_session_with_date(&mut conn, &input, today).map_err(|e| e.to_string())
}

#[tauri::command]
fn cmd_get_stats(state: State<AppState>) -> Result<GardenStats, String> {
    let conn = state.db.lock().map_err(|e| e.to_string())?;
    let today = Local::now().date_naive();
    compute_stats(&conn, today).map_err(|e| e.to_string())
}

fn persist_window_geometry(window: &tauri::Window) {
    if window.is_minimized().unwrap_or(false) || window.is_maximized().unwrap_or(false) {
        return;
    }
    if let (Ok(pos), Ok(size)) = (window.outer_position(), window.inner_size()) {
        if size.width < 400 || size.height < 400 {
            return;
        }
        let state = window.state::<AppState>();
        if let Ok(conn) = state.db.lock() {
            let _ = save_window_bounds(
                &conn,
                window.label(),
                WindowBounds {
                    x: pos.x,
                    y: pos.y,
                    width: size.width,
                    height: size.height,
                },
            );
        };
    }
}

fn bounds_visible_on_any_monitor(window: &tauri::WebviewWindow, bounds: WindowBounds) -> bool {
    let Ok(monitors) = window.available_monitors() else {
        return false;
    };
    let center_x = bounds.x + (bounds.width as i32 / 2);
    let center_y = bounds.y + (bounds.height as i32 / 2);
    monitors.iter().any(|m| {
        let pos = m.position();
        let size = m.size();
        center_x >= pos.x
            && center_x < pos.x + size.width as i32
            && center_y >= pos.y
            && center_y < pos.y + size.height as i32
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let local_dir = app
                .path()
                .app_local_data_dir()
                .unwrap_or_else(|_| PathBuf::from("."));
            let db_path = local_dir.join("deskgarden.db");
            let conn = init_db(&db_path)?;

            if let Some(main_win) = app.get_webview_window("main") {
                if let Ok(Some(saved)) = get_window_bounds(&conn, "main") {
                    if bounds_visible_on_any_monitor(&main_win, saved) {
                        let _ = main_win
                            .set_size(PhysicalSize::new(saved.width, saved.height));
                        let _ = main_win
                            .set_position(PhysicalPosition::new(saved.x, saved.y));
                    }
                }
            }

            app.manage(AppState {
                db: Mutex::new(conn),
                db_path,
            });
            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::Moved(_) | WindowEvent::Resized(_) | WindowEvent::CloseRequested { .. } => {
                persist_window_geometry(window);
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![
            get_bootstrap_state,
            cmd_complete_onboarding,
            cmd_update_garden_name,
            cmd_set_active_species,
            cmd_update_settings,
            cmd_record_focus_session,
            cmd_get_stats,
        ])
        .run(tauri::generate_context!())
        .expect("error while running DeskGarden");
}
