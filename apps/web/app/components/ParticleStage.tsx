import { useEffect, useRef, useState } from "react";
import type { Copy } from "../content/prototype";
import { Monogram } from "./Monogram";

export function ParticleStage({ copy }: { copy: Copy }) {
  const host = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [smallViewport, setSmallViewport] = useState(false);
  const [aboutActive, setAboutActive] = useState(false);
  const [status, setStatus] = useState<"static" | "live" | "failed">("static");
  useEffect(() => {
    const about = document.getElementById("about");
    if (!about) return;
    // Discrete composition changes also work when WebGL is paused or unavailable.
    const observer = new IntersectionObserver(
      ([entry]) => setAboutActive(entry?.isIntersecting ?? false),
      { rootMargin: "-25% 0px -45% 0px" },
    );
    observer.observe(about);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    const query = matchMedia("(max-width: 600px)");
    const update = () => setSmallViewport(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    if (reduced || paused || !host.current) {
      setStatus("static");
      return;
    }
    let cancelled = false;
    let dispose: (() => void) | undefined;
    const element = host.current;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    if (connection?.saveData || /^(slow-2g|2g)$/.test(connection?.effectiveType ?? '')) {
      setStatus('static');
      return;
    }
    const start = () => import("../scene/engine.client")
      .then(({ createScene }) => {
        if (cancelled) return;
        dispose = createScene(element, () => setStatus("failed"));
        if (dispose) setStatus("live");
      })
      .catch(() => {
        if (!cancelled) setStatus("failed");
      });
    const idle = window as Window & { requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const idleId = smallViewport && idle.requestIdleCallback ? idle.requestIdleCallback(start, { timeout: 2500 }) : undefined;
    const timerId = smallViewport && idleId === undefined ? window.setTimeout(start, 1200) : undefined;
    if (!smallViewport) void start();
    return () => {
      cancelled = true;
      if (idleId !== undefined) idle.cancelIdleCallback?.(idleId);
      if (timerId !== undefined) window.clearTimeout(timerId);
      dispose?.();
    };
  }, [paused, reduced, smallViewport]);
  return (
    <div className="scene-rail" data-about-active={aboutActive}>
      <div className="scene-sticky">
        <div
          className={`particle-stage ${status === "live" ? "is-live" : ""}`}
          ref={host}
          aria-hidden="true"
          data-scene-status={status}
        >
          <Monogram className="static-sculpture" />
        </div>
        <div className="motion-controls">
          {!reduced && status !== "failed" && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-pressed={paused}
            >
              <span className="motion-symbol" aria-hidden="true">
                {paused ? "▷" : "Ⅱ"}
              </span>
              {paused ? copy.play : copy.pause}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
