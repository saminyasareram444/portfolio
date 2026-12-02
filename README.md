# Samin Yasar — Teaching Portfolio

A responsive static teaching portfolio focused on Computer Science, autonomous UAV/VTOL systems, reinforcement learning, explainable AI, adversarial machine learning, and computer vision.

## Files
- `index.html` — site content, the hero flight-path graphic, and the teaching dossier
- `styles.css` — responsive layout, light/dark themes, and HUD-style animations
- `script.js` — navigation, targeting cursor, map background, Motion-driven reveals, the class-plan timeline, dossier tabs, and HUD telemetry
- `vendor/motion.js` — the browser build of [Motion](https://motion.dev) (MIT; license in `vendor/motion.LICENSE.md`)
- `package.json`, `scripts/vendor.mjs` — npm setup for Motion (see "Updating Motion" below)
- `assets/samin-yasar.webp` — portrait image

## UAV-themed motion features
- **Targeting cursor**: a crosshair with a live X/Y readout. Hovering a link, button, or card puts "target lock" brackets around it, and clicking sends a sonar ping.
- **Map background**: a map grid and terrain contours scroll with parallax under a slow radar sweep.
- **Pre-flight intro**: a short systems-check overlay, shown once per browser session (click or press any key to skip).
- **HUD details**: live heading (following the pointer's direction), altitude (based on scroll), and Central Time telemetry in the hero; a side altimeter on wide screens; a scrolling ticker band; decoding section labels; tilt-and-glare cards; and magnetic buttons.
- A dashed flight path with perception → decision → control waypoints in the hero, and rotating orbit rings in the research section.
- **Motion reveals**: sections fade and rise in as they scroll into view, with grouped items (bento cells, evidence cards) staggered slightly.

## Sections
- **Teaching interests**: a bento layout with a quote on teaching through projects, two metrics, the signature area (Autonomous UAV Systems), and the other four topics. Layout adapted from ["Feature 10"](https://hirael.com/blocks/features/feature-10) by Mohammad Shehadeh (Hirael, MIT License).
- **Research**: interest map, the teaching questions it raises, and five selected publications taken from Google Scholar, with a link to the [full profile](https://scholar.google.com/citations?user=RTR9yQcAAAAJ&hl=en).

## Motion and accessibility
- If the visitor's OS asks for reduced motion, animations start **off**: the background becomes a still map, and the target-lock brackets snap into place instead of gliding.
- The drone button in the header turns animations on or off, and the choice is saved in the browser.
- On Windows, "Settings → Accessibility → Visual effects → Animation effects" controls the OS preference.
- The custom cursor is used only on devices with a mouse; touch devices keep native behavior.

## Evidence of teaching practice
The Evidence section has four parts:
- **Teaching in action**: a 12-minute recorded session, "Supporting community: building a sense of belonging in college classrooms" (`assets/teaching-demo.mp4`, with a poster frame), with clickable chapter markers for each slide. The video was brightened, its audio denoised (RNNoise) and normalized, and it carries animated overlays: a title card, a name caption, chapter labels, a progress bar, and an end card. English captions (`assets/teaching-demo.en.vtt`) are on by default, and a plain-text transcript (`assets/teaching-demo-transcript.txt`) is linked below the player.
- **Signature practices**: Predict → Test → Explain, process plus product, multiple ways in, and failure as evidence.
- **Teaching dossier** (tabbed): a proposed 14-week course design, a sample 75-minute lesson plan with an alignment table, a sample project with an analytic rubric, and a formative feedback loop with an exit ticket.
- **50-minute class plan**: "Teaching a drone to land: MDPs and reward design". It uses a bookend–overlay–interleave structure: Update Your Classmate (5 min), guided notes over lecturette 1 (15 min), think-pair-share (5 min), guided notes over lecturette 2 (15 min), lecture wrapper (5 min), and 5 minutes of flex time. A clickable timeline links each block to its segment details, which are laid out as a vertical timeline whose line draws in as you scroll, with guided-notes excerpts and the evidence of learning for each segment.

A **Teaching record** block (courses taught or assisted, guest lectures, workshops, and anonymized student feedback) is included as a commented-out template near the end of the Evidence section in `index.html`. Fill it in with verified details and remove the comment markers to publish it. Its styles are already in `styles.css`.

Open `index.html` directly in a browser or deploy the folder to GitHub Pages, Netlify, Vercel, or another static host. The site needs no build step.

## Updating Motion
GitHub Pages serves files as they are, so Motion's browser build is committed in `vendor/`. To update it:

```
npm install motion@latest
npm run vendor
```

`node_modules/` is git-ignored; only `vendor/motion.js` and its license are published.
