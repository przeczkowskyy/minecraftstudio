mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .invoke_handler(tauri::generate_handler![
            commands::export_pack,
            commands::save_project,
            commands::load_project,
            commands::read_texture_as_base64,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
