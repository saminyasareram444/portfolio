const root = document.documentElement;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const TAU = Math.PI * 2;

// Shared state: the real pointer, and the heading shown in the hero telemetry.
const pointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
const hud = { heading: 42 };
const themeListeners = [];
const motionListeners = [];
let motionOn = root.dataset.motion !== 'off'; // set in <head> from the OS preference or the saved toggle
let palette = readPalette();

function readPalette() {
  const styles = getComputedStyle(root);
  const read = (name) => styles.getPropertyValue(name).trim();
  return { accent: read('--crimson-rgb'), ink: read('--ink-rgb') };
}

const rgba = (rgb, alpha) => `rgba(${rgb}, ${alpha})`;
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
const pad = (value, length) => String(Math.round(value)).padStart(length, '0');

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* storage unavailable */ }
}

/* ---------- Navigation ---------- */
const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
const navIndicator = document.getElementById('navIndicator');
const navLinks = [...siteNav.querySelectorAll('a')];

menuToggle?.addEventListener('click', () => {
  const isOpen = siteNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener('click', () => {
    siteNav.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  });
});

function moveNavIndicator() {
  const active = navLinks.find((link) => link.classList.contains('is-active'));
  navIndicator.style.opacity = active ? '1' : '0';
  if (!active) return;
  navIndicator.style.width = `${active.offsetWidth}px`;
  navIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
}

const scrollSpy = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => link.classList.toggle('is-active', link.hash === `#${entry.target.id}`));
    moveNavIndicator();
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('main section[id]').forEach((section) => scrollSpy.observe(section));

/* ---------- Reveal + decoding eyebrows ---------- */
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/<>#';
let revealsStarted = false;

function scramble(element) {
  const text = element.textContent;
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min((now - start) / 650, 1);
    const settled = Math.floor(progress * text.length);
    element.textContent = [...text]
      .map((char, index) => (index < settled || char === ' ' ? char : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]))
      .join('');
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// A margin, not a ratio threshold, so very tall blocks still reveal on phones.
const REVEAL_MARGIN = '0px 0px -12% 0px';
const EASE_OUT = [0.22, 1, 0.36, 1];

function revealWithMotion(element) {
  if (!motionOn) {
    element.classList.add('visible');
    return;
  }
  // Stagger siblings that reveal together (bento cells, evidence cards, principles), capped so late items aren't slow.
  const siblings = [...element.parentElement.children].filter((child) => child.classList.contains('reveal'));
  const delay = Math.min(Math.max(siblings.indexOf(element), 0), 6) * 0.06;
  window.Motion.animate(element, { opacity: [0, 1], translate: ['0 24px', '0 0'] }, { duration: 0.6, delay, ease: EASE_OUT })
    .finished.then(() => element.classList.add('visible'));
}

function startReveals() {
  if (revealsStarted) return;
  revealsStarted = true;

  if (window.Motion && motionOn) {
    root.classList.add('motion-reveal');
    document.querySelectorAll('.reveal').forEach((element) => {
      window.Motion.inView(element, () => {
        revealWithMotion(element);
        element.querySelectorAll('.eyebrow').forEach(scramble);
      }, { margin: REVEAL_MARGIN });
    });
    return;
  }

  // Fallback without Motion (or with animations off): CSS transitions on the .visible class.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      if (motionOn) entry.target.querySelectorAll('.eyebrow').forEach(scramble);
      observer.unobserve(entry.target);
    });
  }, { rootMargin: REVEAL_MARGIN });

  document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- Pre-flight intro ---------- */
const preflight = document.getElementById('preflight');

function finishPreflight() {
  if (!root.classList.contains('preflight-on')) return;
  root.classList.remove('preflight-on');
  try { sessionStorage.setItem('preflight-done', '1'); } catch (error) { /* storage unavailable */ }
  startReveals();
}

if (root.classList.contains('preflight-on')) {
  // Reveal the hero while the overlay lifts away, and clean up once it is gone.
  preflight.addEventListener('animationstart', (event) => {
    if (event.target === preflight) startReveals();
  });
  preflight.addEventListener('animationend', (event) => {
    if (event.target === preflight) finishPreflight();
  });
  preflight.addEventListener('click', finishPreflight);
  window.addEventListener('keydown', finishPreflight, { once: true });
} else {
  startReveals();
}

/* ---------- Scroll progress, altimeter, and hero telemetry ---------- */
const progressBar = document.getElementById('progressBar');
const altMarker = document.getElementById('altMarker');
const altValue = document.getElementById('altValue');
const hudAlt = document.getElementById('hudAlt');
const hudHeading = document.getElementById('hudHeading');
const hudClock = document.getElementById('hudClock');
let scrollQueued = false;

