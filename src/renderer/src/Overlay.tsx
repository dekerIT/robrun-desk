import { useEffect, useState } from "react";
import { loadState, type DeskState } from "./lib/store";
import { CITY_LIMIT_MS, CITY_WARN_MS, formatClock } from "./lib/time";

const OPACITY_KEY = "robrun-desk-overlay-opacity";
const PIN_KEY = "robrun-desk-overlay-pin";

function readOpacity(): number {
  const value = Number(localStorage.getItem(OPACITY_KEY));
  return Number.isFinite(value) && value >= 0.35 && value <= 1 ? value : 0.92;
}

export function Overlay() {
  const [state, setState] = useState<DeskState>(() => loadState());
  const [now, setNow] = useState(() => Date.now());
  const [opacity, setOpacity] = useState(readOpacity);
  const [pinned, setPinned] = useState(() => localStorage.getItem(PIN_KEY) !== "0");

  useEffect(() => {
    const sync = () => setState(loadState());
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
    localStorage.setItem(OPACITY_KEY, String(opacity));
    void window.desk?.setOverlayOpacity(opacity);
  }, [opacity]);

  useEffect(() => {
    localStorage.setItem(PIN_KEY, pinned ? "1" : "0");
    void window.desk?.setOverlayPinned(pinned);
  }, [pinned]);

  const cityLeft = state.cityStartedAt ? CITY_LIMIT_MS - (now - state.cityStartedAt) : null;
  const cityWarn = cityLeft !== null && cityLeft <= CITY_WARN_MS;

  return (
    <div className="overlay-shell">
      <header className="overlay-bar">
        <strong>Timers</strong>
        <div className="overlay-actions">
          <button className={pinned ? "chip on" : "chip"} onClick={() => setPinned((value) => !value)}>
            {pinned ? "Pinned" : "Pin"}
          </button>
          <button className="chip" onClick={() => void window.desk?.closeOverlay()}>
            Close
          </button>
        </div>
      </header>

      {cityLeft !== null && (
        <p className={cityWarn || cityLeft <= 0 ? "overlay-clock warn" : "overlay-clock"}>
          <span>City</span>
          <b>{formatClock(cityLeft)}</b>
        </p>
      )}

      {state.timers.length === 0 && cityLeft === null ? (
        <p className="overlay-empty">Start a timer on the base page and it will show up here</p>
      ) : (
        <ul className="overlay-list">
          {state.timers.map((timer) => {
            const left = timer.endsAt - now;
            return (
              <li key={timer.id} className={left <= 0 ? "ready" : ""}>
                <span>{timer.title}</span>
                <b>{left <= 0 ? "Ready" : formatClock(left)}</b>
              </li>
            );
          })}
        </ul>
      )}

      <label className="overlay-opacity">
        Opacity
        <input
          type="range"
          min={35}
          max={100}
          value={Math.round(opacity * 100)}
          onChange={(event) => setOpacity(Number(event.target.value) / 100)}
        />
      </label>
    </div>
  );
}
