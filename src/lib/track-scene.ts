import {
  BoxGeometry, CylinderGeometry, ExtrudeGeometry, Group, Matrix4, Path, Shape, Vector3,
} from 'three';
import { trackParts } from '@/config/model-parts';
import { createDirector, type DirectedModel, type Kit } from '@/lib/director';
import { ramp, type JourneySceneFactory } from '@/lib/journey';

// Inches. Plate, rib, and hole spacing follow the Tread_Grouser drawing. The frame,
// sprockets, and motor are simplified, so treat the assembly as an illustration.
const WIDTH = 6;
const PLATE = { length: 2.375, thickness: 0.0625, ribHeight: 0.456, ribThickness: 0.083, ribOffset: -0.292 };
const PITCH = 2.66;
const LINKS = 30;
const RADIUS = 4;
const STRAIGHT = (LINKS * PITCH - 2 * Math.PI * RADIUS) / 2;
const LOOP = LINKS * PITCH;
/** The callout number of everything on a plate except its grouser. */
const LINK = 5;

const mod = (value: number, size: number) => ((value % size) + size) % size;

/** Position on the loop. The bottom run moves backward, so the track drives toward +x. */
function pathPoint(distance: number): [number, number] {
  const s = mod(distance, LOOP);
  const half = STRAIGHT / 2;
  const arc = Math.PI * RADIUS;
  if (s < STRAIGHT) return [half - s, 0];
  if (s < STRAIGHT + arc) {
    const a = (s - STRAIGHT) / RADIUS;
    return [-half - Math.sin(a) * RADIUS, RADIUS - Math.cos(a) * RADIUS];
  }
  if (s < 2 * STRAIGHT + arc) return [-half + (s - STRAIGHT - arc), 2 * RADIUS];
  const a = (s - 2 * STRAIGHT - arc) / RADIUS;
  return [half + Math.sin(a) * RADIUS, RADIUS + Math.cos(a) * RADIUS];
}

function sidePlateGeometry() {
  const half = STRAIGHT / 2;
  const low = 1.2;
  const high = 2 * RADIUS - 1.2;
  const shape = new Shape();
  shape.moveTo(-half + 0.6, low);
  shape.lineTo(half - 0.6, low);
  shape.quadraticCurveTo(half + 1.6, RADIUS, half - 0.6, high);
  shape.lineTo(-half + 0.6, high);
  shape.quadraticCurveTo(-half - 1.6, RADIUS, -half + 0.6, low);
  const bays = 6;
  const span = (STRAIGHT - 4) / bays;
  for (let i = 0; i < bays; i++) {
    const x = -half + 2 + span * i;
    const up = i % 2 === 0;
    const [base, tip] = up ? [low + 0.75, high - 0.9] : [high - 0.75, low + 0.9];
    const corners: [number, number][] = [[x - span * 0.32, base], [x + span * 1.32, base], [x + span / 2, tip]];
    const hole = new Path();
    corners.forEach(([cx, cy], index) => {
      const [px, py] = corners[(index + 2) % 3];
      const [nx, ny] = corners[(index + 1) % 3];
      const inX = cx + (px - cx) * 0.24, inY = cy + (py - cy) * 0.24;
      const outX = cx + (nx - cx) * 0.24, outY = cy + (ny - cy) * 0.24;
      if (index === 0) hole.moveTo(inX, inY); else hole.lineTo(inX, inY);
      hole.quadraticCurveTo(cx, cy, outX, outY);
    });
    hole.closePath();
    shape.holes.push(hole);
  }
  return new ExtrudeGeometry(shape, { depth: 0.19, bevelEnabled: false, curveSegments: 10 });
}

function sprocketDiscGeometry() {
  const shape = new Shape();
  shape.absarc(0, 0, RADIUS - 0.85, 0, Math.PI * 2);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const hole = new Path();
    hole.absarc(Math.cos(a) * 1.9, Math.sin(a) * 1.9, 0.62, 0, Math.PI * 2);
    shape.holes.push(hole);
  }
  return new ExtrudeGeometry(shape, { depth: 0.19, bevelEnabled: false, curveSegments: 28 });
}

function toothGeometry() {
  // The printed tooth fills a 90 by 40 by 15 mm envelope.
  const shape = new Shape();
  shape.moveTo(-0.79, 0);
  shape.lineTo(0.79, 0);
  shape.lineTo(0.42, -0.59);
  shape.lineTo(-0.42, -0.59);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, { depth: 3.54, bevelEnabled: false });
  return geometry.translate(0, 0, -1.77);
}

