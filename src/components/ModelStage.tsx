import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import type { ModelFactory, ModelValues, Stage } from '@/lib/models/stage';
import { hasFastWebGL } from '@/lib/webgl';
import './ModelStage.css';
import './PartList.css';

type ModelStatus = 'loading' | 'ready' | 'still';

interface ModelStageProps {
  /** Names the region for assistive technology. */
  name: string;
  description: string;
  poster: string;
  load: () => Promise<ModelFactory>;
  values: ModelValues;
  caption?: ReactNode;
  /** Shown only while the live model is running. */
  children: ReactNode;
  /** Notes under the figure. These can also appear beside the still image. */
  details?: (status: ModelStatus) => ReactNode;
  size?: 'wide' | 'tall';
  drag?: boolean;
  /** Large and without a panel background. Its still image loads first. */
  hero?: boolean;
  /** Dark backdrop, for scenes that make their own light. */
  night?: boolean;
  stageProps?: HTMLAttributes<HTMLDivElement>;
}

/** Resolves once the page has not scrolled for a moment. Building a model takes long enough to interrupt a scroll. */
function scrollPause() {
  return new Promise<void>((resolve) => {
    const done = () => { window.removeEventListener('scroll', again); resolve(); };
    let timer = setTimeout(done, 200);
    const again = () => { clearTimeout(timer); timer = setTimeout(done, 200); };
    window.addEventListener('scroll', again, { passive: true });
  });
}

/** Shows a still image, then swaps in a live 3D model when it scrolls near and the device can draw it. */
export function ModelStage({ name, description, poster, load, values, caption, children, details, size = 'wide', drag = true, hero = false, night = false, stageProps }: ModelStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLOutputElement>(null);
  const stage = useRef<Stage | null>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const current = useRef(values);
  const loader = useRef(load);
  const [status, setStatus] = useState<ModelStatus>('loading');
  const reducedMotion = usePrefersReducedMotion();
  const ready = status === 'ready';

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false, started = false;
    const stop = () => {
      stage.current?.dispose();
      stage.current = null;
      setStatus('still');
    };
    const start = async () => {
      if (!hasFastWebGL()) { setStatus('still'); return; }
      try {
        const [{ createStage }, create] = await Promise.all([import('@/lib/models/stage'), loader.current()]);
        await scrollPause();
        if (cancelled) return;
        stage.current = createStage(create, {
          canvas: element,
          overlay: overlay.current!,
          output: output.current,
          values: current.current,
          reduced: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
          onReady: () => setStatus('ready'),
          onSlow: stop,
        });
      } catch (error) {
        if (cancelled) return;
        console.warn(`[ModelStage] Showing the still image for ${name}.`, error);
        setStatus('still');
      }
    };
    const near = new IntersectionObserver(([entry]) => {
      if (started || !entry.isIntersecting) return;
      started = true;
      void start();
    }, { rootMargin: '400px' });
    near.observe(element);
    const seen = new IntersectionObserver(([entry]) => stage.current?.setVisible(entry.isIntersecting));
    seen.observe(element);
    element.addEventListener('webglcontextlost', stop);
    return () => {
      cancelled = true;
      near.disconnect();
      seen.disconnect();
      element.removeEventListener('webglcontextlost', stop);
      stage.current?.dispose();
      stage.current = null;
    };
  }, [name]);

  useEffect(() => {
    current.current = values;
    stage.current?.set(values);
  });
  useEffect(() => stage.current?.setReducedMotion(reducedMotion), [reducedMotion, ready]);

  return (
    <section className="model" aria-label={name} data-status={status} data-size={size} data-hero={hero || undefined} data-night={night || undefined}>
      <div className="model-stage" {...(ready ? stageProps : undefined)}>
        <img className="model-poster" src={poster} alt="" loading="lazy" decoding="async" />
        <canvas
          ref={canvas}
          role="img"
          aria-label={description}
          data-drag={drag && ready}
          onPointerDown={(event) => {
            if (!drag || !ready) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerMove={(event) => {
            const last = pointer.current;
            if (last?.id !== event.pointerId) return;
            stage.current?.turn((event.clientX - last.x) * 0.008, (event.clientY - last.y) * 0.006);
            pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          }}
          onPointerUp={() => { pointer.current = null; }}
          onPointerCancel={() => { pointer.current = null; }}
        />
        <div ref={overlay} className="model-labels" aria-hidden="true" />
      </div>
      <div className="model-panel" hidden={!ready}>
        <div className="model-controls">
          {children}
          {drag && <button type="button" className="site-text-link" onClick={() => stage.current?.turn(Math.PI / 4)}>Turn</button>}
        </div>
        <output ref={output} className="model-readout" aria-live="off" />
      </div>
      {details?.(status)}
      <p className="site-note">{caption} {ready && drag && 'Drag to turn it.'}</p>
    </section>
  );
}

export function Slider({ label, value, onChange, min = 0, max = 100, text }: {
  label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; text?: string;
}) {
  return (
    <label className="model-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} value={value} aria-valuetext={text} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function Choice<T extends string>({ label, options, value, onChange }: {
  label: string; options: readonly (readonly [NoInfer<T>, string])[]; value: T; onChange: (value: NoInfer<T>) => void;
}) {
  return (
    <div className="model-choice" role="group" aria-label={label}>
      {options.map(([key, text]) => (
        <button key={key} type="button" aria-pressed={value === key} onClick={() => onChange(key)}>{text}</button>
      ))}
    </div>
  );
}
