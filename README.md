# Jarvis Study Desk

[![Desktop checks](https://github.com/DhanishRam/Jarvis-Study-Desk/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/DhanishRam/Jarvis-Study-Desk/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/DhanishRam/Jarvis-Study-Desk)](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/latest)

Turn a lecture into a quiz, see which subjects need more practice, and schedule
a study block between classes. Jarvis is still here for chat, voice, screen
questions and reminders. Gemini Live conversations are available on Mac.

**[Download v0.5.0](#installation) · [Watch the short demo](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-Study-Desk-demo.mp4) · [Set up offline Jarvis](docs/companion.md) · [Set up voice](#first-launch) · [Explore the architecture](docs/architecture.md)**

![Study Desk preview with a class schedule, check-ins and a suggested study window](docs/planner.png)

## New in 0.5.0

- Try **Companion → Test microphone** to check your input for three seconds. The test discards audio after measuring its level.
- New Google connections start with read-only permissions. Use **Check Google access** to check each service without opening emails or calendar entries. Enable sending during sign-in only if needed.
- Existing Google connections keep their previous permissions. [Change Google access](docs/companion.md#4-connect-gmail-and-calendar) to switch to read-only mode.

## What Jarvis can do

| Feature | Try it |
| --- | --- |
| Chat and voice | Choose **Ask Jarvis** to type. Use **Classic** for turn-by-turn voice or **Live** on Mac to talk hands-free. |
| Offline Companion | Choose **Companion → On device** to ask Ollama, read the screen locally, launch apps and change volume. |
| Inbox and calendar | Connect Google in **Companion**, review unread messages, draft replies and see today’s events. |
| Screen help | Open **Assistant → Ask about an area**, select a diagram and ask “What does this graph show?” |
| Desktop control | Ask Jarvis to open an app. For edits or app control, review the permissions in **General** first. |
| Memory and reminders | Ask “Remember that I study physics” or “Remind me at 6 pm to review my lab notes.” Review saved items in **Memory**. |
| Study tools | Import a timetable, open a subject’s files from **Planner**, and schedule a check-in for a gap between classes. |
| Document practice | In Library, choose **Study** beside a reading. Ask a question, reveal flashcards or answer a quiz. |
| Exam prep | Add an exam date. See quiz accuracy, study days and suggested sessions for the coming week. |

## Installation

Choose one installer. The desktop packages include the app runtime. Connecting an AI account or local model is a separate step.

| Your computer | Download |
| --- | --- |
| Mac with an Apple chip | [Apple silicon DMG](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-macos-arm64.dmg) |
| Mac with an Intel processor | [Intel DMG](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-macos-x64.dmg) |
| Windows 10 or 11, x64 | [Windows installer](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-windows-x64-setup.exe) |
| Linux x64, beta | [AppImage](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-linux-x64.AppImage) · [DEB](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-linux-x64.deb) · [RPM](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Jarvis-linux-x64.rpm) |

[See all files and release notes](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/tag/v0.5.0) · [SHA-256 checksums](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/SHA256SUMS)

These builds have no verified publisher signature on Windows or Apple notarization on Mac.
Your operating system may warn you. Download only from this repository and
[verify the file](#verify-a-download). If you cannot establish trust, stop and
[build from source](#build-from-source). No security settings need to be disabled.

### Install on Mac

1. Open **Apple menu → About This Mac**. Choose the Apple silicon download for an M-series chip or the Intel download for an Intel processor. Use macOS 13.5 or later.
2. Open the DMG, drag **Jarvis Study Desk** into **Applications**, then eject the disk image.
3. Open **Jarvis Study Desk** from Applications. The icon appears in the menu bar. Continue with [First launch](#first-launch).

### Install on Windows

1. Download the file ending in `-setup.exe`. Open it and follow the installer.
2. The Windows installer and Start menu entry use **Jarvis**. If you have another Jarvis installation, keep its folder separate. Avoid running both at once.
3. Open Jarvis from Start. Check the tray near the clock, including the **^** menu. Windows uses Classic voice. Allow microphone access and finish the speech model download if you want voice input.

### Install on Linux

Use a recent x86-64 distribution with glibc 2.38 or newer. The beta uses X11 or XWayland.
For the AppImage, open a terminal in the download folder and run the following.

```bash
chmod u+x Jarvis-linux-x64.AppImage
./Jarvis-linux-x64.AppImage
```

For the DEB or RPM, open the file in your system package manager instead.
The packaged command is `jarvis`. Check for an existing package with that name first.
If the tray is hidden, start Jarvis a second time to open its panel.

### Verify a download

Compare the result below with the row for your filename in [SHA256SUMS](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/SHA256SUMS).
Run the command from your download folder, substituting your actual file name.
A matching checksum confirms the file matches this release. It does not authenticate the publisher.

```bash
# macOS
shasum -a 256 Jarvis-macos-arm64.dmg
# Linux
sha256sum Jarvis-linux-x64.AppImage
```

```powershell
# Windows PowerShell
Get-FileHash .\Jarvis-windows-x64-setup.exe -Algorithm SHA256
```

Optional download helpers [get.sh](get.sh) and [get.ps1](get.ps1) check the latest release checksum before saving a file. Inspect the script before running it. You open the verified file yourself.

### Upgrading

Study Desk uses its own application identifier and stores your files in `~/Jarvis Study Desk`.
Older copies may use `~/Jarvis`. Quit both apps and back up the older folder.
To bring your materials across, copy selected subject folders under `Library` and, if needed,
`Data/weekly-classes.json` into the matching new folders. Preserve any existing destination files.
Start Study Desk again and reconnect any voice keys it requests. AI sign-ins may still be shared via GG Coder.

**Try it before installing** · Download and open the [interactive preview](https://github.com/DhanishRam/Jarvis-Study-Desk/releases/download/v0.5.0/Study-Desk-Preview.html) or extract the source ZIP and open `showcase/panel/index.html`. Try **Library → Study → Quiz me**, then **Exam prep**.
The browser demo uses a built-in example and resets on reload. Keep API keys out of the preview.

## First launch

1. Pick a **look** and **size** for the animated assistant. Leave both at
   their defaults if you want the standard Jarvis look.
2. Grant the permissions for the features you want. **Microphone** enables
   voice input. On macOS, allow **Speech recognition** if prompted.
   **Screen recording** lets Jarvis see your screen. **Control apps** uses
   Accessibility to click or type. **Your files** requests folder access.
   You can review these under **System Settings → Privacy & Security**.
3. For offline use, skip the cloud account steps and follow [Set up Companion](#set-up-companion) after setup. Otherwise, at **Give me a brain**, choose **Classic** to connect a supported AI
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

## Set up Companion

1. [Install Ollama](https://ollama.com/download) and start it. Open the Jarvis tray or menu-bar icon and choose **Companion**.
2. Select **On device · Ollama**, enter a local vision model such as `gemma3:4b` and select **Check model**. If needed, use **Download with Ollama** while online. Allow several GB of disk space.
3. Select **Red orb palette** or **Speak Companion replies with a system voice** if desired. Choose **Save preferences**.
4. Type “Remind me to call Sam in 20 minutes” or “What’s on my screen?” Check the result. Choose **Microphone** for voice settings, then **Test microphone** to check the selected input.

[Follow the full setup guide](docs/companion.md) for wake-word controls, local browser chat, optional NVIDIA or OmniRoute with automatic fallback, Gmail and Calendar. Companion requires a one-time confirmation before sending email or shutting down the computer. Choose **Standard assistant** and save to return to regular Jarvis tools.

![On-device question answered in the Companion panel](docs/companion.png)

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

## Study a reading

1. Select **Study** beside a text PDF, PPTX, TXT or Markdown file under 20 MB. For a legacy `.ppt`, export a PPTX or PDF first. Scans need searchable text.
2. Type a question and choose **Ask**, or choose **Flashcards** or **Quiz me**. Each request sends selected excerpts to the model configured under **Model** in Standard mode, or to local Ollama in either Companion mode. It can use provider quota.
3. Reveal the answer or choose a quiz option. Expand the excerpt to check it. Answers can be wrong. Long readings are sampled and PowerPoint slide file numbers can differ from presentation order.

## Prepare for exams

Open **Exam prep**, enter the same subject name used in Library, and add a future exam date.
Each day gets at most one suggested block before the exam. The plan prioritizes nearer exams and
subjects with more errors in the last ten quiz answers. It adjusts when you practice.
Choose **Plan check-in** to review the time, then **Schedule check-in** to save the reminder.

![Exam prep showing practice history and proposed study blocks](docs/exam-prep.png)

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
5. To start over, choose **Clear timetable → Remove all classes**. Check-ins, notes and past conversations stay intact.

## Schedule a task check-in

1. Choose **Planner → + Add** and type one task per line.
2. Pick the date and time you want Jarvis to check in, then choose
   **Schedule check-in**. Keep Jarvis running.
3. When the check-in appears, name what you finished or tick those tasks
   in the list. For unfinished tasks, you can ask to snooze the reminder.
   For hands-free replies, look for **Listen after reminders** in the
   **Listening** settings.

## Where your data goes

In Companion, **On device** uses local Ollama. **Automatic** first sends ordinary questions to the selected cloud route. Screen images, readings and draft generation use local inference in both modes. Google features require network access.

In Standard mode, Live calls send microphone audio to Gemini. Screen questions can share screenshots and window text with your chosen provider. Leave **General → Allow file edits and commands** off unless you need those actions.

The Library copies files to `~/Jarvis Study Desk/Library/<subject>/`. Back up that
folder to keep your materials. Adding a file to Library stores it locally.
Search matches filenames. CSV parsing runs locally. Picture transcription
sends the selected picture to the configured vision model, and saved
timetable entries can be included in Jarvis chat context. Document practice
shares up to 18,000 characters of selected text per request. Exam dates and
the last 500 quiz answers and card reviews stay in local webview storage. See [Privacy](PRIVACY.md).

## Troubleshooting

| If this happens | Try this |
| --- | --- |
| GitHub only shows ZIP and TAR files | Open [Releases](https://github.com/DhanishRam/Jarvis-Study-Desk/releases) and expand **Assets**. |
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

Example configurations for `~/Jarvis Study Desk/Data/settings.json` are available for
[Classic](docs/settings.classic.example.json) and [Live](docs/settings.live.example.json).
Enter provider credentials through the desktop app.

## Uninstall

1. Back up your Library and any notes you want to keep. In Exam prep, remove exam dates and choose **Clear results**. In Companion, end browser sessions, disconnect Google and remove each saved cloud key. Disconnect provider accounts and remove saved voice keys through settings if desired. Shared sign-ins can affect other GG Coder apps.
2. Turn off **Open at Login** and quit Jarvis from its menu. Remove **Jarvis Study Desk.app** on Mac, use **Installed apps** on Windows, or remove the package or AppImage on Linux.
3. Only if you intend to erase local Study Desk files, remove `~/Jarvis Study Desk` (Windows `%USERPROFILE%\Jarvis Study Desk`). The webview profile, OS key store and Windows speech model cache are separate. See [Privacy](PRIVACY.md) for details.

## Build from source

### Build on Mac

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
   open -R src-tauri/target/release/bundle/macos/"Jarvis Study Desk.app"
   ```

4. Finder highlights **Jarvis Study Desk.app**. Drag it into **Applications** and open it.
   See [upgrading](#upgrading) if you used an earlier edition.
5. Look for the **Jarvis icon in the menu bar**. Follow [First launch](#first-launch).

### Build on Windows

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

## Project layout

[Architecture and data flow](docs/architecture.md) · [Roadmap](docs/roadmap.md)


| Location | Responsibility |
| --- | --- |
| `showcase/panel/planner.js` | Timetable validation, local dates and study windows shared with the agent |
| `showcase/panel/study.js` and `library.js` | Planner interactions, file browsing and subject notes |
| `showcase/panel/practice.js` and `review.js` | Reading practice, progress and exam planning |
| `showcase/tauri/sidecar/study.mjs`, `materials.mjs` and `reader.mjs` | Study requests, model response validation and file extraction |
| `showcase/panel/companion.js`, `showcase/tauri/sidecar/companion.mjs` and `desk-*.mjs` | Companion settings, local model routing, browser chat, Google and device commands |
| `showcase/jarvis/` and `showcase/onboarding/` | Desktop assistant, shared theme and setup guide |
| `showcase/tauri/sidecar/` | Node agent, model integrations, storage and tests |
| `showcase/tauri/src-tauri/` | Native windows, platform helpers and file dialogs |

See [Contributing](CONTRIBUTING.md) for build and test commands and [release verification](docs/release-checks.md) for package tests and publisher signing.

## Credits and license

This project is based on [EricTechPro/Jarvis](https://github.com/EricTechPro/jarvis).
Study Desk adds timetable import, task check-ins, a subject library, document practice, adaptive exam prep and the optional Companion mode.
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
