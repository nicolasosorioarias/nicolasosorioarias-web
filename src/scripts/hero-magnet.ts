// Hero magnet: the first nudge of the wheel, a swipe or a scroll key inside the hero plays
// the whole sequence and stops on the right frame. Down from the first frame glides to the
// last one; up from the last frame glides back to the first.
//
// Only the visitor's own input starts a glide (wheel, touch, keys), never a programmatic
// scroll, so anchor links, the scrollbar and "back to top" behave as usual. Input is held
// only while the glide runs (under three seconds); Escape, Home or End stop it. Sequence mode
// (html.seq) is never set under reduced motion, so this never runs there either.

const SCROLL_KEYS_DOWN = new Set(['ArrowDown', 'PageDown', ' ']);
const SCROLL_KEYS_UP = new Set(['ArrowUp', 'PageUp']);
const STOP_KEYS = new Set(['Escape', 'Home', 'End']);

export function initHeroMagnet(section: HTMLElement) {
  const root = document.documentElement;
  if (!root.classList.contains('seq')) return;

  let gliding = false;
  let frame = 0;

  // Scroll positions of the first and last frame of the sequence.
  const first = () => Math.round(section.getBoundingClientRect().top + window.scrollY);
  const last = () => first() + section.offsetHeight - window.innerHeight;
  const tolerance = 2;

  // A gentle sine ease: the sequence plays at an even pace instead of rushing through the middle.
  const easeInOut = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

  function stop() {
    gliding = false;
    cancelAnimationFrame(frame);
  }

  function glide(to: number) {
    const from = window.scrollY;
    const distance = to - from;
    if (Math.abs(distance) <= tolerance) return;
    // Slow enough to see the sequence play, scaled to how much of it is left.
    const span = Math.max(1, last() - first());
    const duration = Math.round(1100 + 1700 * Math.min(1, Math.abs(distance) / span));
    const start = performance.now();
    gliding = true;
    const step = (now: number) => {
      if (!gliding) return;
      const t = Math.min(1, (now - start) / duration);
      window.scrollTo({ top: from + distance * easeInOut(t), behavior: 'instant' });
      if (t < 1) frame = requestAnimationFrame(step);
      else gliding = false;
    };
    frame = requestAnimationFrame(step);
  }

  // Decide what one gesture does. Returns true when the magnet takes it.
  function pull(direction: 1 | -1) {
    if (gliding) return true;
    const y = window.scrollY;
    const top = first();
    const end = last();
    if (direction > 0 && y >= top - tolerance && y < end - tolerance) {
      glide(end);
      return true;
    }
    if (direction < 0 && y > top + tolerance && y <= end + tolerance) {
      glide(top);
      return true;
    }
    return false;
  }

  window.addEventListener(
    'wheel',
    (event) => {
      if (event.ctrlKey || event.deltaY === 0) return; // pinch zoom or horizontal scroll
      if (pull(event.deltaY > 0 ? 1 : -1)) event.preventDefault();
    },
    { passive: false },
  );

  let touchY: number | null = null;
  window.addEventListener('touchstart', (event) => (touchY = event.touches[0]?.clientY ?? null), { passive: true });
  window.addEventListener(
    'touchmove',
    (event) => {
      if (gliding) {
        event.preventDefault();
        return;
      }
      const y = event.touches[0]?.clientY;
      if (touchY === null || y === undefined || Math.abs(y - touchY) < 6) return;
      // Finger moving up scrolls the page down.
      if (pull(y < touchY ? 1 : -1)) event.preventDefault();
    },
    { passive: false },
  );
  window.addEventListener('touchend', () => (touchY = null), { passive: true });

  window.addEventListener('keydown', (event) => {
    if (STOP_KEYS.has(event.key)) {
      stop();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target as HTMLElement | null;
    // Space and arrows keep their meaning on controls and fields.
    if (target?.closest('a, button, input, textarea, select, [contenteditable], [role="slider"]') && event.key === ' ') return;
    if (target?.closest('input, textarea, select, [contenteditable]')) return;
    const direction = SCROLL_KEYS_DOWN.has(event.key) && !event.shiftKey ? 1 : SCROLL_KEYS_UP.has(event.key) || (event.key === ' ' && event.shiftKey) ? -1 : 0;
    if (direction !== 0 && pull(direction)) event.preventDefault();
  });
}
