import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, Group, Matrix4, MeshBasicMaterial, PointLight, Points, PointsMaterial, SphereGeometry, Vector3 } from 'three';
import { box, clamp, rod, type ModelFactory, type StageTools } from './stage';

type Point = [number, number, number];
interface Move { to: Point; speed: number; arc: boolean }

// Decimeters in the robot's base frame, copied from the generated box_weld.script.
const BOX: Move[] = [
  { to: [3, -6, 1.8], speed: 3, arc: false }, { to: [3, -6, 0.45], speed: 0.2, arc: true },
  { to: [4.5, -6, 0.45], speed: 0.2, arc: true }, { to: [4.5, -7.5, 0.45], speed: 0.2, arc: true },
  { to: [3, -7.5, 0.45], speed: 0.2, arc: true }, { to: [3, -6, 0.45], speed: 0.2, arc: true },
  { to: [3, -6, 2.6], speed: 3, arc: false },
];
// A straight pass at the 4 mm per second used in the lab's bead job, on a plate of the same length.
const BEAD: Move[] = [
  { to: [7.1, 0.5, 2], speed: 1, arc: false }, { to: [7.1, 0.5, 0.45], speed: 1, arc: false },
  { to: [7.1, -0.5, 0.45], speed: 0.04, arc: true }, { to: [7.1, -0.5, 2], speed: 1, arc: false },
];

interface Arm { base: Group; shoulder: Group; elbow: Group; wrist: Group; links: [number, number]; offset: [number, number]; drop: number }

function urArm({ add, metal, paint }: StageTools, root: Group): Arm {
  const cap = paint('#5f8fa8', { roughness: 0.45 }), shell = metal;
  add(rod(1.05, 0.5), shell, root).position.y = 0.25;
  const base = new Group();
  root.add(base);
  add(rod(0.82, 1.7), shell, base).position.y = 1.1;
  const joint = (parent: Group, radius: number, length: number, z: number) => {
    add(rod(radius, length, 'z'), shell, parent).position.z = z;
    add(rod(radius * 0.94, 0.14, 'z'), cap, parent).position.z = z + Math.sign(z || 1) * (length / 2 + 0.06);
  };
  const shoulder = new Group();
  shoulder.position.y = 1.81;
  base.add(shoulder);
  joint(shoulder, 0.82, 1.9, 0.6);
  add(rod(0.56, 5.1, 'x'), shell, shoulder).position.set(3.06, 0, 1.15);
  const elbow = new Group();
  elbow.position.x = 6.13;
  shoulder.add(elbow);
  joint(elbow, 0.68, 1.7, 0.75);
  add(rod(0.44, 4.7, 'x'), shell, elbow).position.set(2.86, 0, 0.1);
  const wrist = new Group();
  wrist.position.x = 5.72;
  elbow.add(wrist);
  joint(wrist, 0.47, 1.1, 0.1);
  add(rod(0.47, 1), shell, wrist).position.y = -0.6;
  return { base, shoulder, elbow, wrist, links: [6.13, 5.72], offset: [0, 1.81], drop: 1.2 };
}

function yaskawaArm({ add, dark, steel, paint }: StageTools, root: Group): Arm {
  const blue = paint('#2f5f9b', { roughness: 0.4 });
  add(box(3.4, 0.5, 3.4), dark, root).position.y = 0.25;
  add(rod(1.45, 1.4), blue, root).position.y = 1.1;
  const base = new Group();
  root.add(base);
  add(rod(1.5, 0.9), blue, base).position.y = 2.2;
  add(box(2.6, 2.3, 1.7), blue, base).position.set(0.7, 3.6, 0);
  const shoulder = new Group();
  shoulder.position.set(1.55, 4.5, 0);
  base.add(shoulder);
  add(rod(1.05, 2.5, 'z'), blue, shoulder);
  add(rod(0.75, 2.8, 'z'), dark, shoulder);
  add(box(6.3, 1.25, 0.62), blue, shoulder).position.set(3.05, 0, 0.95);
  const elbow = new Group();
  elbow.position.x = 6.14;
  shoulder.add(elbow);
  add(rod(0.98, 2.2, 'z'), blue, elbow);
  add(rod(0.66, 2.5, 'z'), dark, elbow);
  add(box(1.7, 1.5, 1.5), blue, elbow).position.x = -0.7;
  add(rod(0.72, 4.9, 'x', 0.46), blue, elbow).position.x = 3.2;
  const wrist = new Group();
  wrist.position.x = 6.4;
  elbow.add(wrist);
  add(rod(0.52, 1.15, 'z'), blue, wrist);
  add(rod(0.36, 0.8), steel, wrist).position.y = -0.6;
  return { base, shoulder, elbow, wrist, links: [6.14, 6.4], offset: [1.55, 4.5], drop: 1 };
}

