import {
  ACESFilmicToneMapping, BoxGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  HemisphereLight, InstancedMesh, LineSegments, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Points, Scene, Sprite, ShadowMaterial, Shape, Vector3, WebGLRenderer,
  type BufferGeometry, type Material, type Object3D, type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type ModelValues = Record<string, number | boolean | string>;

/** One interactive model. Scenes only describe geometry and motion; the stage handles everything else. */
export interface ModelScene {
  /** Moves the model by `dt` seconds. Return true while it needs more frames. */
  update(values: ModelValues, dt: number): boolean;
  view: {
    /** Width and height in world units that must stay in frame. */
    width: number;
    height: number;
    /** Height of the point the camera looks at. */
    center: number;
    yaw: number;
    pitch: number;
    floor?: number | null;
  };
  /** Strength of the sunlight and of the room reflections. */
  light?: { sun: number; environment: number };
  labels?: { text: string; at: Object3D; when?: () => boolean }[];
  /** Replaces the default orbit camera. */
  moveCamera?(camera: PerspectiveCamera): void;
}

export type ModelFactory = (stage: StageTools) => ModelScene;

export interface StageTools {
  scene: Scene;
  root: Group;
  renderer: WebGLRenderer;
  colors: Record<'paper' | 'ink' | 'rule' | 'wash' | 'accent', Color>;
  metal: MeshStandardMaterial;
  steel: MeshStandardMaterial;
  dark: MeshStandardMaterial;
  accent: MeshStandardMaterial;
  paint(color: string | Color, options?: { metalness?: number; roughness?: number }): MeshStandardMaterial;
  /** Adds a mesh that casts and receives shadows. */
  add(geometry: BufferGeometry, material: Material, parent?: Object3D): Mesh;
  many(geometry: BufferGeometry, material: Material, count: number, parent?: Object3D): InstancedMesh;
  readout(text: string): void;
  reducedMotion(): boolean;
}

export interface Stage {
  set(values: ModelValues): void;
  setReducedMotion(reduced: boolean): void;
  setVisible(visible: boolean): void;
  turn(yaw: number, pitch?: number): void;
  dispose(): void;
}

export const box = (x: number, y: number, z: number) => new BoxGeometry(x, y, z);
/** A cylinder along the given axis. */
export function rod(radius: number, length: number, axis: 'x' | 'y' | 'z' = 'y', top = radius, sides = 28) {
  const geometry = new CylinderGeometry(top, radius, length, sides);
  if (axis === 'x') geometry.rotateZ(-Math.PI / 2);
  if (axis === 'z') geometry.rotateX(Math.PI / 2);
  return geometry;
}
export function roundedPlate(width: number, height: number, radius: number, depth: number) {
  const x = width / 2, y = height / 2, r = radius;
  const shape = new Shape();
  shape.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r)
    .quadraticCurveTo(x, y, x - r, y).lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y);
  return { shape, geometry: () => new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 10 }) };
}
export const approach = (value: number, target: number, rate: number, dt: number) => {
  const next = value + (target - value) * (1 - Math.exp(-dt * rate));
  return Math.abs(target - next) < 1e-4 ? target : next;
};
export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

interface StageOptions {
  canvas: HTMLCanvasElement;
  overlay: HTMLElement;
  output: HTMLElement | null;
  values: ModelValues;
  reduced: boolean;
  onReady(): void;
  onSlow(): void;
}