function updateProgress() {
  scrollQueued = false;
  const max = root.scrollHeight - window.innerHeight;
  const progress = max > 0 ? clamp(window.scrollY / max, 0, 1) : 0;
  const altitude = pad((1 - progress) * 400, 3);
  progressBar.style.width = `${progress * 100}%`;
  altMarker.style.top = `${progress * 100}%`;
  altValue.textContent = altitude;
  hudAlt.textContent = `${altitude} FT`;
}

window.addEventListener('scroll', () => {
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(updateProgress);
}, { passive: true });
updateProgress();

const clockFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Chicago', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function updateTelemetry() {
  const heading = Math.round(((hud.heading % 360) + 360) % 360) % 360;
  hudClock.textContent = clockFormat.format(new Date());
  hudHeading.textContent = `${pad(heading, 3)}°`;
}
updateTelemetry();
setInterval(updateTelemetry, 250);

/* ---------- Theme & motion toggles ---------- */
const themeToggle = document.getElementById('themeToggle');
const motionToggle = document.getElementById('motionToggle');

function applyTheme(theme, persist) {
  root.dataset.theme = theme;
  if (persist) store('portfolio-theme', theme);
  const label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
  themeToggle?.setAttribute('aria-label', label);
  themeToggle?.setAttribute('title', label);
  palette = readPalette();
  themeListeners.forEach((listener) => listener());
}

function applyMotion(on, persist) {
  motionOn = on;
  root.dataset.motion = on ? 'on' : 'off';
  if (persist) store('portfolio-motion', root.dataset.motion);
  motionToggle?.setAttribute('aria-pressed', String(on));
  motionToggle?.setAttribute('title', on ? 'Pause animations' : 'Play animations');
  motionListeners.forEach((listener) => listener());
}

applyTheme(root.dataset.theme || 'light', false);
applyMotion(motionOn, false);
themeToggle?.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
motionToggle?.addEventListener('click', () => applyMotion(!motionOn, true));

/* ---------- Teaching dossier tabs ---------- */
const tabs = [...document.querySelectorAll('.dossier-tab')];
const tabIndicator = document.querySelector('.tab-indicator');

function selectTab(tab, focus = false) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (focus) tab.focus();
  tabIndicator.style.width = `${tab.offsetWidth}px`;
  tabIndicator.style.transform = `translateX(${tab.offsetLeft}px)`;
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    selectTab(tabs[(moves[event.key] + tabs.length) % tabs.length], true);
  });
});

if (tabs.length) selectTab(tabs[0]);

function relayout() {
  moveNavIndicator();
  const activeTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
  if (activeTab) selectTab(activeTab);
}
window.addEventListener('resize', relayout);
document.fonts?.ready.then(relayout);

/* ---------- Teaching video chapters ---------- */
const teachingVideo = document.getElementById('teachingVideo');
const chapterButtons = [...document.querySelectorAll('.tv-chapters button')];

function markChapter() {
  const time = teachingVideo.currentTime;
  const current = chapterButtons.filter((button) => Number(button.dataset.time) <= time + 0.5).pop();
  chapterButtons.forEach((button) => {
    button.classList.toggle('is-current', button === current);
    if (button === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

if (teachingVideo) {
  chapterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      teachingVideo.currentTime = Number(button.dataset.time);
      teachingVideo.play().catch(() => { /* playback needs a user gesture in some browsers */ });
      markChapter();
    });
  });
  teachingVideo.addEventListener('timeupdate', markChapter);
  teachingVideo.addEventListener('play', () => teachingVideo.closest('.teaching-video').classList.add('is-playing'));
  teachingVideo.addEventListener('pause', () => teachingVideo.closest('.teaching-video').classList.remove('is-playing'));
  markChapter();
}

/* ---------- Class-plan timeline ---------- */
function initClassTimeline() {
  const list = document.querySelector('.cp-segments');
  if (!list) return;
  const segments = [...list.querySelectorAll('.cp-seg')];

  function showComplete() {
    list.style.removeProperty('--progress');
    segments.forEach((segment) => segment.classList.add('is-reached'));
  }

  if (!window.Motion) {
    showComplete();
    return;
  }

  // Draw the rail as the list scrolls past the lower part of the viewport, and fill each marker the line reaches.
  window.Motion.scroll((progress) => {
    if (!motionOn) {
      showComplete();
      return;
    }
    list.style.setProperty('--progress', progress.toFixed(4));
    const height = list.offsetHeight || 1;
    segments.forEach((segment) => {
      segment.classList.toggle('is-reached', (segment.offsetTop + 14) / height <= progress + 0.001);
    });
  }, { target: list, offset: ['start 75%', 'end 75%'] });

  if (!motionOn) showComplete();
  motionListeners.push(() => { if (!motionOn) showComplete(); });
}

