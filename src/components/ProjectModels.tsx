import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import flightPoster from '@/assets/models/flight.webp';
import roverPoster from '@/assets/models/rover.webp';
import weldPoster from '@/assets/models/weld.webp';
import roverMeshes from '@/assets/models/rover.bin?url';
import { Choice, ModelStage } from '@/components/ModelStage';
import { loadWeld, useWeld, WELD_DESCRIPTION } from '@/components/use-weld';
import { PartList } from '@/components/PartList';
import { roverParts } from '@/config/model-parts';
import type { StageTools } from '@/lib/models/stage';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

const loadFlight = () => import('@/lib/models/flight').then((module) => module.createFlight);
const loadRover = async () => {
  const [{ createRover }, response] = await Promise.all([import('@/lib/models/rover'), fetch(roverMeshes)]);
  if (!response.ok) throw new Error(`Rover meshes returned ${response.status}`);
  const meshes = await response.arrayBuffer();
  return (stage: StageTools) => createRover(stage, meshes);
};

export function RoverModel() {
  const reduced = usePrefersReducedMotion();
  const [motion, setMotion] = useState<'drive' | 'spin'>('drive');
  const [running, setRunning] = useState(true);
  const [apart, setApart] = useState(false);
  const [part, setPart] = useState('');
  return (
    <ModelStage name="Rover drive base model" hero poster={roverPoster} load={loadRover} values={{ motion, running, apart, part }}
      details={(status) => {
        if (status === 'still') return <PartList label="Drive base parts" parts={roverParts} />;
        return status === 'ready' && apart && <PartList label="Drive base parts" parts={roverParts} selected={part} onSelect={setPart} />;
      }}
      description="3D model of a tracked rover drive base with an aluminum chassis, red wheels, and two printed tracks"
      caption="This year’s Moon Miners drive base, drawn from our team’s Onshape assembly. Each track is a loop of 78 printed links. Fasteners are left out.">
      {!reduced && !apart && (
        <>
          <Choice label="Motion" value={motion} onChange={(next) => { setMotion(next); setRunning(true); }} options={[['drive', 'Drive'], ['spin', 'Spin in place']]} />
          <button type="button" className="site-text-link" onClick={() => setRunning(!running)}>{running ? 'Pause rover' : 'Run rover'}</button>
        </>
      )}
      <button type="button" className="site-text-link" onClick={() => { setApart(!apart); setPart(''); }}>{apart ? 'Put it back together' : 'Take it apart'}</button>
    </ModelStage>
  );
}

/** The welding robots on the home page. The case study uses `WeldJourney`. */
export function WeldModel() {
  const { controls, values } = useWeld();
  return (
    <ModelStage name="Welding robot model" night poster={weldPoster} load={loadWeld} values={values} description={WELD_DESCRIPTION}
      caption="Illustration of two robots following weld paths. The UR10e’s first layer uses a path and speed from my pipeline.">
      {controls}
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

/** A guided maneuver, as seconds and the control held during each step. */
const GUIDED = [
  { seconds: 1, hold: 'Roll right', text: 'Rolling right. The ailerons bank the wings.' },
  { seconds: 2.5, hold: '', text: 'Controls released. The bank keeps turning the nose to the right.' },
  { seconds: 1.2, hold: 'Roll left', text: 'Rolling left to level the wings.' },
  { seconds: 2, hold: '', text: 'Wings nearly level on a new heading. Your turn to fly.' },
] as const;

export function FlightModelDemo() {
  const [flying, setFlying] = useState(false);
  const [resets, setResets] = useState(0);
  const [held, setHeld] = useState<readonly string[]>([]);
  const [guide, setGuide] = useState<number | null>(null);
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
  useEffect(() => {
    if (guide === null) return;
    const timer = window.setTimeout(() => setGuide(guide + 1 < GUIDED.length ? guide + 1 : null), GUIDED[guide].seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [guide]);
  /** Any control input ends the demonstration. */
  const takeOver = () => setGuide(null);
  const active: readonly string[] = guide === null ? held : [GUIDED[guide].hold];
  const axis = (name: 'pitch' | 'roll' | 'yaw') => STICK.reduce((sum, item) => sum + (item.axis === name && active.includes(item.text) ? item.sign : 0), 0);
  const onKey = (event: KeyboardEvent, down: boolean) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const match = STICK.find(({ keys }) => (keys as readonly string[]).includes(event.key.toLowerCase()));
    if (!match) return;
    event.preventDefault();
    if (down) takeOver();
    if (down && !flying) setFlying(true);
    hold(match.text, down);
  };
  return (
    <ModelStage name="Flight demo" drag={false} poster={flightPoster} load={loadFlight}
      values={{ flying, resets, pitch: axis('pitch'), roll: axis('roll'), yaw: axis('yaw') }}
      description="A small high wing plane flying toward a line of rings over open ground"
      details={(status) => status === 'ready' && <p className="site-copy flight-guide" aria-live="polite">{guide !== null && GUIDED[guide].text}</p>}
      caption="This browser version runs the Cessna 172 state space matrices from my Python simulator. The plane and scenery are new. Hold a button, or click the view and use W and S to pitch, Q and E to roll, and A and D to yaw."
      stageProps={{
        tabIndex: 0, role: 'group', 'aria-label': 'Flight view. Use W and S, Q and E, A and D to fly.',
        onKeyDown: (event) => onKey(event, true), onKeyUp: (event) => onKey(event, false), onBlur: () => setHeld([]),
      }}>
      <button type="button" className="site-button" onClick={() => { takeOver(); setFlying(!flying); }}>{flying ? 'Pause' : 'Fly'}</button>
      <button type="button" className="site-text-link" onClick={() => { setResets(resets + 1); setFlying(true); setGuide(0); }}>Show me a turn</button>
      <div className="flight-pad" role="group" aria-label="Flight controls">
        {STICK.map(({ text }) => (
          <button key={text} type="button"
            onPointerDown={() => { takeOver(); setFlying(true); hold(text, true); }}
            onKeyDown={(event) => { if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); takeOver(); setFlying(true); hold(text, true); } }}
            onKeyUp={() => hold(text, false)}
            onBlur={() => hold(text, false)}
            onContextMenu={(event) => event.preventDefault()}>{text}</button>
        ))}
      </div>
      <button type="button" className="site-text-link" onClick={() => { takeOver(); setFlying(false); setResets(resets + 1); }}>Start over</button>
    </ModelStage>
  );
}
