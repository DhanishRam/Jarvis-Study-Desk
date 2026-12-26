# Privacy

Effective date: 26 December 2026

Jarvis Study Desk builds on Jarvis by Eric Tech and Roamies by Ken Kai. This page says, in plain words, what
data Jarvis handles and where it goes.

## The short version

- The developer runs no servers and collects nothing from you.
- Practice history stays on your device. The app does not send study analytics to the developer.
- Data leaves your computer only to services you choose to use, listed below.

## Companion

- **On device** sends general questions to Ollama at `127.0.0.1:11434`. Install and use a trusted local model. Downloads contact the model registry. Jarvis rejects cloud-tagged models and models that Ollama reports as remote.
- **Automatic** tries NVIDIA or a local OmniRoute proxy first for ordinary questions. The provider can receive the text of a spoken or typed question, including any personal details in it. Your proxy settings determine its destination. A local retry cannot recall a cloud request.
- In both modes, Companion routes screen images, reading practice, timetable picture transcription and email drafting to local Ollama. Keep private windows closed before requesting a screenshot. Companion uses local speech recognition and optional system speech. A spoken response or a visible desktop message can reveal private text, including mail excerpts, to people nearby.
- **Test microphone** opens a three-second input check. It reports the signal level category and discards the audio. It does not start a recognizer or save audio files. Stop other listening sessions separately.
- New Google connections request Gmail and Calendar read access. The extra Gmail send permission is opt-in. Existing connections keep their prior grants. To change them, disconnect, revoke the old grant in Google Account and reconnect. **Check Google access** reads a Gmail history identifier and calendar resource type. The panel only reports service availability. Short-lived access tokens are cached in memory and cleared on disconnect.
- When you request inbox or calendar content, the app retrieves up to five unread inbox messages and up to 20 events from the primary calendar for the rest of today. It displays plain text or snippets and uses the selected message to draft a reply. **Review before sending** creates a single-use approval that expires after 60 seconds. Approving the exact recipient, subject and body sends the message through Gmail.
- The OS credential store holds Companion provider keys and Google authorization data. The model tag, routing preferences and connection indicators are saved in settings. End browser sessions, disconnect Google and remove saved provider keys from **Companion**. Revoke the grant in [Google Account](https://myaccount.google.com/connections) to remove access there too. Ollama manages its own model files.
- **Open in browser** starts a local server on an ephemeral loopback port. Its link contains a session token. Keep it private. Browser chat uses Ollama without desktop commands or Google access. Stop it with **End session** or let it expire after one hour.
- Other features, including existing integrations, sync, provider checks and services you start separately, can still use the network. Switching to **Standard assistant** restores the regular routing described below. [Companion setup and examples](docs/companion.md)

## What leaves your computer, and where it goes

**The AI provider you sign in to** (Anthropic via Claude Code, OpenAI/ChatGPT, or a provider you add with an API
key) receives:

- your messages and the conversation so far
- a "live state" block: the date and time, your time zone, the name or title of the app and window in front,
  and the facts and commitments Jarvis has saved in memory
- saved weekly classes, including times and rooms, and the suggested study window when available
- a timetable image only when you select **Read picture with model** for image transcription
- up to 18,000 characters of text excerpts from the selected Library file when you choose **Ask**, **Quiz me** or **Flashcards**, along with the question when you use **Ask**
- screenshots or window text, when Jarvis looks at your screen to answer

Clearing a timetable removes the saved schedule from future timetable context. It does not erase earlier conversations or data already sent to a provider. The timetable editor parses CSV locally. Saving it writes `weekly-classes.json` in the Jarvis data folder. The subject library copies files and notes to `~/Jarvis Study Desk/Library`. Adding materials there does not send them to a model. If you ask the assistant to read a file, its contents can enter the conversation.

**Fish Audio** or **Google** (Gemini), whichever you pick as the voice, receives the text of each reply to speak it, only if spoken replies are on. It uses your own key for that service (for Gemini, the Gemini key you added for the AI is used unless you save a separate one for the voice).

**GitHub** is used to download a skill when you ask Jarvis to install one
(the link you gave, or the page it found for it).

**Hugging Face** is used once, on Windows and Linux, to download the speech model.

**Wikipedia** is used to fetch photos for photo cards, and websites' `favicon.ico` is fetched for source cards.

**Websites** that you or the agent open or fetch (for example with its `web_fetch` tool) receive the usual
request a browser would send.

**Search engines**: when the agent searches the web (its `web_search` tool) on a model from Anthropic, Anthropic
runs the search. On other providers, or when that search fails, the search words go to DuckDuckGo and, if it
doesn't answer, to Brave, Bing or Google.

**Connected apps and services (MCP servers)**: only the ones you ask Jarvis to connect, and only after you say yes.
When the agent uses one, it receives what that call needs (for example the text of an issue to create, or the
words to search for), plus any key you gave it. A remote server is run by that service; one that runs on your
computer can reach the internet like any program. Jarvis itself never sends your conversation, memory or files
to them on its own.

Each provider's own privacy policy applies to what is sent to it.

## Speech, microphone and screen

- **macOS in Standard mode:** speech is turned into text on your Mac by Apple's on-device recognizer. On Macs where on-device
  recognition isn't available, Apple's recognizer may use Apple's servers, under Apple's terms.
- **Windows and Linux:** speech is turned into text on your computer (Parakeet).
- **Gemini Live on Mac** sends microphone audio to Google while the call is open. End the call with the talk shortcut or Esc. If you share a screen area, that image goes to Gemini.
- In Classic push-to-talk mode the microphone is used while you hold the talk keys (or, on Linux with Wayland, from your talk shortcut
  until you press it again or pause).
- **Wake word (where supported, off by default):** when you turn it on, the microphone stays open so Jarvis can hear
  "Hey Jarvis", and macOS shows its microphone dot the whole time. Wake detection runs locally
  (it never starts on a Mac that would need Apple's servers). Nothing is kept or sent anywhere until you say the phrase;
  the log notes only when it heard speech and how close that came to the phrase, never what was said.
- **Memory sync (off by default):** if you choose a sync folder, Jarvis writes your reminders, commitments and
  remembered facts to `Jarvis Sync/<random id>.json` in it, so your other computer can read them. Everything in that
  folder is encrypted (AES-256-GCM) with a key made from a passphrase you type on each computer; the key is kept in
  your Keychain (macOS), with DPAPI (Windows) or in your keyring (Linux), and the passphrase itself isn't stored. Your
  sync service sees only encrypted files and random file names. Conversations, sign-ins and keys are never written
  there. Stop syncing in the panel to remove the key from this computer; the folder copy stays until you delete it.
- The screen is captured only when Jarvis answers something about your screen, or when you mark an area. On Linux
  with Wayland it's taken through your desktop's screenshot portal; the copy the portal saves is deleted right away.

## What's stored on your computer

The main Study Desk folder is `~/Jarvis Study Desk` (on Windows `%USERPROFILE%\Jarvis Study Desk`).

| File or folder           | What's in it                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------- |
| `Library/` | copies of subject materials and saved notes |
| `Data/weekly-classes.json` | recurring classes, rooms and meeting times |
| `Data/settings.json`     | your settings                                                                       |
| `Data/memory.json`       | facts Jarvis learned and your commitments                                          |
| `Data/sessions/`         | conversations (the newest 60 are kept)                                              |
| `Data/logs/`             | activity logs: tool names, timings, errors and short snippets of tool results (such as a line of window or page text); text you type into apps or files is reduced to its length; kept 7 days. The app's own logs (`sidekick.log`, `sidekick-voice.log`, `sidekick-guide.log`) are here too |
| `Data/usage.jsonl`       | token counts and timings only, never content                                       |
| `Data/jobs.json`         | your scheduled jobs (never synced to another computer)                             |
| `Data/mcp.json`          | your connections; their keys and tokens are kept with your other keys, not here   |
| `Data/models/`           | the speech model, on Linux (on Windows it's in `%LOCALAPPDATA%\Jarvis Study Desk\models`)    |
| `Skills/`                | the skills Jarvis learned or you installed, one folder each with its `SKILL.md`   |
| `Agents/`                | what background agents made                                                         |

Your AI sign-ins are in `~/.gg/auth.json` (on Windows, `%USERPROFILE%\.gg\auth.json`), shared with GG Coder.

Study Desk leaves previous Jarvis data folders alone during normal setup. See [Upgrading](README.md#upgrading) to bring over selected files.

The installed panel saves exam dates and up to 500 practice events in the webview's local storage under `study-desk.review.v1`. Each event contains the subject, date, activity type and whether a quiz answer was correct. Use **Exam prep → Clear results → Confirm clear** to erase that history and **Remove** to delete individual exams. The sample browser preview keeps this information only until reload.

**Save Diagnostics** (the panel's General page under Help, or the tray icon's menu) writes one `jarvis-diagnostics-….log` file to
your Downloads folder, only when you ask. It holds the logs above, your system and screen details, your microphones and
permission states, and your settings. Keys, tokens, email addresses, names, your home folder and user name are removed
first. Nothing is uploaded: it stays on your computer unless you choose to send it (for example by attaching it to a
GitHub issue).

Your Fish Audio key, your Gemini voice key and the keys for your connections are kept in the macOS Keychain, encrypted with DPAPI on Windows, or in your desktop's keyring
(through the Secret Service) on Linux.

You can see what Jarvis remembers on the panel's **Memory** page, and remove it with **Forget** or
**Forget Everything**. Learned skills, connections and scheduled jobs are on the **Abilities** page, under its
**Skills**, **Connections** and **Routines** tabs, each with **Remove**.

## Deleting everything

Follow the [Uninstall](README.md#uninstall) steps in the README.

## Children

Jarvis isn't made for children under 13 (or the minimum age in their country), and it doesn't ask about age.
Parents should supervise any use by children.

## Changes

Changes to this notice are made in this file on GitHub, so its history shows what changed and when.

## Questions

[Open an issue](https://github.com/DhanishRam/Jarvis-Study-Desk/issues).
