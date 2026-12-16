mod db;
mod startup;
mod tray;

use chrono::Local;
use db::{
    complete_onboarding, compute_stats, get_window_bounds, init_db, load_bootstrap_state,
    record_session_with_date, reset_all_data, save_window_bounds, set_active_species,
    update_garden_name, update_settings, AppSettings, BootstrapState, GardenProfile, GardenStats,
    RecordSessionInput, RecordSessionResult, WindowBounds,
};
use rusqlite::Connection;
use startup::apply_start_with_windows;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use tauri::{AppHandle, Manager, PhysicalPosition, PhysicalSize, State, WindowEvent};
use tauri_plugin_notification::NotificationExt;
use tray::{build_tray, show_and_focus_main, TrayHandles};

struct DbHolder {
    conn: Connection,
    path: PathBuf,
}

struct AppState {
    db: Mutex<Option<DbHolder>>,
    tray: Mutex<Option<TrayHandles>>,
    is_quitting: AtomicBool,
}

impl AppState {
    fn new() -> Self {
        Self {
            db: Mutex::new(None),
            tray: Mutex::new(None),
            is_quitting: AtomicBool::new(false),
        }
    }
}

fn with_db<F, R>(app: &AppHandle, state: &AppState, f: F) -> Result<R, String>
where
    F: FnOnce(&mut Connection, &PathBuf) -> Result<R, String>,
{
    let mut guard = state.db.lock().map_err(|e| e.to_string())?;
    if guard.is_none() {
        let local_dir = app
            .path()
            .app_local_data_dir()
            .unwrap_or_else(|_| PathBuf::from("."));
        let db_path = local_dir.join("deskgarden.db");
        let conn = init_db(&db_path).map_err(|e| e.to_string())?;
        *guard = Some(DbHolder {
            conn,
            path: db_path,
        });
    }
    let holder = guard.as_mut().expect("db initialized");
    f(&mut holder.conn, &holder.path)
}

