import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, DoubleSide, DynamicDrawUsage, ExtrudeGeometry, Group, Matrix4,
  MeshBasicMaterial, PlaneGeometry, Shape, SRGBColorSpace, TorusGeometry, TubeGeometry, Vector3, type Material, type Object3D,
} from 'three';
import { box, rod, roundedPlate, type StageTools } from './stage';

export interface Arm {
  base: Group; shoulder: Group; elbow: Group; wrist: Group;
  links: [number, number]; offset: [number, number]; drop: number;
  /** Redraws the flexible hoses for the current pose. */
  bend(): void;
}

/** Distance from the bottom of the wrist to the end of the wire, in decimeters. */
export const TORCH = 4.52;

const YELLOW = '#e8b90c';

/** A solid with softened edges, centered on z. */
function slab(shape: Shape, depth: number, bevel = 0.08) {
  return new ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14 })
    .translate(0, 0, bevel - depth / 2);
}
const block = (x: number, y: number, z: number, bevel = 0.08) => slab(roundedPlate(x - bevel * 2, y - bevel * 2, bevel, 1).shape, z, bevel);

/** A curved casting along +x that swells at both joints. */
function limb(length: number, bow: number, widths: [number, number, number], depth: number) {
  const upper: [number, number][] = [], lower: [number, number][] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, slope = (bow * Math.PI * Math.cos(Math.PI * t)) / length, norm = Math.hypot(1, slope);
    const x = length * t, y = bow * Math.sin(Math.PI * t);
    const waist = Math.sin(Math.PI * t) ** 0.8, half = (widths[0] + (widths[2] - widths[0]) * t) * (1 - waist) + widths[1] * waist;
    upper.push([x - (slope / norm) * half, y + half / norm]);
    lower.push([x + (slope / norm) * half, y - half / norm]);
  }
  const shape = new Shape();
  shape.moveTo(...upper[0]);
  upper.slice(1).forEach((point) => shape.lineTo(...point));
  lower.reverse().forEach((point) => shape.lineTo(...point));
  shape.closePath();
  return slab(shape, depth, 0.13);
}

/** A flexible hose through anchors that sit on different moving parts. */
function hose(stage: StageTools, frame: Object3D, anchors: Object3D[], radius: number, material: Material, ribs = 0) {
  const along = ribs || 40, around = 8, count = (along + 1) * around;
  const positions = new Float32Array(count * 3), normals = new Float32Array(count * 3), index: number[] = [];
  for (let i = 0; i < along; i++) for (let k = 0; k < around; k++) {
    const a = i * around + k, b = i * around + ((k + 1) % around);
    index.push(a, b, a + around, b, b + around, a + around);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3).setUsage(DynamicDrawUsage));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3).setUsage(DynamicDrawUsage));
  geometry.setIndex(index);
  const mesh = stage.add(geometry, material, frame);
  mesh.frustumCulled = false;
  const curve = new CatmullRomCurve3(anchors.map(() => new Vector3()), false, 'centripetal');
  const inverse = new Matrix4(), point = new Vector3(), next = new Vector3(), tangent = new Vector3(), side = new Vector3(0, 0, 1), up = new Vector3();
  return () => {
    inverse.copy(frame.matrixWorld).invert();
    anchors.forEach((anchor, i) => curve.points[i].setFromMatrixPosition(anchor.matrixWorld).applyMatrix4(inverse));
    side.set(0, 0, 1);
    for (let i = 0; i <= along; i++) {
      curve.getPoint(i / along, point);
      curve.getPoint(Math.min(1, i / along + 0.01), next);
      if (i < along) tangent.subVectors(next, point).normalize();
      side.addScaledVector(tangent, -side.dot(tangent)).normalize();
      up.crossVectors(tangent, side);
      const r = ribs ? radius * (i % 2 ? 0.86 : 1.08) : radius;
      for (let k = 0; k < around; k++) {
        const a = (k / around) * Math.PI * 2, n = (i * around + k) * 3, c = Math.cos(a), s = Math.sin(a);
        for (let axis = 0; axis < 3; axis++) {
          const normal = side.getComponent(axis) * c + up.getComponent(axis) * s;
          normals[n + axis] = normal;
          positions[n + axis] = point.getComponent(axis) + normal * r;
        }
      }
    }
    geometry.attributes.position.needsUpdate = geometry.attributes.normal.needsUpdate = true;
  };
}

