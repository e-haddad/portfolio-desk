# The Desk: Edward Haddad's portfolio

A first-person view of my desk at night. Every object on it is something I built: hover to see what, click to fly in.
A plain **Projects** page, the **Résumé** and **Contact** links are on every screen for anyone in a hurry.

| Object on the desk | Opens | Demo |
|---|---|---|
| Raspberry Pi 5 | Iris: gesture-controlled smart home | **Live.** A hand skeleton pinches and the real desk lamp in the scene turns off; an open palm turns it back on |
| DJ controller + FPGA board | FPGA digital synthesizer | **Live.** Four FPGA switches (in the panel *or* on the 3D board) pick the wave, filter and envelope; real Web Audio sound with raw and filtered scopes |
| Mac Studio | Local AI lab: Jarvis, Claude Brain, Hermes | The monitor switches to the AI lab; pick a project |
| iPhone | Shiftkom | The phone lifts toward you and plays the app recording (on the panel and on the phone's own screen) |
| Basketball figurine | AI sports training system | Stub: "Take a shot" comes next |
| Charging dock | Juise Mobility | Stub: "Tap to charge" comes next |
| Webcam | Iris (try it with your hand: next) | |
| GAME OVER bear | Easter egg | Blinks, offers "Play again?" (replays the intro) |

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 18 unit tests (content, page build, router, synth, artifact copy)
npm run build      # builds the static Projects pages, then the site, into dist/
npm run preview    # serve dist/ locally
npm run artifact   # build, then write dist-artifact/: a copy with relative links for claude.ai artifacts
```

`dist-artifact/` is what gets published as the claude.ai artifact. That host only loads a page's own files by
relative path and blocks downloads, so `scripts/make-artifact.mjs` rewrites `/css/site.css` → `css/site.css`,
`/projects/iris/` → `projects/iris/index.html` and `/#synth` → `index.html#synth`, and turns the Résumé download into a link.

`dist/` is plain static files: deploy it to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages) and point the domain at it.

## Where things live

```
src/content/projects.js   ← ALL project copy. Feeds the 3D panels and the static Projects pages.
scripts/                  ← builds public/projects/** (real HTML, crawlable, works without WebGL)
src/scene/                ← renderer + post stack, room, layout, procedural textures
src/scene/props/          ← every object, modelled in code (monitor, computers, peripherals, figures, lamp, add-ons)
src/interaction/          ← camera rig (named views, eased flights, parallax), picker (hover outline, label, click)
src/realms/               ← the panel and each project's demo (iris.js, synth.js, stubs.js)
src/audio/synth.js        ← Web Audio copy of the VHDL signal chain
src/router.js             ← /#iris style deep links; Back/Forward work
```

## Swap in the real content

- **Email:** `SITE.email` in `src/content/projects.js` (currently `you@example.com`), then `npm run build`.
- **Résumé:** replace `public/resume.pdf` (the current file is a placeholder).
- **Shiftkom recordings:** drop `public/media/shiftkom-worker.mp4` and `public/media/shiftkom-manager.mp4`
  (portrait, H.264, muted, ~10–20 s, under ~4 MB each). Until then the panel shows "Recording coming soon".
- **Copy marked `[TODO]`:** Claude Brain and Hermes descriptions, and a Shiftkom paragraph (in `projects.js`).
- **Social preview:** add `public/og.png` (1200×630). A screenshot of the desk works well.

## Tech choices

- **Vite + vanilla JS + three.js.** No framework: the page is one canvas and a panel, and a framework would only add weight.
- **postprocessing + n8ao** for the photographic look: ambient occlusion (desktop), bloom on the monitor and lamp,
  AgX tone mapping, vignette and film grain. The hover outline is a separate pass because the library allows
  only one convolution effect per pass.
- **Lighting:** a rect-area light on the monitor is the key light (the glow on the wall and keyboard), a warm shadowed
  spotlight in the lamp, a dim hemisphere fill and a very low room environment for reflections. Tone mapping happens in post.
- **Everything is procedural.** All props are modelled in code and textured with canvas drawings (keffiyeh weave,
  linen wall, PCB traces, key legends). There are no downloaded models or textures, so there's nothing to license.
  No brand logos are drawn anywhere (no Apple, LG or employer marks), and the figurines are generic.
- **Fonts are self-hosted** (Instrument Serif, Inter, JetBrains Mono via Fontsource, all OFL).
- **The Projects pages are generated HTML** from the same copy file, so recruiters, search engines and
  phones without WebGL all get the full content.

## Realism vs. performance

- Phones and touch devices get the `low` tier: no AO pass, a lower pixel ratio and smaller shadow maps.
- Textures are canvas-generated at load (no image downloads); the whole site is **1.5 MB on disk**, and the
  desk page transfers **≈1.37 MB** (JS 1.25 MB raw / **449 kB gzipped**, fonts 124 kB).
- Production load event: **~0.3 s** locally. Scene build time depends on the GPU. The test machine here has no GPU
  (software rendering), so its ~9 s is not representative; a laptop GPU builds it in about a second.
- The intro flight, parallax and every animation respect `prefers-reduced-motion` (they snap or stop).

## Accessibility and fallbacks

- Tab past the header and each object gets a focusable button; focusing one highlights the object in 3D, and Enter opens it.
- Esc or the browser's Back button returns to the desk; focus goes back to where it was.
- No WebGL shows a message and a link to the Projects page. No JavaScript shows a `<noscript>` link to the same page.
- Audio never autoplays. The synth makes sound only after Play, and leaving the realm stops it (there's a test for the race).

## Verified

- `npm test`: 18/18 passing.
- A Playwright walk-through (desk, hover, every realm open/close, synth switch + play, Back, deep link `/#synth`,
  unknown `/#nope`, phone layout, keyboard Tab/Enter) passes with no console errors.
- Screenshots: `docs/screenshots/`.

## Next steps

1. Real demos for the four stubs: "Take a shot" (sports), "Tap to charge" with a CAN log (Juise), a Jarvis transcript replay, and the Shiftkom recordings.
2. Webcam mode for Iris: MediaPipe Hands in the browser, opt-in, nothing uploaded.
3. Code-split the post stack so the first frame arrives sooner; KTX2-compress the canvas textures for mobile memory.
4. Replace the placeholders: email, résumé, `og.png`, `[TODO]` copy.
