// Prevents additional console window on Windows in release, DO NOT REMOVE!!
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;
use sysinfo::{CpuExt, System, SystemExt};
use tauri::async_runtime::Mutex as AsyncMutex;
use tauri::{AppHandle, Manager, WindowEvent};
use tauri_plugin_notification::NotificationExt;

mod tray_icon;
mod commands;

// Shared state to store CPU usage percentage
#[derive(Clone)]
struct AppState {
    cpu_percent: Arc<AsyncMutex<f32>>,
}

// Tauri command to fetch the current CPU usage
#[tauri::command]
async fn get_cpu_usage(state: tauri::State<'_, AppState>) -> Result<f32, String> {
    let cpu_percent = state.cpu_percent.lock().await;
    Ok(*cpu_percent)
}

// Function to start the CPU monitoring thread
fn start_cpu_monitor(state: AppState) {
    thread::spawn(move || {
        let mut sys = System::new_all();
        loop {
            sys.refresh_cpu();
            let cpu_usage = sys.global_cpu_info().cpu_usage();
            {
                let mut cpu_percent = state.cpu_percent.blocking_lock();
                *cpu_percent = cpu_usage;
            }
            thread::sleep(Duration::from_secs(1));
        }
    });
}

fn main() {
    let app_state = AppState {
        cpu_percent: Arc::new(AsyncMutex::new(0.0)),
    };

    start_cpu_monitor(app_state.clone());

    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .manage(app_state)
        .invoke_handler(tauri::generate_handler![
            commands::open_url, // Register the open_url command
            get_cpu_usage // Register the get_cpu_usage command
        ])
        .setup(|app| {
            tray_icon::setup_tray(app.handle())?;

            let main_window = app.get_webview_window("main").unwrap();
            let app_handle = Arc::new(app.handle().clone());

            main_window.on_window_event(move |event| {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    let _ = tray_icon::minimize_to_tray((*app_handle).clone());

                    // Send notification using the plugin's builder
                    (*app_handle).notification()
                        .builder()
                        .title("Elite PC Optimizer")
                        .body("The application has been minimized to the tray.")
                        .icon("icons/icon.png")
                        .show()
                        .expect("Failed to show notification");
                }
            });

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");

    /***
        // Determine the path to the backend executable
        let exe_path = match std::env::current_exe() {
            Ok(mut path) => {
                // Adjust to point to the resources folder
                path.pop(); // Remove the executable name
                path.push("resources");
                path.push("main.exe");
                path
            }
            Err(e) => {
                eprintln!("Failed to determine current executable path: {}", e);
                return;
            }
        };

        // Attempt to run the backend executable
        if let Err(e) = std::process::Command::new(exe_path).spawn() {
            eprintln!("Failed to start the backend: {}", e);
            return; // Exit if the backend fails to start
        }
    ***/
}
