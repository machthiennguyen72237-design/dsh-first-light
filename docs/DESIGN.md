# FIRST LIGHT — design notes

## Idea

Other openings often tell you who is in charge: access levels, clearances,
identity records. FIRST LIGHT tells a smaller, friendlier story. A single point
of curiosity becomes a beacon, the beacon becomes a path, and the path is handed
to you. The tone is “ready when you are”, not “clearance granted”.

The headline is the whole idea in six Chinese characters: **让思想开始发光**.

## Visual language

- **Abyss ink** (`#050b13`) as the ground, with a softly lit atmospheric center
  behind the beacon rather than a flat black screen.
- **Sea-glass mint** (`#61f0d8`) as the light of attention; **ember gold**
  (`#ffbe7d`) as the human warmth. The Ember palette flips the temperature to
  burnt umber, amber and coral.
- A bespoke SVG **beacon**: a four-point star drawn in one continuous outline,
  an inner echo, a geometric H made of two rails and a bridge, orbiting tick
  marks, tilted orbital ellipses, tiny satellites and four quiet sparkles.
  Nothing in the artwork comes from another product or clip.
- Typography is editorial and asymmetrical on desktop: a large two-line
  headline left, the art as a breathing instrument right. Below 980 px the copy
  centers and the beacon becomes a faint backdrop behind the words.
- Stage labels combine Chinese with letter-spaced English microcopy. Progress
  is a hairline, never a loud loading bar.

## Four beats

1. **唤醒 / AWAKEN** — a single spark, the outer star traces itself, the first
   line of the headline rises into view.
2. **编织 / WEAVE** — the inner star and the two vertical H rails draw in; the
   second headline line lands. Scattered threads become a clear path.
3. **连接 / LINK** — the gold bridge connects the rails, satellites and the
   scanning arc come alive. Tools and context feel within reach.
4. **就绪 / READY** — the star fills with light, the core pulses, the greeting
   uses your name, and a single button offers the way in.

## Interaction

- **Escape / Enter / Space** always finishes the sequence, even if the visible
  skip button is hidden. On the last beat the pointer also works on the button.
- Focus moves to the overlay while it is visible and returns to the previous
  element afterwards, so an accidental keystroke cannot retrigger a focused
  settings button behind the scene. Tab and Shift+Tab are trapped among the
  overlay's own controls; only the current beat's caption is exposed to
  assistive technology, alongside a live status line.
- `prefers-reduced-motion: reduce` (when respected) shows the completed scene
  with no motion and waits for Enter, a click, Space or Escape instead of
  hurrying people through a timed still.
- Every stage is also described by live-region text for screen readers.

## Sound, voice and the second act

- **Original interface sound design** is synthesized at runtime with Web Audio:
  an ignition sweep, rising chime, woven arpeggio, connection whoosh, final
  chord, then a handoff sub-drop, mid-film pulse and outro chime. No stock SFX
  files are bundled.
- **J.A.R.V.I.S.-style narration** consists of seven original lines voiced by a
  British female neural TTS (`en-GB-HollieNeural`, speaking rate `+12%`) at authoring time, lightly
  compressed and spaced. The words are original and the voice is synthetic; no
  actor recording or film clip is used. The opening captions carry the lines
  as subtitles, and the transition shows them in a slim glass lower-third.
- Autoplay is treated honestly. If Web Audio is allowed without a gesture the
  sequence starts on its own. If Chromium suspends the context, a single
  glass "audio standby" card appears with **Turn on sound & begin** and
  **Start silently** choices; no voice is silently skipped.
- The optional transition film sits **below** the opening root and above the
  workspace. At the auto-handoff, the film layer is already opaque while the
  root fades away, giving a true cross-dissolve. The film is muted and the
  runtime overlays its own sound design and three further J.A.R.V.I.S. lines.
  A missing/undecodable file, error event, 28-second cap or Esc/Enter/Space
  returns to the workspace with focus, scroll and titlebar restored.

## Wallpaper Engine liaison

Wallpaper Engine keeps its wallpaper in a fixed negative-z layer behind the app
shell and marks an active wallpaper with `body[data-we-wallpaper]`. FIRST LIGHT
watches that attribute only (never the wallpaper's DOM or settings). While it
is present, the opaque ink ground becomes a dark tinted pane with
`backdrop-filter: blur(28px) saturate(1.28) brightness(.86)` so the user's
wallpaper glows through the opening. Its root also carries the public
`data-we-surface-preserve` declaration so the glass runtime leaves our visual
surface alone. No Wallpaper Engine installation is required, and without the
marker the normal opaque design is unchanged. This integration passed unit
checks and a marker-simulated visual pass in DSH, but was not yet tested with
Wallpaper Engine actually installed in the same profile.

## Engineering

- Host: `lib/index.js` injects inline CSS, root markup, initial config, the
  fail-safe and the runtime in `tapIndex`; serves same-origin, `auth: 'required'`
  routes for `/config`, `/runtime.css`, `/runtime.js`, `/audio/*` (packaged
  `line-1..9.mp3` only) and `/transition` (Range-capable stream of the local
  video path configured by the user).
- Desktop fallback: when the Desktop shell delivers `index.html` without
  running taps, the browser half fetches that same CSS and runtime itself,
  guards against duplicate playback, and still loads the runtime when today's
  showing is skipped so the Preview button remains live.
- Runtime: `lib/first-light.js` is dependency-free, makes no external network
  requests, and exposes `window.__DSH_FIRST_LIGHT_API__` for live replay from
  the settings panel. On
  Windows Desktop it also asks DSH's theme-sampling preload to make the titlebar
  overlay transparent during playback, restoring it on skip, exit, root removal,
  page hide or after a 30-second hard cap; elsewhere it is a no-op.
- Panel: `lib/client.js` is a hand-authored ModuleLoader bundle. It uses only
  DSH theme tokens for settings UI, registers its strings with the Client locale
  service (`en`, `zh`), and receives a setup/cleanup through `ctx.effect`.
- Storage: small, normalized JSON at `$DSH_HOME/dsh-first-light.json`. Nothing
  is stored in session or workspace data. No transition film is bundled or
  uploaded; a user who wants the optional second act points the local-video
  setting at their own `.webm` / `.mp4`.
