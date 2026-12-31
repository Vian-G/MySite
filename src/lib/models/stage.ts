import {
  ACESFilmicToneMapping, BoxGeometry, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group,
  HemisphereLight, InstancedMesh, LineSegments, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Points, Scene, Sprite, ShadowMaterial, Shape, Vector3, WebGLRenderer,
  type BufferGeometry, type Material, type Object3D, type Texture,
} from 'three';
import { mix, ramp, type JourneySceneFactory } from '@/lib/journey';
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
  labels?: { text: string; at: Object3D; when?: () => boolean; number?: number; selected?: () => boolean }[];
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
  /** How far right of its place the model still is while it arrives, in world units. Turns wheels at the right speed. */
  slide(): number;
}

export interface Stage {
  set(values: ModelValues): void;
  setReducedMotion(reduced: boolean): void;
  setVisible(visible: boolean): void;
  turn(yaw: number, pitch?: number): void;
  /** Fits the model into a box. `lock` skips the easing. */
  place(box: StageBox, lock?: boolean): void;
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
  /** Lets `place` move the picture around a canvas that covers the window. */
  travels?: boolean;
  /** Slide in from the side. */
  enter?: boolean;
  /** The side it comes from. A vehicle has to arrive nose first. */
  from?: 'left' | 'right';
}

/** A box on the canvas, in pixels from its corner. */
export interface StageBox { x: number; y: number; width: number; height: number; turn: number }

