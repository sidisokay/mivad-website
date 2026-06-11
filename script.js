/* ============================================================
   MI-VAD — script.js
   Scroll animations · Product pin · FAQ · Line drawing
   ============================================================ */

'use strict';

/* ── UTILS ───────────────────────────────────────────────── */
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const lerp  = (a, b, t) => a + (b - a) * clamp(t, 0, 1);

function scrollProgress(el, startFrac = 0, endFrac = 1) {
  const r  = el.getBoundingClientRect();
  const vh = window.innerHeight;
  const total = r.height + vh;
  const gone  = vh - r.top;
  const raw   = (gone / total - startFrac) / (endFrac - startFrac);
  return clamp(raw, 0, 1);
}

/* ── NAV VISIBILITY ──────────────────────────────────────── */
function initNav() {
  const nav   = document.getElementById('siteNav');
  const intro = document.querySelector('.s-intro');
  if (!nav || !intro) return;

  function check() {
    const r = intro.getBoundingClientRect();
    nav.classList.toggle('is-visible', r.bottom < 60);
  }
  window.addEventListener('scroll', check, { passive: true });
  check();
}

/* ── SCROLL REVEAL (.jreveal) ────────────────────────────── */
function initReveal() {
  const els = document.querySelectorAll('.jreveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = parseFloat(e.target.dataset.delay || 0);
        setTimeout(() => e.target.classList.add('is-visible'), delay * 1000);
      }
    });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* ── PRODUCT SCROLL-JACK ─────────────────────────────────── */
function initProduct() {
  const section = document.getElementById('productScrolljack');
  if (!section) return;

  const ptext1 = section.querySelectorAll('.ptext-1');
  const ptext2 = section.querySelector('.ptext-2');

  function update() {
    const p = scrollProgress(section);
    // 0→0.45: phase 1 — labels visible, title hidden
    // 0.45→0.65: crossfade labels out
    // 0.65→1: title in
    const label1Opacity = lerp(1, 0, (p - 0.45) / 0.25);
    const titleOpacity  = lerp(0, 1, (p - 0.65) / 0.25);

    ptext1.forEach(el => { el.style.opacity = label1Opacity; });
    if (ptext2) ptext2.style.opacity = titleOpacity;
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ── LINE DRAW ANIMATION ─────────────────────────────────── */
function initLineDraw(pathEl, sectionEl, startFrac = 0, endFrac = 1) {
  if (!pathEl || !sectionEl) return;

  let length = 0;
  try { length = pathEl.getTotalLength(); } catch (_) { return; }

  pathEl.style.strokeDasharray  = length;
  pathEl.style.strokeDashoffset = length;

  function update() {
    const p = scrollProgress(sectionEl, startFrac, endFrac);
    pathEl.style.strokeDashoffset = length * (1 - p);
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initAllLines() {
  // Science section thread
  const sciPath = document.getElementById('scienceThreadPath');
  const sciSec  = document.getElementById('science');
  initLineDraw(sciPath, sciSec, 0.05, 0.95);

  // Global connecting thread (starts in Human Problem, extends far)
  const threadPath = document.getElementById('threadGlobalPath');
  const threadSec  = document.querySelector('.s-human-problem');
  initLineDraw(threadPath, threadSec, 0, 0.3);

  // FAQ decorative thread
  const faqPath = document.getElementById('faqThreadPath');
  const faqSec  = document.getElementById('faq');
  if (faqPath && faqSec) {
    let len = 0;
    try { len = faqPath.getTotalLength(); } catch(_) {}
    if (len > 0) {
      faqPath.style.strokeDasharray  = len;
      faqPath.style.strokeDashoffset = len;
      const io = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          faqPath.style.transition = 'stroke-dashoffset 2s cubic-bezier(0.22,1,0.36,1)';
          faqPath.style.strokeDashoffset = 0;
          io.disconnect();
        }
      }, { threshold: 0.1 });
      io.observe(faqSec);
    }
  }
}

/* ── WHAT-MAKES-DIFFERENT CAROUSEL ──────────────────────── */
function initCarousel() {
  const track  = document.getElementById('whatTrack');
  const dots   = document.querySelectorAll('.what-dot');
  const cards  = document.querySelectorAll('.what-card');
  if (!track || !dots.length) return;

  let current = 0;

  function goTo(idx) {
    cards.forEach((c, i) => c.classList.toggle('what-card--active', i === idx));
    dots.forEach((d, i)  => d.classList.toggle('what-dot--active',  i === idx));
    const cardW = cards[0].offsetWidth + 24;
    track.style.transform = `translateX(-${idx * cardW}px)`;
    current = idx;
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => goTo(parseInt(dot.dataset.idx, 10)));
  });

  // Auto-advance
  setInterval(() => goTo((current + 1) % cards.length), 4000);
}