initClassTimeline();

/* ---------- Card tilt + magnetic buttons ---------- */
if (finePointer) {
  document.querySelectorAll('[data-tilt]').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      if (!motionOn) return;
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty('--rx', `${(0.5 - y) * 7}deg`);
      card.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
      card.style.setProperty('--mx', `${x * 100}%`);
      card.style.setProperty('--my', `${y * 100}%`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx');
      card.style.removeProperty('--ry');
    });
  });

  document.querySelectorAll('[data-magnetic]').forEach((element) => {
    element.addEventListener('pointermove', (event) => {
      if (!motionOn) return;
      const rect = element.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      element.style.transform = `translate(${dx * 0.22}px, ${dy * 0.3}px)`;
    });
    element.addEventListener('pointerleave', () => { element.style.transform = ''; });
  });
}

/* ---------- Targeting cursor ---------- */
function initTargetingCursor() {
  const layer = document.getElementById('cursorLayer');
  const reticle = document.getElementById('cursorReticle');
  const readout = document.getElementById('cursorReadout');
  const lock = document.getElementById('cursorLock');
  const lockLabel = document.getElementById('cursorLockLabel');
  const TARGETS = 'a, button, .bento-cell, .evidence-card, .orbit-item';
  const state = { frame: 0, target: null, active: false, lastX: pointer.x, lastY: pointer.y };
  const box = { x: 0, y: 0, w: 0, h: 0 };

  root.classList.add('target-cursor');

  function labelFor(element) {
    const text = element.dataset.cursor
      || element.getAttribute('aria-label')
      || element.querySelector('h3, h4')?.textContent
      || element.textContent;
    const clean = text.replace(/\s+/g, ' ').trim();
    return clean.length > 28 ? `${clean.slice(0, 27)}…` : clean;
  }

  function setTarget(element) {
    if (element === state.target) return;
    if (element && !state.target) Object.assign(box, { x: pointer.x, y: pointer.y, w: 0, h: 0 });
    state.target = element;
    layer.classList.toggle('is-locked', Boolean(element));
    if (element) lockLabel.textContent = `TGT ▸ ${labelFor(element)}`;
  }

  function updateLock() {
    let goal = { x: pointer.x, y: pointer.y, w: 0, h: 0 };
    if (state.target) {
      const rect = state.target.getBoundingClientRect();
      if (rect.width) goal = { x: rect.left - 6, y: rect.top - 6, w: rect.width + 12, h: rect.height + 12 };
      else setTarget(null);
    }
    const ease = motionOn ? 0.28 : 1;
    box.x += (goal.x - box.x) * ease;
    box.y += (goal.y - box.y) * ease;
    box.w += (goal.w - box.w) * ease;
    box.h += (goal.h - box.h) * ease;
    lock.style.transform = `translate3d(${box.x}px, ${box.y}px, 0)`;
    lock.style.width = `${box.w}px`;
    lock.style.height = `${box.h}px`;
    lock.classList.toggle('label-below', box.y < 34);
  }

  function tick() {
    state.frame += 1;

    // The hero telemetry's heading follows the direction the pointer is moving.
    const dx = pointer.x - state.lastX;
    const dy = pointer.y - state.lastY;
    if (Math.hypot(dx, dy) > 2) {
      const desired = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      const turn = ((((desired - hud.heading) % 360) + 540) % 360) - 180;
      hud.heading += turn * (motionOn ? 0.15 : 1);
    }
    state.lastX = pointer.x;
    state.lastY = pointer.y;

    reticle.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
    readout.style.transform = `translate3d(${pointer.x + 16}px, ${pointer.y - 24}px, 0)`;
    if (state.frame % 4 === 0) readout.textContent = `X${pad(pointer.x, 4)} Y${pad(pointer.y, 4)}`;

    updateLock();
    requestAnimationFrame(tick);
  }

  window.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    if (!state.active) {
      state.active = true;
      layer.classList.add('is-visible');
    }
  }, { passive: true });

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'mouse') setTarget(event.target.closest(TARGETS));
  });

  document.addEventListener('mouseout', (event) => {
    if (event.relatedTarget) return;
    state.active = false;
    layer.classList.remove('is-visible');
    setTarget(null);
  });

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || !motionOn) return;
    const ring = document.createElement('span');
    ring.className = 'cursor-ping';
    ring.style.left = `${event.clientX}px`;
    ring.style.top = `${event.clientY}px`;
    ring.addEventListener('animationend', () => ring.remove());
    layer.append(ring);
  });

  requestAnimationFrame(tick);
}

if (finePointer) initTargetingCursor();

