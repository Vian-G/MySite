import {
  ACESFilmicToneMapping, BoxGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  HemisphereLight, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Path, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, Shape, Vector3, WebGLRenderer,
  type BufferGeometry, type Material,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// Inches. Plate, rib, and hole spacing follow the Tread_Grouser drawing. The frame,
// sprockets, and motor are simplified, so treat the assembly as an illustration.
const WIDTH = 6;
const PLATE = { length: 2.375, thickness: 0.0625, ribHeight: 0.456, ribThickness: 0.083, ribOffset: -0.292 };
const PITCH = 2.66;
const LINKS = 30;
const RADIUS = 4;
const STRAIGHT = (LINKS * PITCH - 2 * Math.PI * RADIUS) / 2;
const LOOP = LINKS * PITCH;
const IMPRINTS = 26;
const HOME_YAW = -0.52;

export const trackParts = ['Grouser', 'Drive tooth', 'Sprocket', 'Side plate', 'Motor'] as const;

export interface TrackScene {
  setExploded(exploded: boolean): void;
  setRunning(running: boolean): void;
  setReducedMotion(reduced: boolean): void;
  setVisible(visible: boolean): void;
  /** Rolls the track by a distance in inches. */
  roll(distance: number): void;
  /** Turns the model, in radians. */
  turn(angle: number): void;
  dispose(): void;
}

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

export function createTrackScene(
  canvas: HTMLCanvasElement,
  labels: (HTMLElement | null)[],
  onReady: () => void,
  onSlow: () => void,
): TrackScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.8;

  const camera = new PerspectiveCamera(24, 1, 1, 400);
  const root = new Group();
  root.position.y = 0.5;
  scene.add(root);

  scene.add(new HemisphereLight('#fff6e6', '#8f7b61', 0.35));
  const sun = new DirectionalLight('#fff1d8', 3.4);
  sun.position.set(-16, 34, 22);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -29, right: 29, top: 21, bottom: -21, near: 1, far: 90 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 2.5;
  scene.add(sun);

  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => new Color(styles.getPropertyValue(name).trim());
  const aluminum = new MeshStandardMaterial({ color: '#bdbab4', metalness: 0.88, roughness: 0.34 });
  const steel = new MeshStandardMaterial({ color: '#8d8981', metalness: 0.8, roughness: 0.32 });
  const dark = new MeshStandardMaterial({ color: '#35312c', metalness: 0.5, roughness: 0.5 });
  const accent = new MeshStandardMaterial({ color: token('--site-accent'), metalness: 0.05, roughness: 0.62 });
  const imprint = new MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
  const ground = new ShadowMaterial({ color: '#4a3524', opacity: 0.26 });

  const geometries: BufferGeometry[] = [];
  const own = <T extends BufferGeometry>(geometry: T) => { geometries.push(geometry); return geometry; };
  const instanced: InstancedMesh[] = [];
  const instances = (geometry: BufferGeometry, material: Material, count: number, shadows = true) => {
    const mesh = new InstancedMesh(own(geometry), material, count);
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    mesh.frustumCulled = false;
    instanced.push(mesh);
    root.add(mesh);
    return mesh;
  };
  const solid = (geometry: BufferGeometry, material: Material, parent: Group) => {
    const mesh = new Mesh(geometry, material);
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  const plates = instances(new BoxGeometry(PLATE.length, PLATE.thickness, WIDTH), aluminum, LINKS);
  const ribs = instances(new BoxGeometry(PLATE.ribThickness, PLATE.ribHeight, WIDTH)
    .translate(PLATE.ribOffset, PLATE.ribHeight / 2, 0), aluminum, LINKS);
  const teeth = instances(toothGeometry(), accent, LINKS);
  const hinges = instances(new CylinderGeometry(0.13, 0.13, WIDTH, 10).rotateX(Math.PI / 2), steel, LINKS);
  const bolts = instances(new CylinderGeometry(0.15, 0.17, 0.1, 10).translate(0, 0.08, 0), dark, LINKS * 4);
  const marks = instances(new PlaneGeometry(0.34, WIDTH).rotateX(-Math.PI / 2), imprint, IMPRINTS, false);

  const discGeometry = own(sprocketDiscGeometry());
  const barGeometry = own(new CylinderGeometry(0.2, 0.2, 4.2, 12).rotateX(Math.PI / 2));
  const axleGeometry = own(new CylinderGeometry(0.36, 0.36, 7.4, 20).rotateX(Math.PI / 2));
  const sprockets = [-1, 1].map((side) => {
    const group = new Group();
    group.position.set((side * STRAIGHT) / 2, RADIUS, 0);
    for (const z of [-2.1, 1.91]) solid(discGeometry, aluminum, group).position.z = z;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      solid(barGeometry, steel, group).position.set(Math.cos(a) * 2.8, Math.sin(a) * 2.8, 0);
    }
    solid(axleGeometry, dark, group);
    root.add(group);
    return group;
  });

  const frameGeometry = own(sidePlateGeometry());
  const frames = [-1, 1].map((side) => {
    const group = new Group();
    solid(frameGeometry, aluminum, group);
    root.add(group);
    return { side, group };
  });

  const motor = new Group();
  solid(own(new CylinderGeometry(1.25, 1.25, 4.4, 40).rotateX(Math.PI / 2)), aluminum, motor);
  solid(own(new CylinderGeometry(1.3, 1.3, 0.5, 40).rotateX(Math.PI / 2)), dark, motor).position.z = 1.5;
  root.add(motor);

  const floor = new Mesh(own(new PlaneGeometry(240, 160).rotateX(-Math.PI / 2)), ground);
  floor.position.y = -0.52;
  floor.receiveShadow = true;
  root.add(floor);

  const paper = token('--site-paper');
  const pressed = token('--site-rule');
  for (let i = 0; i < IMPRINTS; i++) {
    marks.setColorAt(i, pressed.clone().lerp(paper, Math.min(1, i / (IMPRINTS - 1))));
  }

  let distance = 0.9;
  let yaw = HOME_YAW;
  let targetYaw = HOME_YAW;
  let apart = 0;
  let targetApart = 0;
  let boost = 0;
  let running = true;
  let reduced = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let ready = false;
  let disposed = false;
  let ticks = 0;
  let average = 16;

  const matrix = new Matrix4();
  const local = new Matrix4();
  const along = new Vector3();
  const outward = new Vector3();
  const lateral = new Vector3(0, 0, 1);
  const anchor = new Vector3();
  const anchors = trackParts.map(() => new Vector3());
  const boltSpots = [[-0.95, -1], [-0.95, 1], [0.95, -1], [0.95, 1]];

  function pose() {
    const spread = apart * 2.6;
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
      boltSpots.forEach(([x, z], k) => bolts.setMatrixAt(i * 4 + k, local.makeTranslation(x, apart * 0.5, z).premultiply(matrix)));
      teeth.setMatrixAt(i, local.makeTranslation(0, -PLATE.thickness / 2 - apart * 0.9, 0).premultiply(matrix));
      hinges.setMatrixAt(i, local.makeTranslation(PITCH / 2, 0, apart * 2.2).premultiply(matrix));
      // Label the link that is currently nearest the top center.
      if (outward.y > 0.99 && Math.abs(cx + STRAIGHT * 0.24) <= PITCH / 2) {
        anchors[0].set(-STRAIGHT * 0.24, cy + lift + 0.5, 0);
        anchors[1].set(STRAIGHT * 0.2, cy + lift - 1.1, 1.7);
      }
    }
    const firstMark = mod(distance - STRAIGHT, PITCH);
    for (let i = 0; i < IMPRINTS; i++) {
      marks.setMatrixAt(i, local.makeTranslation(-STRAIGHT / 2 - firstMark - (i + 0.5) * PITCH - PLATE.ribOffset, -0.5, 0));
    }
    for (const mesh of instanced) mesh.instanceMatrix.needsUpdate = true;
    // The rotation follows travel toward +x, so it is clockwise from the camera.
    for (const group of sprockets) group.rotation.z = -distance / RADIUS;
    frames.forEach(({ side, group }) => { group.position.z = side * (2.55 + apart * 3.4) - 0.095; });
    motor.position.set(-STRAIGHT / 2, RADIUS, 5.1 + apart * 6);
    anchors[2].set(STRAIGHT / 2, RADIUS, 2);
    anchors[3].set(STRAIGHT * 0.08, 1.4, 2.55 + apart * 3.4);
    anchors[4].set(-STRAIGHT / 2, RADIUS - 1.2, 7 + apart * 6);
    root.rotation.y = yaw;
  }

  function size() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Fit the model to whichever side is tighter.
    const reach = Math.max(37, 72 / camera.aspect);
    camera.position.set(0, reach * 0.5, reach * 1.25);
    camera.lookAt(0, 4.4, 0);
    camera.updateProjectionMatrix();
  }

  function draw() {
    pose();
    renderer.render(scene, camera);
    labels.forEach((label, i) => {
      if (!label) return;
      anchor.copy(anchors[i]).applyMatrix4(root.matrixWorld).project(camera);
      const x = ((anchor.x + 1) / 2) * canvas.clientWidth;
      const y = ((1 - anchor.y) / 2) * canvas.clientHeight;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    canvas.dataset.distance = distance.toFixed(2);
    if (!ready) { ready = true; onReady(); }
  }

  function tick(now: number) {
    frame = 0;
    // Below about 15 fps the still image is the better experience. The first frames compile shaders.
    if (++ticks > 10) average += (Math.min(now - last, 120) - average) * 0.05;
    if (average > 66) { onSlow(); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const ease = 1 - Math.exp(-dt * 7);
    if (running && !reduced) distance += dt * 2.6 * (1 - apart);
    distance += boost * ease;
    boost *= 1 - ease;
    yaw += (targetYaw - yaw) * ease;
    apart += (targetApart - apart) * (1 - Math.exp(-dt * 5));
    if (Math.abs(targetApart - apart) < 0.0005) apart = targetApart;
    draw();
    const settling = apart !== targetApart || Math.abs(targetYaw - yaw) > 0.0005 || Math.abs(boost) > 0.005;
    if ((running && !reduced && targetApart === 0) || settling) request();
  }

  function request() {
    if (disposed || frame || !visible || document.hidden) return;
    frame = requestAnimationFrame(tick);
  }
  function wake() {
    if (frame) return;
    last = performance.now();
    request();
  }

  const observer = new ResizeObserver(() => { size(); if (visible) draw(); });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  size();
  draw();
  wake();

  return {
    setExploded(exploded) {
      targetApart = exploded ? 1 : 0;
      if (reduced) apart = targetApart;
      wake();
    },
    setRunning(value) { running = value; wake(); },
    setReducedMotion(value) { reduced = value; wake(); },
    setVisible(value) {
      visible = value;
      if (!value) { cancelAnimationFrame(frame); frame = 0; } else wake();
    },
    roll(amount) { if (!reduced) { boost = Math.max(-14, Math.min(14, boost + amount)); wake(); } },
    turn(angle) {
      targetYaw += angle;
      if (reduced) yaw = targetYaw;
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      instanced.forEach((mesh) => mesh.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      [aluminum, steel, dark, accent, imprint, ground].forEach((material) => material.dispose());
      sun.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
