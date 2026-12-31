import { ExtrudeGeometry, Group, Matrix4, Path, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { approach, box, clamp, rod, type ModelFactory } from './stage';

// Inches. Proportions follow a published photo of the 2024 robot.
const RAIL = 21;
const TRAVEL = 17;
const BASE = 18;
const WHEEL = 1.95;
const BALL = 3.2;
/** Where the balls rest inside the box. The top one shows above the rim. */
const SLOTS: [number, number, number][] = [[1.2, 4.3, -1.3], [4.4, 9.1, 1.3], [1.2, 13.9, -1.3]];
const GRAVITY = 260;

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

  const wheels: { group: Group; x: number; z: number; angle: number }[] = [];
  const spin = new Quaternion(), matrix = new Matrix4(), at = new Vector3(), one = new Vector3(1, 1, 1);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const mount = new Group(), angle = Math.atan2(sz, sx);
    mount.position.set(sx * 6.7, WHEEL, sz * 6.7);
    mount.rotation.y = -angle;
    robot.add(mount);
    add(rod(0.75, 3, 'x'), black, mount).position.x = -2.6;
    add(rod(0.8, 0.5, 'x'), stage.steel, mount).position.x = -1.1;
    const wheel = new Group();
    mount.add(wheel);
    add(rod(1.4, 0.9, 'x'), black, wheel);
    add(rod(0.35, 2.6, 'x'), stage.steel, wheel);
    for (let i = 0; i < 3; i++) add(box(1, 0.3, 2.3), stage.accent, wheel).rotation.x = (i / 3) * Math.PI;
    const rollers = many(rod(0.36, 1.05, 'z', 0.36, 12), paint('#e9e4d8'), 16, wheel);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      spin.setFromAxisAngle(new Vector3(1, 0, 0), a);
      rollers.setMatrixAt(i, matrix.compose(at.set(i % 2 ? 0.24 : -0.24, Math.cos(a) * 1.58, Math.sin(a) * 1.58), spin, one));
    }
    wheels.push({ group: wheel, x: sx * 6.7, z: sz * 6.7, angle });
  }

  // Two masts, three nested rails each. Every stage rises by the same amount as the one below it.
  const mast = new Group();
  robot.add(mast);
  const slot = (parent: Group, x: number, z: number) => {
    add(box(0.8, RAIL, 0.8), stage.metal, parent).position.set(x, RAIL / 2, z);
    for (const s of [-1, 1]) add(box(0.12, RAIL, 0.2), stage.steel, parent).position.set(x + s * 0.38, RAIL / 2, z);
  };
  const pulleys: Group[] = [];
  const stages = [0, 1, 2].map((level) => {
    const group = new Group();
    mast.add(group);
    for (const z of [-3.6, 3.6]) {
      const x = -5.6 + level * 0.95;
      slot(group, x, z);
      if (level) add(box(1.5, 1.7, 1.15), black, group).position.set(x - 0.4, 0.9, z);
      if (level === 2) continue;
      add(box(1.3, 1.4, 1.15), black, group).position.set(x + 0.2, RAIL - 0.6, z);
      const pulley = new Group();
      pulley.position.set(x + 0.45, RAIL + 0.1, z + Math.sign(z) * 0.85);
      group.add(pulley);
      add(rod(0.8, 0.35, 'z'), stage.steel, pulley);
      add(box(1.3, 0.24, 0.4), stage.accent, pulley);
      pulleys.push(pulley);
    }
    return group;
  });
  // Each cord runs over the top of one stage and pulls up the foot of the next.
  const cords = [0, 1].flatMap((level) => [-3.6, 3.6].map((z) => {
    const cord = add(rod(0.11, 1, 'y', 0.11, 8), stage.accent, mast);
    cord.position.set(-5.6 + level * 0.95 + 1.2, 0, z + Math.sign(z) * 0.85);
    return { cord, level };
  }));

  const carriage = new Group();
  mast.add(carriage);
  const panel = paint('#f4f1ea', { roughness: 0.5 });
  add(box(11, 0.8, 0.8), stage.metal, carriage).position.set(2, 0.4, -4.4);
  add(box(11, 0.8, 0.8), stage.metal, carriage).position.set(2, 0.4, 4.4);
  add(box(0.25, 15, 9.6), panel, carriage).position.set(-2.4, 8.3, 0);
  for (const side of [-1, 1]) {
    add(box(10.4, 15, 0.25), panel, carriage).position.set(2.7, 8.3, side * 4.8);
    add(box(10.6, 0.4, 0.5), stage.metal, carriage).position.set(2.7, 15.9, side * 4.8);
  }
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

  // The colors match the 2024 game balls in the team photo.
  const balls = ['#5fae35', '#2f95b5', '#e6931f'].map((color, index) => {
    const group = new Group();
    group.position.set(...SLOTS[index]);
    carriage.add(group);
    add(new SphereGeometry(BALL, 36, 24), paint(color, { roughness: 0.55 }), group);
    add(new TorusGeometry(BALL, 0.07, 8, 48).rotateY(0.6), paint('#f4f1ea'), group);
    return { group, out: false, speed: new Vector3() };
  });

  // A six foot reference, so the scale is clear.
  const ruler = new Group();
  ruler.position.set(-15, 0, -5);
  root.add(ruler);
  for (let foot = 0; foot < 6; foot++) add(box(0.8, 11.8, 0.8), foot % 2 ? stage.dark : stage.accent, ruler).position.y = foot * 12 + 6;
  const top = new Group();
  top.position.y = 72;
  ruler.add(top);

  const view = { width: 46, height: 50, center: 21, yaw: -0.62, pitch: 0.13 };
  let lift = 0, climb = 0, open = 0, near = 1;
  let heading = 0, phase = 0, reach = 0, released = 0, wait = 0;
  let sway = 0, swayRate = 0, slide = 0, before = 0;
  const place = new Vector3();

  /** Moves a ball that has left its slot. Returns whether it is still moving. */
  function roll(ball: typeof balls[number], dt: number) {
    const { position, rotation } = ball.group, { speed } = ball;
    const floor = position.x < 7.9 ? carriage.position.y + 1.08 : position.x < 14.9 ? carriage.position.y + 1.2 - (position.x - 7.9) * 0.06 : 0;
    if (floor) speed.x = approach(speed.x, 13, 4, dt);
    speed.y -= GRAVITY * dt;
    // The side walls keep a ball straight until it clears the gate.
    const z = position.z;
    position.addScaledVector(speed, dt);
    if (floor) position.z = z;
    if (position.y <= floor + BALL) {
      position.y = floor + BALL;
      speed.y = !floor && speed.y < -24 ? -speed.y * 0.56 : 0;
      if (!floor) { const drag = Math.exp(-dt * 1.9); speed.x *= drag; speed.z *= drag; }
    }
    rotation.z -= (speed.x / BALL) * dt;
    return Math.abs(speed.x) + Math.abs(speed.y) > 0.3;
  }

  return {
    view,
    labels: [{ text: '6 feet', at: top, when: () => near < 0.15 }],
    update(values, dt) {
      const still = stage.reducedMotion();
      const target = Number(values.lift), door = values.open ? 1 : 0, close = values.close && !still ? 1 : 0;
      const driving = Boolean(values.drive) && !still;
      let busy = false;

      // The lift speeds up and slows down like a motor instead of jumping to its height.
      if (still || !dt) { if (still) { lift = target; climb = 0; } } else {
        climb += (64 * (target - lift) - 16 * climb) * dt;
        lift = clamp(lift + climb * dt, 0, 1);
        if (Math.abs(target - lift) < 2e-4 && Math.abs(climb) < 2e-3) { lift = target; climb = 0; }
      }
      open = still ? door : approach(open, door, 7, dt);
      near = still ? close : approach(near, close, 3.2, dt);
      view.height = 80 - near * 30;
      view.center = 36.5 - near * 15.5;
      ruler.visible = near < 0.98;
      ruler.scale.y = Math.max(0.001, 1 - near);

      // A figure eight that shows the base sliding and turning at once, then a return to the start.
      const full = Math.PI * 2;
      reach = still ? 0 : approach(reach, driving ? 1 : 0, 2.4, dt);
      if (driving) { phase += dt * 1.1; heading += dt * 0.6; } else heading = still ? 0 : approach(heading, Math.round(heading / full) * full, 2.4, dt);
      const lastX = place.x, lastZ = place.z, turned = heading - robot.rotation.y;
      place.set(Math.sin(phase) * 6.5 * reach, 0, Math.sin(phase * 2) * 4 * reach);
      robot.position.copy(place);
      robot.rotation.y = heading;

      // Each wheel turns by the ground it covers along its own direction, so none of them skid.
      const arrive = stage.slide() - slide;
      slide += arrive;
      const world = root.rotation.y + heading;
      const dx = place.x - lastX, dz = place.z - lastZ;
      const moveX = dx * Math.cos(heading) - dz * Math.sin(heading) + arrive * Math.cos(world);
      const moveZ = dx * Math.sin(heading) + dz * Math.cos(heading) + arrive * Math.sin(world);
      for (const { group, x, z, angle } of wheels) {
        const along = -Math.sin(angle) * (moveX + turned * z) + Math.cos(angle) * (moveZ - turned * x);
        group.rotation.x += along / WHEEL;
      }

      // A tall lift rocks a little when the base speeds up or stops.
      if (dt && !still) {
        const speed = moveX / dt, push = clamp((speed - before) / dt, -300, 300);
        before = speed;
        swayRate += (-150 * sway - 3.6 * swayRate + push * 0.004 * (0.3 + lift)) * dt;
        sway = clamp(sway + swayRate * dt, -0.05, 0.05);
        if (Math.abs(sway) + Math.abs(swayRate) < 1e-3) sway = swayRate = 0; else busy = true;
      } else sway = 0;
      mast.rotation.z = sway;

      stages.forEach((group, level) => { group.position.y = 3.2 + level * (0.5 + lift * TRAVEL); });
      carriage.position.y = 4.4 + lift * (TRAVEL * 2 + 16.6);
      pulleys.forEach((pulley) => { pulley.rotation.z = -lift * TRAVEL / 0.8; });
      cords.forEach(({ cord, level }) => {
        const high = stages[level].position.y + RAIL, low = stages[level + 1].position.y + 1;
        cord.scale.y = Math.max(0.01, high - low);
        cord.position.y = (high + low) / 2;
      });
      flap.rotation.z = 0.12 - open * 1.75;

      // One ball leaves at a time and the rest settle into its place.
      if (door && !still) {
        if (open > 0.85 && lift > 0.6 && released < balls.length) {
          busy = true;
          wait -= dt;
          if (wait <= 0) {
            const ball = balls[released++];
            ball.out = true;
            ball.speed.set(4, 0, [6, -9, 0][released - 1]);
            robot.attach(ball.group);
            wait = 0.75;
          }
        }
      } else {
        wait = 0.15;
        for (const ball of balls) {
          if (!ball.out) continue;
          busy = true;
          ball.group.scale.setScalar(Math.max(0.001, approach(ball.group.scale.x, 0, 9, dt || 1)));
          if (ball.group.scale.x > 0.03 && !still) continue;
          ball.out = false;
          released--;
          carriage.add(ball.group);
          ball.group.rotation.set(0, 0, 0);
          ball.group.position.set(...SLOTS[balls.indexOf(ball)]);
        }
      }
      balls.forEach((ball, index) => {
        if (ball.out) {
          if (!door) return;
          ball.group.scale.setScalar(1);
          busy = roll(ball, dt) || busy;
          return;
        }
        const { position, scale } = ball.group, home = SLOTS[Math.max(0, index - (door ? released : 0))];
        const drop = Math.abs(position.y - home[1]) > 1e-3, grow = scale.x < 1;
        if (still) { position.set(...home); scale.setScalar(1); return; }
        position.set(approach(position.x, home[0], 9, dt), approach(position.y, home[1], 9, dt), approach(position.z, home[2], 9, dt));
        scale.setScalar(approach(scale.x, 1, 7, dt));
        busy = busy || drop || grow;
      });

      stage.readout(`Top of the box: ${((carriage.position.y + 15.8) / 12).toFixed(1)} ft`);
      return busy || driving || reach > 0 || heading % full !== 0 || lift !== target || open !== door || near !== close;
    },
  };
};
