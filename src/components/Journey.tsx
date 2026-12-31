import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { PartList } from '@/components/PartList';
import type { ModelPart } from '@/config/model-parts';
import { clamp01, ramp, type JourneyBox, type JourneyScene, type JourneySceneFactory } from '@/lib/journey';
import type { ModelValues } from '@/lib/models/stage';
import { hasFastWebGL } from '@/lib/webgl';
import './Journey.css';

/** Shorter windows, such as a phone on its side, cannot hold the drawing and its steps. */
const ROOM = '(min-height: 560px)';
const CALM = '(prefers-reduced-motion: reduce)';
const canPlay = () => window.matchMedia(ROOM).matches && !window.matchMedia(CALM).matches;

interface Picture { src: string; width: number; height: number }

export interface JourneyPhoto {
  image: Picture & { alt: string; srcSet?: string; sizes?: string };
  caption: string;
  /** Where the matching object sits, as fractions of the full image. */
  object: { x: number; y: number; length: number };
  /** The crop, as in `object-position`. */
  position: { x: number; y: number };
  /** Shape of the photo on wide screens. */
  ratio?: number;
}

interface JourneyProps {
  /** Names the model for assistive technology. */
  name: string;
  description: string;
  /** The page title and the copy beside the model. */
  intro: ReactNode;
  title: ReactNode;
  titleId: string;
  steps: readonly ModelPart[];
  stepsLabel: string;
  note?: ReactNode;
  load(): Promise<JourneySceneFactory>;
  poster: Picture;
  /** Shown beside the steps when the sequence does not run. */
  still: ReactNode;
  photo?: JourneyPhoto;
  /** Callouts that follow the parts. Models with their own labels leave this off. */
  callouts?: boolean;
  /** Runs when a step comes into view, and with -1 when the reader returns to the title. */
  onStep?(index: number): void;
  /** Runs while a step is in view, from 0 to 1. */
  onScrub?(index: number, amount: number): void;
  values?: ModelValues;
  controls?: ReactNode;
  night?: boolean;
  children?: ReactNode;
}

const NO_VALUES: ModelValues = {};

/**
 * The opening of a page. One model arrives beside the title, moves next to its steps as the reader
 * scrolls, and can land on the same object in a photo. The page scrolls normally throughout, and it
 * reads as a plain page when the sequence cannot run.
 */
