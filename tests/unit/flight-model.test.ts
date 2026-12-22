import test from 'node:test';
import assert from 'node:assert/strict';
import { CRUISE, FlightModel } from '../../src/lib/flight-model.ts';

const level = { pitch: 0, roll: 0, yaw: 0 };
const fly = (controls: typeof level, steps: number, plane = new FlightModel()) => {
  for (let i = 0; i < steps; i++) plane.step(controls);
  return plane;
};

test('level flight stays level and moves at cruise speed', () => {
  const plane = fly(level, 600);
  assert.equal(plane.altitude, 600);
  assert.ok(Math.abs(plane.z + CRUISE * 10) < 1e-6);
});

test('controls move the plane in the direction their labels say', () => {
  const climb = fly({ ...level, pitch: 1 }, 90);
  assert.ok(climb.pitch > 0.03 && climb.altitude > 600);
  const right = fly({ ...level, roll: 1 }, 60);
  assert.ok(right.bank > 0.1);
  fly(level, 240, right);
  assert.ok(right.heading > 0.05 && right.x > 0);
  assert.ok(fly({ ...level, yaw: 1 }, 60).heading > 0);
});

test('held controls stay finite and inside the flight limits', () => {
  for (const sign of [-1, 1]) {
    const plane = fly({ pitch: sign, roll: sign, yaw: sign }, 20000);
    assert.ok([...plane.long, ...plane.side, plane.x, plane.z, plane.altitude].every(Number.isFinite));
    assert.ok(Math.abs(plane.bank) <= 1 && plane.altitude >= 60 && plane.altitude <= 6000);
  }
});
