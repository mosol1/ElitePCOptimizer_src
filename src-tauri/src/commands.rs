#[tauri::command]
pub fn open_url(url: String) {
    // Use the `open` crate to open the URL in the default browser
    if let Err(e) = open::that(url) {
        eprintln!("Failed to open URL: {}", e);
    }
}