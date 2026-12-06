# Kcal Lens, web build

The same app as the Android build, running as a web app that can be added to the iPhone Home Screen.

## What is here
- `index.html` and the rest of the app: identical to the Android build's assets.
- `web.js`: replaces the nine Android bridge calls with browser equivalents (microphone, camera,
  gallery, share, the summary sheet, the device name) and adds the two web-only pieces: the
  add-to-Home-Screen first screen and meal reminders as a calendar file.
- `manifest.webmanifest`, `sw.js`, the icons: what makes it installable and able to open offline.
- `supabase/functions/gemini/index.ts`: the proxy that holds the Gemini key server-side.

## Rules this build follows
- No screen ever asks for a key. If the proxy is not configured, the photo and voice reading
  section says so plainly instead of asking.
- The Gemini key is never in these files. It lives as the `GEMINI_API_KEY` secret of the
  `gemini` Edge Function.
- Reminders: an iPhone will not let a web page ring an alarm, so the reminders section writes an
  .ics file with a daily repeating event and a display alarm per meal, which rings in Calendar.

## Deploying
1. Serve this folder from GitHub Pages, from the root of `main`.
2. Deploy the function and set the secret (see the header of `index.ts`).
3. Put the deployed function URL into `config.js` as `geminiProxy`. Until that line is filled,
   reading is off and the app says so.
