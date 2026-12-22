import { BufferAttribute, BufferGeometry, ConeGeometry, DoubleSide, ExtrudeGeometry, Group, MeshBasicMaterial, MeshStandardMaterial, Path, Plane, Shape, TorusGeometry, Vector3 } from 'three';
import { approach, box, rod, type ModelFactory } from './stage';


// Centimeters, rounded. This shows the change in shape. It is not a copy of the flight drawing.
const EYE = 3.5;
const HOLE = 1.22;

function holes(shape: Shape) {
  for (const x of [-EYE, EYE]) {
    const hole = new Path();
    hole.absarc(x, 0, HOLE, 0, Math.PI * 2);
    shape.holes.push(hole);
  }
  return shape;
}

/** A sloped wall through four corners with some thickness along `normal`. */
function wall(corners: [number, number, number][], push: [number, number, number]) {
  const all = [...corners, ...corners.map(([x, y, z]) => [x + push[0], y + push[1], z + push[2]])];
  const faces = [[0, 1, 2, 3], [7, 6, 5, 4], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]];
  const position = faces.flatMap(([a, b, c, d]) => [a, b, c, a, c, d].flatMap((i) => all[i]));
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(position), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const createShroud: ModelFactory = (stage) => {
  const { root, renderer, add, colors } = stage;
  renderer.localClippingEnabled = true;
  const keepOld = new Plane(), keepNew = new Plane();
  const skin = (color: string, plane: Plane) => new MeshStandardMaterial({
    color, roughness: 0.55, metalness: 0.05, side: DoubleSide, clippingPlanes: [plane], clipShadows: true,
  });
  const before = skin('#77716a', keepOld), after = skin(`#${colors.accent.getHexString()}`, keepNew);

  const original = new Group(), revised = new Group();
  root.add(original, revised);

  // Original: a closed tub with a pocket around each lens.
  const back = new Shape();
  back.moveTo(-6.4, -0.5).quadraticCurveTo(-6.3, -1.9, -4.9, -1.9).lineTo(4.9, -1.9).quadraticCurveTo(6.3, -1.9, 6.4, -0.5)
    .lineTo(6.4, 0.6).lineTo(5, 2.1).lineTo(4.4, 2.3).lineTo(4.4, 3.4).lineTo(1.4, 3.4).lineTo(1.4, 2.2)
    .lineTo(-1.4, 2.2).lineTo(-1.4, 3.4).lineTo(-4.4, 3.4).lineTo(-4.4, 2.3).lineTo(-5, 2.1).lineTo(-6.4, 0.6);
  add(new ExtrudeGeometry(holes(back), { depth: 0.25, bevelEnabled: false, curveSegments: 32 }), before, original);
  const rim = new Shape();
  const loop = (path: Path, w: number, h: number, r: number, cx = 0) => {
    path.moveTo(cx - w + r, -h).lineTo(cx + w - r, -h).quadraticCurveTo(cx + w, -h, cx + w, -h + r).lineTo(cx + w, h - r)
      .quadraticCurveTo(cx + w, h, cx + w - r, h).lineTo(cx - w + r, h).quadraticCurveTo(cx - w, h, cx - w, h - r)
      .lineTo(cx - w, -h + r).quadraticCurveTo(cx - w, -h, cx - w + r, -h);
  };
  loop(rim, 5.6, 1.9, 0.9);
  for (const [cx, w] of [[-EYE, 1.93], [0, 1.37], [EYE, 1.93]]) {
    const pocket = new Path();
    loop(pocket, w, 1.75, 0.76, cx);
    rim.holes.push(pocket);
  }
  add(new ExtrudeGeometry(rim, { depth: 2.6, bevelEnabled: false, curveSegments: 12 }), before, original).position.z = 0.25;

  // Revised: one flared wall per side and an open center.
  const plate = new Shape();
  plate.moveTo(-7, -2).lineTo(7, -2).lineTo(7, 2.9).lineTo(4.2, 2.9).lineTo(4.2, 3.1).lineTo(1.6, 3.1).lineTo(1.6, 1.8)
    .lineTo(-1.6, 1.8).lineTo(-1.6, 3.1).lineTo(-4.2, 3.1).lineTo(-4.2, 2.9).lineTo(-7, 2.9);
  add(new ExtrudeGeometry(holes(plate), { depth: 0.25, bevelEnabled: false, curveSegments: 32 }), after, revised);
  for (const s of [-1, 1]) {
    add(wall([[s * 7, -2, 0], [s * 7, 2.9, 0], [s * 8.4, 3.9, 2.75], [s * 8.4, -2, 2.75]], [s * -0.2, 0, 0.12]), after, revised);
    add(wall([[s * 4.2, 2.9, 0], [s * 7, 2.9, 0], [s * 8.4, 3.9, 2.75], [s * 4.2, 3.9, 2.75]], [0, -0.2, 0.12]), after, revised);
  }

  // Simple camera bodies and the space each lens needs to see through.
  const cones: Group[] = [];
  const view = new MeshBasicMaterial({ color: '#2f5f86', transparent: true, opacity: 0.2, depthWrite: false, side: DoubleSide, toneMapped: false });
  for (const x of [-EYE, EYE]) {
    add(box(2.9, 2.9, 1.8), stage.dark).position.set(x, 0, -1.1);
    add(rod(1.05, 1, 'z'), stage.dark).position.set(x, 0, 0.1);
    add(rod(0.72, 0.1, 'z'), stage.steel).position.set(x, 0, 0.62);
    const group = new Group();
    root.add(group);
    const cone = add(new ConeGeometry(2.6, 5, 48, 1, true).rotateX(-Math.PI / 2), view, group);
    cone.castShadow = cone.receiveShadow = false;
    cone.position.set(x, 0, 3.1);
    const ring = add(new TorusGeometry(2.6, 0.035, 8, 64), stage.dark, group);
    ring.position.set(x, 0, 5.6);
    ring.castShadow = false;
    cones.push(group);
  }
  const edge = add(rod(0.035, 1), new MeshBasicMaterial({ color: colors.ink }));
  edge.castShadow = false;
  const normal = new Vector3(), point = new Vector3();

  let split = 0, look = 0;
  return {
    view: { width: 19, height: 10, center: -0.1, yaw: -0.42, pitch: 0.3, floor: -2.4 },
    update(values, dt) {
      const still = stage.reducedMotion();
      const target = Number(values.split), wanted = values.cones ? 1 : 0;
      split = still ? target : approach(split, target, 12, dt);
      look = still ? wanted : approach(look, wanted, 7, dt);
      // The revised part appears to the left of the divider.
      const x = -9 + split * 18;
      root.updateMatrixWorld();
      normal.set(1, 0, 0).transformDirection(root.matrixWorld);
      point.set(x, 0, 0).applyMatrix4(root.matrixWorld);
      keepOld.setFromNormalAndCoplanarPoint(normal, point);
      keepNew.setFromNormalAndCoplanarPoint(normal.negate(), point);
      edge.visible = split > 0.02 && split < 0.98;
      edge.position.set(x, 0.9, 1.4);
      edge.scale.y = 7;
      cones.forEach((group) => { group.visible = look > 0.01; group.scale.setScalar(Math.max(0.01, look)); });
      stage.readout(split < 0.05 ? 'Original shroud' : split > 0.95 ? 'My revision' : 'My revision on the left, original on the right');
      return split !== target || look !== wanted;
    },
  };
};