function anchor(parent: Object3D, x: number, y: number, z = 0) {
  const group = new Group();
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

/** A ring of bolt heads around the given axis. */
function bolts({ add, steel }: StageTools, parent: Object3D, radius: number, count: number, axis: 'y' | 'z', at: [number, number, number], size = 0.09) {
  const geometry = rod(size, 0.12, axis, size, 6);
  for (let i = 0; i < count; i++) {
    const a = ((i + 0.5) / count) * Math.PI * 2, u = Math.cos(a) * radius, v = Math.sin(a) * radius;
    add(geometry, steel, parent).position.set(at[0] + u, at[1] + (axis === 'z' ? v : 0), at[2] + (axis === 'y' ? v : 0));
  }
}

/** Gooseneck torch. The wire always ends straight below the wrist. */
function addTorch(stage: StageTools, wrist: Group, drop: number, bodyX: number) {
  const { add, dark, metal, steel, paint } = stage;
  const torch = new Group();
  torch.position.y = -drop;
  wrist.add(torch);
  const lean = bodyX > 0 ? 1 : -1, tilt = 0.36;
  // Measured back from the end of the wire along the nozzle.
  const along = (distance: number) => new Vector3(lean * Math.sin(tilt) * distance, -TORCH + Math.cos(tilt) * distance, 0);
  const copper = paint('#b8693a', { metalness: 0.9, roughness: 0.28 }), brass = paint('#b9975a', { metalness: 0.9, roughness: 0.3 });
  const place = (geometry: BufferGeometry, material: Material, distance: number) => {
    const mesh = add(geometry, material, torch);
    mesh.position.copy(along(distance));
    mesh.rotation.z = -lean * tilt;
  };
  place(rod(0.022, 0.3), copper, 0.15);
  place(rod(0.05, 0.22, 'y', 0.07), copper, 0.3);
  place(rod(0.15, 0.85, 'y', 0.21), copper, 0.75);
  place(rod(0.215, 0.12), dark, 1.2);
  place(rod(0.19, 0.3), brass, 1.4);
  const neck = new CatmullRomCurve3([along(1.45), along(1.9), new Vector3(bodyX + lean * 0.12, -2.05, 0), new Vector3(bodyX, -1.5, 0)]);
  add(new TubeGeometry(neck, 24, 0.125, 12), metal, torch);
  add(rod(0.25, 0.28), brass, torch).position.set(bodyX, -1.42, 0);
  add(rod(0.3, 0.95), dark, torch).position.set(bodyX, -0.85, 0);
  for (const y of [-0.55, -0.85, -1.15]) add(rod(0.335, 0.07), steel, torch).position.set(bodyX, y, 0);
  // Breakaway mount between the robot flange and the torch body.
  add(rod(0.42, 0.2), steel, torch).position.y = -0.1;
  bolts(stage, torch, 0.3, 6, 'y', [0, 0.02, 0], 0.05);
  if (bodyX > 0) add(block(bodyX + 0.7, 0.24, 0.62, 0.05), dark, torch).position.set(bodyX / 2, -0.3, 0);
  else add(rod(0.38, 0.35, 'y', 0.42), dark, torch).position.y = -0.32;
  return torch;
}

function lettering(text: string, color: string, width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = Math.round((512 * height) / width);
  const context = canvas.getContext('2d')!;
  context.fillStyle = color;
  context.font = `italic 800 ${canvas.height * 0.86}px Arial, sans-serif`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, 256, canvas.height / 2, 500);
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  return { geometry: new PlaneGeometry(width, height), material: new MeshBasicMaterial({ map, transparent: true, side: DoubleSide, color: '#c8c8c8' }) };
}

