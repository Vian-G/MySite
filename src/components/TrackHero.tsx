import { useEffect, useRef, useState } from 'react';
import poster from '@/assets/track-poster.webp';
import { usePrefersReducedMotion } from '@/hooks/use-reduced-motion';
import type { TrackScene } from '@/lib/track-scene';
import './TrackHero.css';

const parts = ['Grouser', 'Drive tooth', 'Sprocket', 'Side plate', 'Motor'];

/** Software rendering would stall the page, so check for a GPU before downloading Three.js. */
function hasFastWebGL() {
  const context = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
  if (!context) return false;
  // Some browsers do not count their own software renderer as a caveat, so check its name too.
  const info = context.getExtension('WEBGL_debug_renderer_info');
  const name = String(context.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : context.RENDERER));
  context.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
}

export function TrackHero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const scene = useRef<TrackScene | null>(null);
  const drag = useRef<{ id: number; x: number } | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'still'>('loading');
  const ready = status === 'ready';
  const [apart, setApart] = useState(false);
  const [running, setRunning] = useState(true);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = canvas.current!;
    let cancelled = false;
    let scrollY = window.scrollY;
    const visibility = new IntersectionObserver(([entry]) => scene.current?.setVisible(entry.isIntersecting));
    const onScroll = () => {
      scene.current?.roll((window.scrollY - scrollY) * 0.035);
      scrollY = window.scrollY;
    };
    // Three.js stays out of the main bundle. The poster remains if it cannot start.
    const start = () => import('@/lib/track-scene').then(({ createTrackScene }) => {
      if (cancelled) return;
      scene.current = createTrackScene(element, labels.current, () => setStatus('ready'), () => {
        scene.current?.dispose();
        scene.current = null;
        setStatus('still');
      });
      scene.current.setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
      visibility.observe(element);
      window.addEventListener('scroll', onScroll, { passive: true });
    }).catch((error: unknown) => {
      if (cancelled) return;
      console.warn('[TrackHero] Showing the still image instead.', error);
      setStatus('still');
    });
    const timer = window.setTimeout(() => { if (hasFastWebGL()) void start(); else setStatus('still'); }, 60);
    const onLost = () => setStatus('still');
    element.addEventListener('webglcontextlost', onLost);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      visibility.disconnect();
      window.removeEventListener('scroll', onScroll);
      element.removeEventListener('webglcontextlost', onLost);
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => scene.current?.setReducedMotion(reducedMotion), [reducedMotion, ready]);
  useEffect(() => scene.current?.setExploded(apart), [apart, ready]);
  useEffect(() => scene.current?.setRunning(running), [running, ready]);

  return (
    <section className="track-hero" aria-label="Rover track model" data-status={status} data-apart={apart && ready}>
      <div className="track-stage">
        <img className="track-poster" src={poster} alt="" width={1328} height={581} />
        <canvas
          ref={canvas}
          role="img"
          aria-label="3D model of a rover track: hinged metal plates with raised grousers wrapped around two sprockets"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            drag.current = { id: event.pointerId, x: event.clientX };
          }}
          onPointerMove={(event) => {
            if (drag.current?.id !== event.pointerId) return;
            scene.current?.turn((event.clientX - drag.current.x) * 0.008);
            drag.current.x = event.clientX;
          }}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        />
        {parts.map((part, index) => (
          <div key={part} className="track-label" aria-hidden="true" ref={(node) => { labels.current[index] = node; }}>
            <span>{part}</span>
          </div>
        ))}
      </div>
      <div className="track-caption">
        <p className="site-note">Simplified model of the metal track I designed for Moon Miners. {ready && 'Drag to turn it.'}</p>
        {ready && (
          <div className="site-actions">
            <button type="button" className="site-text-link" onClick={() => scene.current?.turn(Math.PI / 4)}>Turn</button>
            {!reducedMotion && !apart && (
              <button type="button" className="site-text-link" onClick={() => setRunning(!running)}>
                {running ? 'Pause track' : 'Run track'}
              </button>
            )}
            <button type="button" className="site-text-link" onClick={() => setApart(!apart)}>
              {apart ? 'Put it back together' : 'Take it apart'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
