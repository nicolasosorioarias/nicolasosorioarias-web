// "Alive" layer: the page answers the cursor everywhere.
// - A soft light follows the cursor, and the background dot grid lights up around it.
// - Card and pill borders glow as the cursor approaches (proximity, not just hover).
// - Buttons and compact links lean toward the cursor when it comes near (magnetic).
// - Section titles catch the light under the cursor.
// - A click sends a small signal pulse from the cursor.
//
// Fine pointers only (mouse, trackpad) and only when motion is allowed. Nothing replaces the
// system cursor, every layer is aria-hidden with pointer-events: none, and the frame loop
// stops as soon as the light has settled, so an idle cursor costs nothing.

import { canFollowPointer } from './pointer';

const GLOW = [
  '.capsule',
  '.case--lead',
  '[data-principle]',
  '.colophon .card',
  '.group__items li',
  '.cv-group',
  '.diagram',
].join(',');

const MAGNET = [
  '[data-magnetic]',
  '.primary-nav a',
  '.lang',
  '.cv-group a',
  '.case__study',
  '.case__link',
  '.row__icon',
  '.site__source',
  '.bar__top',
  '.brand',
].join(',');

const TITLES = '.section-head h2, .closing__title, .case-study h1';

type Tracked = { el: HTMLElement; visible: boolean };

export function initAlive() {
  if (!canFollowPointer()) return;
  const root = document.documentElement;
  root.classList.add('alive');

  // ---------- light layers ----------
  const light = document.createElement('div');
  light.className = 'cursor-light';
  light.setAttribute('aria-hidden', 'true');
  const dots = document.createElement('div');
  dots.className = 'cursor-dots';
  dots.setAttribute('aria-hidden', 'true');
  document.body.append(dots, light);

  // ---------- tracked elements ----------
  const observe = (selector: string, init?: (el: HTMLElement) => void) => {
    const list: Tracked[] = [];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        const t = list.find((item) => item.el === e.target);
        if (t) t.visible = e.isIntersecting;
      }),
      { rootMargin: '120px' },
    );
    document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      if (getComputedStyle(el).display === 'inline') return;
      init?.(el);
      list.push({ el, visible: false });
      io.observe(el);
    });
    return list;
  };

  const glows = observe(GLOW, (el) => {
    const edge = document.createElement('span');
    edge.className = 'glow-edge';
    edge.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.append(edge);
  });
  const magnets = observe(MAGNET, (el) => el.classList.add('is-magnet'));
  const titles = observe(TITLES, (el) => el.classList.add('is-catching'));

  // ---------- pointer state ----------
  let px = -9999;
  let py = -9999;
  let lx = px;
  let ly = py;
  let present = false;
  let frame = 0;

  const kick = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  function tick() {
    frame = 0;
    // The light trails the cursor slightly; it stops when it has caught up.
    const first = lx < -9000;
    lx = first ? px : lx + (px - lx) * 0.2;
    ly = first ? py : ly + (py - ly) * 0.2;
    const settled = Math.abs(px - lx) < 0.3 && Math.abs(py - ly) < 0.3;

    light.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;
    // Keep the bright dots aligned with the page's own 22px dot grid, which scrolls with the page.
    const r = 210;
    dots.style.transform = `translate3d(${(lx - r).toFixed(1)}px, ${(ly - r).toFixed(1)}px, 0)`;
    dots.style.backgroundPosition = `${(-(lx - r) % 22).toFixed(1)}px ${(-(ly - r + window.scrollY) % 22).toFixed(1)}px`;

    update();
    if (!settled) kick();
  }

  // Borders, magnets and titles read the real cursor position, not the trailing light.
  function update() {
    for (const { el, visible } of glows) {
      if (!visible) continue;
      const b = el.getBoundingClientRect();
      const dx = Math.max(b.left - px, 0, px - b.right);
      const dy = Math.max(b.top - py, 0, py - b.bottom);
      const o = present ? Math.max(0, 1 - Math.hypot(dx, dy) / 220) : 0;
      el.style.setProperty('--gx', `${(px - b.left).toFixed(0)}px`);
      el.style.setProperty('--gy', `${(py - b.top).toFixed(0)}px`);
      el.style.setProperty('--go', o.toFixed(3));
    }
    for (const { el, visible } of magnets) {
      if (!visible) continue;
      const b = el.getBoundingClientRect();
      const cx = b.left + b.width / 2;
      const cy = b.top + b.height / 2;
      const reach = Math.max(b.width, b.height) / 2 + 56;
      const d = Math.hypot(px - cx, py - cy);
      let mx = 0;
      let my = 0;
      if (present && d < reach) {
        const pull = (1 - d / reach) * 0.35;
        const max = Math.min(10, Math.max(4, b.height * 0.22));
        mx = Math.max(-max, Math.min(max, (px - cx) * pull));
        my = Math.max(-max, Math.min(max, (py - cy) * pull));
      }
      el.style.setProperty('--mx', `${mx.toFixed(1)}px`);
      el.style.setProperty('--my', `${my.toFixed(1)}px`);
    }
    for (const { el, visible } of titles) {
      if (!visible) continue;
      const b = el.getBoundingClientRect();
      el.style.setProperty('--tx', `${(px - b.left).toFixed(0)}px`);
      el.style.setProperty('--ty', `${(py - b.top).toFixed(0)}px`);
      const near = present && px > b.left - 160 && px < b.right + 160 && py > b.top - 120 && py < b.bottom + 120;
      el.classList.toggle('is-lit-text', near);
    }
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      px = event.clientX;
      py = event.clientY;
      if (!present) {
        present = true;
        root.classList.add('cursor-in');
      }
      kick();
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', () => {
    present = false;
    root.classList.remove('cursor-in');
    kick();
  });
  // Elements move under a still cursor while scrolling.
  window.addEventListener('scroll', () => present && kick(), { passive: true });

  // ---------- click pulse ----------
  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const pulse = document.createElement('span');
    pulse.className = 'cursor-pulse';
    pulse.setAttribute('aria-hidden', 'true');
    pulse.style.left = `${event.clientX}px`;
    pulse.style.top = `${event.clientY}px`;
    document.body.append(pulse);
    pulse.addEventListener('animationend', () => pulse.remove(), { once: true });
  });
}
