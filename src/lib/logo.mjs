// Logo "Nico": the short name drawn in the signal style. A capital N and a lowercase "ico" share
// one stroke and one x-height, sliced into scan lines that thicken toward the baseline; one line
// in electric light is the scan passing through. The dot of the i is the live node, in emerald.
// The icon is the N with its live node. Shared by the header, the footer, the 404 page,
// scripts/build-icons.mjs and scripts/build-og.mjs, so every mark comes from the same geometry.

export const COLORS = {
  navy: '#0A1222',
  blue: '#5B8CFF',
  light: '#A9C4FF',
  ink: '#F4F7FD',
  node: '#2FD9A0',
};

const f = (n) => +n.toFixed(2);

/** Scan lines between top and bottom: n bars that grow toward the baseline and fill ~58% of the height. */
export function scanLines(top, bottom, n) {
  if (n <= 1) return [{ y: top, h: bottom - top }];
  const total = bottom - top;
  const raw = Array.from({ length: n }, (_, i) => 1 + i * 0.2);
  const k = (total * 0.58) / raw.reduce((a, b) => a + b, 0);
  const heights = raw.map((h) => h * k);
  const gap = (total - heights.reduce((a, b) => a + b, 0)) / (n - 1);
  let y = top;
  return heights.map((h) => {
    const line = { y, h };
    y += h + gap;
    return line;
  });
}

/**
 * Letters sliced into scan lines. `letters(clipId)` returns the strokes; `extra` is drawn on top,
 * unsliced (the live node). With n = 1 the letters are solid. `anim` adds class hooks for CSS motion.
 */
function sliced({ id, viewBox, width, top, bottom, n, accent, color, letters, extra, label, anim }) {
  const fg = color === 'white' ? COLORS.ink : color === 'navy' ? COLORS.navy : COLORS.blue;
  const ac = color === 'color' && n > 1 ? COLORS.light : fg;
  const a11y = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true" focusable="false"';
  const clip = `<clipPath id="${id}-c"><rect x="0" y="${top}" width="${width}" height="${bottom - top}"/></clipPath>`;
  const body = letters(`${id}-c`);
  if (n <= 1) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${a11y}><defs>${clip}</defs><g style="color:${fg}">${body}</g>${extra}</svg>`;
  }
  const lines = scanLines(top - 1, bottom + 1, n);
  const scan = lines[Math.min(accent, lines.length - 1)];
  const bars = lines
    .map((l, i) => `<rect x="0" y="${f(l.y)}" width="${width}" height="${f(l.h)}" fill="#fff"${anim ? ` class="logo__bar" style="--i:${i}"` : ''}/>`)
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${a11y}><defs>${clip}
<mask id="${id}-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${width}"><rect width="${width}" height="${width}" fill="#000"/>${bars}</mask>
<mask id="${id}-a" maskUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${width}"><rect width="${width}" height="${width}" fill="#000"/><rect x="0" y="${f(scan.y)}" width="${width}" height="${f(scan.h)}" fill="#fff"${anim ? ' class="logo__scan"' : ''}/></mask></defs>
<g mask="url(#${id}-m)" style="color:${fg}">${body}</g>${ac !== fg ? `<g mask="url(#${id}-a)" style="color:${ac}">${body}</g>` : ''}${extra}</svg>`;
}

// ---------- Wordmark: N (cap height 12..84) + ico (x-height 36..84), stroke 12 ----------
const W = { top: 12, x: 36, base: 84, stroke: 12 };
/** Viewbox of the wordmark, cropped to the letters: 188 × 80 units. */
export const WORDMARK_VIEWBOX = '10 8 188 80';
export const WORDMARK_RATIO = 188 / 80;

function arc(cx, cy, r, open) {
  const a = (open * Math.PI) / 180;
  return `M${f(cx + r * Math.cos(a))} ${f(cy - r * Math.sin(a))} A${r} ${r} 0 1 0 ${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}`;
}