/** Wire feed unit: housing, drive roll cover, motor, and hose fittings. */
function addFeeder(stage: StageTools, parent: Group, housing: Material) {
  const { add, dark, steel } = stage;
  const feeder = new Group();
  parent.add(feeder);
  add(block(1.7, 1.15, 0.95), housing, feeder);
  add(block(1.3, 0.8, 0.1, 0.04), dark, feeder).position.z = 0.5;
  for (const x of [-0.28, 0.28]) {
    add(rod(0.22, 0.12, 'z'), steel, feeder).position.set(x, -0.08, 0.58);
    add(rod(0.07, 0.18, 'z'), dark, feeder).position.set(x, -0.08, 0.6);
  }
  add(rod(0.3, 0.75, 'z'), dark, feeder).position.set(0.1, 0, -0.8);
  add(rod(0.17, 0.3, 'x'), steel, feeder).position.x = 0.95;
  add(rod(0.2, 0.3, 'x'), dark, feeder).position.x = -0.95;
  return feeder;
}

export function urArm(stage: StageTools, root: Group): Arm {
  const { add, metal, dark, steel, paint } = stage;
  const cap = paint('#8db4c6', { roughness: 0.42 }), shell = paint('#c9c7c2', { metalness: 0.72, roughness: 0.38 });
  const rubber = paint('#191818', { roughness: 0.72 }), yellow = paint(YELLOW, { roughness: 0.42 });
  add(rod(1.15, 0.22), dark, root).position.y = 0.11;
  bolts(stage, root, 0.98, 6, 'y', [0, 0.24, 0]);
  add(rod(0.92, 0.55), shell, root).position.y = 0.45;
  const base = new Group();
  root.add(base);
  add(rod(0.82, 1.55), shell, base).position.y = 1.2;
  add(rod(0.84, 0.05), dark, base).position.y = 0.76;
  const joint = (parent: Group, radius: number, length: number, z: number) => {
    const out = Math.sign(z || 1), end = z + out * (length / 2);
    add(rod(radius, length, 'z'), shell, parent).position.z = z;
    add(rod(radius * 1.015, 0.05, 'z'), dark, parent).position.z = z - out * length * 0.12;
    add(rod(radius * 0.97, 0.14, 'z'), cap, parent).position.z = end + out * 0.07;
    add(rod(radius * 0.6, 0.06, 'z', radius * 0.6), shell, parent).position.z = end + out * 0.16;
  };
  const collar = (parent: Group, radius: number, x: number, z: number) => {
    add(rod(radius * 1.12, 0.34, 'x'), shell, parent).position.set(x, 0, z);
    add(rod(radius * 1.13, 0.05, 'x'), dark, parent).position.set(x, 0, z);
  };
  const shoulder = new Group();
  shoulder.position.y = 1.81;
  base.add(shoulder);
  joint(shoulder, 0.82, 1.9, 0.6);
  add(rod(0.56, 5.1, 'x'), shell, shoulder).position.set(3.06, 0, 1.15);
  collar(shoulder, 0.56, 0.95, 1.15);
  collar(shoulder, 0.56, 5.2, 1.15);
  const elbow = new Group();
  elbow.position.x = 6.13;
  shoulder.add(elbow);
  joint(elbow, 0.68, 1.7, 0.75);
  add(rod(0.44, 4.7, 'x'), shell, elbow).position.set(2.86, 0, 0.1);
  collar(elbow, 0.44, 0.85, 0.1);
  collar(elbow, 0.44, 4.95, 0.1);
  const wrist = new Group();
  wrist.position.x = 5.72;
  elbow.add(wrist);
  joint(wrist, 0.47, 1.1, 0.1);
  add(rod(0.45, 0.62), shell, wrist).position.y = -0.55;
  add(rod(0.46, 0.05), dark, wrist).position.y = -0.62;
  add(rod(0.4, 0.95, 'z'), shell, wrist).position.set(0, -0.8, 0.1);
  add(rod(0.39, 0.12, 'z'), cap, wrist).position.set(0, -0.8, -0.44);
  add(rod(0.34, 0.24), metal, wrist).position.y = -1.1;

  const torch = addTorch(stage, wrist, 1.2, 0.85);
  const feeder = addFeeder(stage, elbow, yellow);
  feeder.position.set(0.05, 1.45, 0.75);
  feeder.rotation.z = 0.3;
  add(block(0.7, 0.9, 0.4, 0.05), dark, elbow).position.set(0, 0.75, 0.75);

  // Yellow cuffs protect both ends of the torch hose.
  add(rod(0.27, 0.6), yellow, torch).position.set(0.85, 0, 0);
  add(rod(0.27, 0.5, 'x'), yellow, feeder).position.x = 1.25;
  const strap = (parent: Group, x: number, z: number, radius: number) => {
    add(rod(radius + 0.03, 0.16, 'x'), dark, parent).position.set(x, 0, z);
    add(block(0.22, 0.34, 0.34, 0.04), dark, parent).position.set(x, radius + 0.1, z);
  };
  strap(shoulder, 1.9, 1.15, 0.56);
  strap(shoulder, 4.2, 1.15, 0.56);
  const hoses = [
    hose(stage, root, [anchor(feeder, 1.4, 0), anchor(feeder, 2.4, 0.25), anchor(elbow, 4.3, 2.3, 0.4), anchor(wrist, 0.85, 1.4), anchor(torch, 0.85, 0.2)], 0.2, rubber, 90),
    hose(stage, root, [anchor(root, -2.3, 0.25, -1.2), anchor(root, -1.5, 0.3, 0.6), anchor(shoulder, 0.7, 1.15, 1.6), anchor(shoulder, 1.9, 0.86, 1.15), anchor(shoulder, 4.2, 0.86, 1.15), anchor(feeder, -1.8, -0.1), anchor(feeder, -1.05, 0)], 0.17, rubber, 90),
    hose(stage, root, [anchor(root, -2.3, 0.2, -1), anchor(root, -1.3, 0.15, 0.9), anchor(shoulder, 0.8, 1.35, 1.4), anchor(shoulder, 1.9, 0.98, 1), anchor(shoulder, 4.2, 0.98, 1), anchor(feeder, -1.5, 0.35, 0.1), anchor(feeder, -0.8, 0.35)], 0.05, paint('#b8412c', { roughness: 0.6 })),
  ];
  add(rod(0.12, 0.4), steel, root).position.set(-0.75, 0.55, -0.6);
  return { base, shoulder, elbow, wrist, links: [6.13, 5.72], offset: [0, 1.81], drop: 1.2, bend: () => hoses.forEach((draw) => draw()) };
}