export function createStage(create: ModelFactory, options: StageOptions): Stage {
  const { canvas, overlay, output, travels = false } = options;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, travels ? 1.5 : 2));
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
    slide: () => spot ? (offset() / spot.width) * 2 * distance() * half * (spot.width / spot.height) : 0,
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

  const labels = (model.labels ?? []).map(({ text, at, when, number, selected }) => {
    const node = document.createElement('div');
    node.className = 'model-label';
    const span = document.createElement('span');
    if (number) {
      // Matches the numbered list beside the figure. See PartList.
      span.dataset.numbered = '';
      for (const [className, content] of [['part-number', String(number)], ['part-name', text]]) {
        const part = document.createElement('span');
        part.className = className;
        part.textContent = content;
        span.append(part);
      }
    } else span.textContent = text;
    node.append(span);
    overlay.append(node);
    return { node, at, when, selected, middle: span.offsetWidth / 2 };
  });

  const camera = new PerspectiveCamera(24, 1, reach / 50, reach * 60);
  const half = Math.tan((camera.fov * Math.PI) / 360);
  let values = options.values;
  let yaw = view.yaw, targetYaw = view.yaw, pitch = view.pitch, targetPitch = view.pitch;
  let visible = true, disposed = false, ready = false, compiled = false;
  let frame = 0, last = 0, ticks = 0, average = 16;
  const anchor = new Vector3();
  let target: StageBox | null = null, spot: StageBox | null = null;
  let entered = options.enter ? 0 : 1, simplified = false;
  const shift = new Matrix4();

  /** Distance that keeps the whole view in frame. Scenes may change their view as they move. */
  const distance = () => Math.max(view.height / 2 / half, view.width / 2 / (half * camera.aspect)) + view.width * 0.2;
  /** Pixels between the model and its place while it arrives. */
  const offset = () => (1 - entered) ** 3 * canvas.clientWidth * (options.from === 'left' ? -1 : 1);

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  }

  function render() {
    if (!compiled || (travels && !spot)) return;
    if (spot) { camera.aspect = spot.width / spot.height; camera.updateProjectionMatrix(); }
    if (model.moveCamera) model.moveCamera(camera);
    else {
      const away = distance();
      camera.position.set(0, view.center + Math.sin(pitch) * away, Math.cos(pitch) * away);
      camera.lookAt(0, view.center, 0);
      root.rotation.y = yaw + (spot?.turn ?? 0);
    }
    if (spot) {
      const { clientWidth, clientHeight } = canvas, away = offset();
      const x = spot.width / clientWidth, y = spot.height / clientHeight;
      shift.set(x, 0, 0, ((spot.x + away) / clientWidth) * 2 - 1, 0, y, 0, 1 - (spot.y / clientHeight) * 2, 0, 0, 1, 0, 0, 0, 0, 1);
      camera.projectionMatrix.premultiply(shift);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    renderer.render(scene, camera);
    for (const { node, at, when, selected, middle } of labels) {
      node.dataset.shown = String(when ? when() : true);
      if (selected) node.dataset.selected = String(selected());
      at.getWorldPosition(anchor).project(camera);
      const spotX = ((anchor.x + 1) / 2) * canvas.clientWidth;
      const x = travels ? Math.min(canvas.clientWidth - middle - 4, Math.max(middle + 4, spotX)) : spotX;
      const y = ((1 - anchor.y) / 2) * canvas.clientHeight;
      node.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    if (!ready) { ready = true; options.onReady(); }
  }

  function tick(now: number) {
    frame = 0;
    // Below about 15 fps the still image is the better experience. The first frames compile shaders.
    if (++ticks > 10) average += (Math.min(now - last, 120) - average) * 0.05;
    if (travels && !simplified && average > 40) {
      simplified = true;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = sun.castShadow = false;
      ticks = 0;
      average = 16;
    }
    if (average > 66) { options.onSlow(); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    yaw = reduced ? targetYaw : approach(yaw, targetYaw, 8, dt);
    pitch = reduced ? targetPitch : approach(pitch, targetPitch, 8, dt);
    let busy = model.update(values, dt);
    if (spot && target) {
      if (entered < 1) { entered = Math.min(1, entered + dt / 1.4); busy = true; }
      for (const key of ['x', 'y', 'width', 'height', 'turn'] as const) {
        const close = key === 'turn' ? 0.001 : 0.4;
        if (Math.abs(target[key] - spot[key]) < close) spot[key] = target[key];
        else { spot[key] += (target[key] - spot[key]) * (1 - Math.exp(-dt * 11)); busy = true; }
      }
    }
    render();
    if (busy || yaw !== targetYaw || pitch !== targetPitch) request();
  }
  function request() {
    if (disposed || !compiled || frame || !visible || document.hidden) return;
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
  // Shaders compile in the background, so a model that starts mid scroll does not freeze the page.
  void renderer.compileAsync(scene, camera).catch(() => undefined).then(() => {
    if (disposed) return;
    compiled = true;
    render();
    wake();
  });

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
    place(box, lock = false) {
      target = box;
      if (!spot || lock) spot = { ...box };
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

/** Runs an interactive model in the scroll sequence. `swing` is how far it turns on the way to the steps. */
export const travelling = (create: ModelFactory, { scale = 1.12, atTitle = 1.5, swing = 0.5, from }: { scale?: number; atTitle?: number; swing?: number; from?: 'left' | 'right' } = {}): JourneySceneFactory =>
  (canvas, _labels, onReady, onSlow, { enter, overlay, output, values }) => {
    const stage = createStage(create, { canvas, overlay, output, values, reduced: false, onReady, onSlow, travels: true, enter, from });
    return {
      direct({ rest, bay, arrive, dock }) {
        const settle = ramp(arrive, 0, 1);
        // A phone stacks the title above the model, so the model has to fit its own space there.
        const beside = canvas.clientWidth >= 900, start = beside ? atTitle : Math.min(atTitle, 1.05);
        const between = (key: 'x' | 'y' | 'width' | 'height') => mix(rest[key], bay[key], settle);
        stage.place({ x: between('x'), y: between('y') - (beside ? rest.height * 0.1 * (1 - settle) : 0), width: between('width') * mix(start, scale, settle), height: between('height') * mix(start, scale, settle), turn: swing * (1 - settle) }, dock > 0);
      },
      set: stage.set,
      setVisible: stage.setVisible,
      turn: stage.turn,
      dispose: stage.dispose,
    };
  };
