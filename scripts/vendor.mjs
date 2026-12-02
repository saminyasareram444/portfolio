// GitHub Pages serves files as-is and never runs `npm install`, so copy the browser builds
// of npm dependencies into vendor/ where index.html can load them. Run with `npm run vendor`.
import { copyFileSync, mkdirSync } from 'node:fs';

// Paths are read straight from node_modules: Motion's package "exports" does not expose its dist/ files.
const files = [
  // Motion's standalone build exposes a global `Motion` (animate, inView, scroll, stagger, ...).
  ['node_modules/motion/dist/motion.js', 'vendor/motion.js'],
  // MIT requires shipping the license text with redistributed copies.
  ['node_modules/motion/LICENSE.md', 'vendor/motion.LICENSE.md'],
];

mkdirSync('vendor', { recursive: true });
for (const [from, to] of files) {
  copyFileSync(from, to);
  console.log(`vendored ${from} -> ${to}`);
}