export function yaskawaArm(stage: StageTools, root: Group): Arm {
  const { add, dark, metal, steel, paint } = stage;
  const blue = paint('#1f55a6', { roughness: 0.34, metalness: 0.12 }), rubber = paint('#191818', { roughness: 0.72 });
  add(block(3.5, 3.5, 0.28).rotateX(Math.PI / 2), dark, root).position.y = 0.14;
  for (const x of [-1.4, 1.4]) for (const z of [-1.4, 1.4]) add(rod(0.17, 0.2, 'y', 0.17, 6), steel, root).position.set(x, 0.36, z);
  add(rod(1.5, 0.5, 'y', 1.32), blue, root).position.y = 0.52;
  add(rod(1.25, 0.9), blue, root).position.y = 1.2;
  add(block(1, 0.95, 1.5), blue, root).position.set(-1.35, 0.85, 0);
  for (const z of [-0.4, 0, 0.4]) add(rod(0.15, 0.25, 'x'), dark, root).position.set(-1.95, 0.9, z);
  const base = new Group();
  root.add(base);
  add(rod(1.42, 0.1), dark, base).position.y = 1.7;
  add(rod(1.4, 0.55, 'y', 1.3), blue, base).position.y = 2.02;
  bolts(stage, base, 1.18, 10, 'y', [0, 2.32, 0], 0.07);
  // The turret sweeps forward from the turntable to the shoulder.
  const turret = new Shape();
  turret.moveTo(-1.15, 2.2);
  turret.bezierCurveTo(-1.2, 3.4, -0.35, 3.6, 0.35, 4.7);
  turret.bezierCurveTo(0.7, 5.6, 2.3, 5.7, 2.6, 4.6);
  turret.bezierCurveTo(2.65, 3.6, 1.5, 3.3, 1.25, 2.2);
  turret.closePath();
  add(slab(turret, 1.35, 0.16), blue, base).position.z = -0.35;
  add(rod(0.52, 1, 'z'), dark, base).position.set(1.55, 4.5, -1.45);
  for (let i = 0; i < 5; i++) add(rod(0.56, 0.05, 'z'), steel, base).position.set(1.55, 4.5, -1.15 - i * 0.16);
  add(rod(0.45, 1), dark, base).position.set(-0.55, 3.75, -0.35);

  // Enclosed wire reel on the back of the turret.
  const reel = new Group();
  reel.position.set(-1.5, 4.15, -0.35);
  base.add(reel);
  add(rod(0.92, 0.62, 'z'), paint('#b07a4c', { metalness: 0.8, roughness: 0.35 }), reel);
  for (const z of [-0.36, 0.36]) {
    add(rod(1.2, 0.07, 'z'), dark, reel).position.z = z;
    add(new TorusGeometry(1.2, 0.05, 8, 40), dark, reel).position.z = z;
  }
  add(rod(0.3, 0.95, 'z'), steel, reel);
  add(block(1.4, 0.3, 0.3, 0.05), dark, reel).position.set(0.7, -0.35, 0);

  const shoulder = new Group();
  shoulder.position.set(1.55, 4.5, 0);
  base.add(shoulder);
  add(rod(1.02, 0.9, 'z'), blue, shoulder).position.z = 0.75;
  add(limb(6.14, 0.85, [1, 0.55, 0.86], 0.78), blue, shoulder).position.z = 0.75;
  add(rod(0.74, 0.1, 'z'), dark, shoulder).position.z = 1.24;
  bolts(stage, shoulder, 0.86, 8, 'z', [0, 0, 1.2], 0.06);

  const elbow = new Group();
  elbow.position.x = 6.14;
  shoulder.add(elbow);
  add(rod(0.86, 0.9, 'z'), blue, elbow).position.z = 0.75;
  add(rod(0.62, 0.1, 'z'), dark, elbow).position.z = 1.24;
  bolts(stage, elbow, 0.73, 8, 'z', [0, 0, 1.2], 0.055);
  add(block(2.2, 1.5, 1.15, 0.2), blue, elbow).position.set(-0.1, 0.05, -0.25);
  add(rod(0.42, 0.6, 'z'), dark, elbow).position.set(-0.5, 0, -1.1);
  // Hollow upper arm. The torch cable runs inside it.
  const forearm = new Shape();
  forearm.moveTo(0.5, -0.72);
  forearm.lineTo(3.1, -0.58);
  forearm.bezierCurveTo(4.3, -0.5, 5, -0.42, 5.75, -0.4);
  forearm.lineTo(5.75, 0.4);
  forearm.bezierCurveTo(4.8, 0.45, 4, 0.72, 3, 0.74);
  forearm.lineTo(0.5, 0.74);
  forearm.closePath();
  add(slab(forearm, 1.05, 0.2), blue, elbow).position.z = -0.25;
  add(rod(0.52, 0.16, 'x'), dark, elbow).position.set(5.85, 0, -0.1);
  const name = lettering('YASKAWA', '#ffffff', 2.5, 0.5);
  for (const [z, turn] of [[0.3, 0], [-0.8, Math.PI]]) {
    const decal = add(name.geometry, name.material, elbow);
    decal.position.set(2.6, 0.06, z);
    decal.rotation.y = turn;
    decal.castShadow = false;
  }

  const wrist = new Group();
  wrist.position.x = 6.4;
  elbow.add(wrist);
  for (const z of [-0.46, 0.46]) add(rod(0.44, 0.26, 'z'), blue, wrist).position.z = z;
  for (const z of [-0.61, 0.61]) add(rod(0.3, 0.06, 'z'), dark, wrist).position.z = z;
  for (const z of [-0.44, 0.44]) add(block(0.85, 0.56, 0.2, 0.05), blue, elbow).position.set(6.05, 0, z);
  add(rod(0.38, 0.62, 'z'), steel, wrist);
  add(rod(0.4, 0.5, 'y', 0.36), blue, wrist).position.y = -0.45;
  for (let i = 0; i < 4; i++) add(rod(0.43 - (i % 2) * 0.05, 0.08), rubber, wrist).position.y = -0.7 - i * 0.075;

  const torch = addTorch(stage, wrist, 1, 0);
  const feeder = addFeeder(stage, elbow, dark);
  feeder.position.set(-0.25, 1.55, -0.25);
  add(block(1.5, 0.12, 0.8, 0.04), paint(YELLOW, { roughness: 0.42 }), feeder).position.y = 0.62;
  add(block(1.1, 0.4, 0.6, 0.05), steel, elbow).position.set(-0.25, 0.92, -0.25);

  const clamp = (parent: Group, x: number, y: number, z: number, tilt = 0) => {
    const mesh = add(block(0.34, 0.62, 0.62, 0.06), dark, parent);
    mesh.position.set(x, y, z);
    mesh.rotation.z = tilt;
    return anchor(parent, x, y + 0.12, z);
  };
  const low = clamp(shoulder, 1.4, 1.35, 0.75, 0.3), high = clamp(shoulder, 4.7, 1.4, 0.75, -0.3);
  const hoses = [
    // Power, water, and control bundle along the outside of the lower arm.
    hose(stage, root, [anchor(root, -2.05, 0.9, 0.4), anchor(root, -2.6, 1.5, 1), anchor(base, -0.6, 4.6, 1), low, high, anchor(elbow, -1.7, 1.7, 0.4), anchor(feeder, -1.05, 0)], 0.21, rubber, 110),
    hose(stage, root, [anchor(feeder, 1.05, 0), anchor(feeder, 1.7, -0.1), anchor(elbow, 2.2, 1.05, -0.25), anchor(elbow, 2.5, 0.6, -0.25)], 0.17, rubber, 40),
    hose(stage, root, [anchor(reel, 0, 1.15), anchor(reel, 0.5, 2.4), anchor(elbow, -2.1, 2.3, -0.3), anchor(feeder, -0.85, 0.3)], 0.055, paint(YELLOW, { roughness: 0.5 })),
    hose(stage, root, [anchor(root, -2.05, 0.9, -0.4), anchor(root, -2.5, 1.7, 0.4), anchor(base, -0.8, 4.4, 0.75), anchor(shoulder, 1.6, 1.7, 0.45), anchor(shoulder, 4.6, 1.7, 0.45), anchor(feeder, -1.5, 0.5, 0.2), anchor(feeder, -0.8, 0.45, 0.2)], 0.05, paint('#3a86b8', { roughness: 0.6 })),
    // The cable leaves the hollow arm beside the wrist and enters the torch.
    hose(stage, root, [anchor(elbow, 5.7, 0.2, 0.1), anchor(wrist, 0.5, 0.75, 0.1), anchor(wrist, 0.75, -0.3, 0.1), anchor(torch, 0.4, -0.45), anchor(torch, 0.05, -0.75)], 0.12, rubber, 40),
  ];
  add(rod(0.2, 0.2, 'x'), metal, elbow).position.set(5.7, 0.2, 0.1);
  return { base, shoulder, elbow, wrist, links: [6.14, 6.4], offset: [1.55, 4.5], drop: 1, bend: () => hoses.forEach((draw) => draw()) };
}