function buildTrack({ root, finish, solid, many, outline, accent }: Kit): DirectedModel<'links' | 'teeth' | 'side' | 'motor'> {
  const aluminum = (part: number) => finish(part, '#bdbab4', 0.88, 0.34);
  const steel = (part: number) => finish(part, '#8d8981', 0.8, 0.32);
  const dark = (part: number) => finish(part, '#35312c', 0.5, 0.5);

  const plates = many(new BoxGeometry(PLATE.length, PLATE.thickness, WIDTH), aluminum(LINK), LINKS);
  const ribs = many(new BoxGeometry(PLATE.ribThickness, PLATE.ribHeight, WIDTH)
    .translate(PLATE.ribOffset, PLATE.ribHeight / 2, 0), aluminum(0), LINKS);
  const teeth = many(toothGeometry(), finish(1, accent, 0.05, 0.62), LINKS);
  const hinges = many(new CylinderGeometry(0.13, 0.13, WIDTH, 10).rotateX(Math.PI / 2), steel(LINK), LINKS);
  const bolts = many(new CylinderGeometry(0.15, 0.17, 0.1, 10).translate(0, 0.08, 0), dark(LINK), LINKS * 4);
  outline(plates, LINK, root);
  outline(ribs, 0, root);
  outline(teeth, 1, root);

  const [disc, bar, axle] = [aluminum(2), steel(2), dark(2)];
  const discGeometry = sprocketDiscGeometry();
  const barGeometry = new CylinderGeometry(0.2, 0.2, 4.2, 12).rotateX(Math.PI / 2);
  const axleGeometry = new CylinderGeometry(0.36, 0.36, 7.4, 20).rotateX(Math.PI / 2);
  const sprockets = [-1, 1].map((side) => {
    const group = new Group();
    group.position.set((side * STRAIGHT) / 2, RADIUS, 0);
    for (const z of [-2.1, 1.91]) {
      const mesh = solid(discGeometry, disc, group);
      mesh.position.z = z;
      outline(mesh, 2, group);
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const mesh = solid(barGeometry, bar, group);
      mesh.position.set(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0);
      outline(mesh, 2, group);
    }
    outline(solid(axleGeometry, axle, group), 2, group);
    root.add(group);
    return group;
  });

  const frameGeometry = sidePlateGeometry();
  const frameFinish = aluminum(3);
  const frames = [-1, 1].map((side) => {
    const group = new Group();
    outline(solid(frameGeometry, frameFinish, group), 3, group);
    root.add(group);
    return { side, group };
  });

  const motor = new Group();
  outline(solid(new CylinderGeometry(1.25, 1.25, 4.4, 40).rotateX(Math.PI / 2), aluminum(4), motor), 4, motor);
  const band = solid(new CylinderGeometry(1.3, 1.3, 0.5, 40).rotateX(Math.PI / 2), dark(4), motor);
  band.position.z = 1.5;
  outline(band, 4, motor);
  root.add(motor);

  const matrix = new Matrix4(), local = new Matrix4();
  const along = new Vector3(), outward = new Vector3(), lateral = new Vector3(0, 0, 1);
  const anchors = trackParts.map(() => new Vector3());
  const boltSpots = [[-0.95, -1], [-0.95, 1], [0.95, -1], [0.95, 1]];

  return {
    length: STRAIGHT + 2 * RADIUS + 2 * PLATE.ribHeight,
    center: 3.9,
    floor: -0.52,
    entrance: 78,
    roll: 0.03,
    fit: { rest: [1, 0.455], open: [1.11, 0.77] },
    views: [
      { yaw: -0.52, tilt: 0.42 },
      { yaw: -0.36, tilt: 0.3 },
      { yaw: -0.7, tilt: 0.34 },
      { yaw: -0.3, tilt: 0.3 },
      { yaw: -0.78, tilt: 0.38 },
    ],
    landing: { yaw: 0, tilt: 0.07 },
    reach: 1.38,
    open: (step) => ({
      links: ramp(step, -0.6, 0),
      teeth: ramp(step, 0.8, 1.4),
      side: 0.6 * ramp(step, 1.8, 2.4) + 0.4 * ramp(step, 2.8, 3.4),
      motor: 0.6 * ramp(step, 1.8, 2.4) + 0.4 * ramp(step, 3.8, 4.4),
    }),
    // The grouser belongs to its plate, so the two stay solid together.
    beside: (part, active) => part === LINK && active === 0,
    anchors,
    pose(open, distance) {
      const spread = open.links * 2.6;
      for (let i = 0; i < LINKS; i++) {
        const [ax, ay] = pathPoint(distance + i * PITCH);
        const [bx, by] = pathPoint(distance + (i + 1) * PITCH);
        along.set(bx - ax, by - ay, 0).normalize();
        outward.set(-along.y, along.x, 0);
        const cx = (ax + bx) / 2, cy = (ay + by) / 2;
        // The bottom run stays on the ground so the model never floats when it opens.
        const lift = Math.max(0, outward.y) * spread;
        const reach = outward.x * spread;
        matrix.makeBasis(along, outward, lateral).setPosition(cx + reach, cy + lift, 0);
        plates.setMatrixAt(i, matrix);
        ribs.setMatrixAt(i, matrix);
        boltSpots.forEach(([x, z], k) => bolts.setMatrixAt(i * 4 + k, local.makeTranslation(x, open.links * 0.5, z).premultiply(matrix)));
        teeth.setMatrixAt(i, local.makeTranslation(0, -PLATE.thickness / 2 - open.teeth * 0.9, 0).premultiply(matrix));
        hinges.setMatrixAt(i, local.makeTranslation(PITCH / 2, 0, open.links * 2.2).premultiply(matrix));
        // Label the link that is currently nearest the top center.
        if (outward.y > 0.99 && Math.abs(cx + STRAIGHT * 0.24) <= PITCH / 2) {
          anchors[0].set(-STRAIGHT * 0.24, cy + lift + 0.5, 0);
          anchors[1].set(STRAIGHT * 0.2, cy + lift - 1.1, 1.7);
        }
      }
      // The rotation follows travel toward +x, so it is clockwise from the camera.
      for (const group of sprockets) group.rotation.z = -distance / RADIUS;
      frames.forEach(({ side, group }) => { group.position.z = side * (2.55 + open.side * 3.4) - 0.095; });
      motor.position.set(-STRAIGHT / 2, RADIUS, 5.1 + open.motor * 6);
      anchors[2].set(STRAIGHT / 2, RADIUS, 2);
      anchors[3].set(STRAIGHT * 0.08, 1.4, 2.55 + open.side * 3.4);
      anchors[4].set(-STRAIGHT / 2, RADIUS - 1.2, 7 + open.motor * 6);
    },
  };
}

/** Last year's metal track. It ends on the field photo, which shows the same track on the rover. */
export const createTrackScene: JourneySceneFactory = (...args) => createDirector(buildTrack, 36, ...args);
