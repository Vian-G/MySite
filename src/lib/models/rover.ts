import {
  BufferAttribute, BufferGeometry, Color, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3,
  type InstancedMesh, type MeshStandardMaterial,
} from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { roverParts } from '@/config/model-parts';
import { createDirector, type DirectedModel, type Kit } from '@/lib/director';
import { ramp, type JourneySceneFactory } from '@/lib/journey';
import { approach, clamp, type ModelScene, type StageTools } from './stage';

type PartName = 'support' | 'idler' | 'sprocket' | 'tube1' | 'cross' | 'bracket' | 'block' | 'motorMount' | 'adapter' | 'driveTube' | 'rail' | 'axle' | 'motor' | 'flange' | 'link';
interface Header {
  step: number;
  /** Name, vertex count, and triangle count of each mesh in the body. */
  parts: [PartName, number, number][];
  /** Mesh index, then a 3 by 4 transform in millimeters. */
  placed: number[][];
  /** Position (fore and aft, up) and angle of every link around one track. */
  loop: [number, number, number][];
}

const TRACK_X = 291.15; // mm from the centerline to each track
const PITCH = 0.2354; // dm between links
const SPROCKET_TEETH = 15;
const SPEED = 1.5; // dm/s
const MARKS = 26;

// CAD is millimeters with x across the rover, y toward the motors, and z up.
const TO_STAGE = new Matrix4().set(0, -0.01, 0, 0, 0, 0, 0.01, 0, -0.01, 0, 0, 0, 0, 0, 0, 1);

const SPIN: Partial<Record<PartName, number>> = { support: 0.56, idler: 0.67, sprocket: 0, driveTube: 0, adapter: 0, flange: 0 };

type PartId = typeof roverParts[number]['id'];
/** The callout each mesh belongs to. Idlers, axles, and drive tubes have none, so the support wheel count stays true. */
const GROUP: Partial<Record<PartName, PartId>> = {
  link: 'link', support: 'wheel', sprocket: 'sprocket',
  motor: 'motor', flange: 'motor', adapter: 'motor', tube1: 'chassis', cross: 'chassis', rail: 'chassis',
  bracket: 'chassis', block: 'chassis', motorMount: 'chassis',
};

/** Where each part goes when the model opens, in mm. `side` is the sign of x. */
function apartOffset(name: PartName, side: number, z: number): [number, number, number] {
  switch (name) {
    case 'link': return [side * 330, 0, 0];
    case 'support': case 'idler': case 'sprocket': return [side * 170, 0, 0];
    case 'axle': return [side * 80, 0, 0];
    case 'driveTube': return [side * 80, 0, 0];
    case 'motor': case 'flange': case 'adapter': return [-side * 40, 150, 150];
    case 'motorMount': return [0, 60, 95];
    case 'bracket': return [0, 0, z > 0 ? 150 : -20];
    default: return [0, 0, 0];
  }
}

function readMeshes(data: ArrayBuffer) {
  const length = new DataView(data).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, length))) as Header;
  let offset = 4 + length;
  const geometries = header.parts.map(([, vertices, triangles]) => {
    const packed = new Int16Array(data, offset, vertices * 3);
    offset += packed.byteLength;
    const index = new Uint16Array(data, offset, triangles * 3);
    offset += index.byteLength;
    const flat = new BufferGeometry();
    flat.setAttribute('position', new BufferAttribute(Float32Array.from(packed, (value) => value * header.step), 3));
    flat.setIndex(new BufferAttribute(index, 1));
    return toCreasedNormals(flat, 0.6);
  });
  return { header, geometries };
}

/** Mirrors a mesh through z and flips its winding, because instancing cannot draw mirrored matrices. */
function mirrored(source: BufferGeometry) {
  const geometry = source.clone().scale(1, 1, -1);
  for (const name of ['position', 'normal']) {
    const attribute = geometry.getAttribute(name);
    for (let i = 0; i < attribute.count; i += 3) {
      const [x, y, z] = [attribute.getX(i), attribute.getY(i), attribute.getZ(i)];
      attribute.setXYZ(i, attribute.getX(i + 1), attribute.getY(i + 1), attribute.getZ(i + 1));
      attribute.setXYZ(i + 1, x, y, z);
    }
  }
  return geometry;
}

/** Pressed soil bars that fade out behind one track. */
function markGeometry() {
  const position: number[] = [], color: number[] = [], index: number[] = [];
  for (let i = 0; i < MARKS; i++) {
    const x = -i * PITCH, alpha = 0.3 * (1 - i / MARKS) ** 1.3, n = i * 4;
    for (const [dx, z] of [[-0.03, -0.75], [0.03, -0.75], [0.03, 0.75], [-0.03, 0.75]]) {
      position.push(x + dx, 0, z);
      color.push(1, 1, 1, alpha);
    }
    index.push(n, n + 2, n + 1, n, n + 3, n + 2);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(color), 4));
  geometry.setIndex(index);
  return geometry;
}