/** Yellow and black welding power source with a gas cylinder on its cart. */
export function addPowerSource(stage: StageTools, parent: Group) {
  const { add, dark, metal, steel, paint } = stage;
  const yellow = paint(YELLOW, { roughness: 0.42 }), black = paint('#22211f', { roughness: 0.6 });
  const unit = new Group();
  parent.add(unit);
  add(block(2.3, 0.35, 4.6), black, unit).position.set(0, 0.5, -0.5);
  for (const x of [-1, 1]) for (const z of [-2.3, 1.4]) add(rod(0.36, 0.2, 'x'), dark, unit).position.set(x, 0.36, z);
  add(block(2, 2.6, 3.2, 0.14), black, unit).position.y = 2.05;
  for (const x of [-1.02, 1.02]) add(block(0.08, 1.7, 2.5, 0.03), yellow, unit).position.set(x, 2.1, 0);
  add(block(2.06, 0.5, 3.26, 0.1), yellow, unit).position.y = 3.35;
  const screen = add(box(1, 0.42, 0.04), new MeshBasicMaterial({ color: '#7fd0e6' }), unit);
  screen.position.set(-0.2, 2.85, 1.62);
  screen.castShadow = false;
  add(rod(0.17, 0.16, 'z'), steel, unit).position.set(0.65, 2.85, 1.66);
  for (let i = 0; i < 6; i++) add(box(1.5, 0.07, 0.05), dark, unit).position.set(0, 1.25 + i * 0.17, 1.61);
  for (const x of [-0.5, 0.5]) add(rod(0.17, 0.2, 'z'), steel, unit).position.set(x, 2.38, 1.65);
  for (const z of [-0.9, 0.9]) add(rod(0.07, 0.4), metal, unit).position.set(0, 3.75, z);
  add(rod(0.08, 2, 'z'), metal, unit).position.set(0, 3.95, 0);
  const gas = new Group();
  gas.position.set(0, 0.7, -2.2);
  unit.add(gas);
  add(rod(0.58, 5), paint('#5d6b63', { metalness: 0.35, roughness: 0.45 }), gas).position.y = 2.5;
  add(rod(0.58, 0.5, 'y', 0.24), paint('#5d6b63', { metalness: 0.35, roughness: 0.45 }), gas).position.y = 5.25;
  add(rod(0.13, 0.4), paint('#b9975a', { metalness: 0.9, roughness: 0.3 }), gas).position.y = 5.65;
  add(rod(0.2, 0.1, 'z'), steel, gas).position.set(0, 5.75, 0.25);
  add(new TorusGeometry(0.6, 0.05, 6, 28).rotateX(Math.PI / 2), steel, gas).position.y = 2.4;
  return unit;
}

