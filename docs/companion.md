# Set up Jarvis Companion

Use the desktop app to ask questions without a cloud account, speak to Jarvis, describe your screen or handle reminders. Allow time for a one-time model download. Gmail and Calendar are optional.

[Get the installer](../README.md#installation) · [Try the commands](#3-try-these-commands) · [Add Google](#4-connect-gmail-and-calendar) · [Privacy](../PRIVACY.md)

![A question about sampling answered on this computer by Qwen in the Companion panel](companion.png)

## 1. Install Jarvis and Ollama

1. Choose your [desktop installer](../README.md#installation). On Mac, drag the app into Applications. On Windows, launch **Jarvis** from Start. Linux users can launch the AppImage or the installed `jarvis` command.
2. In setup, choose the **Jarvis** appearance. Choose **Classic** voice. For local use you can skip the cloud account and online voice steps. Finish setup and open the tray or menu-bar icon.
3. [Install Ollama](https://ollama.com/download) for your operating system and start it. Keep it running. The app contacts Ollama at `127.0.0.1:11434`.
4. Open **Companion → Where to answer** and select **On device · Ollama**. Keep `gemma3:4b` or enter the exact tag of an installed local model. Screen descriptions require a vision model.
5. Choose **Check model**. If it is missing, select **Download with Ollama** and wait for completion. The [model download](https://docs.ollama.com/api/pull) needs internet and several GB of storage. Alternatively run `ollama pull gemma3:4b` in a terminal.
6. Select **Save preferences**. Type “Explain aliasing in one sentence” in the Companion box and choose **Ask**. Look for **On device** above the answer.

The desktop installer includes the app runtime. Local use needs no paid AI account, Git checkout or coding assistant. The first answer may be slow while the model loads. If the model is too large for your computer, try a smaller locally installed model and check whether it supports images.

### Optional setup prompt

If you already use a coding assistant with terminal access, you can paste this prompt to walk through installation. Keep secrets in the app.

> Help me install Jarvis Study Desk from https://github.com/DhanishRam/Jarvis-Study-Desk/releases/latest and follow the Companion guide in the repository. Identify my operating system and CPU, explain each command before running it and ask before installing anything. Download the matching installer and SHA256SUMS, verify the checksum, and stop on a mismatch. Keep OS protections enabled. Check whether Ollama is installed, list my available local models and ask before downloading a vision model. Show me how to enable On device mode and test it with a simple question. Never ask for passwords or keys in chat, connect accounts, send email, change my volume or shut down my computer.

## 2. Turn on voice and the red orb

1. In **Companion**, check **Red orb palette** and **Speak Companion replies with a system voice**, then save. The Jarvis appearance shows the palette most clearly.
2. Choose **Microphone** to open **Listening**. Select your input and allow microphone access. On Mac also grant Speech Recognition. On Windows and Linux, finish downloading the speech model. Linux uses `espeak-ng` for speech and `pactl` for volume.
3. Pause wake listening and end any Live call. In **Companion → Test microphone**, choose **Start 3-second check** and speak. The result distinguishes sound, a quiet input, no incoming audio and unavailable devices. The test discards the audio and does not use speech recognition.
4. Hold the talk keys shown in **Shortcuts**, say a question and release. The defaults are **Control + Option** on Mac and **Ctrl + Alt** on Windows. On Wayland follow the shortcut instructions inside the app.
5. For hands-free use, turn on wake-word listening if available. Say “Hey Jarvis” followed by a command. If you changed the wake name, use that name after “Hey”. The microphone stays active while listening. Turn it off in **Listening** when you are finished.

Companion uses local speech recognition and the installed system voice. If local recognition is unavailable, type a question. Switch to **Standard assistant** and save before enabling Gemini Live on Mac or using the regular agent and its full set of tools.

## 3. Try these commands

| Say or type | What happens |
| --- | --- |
| “Open Spotify” | Opens the installed app by name. |
| “Turn the volume down” | Changes system volume. Try “Volume up” too. Windows mute works as a toggle. |
| “Remind me to call Sam at five” | Saves the next occurrence of five o’clock. Specify “5 PM” to remove ambiguity. Check the time in the reply. |
| “Remind me to stretch in 20 minutes” | Sets a relative reminder. Keep Jarvis running to receive it. |
| “What’s on my screen?” | Captures the screen for the local vision model. Close sensitive windows first and grant screen access if prompted. |
| “What’s next today?” | Lists remaining events from your connected primary Google Calendar. |
| “Read my unread mail” | Loads up to five unread inbox messages and summarizes them by sender, subject and excerpt. |
| “Draft a reply saying I can meet at noon” | Uses the first loaded message. For a specific email, expand it and choose **Draft reply locally**. |
| “Shut down my PC” | Opens a confirmation in Companion. Choose **Cancel** to test without shutting down. |

App launch, volume and reminders use built-in commands. Other questions use a model. Phrase the request directly. Companion handles one question at a time and does not give the chat model a shell or permission to run its replies.

### Test offline mode

Once your models are installed, select **On device**, save and disconnect Wi-Fi when convenient. Ask a simple question and try a reminder. You can also open **Library → Study** on a reading to generate questions, flashcards or a quiz. Reconnect for Google access and downloads. Using Companion does not put other apps or all Jarvis services offline.

### Optional cloud chat with local fallback

1. Test local chat first. Then choose **Automatic · Cloud then Ollama**.
2. Choose one route.
   - **NVIDIA** — Pick a chat model on [NVIDIA Build](https://build.nvidia.com/), for example an available Nemotron model. Copy its exact API model ID and generate an API key. Enter them in **Model ID or combo name** and **API key**. Check provider terms, pricing and quota before use. See [NVIDIA’s API reference](https://docs.api.nvidia.com/nim/reference/llm-apis).
   - **OmniRoute** — If you already run OmniRoute, configure a provider and a combo there. Choose **OmniRoute on port 20128** in Companion. Enter the matching combo name, such as `ultron-free`, and the proxy key if required. The endpoint is `http://127.0.0.1:20128/v1/chat/completions`. Keep the provider key in the router.
3. Save and ask a general question. Look for **NVIDIA**, **OmniRoute** or **Offline fallback**. A failed cloud request or an 18-second cloud timeout triggers a local attempt. The local model must already be installed.
4. To stop cloud chat, save **On device**. To delete a key, select the associated provider in Automatic and choose **Remove saved key**.

Automatic sends ordinary question text to the chosen route first. Local fallback cannot undo that transmission. In both Companion modes, screen images, document practice, timetable image transcription and email draft generation use local Ollama. Avoid pasting private content into general cloud questions.

## 4. Connect Gmail and Calendar

This step is optional and needs internet. Use a Google account and project you control. Jarvis uses [Google desktop OAuth](https://developers.google.com/identity/protocols/oauth2/native-app). Keep passwords, app passwords, tokens and keys out of chat.

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create or select a project. Under **APIs & Services → Library**, enable **Gmail API** and **Google Calendar API**.
2. Configure the OAuth consent screen in **Google Auth Platform**. For an external project in testing, add your own Google address as a test user. Add the scopes for reading Gmail and Calendar. Add the Gmail send scope only if you plan to send reviewed messages.
3. Under **Clients**, create an OAuth client for **Desktop app**. Copy the client ID and client secret. A web client uses a different flow.
4. Expand **Companion → Google Calendar and Gmail**. Paste the values into **Desktop client ID** and **Desktop client secret**. Leave **Allow sending after I review each email** unchecked for read-only access. You can still draft replies locally. Click **Sign in with Google** and review the requested access in your browser. Approve only if you trust this setup. Return to Jarvis after sign-in.
5. Choose **Check Google access**. Jarvis asks for the [Gmail history identifier](https://developers.google.com/workspace/gmail/api/reference/rest/v1/users/getProfile) and the [primary calendar resource type](https://developers.google.com/workspace/calendar/api/v3/reference/calendars/get). It displays each service’s status without opening messages or events. A successful check confirms read access only.
6. Choose **Today’s events** or **Unread mail**. The [calendar request](https://developers.google.com/workspace/calendar/api/v3/reference/events/list) covers up to 20 events through local midnight. Gmail displays plain text where available, with a snippet for HTML-only mail. Attachments are excluded.
7. If sending is enabled, review a draft in **Draft an email**. Verify the recipient address, subject and complete message. Choose **Review before sending**, then **Yes, send email** only when ready. This [sends through Gmail](https://developers.google.com/workspace/gmail/api/guides/sending). A draft stays in the app before sending. It is not saved to Gmail Drafts.

**Email and shutdown approvals are single-use and expire after 60 seconds.** Use **Cancel** to dismiss the request. After editing a draft, review it again. Approval applies to the text shown on the confirmation.

**Upgrading from 0.4.2?** Existing Google grants retain their original permissions. To reduce access, disconnect Jarvis, revoke the previous grant in Google Account and reconnect with sending unchecked. To enable sending later, disconnect and sign in again with the sending option checked.

To remove local authorization, choose **Disconnect**. You can also revoke the app in [Google Account connections](https://myaccount.google.com/connections). Reconnect if Google expires the grant. If a managed account blocks the app, use only integrations permitted by your administrator.

## Use the browser on this computer

Choose **Companion → Open in browser**. Keep the desktop app running. The private link allows local model chat for one hour. Keep it to yourself. Reloading removes access, so open a new session from Companion. Use **End session** to stop it early.

The page supports typing and optional local English speech. Voice input needs a browser that supports [on-device recognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/processLocally) and an installed English speech pack. If the mic is busy, close the browser page or pause desktop listening. The browser cannot operate desktop tools, access Gmail or confirm actions.

## Fix common problems

| Symptom | What to check |
| --- | --- |
| Check model fails | Start Ollama and run `ollama list`. Match the full model tag and try again. |
| Text works but images fail | Use a local vision model and allow screen recording. On macOS you may have to reopen the app after granting access. |
| Chat is slow | Close other memory-heavy apps, shorten the request or choose a smaller model. |
| Automatic keeps falling back | Check the provider model ID, key and quota or the local router port and combo name. |
| Wake phrase fails | Check the selected microphone and permission, try push-to-talk and confirm your wake name. |
| A regular Jarvis tool is missing | Choose **Standard assistant** and save. Return to **Model** for regular model setup. |

The commands in [CharlixAI’s desktop assistant walkthrough](https://www.youtube.com/watch?v=HS1C36AGl3c) inspired the examples here. These steps cover Jarvis Study Desk’s own installers and controls.
