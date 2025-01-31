// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod tray_icon;

use tauri::Builder;

fn main() {
    Builder::default()
        .setup(|app| {
            // Set up event listeners for the existing tray icon
            tray_icon::setup_tray(app.handle())?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
  app_lib::run();
}