/** The wordmark. color: 'color' | 'white' | 'navy'. n: scan lines (fewer for small sizes). */
export function wordmarkSvg({ id = 'nico', n = 8, accent = 2, color = 'color', label = 'Nico', anim = false } = {}) {
  const node = color === 'color' ? COLORS.node : color === 'white' ? COLORS.ink : COLORS.navy;
  return sliced({
    id,
    viewBox: WORDMARK_VIEWBOX,
    width: 208,
    top: W.top,
    bottom: W.base,
    n,
    accent,
    color,
    label,
    anim,
    letters: (clip) =>
      `<g clip-path="url(#${clip})" fill="none" stroke="currentColor" stroke-width="${W.stroke}" stroke-miterlimit="12"><path d="M18 ${W.base + 14} V${W.top} L52 ${W.base} V${W.top - 14}"/><path d="M78 ${W.base + 2} V${W.x}"/></g>` +
      `<g fill="none" stroke="currentColor" stroke-width="${W.stroke}"><path d="${arc(118, 60, 18, 40)}"/><circle cx="172" cy="60" r="18"/></g>`,
    extra: `<circle cx="78" cy="20.5" r="7.5" fill="${node}"${anim ? ' class="logo__node"' : ''}/>`,
  });
}

// ---------- Icon: the N with its live node, on a 96-unit grid ----------
/** The N and its node without a tile. n = 1 is solid (favicons, small marks). */
export function nodeMarkSvg({ id = 'nico-n', n = 6, color = 'color', label = '' } = {}) {
  const node = color === 'color' ? COLORS.node : color === 'white' ? COLORS.ink : COLORS.navy;
  return sliced({
    id,
    viewBox: '0 0 96 96',
    width: 96,
    top: 14,
    bottom: 82,
    n,
    accent: 1,
    color,
    label,
    letters: (clip) =>
      `<g clip-path="url(#${clip})" fill="none" stroke="currentColor" stroke-width="15" stroke-miterlimit="12"><path d="M19.5 96 V14 L58.5 82 V0"/></g>`,
    extra: `<circle cx="81" cy="21" r="9" fill="${node}"/>`,
  });
}

const inner = (svg) => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');

/**
 * App icon and favicon: the node mark on a navy tile (64-unit grid). `fullBleed` drops the
 * rounded corners for platforms that mask the icon themselves; `scale` sets how much of the
 * tile the mark fills.
 */
export function iconSvg({ size = 64, n = 6, fullBleed = false, scale = 0.74, id = 'icon' } = {}) {
  const s = (64 * scale) / 96;
  const offset = (64 - 96 * s) / 2;
  const tile = fullBleed
    ? `<rect width="64" height="64" fill="${COLORS.navy}"/>`
    : `<defs><radialGradient id="${id}-glow" cx="0.85" cy="0.1" r="1"><stop offset="0" stop-color="#16274D"/><stop offset="0.7" stop-color="${COLORS.navy}"/></radialGradient></defs><rect width="64" height="64" rx="14" fill="url(#${id}-glow)"/><rect x="0.5" y="0.5" width="63" height="63" rx="13.5" fill="none" stroke="${COLORS.blue}" stroke-opacity="0.35"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${tile}<g transform="translate(${f(offset)} ${f(offset)}) scale(${s.toFixed(4)})">${inner(nodeMarkSvg({ id: `${id}-n`, n }))}</g></svg>`;
}

// ---------- The N as a network: decorative line drawings (footer watermark, 404) ----------
/** Nodes in signal order on a 32-unit grid; the last one is the live node. */
export const NETWORK_NODES = [
  { x: 8, y: 24.5, r: 3.7 },
  { x: 8, y: 7.5, r: 3.7 },
  { x: 24, y: 24.5, r: 3.7 },
  { x: 24, y: 7.5, r: 4 },
];
export const NETWORK_PATH = `M${NETWORK_NODES.map((node) => `${node.x} ${node.y}`).join(' L')}`;