/* ── FAQ ACCORDION ───────────────────────────────────────── */
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');

  function openItem(item) {
    const btn    = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    const toggle = item.querySelector('.faq-toggle svg path');
    if (!btn || !answer) return;

    btn.setAttribute('aria-expanded', 'true');
    answer.classList.add('is-open');
    item.classList.add('faq-item--open');
    // Flip + → –
    if (toggle) toggle.setAttribute('d', 'M5 12h14');
  }

  function closeItem(item) {
    const btn    = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-a');
    const toggle = item.querySelector('.faq-toggle svg path');
    if (!btn || !answer) return;

    btn.setAttribute('aria-expanded', 'false');
    answer.classList.remove('is-open');
    item.classList.remove('faq-item--open');
    if (toggle) toggle.setAttribute('d', 'M12 5v14M5 12h14');
  }

  items.forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      // Close all
      items.forEach(closeItem);
      // Open clicked if it was closed
      if (!isOpen) openItem(item);
    });
  });

  // Init: open the last item as shown in Figma design
  const defaultOpen = document.querySelector('.faq-item--open');
  if (defaultOpen) {
    const a = defaultOpen.querySelector('.faq-a');
    if (a) a.classList.add('is-open');
  }
}

/* ── STAGGER DELAYS FOR TEAM CARDS ──────────────────────── */
function initStagger() {
  document.querySelectorAll('.team-row-2 .jreveal, .team-row-3 .jreveal, .team-row-4 .jreveal')
    .forEach((el, i) => { el.dataset.delay = (i * 0.12).toFixed(2); });
  document.querySelectorAll('.science-row.jreveal')
    .forEach((el, i) => { el.dataset.delay = (i * 0.1).toFixed(2); });
  document.querySelectorAll('.hp-block.jreveal')
    .forEach((el, i) => { el.dataset.delay = (i * 0.15).toFixed(2); });
}

/* ── PATENT BADGE CONNECTOR LINES ────────────────────────── */
function initPatentLines() {
  const diagram = document.querySelector('.patents-diagram');
  if (!diagram) return;
  // Draw SVG connectors via JS after layout
  requestAnimationFrame(() => {
    const oval     = diagram.querySelector('.patent-oval');
    const badges   = diagram.querySelectorAll('.patent-badge-dot');
    if (!oval || !badges.length) return;

    const dRect = diagram.getBoundingClientRect();
    const oRect = oval.getBoundingClientRect();
    const oCX   = oRect.left - dRect.left + oRect.width  / 2;
    const oCY   = oRect.top  - dRect.top  + oRect.height / 2;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '100%');
    svg.setAttribute('height', '100%');
    svg.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;overflow:visible;';

    badges.forEach(dot => {
      const bRect = dot.getBoundingClientRect();
      const bCX   = bRect.left - dRect.left + bRect.width  / 2;
      const bCY   = bRect.top  - dRect.top  + bRect.height / 2;
      const line  = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', bCX); line.setAttribute('y1', bCY);
      line.setAttribute('x2', oCX); line.setAttribute('y2', oCY);
      line.setAttribute('stroke', 'rgba(45,47,24,0.1)');
      line.setAttribute('stroke-width', '1');
      svg.appendChild(line);
    });
    diagram.style.position = 'relative';
    diagram.appendChild(svg);
  });
}

