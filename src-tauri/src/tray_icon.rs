use tauri::{AppHandle, Manager, Runtime};
use tauri::menu::{Menu, MenuItemBuilder, MenuBuilder};
use tauri::tray::{TrayIconEvent, MouseButton, MouseButtonState};

/// Set up event listeners for the existing tray icon
pub fn setup_tray<R: Runtime>(app: &AppHandle<R>) -> Result<(), tauri::Error> {
    let tray = app.tray_by_id("main-tray").expect("Tray icon not found");

    // Create the tray menu
    let menu = create_tray_menu(app)?;
    tray.set_menu(Some(menu))?;

    // Add event handlers to the existing tray icon
    tray.on_menu_event(move |app, event| {
        match event.id().as_ref() {
            "show" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.show();
                    let _ = window.set_focus();
                }
            }
            "hide" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.hide();
                }
            }
            "quit" => {
                std::process::exit(0);
            }
            _ => {}
        }
    });

    tray.on_tray_icon_event(move |tray, event| {
        let app = tray.app_handle();
        if let TrayIconEvent::Click {
            button: MouseButton::Left,
            button_state: MouseButtonState::Up,
            ..
        } = event
        {
            if let Some(window) = app.get_webview_window("main") {
                let _ = window.show();
                let _ = window.set_focus();
            }
        }
    });

    Ok(())
}

/// Create the tray menu
fn create_tray_menu<R: Runtime>(app: &AppHandle<R>) -> Result<Menu<R>, tauri::Error> {
    let show = MenuItemBuilder::with_id("show", "Show Window").build(app)?;
    let hide = MenuItemBuilder::with_id("hide", "Hide Window").build(app)?;
    let quit = MenuItemBuilder::with_id("quit", "Quit").build(app)?;

    MenuBuilder::new(app)
        .items(&[&show, &hide, &quit])
        .build()
}