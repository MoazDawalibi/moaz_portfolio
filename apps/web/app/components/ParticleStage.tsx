import { useEffect, useRef, useState } from 'react';
import type { Copy } from '../content/prototype';
import { Monogram } from './Monogram';

export function ParticleStage({ copy }: { copy: Copy }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [smallViewport, setSmallViewport] = useState(false);
  const [status, setStatus] = useState<'static' | 'live' | 'failed'>('static');
  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    const query = matchMedia('(max-width: 600px)');
    const update = () => setSmallViewport(query.matches);
    update(); query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (reduced || paused || !host.current) { setStatus('static'); return; }
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const element = host.current;
    import('../scene/engine.client').then(({ createScene }) => {
      if (cancelled) return;
      dispose = createScene(element, () => setStatus('failed'));
      if (dispose) setStatus('live');
    }).catch(() => { if (!cancelled) setStatus('failed'); });
    return () => { cancelled = true; dispose?.(); };
  }, [paused, reduced, smallViewport]);
  return <div className="scene-rail">
    <div className="scene-sticky">
      <div className={`particle-stage ${status === 'live' ? 'is-live' : ''}`} ref={host} aria-hidden="true" data-scene-status={status}><Monogram className="static-sculpture" /></div>
      <div className="motion-controls">{reduced || status === 'failed' ? <span>{copy.static}</span> : <button type="button" onClick={() => setPaused(!paused)} aria-pressed={paused}><span className="motion-symbol" aria-hidden="true">{paused ? '▷' : 'Ⅱ'}</span>{paused ? copy.play : copy.pause}</button>}</div>
    </div>
  </div>;
}
