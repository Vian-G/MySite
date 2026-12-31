import { memo, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Slider } from '@/components/ModelStage';
import { buggyRolls } from '@/config/buggy-logs';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import { useWidth } from '@/hooks/use-width';
import './BuggyCharts.css';

const MPH = 2.23694;
const REPLAY = 10;
/** One hue from light to dark, checked for contrast against the chart background. */
const RAMP = [[0, '#d38a6e'], [12, '#bb6242'], [18, '#a04124'], [24, '#74301b'], [30, '#451c10']] as const;
const color = (speed: number) => RAMP.reduce<string>((found, [from, shade]) => (speed >= from ? shade : found), RAMP[0][1]);

/** Speed over the five seconds around each point, because one second of GPS is too rough on its own. */
const rolls = buggyRolls.map((entry) => {
  const { points } = entry;
  const speeds = points.map((_, i) => {
    const from = Math.max(0, i - 2), to = Math.min(points.length - 1, i + 2);
    let length = 0;
    for (let k = from; k < to; k++) length += Math.hypot(points[k + 1][0] - points[k][0], points[k + 1][1] - points[k][1]);
    return (length / (to - from)) * MPH;
  });
  return { ...entry, speeds, top: Math.max(...speeds), seconds: points.length - 1 };
});
type Roll = typeof rolls[number];
const longest = Math.max(...rolls.map(({ seconds }) => seconds));
const every = rolls.flatMap(({ points }) => points);
const west = Math.min(...every.map(([x]) => x)), east = Math.max(...every.map(([x]) => x));
const south = Math.min(...every.map(([, y]) => y)), north = Math.max(...every.map(([, y]) => y));

function at({ points, seconds }: Roll, time: number) {
  const t = Math.min(seconds, time), i = Math.min(points.length - 2, Math.floor(t)), part = t - i;
  return points[i].map((value, axis) => value + (points[i + 1][axis] - value) * part);
}

const line = (points: number[][]) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');

const Course = memo(function Course({ active, scale, project, onSelect }: { active: Roll; scale: number; project: (point: number[]) => number[]; onSelect: (id: string) => void }) {
  const drawn = active.points.map(project);
  // Neighboring seconds in the same speed band share one path.
  const bands: { shade: string; points: number[][] }[] = [];
  drawn.forEach((point, i) => {
    if (!i) return;
    const shade = color((active.speeds[i] + active.speeds[i - 1]) / 2), last = bands[bands.length - 1];
    if (last?.shade === shade) last.points.push(point);
    else bands.push({ shade, points: [drawn[i - 1], point] });
  });
  const [start, end] = [drawn[0], drawn[drawn.length - 1]];
  const chute = project([west, 55]), freeroll = project([-85, -165]), frew = project([-120, 100]);
  return (
    <>
      {rolls.map((roll) => (
        <g key={roll.id}>
          <path className="rolls-ghost" d={line(roll.points.map(project))} />
          <path className="rolls-hit" d={line(roll.points.map(project))} strokeWidth={Math.max(10, 6 * scale)} onClick={() => onSelect(roll.id)} />
        </g>
      ))}
      {bands.map(({ shade, points }, i) => <path key={i} className="rolls-line" d={line(points)} stroke={shade} />)}
      <circle className="rolls-end" cx={start[0]} cy={start[1]} r="5" />
      <path className="rolls-end" d={`M${end[0] - 5} ${end[1] - 5}l10 10m0 -10l-10 10`} />
      <g className="chart-text">
        <text x={start[0] + 2} y={start[1] + 24} textAnchor="end">Start</text>
        <text x={end[0] + 2} y={end[1] - 16} textAnchor="end">End</text>
        <text x={freeroll[0]} y={freeroll[1]} textAnchor="middle">Freeroll</text>
        <text x={chute[0] + 26} y={chute[1]}>Chute</text>
        <text x={frew[0]} y={frew[1]}>Frew Street hills</text>
      </g>
    </>
  );
});

