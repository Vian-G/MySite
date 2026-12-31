import type { ReactNode } from 'react';
import apart from '@/assets/track-apart.webp';
import poster from '@/assets/track-poster.webp';
import { Journey } from '@/components/Journey';
import { roverFieldPhoto } from '@/config/featured-media';
import { trackParts } from '@/config/model-parts';

const load = () => import('@/lib/track-scene').then((module) => module.createTrackScene);

/** Last year's metal track, ending on the field photo that shows it on the rover. */
export function TrackJourney(props: { intro: ReactNode; title: ReactNode; titleId: string; children?: ReactNode }) {
  return (
    <Journey
      {...props}
      name="Rover track model"
      description="3D model of a rover track: hinged metal plates with raised grousers wrapped around two sprockets"
      steps={trackParts}
      stepsLabel="Track parts"
      callouts
      load={load}
      poster={{ src: poster, width: 1328, height: 581 }}
      still={<img src={apart} alt="Rover track taken apart, with its five main parts numbered" width={1328} height={581} loading="lazy" decoding="async" />}
      note="Simplified model of last year’s metal track, which I designed for Moon Miners."
      photo={{
        image: roverFieldPhoto,
        caption: 'Last year’s excavation rover on its metal tracks during an outdoor mobility test.',
        object: { x: 0.416, y: 0.816, length: 0.373 },
        position: { x: 0.5, y: 0.7 },
      }}
    />
  );
}
