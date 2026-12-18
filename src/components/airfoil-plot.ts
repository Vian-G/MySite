import { AirfoilFlow, FLOW_CHORD, FLOW_HEIGHT, FLOW_PIVOT, FLOW_SPEED, FLOW_WIDTH, halfThickness } from '@/lib/airfoil-flow';

export type Field = 'Speed' | 'Pressure';
export const scale = 8;
export const plotHeight = 88;
const top = (FLOW_HEIGHT - plotHeight) / 2;
export const cellAt = (x: number, y: number) =>
  Math.min(FLOW_HEIGHT - 1, Math.floor(top + y * plotHeight)) * FLOW_WIDTH +
  Math.min(FLOW_WIDTH - 1, Math.floor(x * FLOW_WIDTH));

export const speed = (flow: AirfoilFlow, i: number) => Math.hypot(flow.u[i], flow.v[i]) / FLOW_SPEED;
// D2Q9 lattice pressure is density / 3. Reference density is one at the inlet.
export const cp = (flow: AirfoilFlow, i: number) => 2 * (flow.density[i] - 1) / (3 * FLOW_SPEED ** 2);

export const palettes = {
  Speed: ['#f4f9fb', '#c0dfef', '#74b3d6', '#307ca8', '#0c3659'],
  Pressure: ['#fff6eb', '#fad4b8', '#e89b72', '#bd5b33', '#662911'],
};

function colorTable(colors: string[]) {
  const stops = colors.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
  return Array.from({ length: 257 }, (_, i) => {
    const k = Math.min(3, Math.floor(i / 64));
    const t = i / 64 - k;
    return stops[k].map((a, c) => Math.round(a + (stops[k + 1][c] - a) * t * t * (3 - 2 * t)));
  });
}
const tables = { Speed: colorTable(palettes.Speed), Pressure: colorTable(palettes.Pressure) };

export function createPlot(flow: AirfoilFlow) {
  const buffer = document.createElement('canvas');
  buffer.width = FLOW_WIDTH;
  buffer.height = FLOW_HEIGHT;
  const fieldContext = buffer.getContext('2d')!;
  const pixels = fieldContext.createImageData(FLOW_WIDTH, FLOW_HEIGHT);
  const foil = new Path2D();
  for (let n = 0; n <= 400; n++) {
    const s = (1 - Math.cos(n * Math.PI / 200)) / 2;
    foil.lineTo((s - 0.25) * FLOW_CHORD, (n <= 200 ? -1 : 1) * halfThickness(s));
  }
  foil.closePath();

  return (canvas: HTMLCanvasElement, field: Field, lines: boolean) => {
    const ctx = canvas.getContext('2d')!;
    const table = tables[field];
    for (let i = 0; i < flow.solid.length; i++) {
      const fraction = field === 'Speed' ? speed(flow, i) / 1.6 : (cp(flow, i) + 1) / 2;
      const color = table[Math.max(0, Math.min(256, Math.round(fraction * 256)))];
      pixels.data[i * 4] = color[0];
      pixels.data[i * 4 + 1] = color[1];
      pixels.data[i * 4 + 2] = color[2];
      pixels.data[i * 4 + 3] = 255;
    }
    fieldContext.putImageData(pixels, 0, 0);
    ctx.setTransform(scale, 0, 0, scale, 0, -top * scale);
    ctx.drawImage(buffer, 0, 0);
    ctx.translate(0.5, 0.5);
    const mid = (FLOW_HEIGHT - 1) / 2;
    ctx.beginPath();
    for (let x = FLOW_PIVOT - FLOW_CHORD / 4; x < FLOW_WIDTH; x += FLOW_CHORD / 4) {
      ctx.moveTo(x, top); ctx.lineTo(x, top + plotHeight);
    }
    ctx.moveTo(0, mid); ctx.lineTo(FLOW_WIDTH, mid);
    ctx.lineWidth = 0.18;
    ctx.strokeStyle = 'rgba(16, 43, 61, .28)';
    ctx.stroke();

    if (lines) {
      ctx.beginPath();
      for (let seed = top - 2; seed < top + plotHeight + 3; seed += 3.5) {
        let x = 0, y = seed;
        ctx.moveTo(x, y);
        for (let n = 0; n < 320; n++) {
          if (x < 0 || x >= FLOW_WIDTH - 1 || y < 0 || y >= FLOW_HEIGHT - 1) break;
          const ix = Math.floor(x), iy = Math.floor(y);
          const i = iy * FLOW_WIDTH + ix, j = i + FLOW_WIDTH;
          const a = x - ix, b = y - iy;
          const sample = (v: Float64Array) =>
            (1 - b) * ((1 - a) * v[i] + a * v[i + 1]) + b * ((1 - a) * v[j] + a * v[j + 1]);
          const u = sample(flow.u), v = sample(flow.v);
          const magnitude = Math.hypot(u, v);
          if (magnitude < 0.001 || flow.solid[Math.round(y) * FLOW_WIDTH + Math.round(x)]) break;
          x += 0.8 * u / magnitude;
          y += 0.8 * v / magnitude;
          ctx.lineTo(x, y);
        }
      }
      ctx.strokeStyle = 'rgba(12, 34, 47, .48)';
      ctx.lineWidth = 0.19;
      ctx.stroke();
      ctx.setLineDash([2, 10]);
      ctx.lineDashOffset = -flow.steps * FLOW_SPEED;
      ctx.strokeStyle = 'rgba(255,255,255,.92)';
      ctx.lineWidth = 0.34;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.translate(FLOW_PIVOT, mid);
    ctx.rotate(flow.pitch * Math.PI / 180);
    ctx.fillStyle = '#172432';
    ctx.fill(foil);
    ctx.strokeStyle = '#fff9e9';
    ctx.lineWidth = 0.32;
    ctx.stroke(foil);
    ctx.beginPath();
    ctx.moveTo(-FLOW_CHORD / 4, 0); ctx.lineTo(3 * FLOW_CHORD / 4, 0);
    ctx.lineWidth = 0.16;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 0.83, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffb578';
    ctx.fill();
    canvas.dataset.steps = String(flow.steps);
  };
}