export function Journey({
  name, description, intro, title, titleId, steps, stepsLabel, note, load, poster, still, photo, callouts = false,
  onStep, onScrub, values = NO_VALUES, controls, night = false, children,
}: JourneyProps) {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const output = useRef<HTMLOutputElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bay = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const scene = useRef<JourneyScene | null>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const [gpu, setGpu] = useState(hasFastWebGL);
  const [room, setRoom] = useState(canPlay);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(-1);
  const live = gpu && room;
  const count = steps.length;
  // The effect below runs once, so it reads the latest props from here.
  const props = useRef({ load, photo, onStep, onScrub, values });
  props.current = { load, photo, onStep, onScrub, values };

  useEffect(() => {
    const queries = [ROOM, CALM].map((query) => window.matchMedia(query));
    const update = () => setRoom(canPlay());
    queries.forEach((query) => query.addEventListener('change', update));
    return () => queries.forEach((query) => query.removeEventListener('change', update));
  }, []);

  useEffect(() => {
    if (!live) return;
    const element = canvas.current!, page = root.current!;
    let cancelled = false, shown = -1;

    const giveUp = () => {
      // The page gets shorter without the scroll sequence, so keep the reader on the same chapter.
      const inside = track.current!.getBoundingClientRect().top < 0 && page.getBoundingClientRect().bottom > 0;
      setGpu(false);
      if (inside) requestAnimationFrame(() => track.current?.scrollIntoView({ behavior: 'instant' }));
    };

    const update = () => {
      // The still images may have replaced the stage since this was queued.
      if (!stage.current || !track.current) return;
      const frame = stage.current.getBoundingClientRect();
      const box = (node: HTMLElement): JourneyBox => {
        const { left, top, width, height } = node.getBoundingClientRect();
        return { left: left - frame.left, top: top - frame.top, width, height, x: left - frame.left + width / 2, y: top - frame.top + height / 2 };
      };
      const pin = track.current!.getBoundingClientRect(), home = page.getBoundingClientRect();
      const arrive = clamp01(1 - pin.top / (pin.top - home.top));
      const step = clamp01(-pin.top / (pin.height - frame.height)) * count;
      const past = Math.max(0, frame.height - pin.bottom);

      let landing = null, dock = clamp01(past / frame.height);
      const ending = props.current.photo;
      if (ending) {
        // Follow the same crop the browser applies to the photo.
        const { image: full, object, position } = ending, shot = box(image.current!);
        const cover = Math.max(shot.width / full.width, shot.height / full.height);
        const width = full.width * cover, height = full.height * cover;
        landing = {
          x: shot.left + (shot.width - width) * position.x + width * object.x,
          y: shot.top + (shot.height - height) * position.y + height * object.y,
          length: width * object.length,
        };
        // Finish before the photo reaches the middle of the window, however tall the window is.
        const finish = Math.min(frame.height * 0.9, Math.max(frame.height * 0.7, frame.height * 0.54 + landing.y - shot.y));
        dock = clamp01(past / Math.max(1, landing.y + past - finish));
        element.style.opacity = String(1 - ramp(dock, 0.84, 1));
        if (scene.current) page.style.setProperty('--landed', ramp(dock, 0.1, 0.95).toFixed(3));
      }

      const index = Math.min(count - 1, Math.floor(step));
      const next = arrive > 0.94 && dock < 0.12 ? index : -1;
      setActive(next);
      if (next >= 0) {
        if (next !== shown) props.current.onStep?.(next);
        props.current.onScrub?.(next, clamp01((step - next - 0.15) / 0.7));
        shown = next;
      } else if (arrive < 0.5 && shown >= 0) {
        shown = -1;
        props.current.onStep?.(-1);
      }

      scene.current?.setVisible(dock < 1);
      scene.current?.direct({ rest: box(slot.current!), bay: box(bay.current!), photo: landing, arrive, step, dock, active: next, scrolled: -home.top });
    };

    // Three.js stays out of the main bundle, and the title and copy never wait for it.
    props.current.load().then((create) => {
      if (cancelled) return;
      scene.current = create(element, labels.current, () => setReady(true), giveUp, {
        enter: window.scrollY < 80, overlay: overlay.current!, output: output.current, values: props.current.values,
      });
      update();
    }).catch((error: unknown) => {
      if (cancelled) return;
      console.warn(`[Journey] Showing the still images for ${name}.`, error);
      giveUp();
    });
    const resize = new ResizeObserver(update);
    resize.observe(page);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    element.addEventListener('webglcontextlost', giveUp);
    return () => {
      cancelled = true;
      resize.disconnect();
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      element.removeEventListener('webglcontextlost', giveUp);
      page.style.removeProperty('--landed');
      scene.current?.dispose();
      scene.current = null;
      setReady(false);
      setActive(-1);
    };
  }, [live, count, name]);

  useEffect(() => scene.current?.set?.(values));

  const goTo = useCallback((id: string) => {
    const index = steps.findIndex((step) => step.id === id);
    if (index < 0) return;
    const { top, height } = track.current!.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + top + (height - window.innerHeight) * ((index + 0.5) / count), behavior: 'smooth' });
  }, [steps, count]);

  return (
    <div ref={root} className={night ? 'journey site-night' : 'journey'} data-mode={live ? 'live' : 'still'} data-ready={ready || undefined} data-step={active < 0 ? undefined : active}>
      {live && (
        <div ref={stage} className="journey-stage" aria-hidden="true">
          <canvas ref={canvas} />
          <div ref={overlay} />
          {callouts && steps.map(({ id, name: part }, index) => (
            <div key={id} className="track-label" data-shown={index === active || undefined} ref={(node) => { labels.current[index] = node; }}>
              <span data-numbered data-selected="true"><span className="part-number">{index + 1}</span><span className="part-name">{part}</span></span>
            </div>
          ))}
        </div>
      )}
      <header className="page-head">
        {intro}
        <div ref={slot} className="page-slot">
          {!live && <img src={poster.src} alt="" width={poster.width} height={poster.height} fetchPriority="high" decoding="async" />}
        </div>
      </header>
      <section className="journey-chapter" aria-labelledby={titleId}>
        <div ref={track} className="journey-steps" style={{ '--steps': count } as CSSProperties}>
          <div className="journey-pin">
            {title}
            {live ? (
              <div className="journey-bay" role="region" aria-label={name} data-status={ready ? 'ready' : 'loading'}>
                <div
                  ref={bay}
                  role="img"
                  aria-label={description}
                  data-drag={Boolean(controls) || undefined}
                  onPointerDown={controls ? (event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                  } : undefined}
                  onPointerMove={(event) => {
                    if (drag.current?.id !== event.pointerId) return;
                    scene.current?.turn?.((event.clientX - drag.current.x) * 0.008, (event.clientY - drag.current.y) * 0.004);
                    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
                  }}
                  onPointerUp={() => { drag.current = null; }}
                  onPointerCancel={() => { drag.current = null; }}
                />
                {controls && (
                  <div className="journey-controls" hidden={!ready}>
                    <div className="model-controls">{controls}</div>
                    <output ref={output} className="model-readout" />
                  </div>
                )}
              </div>
            ) : <div className="journey-bay">{still}</div>}
            <div className="journey-parts">
              <PartList label={stepsLabel} parts={steps} selected={steps[active]?.id} onSelect={live ? goTo : undefined} />
              {note && <p className="site-note">{note}</p>}
            </div>
          </div>
        </div>
        {photo && (
          <figure className="site-figure journey-photo" style={{ '--ratio': photo.ratio ?? 2.2 } as CSSProperties}>
            <img ref={image} {...photo.image} style={{ objectPosition: `${photo.position.x * 100}% ${photo.position.y * 100}%` }} loading="lazy" decoding="async" />
            <figcaption>{photo.caption}</figcaption>
          </figure>
        )}
        {children}
      </section>
    </div>
  );
}
