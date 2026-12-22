/**
 * The Cessna 172 state space model from the original Python simulator:
 * x[k+1] = x[k] + (A x[k] + B u[k]) dt, with small changes about a level cruise.
 * Speeds are in feet per second and angles are in radians.
 */
const LONG_A = [
  [-0.0675, 0.016, -12, -32.2],
  [-0.072, -0.75, 160, -1.2],
  [0.00016, -0.004, -0.5, 0],
  [0, 0, 1, 0],
];
const LONG_B = [[1.4], [-14], [-3.5], [0]];
const SIDE_A = [
  [-0.225, 0.04, -0.792, 0.159],
  [-1.2, -1.8, 0.24, 0],
  [4, -0.04, -0.6, 0],
  [0, 1, 0, 0],
];
const SIDE_B = [[0, 0.021], [10.5, 1.4], [0.35, -2.1], [0, 0]];

export const CRUISE = 160;
export const FLIGHT_STEP = 1 / 60;
const FLOOR = 60;
const CEILING = 6000;

const advance = (a: number[][], b: number[][], x: number[], u: number[]) => x.map((value, row) =>
  value + FLIGHT_STEP * (a[row].reduce((sum, k, i) => sum + k * x[i], 0) + b[row].reduce((sum, k, i) => sum + k * u[i], 0)));

export interface FlightControls { pitch: number; roll: number; yaw: number }

export class FlightModel {
  /** Forward speed change, vertical speed, pitch rate, pitch. */
  long = [0, 0, 0, 0];
  /** Sideslip, roll rate, yaw rate, bank. */
  side = [0, 0, 0, 0];
  heading = 0;
  x = 0;
  z = 0;
  altitude = 600;

  get speed() { return CRUISE + this.long[0]; }
  get pitch() { return this.long[3]; }
  get bank() { return this.side[3]; }

  /** Controls run from -1 to 1. Positive values pitch up, bank right, and yaw right. */
  step({ pitch, roll, yaw }: FlightControls) {
    this.long = advance(LONG_A, LONG_B, this.long, [-0.07 * pitch]);
    this.side = advance(SIDE_A, SIDE_B, this.side, [0.07 * roll, -0.09 * yaw]);
    // The linear model only holds near level flight, so keep it in a sensible range.
    this.long[3] = Math.max(-0.45, Math.min(0.45, this.long[3]));
    this.long[0] = Math.max(-60, Math.min(60, this.long[0]));
    if (Math.abs(this.side[3]) > 1) { this.side[3] = Math.sign(this.side[3]); this.side[1] = 0; }

    this.heading += this.side[2] * FLIGHT_STEP;
    const track = this.heading + this.side[0];
    const climb = this.long[3] - this.long[1] / CRUISE;
    this.x += Math.sin(track) * this.speed * FLIGHT_STEP;
    this.z -= Math.cos(track) * this.speed * FLIGHT_STEP;
    this.altitude += this.speed * Math.sin(climb) * FLIGHT_STEP;
    if (this.altitude < FLOOR || this.altitude > CEILING) {
      const low = this.altitude < FLOOR;
      this.altitude = low ? FLOOR : CEILING;
      this.long[3] = low ? Math.max(0, this.long[3]) : Math.min(0, this.long[3]);
      this.long[1] = 0;
    }
  }
}
