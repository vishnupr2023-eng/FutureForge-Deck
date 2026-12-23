# FutureForge Deck | Samsung test edition

The Android build uses package `app.futureforge.deck` so it can coexist with PhoneBox. It uses a GitHub Actions debug key. Keep your local data backed up before replacing a debug build, as a different signing key can require uninstalling it. This is a test package. The desktop agent and some Android system screens still use PhoneBox branding.

## First run

1. Get the APK from the **FutureForge Samsung APK** workflow. Choose **FutureForge-Deck-Samsung**, extract the ZIP and install **FutureForge-Deck.apk**. The upstream release APK lacks these changes.
2. Open **Studio** and start a take or paste a script into the teleprompter. No login required. Closing the panel reloads session tools. Tasks, shift entries, shopping lists and notes in **My lists** use device-local storage. Use general test data.
3. For computer controls, install the [upstream desktop agent](https://github.com/ersinkoc/phonebox/releases/latest) on your own computer. Skip the upstream Android installer. On a trusted network, enable **General → Wi-Fi & Tailscale → Let the phone connect without the USB cable**. Save and restart the agent. Choose **Pair a phone over Wi-Fi**.
4. In Deck choose **Settings → Pair a computer**. Paste the pairing link and check that both devices show the same code. If the launcher opens the original panel, tap the lime F. The agent's automatic USB installer and updater target the original package and have not been adapted. Use Wi-Fi for this build.
5. Add any required device-specific widgets in the computer's layout editor first. For a desktop view, add a Camera widget, select your own desktop, then choose whether to enable control. To type, explicitly configure the Dictation widget with text keys. Pair only computers you trust. Configure each camera, trackpad, smart home service and other protected source on the desktop. The shortcut in Tools opens the existing configured page.
6. Select **Tools → Modes** to try a workspace. Workspaces group controls. They do not run a sequence on your PC automatically. Use the desktop agent's macros to bind applications, shortcuts or profiles and its Rules to change pages when an app comes to the foreground. Configure CapCut and Premiere key mappings in the editor for the shortcuts you actually use. The playback timeline is a media control, not a native NLE playhead.
7. Voice search uses Android's selected speech service. Choose English or Malayalam. Speech may go to that service. Try “weather” or “കാലാവസ്ഥ”. Tap the result to open it. Voice input never directly executes commands. **App links** opens supported installed apps without sharing clipboard or screen data.
8. Use **Layout** for a temporary workspace of up to four tools, or **Save pins** to change the Desk shortcuts. The underlying PC layout editor retains the permanent drag-and-drop layouts, themes, wallpaper and icons. Switching themes in Deck changes the launcher. Auto is the automotive palette. Day / night switches palettes at 07:00 and 19:00 device time.
9. Health readings require desktop sensor data. Network throughput shows current traffic. Energy cost uses your entered average watts and unit price. Warnings appear while the dashboard is open. Charging mode reacts to a charging transition while the app is visible. Focus timers do not provide system alarms.

## Importable layouts

Import Workspaces.json using the desktop Pages editor for eight reusable pages. Review before saving. Assign shortcuts and configure services separately. For context switching, create a desktop rule that selects the Creator page while your editor is in front.

## Optional PC tools

Download the repository and open the `futureforge` directory in a terminal. The two programs use Python 3.10+ standard libraries. For Windows use `py` in place of `python3`. Do not put credentials in source files, screenshots or Git.

### Desktop assistant

Run `python3 assistant.py` with Tk installed. Set the relevant environment variable in the computer's session first. Choose a provider and enter a compatible model ID available to your API account. Provider billing is separate from app subscriptions.

| Provider | Environment variable |
|---|---|
| OpenAI | OPENAI_API_KEY |
| Anthropic | ANTHROPIC_API_KEY |
| Google | GEMINI_API_KEY |

Each request asks before sending the text and optional user-selected PNG or JPEG to the chosen provider. Use a vision-capable model for screenshots. Ask returns advice. Routine drafts manual steps. Dashboard accepts a restricted list of up to four known widgets and builds a page JSON file without any generated scripts. Review the JSON and import it in the desktop Pages editor. Save to sync to the phone. The assistant reports per-request tokens when available. No automatic account linking or background capture.

### Desktop reports

Run `python3 collector.py` once or `python3 collector.py --watch` every five minutes until stopped. Reports go to your local agent on 127.0.0.1 port 8765 and may be visible to all paired displays. **Tools → Services → Refresh** retrieves them. Only disk capacity is sent by default. Configure individual sources through environment variables.

| Report | Variables | Scope |
|---|---|---|
| YouTube | FF_CHANNEL, FF_YOUTUBE_KEY | Public channel views and subscribers |
| Vercel | FF_VERCEL_PROJECT, FF_VERCEL_TOKEN, optional FF_VERCEL_TEAM | Latest deployment state |
| Supabase | FF_SUPABASE_REF, FF_SUPABASE_TOKEN | Project status through the management API |
| Uptime | FF_SITE | HTTPS HEAD status and latency for one URL you operate |

Use the least privileged tokens available. Doorbell, travel, energy and build reports accept existing local agent webhook values named forge-doorbell, forge-travel, forge-energy and forge-build. They require separate event sources. For example, publish a test value on the PC with `curl -X POST http://127.0.0.1:8765/api/push/forge-build?ttl=120 -d "Test completed"`. Third-party services have been tested with mock responses only.

## Remaining work

No dedicated drag-and-drop file synchronisation, virtual webcam or microphone drivers, native video editor plug-ins, FutureForge Video Studio API, guest authorisation layer, coordinated multi-screen wall or public plugin store. The existing plugin system, Home Assistant, MQTT, mail, calendar and GitHub integrations still require desktop configuration. Dedicated Alexa and Google Home account controls, live transport and rota reminders, predictive SSD life, long-term billing reports, fully automatic routines, background notifications and Play Store release signing remain outside this test build. Physical device compatibility, USB and live desktop pairing need verification.