/** The nine rolls on a map and as speed over time. Both read the same moment. */
export function BuggyRolls() {
  const reduced = usePrefersReducedMotion();
  const [mapRef, mapWidth] = useWidth<HTMLDivElement>();
  const [plotRef, plotWidth] = useWidth<HTMLDivElement>();
  const [id, setId] = useState('A7');
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const started = useRef(false);
  const active = rolls.find((roll) => roll.id === id)!;

  useEffect(() => {
    if (reduced) return;
    // It plays once by itself. After that the reader is in control.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { setPlaying(false); return; }
      if (!started.current) { started.current = true; setPlaying(true); }
    }, { threshold: 0.4 });
    observer.observe(mapRef.current!);
    return () => observer.disconnect();
  }, [reduced, mapRef]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0, last = performance.now();
    const tick = (now: number) => {
      const step = Math.min(Math.max(0, now - last), 100) / 1000;
      last = now;
      setTime((value) => Math.min(longest, value + step * REPLAY));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  useEffect(() => { if (time >= longest) setPlaying(false); }, [time]);

  const pad = 16, scale = (mapWidth - pad * 2) / (east - west), mapHeight = Math.round((north - south) * scale + pad * 2 + 14);
  const project = useMemo(() => ([x, y]: number[]) => [pad + (x - west) * scale, pad + 14 + (north - y) * scale], [scale]);

  const box = { left: 34, right: 10, top: 14, bottom: 26, height: 200 };
  const plotX = (second: number) => box.left + (second / longest) * (plotWidth - box.left - box.right);
  const plotY = (speed: number) => box.top + (1 - speed / 40) * (box.height - box.top - box.bottom);
  const moment = Math.min(active.seconds, Math.round(time));
  const speed = active.speeds[moment];
  const pick = (event: PointerEvent<SVGSVGElement>) => {
    const { left } = event.currentTarget.getBoundingClientRect();
    setPlaying(false);
    setTime(Math.min(longest, Math.max(0, ((event.clientX - left - box.left) / (plotWidth - box.left - box.right)) * longest)));
  };
  const name = `${active.buggy} roll ${active.roll}`;

  return (
    <div className="rolls" data-testid="buggy-rolls">
      <div className="rolls-map">
        <div className="chart-key" aria-hidden="true">
          <span>Speed in mph</span>
          {RAMP.map(([from, shade], i) => <span key={from}><i style={{ background: shade }} />{i === 0 ? 'Under 12' : i === RAMP.length - 1 ? '30 and up' : `${from} to ${RAMP[i + 1][0]}`}</span>)}
        </div>
        <div ref={mapRef}>
          <svg width={mapWidth} height={mapHeight} role="img" aria-label={`Map of nine buggy rolls around the course, with ${name} colored by speed`}>
            <Course active={active} scale={scale} project={project} onSelect={setId} />
            {[...rolls].sort((a, b) => Number(a.id === id) - Number(b.id === id)).map((roll) => {
              const [x, y] = project(at(roll, time));
              return <circle key={roll.id} className="rolls-buggy" data-active={roll.id === id} cx={x} cy={y} r={roll.id === id ? 7 : 4} />;
            })}
          </svg>
        </div>
      </div>
      <div className="rolls-table">
        <div className="rolls-head" aria-hidden="true"><span>Buggy</span><span>Roll</span><span>Top speed</span><span>Time</span></div>
        <div role="group" aria-label="Buggy rolls">
          {rolls.map((roll) => (
            <button key={roll.id} type="button" aria-pressed={roll.id === id} onClick={() => setId(roll.id)}
              aria-label={`${roll.buggy} roll ${roll.roll}, top speed ${Math.round(roll.top)} miles per hour, ${roll.seconds} seconds`}>
              <span>{roll.buggy}</span><span>{roll.roll}</span><span>{Math.round(roll.top)} mph</span><span>{roll.seconds} s</span>
            </button>
          ))}
        </div>
      </div>
      <div className="rolls-speed">
        <div className="model-controls">
          <button type="button" className="site-text-link" onClick={() => { if (time >= longest) setTime(0); started.current = true; setPlaying(!playing); }}>
            {playing ? 'Pause' : time >= longest ? 'Replay' : 'Play'}
          </button>
          <Slider label="Time" max={longest} value={Math.round(time)} text={`${Math.round(time)} seconds`} onChange={(value) => { setPlaying(false); setTime(value); }} />
          <output>{name}: {Math.round(speed)} mph at {moment} s</output>
        </div>
        <div ref={plotRef}>
          <svg width={plotWidth} height={box.height} role="img" aria-label={`Speed of ${name} over time, reaching ${Math.round(active.top)} miles per hour`}
            onPointerMove={(event) => { if (event.pointerType === 'mouse') pick(event); }} onPointerDown={pick}>
            <g className="chart-grid">
              {[0, 10, 20, 30].map((mph) => <path key={mph} d={`M${box.left} ${plotY(mph)}H${plotWidth - box.right}`} />)}
            </g>
            <g className="chart-text">
              {[0, 10, 20, 30].map((mph) => <text key={mph} x={box.left - 8} y={plotY(mph) + 4} textAnchor="end">{mph}</text>)}
              {[0, 30, 60, 90, 120, 150].map((second) => <text key={second} x={plotX(second)} y={box.height - 6} textAnchor="middle">{second} s</text>)}
              <text x={box.left} y={plotY(40) + 4}>mph</text>
            </g>
            {rolls.map((roll) => <path key={roll.id} className="rolls-ghost" d={line(roll.speeds.map((value, i) => [plotX(i), plotY(value)]))} />)}
            <path className="chart-main" d={line(active.speeds.map((value, i) => [plotX(i), plotY(value)]))} />
            <path className="chart-cursor" d={`M${plotX(moment)} ${box.top}V${box.height - box.bottom}`} />
            <circle className="rolls-buggy" data-active="true" cx={plotX(moment)} cy={plotY(speed)} r="5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
