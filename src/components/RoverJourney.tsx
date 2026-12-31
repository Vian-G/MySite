import type { ReactNode } from 'react';
import apart from '@/assets/models/rover-apart.webp';
import meshes from '@/assets/models/rover.bin?url';
import poster from '@/assets/models/rover.webp';
import { Journey } from '@/components/Journey';
import { platformPhoto } from '@/config/featured-media';
import { roverParts } from '@/config/model-parts';

const load = async () => {
  const [{ createRoverScene }, response] = await Promise.all([import('@/lib/models/rover'), fetch(meshes)]);
  if (!response.ok) throw new Error(`Rover meshes returned ${response.status}`);
  return createRoverScene(await response.arrayBuffer());
};

/** This year's drive base, ending on a photo of the same printed tracks. */
export function RoverJourney(props: { intro: ReactNode; title: ReactNode; titleId: string; children: ReactNode }) {
  return (
    <Journey
      {...props}
      name="Drive base model"
      description="3D model of a tracked rover drive base with an aluminum chassis, red wheels, and two printed tracks"
      steps={roverParts}
      stepsLabel="Drive base parts"
      callouts
      load={load}
      poster={{ src: poster, width: 1328, height: 621 }}
      still={<img src={apart} alt="Rover drive base taken apart, with its five main parts numbered" width={1328} height={620} loading="lazy" decoding="async" />}
      note="This year’s drive base, drawn from our team’s Onshape assembly. Fasteners are left out."
      photo={{
        image: platformPhoto,
        caption: 'The printed tracks on our weighted test platform during the October 31 tracking session.',
        object: { x: 0.41, y: 0.69, length: 0.58 },
        position: { x: 0.5, y: 0.75 },
        ratio: 1.75,
      }}
    />
  );
}