/* ---------- Background: map grid, terrain contours, and a radar sweep ---------- */
function initMapBackground() {
  const canvas = document.getElementById('uavBackground');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const GRID = 56;
  const PARALLAX = 0.12;
  let width = 0;
  let height = 0;
  let span = 0;
  let clock = 0;
  let running = false;
  let radar = { x: 0, y: 0, r: 0 };
  let terrain = [];

  const random = (min, max) => min + Math.random() * (max - min);

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const compact = width < 700;
    radar = { x: width * (compact ? 0.8 : 0.86), y: height * 0.8, r: Math.min(width, height) * (compact ? 0.42 : 0.36) };

    // Terrain features are spread over the whole (parallax-scaled) page so contours scroll past like a map.
    // Positions are stored as fractions so mobile toolbar resizes don't reshuffle the map.
    span = height + (root.scrollHeight - height) * PARALLAX;
    if (!terrain.length) {
      const count = Math.max(3, Math.ceil(span / 520));
      terrain = Array.from({ length: count }, (_, index) => ({
        fx: index % 2 ? random(0.8, 0.96) : random(0.03, 0.18),
        fy: (index + 0.5) / count,
        size: random(26, 38),
        seed: random(0, 10),
      }));
    }
  }

  function drawGrid(offset) {
    const { accent, ink } = palette;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0.5; x < width; x += GRID) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = 0.5 - (offset % GRID); y < height; y += GRID) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.strokeStyle = rgba(ink, 0.045);
    ctx.stroke();

    ctx.beginPath();
    const major = GRID * 4;
    for (let x = GRID * 2 + 0.5; x < width; x += major) {
      for (let y = 0.5 - (offset % major) + GRID * 2 - major; y < height + major; y += major) {
        ctx.moveTo(x - 5, y);
        ctx.lineTo(x + 5, y);
        ctx.moveTo(x, y - 5);
        ctx.lineTo(x, y + 5);
      }
    }
    ctx.strokeStyle = rgba(accent, 0.22);
    ctx.stroke();
  }

  function drawTerrain(offset, time) {
    ctx.strokeStyle = rgba(palette.accent, 0.075);
    terrain.forEach((feature) => {
      const cx = feature.fx * width;
      const cy = feature.fy * span - offset;
      if (cy < -300 || cy > height + 300) return;
      for (let ring = 1; ring <= 6; ring += 1) {
        ctx.beginPath();
        for (let step = 0; step <= 48; step += 1) {
          const angle = (step / 48) * TAU;
          const wobble = 1
            + 0.14 * Math.sin(3 * angle + feature.seed + ring * 0.3)
            + 0.08 * Math.sin(5 * angle - feature.seed + time * 0.00012 * ring);
          const r = feature.size * ring * wobble;
          const px = cx + Math.cos(angle) * r;
          const py = cy + Math.sin(angle) * r * 0.8;
          if (step === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
    });
  }

  function drawRadar(time) {
    const { accent } = palette;
    const sweep = (time * 0.0006) % TAU;
    ctx.save();
    ctx.translate(radar.x, radar.y);
    ctx.strokeStyle = rgba(accent, 0.1);
    for (let ring = 1; ring <= 3; ring += 1) {
      ctx.beginPath();
      ctx.arc(0, 0, (radar.r * ring) / 3, 0, TAU);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-radar.r, 0);
    ctx.lineTo(radar.r, 0);
    ctx.moveTo(0, -radar.r);
    ctx.lineTo(0, radar.r);
    ctx.stroke();
    for (let slice = 0; slice < 20; slice += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radar.r, sweep - (slice + 1) * 0.04, sweep - slice * 0.04);
      ctx.closePath();
      ctx.fillStyle = rgba(accent, 0.07 * (1 - slice / 20));
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(sweep) * radar.r, Math.sin(sweep) * radar.r);
    ctx.strokeStyle = rgba(accent, 0.28);
    ctx.stroke();
    ctx.restore();
  }

  function render(time) {
    const offset = window.scrollY * PARALLAX;
    ctx.clearRect(0, 0, width, height);
    drawGrid(offset);
    drawTerrain(offset, time);
    drawRadar(time);
  }

  function loop(time) {
    if (!motionOn) {
      running = false;
      render(clock);
      return;
    }
    clock = time;
    render(time);
    requestAnimationFrame(loop);
  }

  function start() {
    if (running) return;
    running = true;
    requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', () => {
    resize();
    if (!motionOn) render(clock);
  });
  // With motion off the map is drawn once, as a still frame, and redrawn only when the theme changes.
  themeListeners.push(() => { if (!motionOn) render(clock); });
  motionListeners.push(() => { if (motionOn) start(); });
  if (motionOn) start();
  else render(clock);
}

initMapBackground();