export function createStage(create: ModelFactory, options: StageOptions): Stage {
  const { canvas, overlay, output } = options;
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
  scene.add(new HemisphereLight('#fff6e6', '#8f7b61', 0.35));
  const root = new Group();
  scene.add(root);

  const css = getComputedStyle(document.documentElement);
  const token = (name: string) => new Color(css.getPropertyValue(`--site-${name}`).trim());
  const colors = { paper: token('paper'), ink: token('ink'), rule: token('rule'), wash: token('wash'), accent: token('accent') };
  const paint: StageTools['paint'] = (color, { metalness = 0.05, roughness = 0.6 } = {}) =>
    new MeshStandardMaterial({ color, metalness, roughness });

  let reduced = options.reduced;
  const tools: StageTools = {
    scene, root, renderer, colors, paint,
    metal: paint('#bdbab4', { metalness: 0.88, roughness: 0.34 }),
    steel: paint('#8d8981', { metalness: 0.8, roughness: 0.32 }),
    dark: paint('#35312c', { metalness: 0.5, roughness: 0.5 }),
    accent: paint(colors.accent),
    add(geometry, material, parent = root) {
      const mesh = new Mesh(geometry, material);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    },
    many(geometry, material, count, parent = root) {
      const mesh = new InstancedMesh(geometry, material, count);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      parent.add(mesh);
      return mesh;
    },
    readout(text) { if (output && output.textContent !== text) output.textContent = text; },
    reducedMotion: () => reduced,
  };

  const model = create(tools);
  const { view } = model;
  const reach = Math.max(view.width, view.height);

  const sun = new DirectionalLight('#fff1d8', model.light?.sun ?? 3.4);
  scene.environmentIntensity = model.light?.environment ?? 0.8;
  sun.position.set(-0.5 * reach, 1.15 * reach, 0.75 * reach);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.1, far: 4 * reach });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = reach * 0.0012;
  sun.shadow.radius = 2.5;
  scene.add(sun, sun.target);

  if (view.floor !== null) {
    const floor = new Mesh(new PlaneGeometry(reach * 8, reach * 8).rotateX(-Math.PI / 2), new ShadowMaterial({ color: '#4a3524', opacity: 0.26 }));
    floor.position.y = view.floor ?? 0;
    floor.receiveShadow = true;
    scene.add(floor);
  }

  const labels = (model.labels ?? []).map(({ text, at, when }) => {
    const node = document.createElement('div');
    node.className = 'model-label';
    const span = document.createElement('span');
    span.textContent = text;
    node.append(span);
    overlay.append(node);
    return { node, at, when };
  });

  const camera = new PerspectiveCamera(24, 1, reach / 50, reach * 60);
  let values = options.values;
  let yaw = view.yaw, targetYaw = view.yaw, pitch = view.pitch, targetPitch = view.pitch;
  let visible = true, disposed = false, ready = false;
  let frame = 0, last = 0, ticks = 0, average = 16;
  const anchor = new Vector3();

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  function render() {
    if (model.moveCamera) model.moveCamera(camera);
    else {
      const half = Math.tan((camera.fov * Math.PI) / 360);
      const distance = Math.max(view.height / 2 / half, view.width / 2 / (half * camera.aspect)) + view.width * 0.2;
      camera.position.set(0, view.center + Math.sin(pitch) * distance, Math.cos(pitch) * distance);
      camera.lookAt(0, view.center, 0);
      root.rotation.y = yaw;
    }
    renderer.render(scene, camera);
    for (const { node, at, when } of labels) {
      node.dataset.shown = String(when ? when() : true);
      at.getWorldPosition(anchor).project(camera);
      const x = ((anchor.x + 1) / 2) * canvas.clientWidth;
      const y = ((1 - anchor.y) / 2) * canvas.clientHeight;
      node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    if (!ready) { ready = true; options.onReady(); }
  }

  function tick(now: number) {
    frame = 0;
    // Below about 15 fps the still image is the better experience. The first frames compile shaders.
    if (++ticks > 10) average += (Math.min(now - last, 120) - average) * 0.05;
    if (average > 66) { options.onSlow(); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    yaw = reduced ? targetYaw : approach(yaw, targetYaw, 8, dt);
    pitch = reduced ? targetPitch : approach(pitch, targetPitch, 8, dt);
    const busy = model.update(values, dt);
    render();
    if (busy || yaw !== targetYaw || pitch !== targetPitch) request();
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

  const observer = new ResizeObserver(() => { resize(); if (visible) render(); });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  resize();
  model.update(values, 0);
  render();
  wake();

  return {
    set(next) { values = next; wake(); },
    setReducedMotion(value) { reduced = value; wake(); },
    setVisible(value) {
      visible = value;
      if (value) wake(); else { cancelAnimationFrame(frame); frame = 0; }
    },
    turn(x, y = 0) {
      targetYaw += x;
      targetPitch = clamp(targetPitch + y, 0.02, 1.25);
      wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      labels.forEach(({ node }) => node.remove());
      const materials = new Set<Material>([tools.metal, tools.steel, tools.dark, tools.accent]);
      scene.traverse((object) => {
        if (!(object instanceof Mesh || object instanceof Points || object instanceof LineSegments || object instanceof Sprite)) return;
        object.geometry.dispose();
        if (object instanceof InstancedMesh) object.dispose();
        [object.material].flat().forEach((material: Material) => materials.add(material));
      });
      materials.forEach((material) => {
        Object.values(material).forEach((value) => { if (value?.isTexture) (value as Texture).dispose(); });
        material.dispose();
      });
      sun.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
