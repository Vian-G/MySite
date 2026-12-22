import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import aegisPoster from '@/assets/models/aegis.webp';
import buggyPoster from '@/assets/models/buggy.webp';
import cascadePoster from '@/assets/models/cascade.webp';
import flightPoster from '@/assets/models/flight.webp';
import shroudPoster from '@/assets/models/shroud.webp';
import weldPoster from '@/assets/models/weld.webp';
import { Choice, ModelStage, Slider } from '@/components/ModelStage';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

const loadAegis = () => import('@/lib/models/aegis').then((module) => module.createAegis);
const loadBuggy = () => import('@/lib/models/buggy').then((module) => module.createBuggy);
const loadCascade = () => import('@/lib/models/cascade').then((module) => module.createCascade);
const loadFlight = () => import('@/lib/models/flight').then((module) => module.createFlight);
const loadShroud = () => import('@/lib/models/shroud').then((module) => module.createShroud);
const loadWeld = () => import('@/lib/models/weld').then((module) => module.createWeld);

export function AegisModel() {
  const reduced = usePrefersReducedMotion();
  const [view, setView] = useState<'bellows' | 'lattice'>('bellows');
  const [squeeze, setSqueeze] = useState(0);
  const [auto, setAuto] = useState(true);
  const [hits, setHits] = useState(0);
  return (
    <ModelStage name="AegisVest model" poster={aegisPoster} load={loadAegis} values={{ view, squeeze: squeeze / 100, auto, hits }}
      description={view === 'bellows' ? '3D model of two bellows on a shared plate with one way valves' : '3D model of a pentagonal lattice hit by a puck'}
      caption="Illustration of how the bellows and lattice are meant to work. The motion and colors are not simulation results.">
      <Choice label="Part" value={view} onChange={setView} options={[['bellows', 'Bellows'], ['lattice', 'Lattice']]} />
      {view === 'bellows' ? (
        <>
          <Slider label="Squeeze" value={squeeze} onChange={(value) => { setAuto(false); setSqueeze(value); }} />
          {!reduced && <button type="button" className="site-text-link" onClick={() => setAuto(!auto)}>{auto ? 'Pause motion' : 'Move with the body'}</button>}
        </>
      ) : <button type="button" className="site-text-link" onClick={() => setHits(hits + 1)}>Drop the puck</button>}
    </ModelStage>
  );
}

export function BuggyModel() {
  const reduced = usePrefersReducedMotion();
  const [steer, setSteer] = useState(0);
  const [peel, setPeel] = useState(false);
  const [rolling, setRolling] = useState(true);
  return (
    <ModelStage name="Buggy model" poster={buggyPoster} load={loadBuggy} values={{ steer, peel, rolling: rolling && !peel }}
      description="3D model of a low, streamlined push buggy with a carbon fiber shell and a steered front wheel"
      caption="Simplified model based on workshop photos and build notes. The shell sandwiches honeycomb between two carbon skins. Layer thickness and steering parts are not to scale.">
      <Slider label="Steer" min={-20} max={20} value={steer} onChange={setSteer} text={`${steer} degrees`} />
      <button type="button" className="site-text-link" onClick={() => setPeel(!peel)}>{peel ? 'Close the shell' : 'Peel the shell'}</button>
      {!reduced && !peel && <button type="button" className="site-text-link" onClick={() => setRolling(!rolling)}>{rolling ? 'Stop wheels' : 'Roll wheels'}</button>}
    </ModelStage>
  );
}

export function CascadeModel() {
  const reduced = usePrefersReducedMotion();
  const [lift, setLift] = useState(25);
  const [open, setOpen] = useState(false);
  const [spin, setSpin] = useState(false);
  return (
    <ModelStage name="Competition robot model" size="tall" poster={cascadePoster} load={loadCascade} values={{ lift: lift / 100, open, spin }}
      description="3D model of a robot with a square omni wheel base and a box that rises on two telescoping masts"
      caption="Simplified model based on a published photo of our 2024 robot. Each stage lifts the next, so the box climbs faster than any single rail.">
      <Slider label="Raise the lift" value={lift} onChange={setLift} text={`${lift} percent`} />
      <button type="button" className="site-text-link" onClick={() => setOpen(!open)}>{open ? 'Close the gate' : 'Open the gate'}</button>
      {!reduced && <button type="button" className="site-text-link" onClick={() => setSpin(!spin)}>{spin ? 'Stop spinning' : 'Spin on the omni wheels'}</button>}
    </ModelStage>
  );
}

export function ShroudModel() {
  const [split, setSplit] = useState(50);
  const [cones, setCones] = useState(false);
  return (
    <ModelStage name="Camera shroud comparison" poster={shroudPoster} load={loadShroud} values={{ split: split / 100, cones }}
      description="3D comparison of the original pocketed camera shroud and the revised open shroud around two stereo cameras"
      caption="Simplified shapes with rounded dimensions, not the flight drawing. The original is gray and my revision is rust.">
      <Slider label="Compare" value={split} onChange={setSplit} text={`${split} percent revised`} />
      <button type="button" className="site-text-link" onClick={() => setCones(!cones)}>{cones ? 'Hide camera views' : 'Show camera views'}</button>
    </ModelStage>
  );
}

