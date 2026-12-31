import { useState, type ReactNode } from 'react';
import aegisPoster from '@/assets/models/aegis.webp';
import buggyPoster from '@/assets/models/buggy.webp';
import cascadePoster from '@/assets/models/cascade.webp';
import shroudPoster from '@/assets/models/shroud.webp';
import weldPoster from '@/assets/models/weld.webp';
import { Journey } from '@/components/Journey';
import { Choice, ModelStage, Slider } from '@/components/ModelStage';
import { loadWeld, useWeld, WELD_DESCRIPTION } from '@/components/use-weld';
import type { ModelPart } from '@/config/model-parts';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import type { ModelFactory, ModelValues } from '@/lib/models/stage';

export interface JourneySlots { intro: ReactNode; title: ReactNode; titleId: string; children?: ReactNode }

interface ModelJourneyProps extends JourneySlots {
  name: string;
  description: string;
  caption: string;
  poster: { src: string; width: number; height: number };
  steps: readonly ModelPart[];
  model(): Promise<ModelFactory>;
  values: ModelValues;
  controls: ReactNode;
  onStep?(index: number): void;
  onScrub?(index: number, amount: number): void;
  tall?: boolean;
  night?: boolean;
  /** Size in its box, and how far it turns on the way to the steps. */
  travel?: { scale?: number; atTitle?: number; swing?: number; from?: 'left' | 'right' };
}

/** An interactive model that travels from the title to its steps. Without the scroll sequence, the model stays put. */
function ModelJourney({ caption, model, controls, poster, tall, travel, ...rest }: ModelJourneyProps) {
  const { name, description, values, night } = rest;
  return (
    <Journey
      {...rest}
      stepsLabel="Steps"
      poster={poster}
      note={caption}
      controls={controls}
      load={async () => {
        const [{ travelling }, create] = await Promise.all([import('@/lib/models/stage'), model()]);
        return travelling(create, travel);
      }}
      still={(
        <ModelStage name={name} description={description} poster={poster.src} load={model} values={values} size={tall ? 'tall' : 'wide'} night={night}>
          {controls}
        </ModelStage>
      )}
    />
  );
}

const WIDE = { width: 1328, height: 561 };
const text = 'site-text-link';

const weldSteps = [
  { id: 'robots', name: 'Two workstreams', note: 'I generate motion for the UR10e and build the experiment software around the Yaskawa.' },
  { id: 'path', name: 'One real path', note: 'The first layer follows the square and the 20 mm/s speed in a URScript file my Python pipeline generated.' },
];

export function WeldJourney(slots: JourneySlots) {
  const { values, controls, setClose } = useWeld();
  return (
    <ModelJourney {...slots} name="Welding robot model" description={WELD_DESCRIPTION} night
      poster={{ src: weldPoster, width: 1168, height: 512 }} model={() => loadWeld()} travel={{ scale: 1.2, swing: 0.35 }}
      caption="The twisted tower, the Yaskawa pass, and the size of each bead are illustrative. Both arms are simplified."
      steps={weldSteps} values={values} controls={controls} onStep={(index) => setClose(index === 1)} />
  );
}

const buggySteps = [
  { id: 'body', name: 'Body', note: 'A low carbon fiber shell on three wheels, with a tall pushbar behind.' },
  { id: 'steering', name: 'Steering', note: 'I designed the assembly in SolidWorks and evaluated its structural margins with ANSYS.' },
  { id: 'layers', name: 'Layers', note: 'Two thin carbon fiber skins sit on either side of a Nomex honeycomb core, which keeps the panel stiff without much weight.' },
];

export function BuggyJourney(slots: JourneySlots) {
  const reduced = usePrefersReducedMotion();
  const [steer, setSteer] = useState(0);
  const [peel, setPeel] = useState(false);
  const [rolling, setRolling] = useState(true);
  return (
    <ModelJourney {...slots} name="Buggy model" poster={{ src: buggyPoster, ...WIDE }} model={() => import('@/lib/models/buggy').then((module) => module.createBuggy)}
      description="3D model of a low torpedo shaped buggy with a carbon fiber shell, a clear windshield, three wheels, and a tall pushbar"
      caption="Simplified model shaped from a side photo of a SPIRIT buggy. Widths, steering parts, and layer spacing are approximate."
      steps={buggySteps} values={{ steer, peel, rolling: rolling && !peel }} travel={{ scale: 1.25, swing: 0.4, from: 'left' }}
      onStep={(index) => { setPeel(index === 2); if (index !== 1) setSteer(0); }}
      onScrub={(index, amount) => { if (index === 1) setSteer(Math.round(Math.sin(amount * Math.PI * 2) * 20)); }}
      controls={(
        <>
          <Slider label="Steer" min={-20} max={20} value={steer} onChange={setSteer} text={`${steer} degrees`} />
          <button type="button" className={text} onClick={() => setPeel(!peel)}>{peel ? 'Close the shell' : 'Peel the shell'}</button>
          {!reduced && !peel && <button type="button" className={text} onClick={() => setRolling(!rolling)}>{rolling ? 'Stop wheels' : 'Roll wheels'}</button>}
        </>
      )} />
  );
}

const cascadeSteps = [
  { id: 'climb', name: 'Climb', note: 'Each stage lifts the next, so the box climbs faster than any single rail.' },
  { id: 'gate', name: 'Gate', note: 'The gate on the box opens at height and lets the game balls roll out.' },
  { id: 'turn', name: 'Omni wheels', note: 'The square base sits on omni wheels, so the robot can slide in any direction while it turns.' },
];

