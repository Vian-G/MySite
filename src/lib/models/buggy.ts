import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, Group, MeshPhysicalMaterial, MeshStandardMaterial,
  RepeatWrapping, SphereGeometry, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { approach, box, rod, type ModelFactory } from './stage';

// Decimeters above the road, nose toward +z. Heights are read from a side photo of a SPIRIT buggy,
// scaled by its wheel. Widths are estimated. Rows are [z, half width, top, seam, bottom].
const BODY = [
  [-10.35, 0.05, 1.74, 1.68, 1.6], [-10.1, 0.32, 1.98, 1.68, 1.37], [-8.4, 0.8, 2.72, 1.88, 1.18], [-6.2, 1.2, 3, 1.88, 0.98],
  [-4.8, 1.5, 3.15, 1.85, 0.82], [-2.4, 1.9, 3.38, 1.8, 0.71], [0, 2.15, 3.6, 1.75, 0.65], [2.4, 2.3, 3.68, 1.68, 0.6],
  [4.4, 2.3, 3.64, 1.6, 0.52], [6.2, 2.1, 3.38, 1.5, 0.42], [7.2, 1.8, 2.72, 1.36, 0.32], [8.4, 1.35, 1.95, 1.12, 0.26],
  [9.5, 0.78, 1.24, 1, 0.42], [10, 0.3, 0.98, 0.9, 0.66], [10.12, 0.04, 0.88, 0.86, 0.82],
];
const TAIL = -10.35, NOSE = 10.12, HATCH = -3, LIP = 6.2, LIP_SLANT = 0.7;

function section(z: number) {
  let i = 0;
  while (i < BODY.length - 2 && z > BODY[i + 1][0]) i++;
  const slope = (n: number, c: number) => {
    const a = BODY[Math.max(0, n - 1)], b = BODY[Math.min(BODY.length - 1, n + 1)];
    return (b[c] - a[c]) / (b[0] - a[0]);
  };
  const span = BODY[i + 1][0] - BODY[i][0], t = Math.min(1, Math.max(0, (z - BODY[i][0]) / span));
  return [1, 2, 3, 4].map((c) => {
    const a = BODY[i][c], b = BODY[i + 1][c];
    return a * (2 * t ** 3 - 3 * t * t + 1) + slope(i, c) * span * (t ** 3 - 2 * t * t + t)
      + b * (3 * t * t - 2 * t ** 3) + slope(i + 1, c) * span * (t ** 3 - t * t);
  });
}

/** Skins the upper or lower half of the body. A slant pulls the seam ahead of the crown to match the hatch opening. */
function skin(upper: boolean, from: number, to: number, { grow = 0, slantFrom = 0, slantTo = 0 } = {}) {
  const along = 72, around = 36, position: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i <= along; i++) for (let j = 0; j <= around; j++) {
    const a = (j / around) * Math.PI, s = Math.sin(a);
    const start = from + slantFrom * (1 - s), z = start + (to + slantTo * (1 - s) - start) * (i / along);
    const [w, top, seam, bottom] = section(z);
    const rise = Math.max(0.01, (upper ? top - seam : seam - bottom) + grow);
    position.push(Math.cos(a) * Math.max(0.01, w + grow), seam + (upper ? s : -s) * rise, z);
    uv.push((z - TAIL) / (NOSE - TAIL), j / around);
  }
  for (let i = 0; i < along; i++) for (let j = 0; j < around; j++) {
    const a = i * (around + 1) + j, b = a + around + 1;
    index.push(...(upper ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b]));
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function texture(width: number, height: number, draw: (context: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const map = new CanvasTexture(canvas);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 16;
  return map;
}

function twill(c: CanvasRenderingContext2D, width: number, height: number) {
  const tile = document.createElement('canvas'), cell = 9;
  tile.width = tile.height = cell * 4;
  const t = tile.getContext('2d')!;
  for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
    t.fillStyle = (x + y) % 4 < 2 ? '#25231f' : '#100f0e';
    t.fillRect(x * cell, y * cell, cell, cell);
  }
  c.fillStyle = c.createPattern(tile, 'repeat')!;
  c.fillRect(0, 0, width, height);
}

