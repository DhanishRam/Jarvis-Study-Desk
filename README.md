# Jarvis Study Desk

Open your weekly timetable from the menu bar, jump from a class to its notes,
and ask Jarvis to check in when you finish studying.

![Study Desk preview with a class schedule, check-ins and a suggested study window](docs/planner.png)

## Plan a study session

1. Open **Planner** and select a day in the current week. A dot under a date
   means you have classes. Pick **Add timetable** to [import your schedule](#import-a-timetable).
2. Select a class to open the matching **Library** subject. If it doesn't
   exist yet, review the suggested name and choose **Create**.
3. Pick **Plan check-in** to use the end of a suggested 25-minute study
   window. The planner looks for the first gap in your classes between
   08:00 and 22:00 local time. It doesn't check other calendars.
4. Enter your tasks, check the time and choose **Schedule check-in**.
   Keep the desktop app running. Select a check-in twice to mark it done.

Use **Ask Jarvis** from any page to ask about the next class or work through
a concept. **Assistant** has recent activity and screen tools.
This edition builds on [Jarvis](https://github.com/EricTechPro/jarvis).
See [credits and license](#credits-and-license) for the project history.

### Preview without installing

After downloading the source, open `showcase/panel/index.html` in a browser.
The preview shows sample classes and lets you try CSV imports and check-ins.
Changes disappear on reload. File access, notifications, image transcription
and AI conversations require the desktop app.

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
   The included installer scripts target this repository. They require a
   compatible published release.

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

1. Open **Planner → Import or edit timetable**.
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

1. Choose **Planner → + Add** and type one task per line.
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

## Assistant settings

- **Model** connects your preferred AI provider or local server.
- **Shortcuts** shows your current keys for speaking, typing and screen questions.
- **General** controls file edits, commands, and other permissions.
- **Second brain** connects a notes workspace. This is separate from your
  course library. Choose an existing workspace or create a new one during setup.

Example configurations for `~/Jarvis/Data/settings.json` are available for
[Classic](docs/settings.classic.example.json) and [Live](docs/settings.live.example.json).
Enter provider credentials through the desktop app.

## Project layout

| Location | Responsibility |
| --- | --- |
| `showcase/panel/planner.js` | Timetable validation, local dates and study windows shared with the agent |
| `showcase/panel/study.js` and `library.js` | Planner interactions, file browsing and subject notes |
| `showcase/jarvis/` and `showcase/onboarding/` | Desktop assistant, shared theme and setup guide |
| `showcase/tauri/sidecar/` | Node agent, model integrations, storage and tests |
| `showcase/tauri/src-tauri/` | Native windows, platform helpers and file dialogs |

See [Contributing](CONTRIBUTING.md) for build and test commands.

## Credits and license

This project is based on [EricTechPro/Jarvis](https://github.com/EricTechPro/jarvis).
Study Desk adds timetable import, timed task check-ins and a subject library.
The 2026-12-25 revision adds a weekly planner, study window suggestions, links
between classes and subjects, and a new interface for setup, the tray and desktop prompts. See [LICENSE](LICENSE),
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

- Based on [Roamies](https://github.com/KenKaiii/Roamies) by Ken Kai
- Agent: Ken Kai's [gg-framework](https://github.com/KenKaiii/gg-framework)
- Modified by Eric Tech, 2026-11-22: renamed, second brain, updater off
- License: [AGPL-3.0](LICENSE). Share source if you ship changes
- Other licenses: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

<sub>Art by Ken Kai. Not affiliated with Marvel, Disney or Valve. [Takedown request](https://github.com/DhanishRam/Jarvis-Study-Desk/issues)</sub>

The original Jarvis edition was made by Eric Tech. The upstream conference
[slides](https://github.com/DhanishRam/Jarvis-Study-Desk/tree/main/slides)
and [demo artwork](https://github.com/DhanishRam/Jarvis-Study-Desk/tree/main/docs/art)
remain in the repository for reference.
