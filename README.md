# Samin Yasar — Teaching Portfolio

A formal, responsive teaching portfolio for Samin Yasar, PhD student in Computer Science at The University of Alabama. It is a static site published with GitHub Pages at https://saminyasareram444.github.io/portfolio/ and needs no build step.

## Files
- `index.html`: all content, in five numbered sections
- `styles.css`: the design system (tokens, light and dark themes), layout, and print styles
- `script.js`: theme and animation toggles, navigation, Motion-driven reveals, course-material tabs, video chapters, and the class-plan timeline
- `vendor/motion.js`: the browser build of [Motion](https://motion.dev) (MIT; license in `vendor/motion.LICENSE.md`)
- `package.json`, `scripts/vendor.mjs`: npm setup for Motion (see "Updating Motion")
- `assets/`: portrait, teaching video, poster frame, captions, and transcript

## Sections
1. **Teaching philosophy**: the teaching statement, "What shapes my classroom", four guiding principles, and four practices that put the philosophy to work.
2. **Teaching interests**: a bento grid with a quote on teaching through projects, two figures, the signature area (Autonomous UAV Systems), and four further topics.
3. **Evidence of teaching**: an "at a glance" row linking to:
   - **3.1 Recorded teaching session**: a 12-minute session, "Supporting community: building a sense of belonging in college classrooms" (`assets/teaching-demo.mp4`), with English captions on by default (`assets/teaching-demo.en.vtt`), a transcript (`assets/teaching-demo-transcript.txt`), and clickable chapters. The video was brightened, its audio denoised (RNNoise) and normalized, and it carries a title card, chapter labels, a progress bar, and an end card.
   - **3.2 Class session plan**: "Teaching a drone to land: MDPs and reward design", a 50-minute bookend–overlay–interleave plan (Update Your Classmate, guided notes over two lecturettes, think-pair-share, lecture wrapper, and 5 minutes of flex time), with a clickable block timeline, objectives, materials, and a segment-by-segment timeline with guided-notes handouts.
   - **3.3 Course materials** (tabbed): a proposed 14-week course design, a 75-minute lesson plan with an alignment table, a project with an analytic rubric, and a formative feedback loop with an exit ticket.
4. **Research & publications**: research areas, the questions they bring to the classroom, and five selected publications from [Google Scholar](https://scholar.google.com/citations?user=RTR9yQcAAAAJ&hl=en).
5. **Contact**: email, Google Scholar, and current role.

A **Teaching record** block (courses taught or assisted, guest lectures, workshops, and anonymized student feedback) is included as a commented-out template at the end of section 3 in `index.html`. Fill it in with verified details and remove the comment markers to publish it. Its styles are already in `styles.css`.

## Design
- **Design system**: generated with the [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) skill (query "academic teaching portfolio professional formal", variance 3, motion 3, density 3). It recommended a Minimalism & Swiss style with slate neutrals, hairline rules, generous spacing, and subtle reveals. Typography is the skill's Academic/Research pairing: **Crimson Pro** for headings and **Atkinson Hyperlegible** for body text. The accent is University of Alabama crimson, and the contact band uses the skill's institutional navy.
- **Components from 21st.dev**, rebuilt in plain HTML and CSS:
  - Teaching-interests bento: adapted from ["Feature 10"](https://hirael.com/blocks/features/feature-10) by Mohammad Shehadeh (Hirael, MIT License).
  - Class-plan segment timeline: structure ported from "Experience Timeline" (timeline-01) in [Calm UI](https://calmui.dev), formerly Shadcn UI Blocks, by Akash Moradiya (MIT License).
  - "At a glance" row: adapted from the stats-01 block in Calm UI by Akash Moradiya (MIT License).
- **Icons**: paths from [Lucide](https://lucide.dev) (ISC License), stored once as an inline SVG sprite.
- **Print**: printing the page produces a clean paper copy, with every course-material tab expanded.

## Motion and accessibility
- Sections fade and rise 12 px as they scroll into view (Motion, 450 ms). Switching a course-material tab fades the new panel in. In the class plan, a crimson line draws down the segment timeline as you scroll, filling each segment's dot as it passes.
- If the visitor's OS asks for reduced motion, animations start **off**. The pause/play button in the header turns them on or off, and the choice is saved in the browser. On Windows, "Settings → Accessibility → Visual effects → Animation effects" controls the OS preference.
- The sun/moon button switches between light and dark themes; the first visit follows the OS setting.
- Text meets WCAG AA contrast in both themes, every control has a visible focus ring, and icon buttons have accessible labels and 44 px touch targets.

## Updating Motion
GitHub Pages serves files as they are, so Motion's browser build is committed in `vendor/`. To update it:

```
npm install motion@latest
npm run vendor
```

`node_modules/` is git-ignored; only `vendor/motion.js` and its license are published.
