import { useEffect, useMemo, useState, type ReactNode } from "react";
import { CHECKLIST, GOALS, TIMER_PRESETS } from "./data/catalog";
import { CRATE_LABEL } from "./data/collections";
import { canonicalName, labelForName, searchItems } from "./data/items";
import { findSets, judgeItem, setProgress } from "./lib/loot";
import { ItemIcon, ItemLabel, Scene } from "./ui/Media";
import { readOverlayOpacity, readOverlayPinned, writeOverlayOpacity, writeOverlayPinned } from "./lib/overlay";
import { loadState, saveState, type CityRole, type DeskState, type JournalEntry } from "./lib/store";
import {
  CITY_LIMIT_MS,
  CITY_WARN_MS,
  formatClock,
  formatDuration,
  formatLocal,
  formatMoney,
  nextFreshServers,
  serverProgress,
} from "./lib/time";

type Page = "week" | "city" | "base" | "loot" | "journal" | "settings";

const PAGES: { id: Page; label: string }[] = [
  { id: "week", label: "Week" },
  { id: "city", label: "City" },
  { id: "base", label: "Base" },
  { id: "loot", label: "Loot" },
  { id: "journal", label: "Journal" },
  { id: "settings", label: "Settings" },
];

const OUTCOMES: { id: JournalEntry["outcome"]; label: string }[] = [
  { id: "escaped", label: "Left with loot" },
  { id: "left", label: "Left empty" },
  { id: "arrested", label: "Arrested or surrendered" },
  { id: "died", label: "Killed" },
];

const ICONS: Record<Page, ReactNode> = {
  week: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 11h18" />
    </>
  ),
  city: (
    <>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4l3 2" />
    </>
  ),
  base: (
    <>
      <path d="M4 20V9l8-5 8 5v11" />
      <path d="M9 20v-6h6v6" />
    </>
  ),
  loot: (
    <>
      <path d="M6 8h12l1 12H5L6 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </>
  ),
  journal: (
    <>
      <path d="M6 4h11a2 2 0 0 1 2 2v14H8a2 2 0 0 1-2-2V4z" />
      <path d="M10 9h6M10 13h4" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
    </>
  ),
};

function Icon({ page }: { page: Page }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      {ICONS[page]}
    </svg>
  );
}