type Opening = Record<PartId, number>;
type Many = (geometry: BufferGeometry, material: MeshStandardMaterial, count: number, parent: Group, name: PartName) => InstancedMesh;

/** Which opening moves each mesh. Unlabeled parts travel with their neighbors. */
const MOVES_WITH: Record<PartName, PartId> = {
  link: 'link', support: 'wheel', idler: 'wheel', axle: 'wheel', sprocket: 'sprocket', driveTube: 'sprocket',
  motor: 'motor', flange: 'motor', adapter: 'motor', motorMount: 'motor',
  tube1: 'chassis', cross: 'chassis', rail: 'chassis', bracket: 'chassis', block: 'chassis',
};

/** Places every mesh of the drive base under `root` and returns a function that poses it. */
function assemble(root: Group, data: ArrayBuffer, materials: Record<PartName, MeshStandardMaterial>, many: Many) {
  const { header, geometries } = readMeshes(data);
  const rover = new Group();
  rover.position.set(0, 0.7072, 0);
  root.add(rover);
  const body = new Group();
  body.position.x = -0.32;
  rover.add(body);

  interface Placed { mesh: InstancedMesh; slot: number; name: PartName; side: number; home: Matrix4; center: Vector3; offset: Vector3 }
  const placed: Placed[] = [];
  const flip = new Matrix4().makeScale(1, 1, -1);
  header.parts.forEach(([name], meshIndex) => {
    const all = header.placed.filter(([index]) => index === meshIndex).map((row) => {
      const [a, b, c, x, d, e, f, y, g, h, i, z] = row.slice(1);
      return new Matrix4().set(a, b, c, x, d, e, f, y, g, h, i, z, 0, 0, 0, 1);
    });
    for (const reflected of [false, true]) {
      const homes = all.filter((home) => (home.determinant() < 0) === reflected);
      if (!homes.length) continue;
      const mesh = many(reflected ? mirrored(geometries[meshIndex]) : geometries[meshIndex], materials[name], homes.length, body, name);
      homes.forEach((home, slot) => {
        const center = new Vector3().setFromMatrixPosition(home), side = Math.sign(center.x);
        const offset = new Vector3(...apartOffset(name, side, center.z));
        placed.push({ mesh, slot, name, side, home: reflected ? home.multiply(flip) : home, center, offset });
      });
    }
  });

  // Links advance by sliding along the poses the CAD pattern already solved.
  const { loop } = header, count = loop.length;
  const lowest = loop.reduce((best, pose, i) => (pose[1] < loop[best][1] ? i : best), 0);
  const direction = loop[(lowest + 1) % count][0] > loop[lowest][0] ? 1 : -1;
  const links = many(geometries[header.parts.findIndex(([name]) => name === 'link')], materials.link, count * 2, body, 'link');

  const anchor = (x: number, y: number, z: number) => {
    const group = new Group();
    body.add(group);
    return { group, home: new Vector3(x, y, z) };
  };
  const anchors = {
    link: anchor(-TRACK_X, -120, 72), wheel: anchor(-TRACK_X, 0, 50), sprocket: anchor(-TRACK_X, 357, 45),
    motor: anchor(206, 357, 60), chassis: anchor(60, -305, 26),
  };

  const matrix = new Matrix4(), turn = new Matrix4(), shift = new Matrix4(), axis = new Vector3();
  const euler = new Euler(), quaternion = new Quaternion(), one = new Vector3(1, 1, 1);

  let settled = '';

  /** `open` runs from 0 to 1 for each callout. `travel` is the distance each track has rolled. */
  function pose(open: Opening, travel: number[]) {
    const key = Object.values(open).join();
    for (const { mesh, slot, name, side, home, center, offset } of placed) {
      const radius = SPIN[name];
      if (radius === undefined && key === settled) continue;
      matrix.copy(home);
      if (radius !== undefined) {
        const distance = travel[side < 0 ? 0 : 1];
        const angle = radius ? distance / radius : (distance / PITCH) * (2 * Math.PI / SPROCKET_TEETH);
        shift.makeTranslation(-center.x, -center.y, -center.z);
        turn.makeRotationX(angle).setPosition(center);
        matrix.premultiply(shift).premultiply(turn);
      }
      shift.makeTranslation(axis.copy(offset).multiplyScalar(open[MOVES_WITH[name]]));
      mesh.setMatrixAt(slot, matrix.premultiply(shift).premultiply(TO_STAGE));
      mesh.instanceMatrix.needsUpdate = true;
    }
    [-1, 1].forEach((side, track) => {
      const progress = (travel[track] / PITCH) * direction;
      const step = Math.floor(progress), blend = progress - step;
      const x = side * (TRACK_X + 330 * open.link);
      for (let i = 0; i < count; i++) {
        const from = loop[(((i + step) % count) + count) % count], to = loop[(((i + step + 1) % count) + count) % count];
        const bend = Math.atan2(Math.sin(to[2] - from[2]), Math.cos(to[2] - from[2]));
        axis.set(x, from[0] + (to[0] - from[0]) * blend, from[1] + (to[1] - from[1]) * blend);
        matrix.compose(axis, quaternion.setFromEuler(euler.set(from[2] + bend * blend, 0, 0)), one);
        links.setMatrixAt(track * count + i, matrix.premultiply(TO_STAGE));
      }
    });
    links.instanceMatrix.needsUpdate = true;
    for (const [id, { group, home }] of Object.entries(anchors)) {
      const side = Math.sign(home.x);
      const [x, y, z] = id === 'chassis' ? [0, 0, 0] : apartOffset(id === 'wheel' ? 'support' : id as PartName, side, 1);
      group.position.copy(axis.copy(home).add(shiftBy.set(x, y, z).multiplyScalar(open[id as PartId]))).applyMatrix4(TO_STAGE);
    }
    settled = key;
  }
  const shiftBy = new Vector3();

  return { rover, body, anchors, pose };
}

