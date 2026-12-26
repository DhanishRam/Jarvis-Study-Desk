# How Study Desk works

The native app opens a planner in a Tauri webview. The Rust shell owns the
windows, native dialogs and platform helpers. A separate Node process runs
the assistant. Opening the panel HTML directly starts a sample UI with no
connection to the desktop process.

```mermaid
flowchart LR
  User([Student]) --> Panel[Planner, Library and Exam prep]
  Panel -->|subject_library| Native[Rust library service]
  Native -->|Local copies| Files[(Subject folders)]
  Panel -->|sidecar_send| Shell[Tauri shell]
  Shell -->|JSON messages| Sidecar[Node assistant]
  Sidecar --> Study[Study controller]
  Study -->|Timetable and check-ins| Local[(Local data)]
  Study -->|One selected reading| Reader[Document worker]
  Reader -->|Read| Files
  Reader -->|Text passages| Study
  Study -->|Question and excerpts| Model[Configured model]
  Model -->|Structured reply| Study
  Study -->|Validated results| Panel
  Panel -->|Exam dates and attempts| Store[(Webview storage)]
```

## Trace a request

1. In [Library](../showcase/panel/library.js), an import opens a native file
   picker. The [Rust service](../showcase/tauri/src-tauri/src/library.rs)
   checks the panel identity, directory type, supported extensions and names.
   New files use exclusive creation so an existing file cannot be overwritten.
2. **Study** opens the [practice controls](../showcase/panel/practice.js).
   **Ask**, **Flashcards** and **Quiz me** send a request with a subject and
   filename. A revision number prevents a late reply from replacing a newer reading.
3. The [study controller](../showcase/tauri/sidecar/study.mjs) dispatches to
   [materials](../showcase/tauri/sidecar/materials.mjs). The reader rejects
   directory links, unsupported names and files larger than 20 MB. A
   [worker](../showcase/tauri/sidecar/reader.mjs) extracts PDF text, PowerPoint
   slide XML or plain text with a 20-second timeout. It returns up to a million
   characters. The worker isolates computation from the event loop, without
   providing an operating system sandbox.
4. For questions the app ranks passages by matching words. For cards and quizzes
   it samples across the reading. A one-turn model request has no tools and
   receives at most ten passages of 1,800 characters each. Model replies pass
   JSON shape, choice, index and source checks. The UI renders plain text.
   A source number only establishes that the passage was provided to the model.
   Always compare its claim with the original.
5. [Exam prep](../showcase/panel/review.js) saves up to 500 events locally.
   A quiz answer records the subject, date, activity type and correctness.
   Revealing a flashcard counts as a review. Neither action stores the full
   question or answer in the progress record.

## Companion request flow

The [panel](../showcase/panel/companion.js) sends preferences and actions to
[Companion](../showcase/tauri/sidecar/companion.mjs). When enabled, it also handles
Classic voice and text requests. The [command parser](../showcase/tauri/sidecar/desk-device.mjs)
recognizes a limited set of phrases before model inference. Chat output cannot
invoke commands. Email and shutdown need a single-use review ID checked by the
sidecar against the stored action and a 60-second deadline.

The [model router](../showcase/tauri/sidecar/desk-model.mjs) checks the Ollama tag
and model metadata before chat. Automatic mode attempts cloud text chat with an
18-second timeout. Study questions use a local JSON schema and the same validation
as Standard. Screen images bypass cloud routing. The
[Google integration](../showcase/tauri/sidecar/desk-google.mjs) uses desktop OAuth,
a loopback callback with state and PKCE, and a refresh token in the credential store.
[Browser chat](../showcase/tauri/sidecar/desk-browser.mjs) has a separate loopback
server with host, origin and bearer-token checks, a one-hour lifetime and no tools.

The panel can invoke `check_input` for an explicit microphone level check. The shell limits this to the panel window and one test at a time. A separate helper reads input for three seconds, returns a category and exits. A watchdog stops the helper if it stalls. On Google sign-in the user chooses whether to allow sending. The permission is checked again in the Google client before it can send. Disconnect aborts outstanding API requests and discards cached access tokens.

## Scheduling

[Planner](../showcase/panel/planner.js) validates weekday, time and text fields on
both sides of the desktop bridge. Saving an empty CSV fails. Only an explicit
clear request writes an empty week. The assistant reads the current week for
new chat context. Previous messages may still mention old classes.

For each of the next seven days, the planner finds the first 25 minutes free of
classes from 08:00 to 22:00. For every exam after that day it computes

```text
priority = (1 + 2 × error rate) / sqrt(days remaining) / (1 + blocks already suggested)
```

The error rate uses the last ten quiz answers for that subject and defaults to
50% before the first quiz. Subject names must match exactly. The highest priority
wins the day's block. Suggestions do not reserve calendar time. Only confirming
the check-in creates a reminder. Jarvis needs to stay open.

## Verification

Run the commands in [Contributing](../CONTRIBUTING.md). For a focused check,
run the following from `showcase/tauri/sidecar`.

```sh
node test/planner.test.mjs
node test/study.test.mjs
node test/study-ui.test.mjs
node test/companion.test.mjs
node test/companion-readiness.test.mjs
node test/cp14-connections.test.mjs
```

The document tests use local fixtures and a deterministic response function.
They verify extraction, response validation and integration without provider
credentials. They cannot establish model accuracy, quota availability or latency.
The release workflow checks the Windows installer and the Mac application
signature and disk image layout. Linux is a beta build.


### Check a packaged assistant

From the repository root, after installing the sidecar dependencies, run these commands.

```sh
bash showcase/tauri/sidecar/bundle.sh
node showcase/tauri/sidecar/test/study-bundle.mjs
```

The second command starts a loopback model simulator with a temporary home.
It checks that questions, flashcards and quizzes send the selected note,
exclude a sibling file and expose no tools. It also checks a saved week
and the persisted empty week after clearing. To test installed files, pass
the path to the packaged `sidekick.mjs` followed by the path to its
`jarvis-node` executable. The [macOS packaging notes](packaging/README.md)
show how to reproduce the disk image layout.
