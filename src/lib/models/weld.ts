import {
  AdditiveBlending, CanvasTexture, Color, CylinderGeometry, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PlaneGeometry, PointLight, Quaternion, SphereGeometry, Sprite, SpriteMaterial, SRGBColorSpace, Vector3, type InstancedMesh,
} from 'three';
import { approach, clamp, type ModelFactory } from './stage';
import { addPowerSource, addTable, TORCH, urArm, yaskawaArm, type Arm } from './weld-cell';

interface Move { to: Vector3; speed: number; arc: boolean; layer: number }

// Decimeters in the robot's base frame. The square, its height, and the 20 mm/s speed come from the generated box_weld.script.
const CORNERS = [[3, -6], [4.5, -6], [4.5, -7.5], [3, -7.5]], CENTER = [3.75, -6.75], FIRST = 0.45, WELD = 0.2, TRAVEL = 3;
const START = new Vector3(3, -6, 3.4);
const LAYERS = 12, RISE = 0.095, TWIST = 0.055;
const PACE = 5, PITCH = 0.05, BEADS = 1500, HOT = 70, SPARKS = 800, PUFFS = 18;
/** The first view opens with part of the tower already built. */
const OPENING_LAYER = 5;

const MOVES: Move[] = [{ to: new Vector3(3, -6, 1.8), speed: TRAVEL, arc: false, layer: 0 }];
for (let layer = 0; layer < LAYERS; layer++) {
  const c = Math.cos(layer * TWIST), s = Math.sin(layer * TWIST), z = FIRST + layer * RISE;
  const at = ([x, y]: number[]) => new Vector3(CENTER[0] + (x - CENTER[0]) * c - (y - CENTER[1]) * s, CENTER[1] + (x - CENTER[0]) * s + (y - CENTER[1]) * c, z);
  MOVES.push({ to: at(CORNERS[0]), speed: layer ? WELD : TRAVEL, arc: layer > 0, layer });
  for (const corner of [1, 2, 3, 0]) MOVES.push({ to: at(CORNERS[corner]), speed: WELD, arc: true, layer });
}
MOVES.push({ to: new Vector3(3, -6, 3.4), speed: TRAVEL, arc: false, layer: LAYERS - 1 });

