import { Color, Group, LatheGeometry, Matrix4, Path, SphereGeometry, Vector2, Vector3 } from 'three';
import { approach, box, clamp, rod, roundedPlate, type ModelFactory } from './stage';

const PARTICLES = 26;
const CELL = 2.7;
const RINGS = 3;

/** Type 5 pentagonal tiling: six pentagons share each hub, three share each inner corner. */
function latticeStruts() {
  const turn = (v: Vector2, angle: number, about = new Vector2()) => v.clone().rotateAround(about, angle);
  const a = new Vector2(CELL, 0), b = turn(a, Math.PI / 3);
  const corner = a.clone().add(b).divideScalar(3);
  const spoke = new Vector2(CELL * 0.62, 0).rotateAround(new Vector2(), -0.24);
  const cell: [Vector2, Vector2][] = [];
  for (let i = 0; i < 6; i++) {
    const tip = turn(spoke, (i * Math.PI) / 3);
    const toCorner = turn(corner, ((i - 1) * Math.PI) / 3);
    cell.push([new Vector2(), tip]);
    // The corner next to this spoke, plus the short edge that closes the petal.
    cell.push([tip, toCorner]);
    if (i < 3) cell.push([tip, turn(a, (i * Math.PI) / 3).sub(tip)]);
  }
  const struts = new Map<string, [Vector2, Vector2]>();
  for (let i = -RINGS; i <= RINGS; i++) for (let j = -RINGS; j <= RINGS; j++) {
    const at = a.clone().multiplyScalar(i).add(b.clone().multiplyScalar(j));
    if (at.length() > CELL * 2.2) continue;
    for (const [p, q] of cell) {
      const from = p.clone().add(at), to = q.clone().add(at);
      const middle = from.clone().add(to);
      struts.set(`${middle.x.toFixed(2)},${middle.y.toFixed(2)}`, [from, to]);
    }
  }
  // Trim loose ends around the border.
  let list = [...struts.values()];
  for (let pass = 0; pass < 4; pass++) {
    const uses = new Map<string, number>();
    const key = (v: Vector2) => `${Math.round(v.x * 50)},${Math.round(v.y * 50)}`;
    list.flat().forEach((v) => uses.set(key(v), (uses.get(key(v)) ?? 0) + 1));
    list = list.filter((ends) => ends.every((v) => uses.get(key(v))! > 1));
  }
  return list;
}

