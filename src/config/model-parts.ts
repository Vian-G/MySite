export interface ModelPart { id: string; name: string; note: string }

/** Callouts for this year's drive base. Counts come from the Onshape assembly. */
export const roverParts = [
  { id: 'link', name: 'Printed TPU link', note: '78 links make up each track.' },
  { id: 'wheel', name: 'Support wheel', note: 'Three on each side carry the rover’s weight along the ground.' },
  { id: 'sprocket', name: 'Drive sprocket', note: 'Its 15 teeth pull the links around the loop.' },
  { id: 'motor', name: 'RobStride 03 motor', note: 'Each track has its own, so the rover can spin in place.' },
  { id: 'chassis', name: 'Aluminum chassis', note: 'Holds the two tracks apart and carries the motor mounts.' },
] as const satisfies readonly ModelPart[];

/** Callouts for last year's metal track. The order matches the anchors in `track-scene.ts`. */
export const trackParts = [
  { id: 'grouser', name: 'Grouser', note: 'A raised rib across each plate that bites into the soil.' },
  { id: 'tooth', name: 'Drive tooth', note: 'Sits on the inside of the plate, where the sprocket pushes it.' },
  { id: 'sprocket', name: 'Sprocket', note: 'Pushes the teeth to pull the plates around the loop.' },
  { id: 'side-plate', name: 'Side plate', note: 'Keeps the two sprockets lined up at a fixed distance.' },
  { id: 'motor', name: 'Motor', note: 'Turns one sprocket to drive the track.' },
] as const satisfies readonly ModelPart[];
