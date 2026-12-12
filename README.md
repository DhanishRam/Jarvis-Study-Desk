# Jarvis Study Desk

Jarvis Study Desk is a desktop assistant for students, based on
[EricTechPro/Jarvis](https://github.com/EricTechPro/jarvis). Use it to organise
course materials, bring in a weekly timetable, and get a check-in after
the time you set for a task.

| Feature | What you can do |
| --- | --- |
| Library | Create subjects, write notes, add slides or readings, and find files by name. |
| Timetable | Import a CSV or timetable picture, review the rows, and ask about your classes. |
| Task check-ins | Set a time for one or more tasks and tell Jarvis which ones you finished. |
| Desktop assistant | Use Jarvis for chat, voice, or screen assistance with a supported provider and the relevant permissions. |

## Install on a Mac

No desktop installer has been published for Study Desk yet. You can build this edition from source using the steps below.

### If a Mac installer is available

1. On this GitHub repository, open **Releases** and choose the latest
   published Study Desk release. Scroll to **Assets**.
2. On your Mac, open **Apple menu → About This Mac**. If the **Chip** says
   Apple M-series, pick `Jarvis-macos-arm64.dmg`. If the **Processor** says
   Intel, pick `Jarvis-macos-x64.dmg`. Check the release notes for tested
   macOS versions and whether your processor has a build.
3. Open the downloaded `.dmg`. Drag **Jarvis.app** into **Applications**
   and open it from there. Look for the Jarvis icon in the menu bar.
4. If macOS blocks the app, check the release's signing and notarization
   information. If a compatible installer is unavailable, use the source
   build below.

### Download and build from source

1. Go to the repository's main page. Choose **Code → Download ZIP**.
   For a particular release, use **Releases → the release → Source code (zip)**.
2. Open the ZIP in Finder. The project root is the extracted folder
   containing `README.md` and `showcase/`.
3. Install the Apple Command Line Tools if needed, then finish the macOS
   installer before continuing.

   ```bash
   xcode-select --install
   ```

4. Install Node.js 22 or newer with npm and install stable Rust with cargo.
   Restart Terminal if the Rust installer asks you to.

   - [Node.js](https://nodejs.org/en/download)
   - [Rust](https://rustup.rs/)
   - [Tauri build prerequisites](https://v2.tauri.app/start/prerequisites/)

5. Open Terminal in the extracted project root. One way is to type `cd `
   with a trailing space, drag the extracted folder from Finder into
   Terminal, and press Return. Check the tools and build:

   ```bash
   node --version
   npm --version
   cargo --version
   cargo install tauri-cli --version '^2' --locked
   cd showcase/tauri
   (cd sidecar && npm ci && npm test) && bash build.sh
   ```

6. When the build finishes, use the bundle path printed by Tauri. Open the
   `.dmg` or copy `Jarvis.app` to **Applications**, then open Jarvis.
   Use the source from this repository when building Study Desk. The
   original project's one-line installer downloads the upstream edition
   by default. After a compatible Study Desk release is published, the included
   scripts can target this repository by setting `JARVIS_REPO`.

## First launch

1. Open the **Jarvis** icon in the Mac menu bar and follow the setup guide.
2. Connect a supported model when prompted if you want chat or AI features.
   Enter any API key inside the app. Choose a vision-capable model for
   timetable picture import.
3. Enable the permissions for the features you use. Voice input uses
   Microphone access, screen questions use screen recording access, and
   controlling other apps uses Accessibility access.
4. When the setup reaches **Second brain**, choose **Use an existing
   folder** only if you already have a personal notes workspace. Select
   its root folder, such as your personal `College-Brain` folder. If
   you're starting fresh, choose the setup option to create a workspace.
   The subject Library has its own folder and is available from the panel.

## Try the Library

1. Open the menu-bar panel and choose **Library**.
2. Enter a subject such as **RF Engineering** and choose **Create**.
3. Select the subject and choose **Add files**. Select one or more
   PowerPoint presentations (`.ppt` or `.pptx`), PDFs, Word documents, spreadsheets, Markdown files,
   or images. The app copies them into the subject folder. If a filename
   already exists there, rename the incoming file and try again.
4. Choose **New note**, type a title and body, and choose **Save note**.
   Open the saved `.txt` file in your text editor to make further edits.
5. Search by filename inside the subject. Click a result to open it
   in the default app on your computer.
6. Choose **Open folder** to manage or back up the files in Finder.
   Choose **Refresh** after editing the folder outside Jarvis.

## Import a timetable

1. Open **Study desk → Import or edit timetable**.
2. Select a CSV file or try the [sample timetable](docs/timetable.csv).
   Use one class per row with columns `Day,Start,End,Course,Room`.

   ```csv
   Day,Start,End,Course,Room
   Monday,09:00,09:50,Signals and Systems,B204
   Tuesday,14:00,15:40,RF Lab,Lab 3
   ```

3. For an image, select a PNG, JPG or WebP and choose **Read picture with
   model**. Review the extracted days, times and rooms before saving.
   You can also type rows into the editor.
4. Choose **Save week** to replace the saved weekly timetable. Try asking
   Jarvis, “Which room is my next class in?”

## Schedule a task check-in

1. In **Study desk → Task check-in**, type one task per line.
2. Pick the date and time you want Jarvis to check in, then choose
   **Schedule check-in**. Keep Jarvis running.
3. When the check-in appears, name what you finished or tick those tasks
   in the list. For unfinished tasks, you can ask to snooze the reminder.
   For hands-free replies, look for **Listen after reminders** in the
   **Listening** settings.

## Where your data goes

The Library copies files to `~/Jarvis/Library/<subject>/`. Back up that
folder to keep your materials. Adding a file to Library stores it locally.
Search matches filenames. CSV parsing runs locally. Picture transcription
sends the selected picture to the configured vision model, and saved
timetable entries can be included in Jarvis chat context. See [Privacy](PRIVACY.md).

## Troubleshooting

| If this happens | Try this |
| --- | --- |
| GitHub only shows ZIP and TAR files | Follow **Download and build from source** or check for a published `.dmg` under Releases. |
| The app opens without a large window | Look for the Jarvis icon in the menu bar. |
| A PowerPoint file won't open | Install or select an app that can open that presentation format. |
| A timetable picture won't read | Check the selected model supports image input, or enter or import CSV rows. |
| Library files were renamed or moved in Finder | Open the subject again or select **Refresh**. |
| A build fails | Open a GitHub issue with your macOS version, processor, release tag or commit, and the first relevant error. Remove keys and personal file details. |

## Original Jarvis reference

### How it works

```md
# how-it-works.md

1. Hold ⌃ + ⌥ and talk
2. Jarvis reads your notes
3. It answers out loud
4. It points, draws or clicks
```

The animations below show the original Jarvis interface.

<p align="center"><img src="docs/art/jarvis-shows-you-how.gif" width="49%" alt="Jarvis rings the button to click"> <img src="docs/art/jarvis-explains.gif" width="49%" alt="Jarvis sketches an answer on screen"></p>

### Second brain

Your notes folder is the memory.

```
your-notes/
├── AGENTS.md
├── _context/
│   └── index.md
├── _raw/
├── _research/
├── projects/
│   └── index.md
└── .agents/
```

```md
# AGENTS.md

- Read _context first
- Cite _raw, never edit it
- Put outputs in _research
```

- Every chat starts with your `AGENTS.md`

### Shortcuts

```md
# shortcuts.md

talk       ⌃ + ⌥        Ctrl + Alt
highlight  ⌃ + ⌘        (Mac: hold and circle)
type       ⌥ + ⌘        Ctrl + Shift
show       ⌃ + ⌥ + S    Ctrl + Shift + S
```

### Models

```md
# models.md

- Gemini    free key, AI Studio
- Claude    subscription
- ChatGPT   subscription
- Local     Ollama, LM Studio
```

- Free Gemini key: [AI Studio](https://aistudio.google.com/apikey)
- Local models need vision, tool calls, **32k+ context**

### Safety

Risky things start off. Defaults:

```jsonc
// Change them in the panel. Fixed rules can't be turned off.
{
  "allowActions": false, // file edits, commands, app control
  "skipAllow":    false, // risky steps ask you first
  "rawReadOnly":  true,  // fixed: _raw is never written
  "telemetry":    false  // fixed: nothing goes to the developer
}
```

- Data goes only to the model you pick ([PRIVACY.md](PRIVACY.md))

### Settings

- Starters to copy into `~/Jarvis/Data/settings.json` (keys stay in the keychain): [Classic](docs/settings.classic.example.json), [Live](docs/settings.live.example.json)

## Credits and license

This project is based on [EricTechPro/Jarvis](https://github.com/EricTechPro/jarvis).
Study Desk adds the redesigned interface, timetable import, timed task
check-ins, and subject library. See [LICENSE](LICENSE),
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

- Based on [Roamies](https://github.com/KenKaiii/Roamies) by Ken Kai
- Agent: Ken Kai's [gg-framework](https://github.com/KenKaiii/gg-framework)
- Modified by Eric Tech, 2026-11-22: renamed, second brain, updater off
- License: [AGPL-3.0](LICENSE). Share source if you ship changes
- Other licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

<sub>Art by Ken Kai. Not affiliated with Marvel, Disney or Valve. [Takedown request](https://github.com/EricTechPro/jarvis/issues)</sub>

<p align="center"><sub>Made by Eric Tech</sub></p>