/* ── PARALLAX FOR POLAROIDS ──────────────────────────────── */
function initPolaroidParallax() {
  const polaroids = document.querySelectorAll('.polaroid');
  const section   = document.querySelector('.s-mission');
  if (!polaroids.length || !section) return;

  const speeds = [0.08, -0.06, 0.1, -0.08];

  function update() {
    const r = section.getBoundingClientRect();
    const mid = window.innerHeight / 2;
    const dist = (r.top + r.height / 2) - mid;
    polaroids.forEach((p, i) => {
      p.style.transform = `translateY(${dist * speeds[i]}px)`;
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ── BOARD CARDS SLOW-DRAG ───────────────────────────────── */
function initBoardDrag() {
  const grid = document.querySelector('.board-grid');
  if (!grid) return;

  let isDragging = false, startX = 0, scrollLeft = 0;

  grid.style.cursor = 'grab';
  grid.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.pageX - grid.offsetLeft;
    scrollLeft = grid.scrollLeft;
    grid.style.cursor = 'grabbing';
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
    grid.style.cursor = 'grab';
  });
  grid.addEventListener('mousemove', e => {
    if (!isDragging) return;
    e.preventDefault();
    const x    = e.pageX - grid.offsetLeft;
    const walk = (x - startX) * 1.5;
    grid.scrollLeft = scrollLeft - walk;
  });
}

/* ── RING PULSE ON HERO ──────────────────────────────────── */
function initRingPulse() {
  let t = 0;
  const rings1 = document.querySelectorAll('.hero-ring');
  const rings2 = document.querySelectorAll('.device-ring');
  if (!rings1.length && !rings2.length) return;

  function pulse() {
    t += 0.008;
    const s1 = 1 + Math.sin(t) * 0.025;
    const s2 = 1 + Math.sin(t + 1) * 0.02;
    const s3 = 1 + Math.sin(t + 2) * 0.015;

    if (rings1[0]) rings1[0].style.transform = `scale(${s1})`;
    if (rings1[1]) rings1[1].style.transform = `scale(${1.15 * s2})`;
    if (rings1[2]) rings1[2].style.transform = `scale(${1.35 * s3})`;
    if (rings2[0]) rings2[0].style.transform = `scale(${s1})`;
    if (rings2[1]) rings2[1].style.transform = `scale(${1.15 * s2})`;
    if (rings2[2]) rings2[2].style.transform = `scale(${1.35 * s3})`;

    requestAnimationFrame(pulse);
  }
  pulse();
}

/* ── SMOOTH SCROLL DEPTH ANIMATION FOR GLOBAL THREAD ──── */
function initGlobalThread() {
  const wrapper  = document.querySelector('.thread-container');
  const pathEl   = document.getElementById('threadGlobalPath');
  if (!wrapper || !pathEl) return;

  let totalLen = 0;
  try { totalLen = pathEl.getTotalLength(); } catch(_) { return; }

  pathEl.style.strokeDasharray  = totalLen;
  pathEl.style.strokeDashoffset = totalLen;

  // The thread spans from .s-human-problem to roughly .s-get-involved
  const startSection = document.querySelector('.s-human-problem');
  const endSection   = document.querySelector('.s-get-involved');
  if (!startSection) return;

  function update() {
    const startR = startSection.getBoundingClientRect();
    const endR   = endSection ? endSection.getBoundingClientRect() : startR;
    const vh = window.innerHeight;

    const totalSpan = (endSection
      ? endR.bottom - startR.top
      : startSection.offsetHeight) + vh;
    const scrolled  = vh - startR.top;
    const raw       = scrolled / totalSpan;
    const p         = clamp(raw, 0, 1);

    pathEl.style.strokeDashoffset = totalLen * (1 - p);
  }

  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ── INIT ALL ────────────────────────────────────────────── */
function init() {
  initStagger();
  initNav();
  initReveal();
  initProduct();
  initAllLines();
  initGlobalThread();
  initCarousel();
  initFAQ();
  initPatentLines();
  initPolaroidParallax();
  initBoardDrag();
  initRingPulse();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