#[tauri::command]
fn get_bootstrap_state(app: AppHandle, state: State<AppState>) -> Result<BootstrapState, String> {
    with_db(&app, &state, |conn, db_path| {
        load_bootstrap_state(conn, db_path).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_complete_onboarding(
    app: AppHandle,
    state: State<AppState>,
    garden_name: String,
    starter_species_id: String,
) -> Result<GardenProfile, String> {
    with_db(&app, &state, |conn, _| {
        complete_onboarding(conn, &garden_name, &starter_species_id).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_update_garden_name(
    app: AppHandle,
    state: State<AppState>,
    garden_name: String,
) -> Result<GardenProfile, String> {
    with_db(&app, &state, |conn, _| {
        update_garden_name(conn, &garden_name).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_set_active_species(
    app: AppHandle,
    state: State<AppState>,
    species_id: String,
) -> Result<GardenProfile, String> {
    with_db(&app, &state, |conn, _| {
        set_active_species(conn, &species_id).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_update_settings(
    app: AppHandle,
    state: State<AppState>,
    settings: AppSettings,
) -> Result<AppSettings, String> {
    with_db(&app, &state, |conn, _| {
        let prev = db::get_settings(conn).map_err(|e| e.to_string())?;
        let saved = update_settings(conn, &settings).map_err(|e| e.to_string())?;
        if prev.start_with_windows != saved.start_with_windows {
            apply_start_with_windows(saved.start_with_windows)?;
        }
        Ok(saved)
    })
}

#[tauri::command]
fn cmd_record_focus_session(
    app: AppHandle,
    state: State<AppState>,
    input: RecordSessionInput,
) -> Result<RecordSessionResult, String> {
    with_db(&app, &state, |conn, _| {
        let today = Local::now().date_naive();
        record_session_with_date(conn, &input, today).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_get_stats(app: AppHandle, state: State<AppState>) -> Result<GardenStats, String> {
    with_db(&app, &state, |conn, _| {
        let today = Local::now().date_naive();
        compute_stats(conn, today).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_reset_all_data(app: AppHandle, state: State<AppState>) -> Result<BootstrapState, String> {
    with_db(&app, &state, |conn, db_path| {
        let _ = apply_start_with_windows(false);
        reset_all_data(conn, db_path).map_err(|e| e.to_string())
    })
}

#[tauri::command]
fn cmd_open_mini_mode(app: AppHandle) -> Result<(), String> {
    open_mini_window(&app);
    Ok(())
}

#[tauri::command]
fn cmd_close_mini_mode(app: AppHandle) -> Result<(), String> {
    close_mini_to_main(&app);
    Ok(())
}

#[tauri::command]
fn cmd_sync_tray_state(
    state: State<AppState>,
    toggle_label: String,
    tooltip: String,
) -> Result<(), String> {
    if let Ok(guard) = state.tray.lock() {
        if let Some(handles) = guard.as_ref() {
            let _ = handles.toggle_item.set_text(toggle_label);
            let _ = handles.tray.set_tooltip(Some(tooltip));
        }
    }
    Ok(())
}

#[tauri::command]
fn cmd_send_notification(app: AppHandle, title: String, body: String) -> Result<(), String> {
    app.notification()
        .builder()
        .title(title)
        .body(body)
        .show()
        .map_err(|e| e.to_string())
}

fn position_visible_on_any_monitor(
    window: &tauri::WebviewWindow,
    x: i32,
    y: i32,
    width: u32,
    height: u32,
) -> bool {
    let Ok(monitors) = window.available_monitors() else {
        return false;
    };
    let center_x = x + (width as i32 / 2);
    let center_y = y + (height as i32 / 2);
    monitors.iter().any(|m| {
        let pos = m.position();
        let size = m.size();
        center_x >= pos.x
            && center_x < pos.x + size.width as i32
            && center_y >= pos.y
            && center_y < pos.y + size.height as i32
    })
}

fn open_mini_window(app: &AppHandle) {
    let Some(mini) = app.get_webview_window("mini") else {
        return;
    };
    let state = app.state::<AppState>();
    let mut restored = false;

    if let Ok(Some(saved)) = with_db(app, &state, |conn, _| {
        get_window_bounds(conn, "mini").map_err(|e| e.to_string())
    }) {
        let size = mini.outer_size().unwrap_or(PhysicalSize::new(224, 276));
        if position_visible_on_any_monitor(&mini, saved.x, saved.y, size.width, size.height) {
            let _ = mini.set_position(PhysicalPosition::new(saved.x, saved.y));
            restored = true;
        }
    }

    if !restored {
        if let Ok(Some(primary)) = mini.primary_monitor() {
            let work = primary.work_area();
            let size = mini.outer_size().unwrap_or(PhysicalSize::new(224, 276));
            let x = work.position.x + work.size.width as i32 - size.width as i32 - 24;
            let y = work.position.y + work.size.height as i32 - size.height as i32 - 24;
            let _ = mini.set_position(PhysicalPosition::new(x, y));
        }
    }

    let _ = mini.set_always_on_top(true);
    let _ = mini.show();
    let _ = mini.set_focus();
}

fn close_mini_to_main(app: &AppHandle) {
    if let Some(mini) = app.get_webview_window("mini") {
        let _ = mini.hide();
    }
    show_and_focus_main(app);
}

fn toggle_mini_from_tray(app: &AppHandle) {
    if let Some(mini) = app.get_webview_window("mini") {
        if mini.is_visible().unwrap_or(false) {
            close_mini_to_main(app);
        } else {
            open_mini_window(app);
        }
    }
}

fn quit_app(app: &AppHandle) {
    let state = app.state::<AppState>();
    state.is_quitting.store(true, Ordering::SeqCst);
    for label in ["main", "mini"] {
        if let Some(win) = app.get_webview_window(label) {
            persist_webview_geometry(&win);
        }
    }
    app.exit(0);
}

fn persist_webview_geometry(window: &tauri::WebviewWindow) {
    if window.is_minimized().unwrap_or(false) || window.is_maximized().unwrap_or(false) {
        return;
    }
    if let (Ok(pos), Ok(size)) = (window.outer_position(), window.inner_size()) {
        if size.width < 150 || size.height < 150 {
            return;
        }
        if let Some(state) = window.try_state::<AppState>() {
            let _ = with_db(window.app_handle(), &state, |conn, _| {
                save_window_bounds(
                    conn,
                    window.label(),
                    WindowBounds {
                        x: pos.x,
                        y: pos.y,
                        width: size.width,
                        height: size.height,
                    },
                )
                .map_err(|e| e.to_string())
            });
        }
    }
}

fn persist_window_geometry(window: &tauri::Window) {
    if window.is_minimized().unwrap_or(false) || window.is_maximized().unwrap_or(false) {
        return;
    }
    if let (Ok(pos), Ok(size)) = (window.outer_position(), window.inner_size()) {
        if size.width < 150 || size.height < 150 {
            return;
        }
        if let Some(state) = window.try_state::<AppState>() {
            let _ = with_db(window.app_handle(), &state, |conn, _| {
                save_window_bounds(
                    conn,
                    window.label(),
                    WindowBounds {
                        x: pos.x,
                        y: pos.y,
                        width: size.width,
                        height: size.height,
                    },
                )
                .map_err(|e| e.to_string())
            });
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(AppState::new())
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let state = app.state::<AppState>();
            let saved_main_bounds = with_db(app.handle(), &state, |conn, _| {
                get_window_bounds(conn, "main").map_err(|e| e.to_string())
            })
            .ok()
            .flatten();

            if let Some(main_win) = app.get_webview_window("main") {
                if let Some(saved) = saved_main_bounds {
                    if saved.width >= 760
                        && saved.height >= 580
                        && position_visible_on_any_monitor(
                            &main_win,
                            saved.x,
                            saved.y,
                            saved.width,
                            saved.height,
                        )
                    {
                        let _ = main_win.set_size(PhysicalSize::new(saved.width, saved.height));
                        let _ = main_win.set_position(PhysicalPosition::new(saved.x, saved.y));
                    }
                }
            }

            let tray_handles = build_tray(app.handle(), toggle_mini_from_tray, quit_app)?;
            if let Ok(mut guard) = state.tray.lock() {
                *guard = Some(tray_handles);
            }

            let notif_handle = app.handle().clone();
            let _ = app.notification().on_action(move |_| {
                show_and_focus_main(&notif_handle);
            });

            Ok(())
        })
        .on_window_event(|window, event| match event {
            WindowEvent::Moved(_) | WindowEvent::Resized(_) => {
                persist_window_geometry(window);
            }
            WindowEvent::CloseRequested { api, .. } => {
                if let Some(state) = window.try_state::<AppState>() {
                    if state.is_quitting.load(Ordering::SeqCst) {
                        persist_window_geometry(window);
                        return;
                    }
                }
                api.prevent_close();
                persist_window_geometry(window);
                let _ = window.hide();
                if window.label() == "mini" {
                    show_and_focus_main(window.app_handle());
                }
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
            cmd_reset_all_data,
            cmd_open_mini_mode,
            cmd_close_mini_mode,
            cmd_sync_tray_state,
            cmd_send_notification,
        ])
        .run(tauri::generate_context!())
        .expect("error while running DeskGarden");
}
