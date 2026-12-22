import {
  BufferAttribute, BufferGeometry, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, Quaternion, Vector3,
  type InstancedMesh, type Material,
} from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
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

/** The team's current drive base, drawn from meshes exported out of our Onshape assembly. */
export function createRover(stage: StageTools, data: ArrayBuffer): ModelScene {
  const { header, geometries } = readMeshes(data);
  const rover = new Group();
  rover.position.set(0, 0.7072, 0);
  stage.root.add(rover);
  const body = new Group();
  body.position.x = -0.32;
  rover.add(body);

  const rubber = stage.paint('#211f1e', { roughness: 0.72 });
  const plate = stage.paint('#8f979c', { metalness: 0.7, roughness: 0.4 });
  const wheel = stage.paint('#9c2016', { roughness: 0.5 });
  const block = stage.paint('#3f6690', { roughness: 0.55 });
  const materials: Record<PartName, Material> = {
    link: rubber, support: wheel, idler: wheel, sprocket: wheel, tube1: stage.metal, cross: stage.metal,
    rail: stage.metal, bracket: plate, motorMount: plate, block, adapter: stage.steel, driveTube: stage.metal,
    axle: stage.steel, motor: stage.dark, flange: stage.steel,
  };

  interface Placed { mesh: InstancedMesh; slot: number; name: PartName; side: number; home: Matrix4; center: Vector3; offset: Vector3 }
  const placed: Placed[] = [];
  const flip = new Matrix4().makeScale(1, 1, -1);
  header.parts.forEach(([name], part) => {
    const all = header.placed.filter(([index]) => index === part).map((row) => {
      const [a, b, c, x, d, e, f, y, g, h, i, z] = row.slice(1);
      return new Matrix4().set(a, b, c, x, d, e, f, y, g, h, i, z, 0, 0, 0, 1);
    });
    for (const reflected of [false, true]) {
      const homes = all.filter((home) => (home.determinant() < 0) === reflected);
      if (!homes.length) continue;
      const mesh = stage.many(reflected ? mirrored(geometries[part]) : geometries[part], materials[name], homes.length, body);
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
  const links = stage.many(geometries[header.parts.findIndex(([name]) => name === 'link')], rubber, count * 2, body);

  const marks = [-1, 1].map((side) => {
    const mesh = new Mesh(markGeometry(), new MeshBasicMaterial({ color: '#4a3524', vertexColors: true, transparent: true, depthWrite: false }));
    mesh.position.set(-3.6, -0.7, side * TRACK_X / 100);
    rover.add(mesh);
    return mesh;
  });

  const anchor = (x: number, y: number, z: number) => {
    const group = new Group();
    body.add(group);
    return { group, home: new Vector3(x, y, z) };
  };
  const anchors = {
    link: anchor(-TRACK_X, -120, 72), wheel: anchor(-TRACK_X, 0, 50), sprocket: anchor(-TRACK_X, 357, 45),
    motor: anchor(206, 357, 60), chassis: anchor(60, -305, 26),
  };

  const travel = [0, 0], pace = [0, 0];
  let heading = 0, apart = 0, posed = NaN;
  const matrix = new Matrix4(), turn = new Matrix4(), shift = new Matrix4(), axis = new Vector3();
  const euler = new Euler(), quaternion = new Quaternion(), one = new Vector3(1, 1, 1);

  function pose() {
    for (const { mesh, slot, name, side, home, center, offset } of placed) {
      const radius = SPIN[name];
      if (radius === undefined && posed === apart) continue;
      matrix.copy(home);
      if (radius !== undefined) {
        const distance = travel[side < 0 ? 0 : 1];
        const angle = radius ? distance / radius : (distance / PITCH) * (2 * Math.PI / SPROCKET_TEETH);
        shift.makeTranslation(-center.x, -center.y, -center.z);
        turn.makeRotationX(angle).setPosition(center);
        matrix.premultiply(shift).premultiply(turn);
      }
      shift.makeTranslation(axis.copy(offset).multiplyScalar(apart));
      mesh.setMatrixAt(slot, matrix.premultiply(shift).premultiply(TO_STAGE));
      mesh.instanceMatrix.needsUpdate = true;
    }
    [-1, 1].forEach((side, track) => {
      const progress = (travel[track] / PITCH) * direction;
      const step = Math.floor(progress), blend = progress - step;
      const x = side * (TRACK_X + 330 * apart);
      for (let i = 0; i < count; i++) {
        const from = loop[(((i + step) % count) + count) % count], to = loop[(((i + step + 1) % count) + count) % count];
        const bend = Math.atan2(Math.sin(to[2] - from[2]), Math.cos(to[2] - from[2]));
        axis.set(x, from[0] + (to[0] - from[0]) * blend, from[1] + (to[1] - from[1]) * blend);
        matrix.compose(axis, quaternion.setFromEuler(euler.set(from[2] + bend * blend, 0, 0)), one);
        links.setMatrixAt(track * count + i, matrix.premultiply(TO_STAGE));
      }
      const mark = marks[track];
      mark.position.x = -3.6 - (((travel[track] % PITCH) + PITCH) % PITCH);
      (mark.material as MeshBasicMaterial).opacity = 1 - clamp(apart * 3 + Math.abs(Math.sin(heading / 2)) * 6, 0, 1);
    });
    links.instanceMatrix.needsUpdate = true;
    for (const [key, { group, home }] of Object.entries(anchors)) {
      const side = Math.sign(home.x);
      const [x, y, z] = key === 'chassis' ? [0, 0, 0] : apartOffset(key === 'wheel' ? 'support' : key as PartName, side, 1);
      group.position.copy(axis.copy(home).add(shiftBy.set(x, y, z).multiplyScalar(apart))).applyMatrix4(TO_STAGE);
    }
    posed = apart;
    rover.rotation.y = heading;
  }
  const shiftBy = new Vector3();

  // Phones only have room for two labels.
  const open = (always = false) => apart > 0.6 && (always || stage.renderer.domElement.clientWidth > 640);
  const view = { width: 12, height: 6, center: 0.55, yaw: 0.62, pitch: 0.42 };
  return {
    view,
    labels: [
      { text: 'Printed TPU link', at: anchors.link.group, when: () => open(true) },
      { text: 'Support wheel', at: anchors.wheel.group, when: () => open() },
      { text: 'Drive sprocket', at: anchors.sprocket.group, when: () => open() },
      { text: 'RobStride 03 motor', at: anchors.motor.group, when: () => open(true) },
      { text: 'Aluminum chassis', at: anchors.chassis.group, when: () => open() },
    ],
    update(values, dt) {
      const still = stage.reducedMotion(), spinning = values.motion === 'spin';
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
      return running || apart !== Number(values.apart) || pace.some((value) => Math.abs(value) > 1e-3)
        || ((!spinning || Boolean(values.apart)) && Math.abs(Math.sin(heading / 2)) > 1e-4);
    },
  };
}
