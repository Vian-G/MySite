import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { trackRuns } from '@/config/track-runs';
import './TrackRuns.css';

const LEFT = -2.2, RIGHT = 2.2, TOP = 3.6, BOTTOM = -2.3;
const grid = { x: [-2, -1, 0, 1, 2], y: [-2, -1, 0, 1, 2, 3] };
const toPath = (points: [number, number][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${-y}`).join('');
const notes: Record<number, string> = {
  6: 'The radius fits the outbound arc only.',
  10: 'This arc is short, so its radius is less reliable.',
};

/** Paths from the Leica export. Runs draw once when the chart scrolls into view. */
export function TrackRuns() {
  const root = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const active = trackRuns.find(({ run }) => run === selected);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setDrawn(true);
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={root} className="track-runs" data-drawn={drawn} data-testid="track-runs">
      <svg viewBox={`${LEFT - 0.35} ${-TOP} ${RIGHT - LEFT + 0.35} ${TOP - BOTTOM + 0.35}`} role="img"
        aria-label={active ? `Path of run ${active.run} among 11 recorded rover runs` : 'Paths of 11 recorded rover runs seen from above'}>
        <g className="track-runs-grid" aria-hidden="true">
          {grid.x.map((x) => <path key={`x${x}`} d={`M${x} ${-TOP}V${-BOTTOM}`} />)}
          {grid.y.map((y) => <path key={`y${y}`} d={`M${LEFT} ${-y}H${RIGHT}`} />)}
          {grid.x.map((x) => <text key={`tx${x}`} x={x} y={-BOTTOM + 0.24} textAnchor="middle">{x}</text>)}
          {grid.y.map((y) => <text key={`ty${y}`} x={LEFT - 0.08} y={-y + 0.05} textAnchor="end">{y}</text>)}
        </g>
        {/* The selected run is painted last so it sits on top. */}
        {[...trackRuns].sort((a, b) => Number(a.run === selected) - Number(b.run === selected)).map(({ run, points, seconds }) => {
          const [endX, endY] = points[points.length - 1];
          return (
            <g key={run} className="track-run" data-active={run === selected} data-dimmed={selected !== null && run !== selected}
              style={{ '--run-time': `${seconds / 14}s`, '--run-delay': `${(run - 1) * 0.12}s` } as CSSProperties}>
              <path className="track-run-hit" d={toPath(points)} onClick={() => setSelected(run === selected ? null : run)} />
              <path className="track-run-line" d={toPath(points)} pathLength={1} />
              <circle cx={points[0][0]} cy={-points[0][1]} r={0.045} />
              <path className="track-run-end" d={`M${endX - 0.05} ${-endY - 0.05}l.1 .1m0 -.1l-.1 .1`} />
            </g>
          );
        })}
      </svg>
      <div>
        <div className="track-runs-head" aria-hidden="true"><span>Run</span><span>Start</span><span>Speed</span><span>Radius</span></div>
        <div role="group" aria-label="Rover runs">
          {trackRuns.map(({ run, time, speed, radius }) => (
            <button key={run} type="button" aria-pressed={run === selected}
              aria-label={`Run ${run}, started ${time}, median speed ${speed} units per second, ${radius ? `turning radius ${radius} units` : 'straight'}`}
              onClick={() => setSelected(run === selected ? null : run)}>
              <span>{run}</span><span>{time}</span><span>{speed.toFixed(2)}</span><span>{radius ? radius.toFixed(2) : 'Straight'}</span>
            </button>
          ))}
        </div>
        <p className="site-note" aria-live="polite">
          {(active && notes[active.run]) ?? 'Select a run to trace it. Dots mark starts and crosses mark ends.'}
        </p>
      </div>
    </div>
  );
}
