// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import { BASE } from "./api";
import { useJunction, useStatus } from "./useBackend";
import CameraManager from "./components/CameraManager";
import CycleLog from "./components/CycleLog";
import JunctionView from "./components/JunctionView";
import PhotoCheck from "./components/PhotoCheck";
import SignalPlan from "./components/SignalPlan";
import TemporalTwinPage from "./components/TemporalTwinPage";
import ThemeToggle from "./components/ThemeToggle";

const VIEWS = [
  ["both", "Both"],
  ["live", "Live"],
  ["twin", "Temporal twin"],
];

export default function App() {
  const { online, cameras, visionReady, refresh } = useStatus();
  const [chosen, setChosen] = useState(null);
  const [view, setView] = useState("both");

  // Fall back to the first camera when the chosen one was removed.
  const cameraId = cameras.some((c) => c.id === chosen) ? chosen : cameras[0]?.id;
  const { live, history } = useJunction(cameraId);

  useEffect(() => {
    document.title = live?.emergency ? "Emergency vehicle | Green Light" : "Green Light";
  }, [live?.emergency]);

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <h1>Green Light</h1>
          <p>Reflex AI traffic signals</p>
        </div>
        <div className="controls">
          {cameras.length > 1 && (
            <label className="field-inline">
              Camera
              <select value={cameraId} onChange={(e) => setChosen(e.target.value)}>
                {cameras.map((c) => (
                  <option key={c.id} value={c.id}>{c.source === "simulation" ? "Simulated junction" : c.id}</option>
                ))}
              </select>
            </label>
          )}
          <div className="segmented" role="group" aria-label="View">
            {VIEWS.map(([id, name]) => (
              <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>{name}</button>
            ))}
          </div>
          <ThemeToggle />
        </div>
      </header>

      {online === false && (
        <div className="notice" role="alert">
          <strong>Can't reach the backend at {BASE}.</strong>{" "}
          Start it with <code>python -m backend</code> in the SIH-2025 folder. This page reconnects by itself.
        </div>
      )}
      {live?.emergency && (
        <div className="notice emergency" role="status">
          <strong>Emergency vehicle on the {live.emergency} approach.</strong>{" "}
          {live.signal.lights[live.emergency.split("_")[0]] === "green" ? "It has green now." : "It gets the next safe green."}
        </div>
      )}
      {live?.error && (
        <div className="notice" role="alert">
          <strong>This camera stopped.</strong> {live.error} Remove it below and add it again.
        </div>
      )}

      {online && cameras.length === 0 && (
        <p className="empty">No camera is running. Add one below, or restart the backend without --no-demo.</p>
      )}

      <main className={online === false ? "stale" : undefined}>
        {cameraId && live && view !== "twin" && (
          <section className="live" aria-label="Live">
            <JunctionView cameraId={cameraId} live={live} />
            <SignalPlan live={live} />
          </section>
        )}
        {cameraId && live && view !== "live" && (
          <TemporalTwinPage key={cameraId} history={history} prediction={live.prediction} />
        )}
        {online && view !== "twin" && (
          <section className="more" aria-label="Cycles, photos and cameras">
            <CycleLog history={history} />
            <PhotoCheck visionReady={visionReady} />
            <CameraManager cameras={cameras} visionReady={visionReady} onChange={refresh} onAdded={setChosen} />
          </section>
        )}
      </main>
    </div>
  );
}
