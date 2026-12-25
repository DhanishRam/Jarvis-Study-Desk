// The panel can create subjects and notes, or copy documents chosen in a native dialog.
// Only direct children of the dedicated library are addressed by the UI.
use serde_json::{json, Value};
use std::{fs, io::{self, Write}, path::{Path, PathBuf}, process::Command};
use tauri::{Manager, WebviewWindow};
use tauri_plugin_dialog::DialogExt;

const TYPES: &[&str] = &["ppt", "pptx", "pdf", "doc", "docx", "txt", "md", "csv", "xls", "xlsx", "png", "jpg", "jpeg", "webp", "key", "odp", "rtf"];

fn valid(name: &str) -> bool {
    !name.is_empty() && name.trim() == name && !name.starts_with('.') && !name.ends_with('.')
        && !name.chars().any(|c| c.is_control() || "/\\:*?\"<>|".contains(c))
}

fn document(name: &str) -> bool {
    valid(name) && name.rsplit_once('.').is_some_and(|(_, ext)| TYPES.contains(&ext.to_ascii_lowercase().as_str()))
}

fn directory(path: &Path) -> Result<(), String> {
    if fs::symlink_metadata(path).is_ok_and(|m| m.is_dir()) { Ok(()) }
    else { Err("Choose a local subject folder and refresh.".into()) }
}

fn listing(root: &Path) -> io::Result<Value> {
    let mut subjects = Vec::new();
    for entry in fs::read_dir(root)? {
        let entry = entry?;
        let Some(name) = entry.file_name().to_str().map(String::from) else { continue };
        if !entry.file_type()?.is_dir() || !valid(&name) { continue; }
        let mut files = Vec::new();
        for item in fs::read_dir(entry.path())? {
            let file = item?;
            let Some(title) = file.file_name().to_str().map(String::from) else { continue };
            if file.file_type()?.is_file() && document(&title) {
                files.push(json!({"name": title, "size": file.metadata()?.len()}));
            }
        }
        subjects.push(json!({"name": name, "files": files}));
    }
    Ok(Value::Array(subjects))
}

fn save(folder: &Path, name: &str, mut source: impl io::Read) -> io::Result<()> {
    let target = folder.join(name);
    let mut dest = fs::OpenOptions::new().create_new(true).write(true).open(&target)?;
    if let Err(err) = io::copy(&mut source, &mut dest).and_then(|_| dest.flush()) {
        drop(dest);
        let _ = fs::remove_file(target);
        return Err(err);
    }
    Ok(())
}

fn open(path: &Path) -> Result<(), String> {
    #[cfg(target_os = "macos")]
    let mut cmd = Command::new("open");
    #[cfg(target_os = "linux")]
    let mut cmd = Command::new("xdg-open");
    #[cfg(target_os = "windows")]
    let mut cmd = Command::new("explorer.exe");
    cmd.arg(path).spawn().map(|_| ()).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn subject_library(window: WebviewWindow, action: String, subject: String, name: String, body: String) -> Result<Value, String> {
    if window.label() != super::PANEL_LABEL { return Err("Open Library from the panel.".into()); }
    let root = window.path().home_dir().map_err(|e| e.to_string())?.join("Jarvis Study Desk");
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    directory(&root)?;
    let root = root.join("Library");
    fs::create_dir_all(&root).map_err(|e| e.to_string())?;
    directory(&root)?;
    let mut skipped = Vec::new();
    let mut added = 0;
    if action != "list" {
        if !valid(&subject) || subject.chars().count() > 80 { return Err("Use a subject name without path separators or special characters.".into()); }
        let folder = root.join(&subject);
        if action == "create" {
            fs::create_dir(folder).map_err(|e| e.to_string())?;
        } else {
            directory(&folder)?;
            match action.as_str() {
                "folder" => open(&folder)?,
                "open" => {
                    let path = folder.join(&name);
                    if !document(&name) || !fs::symlink_metadata(&path).is_ok_and(|m| m.is_file()) {
                        return Err("File unavailable. Refresh the library.".into());
                    }
                    open(&path)?;
                }
                "note" => {
                    if !valid(&name) || name.chars().count() > 100 || body.len() > 1_000_000 || body.trim().is_empty() { return Err("Enter a valid title and note.".into()); }
                    save(&folder, &format!("{name}.txt"), body.as_bytes()).map_err(|e| e.to_string())?;
                }
                "import" => {
                    let picks = window.dialog().file().set_title("Copy study materials")
                        .add_filter("Study materials", TYPES).blocking_pick_files().unwrap_or_default();
                    directory(&folder)?;
                    for pick in picks {
                        let Ok(path) = pick.into_path() else { skipped.push("Unavailable file".to_string()); continue };
                        let title = path.file_name().unwrap_or_default().to_string_lossy().into_owned();
                        if !document(&title) || !path.is_file() ||
                            fs::File::open(&path).and_then(|file| save(&folder, &title, file)).is_err() {
                            skipped.push(title);
                        } else { added += 1; }
                    }
                }
                _ => return Err("Unknown library action.".into()),
            }
        }
    }
    let subjects = listing(&root).map_err(|e| e.to_string())?;
    Ok(json!({"subjects":subjects,"skipped":skipped,"added":added}))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn documents_stay_inside_the_subject() {
        assert!(document("Lecture 01.PPTX"));
        assert!(document("Reading.pdf"));
        for name in ["../exam.pdf", "sub/notes.txt", "C:\notes.txt", ".hidden.pdf", "open.exe"] {
            assert!(!document(name));
        }
    }

    #[test]
    fn saving_twice_preserves_the_first_note() {
        let dir = std::env::temp_dir().join(format!("jarvis-library-{}", std::process::id()));
        fs::create_dir(&dir).unwrap();
        save(&dir, "Class.txt", "original".as_bytes()).unwrap();
        let error = save(&dir, "Class.txt", "second".as_bytes()).unwrap_err();
        assert_eq!(error.kind(), io::ErrorKind::AlreadyExists);
        assert_eq!(fs::read_to_string(dir.join("Class.txt")).unwrap(), "original");
        fs::remove_file(dir.join("Class.txt")).unwrap();
        fs::remove_dir(dir).unwrap();
    }
}
