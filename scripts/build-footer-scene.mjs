// Draws the lunar ridge behind the footer rover as fine lines. Run: node scripts/build-footer-scene.mjs
import { writeFileSync } from 'node:fs';

const W = 1600, H = 420, GROUND = 352;
const PAPER = '#221f1b', RIDGE = '#a59a88', LINE = '#6b6257';

let seed = 7;
const random = () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};
/** Smooth noise from a few random waves. */
function noise(waves, sharp = 0) {
  const parts = waves.map(([length, height]) => ({ k: (Math.PI * 2) / length, height, phase: random() * 7 }));
  return (x) => parts.reduce((sum, { k, height, phase }) => {
    const wave = Math.sin(x * k + phase);
    return sum + height * (sharp ? 1 - 2 * Math.abs(wave) ** sharp : wave);
  }, 0);
}
const n = (value) => +value.toFixed(1);
const line = (points) => 'M' + points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L');

const out = [];
for (let i = 0; i < 46; i++) out.push(`<circle cx="${n(random() * W)}" cy="${n(random() * 190)}" r="${n(0.6 + random() * 0.8)}" fill="${LINE}"/>`);

// Earth, shaded with curved lines on its night side.
const [ex, ey, er] = [1056, 78, 40];
const shade = [];
for (let y = -er + 3; y < er; y += 3.2) {
  const edge = Math.sqrt(er * er - y * y);
  // The lit side is a crescent, and every other line stops short of it.
  const start = -edge * 0.3 + (Math.round(y) % 2 ? 7 : 0);
  shade.push(`M${n(ex + start)} ${n(ey + y)}Q${n(ex + edge * 0.4)} ${n(ey + y + 3)} ${n(ex + edge)} ${n(ey + y)}`);
}
out.push(`<circle cx="${ex}" cy="${ey}" r="${er}" fill="${PAPER}" stroke="${RIDGE}"/><path d="${shade.join('')}" stroke="${LINE}"/>`);

/** One range of hills: a solid shape, its outline, and lines that thin out where the sun reaches. */
function range({ base, shape, gap, rows, flatten, step, color }) {
  const top = (x) => base - shape(x);
  const xs = Array.from({ length: Math.floor(W / step) + 1 }, (_, i) => i * step);
  const outline = xs.map((x) => [x, top(x)]);
  out.push(`<path d="${line(outline)}L${W} ${H}L0 ${H}Z" fill="${PAPER}"/><path d="${line(outline)}" stroke="${color}"/>`);
  const strokes = [];
  for (let row = 1; row <= rows; row++) {
    const ease = Math.exp(-row * flatten);
    const y = (x) => base - shape(x + row * 5) * ease + row * gap * (1 - ease * 0.25);
    let run = [];
    const flush = () => { if (run.length > 1) strokes.push(line(run)); run = []; };
    for (const x of xs) {
      const at = x - row * 4, slope = (top(at + 14) - top(at - 14)) / 28;
      // The sun is low on the left, so slopes that fall to the right stay dark.
      const dark = 0.34 + slope * 1.15 + Math.sin(x * 0.045 + row * 2.1) * 0.12 + Math.sin(x * 0.11 + row * 4.3) * 0.08;
      if (dark > (row % 3 === 0 ? 0.2 : row % 3 === 1 ? 0.42 : 0.62) && y(x) > top(x) + 2 && y(x) < H) run.push([x, y(x)]);
      else flush();
    }
    flush();
  }
  out.push(`<path d="${strokes.join('')}" stroke="${LINE}"/>`);
}
const far = noise([[620, 30], [270, 20], [130, 8]], 1.3), farFine = noise([[47, 2.6], [23, 1.4]]);
const near = noise([[900, 20], [390, 11], [170, 4]]), nearFine = noise([[37, 1.1]]);
range({ base: 236, shape: (x) => far(x) + farFine(x), gap: 5.2, rows: 26, flatten: 0.055, step: 5, color: RIDGE });
range({ base: 306, shape: (x) => near(x) + nearFine(x), gap: 5, rows: 14, flatten: 0.12, step: 6, color: RIDGE });

// The ground is level, so the rover can drive across it.
out.push(`<path d="M0 ${GROUND}H${W}V${H}H0Z" fill="${PAPER}"/><path d="M0 ${GROUND}H${W}" stroke="${RIDGE}"/>`);
const ground = [];
for (let row = 0; row < 7; row++) {
  const y = GROUND + 22 + row * row * 0.9 + row * 5;
  for (let x = random() * 60; x < W; x += 30 + random() * 90) {
    const length = 14 + random() * (26 + row * 12);
    ground.push(`M${n(x)} ${n(y + random() * 3)}h${n(length)}`);
    x += length;
  }
}
out.push(`<path d="${ground.join('')}" stroke="${LINE}"/>`);
for (const [x, y, r] of [[180, 392, 46], [520, 384, 22], [980, 394, 40], [1310, 383, 24], [1480, 400, 52]]) {
  const rings = [];
  for (let i = 1; i < 6; i++) rings.push(`M${n(x - r * (1 - i * 0.12))} ${n(y + i * r * 0.035)}A${n(r * (1 - i * 0.12))} ${n(r * 0.24 * (1 - i * 0.1))} 0 0 1 ${n(x + r * (0.2 - i * 0.1))} ${n(y - r * 0.2 + i * r * 0.05)}`);
  out.push(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${n(r * 0.24)}" fill="${PAPER}" stroke="${RIDGE}"/><path d="${rings.join('')}" stroke="${LINE}"/>`);
}

writeFileSync(new URL('../src/assets/footer-scene.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" fill="none" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">${out.join('')}</svg>\n`);
