import { BufferAttribute, BufferGeometry } from 'three';

/** Rings along z as [z, half width, half height, center height]. */
export type LoftRing = [number, number, number, number];

const smooth = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

/** Skins an ellipse through each ring. `from` and `to` limit it to part of the way around, in turns from the right side. */
export function loft(rings: LoftRing[], { from = 0, to = 1, grow = 0, start = 0, end = 1, around = 40, along = 56, caps = true } = {}) {
  const position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const s = (start + (end - start) * (i / along)) * (rings.length - 1);
    const k = Math.min(rings.length - 2, Math.floor(s)), t = s - k;
    const at = (n: number) => rings[Math.max(0, Math.min(rings.length - 1, n))];
    const [z, w, h, y] = [0, 1, 2, 3].map((c) => smooth(at(k - 1)[c], at(k)[c], at(k + 1)[c], at(k + 2)[c], t));
    for (let j = 0; j <= around; j++) {
      const a = (from + (to - from) * (j / around)) * Math.PI * 2;
      position.push(Math.cos(a) * Math.max(0.001, w + grow), y + Math.sin(a) * Math.max(0.001, h + grow), z);
      uv.push(z, (j / around) * (to - from) * 4);
    }
  }
  const row = around + 1;
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {
    const a = i * row + j;
    index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
  }
  if (caps && to - from === 1) for (const i of [0, along]) for (let j = 1; j < around - 1; j++) {
    const a = i * row;
    index.push(...(i ? [a, a + j, a + j + 1] : [a, a + j + 1, a + j]));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}
