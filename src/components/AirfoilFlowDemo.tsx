import { useEffect, useMemo, useRef, useState } from 'react';
import { AirfoilFlow, FLOW_CHORD, FLOW_HEIGHT, FLOW_REYNOLDS, FLOW_SPEED, FLOW_WIDTH } from '@/lib/airfoil-flow';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';

import { cellAt, cp, createPlot, palettes, plotHeight, scale, speed, type Field } from './airfoil-plot';

export default function AirfoilFlowDemo() {
  const [pitch, setPitch] = useState(8);
  const [resetKey, setResetKey] = useState(0);
  const [runOverride, setRunOverride] = useState<boolean | null>(null);
  const [visible, setVisible] = useState(true);
  const [steps, setSteps] = useState(0);
  const [error, setError] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const running = runOverride ?? !reducedMotion;
  const flow = useMemo(() => new AirfoilFlow(pitch), [pitch, resetKey]);

  const [field, setField] = useState<Field>('Speed');
  const [lines, setLines] = useState(true);
  const [probe, setProbe] = useState({ x: 0.38, y: 0.34 });
  const cell = cellAt(probe.x, probe.y);
  const paint = useMemo(() => createPlot(flow), [flow]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    setError(''); setSteps(0);
  }, [flow]);

  useEffect(() => {
    if (canvas.current) paint(canvas.current, field, lines);
  }, [paint, field, lines]);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !running || !visible) return;
    let frame = 0, lastStats = 0;
    const tick = (now: number) => {
      if (!document.hidden) {
        try {
          const start = performance.now();
          let iterations = 0;
          do { flow.step(2); iterations += 2; } while (iterations < 6 && performance.now() - start < 4);
          paint(element, field, lines);
          if (now - lastStats > 250) { setSteps(flow.steps); lastStats = now; }
        } catch (failure) {
          setError(failure instanceof Error ? failure.message : 'Unable to advance the flow.');
          setRunOverride(false);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [flow, running, visible, paint, field, lines]);

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 md:w-3/4" data-testid="airfoil-flow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <strong className="text-sm">NACA 0012 · 2D flow</strong>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <div className="flex" role="group" aria-label="Flow field">
            {(['Speed', 'Pressure'] as const).map(name => (
              <button key={name} type="button" aria-pressed={field === name} onClick={() => setField(name)}
                className="cursor-pointer border px-3 py-2 font-medium aria-pressed:bg-primary aria-pressed:text-primary-foreground">
                {name}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2"><input type="checkbox" checked={lines} onChange={e => setLines(e.target.checked)} className="accent-primary" />Streamlines</label>
        </div>
      </div>
      <div className="relative">
        <canvas ref={canvas} width={FLOW_WIDTH * scale} height={plotHeight * scale} role="img"
          aria-label={field + ' field around a symmetric airfoil. Click to position the probe.'}
          onClick={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            setProbe({ x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height });
          }}
          className="block w-full cursor-crosshair" />
        <button type="button" aria-label="Flow probe, use arrow keys to move"
          onKeyDown={event => {
            const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
            const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
            if (!dx && !dy) return;
            event.preventDefault();
            setProbe(({ x, y }) => ({
              x: Math.max(0, Math.min(1, x + dx / FLOW_WIDTH)),
              y: Math.max(0, Math.min(1, y + dy / plotHeight)),
            }));
          }}
          style={{ left: probe.x * 100 + '%', top: probe.y * 100 + '%' }}
          className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary ring-1 ring-foreground" />
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="font-medium">{field === 'Speed' ? 'V / V∞' : 'Cₚ'}</span>
        <div className="flex-1">
          <div className="h-2" style={{ background: 'linear-gradient(to right, ' + palettes[field].join(',') + ')' }} />
          <div className="mt-1 flex justify-between font-mono text-muted-foreground">
            {(field === 'Speed' ? ['0', '0.4', '0.8', '1.2', '1.6+'] : ['≤−1', '−0.5', '0', '0.5', '≥1']).map(t => <span key={t}>{t}</span>)}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 border-y py-2 text-sm">
        <span>Probe · tap plot or use arrow keys</span>
        <span className="font-mono tabular-nums">{flow.solid[cell] ? 'Inside airfoil' :
          'V / V∞ ' + speed(flow, cell).toFixed(2) + ' · Cₚ ' + cp(flow, cell).toFixed(2)}</span>
      </div>
      <label className="flex flex-col gap-2 text-sm" htmlFor="airfoil-pitch">
        <span className="flex justify-between gap-2">Airfoil angle <output>{pitch}°</output></span>
        <input id="airfoil-pitch" type="range" min="-15" max="15" step="1" value={pitch} onChange={(event) => setPitch(Number(event.target.value))} className="w-full accent-primary" />
      </label>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="site-button" onClick={() => { setSteps(flow.steps); setRunOverride(!running); }}>{running ? 'Pause flow' : 'Run flow'}</button>
        <button type="button" className="site-text-link" onClick={() => setResetKey((value) => value + 1)}>Reset flow</button>
      </div>
      <p className="font-mono text-sm leading-relaxed text-muted-foreground">{FLOW_WIDTH} × {FLOW_HEIGHT} cells · Re ≈ {Math.round(FLOW_REYNOLDS)} · <output data-testid="flow-steps">{steps}</output> steps{!running ? ' · paused' : !visible ? ' · outside view' : ''}</p>
      {error && <p role="alert" className="text-sm text-primary">{error}</p>}
      <details className="text-sm leading-relaxed text-muted-foreground">
        <summary className="cursor-pointer text-foreground">Model &amp; limits</summary>
        <p className="mt-2">D2Q9 lattice Boltzmann solver with viscous collision, streaming, and no slip bounce back at a symmetric airfoil with a thickness of 12% of its chord. Uniform inlet and far field boundaries; zero gradient outlet. Chord: {FLOW_CHORD} cells. Changing angle resets the flow so each body stays fixed during its solve.</p>
        <p className="mt-2">This is a coarse, low Reynolds number 2D demonstration in lattice units. It does not model turbulence or provide validated lift, drag, or real world design predictions. Lines trace instantaneous velocity. White dashes indicate direction. The orange dot marks the pivot at one quarter of the chord. V / V∞ is speed relative to the inlet. Cₚ compares lattice pressure to the inlet pressure, normalized by inlet dynamic pressure. Colors saturate at the scale limits. It is a portfolio demo, not HALCON simulation data.</p>
      </details>
    </div>
  );
}
