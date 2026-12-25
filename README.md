# Jarvis Study Desk

Jarvis is an animated desktop assistant. Ask a question by typing or speaking,
get help with what’s on your screen, and plan study sessions around your classes.
On a Mac, you can interrupt Jarvis mid-answer in a Gemini Live conversation.

**[Install on Mac](#install-on-mac) · [Install on Windows](#install-on-windows) · [Set up Gemini Live](#set-up-gemini-live-on-mac) · [Try the planner](#plan-a-study-session)**

![Study Desk preview with a class schedule, check-ins and a suggested study window](docs/planner.png)

## What Jarvis can do

| Feature | Try it |
| --- | --- |
| Chat and voice | Choose **Ask Jarvis** to type. Use **Classic** for turn-by-turn voice or **Live** on Mac to talk hands-free. |
| Screen help | Open **Assistant → Ask about an area**, select a diagram and ask “What does this graph show?” |
| Desktop control | Ask Jarvis to open an app. For edits or app control, review the permissions in **General** first. |
| Memory and reminders | Ask “Remember that I study physics” or “Remind me at 6 pm to review my lab notes.” Review saved items in **Memory**. |
| Study tools | Import a timetable, open a subject’s files from **Planner**, and schedule a check-in for a gap between classes. |

## Installation

This repository currently distributes **source code**. The commands below build
Study Desk on your computer. The download scripts `get.sh` and `get.ps1` need
a published [Study Desk release](https://github.com/DhanishRam/Jarvis-Study-Desk/releases)
with installer files. There are no installer files published yet.

**Want to see the interface first?** Choose **Code → Download ZIP**, extract
the folder and open `showcase/panel/index.html` in a browser. This preview
uses sample data and resets on reload. Use the installed desktop app for AI
chat, voice, real reminders and local files. Keep API keys out of the preview.

### Install on Mac

For Apple silicon or Intel Macs running macOS 13.5 or later.

1. Press **Command + Space**, type **Terminal** and press **Return**. If you
   haven’t installed Apple’s command line tools, run this and finish the
   installation in the window that opens.

   ```bash
   xcode-select --install
   ```

2. Install [Node.js 24 with npm](https://nodejs.org/en/download) and
   [stable Rust with Cargo](https://rustup.rs/). Close and reopen Terminal.
   You can check the [Mac build requirements](https://v2.tauri.app/start/prerequisites/#macos)
   if a tool is missing.
3. In a folder where you want to keep the source, paste this whole block.
   The first build downloads dependencies and can take several minutes.

   ```bash
   git clone --depth 1 https://github.com/DhanishRam/Jarvis-Study-Desk.git &&
   cd Jarvis-Study-Desk/showcase/tauri &&
   cargo install tauri-cli --version '^2' --locked &&
   (cd sidecar && npm ci) &&
   TAURI_BUNDLES=app bash build.sh &&
   open -R src-tauri/target/release/bundle/macos/Jarvis.app
   ```

4. Finder highlights **Jarvis.app**. Drag it into **Applications** and open it.
   If you already have a different Jarvis installed, check before replacing it.
   Both editions use the same app name and can share data in `~/Jarvis`.
   Back up that folder before switching editions.
5. Look for the **Jarvis icon in the menu bar**. Follow [First launch](#first-launch).

### Install on Windows

For Windows 10 or 11 on a 64-bit Intel or AMD PC.

1. Install [Git for Windows](https://git-scm.com/downloads/win),
   [Node.js 24 with npm](https://nodejs.org/en/download) and the Microsoft
   C++ Build Tools. Select **Desktop development with C++** in the Visual
   Studio Installer. Check that WebView2 is installed using the
   [Windows build requirements](https://v2.tauri.app/start/prerequisites/#windows).
2. Install [stable Rust](https://rustup.rs/) with the default MSVC toolchain.
   Then open **Git Bash** from the Start menu.
3. Paste the block below into **Git Bash**. It builds the Windows installer.

   ```bash
   git clone --depth 1 -c core.autocrlf=false https://github.com/DhanishRam/Jarvis-Study-Desk.git &&
   cd Jarvis-Study-Desk/showcase/tauri &&
   cargo install tauri-cli --version '^2' --locked &&
   (cd sidecar && npm ci) &&
   TAURI_BUNDLES=nsis bash build.sh &&
   explorer.exe "$(cygpath -w src-tauri/target/release/bundle/nsis)"
   ```

4. Open the file ending in `-setup.exe` in the folder that appears. Follow
   the installer, then open **Jarvis** from Start. Check the system tray
   near the clock, including the **^** menu.
5. Choose **Classic** for voice on Windows. Allow microphone access and
   finish the speech model download when prompted. Hands-free Gemini Live
   calls currently require a Mac.

**Already downloaded the ZIP?** Open Terminal or Git Bash in the extracted
folder containing `README.md`. Replace the first two lines of your platform’s
build block with `cd showcase/tauri &&` and keep the remaining lines.

## First launch

1. Pick a **look** and **size** for the animated assistant. Leave both at
   their defaults if you want the standard Jarvis look.
2. Grant the permissions for the features you want. **Microphone** enables
   voice input. On macOS, allow **Speech recognition** if prompted.
   **Screen recording** lets Jarvis see your screen. **Control apps** uses
   Accessibility to click or type. **Your files** requests folder access.
   You can review these under **System Settings → Privacy & Security**.
3. At **Give me a brain**, choose **Classic** to connect a supported AI
   account or API key. For interruptible conversations on Mac, choose
   **Live** and follow the [Gemini steps](#set-up-gemini-live-on-mac).
4. Choose a voice or text replies where offered, then check **Shortcuts**.
   In Classic, hold **Control + Option** on Mac or **Ctrl + Alt** on Windows,
   speak and release. Use **Ask Jarvis** if you prefer to type.
5. The introductory chat helps Jarvis remember your preferences. At
   **Second brain**, select an existing notes workspace, create a new one
   or set it up later. **Library** stores course materials separately.
6. Choose **Done**. Open the menu-bar or tray icon to see **Planner**.
   To repeat setup, open **General → Help → Setup guide**.

## Set up Gemini Live on Mac

![Give me a brain screen with Live selected and the Gemini API key field empty](docs/gemini-live.png)

1. Select **Live** on the **Give me a brain** screen.
2. Sign in to [Google AI Studio](https://aistudio.google.com/apikey).
   Choose **Create API key** and select or create a project. Check the
   project’s quota and billing settings. See [Google’s key guide](https://ai.google.dev/gemini-api/docs/api-key).
3. Copy the key into **Paste your Gemini API key** in the desktop app.
   Choose **Save**, then **Continue**. Keep the key private and out of
   screenshots, source files and GitHub issues.
4. Pick a Gemini voice and finish setup. If Jarvis is already configured,
   open **Speaking → Voice mode → Live**. If prompted for a key, select
   **Gemini** under **Voice provider** and add your key.
5. **Tap Control + Option together once** and release. When Jarvis is
   listening, say “Explain how a solar eclipse works.” While it answers,
   interrupt with “Give me the short version.” The microphone stays active
   during the call. Tap the same keys again or press **Esc** to end it.

If you changed the keys, use **Shortcuts → Talk keys**. If the call fails,
check microphone access, your Gemini key and quota. Switch back to
**Speaking → Voice mode → Classic** to use another provider.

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

## Try the Library

1. Open the panel and choose **Library**.
2. Enter a subject such as **RF Engineering** and choose **Create**.
3. Select the subject and choose **Add files**. Select one or more
   PowerPoint presentations (`.ppt` or `.pptx`), PDFs, Word documents, spreadsheets, Markdown files,
   or images. The app copies them into the subject folder. If a filename
   already exists there, rename the incoming file and try again.
4. Choose **New note**, type a title and body, and choose **Save note**.
   Open the saved `.txt` file in your text editor to make further edits.
5. Search by filename inside the subject. Click a result to open it
   in the default app on your computer.
6. Choose **Open folder** to manage or back up the files in Finder or File Explorer.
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

Live calls send microphone audio to Gemini. Screen questions can share screenshots and window text with your chosen provider. Leave **General → Allow file edits and commands** off unless you need those actions.

The Library copies files to `~/Jarvis/Library/<subject>/`. Back up that
folder to keep your materials. Adding a file to Library stores it locally.
Search matches filenames. CSV parsing runs locally. Picture transcription
sends the selected picture to the configured vision model, and saved
timetable entries can be included in Jarvis chat context. See [Privacy](PRIVACY.md).

## Troubleshooting

| If this happens | Try this |
| --- | --- |
| GitHub only shows ZIP and TAR files | Follow the [Mac](#install-on-mac) or [Windows](#install-on-windows) build instructions above. |
| The app opens without a large window | Look in the Mac menu bar or the Windows system tray. |
| A PowerPoint file won't open | Install or select an app that can open that presentation format. |
| A timetable picture won't read | Check the selected model supports image input, or enter or import CSV rows. |
| Library files were renamed or moved in Finder | Open the subject again or select **Refresh**. |
| A build fails | Open a GitHub issue with your operating system version, processor, release tag or commit, and the first relevant error. Remove keys and personal file details. |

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
