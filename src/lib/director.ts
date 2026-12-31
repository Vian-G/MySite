import {
  ACESFilmicToneMapping, Color, DirectionalLight, EdgesGeometry, Group, HemisphereLight, InstancedBufferGeometry,
  InstancedMesh, LineSegments, Matrix4, Mesh, MeshStandardMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Scene, ShaderMaterial, ShadowMaterial, Vector3, WebGLRenderer, type BufferGeometry, type Material,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { JourneyFrame, JourneyScene, JourneySceneFactory } from '@/lib/journey';
import { mix, ramp } from '@/lib/journey';

/** Tools for building a model whose parts can dissolve into a line drawing. */
export interface Kit {
  root: Group;
  /** A lit material for one callout. Parts that share a number light up and fade together. */
  finish(part: number, color: Color | string, metalness: number, roughness: number): MeshStandardMaterial;
  solid(geometry: BufferGeometry, material: Material, parent: Group): Mesh;
  many(geometry: BufferGeometry, material: Material, count: number, parent?: Group): InstancedMesh;
  /** Draws the edges of a mesh. Call it after the mesh is in position. */
  outline(mesh: Mesh | InstancedMesh, part: number, parent: Group): void;
  accent: Color;
}

export interface DirectedModel<Part extends string> {
  /** Length and height of the middle, in the model's own units. */
  length: number;
  center: number;
  floor: number;
  /** How far away the model starts when it rolls in. */
  entrance: number;
  /** Units rolled for each pixel of scrolling. */
  roll: number;
  /** Width and height in pixels, as multiples of the drawn length, before and after it opens. */
  fit: { rest: [number, number]; open: [number, number] };
  /** Turn and camera height that show each part best, in the order of the callouts. */
  views: { yaw: number; tilt: number }[];
  landing: { yaw: number; tilt: number };
  /** Distance to the camera as a multiple of the length. */
  reach: number;
  /** How far each group has opened, from 0 to 1, as the reader moves through the callouts. */
  open(step: number): Record<Part, number>;
  /** Parts that stay solid beside the current one. */
  beside?(part: number, active: number): boolean;
  pose(open: Record<Part, number>, distance: number): void;
  /** Where each callout points, in the space of `root`. */
  anchors: Vector3[];
}

interface Pose { x: number; y: number; length: number; yaw: number; tilt: number; shadow: number; distance: number }

const FADE_SECONDS = 1.5;

/** Lets a lit material dissolve to flat paper, so only its drawn edges remain. */
function paperable(material: MeshStandardMaterial, ink: { value: number }, paper: { value: Color }) {
  material.polygonOffset = true;
  material.polygonOffsetFactor = 1;
  material.polygonOffsetUnits = 1;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { ink, paper });
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float ink;\nuniform vec3 paper;')
      .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, paper, ink);');
  };
}

function lineMaterial(ink: { value: number }, color: Color, instanced: boolean) {
  return new ShaderMaterial({
    uniforms: { ink, color: { value: color } },
    vertexShader: `${instanced ? 'attribute mat4 placement;' : 'const mat4 placement = mat4(1.0);'}
      void main() { gl_Position = projectionMatrix * modelViewMatrix * placement * vec4(position, 1.0); }`,
    fragmentShader: `uniform float ink; uniform vec3 color;
      void main() {
        gl_FragColor = vec4(color, ink * 0.8);
        #include <colorspace_fragment>
      }`,
    transparent: true,
    depthWrite: false,
  });
}


/**
 * Draws one model for the opening scroll sequence. The page says where the reader is, and this
 * decides where the model goes, how far it has opened, and which part stands out.
 */
