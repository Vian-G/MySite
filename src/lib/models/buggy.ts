import { CanvasTexture, DoubleSide, Group, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace, TorusGeometry } from 'three';
import { approach, box, rod, type ModelFactory } from './stage';
import { loft, type LoftRing } from './loft';

// Decimeters, nose toward +z. The outline follows workshop photos rather than team CAD.
const BODY: LoftRing[] = [
  [-11, 0.15, 0.12, 3.5], [-9.6, 0.95, 0.75, 3.55], [-6, 1.95, 1.6, 3.7], [-1, 2.5, 2.05, 3.85],
  [4, 2.3, 1.75, 3.6], [8.4, 1.5, 1.05, 3.1], [11, 0.75, 0.52, 2.75], [12, 0.16, 0.14, 2.62],
];

function pattern(size: number, draw: (context: CanvasRenderingContext2D) => void, repeat: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  draw(canvas.getContext('2d')!);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.setScalar(repeat);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const createBuggy: ModelFactory = (stage) => {
  const { root, add, paint, colors } = stage;
  const weave = pattern(64, (c) => {
    c.fillStyle = '#1d1c1b'; c.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) {
      c.fillStyle = (x + y) % 4 < 2 ? '#3d3b38' : '#242321';
      c.fillRect(x * 16, y * 16, 15, 15);
    }
  }, 1.6);
  const honeycomb = pattern(96, (c) => {
    c.fillStyle = '#d8bd85'; c.fillRect(0, 0, 96, 96);
    c.strokeStyle = '#8f7040'; c.lineWidth = 5;
    const r = 32;
    for (const [x, y] of [[0, 0], [48, 48], [96, 0], [0, 96], [96, 96]]) {
      c.beginPath();
      for (let i = 0; i <= 6; i++) c.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r * 1.15);
      c.stroke();
    }
    c.beginPath(); c.moveTo(32, 0); c.lineTo(64, 0); c.moveTo(32, 96); c.lineTo(64, 96); c.moveTo(80, 48); c.lineTo(96, 48); c.moveTo(0, 48); c.lineTo(16, 48); c.stroke();
  }, 1.5);
  const carbon = new MeshStandardMaterial({ map: weave, metalness: 0.35, roughness: 0.3, side: DoubleSide });
  const nomex = new MeshStandardMaterial({ map: honeycomb, roughness: 0.85, side: DoubleSide });
  const livery = paint(colors.accent, { roughness: 0.3 });
  livery.side = DoubleSide;
  const glass = new MeshStandardMaterial({ color: '#59666b', metalness: 0.3, roughness: 0.08, transparent: true, opacity: 0.82, side: DoubleSide });

  // The pan stays put. The three shell layers lift away in order.
  add(loft(BODY, { from: 0.5, to: 1 }), carbon);
  add(loft(BODY, { from: 0.52, to: 0.98, grow: -0.12, start: 0.12, end: 0.84 }), nomex);
  const layers = [[nomex, -0.09, 'Nomex honeycomb'], [carbon, -0.16, 'Inner carbon skin']].map(([material, grow, text]) => {
    const group = new Group();
    root.add(group);
    add(loft(BODY, { from: 0, to: 0.5, grow: grow as number, start: 0.05, end: 0.95 }), material as MeshStandardMaterial, group);
    return { group, text: text as string };
  });
  const outer = new Group();
  root.add(outer);
  add(loft(BODY, { from: 0, to: 0.5 }), carbon, outer);
  add(loft(BODY, { from: 0.03, to: 0.075, grow: 0.02, start: 0.08, end: 0.93 }), livery, outer);
  add(loft(BODY, { from: 0.425, to: 0.47, grow: 0.02, start: 0.08, end: 0.93 }), livery, outer);
  add(loft(BODY, { from: 0.1, to: 0.4, grow: 0.025, start: 0.61, end: 0.77 }), glass, outer);
  const skins = [{ group: outer, text: 'Outer carbon skin' }, ...layers];

  const wheel = (parent: Group, radius = 1.15) => {
    add(new TorusGeometry(radius - 0.14, 0.15, 14, 44).rotateY(Math.PI / 2), stage.dark, parent);
    add(rod(radius - 0.2, 0.12, 'x', radius - 0.2, 40), livery, parent);
    add(rod(0.2, 0.5, 'x'), stage.metal, parent);
  };
  const rear: Group[] = [];
  for (const side of [-1, 1]) {
    const group = new Group();
    group.position.set(side * 2.75, 1.17, -5.4);
    root.add(group);
    wheel(group);
    rear.push(group);
    const arm = add(rod(0.13, 1.9), stage.metal);
    arm.position.set(side * 2.05, 1.95, -5.4);
    arm.rotation.z = side * 0.72;
  }
  add(rod(0.14, 5.2, 'x'), stage.metal).position.set(0, 1.17, -5.4);

  const pushbar = add(box(0.38, 9.4, 0.22), livery);
  pushbar.position.set(0, 8.7, -11);
  pushbar.rotation.x = -0.62;
  add(rod(0.16, 2.4, 'x'), stage.dark).position.set(0, 12.5, -13.75);

  // Steering: handles turn the fork through a pair of links.
  const fork = new Group();
  fork.position.set(0, 1.17, 6.4);
  root.add(fork);
  const front = new Group();
  fork.add(front);
  wheel(front);
  for (const side of [-1, 1]) add(box(0.14, 1.75, 0.38), stage.metal, fork).position.set(side * 0.36, 0.75, 0);
  add(box(0.9, 0.2, 0.44), stage.metal, fork).position.y = 1.6;
  add(rod(0.17, 1), stage.steel, fork).position.y = 2.05;
  add(box(1.7, 0.12, 0.26), stage.metal, fork).position.y = 2.35;
  const handles = new Group();
  handles.position.set(0, 3.5, 3.6);
  root.add(handles);
  add(rod(0.13, 0.9), stage.steel, handles).position.y = -0.3;
  add(box(2.5, 0.14, 0.24), stage.metal, handles);
  for (const side of [-1, 1]) add(rod(0.17, 0.8, 'z'), livery, handles).position.set(side * 1.25, 0.05, -0.25);
  const links = [-1, 1].map(() => add(rod(0.06, 1, 'z'), stage.steel));

  let peel = 0, steer = 0, rolling = 0;
  return {
    view: { width: 25, height: 13.4, center: 6, yaw: 0.98, pitch: 0.24 },
    labels: [
      ...skins.map(({ group, text }) => ({ text, at: (() => { const at = new Group(); at.position.set(0, 5.6, -0.5); group.add(at); return at; })(), when: () => peel > 0.55 })),
      { text: 'Steering fork', at: fork, when: () => peel > 0.55 },
    ],
    update(values, dt) {
      const still = stage.reducedMotion();
      const wanted = values.peel ? 1 : 0, angle = (Number(values.steer) * Math.PI) / 180;
      peel = still ? wanted : approach(peel, wanted, 4, dt);
      steer = still ? angle : approach(steer, angle, 9, dt);
      const lift = [6.9, 4.4, 2];
      skins.forEach(({ group }, i) => { group.position.y = peel * lift[i]; });
      fork.rotation.y = steer;
      handles.rotation.y = steer;
      links.forEach((link, i) => {
        const side = i ? 1 : -1, reach = 0.8 * side;
        const ax = Math.cos(steer) * reach, az = 3.6 - Math.sin(steer) * reach, bx = ax, bz = 6.4 - Math.sin(steer) * reach;
        link.position.set((ax + bx) / 2, 3.52, (az + bz) / 2);
        link.scale.z = Math.hypot(bx - ax, bz - az);
      });
      const roll = Boolean(values.rolling) && !still;
      rolling = roll ? rolling + dt * 3.4 : rolling;
      [front, ...rear].forEach((group) => { group.rotation.x = rolling; });
      stage.readout(`Steering ${Math.round((steer * 180) / Math.PI)}°`);
      return roll || peel !== wanted || steer !== angle;
    },
  };
};
