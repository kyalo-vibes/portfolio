const root = document.documentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Theme toggle (saved choice is applied pre-paint in <head>).
const toggle = document.querySelector('.theme-toggle');
const prefersDark = matchMedia('(prefers-color-scheme: dark)');

function syncToggle() {
  const isDark = root.dataset.theme ? root.dataset.theme === 'dark' : prefersDark.matches;
  toggle.setAttribute('aria-pressed', String(isDark));
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage blocked: the choice still applies for this visit.
  }
  syncToggle();
}

toggle.addEventListener('click', () => {
  const theme = toggle.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  if (reducedMotion.matches) return applyTheme(theme);

  if (!document.startViewTransition) {
    root.classList.add('theme-fade');
    applyTheme(theme);
    setTimeout(() => root.classList.remove('theme-fade'), 300);
    return;
  }

  // The new theme grows as a circle from the toggle to the farthest corner.
  const { left, top, width, height } = toggle.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('theme-vt');
  const transition = document.startViewTransition(() => applyTheme(theme));
  transition.finished.finally(() => root.classList.remove('theme-vt'));
  transition.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
    );
  });
});
prefersDark.addEventListener('change', syncToggle);
syncToggle();

// Copy email. Assembled here so the address never appears whole in the HTML.
const copyStatus = document.getElementById('copy-status');

for (const button of document.querySelectorAll('[data-email-user]')) {
  const label = button.querySelector('.btn-label');
  const defaultText = label.textContent;
  let resetTimer;

  button.addEventListener('click', async () => {
    const email = `${button.dataset.emailUser}@${button.dataset.emailDomain}`;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      location.href = `mailto:${email}`;
      return;
    }
    label.textContent = 'Copied';
    button.classList.add('is-copied');
    copyStatus.textContent = `Email address ${email} copied`;
    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      label.textContent = defaultText;
      button.classList.remove('is-copied');
      copyStatus.textContent = '';
    }, 2000);
  });
}

// Scroll reveals, once each; grid cards staggered.
root.classList.add('reveals');
const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  },
  { rootMargin: '0px', threshold: 0.15 },
);
for (const element of document.querySelectorAll('.reveal, .wave')) {
  if (element.parentElement.classList.contains('grid')) {
    element.style.animationDelay = `${[...element.parentElement.children].indexOf(element) * 70}ms`;
  }
  revealObserver.observe(element);
}

// Count-up (easeOutQuad over 2.2s) on the aria-hidden copy of each number.
function countUp(element) {
  const to = Number(element.textContent);
  const from = Number(element.dataset.countFrom);
  const decimals = Number(element.dataset.decimals ?? 0);
  element.style.minWidth = `${element.offsetWidth}px`; // reserve the final width so nothing shifts
  element.textContent = from.toFixed(decimals);
  const start = performance.now();
  const frame = (now) => {
    const progress = Math.min((now - start) / 2200, 1);
    element.textContent = (from + (to - from) * (1 - (1 - progress) ** 2)).toFixed(decimals);
    if (progress < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

// If the strip is visible on load, wait for the hero reveal to finish so the two don't compete.
const heroRevealed = Promise.all(document.querySelector('.hero .actions').getAnimations().map((a) => a.finished));
const proof = document.querySelector('.proof');
if (!reducedMotion.matches) proof.classList.add('is-pending');
const countObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  countObserver.disconnect();
  if (reducedMotion.matches) return;
  heroRevealed.then(() => {
    proof.querySelectorAll('.count').forEach(countUp);
    proof.classList.replace('is-pending', 'is-counting');
  });
}, { threshold: 0.6 });
countObserver.observe(proof);

// Experience snake: a path through the nodes, drawn down to a "pen" at 70% of the viewport.
const snakeWrap = document.querySelector('.snake-wrap');
const [snakeTrack, snakePath] = snakeWrap.querySelectorAll('path');
const nodes = [...snakeWrap.querySelectorAll('.node')];
let stops = []; // { y, length } at the start, each node and the end

function buildSnake() {
  const box = snakeWrap.getBoundingClientRect();
  const points = nodes.map((node) => {
    const r = node.getBoundingClientRect();
    return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top];
  });
  points.unshift([points[0][0], 0]);
  points.push([points.at(-1)[0], box.height]);

  let d = `M${points[0]}`;
  stops = [{ y: 0, length: 0 }];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const midY = (y0 + y1) / 2;
    d += `C${x0},${midY} ${x1},${midY} ${x1},${y1}`;
    snakePath.setAttribute('d', d);
    stops.push({ y: y1, length: snakePath.getTotalLength() });
  }
  snakeTrack.setAttribute('d', d);
  snakePath.style.strokeDasharray = stops.at(-1).length;
  drawSnake();
}

function drawSnake() {
  const pen = reducedMotion.matches ? Infinity : innerHeight * 0.7 - snakeWrap.getBoundingClientRect().top;
  let length = 0;
  for (let i = 1; i < stops.length; i++) {
    const [a, b] = [stops[i - 1], stops[i]];
    if (pen >= b.y) length = b.length;
    else if (pen > a.y) length = a.length + ((b.length - a.length) * (pen - a.y)) / (b.y - a.y);
  }
  snakePath.style.strokeDashoffset = stops.at(-1).length - length;
  nodes.forEach((node, i) => node.classList.toggle('is-reached', pen >= stops[i + 1].y));
}

root.classList.add('snake-on');
buildSnake();
let scrollFrame;
let resizeTimer;
addEventListener('scroll', () => {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = requestAnimationFrame(() => {
    drawSnake();
    highlightNav();
  });
}, { passive: true });
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(buildSnake, 150);
});

// Cards: cursor spotlight (CSS reads --x/--y).
let spotFrame;
document.querySelector('main').addEventListener('pointermove', (event) => {
  cancelAnimationFrame(spotFrame);
  spotFrame = requestAnimationFrame(() => {
    const card = event.target.closest('.card, .skills > div');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - r.left}px`);
    card.style.setProperty('--y', `${event.clientY - r.top}px`);
  });
});

// Active nav item: last section in the top 45% of the viewport (or the last one at the bottom).
const navLinks = [...document.querySelectorAll('nav a')];

function highlightNav() {
  const atBottom = innerHeight + scrollY >= root.scrollHeight - 2;
  const current = atBottom
    ? navLinks.at(-1)
    : navLinks.findLast((link) => document.querySelector(link.hash).getBoundingClientRect().top < innerHeight * 0.45);
  for (const link of navLinks) {
    if (link === current) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}
highlightNav();