/** The team's current drive base, drawn from meshes exported out of our Onshape assembly. */
export function createRover(stage: StageTools, data: ArrayBuffer): ModelScene {
  const rubber = stage.paint('#211f1e', { roughness: 0.72 });
  const plate = stage.paint('#8f979c', { metalness: 0.7, roughness: 0.4 });
  const wheel = stage.paint('#9c2016', { roughness: 0.5 });
  const block = stage.paint('#3f6690', { roughness: 0.55 });
  const base: Record<PartName, MeshStandardMaterial> = {
    link: rubber, support: wheel, idler: wheel, sprocket: wheel, tube1: stage.metal, cross: stage.metal,
    rail: stage.metal, bracket: plate, motorMount: plate, block, adapter: stage.steel, driveTube: stage.metal,
    axle: stage.steel, motor: stage.dark, flange: stage.steel,
  };
  // Every part gets its own material so one group can stand out while the rest fade back.
  const finishes = (Object.keys(base) as PartName[]).map((name) => {
    const material = base[name].clone();
    return { name, group: GROUP[name], material, color: material.color.clone(), metalness: material.metalness, lit: 0, faded: 0 };
  });
  const materials = Object.fromEntries(finishes.map(({ name, material }) => [name, material])) as Record<PartName, MeshStandardMaterial>;
  const faint = stage.colors.rule.clone().lerp(new Color('#ffffff'), 0.25);
  let part = '';
  /** Returns true while the colors are still changing. */
  function tint(dt: number) {
    let changing = false;
    for (const finish of finishes) {
      const lit = Number(part === finish.group), faded = Number(part !== '' && !lit);
      if (finish.lit === lit && finish.faded === faded) continue;
      finish.lit = stage.reducedMotion() ? lit : approach(finish.lit, lit, 10, dt);
      finish.faded = stage.reducedMotion() ? faded : approach(finish.faded, faded, 10, dt);
      finish.material.color.copy(finish.color).lerp(faint, finish.faded * 0.62).lerp(stage.colors.accent, finish.lit);
      finish.material.metalness = finish.metalness * (1 - Math.max(finish.lit, finish.faded) * 0.85);
      changing ||= finish.lit !== lit || finish.faded !== faded;
    }
    return changing;
  }

  const { rover, anchors, pose: arrange } = assemble(stage.root, data, materials, (geometry, material, count, parent) => stage.many(geometry, material, count, parent));

  const marks = [-1, 1].map((side) => {
    const mesh = new Mesh(markGeometry(), new MeshBasicMaterial({ color: '#4a3524', vertexColors: true, transparent: true, depthWrite: false }));
    mesh.position.set(-3.6, -0.7, side * TRACK_X / 100);
    rover.add(mesh);
    return mesh;
  });

  const travel = [0, 0], pace = [0, 0];
  let heading = 0, apart = 0, posed = NaN;
  let opening = {} as Opening;
  function pose() {
    if (posed !== apart) opening = { link: apart, wheel: apart, sprocket: apart, motor: apart, chassis: apart };
    posed = apart;
    arrange(opening, travel);
    marks.forEach((mark, track) => {
      mark.position.x = -3.6 - (((travel[track] % PITCH) + PITCH) % PITCH);
      (mark.material as MeshBasicMaterial).opacity = 1 - clamp(apart * 3 + Math.abs(Math.sin(heading / 2)) * 6, 0, 1);
    });
    rover.rotation.y = heading;
  }

  const view = { width: 12, height: 6, center: 0.55, yaw: 0.62, pitch: 0.42 };
  return {
    view,
    labels: roverParts.map(({ id, name }, index) => ({
      text: name, number: index + 1, at: anchors[id].group, when: () => apart > 0.6, selected: () => part === id,
    })),
    update(values, dt) {
      const still = stage.reducedMotion(), spinning = values.motion === 'spin';
      part = values.apart ? String(values.part ?? '') : '';
      const settling = tint(dt);
      const running = Boolean(values.running) && !values.apart && !still;
      apart = still ? Number(values.apart) : approach(apart, Number(values.apart), 5, dt);
      const aim = running ? SPEED : 0;
      pace[0] = approach(pace[0], spinning ? -aim : aim, 5, dt);
      pace[1] = approach(pace[1], aim, 5, dt);
      travel[0] += pace[0] * dt;
      travel[1] += pace[1] * dt;
      heading += ((pace[1] - pace[0]) / ((2 * TRACK_X) / 100)) * dt;
      if ((!spinning || values.apart) && Math.abs(pace[1] - pace[0]) < 0.05) {
        const nearest = Math.round(heading / (2 * Math.PI)) * 2 * Math.PI;
        heading = still ? nearest : approach(heading, nearest, 2.5, dt);
      }
      view.width = 12 + 4 * apart;
      view.height = 6 + 2.6 * apart;
      view.center = 0.55 + 0.25 * apart;
      pose();
      return settling || running || apart !== Number(values.apart) || pace.some((value) => Math.abs(value) > 1e-3)
        || ((!spinning || Boolean(values.apart)) && Math.abs(Math.sin(heading / 2)) > 1e-4);
    },
  };
}

