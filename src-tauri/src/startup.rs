#[cfg(target_os = "windows")]
pub fn apply_start_with_windows(enabled: bool) -> Result<(), String> {
    use winreg::enums::{HKEY_CURRENT_USER, KEY_WRITE};
    use winreg::RegKey;

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let run_key = hkcu
        .open_subkey_with_flags(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Run",
            KEY_WRITE,
        )
        .map_err(|e| e.to_string())?;

    if enabled {
        let exe = std::env::current_exe().map_err(|e| e.to_string())?;
        let quoted = format!("\"{}\"", exe.to_string_lossy());
        run_key
            .set_value("DeskGarden", &quoted)
            .map_err(|e| e.to_string())?;
    } else {
        let _ = run_key.delete_value("DeskGarden");
    }

    Ok(())
}

#[cfg(not(target_os = "windows"))]
pub fn apply_start_with_windows(_enabled: bool) -> Result<(), String> {
    Ok(())
}
