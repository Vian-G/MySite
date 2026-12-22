import { BufferAttribute, BufferGeometry, ConeGeometry, Fog, Group, LineBasicMaterial, LineSegments, Matrix4, Shape, ExtrudeGeometry, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { CRUISE, FLIGHT_STEP, FlightModel } from '@/lib/flight-model';
import { approach, box, rod, type ModelFactory } from './stage';
import { loft } from './loft';

const FEET = 1 / 12;
const RINGS = 5;
const SPACING = 1500;

export const createFlight: ModelFactory = (stage) => {
  const { scene, add, many, paint, colors } = stage;
  scene.fog = new Fog(colors.wash, 90, 400);

  const plane = new Group();
  scene.add(plane);
  const white = paint('#f3efe6', { roughness: 0.35 }), glass = paint('#3b4a55', { metalness: 0.4, roughness: 0.15 });
  const stripe = paint(colors.accent, { roughness: 0.4 });
  // Nose toward -z. Drawn from simple lofts at roughly Cessna 172 proportions.
  add(loft([[-1.62, 0.2, 0.2, 0.02], [-1.5, 0.34, 0.3, 0.02], [-0.7, 0.42, 0.42, 0], [0.1, 0.42, 0.46, 0.04], [0.9, 0.28, 0.32, 0.1], [2.7, 0.06, 0.12, 0.2]]), white, plane);
  add(loft([[-0.62, 0.2, 0.06, 0.36], [-0.3, 0.35, 0.28, 0.38], [0.35, 0.34, 0.28, 0.38], [0.95, 0.14, 0.08, 0.34]]), glass, plane);
  add(loft([[-1.45, 0.352, 0.05, 0.02], [-0.7, 0.432, 0.055, 0.0], [0.1, 0.432, 0.06, 0.02], [0.9, 0.292, 0.04, 0.1], [2.5, 0.085, 0.02, 0.19]]), stripe, plane);
  const wing = (span: number, chord: number, tip: number, thickness: number) => {
    const shape = new Shape();
    shape.moveTo(-span, -tip / 2).lineTo(-span * 0.45, -chord / 2).lineTo(span * 0.45, -chord / 2).lineTo(span, -tip / 2)
      .lineTo(span, tip / 2).lineTo(span * 0.45, chord / 2).lineTo(-span * 0.45, chord / 2).lineTo(-span, tip / 2);
    return new ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }).rotateX(Math.PI / 2);
  };
  add(wing(3.6, 1.05, 0.75, 0.05), stripe, plane).position.set(0, 0.72, -0.1);
  add(wing(1.15, 0.7, 0.45, 0.02), stripe, plane).position.set(0, 0.26, 2.4);
  for (const x of [-3.45, 3.45]) add(box(0.32, 0.14, 0.84), white, plane).position.set(x, 0.69, -0.1);
  const fin = new Shape();
  fin.moveTo(-0.75, 0).lineTo(0.3, 0).lineTo(0.42, 1).lineTo(0.05, 1).lineTo(-0.3, 0.3);
  add(new ExtrudeGeometry(fin, { depth: 0.05, bevelEnabled: false }).rotateY(-Math.PI / 2), stripe, plane).position.set(0.025, 0.28, 2.4);
  const strut = rod(0.035, 1.75);
  for (const side of [-1, 1]) {
    const brace = add(strut, white, plane);
    brace.position.set(side * 1.05, 0.2, -0.1);
    brace.rotation.z = side * -0.93;
    const leg = add(rod(0.035, 0.85), white, plane);
    leg.position.set(side * 0.55, -0.55, 0.15);
    leg.rotation.z = side * 0.75;
    add(rod(0.19, 0.12, 'x'), stage.dark, plane).position.set(side * 0.85, -0.86, 0.15);
  }
  add(rod(0.03, 0.5), white, plane).position.set(0, -0.6, -1.15);
  add(rod(0.17, 0.11, 'x'), stage.dark, plane).position.set(0, -0.84, -1.15);
  const prop = new Group();
  prop.position.set(0, 0.02, -1.7);
  plane.add(prop);
  add(new SphereGeometry(0.15, 20, 12), stripe, prop);
  add(box(0.1, 1.7, 0.03), stage.dark, prop);

  // The ground follows the plane in whole grid steps, so the world never ends.
  const world = new Group();
  scene.add(world);
  const extent = 420, step = 10;
  const points: number[] = [];
  for (let i = -extent; i <= extent; i += step) points.push(-extent, 0, i, extent, 0, i, i, 0, -extent, i, 0, extent);
  const lines = new BufferGeometry();
  lines.setAttribute('position', new BufferAttribute(new Float32Array(points), 3));
  world.add(new LineSegments(lines, new LineBasicMaterial({ color: '#b3a68e' })));
  const hills = many(new ConeGeometry(1, 1, 7).translate(0, 0.5, 0), paint('#8f7350', { roughness: 1 }), 150, scene);
  hills.castShadow = false;
  const rings = Array.from({ length: RINGS }, () => add(new TorusGeometry(7, 0.35, 12, 56), stripe, scene));

  const model = new FlightModel();
  const matrix = new Matrix4(), place = new Vector3(), look = new Vector3(), eye = new Vector3();
  let time = 0, resets = 0, passed = 0, camYaw = 0, bank = 0;
  const course = (i: number) => new Vector3(
    Math.sin(i * 0.8) * 500 * Math.min(1, i / 2), 600 + Math.sin(i * 1.3) * 140 * Math.min(1, i / 2), -SPACING * (i + 1));
  let first = 0;
  const hash = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };

  return {
    view: { width: 30, height: 18, center: 0, yaw: 0, pitch: 0.2, floor: null },
    update(values, dt) {
      if (Number(values.resets) !== resets) {
        resets = Number(values.resets);
        Object.assign(model, new FlightModel());
        time = passed = first = camYaw = 0;
      }
      const flying = Boolean(values.flying);
      const controls = { pitch: Number(values.pitch), roll: Number(values.roll), yaw: Number(values.yaw) };
      if (flying) {
        time += dt;
        while (time >= FLIGHT_STEP) { model.step(controls); time -= FLIGHT_STEP; }
        prop.rotation.z += dt * 38;
      }
      place.set(model.x, model.altitude, model.z).multiplyScalar(FEET);
      plane.position.copy(place);
      plane.rotation.set(model.pitch, -model.heading, -model.bank, 'YXZ');
      world.position.set(Math.round(place.x / step) * step, 0, Math.round(place.z / step) * step);

      const tile = 70, cx = Math.round(place.x / tile), cz = Math.round(place.z / tile);
      let count = 0;
      for (let i = -6; i <= 6 && count < 150; i++) for (let j = -6; j <= 5 && count < 150; j++) {
        const gx = cx + i, gz = cz + j;
        if (hash(gx, gz) < 0.35) continue;
        const height = 5 + hash(gz, gx) * 20, wide = 10 + hash(gx + 9, gz) * 16;
        matrix.makeScale(wide, height, wide).setPosition((gx + hash(gx, gz + 5) - 0.5) * tile, -0.1, (gz + hash(gx + 5, gz) - 0.5) * tile);
        hills.setMatrixAt(count++, matrix);
      }
      hills.count = count;
      hills.instanceMatrix.needsUpdate = true;

      rings.forEach((ring, i) => {
        ring.position.copy(course(first + i)).multiplyScalar(FEET);
      });
      const next = rings[0].position;
      if (place.z < next.z) {
        if (Math.hypot(place.x - next.x, place.y - next.y) < 7.4) passed += 1;
        first += 1;
      }

      camYaw = stage.reducedMotion() ? model.heading : approach(camYaw, model.heading, 2.6, dt);
      bank = stage.reducedMotion() ? 0 : approach(bank, model.bank, 3, dt);
      stage.readout(`${Math.round((CRUISE + model.long[0]) * 0.5925)} knots · ${Math.round(model.altitude)} ft · ${passed} ${passed === 1 ? 'ring' : 'rings'}`);
      return flying;
    },
    moveCamera(camera) {
      const back = camera.aspect < 1.2 ? 19 : 12.5;
      eye.set(Math.sin(camYaw) * -back, 3.4, Math.cos(camYaw) * back).add(plane.position);
      if (eye.y < 1.5) eye.y = 1.5;
      camera.fov = 38;
      camera.position.copy(eye);
      look.set(Math.sin(camYaw) * 14, 0.8, -Math.cos(camYaw) * 14).add(plane.position);
      camera.up.set(Math.sin(bank * 0.18) * Math.cos(camYaw), Math.cos(bank * 0.18), 0);
      camera.lookAt(look);
      camera.updateProjectionMatrix();
    },
  };
};