/** Fixture table with a hole grid, a base plate, and two clamps. */
export function addTable(stage: StageTools, parent: Group, center: [number, number]) {
  const { add, many, dark, steel, metal, paint } = stage;
  const table = new Group();
  table.position.set(center[0], 0, center[1]);
  parent.add(table);
  add(block(5, 5, 0.32, 0.05).rotateX(Math.PI / 2), paint('#2b2a29', { metalness: 0.6, roughness: 0.42 }), table).position.y = 0.17;
  const holes = many(rod(0.085, 0.012, 'y', 0.085, 14), paint('#080807', { roughness: 1 }), 81, table), matrix = new Matrix4();
  for (let i = 0; i < 81; i++) holes.setMatrixAt(i, matrix.makeTranslation(((i % 9) - 4) * 0.56, 0.336, (Math.floor(i / 9) - 4) * 0.56));
  add(block(3.1, 3.1, 0.1, 0.02).rotateX(Math.PI / 2), paint('#77736d', { metalness: 0.85, roughness: 0.45 }), table).position.y = 0.38;
  for (const side of [-1, 1]) {
    const clamp = new Group();
    clamp.position.set(side * 1.95, 0.33, side * 0.9);
    clamp.rotation.y = side > 0 ? Math.PI : 0;
    table.add(clamp);
    add(rod(0.16, 0.6), steel, clamp).position.y = 0.3;
    add(block(1, 0.18, 0.3, 0.04), dark, clamp).position.set(0.35, 0.5, 0);
    add(rod(0.06, 0.62, 'y', 0.06, 10), metal, clamp).position.set(0.7, 0.45, 0);
    add(rod(0.13, 0.07), steel, clamp).position.set(0.7, 0.14, 0);
    add(rod(0.035, 0.5, 'x'), steel, clamp).position.set(0.7, 0.72, 0);
  }
  return table;
}