const TORCH = 4.52;
function addTorch({ add, dark, metal, paint }: StageTools, wrist: Group, drop: number) {
  const torch = new Group();
  torch.position.y = -drop;
  wrist.add(torch);
  add(rod(0.42, 0.3), dark, torch).position.y = -0.15;
  add(rod(0.26, 2.1), dark, torch).position.y = -1.3;
  add(rod(0.16, 1.3), metal, torch).position.y = -2.9;
  add(rod(0.15, 0.95, 'y', 0.23), paint('#b26a3c', { metalness: 0.8, roughness: 0.35 }), torch).position.y = -3.9;
  add(rod(0.03, 0.2), metal, torch).position.y = -4.42;
}

export const createWeld: ModelFactory = (stage) => {
  const { root, scene, add, many } = stage;
  const cells = [
    { name: 'UR10e', build: urArm, moves: BOX, plate: [3.4, 3.4] as const, middle: [3.75, -6.75] as const, shift: -4, turn: 1.08, start: [3, -6, 3.4] as Point },
    { name: 'Yaskawa', build: yaskawaArm, moves: BEAD, plate: [0.381, 1.143] as const, middle: [7.1, 0] as const, shift: -4.6, turn: 0, start: [7.1, 0.5, 3] as Point },
  ].map(({ name, build, moves, plate, middle, shift, turn, start }) => {
    const group = new Group();
    group.position.x = shift;
    group.rotation.y = turn;
    root.add(group);
    const arm = build(stage, group);
    addTorch(stage, arm.wrist, arm.drop);
    add(box(4.6, 0.32, 4.6), stage.dark, group).position.set(middle[0], 0.17, -middle[1]);
    add(box(plate[0], 0.1, plate[1]), stage.metal, group).position.set(middle[0], 0.38, -middle[1]);
    const bead = many(new SphereGeometry(0.07, 10, 8), stage.accent, 420, group);
    bead.count = 0;
    return { name, group, arm, moves, start, bead, step: 0, at: new Vector3(...start), wait: 0, last: new Vector3(99, 0, 0) };
  });

  const sparks = 90;
  const positions = new Float32Array(sparks * 3), velocity = new Float32Array(sparks * 3), life = new Float32Array(sparks);
  const cloud = new BufferGeometry();
  cloud.setAttribute('position', new BufferAttribute(positions, 3));
  const points = new Points(cloud, new PointsMaterial({ color: '#e8672a', size: 0.11, transparent: true, depthWrite: false }));
  points.frustumCulled = false;
  scene.add(points);
  const glow = add(new SphereGeometry(0.16, 16, 12), new MeshBasicMaterial({ color: new Color(4, 3.2, 2.4), blending: AdditiveBlending, transparent: true }), scene);
  glow.castShadow = false;
  const light = new PointLight('#ffb27a', 0, 14, 1.6);
  scene.add(light);

  const goal = new Vector3(), tip = new Vector3(), matrix = new Matrix4();
  let restarts = 0;

  /** Two link arm with the torch held vertical. */
  const pose = (arm: Arm, [x, y, z]: Point) => {
    arm.base.rotation.y = Math.atan2(y, x);
    const r = Math.hypot(x, y) - arm.offset[0], h = z + TORCH + arm.drop - arm.offset[1];
    const [a, b] = arm.links, d = clamp(Math.hypot(r, h), Math.abs(a - b) + 0.01, a + b - 0.01);
    const bend = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)) - Math.PI;
    const lift = Math.atan2(h, r) + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    arm.shoulder.rotation.z = lift;
    arm.elbow.rotation.z = bend;
    arm.wrist.rotation.z = -lift - bend;
  };

  return {
    view: { width: 15.5, height: 14, center: 5.9, yaw: -0.5, pitch: 0.2 },
    update(values, dt) {
      const still = stage.reducedMotion();
      if (Number(values.restarts) !== restarts) {
        restarts = Number(values.restarts);
        cells.forEach((cell) => { cell.step = 0; cell.wait = 0; cell.at.set(...cell.start); cell.bead.count = 0; cell.last.x = 99; });
      }
      const cell = cells[values.robot === 'yaskawa' ? 1 : 0];
      cells.forEach(({ group }) => { group.visible = cell.group === group; });
      const pace = cell.name === 'UR10e' ? 5 : 3;
      const running = Boolean(values.running) && (!still || !cell.bead.count);
      let budget = running ? (still ? 1e4 : dt * pace) : 0;
      const move = cell.moves[cell.step];
      let arc = false;
      while (budget > 0) {
        const current = cell.moves[cell.step];
        if (!current) {
          if (still) break;
          cell.wait += budget / pace;
          if (cell.wait > 2.5) { cell.step = 0; cell.wait = 0; cell.bead.count = 0; cell.last.x = 99; cell.at.set(...cell.start); }
          break;
        }
        goal.set(...current.to);
        const left = cell.at.distanceTo(goal), stride = Math.min(left, current.speed * Math.min(budget, still ? 0.2 : budget));
        // Free moves play in real time, so only welding speeds up.
        cell.at.lerp(goal, left ? stride / left : 1);
        budget -= current.arc ? stride / current.speed : (stride / current.speed) * pace;
        arc = current.arc && cell.at.z < 0.5;
        if (arc && cell.at.distanceTo(cell.last) > (cell.name === 'UR10e' ? 0.06 : 0.03) && cell.bead.count < 420) {
          cell.last.copy(cell.at);
          const flat = cell.name === 'UR10e' ? 1 : 0.6;
          matrix.makeScale(flat, flat * 0.55, flat).setPosition(cell.at.x, 0.44, -cell.at.y);
          cell.bead.setMatrixAt(cell.bead.count++, matrix);
          cell.bead.instanceMatrix.needsUpdate = true;
        }
        if (left - stride < 1e-6) cell.step += 1;
      }
      pose(cell.arm, [cell.at.x, cell.at.y, cell.at.z]);
      root.updateMatrixWorld(true);
      tip.set(cell.at.x, cell.at.z, -cell.at.y).applyMatrix4(cell.group.matrixWorld);

      const burning = arc && running && !still;
      glow.visible = burning;
      glow.position.copy(tip);
      light.position.copy(tip).setY(tip.y + 0.5);
      light.intensity = burning ? 26 + Math.sin(performance.now() * 0.05) * 5 : 0;
      let alive = false;
      for (let i = 0; i < sparks; i++) {
        life[i] -= dt;
        if (life[i] <= 0 && burning && Math.random() < 0.25) {
          const a = Math.random() * Math.PI * 2, s = 0.8 + Math.random() * 2.6;
          life[i] = 0.25 + Math.random() * 0.5;
          positions.set([tip.x, tip.y, tip.z], i * 3);
          velocity.set([Math.cos(a) * s, 1.5 + Math.random() * 3.4, Math.sin(a) * s], i * 3);
        }
        if (life[i] > 0) {
          alive = true;
          velocity[i * 3 + 1] -= dt * 11;
          for (let k = 0; k < 3; k++) positions[i * 3 + k] += velocity[i * 3 + k] * dt;
          if (positions[i * 3 + 1] < 0.03) life[i] = 0;
        } else positions[i * 3 + 1] = -50;
      }
      cloud.attributes.position.needsUpdate = true;
      const active = move ?? cell.moves[cell.moves.length - 1];
      stage.readout(arc ? `Welding at ${Math.round(active.speed * 100)} mm/s, shown ${pace} times faster` : cell.step >= cell.moves.length ? 'Pass complete' : 'Moving with the torch off');
      return (running && !still) || alive;
    },
  };
};