function DayStrip({ day }: { day: number | null }) {
  return (
    <ol className="days" aria-label="Seven server days">
      {[1, 2, 3, 4, 5, 6, 7].map((item) => {
        const state = day === null ? "" : item < day ? "past" : item === day ? "now" : "";
        return (
          <li key={item} className={state}>
            <span>{item}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function App() {
  const [page, setPage] = useState<Page>("week");
  const [state, setState] = useState<DeskState>(() => loadState());
  const [now, setNow] = useState(() => Date.now());
  const [lootQuery, setLootQuery] = useState("");
  const [lootQty, setLootQty] = useState(1);
  const [journalNote, setJournalNote] = useState("");
  const [journalLoot, setJournalLoot] = useState(0);
  const [journalOutcome, setJournalOutcome] = useState<JournalEntry["outcome"]>("escaped");
  const [overlayOpacity, setOverlayOpacity] = useState(readOverlayOpacity);
  const [overlayPinned, setOverlayPinned] = useState(readOverlayPinned);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    void window.desk?.setAlwaysOnTop(state.alwaysOnTop);
  }, [state.alwaysOnTop]);

  useEffect(() => {
    const sync = () => {
      setOverlayOpacity(readOverlayOpacity());
      setOverlayPinned(readOverlayPinned());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const week = serverProgress(state.serverOpenedAt, now);
  const goal = GOALS.find((item) => item.id === state.goalId) ?? GOALS[0];
  const fresh = nextFreshServers(now);
  const cityLeft = state.cityStartedAt ? CITY_LIMIT_MS - (now - state.cityStartedAt) : null;
  const cityWarn = cityLeft !== null && cityLeft <= CITY_WARN_MS;
  const progress = useMemo(() => setProgress(state.bag), [state.bag]);
  const verdict = lootQuery.trim() ? judgeItem(lootQuery, lootQty) : null;
  const matchedSets = findSets(lootQuery);
  const lootMatches = searchItems(lootQuery);
  const goalShare = Math.min(100, (state.savedCash / goal.cost) * 100);

  useEffect(() => {
    for (const timer of state.timers) {
      if (!timer.done && timer.endsAt <= now) {
        void window.desk?.notify("ROB RUN Desk", `${timer.title}: time to head back`);
        setState((current) => ({
          ...current,
          timers: current.timers.map((item) => (item.id === timer.id ? { ...item, done: true } : item)),
        }));
      }
    }
  }, [now, state.timers]);

  useEffect(() => {
    if (!week || week.overdue || week.left > 60 * 60 * 1000 || !state.serverOpenedAt) return;
    const key = `robrun-desk-wipe-alert:${state.serverOpenedAt}`;
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
    void window.desk?.notify("ROB RUN Desk", `Wipe in ${formatDuration(week.left)}`);
  }, [week, state.serverOpenedAt]);

  function patch(partial: Partial<DeskState>) {
    setState((current) => ({ ...current, ...partial }));
  }

  function addBagItem() {
    const name = canonicalName(lootQuery) || lootQuery.trim();
    if (!name) return;
    setState((current) => {
      const existing = current.bag.find((item) => item.name.toLowerCase() === name.toLowerCase());
      const bag = existing
        ? current.bag.map((item) =>
            item.name.toLowerCase() === name.toLowerCase() ? { ...item, qty: item.qty + lootQty } : item,
          )
        : [...current.bag, { name, qty: lootQty }];
      return { ...current, bag };
    });
  }

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand">
          <p className="mark" aria-hidden="true">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <i key={day} className={week && day <= week.day ? "on" : ""} />
            ))}
          </p>
          <div>
            <h1>ROB RUN Desk</h1>
            <p className="meta">{week ? `Day ${week.day} of 7` : "Server not set"}</p>
          </div>
        </div>

        <nav>
          {PAGES.map((item) => (
            <button
              key={item.id}
              className={page === item.id ? "nav active" : "nav"}
              onClick={() => setPage(item.id)}
            >
              <Icon page={item.id} />
              {item.label}
            </button>
          ))}
        </nav>

        <button className="ghost overlay-open" onClick={() => void window.desk?.openOverlay()}>
          Timer window
        </button>
        {cityLeft !== null && (
          <button className={cityWarn || cityLeft <= 0 ? "rail-clock warn" : "rail-clock"} onClick={() => setPage("city")}>
            <span>City</span>
            <strong>{formatClock(cityLeft)}</strong>
          </button>
        )}
      </aside>

      <main className="stage">
        {page === "week" && (
          <section className="page">
            <header className="hero">
              <div>
                <h2>{week ? `Day ${week.day} of 7` : "Set when your server opened"}</h2>
                <p className="lead">
                  {week
                    ? week.overdue
                      ? "This server is past its week, look for a fresh state"
                      : `Federal raid in ${formatDuration(week.left)}`
                    : "The wipe is counted from when your own server opened"}
                </p>
                <DayStrip day={week?.day ?? null} />
              </div>
              <div className={week && week.day >= 6 ? "figure warn" : "figure"}>
                <span>Until wipe</span>
                <strong>{week ? formatDuration(Math.max(0, week.left)) : "none"}</strong>
              </div>
            </header>

            <div className="scene-row">
              <Scene file="shot-9.jpg" caption="The state lasts one week, then the federal raid" />
              <Scene file="shot-2.jpg" caption="Prison, where a run on the server begins" />
            </div>

            <div className="split">
              <article className="panel">
                <h3>Your server</h3>
                <label>
                  Opened at
                  <input
                    type="datetime-local"
                    lang="en-US"
                    value={state.serverOpenedAt}
                    onChange={(event) => patch({ serverOpenedAt: event.target.value })}
                  />
                </label>
                <p className="hint">
                  Europe servers usually open at 17:00 UTC. US East servers usually open at 8:00 PM Eastern. Next windows in your local time: EU{" "}
                  {formatLocal(fresh.eu)}, US {formatLocal(fresh.us)}
                </p>
              </article>

              <article className="panel">
                <h3>Next goal</h3>
                <div className="goal-visual">
                  {goal.icon ? <ItemIcon file={goal.icon} size={56} /> : null}
                  {goal.scene ? <Scene file={goal.scene} caption={goal.title} /> : null}
                </div>
                <label>
                  Saving for
                  <select value={state.goalId} onChange={(event) => patch({ goalId: event.target.value })}>
                    {GOALS.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.title} · {formatMoney(item.cost)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Already saved
                  <input
                    type="number"
                    min={0}
                    value={state.savedCash}
                    onChange={(event) => patch({ savedCash: Number(event.target.value) || 0 })}
                  />
                </label>
                <div className="meter" aria-hidden="true">
                  <span style={{ width: `${goalShare}%` }} />
                </div>
                <p className="hint">
                  {state.savedCash >= goal.cost
                    ? `${goal.title} is already affordable. ${goal.why}`
                    : `${formatMoney(goal.cost - state.savedCash)} short. ${goal.why}`}
                </p>
              </article>
            </div>

            <article className="panel">
              <div className="panel-head">
                <h3>Before you leave</h3>
                <button className="text" onClick={() => patch({ checks: {} })}>
                  Reset
                </button>
              </div>
              <ul className="checks">
                {CHECKLIST.map((item) => (
                  <li key={item.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={Boolean(state.checks[item.id])}
                        onChange={(event) =>
                          patch({ checks: { ...state.checks, [item.id]: event.target.checked } })
                        }
                      />
                      <span className="check-copy">
                        <img src={`./scenes/${item.scene}`} alt="" />
                        <span>
                          {item.title}
                          <em>{item.caption}</em>
                        </span>
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            </article>
          </section>
        )}

        {page === "city" && (
          <section className="page city-page">
            <header className="city-board">
              <div>
                <h2>
                  {cityLeft === null ? "City clock" : cityLeft <= 0 ? "Time to be outside" : "You are in the city"}
                </h2>
                <p className="lead">The limit is about 40 minutes. In the last 5 minutes the game tells you to leave</p>
              </div>
              <p className={cityWarn || (cityLeft !== null && cityLeft <= 0) ? "clock warn" : "clock"}>
                {cityLeft === null ? "40:00" : formatClock(cityLeft)}
              </p>
            </header>

            <article className="panel">
              <div className="row">
                <label>
                  Role
                  <select
                    value={state.cityRole}
                    onChange={(event) => patch({ cityRole: event.target.value as CityRole })}
                  >
                    <option value="criminal">Criminal</option>
                    <option value="cop">Police</option>
                    <option value="civilian">Civilian</option>
                  </select>
                </label>
                <button className="primary" onClick={() => patch({ cityStartedAt: Date.now() })}>
                  Entered the city
                </button>
                <button className="ghost" onClick={() => patch({ cityStartedAt: null })}>
                  Left
                </button>
              </div>
              <p className="hint">
                {state.cityRole === "criminal" &&
                  "Sell the loot, take the cash off the counter, and head to the bridge early. The bridge can close."}
                {state.cityRole === "cop" &&
                  "The shift ends with the city clock. The badge is returned after that."}
                {state.cityRole === "civilian" &&
                  "Without a mask, dying in the city costs almost nothing. Put the mask on only before the job."}
              </p>
              <div className="scene-row">
                {state.cityRole === "criminal" && <Scene file="shot-0.jpg" caption="Robbery: mask, bag, and cash on the counter" />}
                {state.cityRole === "cop" && <Scene file="shot-1.jpg" caption="Police on the streets of Looty Bay" />}
                {state.cityRole === "civilian" && <Scene file="shot-6.jpg" caption="Without a mask you can walk the city and check exits" />}
                <Scene file="shot-5.jpg" caption="City streets, the way out toward the bridge" />
              </div>
            </article>
          </section>
        )}

        {page === "base" && (
          <section className="page">
            <header className="hero compact">
              <div>
                <h2>Base timers</h2>
                <p className="lead">Grow beds, cargo, and the lab often show only an icon. Start the countdown when you place the job</p>
              </div>
              <button className="primary" onClick={() => void window.desk?.openOverlay()}>
                Show on screen
              </button>
            </header>
            <Scene file="shot-3.jpg" caption="Desert base: workbenches, a vehicle, and the place to return to when a timer ends" />

            <div className="split wide-left">
              <article className="panel">
                <h3>Presets</h3>
                <ul className="presets">
                  {TIMER_PRESETS.map((preset) => (
                    <li key={preset.id}>
                      <button
                        className="preset"
                        onClick={() => {
                          patch({
                            timers: [
                              {
                                id: crypto.randomUUID(),
                                title: preset.title,
                                endsAt: Date.now() + preset.minutes * 60 * 1000,
                                done: false,
                              },
                              ...state.timers,
                            ],
                          });
                          void window.desk?.openOverlay();
                        }}
                      >
                        <ItemIcon file={preset.icon} size={40} />
                        <span>
                          <strong>{preset.title}</strong>
                          <em>{preset.note}</em>
                        </span>
                        <b>{preset.minutes} min</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </article>

              <article className="panel">
                <h3>Running now</h3>
                {state.timers.length === 0 ? (
                  <p className="hint">No timers yet. Tap a preset when you plant a bush or load cargo</p>
                ) : (
                  <ul className="timers">
                    {state.timers.map((timer) => {
                      const left = timer.endsAt - now;
                      return (
                        <li key={timer.id} className={left <= 0 ? "ready" : ""}>
                          <div>
                            <strong>{timer.title}</strong>
                            <span>{left <= 0 ? "Ready" : formatClock(left)}</span>
                          </div>
                          <button
                            className="text"
                            onClick={() => patch({ timers: state.timers.filter((item) => item.id !== timer.id) })}
                          >
                            Remove
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>
            </div>
          </section>
        )}

        {page === "loot" && (
          <section className="page">
            <header className="hero compact">
              <div>
                <h2>Keep or sell</h2>
                <p className="lead">Do not sell a collection item to the fence one by one. The icon helps you recognize it in the bag</p>
              </div>
            </header>
            <Scene file="shot-7.jpg" caption="How items look in the inventory and on the black market" />

            <article className="panel">
              <div className="row">
                <label className="grow">
                  Item
                  <input
                    value={lootQuery}
                    onChange={(event) => setLootQuery(event.target.value)}
                    placeholder="Item name"
                  />
                </label>
                <label>
                  Quantity
                  <input
                    type="number"
                    min={1}
                    value={lootQty}
                    onChange={(event) => setLootQty(Math.max(1, Number(event.target.value) || 1))}
                  />
                </label>
                <button className="primary" onClick={addBagItem}>
                  Add to bag
                </button>
              </div>

              {lootMatches.length > 0 && (
                <ul className="loot-matches">
                  {lootMatches.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => setLootQuery(item.name)}>
                        <ItemIcon file={item.file} size={48} />
                        <span>
                          <strong>{item.name}</strong>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {verdict && (
                <div className={`verdict ${verdict.verdict}`}>
                  <ItemIcon name={lootQuery} size={48} />
                  <div>
                    <strong>{verdict.title}</strong>
                    <p>{verdict.detail}</p>
                  </div>
                </div>
              )}

              {matchedSets.length > 0 && (
                <ul className="sets">
                  {matchedSets.map((set) => (
                    <li key={set.id}>
                      <span>{CRATE_LABEL[set.tier]}</span>
                      <div className="need-row">
                        {set.needs.map((need) => (
                          <ItemLabel key={need.name} name={need.name} />
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <div className="split">
              <article className="panel">
                <div className="panel-head">
                  <h3>In the bag</h3>
                  {state.bag.length > 0 && (
                    <button className="text" onClick={() => patch({ bag: [] })}>
                      Clear
                    </button>
                  )}
                </div>
                {state.bag.length === 0 ? (
                  <p className="hint">Add items you do not want to sell without checking</p>
                ) : (
                  <ul className="bag">
                    {state.bag.map((item) => {
                      const itemVerdict = judgeItem(item.name, item.qty);
                      return (
                        <li key={item.name}>
                          <div className="bag-row">
                            <ItemIcon name={item.name} size={40} />
                            <div>
                              <strong>
                                {item.qty}× {labelForName(item.name)}
                              </strong>
                              <span>{itemVerdict.title}</span>
                            </div>
                          </div>
                          <button
                            className="text"
                            onClick={() => patch({ bag: state.bag.filter((entry) => entry.name !== item.name) })}
                          >
                            Remove
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </article>

              <article className="panel">
                <h3>Sets in progress</h3>
                {progress.length === 0 ? (
                  <p className="hint">When a collection piece is in the bag, this list shows what is still missing</p>
                ) : (
                  <ul className="sets">
                    {progress.map((row) => (
                      <li key={row.set.id}>
                        <span>
                          {CRATE_LABEL[row.set.tier]} · {formatMoney(row.set.cratePrice)}
                          {row.complete ? " · complete" : ""}
                        </span>
                        <strong>
                          {row.complete
                            ? "Ready to pack on the collection table"
                            : `Missing: ${row.missing
                                .map((need) => `${need.qty - need.have}× ${need.name}`)
                                .join(", ")}`}
                        </strong>
                        {!row.complete && (
                          <div className="need-row">
                            {row.missing.map((need) => (
                              <ItemLabel key={need.name} name={need.name} />
                            ))}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </section>
        )}

        {page === "journal" && (
          <section className="page">
            <header className="hero compact">
              <div>
                <h2>Journal</h2>
                <p className="lead">A short note right after you leave the city</p>
              </div>
            </header>

            <article className="panel">
              <div className="row">
                <label>
                  Outcome
                  <select
                    value={journalOutcome}
                    onChange={(event) => setJournalOutcome(event.target.value as JournalEntry["outcome"])}
                  >
                    {OUTCOMES.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Carried out
                  <input
                    type="number"
                    min={0}
                    value={journalLoot}
                    onChange={(event) => setJournalLoot(Number(event.target.value) || 0)}
                  />
                </label>
                <label className="grow">
                  Note
                  <input
                    value={journalNote}
                    onChange={(event) => setJournalNote(event.target.value)}
                    placeholder="Route or note"
                  />
                </label>
                <button
                  className="primary"
                  onClick={() => {
                    patch({
                      journal: [
                        {
                          id: crypto.randomUUID(),
                          at: Date.now(),
                          outcome: journalOutcome,
                          loot: journalLoot,
                          note: journalNote.trim(),
                        },
                        ...state.journal,
                      ],
                    });
                    setJournalNote("");
                    setJournalLoot(0);
                  }}
                >
                  Save
                </button>
              </div>
            </article>

            <article className="panel">
              {state.journal.length === 0 ? (
                <p className="hint">No entries yet</p>
              ) : (
                <ul className="journal">
                  {state.journal.map((entry) => (
                    <li key={entry.id}>
                      <div>
                        <strong>{OUTCOMES.find((item) => item.id === entry.outcome)?.label}</strong>
                        <span>
                          {new Date(entry.at).toLocaleString("en-US")} · {formatMoney(entry.loot)}
                          {entry.note ? ` · ${entry.note}` : ""}
                        </span>
                      </div>
                      <button
                        className="text"
                        onClick={() => patch({ journal: state.journal.filter((item) => item.id !== entry.id) })}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </section>
        )}

        {page === "settings" && (
          <section className="page">
            <header className="hero compact">
              <div>
                <h2>Settings</h2>
                <p className="lead">Timer strip, window, and alerts</p>
              </div>
            </header>

            <article className="panel settings-panel">
              <h3>Timer window</h3>
              <label className="setting">
                <span>
                  Opacity
                  <em>{Math.round(overlayOpacity * 100)}%</em>
                </span>
                <input
                  type="range"
                  min={35}
                  max={100}
                  value={Math.round(overlayOpacity * 100)}
                  onChange={(event) => {
                    const opacity = writeOverlayOpacity(Number(event.target.value) / 100);
                    setOverlayOpacity(opacity);
                    void window.desk?.setOverlayOpacity(opacity);
                  }}
                />
              </label>
              <label className="setting check">
                <input
                  type="checkbox"
                  checked={overlayPinned}
                  onChange={(event) => {
                    const pinned = writeOverlayPinned(event.target.checked);
                    setOverlayPinned(pinned);
                    void window.desk?.setOverlayPinned(pinned);
                  }}
                />
                <span>
                  Keep the timer above the game
                  <em>Pin holds the strip on top so it stays visible over ROB RUN</em>
                </span>
              </label>
              <p className="hint">F8 hides or shows the timer strip. Drag the strip to move it. The position is remembered.</p>
              <button className="primary" onClick={() => void window.desk?.openOverlay()}>
                Open timer window
              </button>
            </article>

            <article className="panel settings-panel">
              <h3>Desk window</h3>
              <label className="setting check">
                <input
                  type="checkbox"
                  checked={state.alwaysOnTop}
                  onChange={(event) => patch({ alwaysOnTop: event.target.checked })}
                />
                <span>
                  Always on top
                  <em>Keeps the main ROB RUN Desk window above other apps</em>
                </span>
              </label>
              <p className="hint">A base timer sends a notification when it is ready. A wipe notification appears once, when less than an hour is left.</p>
            </article>
          </section>
        )}
      </main>
    </div>
  );
}