export function createDirector<Part extends string>(
  build: (kit: Kit) => DirectedModel<Part>,
  size: number,
  ...[canvas, labels, onReady, onSlow, { enter }]: Parameters<JourneySceneFactory>
): JourneyScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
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
  const camera = new PerspectiveCamera(24, 1, size * 0.03, size * 12);
  const root = new Group();
  scene.add(root);

  // `size` is roughly the length of the model, so light and shadow suit inches and decimeters alike.
  scene.add(new HemisphereLight('#fff6e6', '#8f7b61', 0.35));
  const sun = new DirectionalLight('#fff1d8', 3.4);
  sun.position.set(-0.44 * size, 0.94 * size, 0.6 * size);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(2048);
  Object.assign(sun.shadow.camera, { left: -0.8 * size, right: 0.8 * size, top: 0.65 * size, bottom: -0.65 * size, near: size * 0.03, far: size * 2.5 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = size * 0.0008;
  sun.shadow.radius = 2.5;
  scene.add(sun);

  const styles = getComputedStyle(document.documentElement);
  const token = (name: string) => new Color(styles.getPropertyValue(name).trim());
  const accent = token('--site-accent'), pen = token('--site-ink');
  const paper = { value: token('--site-paper').convertLinearToSRGB() };
  const inks: { value: number }[] = [];
  const inkFor = (part: number) => (inks[part] ??= { value: 0 });
  const finishes: { part: number; material: MeshStandardMaterial; color: Color; metalness: number; roughness: number }[] = [];
  const geometries: BufferGeometry[] = [];
  const instanced: InstancedMesh[] = [];
  const lineMaterials: ShaderMaterial[] = [];
  const own = <T extends BufferGeometry>(geometry: T) => { geometries.push(geometry); return geometry; };

  const model = build({
    root,
    accent,
    finish(part, color, metalness, roughness) {
      const material = new MeshStandardMaterial({ color, metalness, roughness });
      paperable(material, inkFor(part), paper);
      finishes.push({ part, material, color: material.color.clone(), metalness, roughness });
      return material;
    },
    solid(geometry, material, parent) {
      const mesh = new Mesh(own(geometry), material);
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    },
    many(geometry, material, count, parent = root) {
      const mesh = new InstancedMesh(own(geometry), material, count);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      instanced.push(mesh);
      parent.add(mesh);
      return mesh;
    },
    outline(mesh, part, parent) {
      const edges = own(new EdgesGeometry(mesh.geometry, 40));
      const many = mesh instanceof InstancedMesh;
      const material = lineMaterial(inkFor(part), pen, many);
      lineMaterials.push(material);
      let geometry: BufferGeometry = edges;
      if (many) {
        const copies = own(new InstancedBufferGeometry());
        copies.setAttribute('position', edges.getAttribute('position'));
        copies.setAttribute('placement', mesh.instanceMatrix);
        copies.instanceCount = mesh.count;
        geometry = copies;
      }
      const lines = new LineSegments(geometry, material);
      lines.frustumCulled = false;
      if (!many) lines.position.copy(mesh.position);
      parent.add(lines);
    },
  });

  const ground = new ShadowMaterial({ color: '#4a3524', opacity: 0.26 });
  const floor = new Mesh(own(new PlaneGeometry(size * 6, size * 4).rotateX(-Math.PI / 2)), ground);
  floor.position.y = model.floor;
  floor.receiveShadow = true;
  root.add(floor);

  const tolerance: Pose = { x: 0.4, y: 0.4, length: 0.4, yaw: 0.001, tilt: 0.001, shadow: 0.005, distance: model.roll * 0.5 };
  const keys = Object.keys(tolerance) as (keyof Pose)[];
  const parts = Object.keys(model.open(0)) as Part[];
  let goal: { pose: Pose; open: Record<Part, number>; active: number; lock: number } | null = null;
  let current: Pose | null = null;
  let open = model.open(-1);
  let entered = enter ? 0 : 1;
  let visible = true, ready = false, compiled = false, disposed = false, simplified = false;
  let frame = 0, last = 0, ticks = 0, average = 16;
  const tints = finishes.map(() => 0);
  const place = new Matrix4();
  const anchor = new Vector3();

  function aim() {
    if (!current) return;
    const { clientWidth: width, clientHeight: height } = canvas;
    const reach = model.length * model.reach;
    camera.position.set(0, model.center + Math.sin(current.tilt) * reach, Math.cos(current.tilt) * reach);
    camera.lookAt(0, model.center, 0);
    camera.updateProjectionMatrix();
    // Slide and scale the finished picture, which keeps the perspective the same everywhere on the page.
    const pixelsPerUnit = height / 2 / (reach * Math.tan((camera.fov * Math.PI) / 360));
    const scale = current.length / (model.length * pixelsPerUnit);
    place.set(scale, 0, 0, (current.x / width) * 2 - 1, 0, scale, 0, 1 - (current.y / height) * 2, 0, 0, 1, 0, 0, 0, 0, 1);
    camera.projectionMatrix.premultiply(place);
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    ground.opacity = 0.26 * current.shadow;
    floor.visible = current.shadow > 0.01;
  }

  function resize() {
    const { clientWidth, clientHeight } = canvas;
    if (!clientWidth || !clientHeight) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
  }

  function draw() {
    if (!compiled || !current) return;
    // Rolls in along its own heading, so the track grips instead of sliding.
    const away = (1 - entered) ** 3 * model.entrance;
    root.position.set(-Math.cos(current.yaw) * away, 0, Math.sin(current.yaw) * away);
    root.rotation.y = current.yaw;
    model.pose(open, current.distance - away);
    for (const mesh of instanced) mesh.instanceMatrix.needsUpdate = true;
    aim();
    renderer.render(scene, camera);
    labels.forEach((label, i) => {
      if (!label) return;
      anchor.copy(model.anchors[i]).applyMatrix4(root.matrixWorld).project(camera);
      // Keep the number inside the frame on narrow screens.
      const x = Math.min(canvas.clientWidth - 14, Math.max(14, ((anchor.x + 1) / 2) * canvas.clientWidth));
      const y = ((1 - anchor.y) / 2) * canvas.clientHeight;
      label.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    if (!ready) { ready = true; onReady(); }
  }

  /** Eases every value toward the goal. Returns whether anything is still moving. */
  function follow(dt: number) {
    if (!goal || !current) return false;
    const step = 1 - Math.exp(-dt * 11) * (1 - goal.lock);
    let moving = entered < 1;
    entered = Math.min(1, entered + dt / FADE_SECONDS);
    const toward = (value: number, target: number, close: number) => {
      if (Math.abs(target - value) < close) return target;
      moving = true;
      return value + (target - value) * step;
    };
    for (const key of keys) current[key] = toward(current[key], goal.pose[key], tolerance[key]);
    for (const part of parts) open[part] = toward(open[part], goal.open[part], 0.002);
    const fade = Math.min(1, dt * 7);
    const settle = (value: number, target: number) => {
      const next = value + (target - value) * fade;
      if (Math.abs(target - next) < 0.004) return target;
      moving = true;
      return next;
    };
    const { active } = goal;
    inks.forEach((ink, part) => {
      const drawn = active >= 0 && part !== active && !model.beside?.(part, active);
      ink.value = settle(ink.value, drawn ? 1 : 0);
    });
    lineMaterials.forEach((material) => { material.visible = material.uniforms.ink.value > 0; });
    finishes.forEach(({ part, material, color, metalness, roughness }, i) => {
      const tint = tints[i] = settle(tints[i], part === active ? 1 : 0);
      material.color.lerpColors(color, accent, tint);
      material.metalness = metalness + (0.1 - metalness) * tint;
      material.roughness = roughness + (0.55 - roughness) * tint;
    });
    return moving;
  }

  function tick(now: number) {
    frame = 0;
    // The first frames after a change are slow for other reasons, so they do not count.
    if (++ticks > 10) average += (Math.min(now - last, 120) - average) * 0.05;
    if (!simplified && average > 40) {
      simplified = true;
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = sun.castShadow = false;
      ticks = 0;
      average = 16;
    }
    // Below about 15 fps the still image is the better experience.
    if (average > 66) { onSlow(); return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const moving = follow(dt);
    draw();
    if (moving) request();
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

  const observer = new ResizeObserver(() => { resize(); if (visible) draw(); });
  observer.observe(canvas);
  document.addEventListener('visibilitychange', wake);
  resize();
  // Shaders compile in the background, so starting the model never freezes the page.
  void renderer.compileAsync(scene, camera).catch(() => undefined).then(() => {
    if (disposed) return;
    compiled = true;
    draw();
    wake();
  });

  const { views, fit, landing } = model;
  const poseFor = ({ rest, bay, photo, arrive, step, dock, active, scrolled }: JourneyFrame) => {
    const settle = ramp(arrive, 0, 1), land = ramp(dock, 0, 0.9), closed = 1 - ramp(dock, 0, 0.6);
    const index = Math.min(views.length - 1, Math.floor(step)), next = Math.min(views.length - 1, index + 1);
    const between = ramp(step - index, 0.75, 1);
    const restLength = Math.min(rest.width / fit.rest[0], rest.height / fit.rest[1]);
    const openLength = Math.min(bay.width / fit.open[0], bay.height / fit.open[1]);
    const goalOpen = model.open(arrive < 1 ? (arrive - 1) * 4 : step);
    for (const part of parts) goalOpen[part] *= closed;
    const to = photo ?? { x: bay.x, y: bay.y, length: openLength };
    return {
      pose: {
        x: mix(mix(rest.x, bay.x, settle), to.x, land),
        // The model hangs from the top of its slot, where it meets the title.
        y: mix(mix(rest.top + (restLength * fit.rest[1]) / 2, bay.y, settle), to.y, land),
        length: mix(mix(restLength, openLength, settle), to.length, land),
        yaw: mix(mix(views[index].yaw, views[next].yaw, between), landing.yaw, land),
        tilt: mix(mix(views[index].tilt, views[next].tilt, between), landing.tilt, land),
        shadow: mix(1, 0.45, ramp(arrive, 0.85, 1)) * (1 - ramp(dock, 0, 0.4)),
        distance: scrolled * model.roll,
      },
      open: goalOpen,
      active,
      lock: dock,
    };
  };

  return {
    direct(next) {
      goal = poseFor(next);
      if (!current) { current = { ...goal.pose }; open = { ...goal.open }; }
      wake();
    },
    setVisible(value) {
      visible = value;
      if (!value) { cancelAnimationFrame(frame); frame = 0; } else wake();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', wake);
      instanced.forEach((mesh) => mesh.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      [...finishes.map(({ material }) => material), ...lineMaterials, ground].forEach((material) => material.dispose());
      sun.dispose();
      environment.dispose();
      renderer.dispose();
    },
  };
}
