/**
 * Shared drawing helpers for the Christmas decorations. Everything is computed
 * at build time, so the pages ship plain SVG paths and no runtime code.
 */

const round = (n) => Math.round(n * 100) / 100;
const point = ([x, y]) => `${round(x)} ${round(y)}`;

/**
 * A six-armed snowflake as one stroked path, centred on (cx, cy).
 * `branches` lists where each arm carries a V-shaped branch, as fractions
 * of the arm's length.
 */
export function snowflakePath(radius, { cx = 0, cy = 0, branches = [0.5] } = {}) {
  let d = '';
  for (let arm = 0; arm < 6; arm += 1) {
    const angle = (Math.PI / 3) * arm - Math.PI / 2;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    // Position along the arm, plus an optional sideways offset.
    const at = (along, side = 0) => [cx + ux * along - uy * side, cy + uy * along + ux * side];

    d += `M${point(at(0))}L${point(at(radius))}`;
    for (const position of branches) {
      const base = radius * position;
      const reach = radius * 0.3;
      d += `M${point(at(base + reach, -reach))}L${point(at(base))}L${point(at(base + reach, reach))}`;
    }
  }
  return d;
}

/**
 * One tier of a fir tree: concave sides that meet at the apex and a scalloped
 * lower edge. `scallops` must be even so the shading can split it in the
 * middle. Returns the full outline, its right (shaded) half and the left edge,
 * which carries a line of frost.
 */
export function tierPaths({ cx, apex, base, halfWidth, scallops = 4, depth = 5 }) {
  const height = base - apex;
  const right = cx + halfWidth;
  const step = (halfWidth * 2) / scallops;
  const sideControl = (direction) => `${round(cx + direction * halfWidth * 0.38)} ${round(apex + height * 0.62)}`;

  const scallop = (fromX, toX) => `Q${round((fromX + toX) / 2)} ${round(base + depth)} ${round(toX)} ${round(base)}`;

  let outline = `M${round(cx)} ${round(apex)}Q${sideControl(1)} ${round(right)} ${round(base)}`;
  for (let i = 0; i < scallops; i += 1) outline += scallop(right - step * i, right - step * (i + 1));
  outline += `Q${sideControl(-1)} ${round(cx)} ${round(apex)}Z`;

  let shade = `M${round(cx)} ${round(apex)}Q${sideControl(1)} ${round(right)} ${round(base)}`;
  for (let i = 0; i < scallops / 2; i += 1) shade += scallop(right - step * i, right - step * (i + 1));
  shade += 'Z';

  const frost = `M${round(cx)} ${round(apex)}Q${sideControl(-1)} ${round(cx - halfWidth)} ${round(base)}`;

  return { outline, shade, frost };
}

/**
 * Half-width of a tier (as a fraction of its full half-width) at a height
 * given as a fraction from apex (0) to base (1), following the concave sides
 * drawn by tierPaths.
 */
export function tierWidthAt(fraction) {
  const t = (1.24 - Math.sqrt(1.5376 - 0.96 * fraction)) / 0.48;
  return 0.76 * t + 0.24 * t * t;
}

/** A five-pointed star centred on (cx, cy). */
export function starPath(cx, cy, outer, inner = outer * 0.45) {
  let d = '';
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    d += `${i === 0 ? 'M' : 'L'}${point([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r])}`;
  }
  return `${d}Z`;
}

/**
 * Small deterministic random generator (mulberry32). A fixed seed gives every
 * build the same layout, so deploys do not churn the HTML.
 */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