export const createAegis: ModelFactory = (stage) => {
  const { root, add, many, paint, colors } = stage;
  const air = new Group(), impact = new Group();
  root.add(air, impact);

  // Bellows, following the proportions of the team's poster render.
  const blue = paint('#2f5f86', { roughness: 0.42 }), red = paint(colors.accent, { roughness: 0.42 });
  const plate = roundedPlate(9.4, 5, 0.8, 0.45);
  for (const x of [-2.25, 2.25]) {
    const hole = new Path();
    hole.absarc(x, 0, 1.9, 0, Math.PI * 2);
    plate.shape.holes.push(hole);
  }
  for (const [x, y] of [[-4.2, 2], [4.2, 2], [-4.2, -2], [4.2, -2], [0, 1.9], [0, -1.9]]) {
    const hole = new Path();
    hole.absarc(x, y, 0.17, 0, Math.PI * 2);
    plate.shape.holes.push(hole);
  }
  add(plate.geometry().rotateX(-Math.PI / 2), stage.dark, air).position.y = 1.5;

  const profile = [[1.9, 0], [2, 0.06], [1.35, 0.5], [2, 0.94], [2, 1]].map(([x, y]) => new Vector2(x, y));
  const sides = [-1, 1].map((side) => {
    const material = side < 0 ? blue : red;
    const group = new Group();
    group.position.x = side * 2.25;
    air.add(group);
    add(rod(2, 1.4, 'y', 2, 56), material, group).position.y = 0.72;
    const pleat = add(new LatheGeometry(profile, 56), material, group);
    pleat.position.y = 1.9;
    const cap = add(rod(2, 0.9, 'y', 2, 56), material, group);
    // A one way flap on the outer wall of each chamber.
    const flap = new Group();
    flap.position.set(side * 2.02, 1.12, 0);
    group.add(flap);
    add(rod(0.42, 0.08, 'x', 0.42, 28).translate(0, -0.42, 0), stage.metal, flap);
    const beads = many(new SphereGeometry(0.1, 12, 8), material, PARTICLES, air);
    return { side, pleat, cap, flap, beads, open: 0 };
  });

  // Lattice, deformed by a puck.
  const struts = latticeStruts();
  const soft = new Color('#8b7a62'), hot = new Color('#c2330f');
  const bars = many(box(1, 0.8, 0.17), paint('#ffffff', { roughness: 0.7 }), struts.length, impact);
  const puck = add(rod(1.5, 1, 'y', 1.5, 48), stage.dark, impact);

  const matrix = new Matrix4(), from = new Vector3(), to = new Vector3(), tint = new Color();
  const run = new Vector3(), side = new Vector3(), up = new Vector3(0, 1, 0);
  let time = 0, squeeze = 0, hits = 0, since = 9, turn = 0;
  const sag = (r: number, age: number) => {
    // An illustrative damped wave, not simulation output.
    const front = clamp((age * 9 - r) * 1.4, 0, 1);
    return front * Math.exp(-(r * r) / 14) * Math.exp(-age * 1.2) * (0.72 + 0.28 * Math.cos(age * 11));
  };

  return {
    view: { width: 12.5, height: 8.2, center: 0.9, yaw: -0.5, pitch: 0.56 },
    update(values, dt) {
      const still = stage.reducedMotion();
      const lattice = values.view === 'lattice';
      air.visible = !lattice;
      impact.visible = lattice;

      if (!lattice) {
        const auto = Boolean(values.auto) && !still;
        if (auto) time += dt;
        const target = auto ? 0.5 - 0.5 * Math.cos(time * 2.4) : Number(values.squeeze);
        const before = squeeze;
        squeeze = still ? target : approach(squeeze, target, auto ? 30 : 9, dt);
        const speed = dt ? (squeeze - before) / dt : 0;
        for (const part of sides) {
          const height = 1.75 - squeeze * 1.15;
          part.pleat.scale.y = height;
          part.cap.position.y = 1.9 + height + 0.45;
          // Blue opens while the bellows refill, red opens while they are squeezed.
          const flow = clamp(speed * part.side * 0.8, 0, 1);
          part.open = still ? 0 : approach(part.open, flow, 12, dt);
          part.flap.rotation.z = part.side * part.open * 0.9;
          for (let i = 0; i < PARTICLES; i++) {
            const phase = (i / PARTICLES + time * 0.55) % 1;
            const along = part.side > 0 ? phase : 1 - phase;
            const spread = Math.sin(i * 12.9) * (0.2 + along * 0.9);
            from.set(part.side * (4.4 + along * 2.6), 0.75 + Math.cos(i * 7.1) * (0.15 + along * 0.5), spread);
            matrix.makeScale(part.open, part.open, part.open).setPosition(from);
            part.beads.setMatrixAt(i, matrix);
          }
          part.beads.instanceMatrix.needsUpdate = true;
        }
        stage.readout(speed > 0.05 ? 'Squeezing: warm air leaves' : speed < -0.05 ? 'Refilling: cool air enters' : 'Valves closed');
        return auto || squeeze !== target || sides.some((part) => part.open > 0.001);
      }

      if (Number(values.hits) !== hits) { hits = Number(values.hits); since = -0.32; }
      since = still ? 0.35 : Math.min(9, since + dt);
      turn = hits ? 1 : 0;
      const age = Math.max(0, since);
      const drop = since < 0 ? (since / -0.32) ** 2 * -1 + 1 : 1;
      const dip = turn ? sag(0, age) * 1.5 : 0;
      puck.position.y = turn ? (since < 0 ? 7 - drop * 5.1 : 1.9 - dip + Math.max(0, age - 0.5) * 3.2) : 5;
      puck.visible = puck.position.y < 6.5;
      struts.forEach(([p, q], i) => {
        const top = (v: Vector2, target: Vector3) => target.set(v.x, 1.1 - (turn && since >= 0 ? sag(v.length(), age) * 1.5 : 0), v.y);
        top(p, from); top(q, to);
        const load = clamp((2.2 - from.y - to.y) * 1.8, 0, 1);
        run.subVectors(to, from);
        side.crossVectors(run, up).normalize();
        matrix.makeBasis(run, up, side).setPosition(from.add(to).multiplyScalar(0.5));
        bars.setMatrixAt(i, matrix);
        bars.setColorAt(i, tint.copy(soft).lerp(hot, load));
      });
      bars.instanceMatrix.needsUpdate = true;
      if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
      stage.readout(!hits ? 'Ready' : since < 2 ? 'Force moves outward from the hit' : 'Settled');
      return since < 5 && hits > 0 && !still;
    },
  };
};
