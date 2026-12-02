// Samin Yasar: Teaching Portfolio.
// Motion (vendor/motion.js) drives the scroll reveals, the tab transitions, and the class-plan timeline.
// Without Motion, or with animations off, every part falls back to static content.
const root = document.documentElement;
const { Motion } = window;
const EASE_OUT = [0.25, 1, 0.5, 1];
const REVEAL_MARGIN = '0px 0px -10% 0px'; // a margin, not a ratio threshold, so tall blocks still reveal on phones
const motionListeners = [];
let motionOn = root.dataset.motion !== 'off'; // set in <head> from the OS preference or the saved choice

function store(key, value) {
  try { localStorage.setItem(key, value); } catch (error) { /* storage unavailable */ }
}

/* ---------- Theme and animation toggles ---------- */
const themeToggle = document.getElementById('themeToggle');
const motionToggle = document.getElementById('motionToggle');

function applyTheme(theme, persist) {
  root.dataset.theme = theme;
  if (persist) store('portfolio-theme', theme);
  const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
  themeToggle.setAttribute('aria-label', label);
  themeToggle.title = label;
}

function applyMotion(on, persist) {
  motionOn = on;
  root.dataset.motion = on ? 'on' : 'off';
  if (persist) store('portfolio-motion', root.dataset.motion);
  motionToggle.setAttribute('aria-pressed', String(on));
  motionToggle.title = on ? 'Turn animations off' : 'Turn animations on';
  motionListeners.forEach((listener) => listener());
}

applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
applyMotion(motionOn, false);
themeToggle.addEventListener('click', () => applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
motionToggle.addEventListener('click', () => applyMotion(!motionOn, true));

/* ---------- Header: rule on scroll, mobile menu, and scrollspy ---------- */
const header = document.querySelector('.site-header');
const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
const navIndicator = document.getElementById('navIndicator');
const navLinks = [...siteNav.querySelectorAll('a')];

function setMenu(open) {
  siteNav.classList.toggle('open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

menuToggle.addEventListener('click', () => setMenu(!siteNav.classList.contains('open')));
navLinks.forEach((link) => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !siteNav.classList.contains('open')) return;
  setMenu(false);
  menuToggle.focus();
});

const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
window.addEventListener('scroll', updateHeader, { passive: true });
updateHeader();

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
    navLinks.forEach((link) => {
      const active = link.hash === `#${entry.target.id}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    moveNavIndicator();
  });
}, { rootMargin: '-40% 0px -55% 0px' });

document.querySelectorAll('main section[id]').forEach((section) => scrollSpy.observe(section));

/* ---------- Scroll reveals ---------- */
function reveal(element) {
  if (!Motion || !motionOn) {
    element.classList.add('visible');
    return;
  }
  // Siblings that enter together (the hero lines, the two research columns) arrive in a short stagger.
  const group = [...element.parentElement.children].filter((child) => child.classList.contains('reveal'));
  const delay = Math.min(Math.max(group.indexOf(element), 0), 4) * 0.06;
  Motion.animate(element, { opacity: [0, 1], translate: ['0 12px', '0 0'] }, { duration: 0.45, delay, ease: EASE_OUT })
    .finished.then(() => element.classList.add('visible'));
}

const revealTargets = document.querySelectorAll('.reveal');
if (Motion && motionOn) {
  root.classList.add('motion-reveal');
  revealTargets.forEach((element) => Motion.inView(element, () => reveal(element), { margin: REVEAL_MARGIN }));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { rootMargin: REVEAL_MARGIN });
  revealTargets.forEach((element) => observer.observe(element));
}

/* ---------- Course-material tabs ---------- */
const tabs = [...document.querySelectorAll('.dossier-tab')];
const tabIndicator = document.querySelector('.tab-indicator');
const panelFor = (tab) => document.getElementById(tab.getAttribute('aria-controls'));

function selectTab(tab, { focus = false, animate = false } = {}) {
  tabs.forEach((item) => {
    const selected = item === tab;
    item.setAttribute('aria-selected', String(selected));
    item.tabIndex = selected ? 0 : -1;
    panelFor(item).hidden = !selected;
  });
  if (focus) tab.focus();
  tabIndicator.style.width = `${tab.offsetWidth}px`;
  tabIndicator.style.transform = `translateX(${tab.offsetLeft}px)`;
  if (animate && Motion && motionOn) {
    Motion.animate(panelFor(tab), { opacity: [0, 1], translate: ['0 8px', '0 0'] }, { duration: 0.3, ease: EASE_OUT });
  }
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => {
    if (tab.getAttribute('aria-selected') !== 'true') selectTab(tab, { animate: true });
  });
  tab.addEventListener('keydown', (event) => {
    const moves = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    selectTab(tabs[(moves[event.key] + tabs.length) % tabs.length], { focus: true, animate: true });
  });
});

// A link straight to a panel (for example #panel-rubric) opens that tab.
function openTabFromHash() {
  const tab = tabs.find((item) => `#${item.getAttribute('aria-controls')}` === window.location.hash);
  if (tab) selectTab(tab);
}

if (tabs.length) {
  selectTab(tabs[0]);
  openTabFromHash();
  window.addEventListener('hashchange', openTabFromHash);
}

function relayout() {
  moveNavIndicator();
  const activeTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');
  if (activeTab) selectTab(activeTab);
}
window.addEventListener('resize', relayout);
document.fonts?.ready.then(relayout);

/* ---------- Teaching video chapters ---------- */
const teachingVideo = document.getElementById('teachingVideo');
const chapterButtons = [...document.querySelectorAll('.chapters button')];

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

  if (!Motion) {
    showComplete();
    return;
  }

  // Draw the rail as the list passes the lower part of the viewport, and fill each dot the line reaches.
  Motion.scroll((progress) => {
    if (!motionOn) {
      showComplete();
      return;
    }
    list.style.setProperty('--progress', progress.toFixed(4));
    const height = list.offsetHeight || 1;
    segments.forEach((segment) => {
      segment.classList.toggle('is-reached', (segment.offsetTop + 18) / height <= progress + 0.001);
    });
  }, { target: list, offset: ['start 75%', 'end 75%'] });

  if (!motionOn) showComplete();
  motionListeners.push(() => { if (!motionOn) showComplete(); });
}

initClassTimeline();

/* ---------- Footer ---------- */
document.getElementById('year').textContent = new Date().getFullYear();
const updated = new Date(document.lastModified);
if (!Number.isNaN(updated.getTime())) {
  document.getElementById('lastUpdated').textContent =
    `Last updated ${updated.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`;
}