export function WeldModel() {
  const reduced = usePrefersReducedMotion();
  const [robot, setRobot] = useState<'ur10e' | 'yaskawa'>('ur10e');
  const [running, setRunning] = useState(true);
  const [restarts, setRestarts] = useState(0);
  return (
    <ModelStage name="Welding robot model" poster={weldPoster} load={loadWeld} values={{ robot, running, restarts }}
      description={robot === 'ur10e' ? '3D model of a UR10e style arm welding a square path' : '3D model of a Yaskawa style arm welding a straight line'}
      caption={robot === 'ur10e'
        ? 'The torch follows the waypoints and speeds in a URScript file my Python pipeline generated. The arm is simplified and the arc is illustrative.'
        : 'An illustrative straight pass at the 4 mm per second used in one of our bead jobs. The arm is simplified and no recorded data is shown.'}>
      <Choice label="Robot" value={robot} onChange={(value) => { setRobot(value); setRestarts(restarts + 1); }} options={[['ur10e', 'UR10e'], ['yaskawa', 'Yaskawa']]} />
      {!reduced && (
        <>
          <button type="button" className="site-text-link" onClick={() => setRunning(!running)}>{running ? 'Pause robot' : 'Run robot'}</button>
          <button type="button" className="site-text-link" onClick={() => { setRunning(true); setRestarts(restarts + 1); }}>Start over</button>
        </>
      )}
    </ModelStage>
  );
}

const STICK = [
  { text: 'Climb', axis: 'pitch', sign: 1, keys: ['s', 'arrowdown'] },
  { text: 'Dive', axis: 'pitch', sign: -1, keys: ['w', 'arrowup'] },
  { text: 'Roll left', axis: 'roll', sign: -1, keys: ['q', 'arrowleft'] },
  { text: 'Roll right', axis: 'roll', sign: 1, keys: ['e', 'arrowright'] },
  { text: 'Yaw left', axis: 'yaw', sign: -1, keys: ['a'] },
  { text: 'Yaw right', axis: 'yaw', sign: 1, keys: ['d'] },
] as const;

export function FlightModelDemo() {
  const [flying, setFlying] = useState(false);
  const [resets, setResets] = useState(0);
  const [held, setHeld] = useState<readonly string[]>([]);
  const hold = useCallback((text: string, down: boolean) => setHeld((now) => down ? (now.includes(text) ? now : [...now, text]) : now.filter((item) => item !== text)), []);
  const release = useRef(() => setHeld([]));
  useEffect(() => {
    const clear = release.current;
    window.addEventListener('blur', clear);
    window.addEventListener('pointerup', clear);
    window.addEventListener('pointercancel', clear);
    return () => {
      window.removeEventListener('blur', clear);
      window.removeEventListener('pointerup', clear);
      window.removeEventListener('pointercancel', clear);
    };
  }, []);
  const axis = (name: 'pitch' | 'roll' | 'yaw') => STICK.reduce((sum, item) => sum + (item.axis === name && held.includes(item.text) ? item.sign : 0), 0);
  const onKey = (event: KeyboardEvent, down: boolean) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const match = STICK.find(({ keys }) => (keys as readonly string[]).includes(event.key.toLowerCase()));
    if (!match) return;
    event.preventDefault();
    if (down && !flying) setFlying(true);
    hold(match.text, down);
  };
  return (
    <ModelStage name="Flight demo" drag={false} poster={flightPoster} load={loadFlight}
      values={{ flying, resets, pitch: axis('pitch'), roll: axis('roll'), yaw: axis('yaw') }}
      description="A small high wing plane flying toward a line of rings over open ground"
      caption="This browser version runs the Cessna 172 state space matrices from my Python simulator. The plane and scenery are new. Hold a button, or click the view and use W and S to pitch, Q and E to roll, and A and D to yaw."
      stageProps={{
        tabIndex: 0, role: 'group', 'aria-label': 'Flight view. Use W and S, Q and E, A and D to fly.',
        onKeyDown: (event) => onKey(event, true), onKeyUp: (event) => onKey(event, false), onBlur: () => setHeld([]),
      }}>
      <button type="button" className="site-button" onClick={() => setFlying(!flying)}>{flying ? 'Pause' : 'Fly'}</button>
      <div className="flight-pad" role="group" aria-label="Flight controls">
        {STICK.map(({ text }) => (
          <button key={text} type="button"
            onPointerDown={() => { setFlying(true); hold(text, true); }}
            onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); setFlying(true); hold(text, true); } }}
            onKeyUp={() => hold(text, false)}
            onBlur={() => hold(text, false)}
            onContextMenu={(event) => event.preventDefault()}>{text}</button>
        ))}
      </div>
      <button type="button" className="site-text-link" onClick={() => { setFlying(false); setResets(resets + 1); }}>Start over</button>
    </ModelStage>
  );
}