/** Soft round texture. Stops are [position, color]. */
function glowTexture(stops: [number, string][]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!, gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Color of hot steel, from 0 (cold) to 1 (just left the arc). */
function heatColor(heat: number, color: Color) {
  const h = clamp(heat, 0, 1);
  return color.setRGB(2.4 * h ** 0.9, 1.35 * h ** 1.5, 0.8 * h ** 4.5);
}

export const createWeld: ModelFactory = (stage) => {
  const { root, scene, add, many } = stage;
  const seam = new MeshStandardMaterial({ color: '#ffffff', metalness: 0.75, roughness: 0.5 });
  const glowing = new MeshBasicMaterial({ color: '#ffffff', blending: AdditiveBlending, transparent: true, depthWrite: false });
  const halo = glowTexture([[0, 'rgba(255,255,255,1)'], [0.1, 'rgba(235,250,255,.95)'], [0.24, 'rgba(120,205,255,.38)'], [0.55, 'rgba(60,130,220,.1)'], [1, 'rgba(20,60,140,0)']]);
  const puffy = glowTexture([[0, 'rgba(205,215,225,.5)'], [0.5, 'rgba(190,200,215,.16)'], [1, 'rgba(180,190,210,0)']]);

  // Light from the arcs falls on this floor and fades into the backdrop.
  const floor = new Mesh(new PlaneGeometry(64, 64).rotateX(-Math.PI / 2), new MeshStandardMaterial({
    color: '#4a4744', roughness: 0.9, transparent: true, depthWrite: false,
    alphaMap: glowTexture([[0, '#fff'], [0.35, '#999'], [0.75, '#111'], [1, '#000']]),
  }));
  floor.receiveShadow = true;
  floor.renderOrder = -1;
  root.add(floor);

  // Both cells share one clock and one path, so the arms stay in step.
  const cells = [
    { name: 'UR10e', build: urArm, shift: -8.2, power: [-3.6, -3.4] },
    { name: 'Yaskawa', build: yaskawaArm, shift: 1.9, power: [5.2, -4.2] },
  ].map(({ name, build, shift, power }) => {
    const group = new Group();
    group.position.set(shift, 0, -2.6);
    group.rotation.y = 0.33;
    root.add(group);
    const arm = build(stage, group);
    addTable(stage, group, [CENTER[0], -CENTER[1]]);
    const unit = addPowerSource(stage, group);
    unit.position.set(power[0], 0, power[1]);
    unit.rotation.y = 0.25;
    const bead = many(new SphereGeometry(1, 10, 7), seam, BEADS, group);
    bead.count = 0;
    bead.castShadow = false;
    const hot = many(new SphereGeometry(1, 10, 7), glowing, HOT, group);
    hot.castShadow = hot.receiveShadow = false;
    hot.count = 0;
    const flare = new Sprite(new SpriteMaterial({ map: halo, blending: AdditiveBlending, transparent: true, depthWrite: false, depthTest: false }));
    scene.add(flare);
    const light = new PointLight('#cfe6ff', 0, 26, 1.7);
    scene.add(light);
    const smoke = Array.from({ length: PUFFS }, () => {
      const sprite = new Sprite(new SpriteMaterial({ map: puffy, transparent: true, depthWrite: false, opacity: 0 }));
      scene.add(sprite);
      return { sprite, age: 9 };
    });
    const label = new Group();
    label.position.set(0, 0.2, 2.2);
    group.add(label);
    return { name, group, arm, bead, hot, flare, light, smoke, label, tip: new Vector3() };
  });

  // Each spark is a thin streak stretched along its own velocity.
  const streak = new CylinderGeometry(1, 0.15, 1, 5).translate(0, -0.5, 0);
  const sparks: InstancedMesh = many(streak, glowing, SPARKS, scene);
  sparks.castShadow = sparks.receiveShadow = false;
  const flying = Array.from({ length: SPARKS }, () => ({ at: new Vector3(0, -50, 0), speed: new Vector3(), age: 1, life: 0, size: 0.02 }));

  const at = START.clone(), last = new Vector3(99, 0, 0), matrix = new Matrix4(), color = new Color(), previous = new Vector3();
  const quaternion = new Quaternion(), lean = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.5), scale = new Vector3();
  const up = new Vector3(0, 1, 0), spot = new Vector3();
  const beads: { matrix: Matrix4; born: number }[] = [];
  let restarts = 0, step = 0, wait = 0, clock = 0, burst = 1, started = false;
  const reset = () => {
    step = wait = 0;
    at.copy(START);
    last.x = 99;
    beads.length = 0;
    cells.forEach(({ bead, hot }) => { bead.count = hot.count = 0; });
  };

  /** Two link arm with the torch held at a fixed angle. */
  const pose = (arm: Arm, { x, y, z }: Vector3) => {
    arm.base.rotation.y = Math.atan2(y, x);
    const r = Math.hypot(x, y) - arm.offset[0], h = z + TORCH + arm.drop - arm.offset[1];
    const [a, b] = arm.links, d = clamp(Math.hypot(r, h), Math.abs(a - b) + 0.01, a + b - 0.01);
    const bend = Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1)) - Math.PI;
    const lift = Math.atan2(h, r) + Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    arm.shoulder.rotation.z = lift;
    arm.elbow.rotation.z = bend;
    arm.wrist.rotation.z = -lift - bend;
  };

  /** Lays one ripple of the bead, tilted back like stacked coins. */
  const lay = (heading: number, born: number) => {
    if (beads.length >= BEADS) return;
    const wobble = 0.94 + Math.random() * 0.12, index = beads.length;
    quaternion.setFromAxisAngle(up, heading).multiply(lean);
    matrix.compose(spot.set(at.x, at.z + 0.01, -at.y), quaternion, scale.set(0.062, 0.078, 0.112 * wobble));
    beads.push({ matrix: matrix.clone(), born });
    // Slight straw and blue heat tint, as on real steel.
    color.set('#7d7872').lerp(tint.set(index % 7 < 3 ? '#9c7f5c' : '#64748c'), Math.random() * 0.22);
    cells.forEach(({ bead }) => {
      bead.setMatrixAt(index, matrix);
      bead.setColorAt(index, color);
      bead.count = index + 1;
      bead.instanceMatrix.needsUpdate = true;
      bead.instanceColor!.needsUpdate = true;
    });
  };
  const tint = new Color();

  /** Moves both torches along the path for `budget` seconds of robot time. Returns true if the arc is on. */
  const advance = (budget: number, until = Infinity, born = clock) => {
    let arc = false;
    while (budget > 1e-9 && step < MOVES.length && MOVES[step].layer < until) {
      const move = MOVES[step], left = at.distanceTo(move.to);
      // Short strides keep the bead even at any frame rate.
      const stride = Math.min(left, move.speed * budget, move.arc ? PITCH : Infinity);
      previous.copy(at);
      at.lerp(move.to, left ? stride / left : 1);
      budget -= stride / move.speed;
      arc = move.arc;
      if (arc && at.distanceTo(last) >= PITCH * 0.98) {
        lay(Math.atan2(at.y - previous.y, at.x - previous.x), born);
        last.copy(at);
      }
      if (left - stride < 1e-6) step += 1;
    }
    return arc;
  };

  const view = { width: 22.5, height: 15.4, center: 5.7, yaw: -0.1, pitch: 0.24, floor: null };
  const tower = new Group();
  tower.position.set(CENTER[0], 0, -CENTER[1]);
  cells[1].group.add(tower);
  let zoom = 0;
  return {
    view,
    light: { sun: 1.5, environment: 0.42 },
    labels: cells.map(({ name, label }) => ({ text: name, at: label, when: () => zoom < 0.4 })),
    update(values, dt) {
      const still = stage.reducedMotion();
      if (Number(values.restarts) !== restarts) { restarts = Number(values.restarts); reset(); }
      if (!started) { started = true; advance(1e5, OPENING_LAYER, -100); }
      const running = Boolean(values.running) && step < MOVES.length;
      clock += dt;
      // The close view slides the Yaskawa tower to the center, wherever the model is turned.
      const wanted = Number(Boolean(values.close));
      zoom = still ? wanted : approach(zoom, wanted, 4, dt);
      root.position.set(0, 0, 0);
      root.updateWorldMatrix(true, true);
      tower.getWorldPosition(spot);
      root.position.set(-spot.x * zoom, 0, -spot.z * zoom);
      view.width = 22.5 - 16.5 * zoom;
      view.height = 15.4 - 11.2 * zoom;
      view.center = 5.7 - 4.4 * zoom;
      const arc = still ? (advance(1e5, Infinity, -100), false) : running && advance(dt * PACE);
      if (!still && values.running && step >= MOVES.length && (wait += dt) > 4) reset();

      burst += (Math.random() * 2.2 - burst) * Math.min(1, dt * 14);
      cells.forEach(({ arm, group, flare, light, tip, hot, smoke }) => {
        pose(arm, at);
        group.updateWorldMatrix(true, true);
        arm.bend();
        tip.set(at.x, at.z + 0.05, -at.y).applyMatrix4(group.matrixWorld);
        const flicker = arc ? 0.78 + Math.random() * 0.3 + burst * 0.1 : 0;
        flare.visible = arc;
        flare.position.copy(tip);
        flare.scale.setScalar(4.4 * flicker);
        light.position.copy(tip).setY(tip.y + 1.1);
        light.intensity = 34 * flicker;

        const first = Math.max(0, beads.length - HOT);
        let shown = 0;
        for (let i = beads.length - 1; i >= first; i--) {
          const heat = Math.exp(-(clock - beads[i].born) / 0.75);
          if (heat < 0.03) break;
          hot.setMatrixAt(shown, matrix.copy(beads[i].matrix).scale(scale.setScalar(1.04)));
          hot.setColorAt(shown++, heatColor(heat, color));
        }
        hot.count = shown;
        if (shown) hot.instanceMatrix.needsUpdate = hot.instanceColor!.needsUpdate = true;

        smoke.forEach((puff) => {
          puff.age += dt / 2.4;
          if (puff.age >= 1 && arc && Math.random() < dt * 7) {
            puff.age = 0;
            puff.sprite.position.copy(tip).add(spot.set((Math.random() - 0.5) * 0.3, 0.3, (Math.random() - 0.5) * 0.3));
          }
          const shownAge = Math.min(1, puff.age);
          puff.sprite.position.y += dt * (2 - shownAge);
          puff.sprite.position.x += dt * 0.25 * Math.sin(puff.sprite.position.y);
          puff.sprite.scale.setScalar(0.9 + shownAge * 3.4);
          puff.sprite.material.opacity = 0.09 * Math.sin(Math.PI * shownAge);
        });
      });

      // Spatter leaves in uneven bursts, falls under gravity, skips off steel, and cools as it flies.
      const fine = 1 - 0.62 * zoom;
      let alive = false, spawn = arc ? Math.min(26, Math.round(dt * 900 * burst * burst * (0.5 + Math.random()))) : 0;
      flying.forEach((spark, i) => {
        spark.age += dt;
        if (spark.age >= spark.life && spawn > 0) {
          spawn -= 1;
          const cell = cells[i % 2], around = Math.random() * Math.PI * 2, fast = 6 + Math.random() ** 2 * 30, climb = 0.15 + Math.random() * 1.05;
          spark.at.copy(cell.tip);
          spark.speed.set(Math.cos(around) * Math.cos(climb) * fast, Math.sin(climb) * fast, Math.sin(around) * Math.cos(climb) * fast);
          spark.age = 0;
          spark.life = 0.16 + Math.random() ** 2 * 0.95;
          spark.size = 0.014 + Math.random() ** 3 * 0.026;
        }
        if (spark.age < spark.life) {
          alive = true;
          spark.speed.multiplyScalar(Math.exp(-dt * 1.4));
          spark.speed.y -= dt * 60;
          spark.at.addScaledVector(spark.speed, dt);
          const cell = cells[i % 2];
          const ground = Math.hypot(spark.at.x - cell.tip.x, spark.at.z - cell.tip.z) < 2.3 ? 0.44 : 0.02;
          if (spark.at.y < ground && spark.speed.y < 0) {
            spark.at.y = ground;
            spark.speed.set(spark.speed.x * 0.6 + (Math.random() - 0.5) * 3, -spark.speed.y * (0.2 + Math.random() * 0.25), spark.speed.z * 0.6 + (Math.random() - 0.5) * 3);
          }
          const pace = spark.speed.length(), trail = Math.min(0.04 + pace * 0.05, pace * spark.age + 0.03);
          quaternion.setFromUnitVectors(up, spot.copy(spark.speed).divideScalar(pace || 1));
          matrix.compose(spark.at, quaternion, scale.set(spark.size * fine, trail, spark.size * fine));
          sparks.setColorAt(i, heatColor(1 - (spark.age / spark.life) * 0.72, color));
        } else matrix.makeScale(0, 0, 0);
        sparks.setMatrixAt(i, matrix);
      });
      sparks.instanceMatrix.needsUpdate = true;
      if (sparks.instanceColor) sparks.instanceColor.needsUpdate = true;

      const layer = MOVES[Math.min(step, MOVES.length - 1)].layer + 1;
      stage.readout(step >= MOVES.length ? 'Tower complete' : arc || (!running && beads.length)
        ? `Layer ${layer} of ${LAYERS}, 20 mm/s shown at 5X` : 'Moving with the torch off, shown at 5X');
      return zoom !== wanted || (!still && (Boolean(values.running) || alive || cells.some(({ hot, smoke }) => hot.count > 0 || smoke.some(({ age }) => age < 1))));
    },
  };
};