export const createBuggy: ModelFactory = (stage) => {
  const { root, add, paint, colors } = stage;
  const accent = `#${colors.accent.getHexString()}`;
  const car = new Group();
  car.position.z = 0.1;
  root.add(car);

  const W = 4096, H = 1024;
  const livery = texture(W, H, (c) => {
    twill(c, W, H);
    // Each side gets the same stripes. x runs tail to nose and y runs from one seam over the crown to the other.
    for (const flip of [false, true]) {
      c.save();
      if (flip) { c.translate(0, H); c.scale(1, -1); }
      c.fillStyle = 'rgba(214, 204, 188, 0.5)';
      for (const [x, y, length, thick] of [[0.1, 0.17, 0.34, 9], [0.2, 0.25, 0.4, 12], [0.13, 0.34, 0.3, 9], [0.34, 0.4, 0.42, 10], [0.42, 0.12, 0.26, 9]]) {
        c.beginPath();
        c.moveTo(x * W, y * H);
        c.lineTo((x + length * 0.35) * W, y * H - thick);
        c.lineTo((x + length) * W, y * H);
        c.lineTo((x + length * 0.35) * W, y * H + thick);
        c.fill();
      }
      c.strokeStyle = accent;
      c.lineJoin = 'round';
      for (const [width, points] of [
        [46, [[0, 0.03], [1, 0.03]]],
        [34, [[0.02, 0.27], [0.3, 0.3], [0.62, 0.32], [0.79, 0.27]]],
        [34, [[0.23, 0.04], [0.44, 0.17], [0.62, 0.32]]],
        [30, [[0.5, 0.04], [0.64, 0.17], [0.84, 0.17]]],
      ] as [number, [number, number][]][]) {
        c.lineWidth = width;
        c.beginPath();
        points.forEach(([x, y]) => c.lineTo(x * W, y * H));
        c.stroke();
      }
      c.restore();
    }
  });
  const weave = texture(W, H, (c) => twill(c, W, H));
  const comb = texture(96, 56, (c) => {
    c.fillStyle = '#dcc08a';
    c.fillRect(0, 0, 96, 56);
    c.strokeStyle = '#8f7040';
    c.lineWidth = 5;
    for (const [x, y] of [[0, 0], [96, 0], [48, 28], [0, 56], [96, 56]]) {
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(x + Math.cos((i * Math.PI) / 3) * 32, y + Math.sin((i * Math.PI) / 3) * 32);
      c.stroke();
    }
  });
  comb.repeat.set(52, 24);
  const gloss = { metalness: 0.15, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12, side: DoubleSide };
  const painted = new MeshPhysicalMaterial({ map: livery, ...gloss });
  const carbon = new MeshPhysicalMaterial({ map: weave, ...gloss });
  const nomex = new MeshStandardMaterial({ map: comb, roughness: 0.9, side: DoubleSide });
  const trim = paint(colors.accent, { roughness: 0.32 });
  const glass = new MeshPhysicalMaterial({ color: '#dfe8ea', roughness: 0.05, transparent: true, opacity: 0.26, clearcoat: 1, side: DoubleSide, depthWrite: false });

  // The pan, tail, and pushbar stay put. The hatch lifts away as three layers.
  add(skin(false, TAIL, NOSE), carbon, car);
  add(skin(true, TAIL, HATCH), painted, car);
  add(box(2, 0.16, 6.8), paint('#2b2927', { roughness: 0.95 }), car).position.set(0, 1.12, 1.8);
  const rim = [-1, 1].flatMap((side) => {
    const points = Array.from({ length: 22 }, (_, i) => {
      const z = LIP + LIP_SLANT + ((NOSE - LIP - LIP_SLANT) * i) / 21, [w, , seam] = section(z);
      return new Vector3(side * w, seam, z);
    });
    return side < 0 ? points : points.reverse().slice(1);
  });
  add(new TubeGeometry(new CatmullRomCurve3(rim), 80, 0.07, 8), trim, car);

  const skins = [
    { material: painted, grow: 0, text: 'Outer carbon skin', lift: 5.6 },
    { material: nomex, grow: -0.08, text: 'Nomex honeycomb', lift: 3.7 },
    { material: carbon, grow: -0.16, text: 'Inner carbon skin', lift: 1.8 },
  ].map(({ material, grow, text, lift }) => {
    const group = new Group();
    car.add(group);
    add(skin(true, HATCH, LIP, { grow, slantTo: LIP_SLANT }), material, group);
    const at = new Group();
    at.position.set(0, 3.5, 2);
    group.add(at);
    return { group, text, lift, at };
  });
  const windshield = add(skin(true, LIP, NOSE, { slantFrom: LIP_SLANT }), glass, skins[0].group);
  windshield.castShadow = false;

  const wheel = (parent: Group, radius: number) => {
    add(new TorusGeometry(radius - 0.07, 0.075, 14, 56).rotateY(Math.PI / 2), stage.dark, parent);
    add(rod(radius - 0.1, 0.13, 'x', radius - 0.1, 56), trim, parent);
    add(rod(0.17, 0.24, 'x'), stage.metal, parent);
    add(rod(0.07, 0.34, 'x'), stage.steel, parent);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      add(rod(0.035, 0.17, 'x', 0.035, 10), stage.dark, parent).position.set(0, Math.cos(a) * 0.3, Math.sin(a) * 0.3);
    }
  };
  const rear = [-1, 1].map((side) => {
    const group = new Group();
    group.position.set(side * 1.52, 0.9, -6.2);
    car.add(group);
    wheel(group, 0.9);
    return group;
  });
  add(rod(0.1, 3, 'x'), stage.steel, car).position.set(0, 0.9, -6.2);
  add(new SphereGeometry(1, 28, 18).scale(0.85, 0.32, 0.7), carbon, car).position.set(0, 1, -6.2);

  const bar = new Group();
  bar.position.set(0, 2.95, -4.7);
  bar.rotation.x = -0.654;
  car.add(bar);
  add(rod(0.36, 7.9, 'y', 0.25).scale(0.6, 1, 1), carbon, bar).position.y = 3.95;
  add(rod(0.255, 1.9, 'y', 0.24).scale(0.62, 1, 1.02), trim, bar).position.y = 8.8;
  add(box(2.3, 0.16, 0.5), trim, bar).position.set(0, 9.75, -0.08);
  for (const side of [-1, 1]) add(rod(0.13, 0.9, 'x'), stage.dark, bar).position.set(side * 0.72, 9.88, -0.08);
  add(new SphereGeometry(1, 28, 18).scale(0.42, 0.42, 1.15), painted, car).position.set(0, 3.12, -4.8);

  // The driver lies head first and turns the front wheel directly with two grips.
  const fork = new Group();
  fork.position.set(0, 0.86, 8.3);
  car.add(fork);
  const front = new Group();
  fork.add(front);
  wheel(front, 0.86);
  for (const side of [-1, 1]) {
    add(box(0.1, 0.26, 1.5), stage.metal, fork).position.set(side * 0.26, 0, -0.6);
    add(rod(0.11, 0.85), trim, fork).position.set(side * 0.75, 0.55, -1.3);
  }
  add(box(1.75, 0.14, 0.26), stage.metal, fork).position.set(0, 0.06, -1.3);

  let peel = 0, steer = 0, rolling = 0, slide = 0;
  return {
    view: { width: 21.5, height: 11.6, center: 4.8, yaw: 1.12, pitch: 0.2 },
    labels: [
      ...skins.map(({ text, at }) => ({ text, at, when: () => peel > 0.55 })),
      { text: 'Front wheel and grips', at: fork, when: () => peel > 0.55 },
    ],
    update(values, dt) {
      const still = stage.reducedMotion();
      const wanted = values.peel ? 1 : 0, angle = (Number(values.steer) * Math.PI) / 180;
      peel = still ? wanted : approach(peel, wanted, 4, dt);
      steer = still ? angle : approach(steer, angle, 9, dt);
      skins.forEach(({ group, lift }) => { group.position.y = peel * lift; });
      // The inner layers only show once the hatch opens, so they never flicker through the outer skin.
      skins.slice(1).forEach(({ group }) => { group.visible = peel > 0.02; });
      fork.rotation.y = steer;
      const roll = Boolean(values.rolling) && !still;
      if (roll) rolling += dt * 3.4;
      // The wheels also cover the ground the buggy crosses as it arrives.
      rolling += (stage.slide() - slide) / 0.9;
      slide = stage.slide();
      [front, ...rear].forEach((group) => { group.rotation.x = rolling; });
      stage.readout(`Steering ${Math.round((steer * 180) / Math.PI)}°`);
      return roll || peel !== wanted || steer !== angle;
    },
  };
};
