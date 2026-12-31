import { useEffect, useRef, useState } from "react";
import { readOverlayOpacity, readOverlayPinned, writeOverlayPinned } from "./lib/overlay";
import { loadState, type DeskState } from "./lib/store";
import { CITY_LIMIT_MS, CITY_WARN_MS, formatClock } from "./lib/time";

export function Overlay() {
  const shellRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<DeskState>(() => loadState());
  const [now, setNow] = useState(() => Date.now());
  const [opacity, setOpacity] = useState(readOverlayOpacity);
  const [pinned, setPinned] = useState(readOverlayPinned);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      setState(loadState());
      setOpacity(readOverlayOpacity());
      setPinned(readOverlayPinned());
    };
    const tick = window.setInterval(() => {
      setNow(Date.now());
      sync();
    }, 500);
    window.addEventListener("storage", sync);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    void window.desk?.setOverlayOpacity(opacity);
  }, [opacity]);

  useEffect(() => {
    void window.desk?.setOverlayPinned(pinned);
  }, [pinned]);

  useEffect(() => {
    const node = shellRef.current;
    if (!node) return;
    const syncSize = () => {
      void window.desk?.setOverlaySize(Math.ceil(node.getBoundingClientRect().height));
    };
    syncSize();
    const observer = new ResizeObserver(syncSize);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, state.timers.length, state.cityStartedAt]);

  const cityLeft = state.cityStartedAt ? CITY_LIMIT_MS - (now - state.cityStartedAt) : null;
  const cityWarn = cityLeft !== null && cityLeft <= CITY_WARN_MS;
  const timers = [...state.timers].sort((a, b) => a.endsAt - b.endsAt);
  const nextTimer = timers[0] ?? null;
  const nextLeft = nextTimer ? nextTimer.endsAt - now : null;

  return (
    <div
      ref={shellRef}
      className={open ? "overlay-shell open" : "overlay-shell"}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="overlay-strip">
        <span className="overlay-grip" aria-hidden="true" />
        {cityLeft !== null ? (
          <p className={cityWarn || cityLeft <= 0 ? "overlay-chip warn" : "overlay-chip"}>
            <span>City</span>
            <b>{formatClock(cityLeft)}</b>
          </p>
        ) : null}
        {nextTimer && nextLeft !== null ? (
          <p className={nextLeft <= 0 ? "overlay-chip warn" : "overlay-chip"}>
            <span>{nextTimer.title}</span>
            <b>{nextLeft <= 0 ? "Ready" : formatClock(nextLeft)}</b>
          </p>
        ) : null}
        {cityLeft === null && !nextTimer ? <p className="overlay-idle">No timers</p> : null}
      </div>

      {open ? (
        <div className="overlay-panel">
          {timers.length > 1 ? (
            <ul className="overlay-list">
              {timers.slice(1).map((timer) => {
                const left = timer.endsAt - now;
                return (
                  <li key={timer.id} className={left <= 0 ? "ready" : ""}>
                    <span>{timer.title}</span>
                    <b>{left <= 0 ? "Ready" : formatClock(left)}</b>
                  </li>
                );
              })}
            </ul>
          ) : null}
          <div className="overlay-actions">
            <button
              className={pinned ? "chip on" : "chip"}
              onClick={() => setPinned(writeOverlayPinned(!pinned))}
            >
              {pinned ? "Pinned" : "Pin"}
            </button>
            <button className="chip" onClick={() => void window.desk?.closeOverlay()}>
              Hide
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
