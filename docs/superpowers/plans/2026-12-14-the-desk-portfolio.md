# The Desk — Portfolio Prototype Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static site whose landing page is a real-time, photoreal-leaning 3D recreation of Edward's desk at night (seated POV), with six project hotspots, two fully working realms (Iris, FPGA synth), four stub realms, and a text-first Projects section.

**Architecture:** Vite + vanilla JS + three.js. Every prop is modeled procedurally and textured with generated canvas textures (no downloaded assets, so no licensing risk). Post-processing (pmndrs `postprocessing` + `n8ao`) supplies ambient occlusion, bloom, vignette and grain. Project copy lives in one ESM data file that feeds both the 3D realms and a Node script that writes the static Projects pages into `public/`.

**Tech Stack:** three 0.187, postprocessing 6.39, n8ao 2.1, vite 8, vitest; Web Audio API; plain HTML/CSS for Projects pages.

**Spec:** `/home/user/portfolio-agent-brief.md` (+ `desk-seat-view.jpg`, `desk-wide.jpg`, `reference-desk.webp`)

## Global Constraints
- Static output only (`dist/`), deployable to any static host on a custom domain.
- No brand logos (Apple, LG, Juise, team/player marks); figurines generic.
- Facts only from brief §8; missing copy stays `[TODO]`.
- Audio never autoplays; starts on a user click.
- Projects / Résumé / Contact visible on every screen.
- `prefers-reduced-motion`: camera cuts instead of tweens.
- Every hotspot reachable by keyboard (Tab/Enter), Esc returns to desk, browser Back works.
- Deep links: `/#<slug>` opens that realm; case studies at `/projects/<slug>/`.

## Review Focus
1. Deep link to an unknown hash (`/#nope`) → stays on desk, no error.
2. Opening a realm while a camera tween is running → last request wins, no stuck state.
3. Leaving the synth realm while audio plays → audio stops and nodes are released.
4. Window resize / phone portrait → canvas, labels and panel stay aligned and usable.
5. WebGL unavailable → message plus link to `/projects/`.

---

### Task 1: Scaffold + content source + static Projects pages
**Files:** `package.json`, `vite.config.js`, `src/content/projects.js`, `scripts/build-pages.mjs`, `public/css/site.css`, `public/resume.pdf` (placeholder), `tests/content.test.js`, `tests/build-pages.test.js`
**Produces:** `projects: Array<{slug, title, hook, role, stack:string[], result, object, body:string[], demo:'live'|'stub'}>`, `SITE: {name, title, email, linkedin, resume}`; `renderProjectsIndex(projects) -> string`, `renderCaseStudy(project) -> string`.
- [ ] Test: six projects, unique slugs `sports, synth, juise, iris, ai-lab, shiftkom` in that order; each has non-empty title/hook/role/stack/result/body; `demo==='live'` only for `iris` and `synth`.
- [ ] Test: `renderCaseStudy` output contains the title, an `href="/#<slug>"` "Experience it on the desk" link, and links to `/projects/`, `/resume.pdf`, `mailto:`.
- [ ] Implement; `npm run pages` writes `public/projects/index.html` + `public/projects/<slug>/index.html`; `prebuild` runs it.

### Task 2: Router (hash ↔ realm)
**Files:** `src/router.js`, `tests/router.test.js`
**Produces:** `parseHash(hash:string, slugs:string[]) -> string|null`; `createRouter({slugs, onChange})` with `go(slug|null)`; uses `history.pushState` + `popstate`.
- [ ] Test: `parseHash('#iris')==='iris'`, `parseHash('#/iris')==='iris'`, `parseHash('#nope')===null`, `parseHash('')===null`.

### Task 3: Synth engine (pure mapping + Web Audio)
**Files:** `src/audio/synth.js`, `tests/synth.test.js`
**Produces:** `switchesToParams(sw:[bool,bool,bool,bool]) -> {wave:'sine'|'square'|'triangle'|'sawtooth', filter:'lowpass'|'highpass', envelope:'pluck'|'pad'}`; `class Synth { start(); stop(); set(params); setCutoff(hz); analysers:{raw, processed} }` with an original 8-step looped melody.
- [ ] Test: SW0/SW1 binary select wave (00 sine, 01 square, 10 triangle, 11 sawtooth); SW2 off→lowpass, on→highpass; SW3 off→pluck, on→pad.

### Task 4: Renderer, room, lighting, post
**Files:** `src/scene/renderer.js`, `src/scene/textures.js`, `src/scene/room.js`
Night mood: monitor RectAreaLight as key, warm lamp light with soft shadows, dim warm ambient, ACES tone mapping, N8AO + bloom + vignette + noise. Keffiyeh mat, linen wall, charcoal desk as canvas textures.
- [ ] Verify: screenshot at 1440×900 shows room lit mainly by the monitor; no console errors.

### Task 5: Props from Edward's desk + added props
**Files:** `src/scene/props/*.js` (monitor+arm+webcam, macStudio, keyboard, mouse, headphones, phone, pi, bear, figurine, speaker, lamp, djFpga, dock)
**Produces:** each `create*()` returns `THREE.Group` with `userData.hotspot` = project slug (or `'bear'`, `'webcam'`) on clickable groups.
- [ ] Verify: screenshot matches `desk-seat-view.jpg` layout (Mac Studio back-left, monitor centre on arm, bear + figurine + lamp right, keyboard centred on mat, phone left, mouse right, Pi behind keyboard right), plus DJ+FPGA left and dock by lamp.

### Task 6: Interaction — camera rig, hover labels, hotspots, keyboard a11y, bear egg
**Files:** `src/interaction/cameraRig.js`, `src/interaction/picker.js`, `src/ui/hud.js`, `index.html`, `src/styles.css`, `src/main.js`
**Produces:** `rig.flyTo(viewName, {instant})`, views per hotspot; `picker` emits `hover(slug)`/`select(slug)`; focusable hidden button list mirrors hotspots.
- [ ] Verify: hover shows label + highlight; Tab focuses hotspots; Enter/click flies in; Esc/back returns; `/#nope` stays on desk.

### Task 7: Realms — panel, Iris demo, Synth demo, four stubs
**Files:** `src/realms/panel.js`, `src/realms/iris.js`, `src/realms/synth.js`, `src/realms/stubs.js`
Iris: animated hand performs a pinch → lamp fades off, room dims; second gesture → lamp on. Synth: four 3D + overlay switches drive `Synth`, live raw/processed scopes, cutoff knob, jog wheels spin and signal traces pulse while playing; audio stops on exit. Stubs: camera move, iPhone lifts to camera for Shiftkom, case study, "Interactive demo coming next".
- [ ] Verify: Playwright run opens each realm, toggles a switch, and leaves without errors.

### Task 8: Loader, fallbacks, README, screenshots
**Files:** `README.md`, loader in `index.html`, `src/main.js`
- [ ] Verify: `npm test` passes; `npm run build` succeeds; report `dist/` size; screenshots of desk, hover, both realms, Projects page desktop + phone.