export function CascadeJourney(slots: JourneySlots) {
  const reduced = usePrefersReducedMotion();
  const [lift, setLift] = useState(40);
  const [close, setClose] = useState(true);
  const [open, setOpen] = useState(false);
  const [drive, setDrive] = useState(false);
  return (
    <ModelJourney {...slots} name="Competition robot model" tall poster={{ src: cascadePoster, width: 1328, height: 701 }}
      model={() => import('@/lib/models/cascade').then((module) => module.createCascade)}
      description="3D model of a robot with a square omni wheel base and a box of game balls that rises on two telescoping masts"
      caption="Simplified model based on a published photo of our 2024 robot. The way it carries and drops the balls is illustrative."
      steps={cascadeSteps} values={{ lift: lift / 100, open, drive, close }} travel={{ scale: 0.98, atTitle: 1.35, swing: 0.9 }}
      onStep={(index) => {
        setOpen(index === 1);
        setDrive(index === 2);
        setClose(index < 0 || index === 2);
        if (index !== 0) setLift(index === 1 ? 100 : index === 2 ? 12 : 40);
      }}
      onScrub={(index, amount) => { if (index === 0) setLift(Math.round(amount * 100)); }}
      controls={(
        <>
          <Slider label="Raise the lift" value={lift} onChange={setLift} text={`${lift} percent`} />
          <button type="button" className={text} onClick={() => setOpen(!open)}>{open ? 'Close the gate' : 'Open the gate'}</button>
          {!reduced && <button type="button" className={text} onClick={() => setDrive(!drive)}>{drive ? 'Stop driving' : 'Drive on the omni wheels'}</button>}
        </>
      )} />
  );
}

const shroudSteps = [
  { id: 'original', name: 'Original', note: 'Each lens looked out through its own closed pocket.' },
  { id: 'revision', name: 'My revision', note: 'The center is open and the side walls flare away from the cameras.' },
  { id: 'views', name: 'Camera views', note: 'Blue cones mark the space in front of each lens. They are illustrative and do not show a measured field of view.' },
];

export function ShroudJourney(slots: JourneySlots) {
  const [split, setSplit] = useState(50);
  const [cones, setCones] = useState(false);
  return (
    <ModelJourney {...slots} name="Camera shroud comparison" poster={{ src: shroudPoster, ...WIDE }} model={() => import('@/lib/models/shroud').then((module) => module.createShroud)}
      description="3D comparison of the original pocketed camera shroud and the revised open shroud around two stereo cameras"
      caption="Simplified shapes with rounded dimensions, not the flight drawing. The original is gray and my revision is rust."
      steps={shroudSteps} values={{ split: split / 100, cones }} travel={{ scale: 1.2, swing: -0.5 }}
      onStep={(index) => { setCones(index === 2); if (index !== 1) setSplit(index < 0 ? 50 : index === 0 ? 0 : 100); }}
      onScrub={(index, amount) => { if (index === 1) setSplit(Math.round(amount * 100)); }}
      controls={(
        <>
          <Slider label="Compare" value={split} onChange={setSplit} text={`${split} percent revised`} />
          <button type="button" className={text} onClick={() => setCones(!cones)}>{cones ? 'Hide camera views' : 'Show camera views'}</button>
        </>
      )} />
  );
}

const aegisSteps = [
  { id: 'heat', name: 'Heat', note: 'Body movement squeezes the bellows. One way valves are designed to bring cooler air in and push warm air out.' },
  { id: 'impact', name: 'Impact', note: 'The Type 5 pentagonal lattice is meant to spread the force of a frontal hit and absorb energy.' },
];

export function AegisJourney(slots: JourneySlots) {
  const reduced = usePrefersReducedMotion();
  const [view, setView] = useState<'bellows' | 'lattice'>('bellows');
  const [squeeze, setSqueeze] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hits, setHits] = useState(0);
  return (
    <ModelJourney {...slots} name="AegisVest model" poster={{ src: aegisPoster, ...WIDE }} model={() => import('@/lib/models/aegis').then((module) => module.createAegis)}
      description={view === 'bellows' ? '3D model of two bellows on a shared plate with one way valves' : '3D model of a pentagonal lattice hit by a puck'}
      caption="Illustration of how the bellows and lattice are meant to work. The motion and colors are not simulation results."
      steps={aegisSteps} values={{ view, squeeze: squeeze / 100, auto, hits }} travel={{ scale: 1.1, swing: 0.6 }}
      onStep={(index) => { setView(index === 1 ? 'lattice' : 'bellows'); if (index === 1) setHits((count) => count + 1); }}
      controls={(
        <>
          <Choice label="Part" value={view} onChange={setView} options={[['bellows', 'Bellows'], ['lattice', 'Lattice']]} />
          {view === 'bellows' ? (
            <>
              <Slider label="Squeeze" value={squeeze} onChange={(value) => { setAuto(false); setSqueeze(value); }} />
              {!reduced && <button type="button" className={text} onClick={() => setAuto(!auto)}>{auto ? 'Pause motion' : 'Move with the body'}</button>}
            </>
          ) : <button type="button" className={text} onClick={() => setHits(hits + 1)}>Drop the puck</button>}
        </>
      )} />
  );
}
