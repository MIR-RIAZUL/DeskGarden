use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIcon, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager};

pub struct TrayHandles {
    pub tray: TrayIcon,
    pub toggle_item: MenuItem<tauri::Wry>,
}

pub fn show_and_focus_main(app: &AppHandle) {
    if let Some(win) = app.get_webview_window("main") {
        let _ = win.show();
        let _ = win.unminimize();
        let _ = win.set_focus();
    }
}

pub fn build_tray(
    app: &AppHandle,
    on_toggle_mini: fn(&AppHandle),
    on_quit: fn(&AppHandle),
) -> tauri::Result<TrayHandles> {
    let open_item = MenuItem::with_id(app, "open", "Open DeskGarden", true, None::<&str>)?;
    let toggle_item = MenuItem::with_id(app, "toggle_focus", "Start focusing", true, None::<&str>)?;
    let mini_item = MenuItem::with_id(app, "mini_mode", "Mini mode", true, None::<&str>)?;
    let sep = PredefinedMenuItem::separator(app)?;
    let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;

    let menu = Menu::with_items(app, &[&open_item, &toggle_item, &mini_item, &sep, &quit_item])?;

    let mut builder = TrayIconBuilder::with_id("deskgarden-tray")
        .menu(&menu)
        .tooltip("DeskGarden — Focus Timer")
        .show_menu_on_left_click(false);

    if let Some(icon) = app.default_window_icon().cloned() {
        builder = builder.icon(icon);
    }

    let tray = builder
        .on_menu_event(move |app, event| match event.id.as_ref() {
            "open" => show_and_focus_main(app),
            "toggle_focus" => {
                let _ = app.emit("deskgarden://tray-toggle", ());
            }
            "mini_mode" => on_toggle_mini(app),
            "quit" => on_quit(app),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_and_focus_main(tray.app_handle());
            }
        })
        .build(app)?;

    Ok(TrayHandles { tray, toggle_item })
}
