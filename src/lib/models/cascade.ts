import { Group, Matrix4, Path, Quaternion, Vector3, ExtrudeGeometry, Shape } from 'three';
import { approach, box, rod, type ModelFactory } from './stage';

// Inches. Proportions follow a published photo of the 2024 robot.
const RAIL = 21;
const TRAVEL = 17;
const BASE = 18;

function channel(length: number) {
  const shape = new Shape();
  shape.moveTo(-length / 2, -1).lineTo(length / 2, -1).lineTo(length / 2, 1).lineTo(-length / 2, 1);
  for (let x = -length / 2 + 1; x < length / 2 - 0.4; x += 1.15) {
    const hole = new Path();
    hole.absarc(x, 0, 0.36, 0, Math.PI * 2);
    shape.holes.push(hole);
  }
  return new ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false, curveSegments: 8 });
}

export const createCascade: ModelFactory = (stage) => {
  const { root, add, many, paint } = stage;
  const robot = new Group();
  root.add(robot);
  const black = stage.dark;

  for (const side of [-1, 1]) {
    add(channel(BASE), stage.metal, robot).position.set(0, 2.1, side * (BASE / 2));
    add(channel(BASE).rotateY(Math.PI / 2), stage.metal, robot).position.set(side * (BASE / 2), 2.1, 0);
    add(box(BASE, 0.12, 1.4), stage.metal, robot).position.set(0, 3.1, side * (BASE / 2 - 0.7));
    add(box(1.4, 0.12, BASE), stage.metal, robot).position.set(side * (BASE / 2 - 0.7), 3.1, 0);
  }
  add(box(6, 2, 4), black, robot).position.set(4, 3.4, 3.5);
  add(box(3.4, 1.4, 5), stage.accent, robot).position.set(4.4, 3.2, -4);

  const wheels: Group[] = [];
  const spin = new Quaternion(), matrix = new Matrix4(), at = new Vector3(), one = new Vector3(1, 1, 1);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const mount = new Group();
    mount.position.set(sx * 6.7, 1.95, sz * 6.7);
    mount.rotation.y = -Math.atan2(sz, sx);
    robot.add(mount);
    const wheel = new Group();
    mount.add(wheel);
    add(rod(1.4, 0.9, 'x'), black, wheel);
    add(rod(0.35, 2.6, 'x'), stage.steel, wheel);
    const rollers = many(rod(0.36, 1.05, 'z', 0.36, 12), paint('#e9e4d8'), 16, wheel);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      spin.setFromAxisAngle(new Vector3(1, 0, 0), a);
      rollers.setMatrixAt(i, matrix.compose(at.set(i % 2 ? 0.24 : -0.24, Math.cos(a) * 1.58, Math.sin(a) * 1.58), spin, one));
    }
    wheels.push(wheel);
  }

  // Two masts, three nested rails each. Every stage rises by the same amount as the one below it.
  const slot = (parent: Group, x: number, z: number) => {
    add(box(0.8, RAIL, 0.8), stage.metal, parent).position.set(x, RAIL / 2, z);
    for (const s of [-1, 1]) add(box(0.12, RAIL, 0.2), stage.steel, parent).position.set(x + s * 0.38, RAIL / 2, z);
  };
  const stages = [0, 1, 2].map((level) => {
    const group = new Group();
    robot.add(group);
    for (const z of [-3.6, 3.6]) {
      slot(group, -5.6 + level * 0.95, z);
      if (level) add(box(1.5, 1.7, 1.15), black, group).position.set(-5.6 + level * 0.95 - 0.4, 0.9, z);
      if (level < 2) add(box(1.3, 1.4, 1.15), black, group).position.set(-5.6 + level * 0.95 + 0.2, RAIL - 0.6, z);
    }
    return group;
  });
  const carriage = new Group();
  robot.add(carriage);
  const panel = paint('#f4f1ea', { roughness: 0.5 });
  add(box(11, 0.8, 0.8), stage.metal, carriage).position.set(2, 0.4, -4.4);
  add(box(11, 0.8, 0.8), stage.metal, carriage).position.set(2, 0.4, 4.4);
  add(box(0.25, 15, 9.6), panel, carriage).position.set(-2.4, 8.3, 0);
  for (const side of [-1, 1]) add(box(10.4, 15, 0.25), panel, carriage).position.set(2.7, 8.3, side * 4.8);
  add(box(10.4, 0.25, 9.6), panel, carriage).position.set(2.7, 0.95, 0);
  // Team colors on both sides.
  for (const side of [-1, 1]) {
    ['#2f7a4d', '#ffffff', '#24211d'].forEach((color, i) => add(box(3.6, 0.9, 0.06), paint(color), carriage).position.set(3.6, 9.6 - i * 0.9, side * 4.96));
    add(box(1.2, 2.7, 0.06), paint('#b3322c'), carriage).position.set(1.2, 8.7, side * 4.96);
  }
  const flap = new Group();
  flap.position.set(7.9, 1.2, 0);
  carriage.add(flap);
  add(box(0.25, 7, 9.2), panel, flap).position.y = 3.5;
  add(box(0.4, 0.5, 9.4), stage.accent, flap).position.y = 7;

  // A six foot reference, so the scale is clear.
  const ruler = new Group();
  ruler.position.set(-15, 0, -5);
  root.add(ruler);
  for (let foot = 0; foot < 6; foot++) add(box(0.8, 11.8, 0.8), foot % 2 ? stage.dark : stage.accent, ruler).position.y = foot * 12 + 6;
  const top = new Group();
  top.position.y = 72;
  ruler.add(top);

  let lift = 0, open = 0, heading = 0;
  return {
    view: { width: 46, height: 80, center: 36.5, yaw: -0.62, pitch: 0.13 },
    labels: [{ text: '6 feet', at: top }],
    update(values, dt) {
      const still = stage.reducedMotion();
      const target = Number(values.lift), door = values.open ? 1 : 0;
      lift = still ? target : approach(lift, target, 5, dt);
      open = still ? door : approach(open, door, 7, dt);
      const drive = Boolean(values.spin) && !still;
      if (drive) {
        heading += dt * 0.7;
        wheels.forEach((wheel) => { wheel.rotation.x += dt * 4; });
      }
      robot.rotation.y = heading;
      stages.forEach((group, level) => { group.position.y = 3.2 + level * (0.5 + lift * TRAVEL); });
      carriage.position.y = 4.4 + lift * (TRAVEL * 2 + 16.6);
      flap.rotation.z = 0.12 - open * 1.75;
      stage.readout(`Top of the box: ${((carriage.position.y + 15.8) / 12).toFixed(1)} ft`);
      return drive || lift !== target || open !== door;
    },
  };
};
