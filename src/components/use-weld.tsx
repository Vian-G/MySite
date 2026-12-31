import { useState } from 'react';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

export const loadWeld = () => import('@/lib/models/weld').then((module) => module.createWeld);
export const WELD_DESCRIPTION = '3D model of a UR10e style arm and a Yaskawa style arm side by side, each stacking weld beads into a twisted square tower';

/** Settings and controls for the welding robots, shared by the home page and the case study. */
export function useWeld() {
  const reduced = usePrefersReducedMotion();
  const [running, setRunning] = useState(true);
  const [restarts, setRestarts] = useState(0);
  const [close, setClose] = useState(false);
  return {
    values: { running, restarts, close },
    setClose,
    controls: (
      <>
        <button type="button" className="site-text-link" onClick={() => setClose(!close)}>{close ? 'Show both robots' : 'Look closer'}</button>
        {!reduced && (
          <>
            <button type="button" className="site-text-link" onClick={() => setRunning(!running)}>{running ? 'Pause robots' : 'Run robots'}</button>
            <button type="button" className="site-text-link" onClick={() => { setRunning(true); setRestarts(restarts + 1); }}>Start over</button>
          </>
        )}
      </>
    ),
  };
}