const PARTS = roverParts.map(({ id }) => id);
/** The number for meshes without a callout. */
const PLAIN = PARTS.length;

function buildRover({ root, finish, many, outline }: Kit, data: ArrayBuffer): DirectedModel<PartId> {
  const part = (name: PartName) => { const id = GROUP[name]; return id ? PARTS.indexOf(id) : PLAIN; };
  const metal = (name: PartName) => finish(part(name), '#bdbab4', 0.88, 0.34);
  const steel = (name: PartName) => finish(part(name), '#8d8981', 0.8, 0.32);
  const plate = (name: PartName) => finish(part(name), '#8f979c', 0.7, 0.4);
  const red = (name: PartName) => finish(part(name), '#9c2016', 0.05, 0.5);
  const materials: Record<PartName, MeshStandardMaterial> = {
    link: finish(0, '#211f1e', 0.05, 0.72), support: red('support'), idler: red('idler'), sprocket: red('sprocket'),
    tube1: metal('tube1'), cross: metal('cross'), rail: metal('rail'), bracket: plate('bracket'), motorMount: plate('motorMount'),
    block: finish(part('block'), '#3f6690', 0.05, 0.55), adapter: steel('adapter'), driveTube: metal('driveTube'),
    axle: steel('axle'), motor: finish(part('motor'), '#35312c', 0.5, 0.5), flange: steel('flange'),
  };
  const { rover, anchors, pose } = assemble(root, data, materials, (geometry, material, count, parent, name) => {
    const mesh = many(geometry, material, count, parent);
    outline(mesh, part(name), parent);
    return mesh;
  });
  const points = PARTS.map(() => new Vector3());
  return {
    length: 8.8,
    center: 0.75,
    floor: 0,
    entrance: 19,
    roll: 0.0065,
    fit: { rest: [1.22, 0.72], open: [1.95, 1.3] },
    views: [
      { yaw: 0.62, tilt: 0.46 },
      { yaw: 0.5, tilt: 0.36 },
      { yaw: 0.78, tilt: 0.4 },
      { yaw: 0.92, tilt: 0.5 },
      { yaw: 0.62, tilt: 0.62 },
    ],
    landing: { yaw: 0.62, tilt: 0.4 },
    reach: 2.6,
    open: (step) => ({
      link: ramp(step, -0.6, 0),
      wheel: ramp(step, 0.8, 1.4),
      sprocket: ramp(step, 1.8, 2.4),
      motor: ramp(step, 2.8, 3.4),
      chassis: ramp(step, 3.8, 4.4),
    }),
    anchors: points,
    pose(open, distance) {
      pose(open, [distance, distance]);
      PARTS.forEach((id, i) => {
        const { group } = anchors[id];
        points[i].copy(group.position).add(group.parent!.position).add(rover.position);
      });
    },
  };
}

/** The drive base for the scroll sequence. It ends on a photo of the same printed tracks. */
export const createRoverScene = (data: ArrayBuffer): JourneySceneFactory => (...args) => createDirector((kit) => buildRover(kit, data), 8.8, ...args);
