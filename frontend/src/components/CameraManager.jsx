// frontend/src/components/CameraManager.jsx
import React, { useState } from "react";
import { startStream, stopStream } from "../api";
import VisionSetup from "./VisionSetup";

export default function CameraManager({ cameras, visionReady, onChange, onAdded }) {
  const [name, setName] = useState("");
  const [source, setSource] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
    onChange();
  }

  function add(event) {
    event.preventDefault();
    run(async () => {
      await startStream(name.trim(), source.trim());
      onAdded(name.trim());
      setName("");
      setSource("");
    });
  }

  const real = cameras.filter((c) => c.source === "camera");
  return (
    <div className="panel">
      <h2>Cameras</h2>
      {real.length > 0 && (
        <ul className="cameras">
          {real.map((c) => (
            <li key={c.id}>
              <span>{c.id}{!c.running && " (stopped)"}</span>
              <button type="button" className="button" disabled={busy} onClick={() => run(() => stopStream(c.id))}>
                Remove {c.id}
              </button>
            </li>
          ))}
        </ul>
      )}
      {!visionReady ? <VisionSetup /> : (
        <form onSubmit={add}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} placeholder="main-gate" />
          </label>
          <label>
            Address
            <input value={source} onChange={(e) => setSource(e.target.value)} required placeholder="rtsp://192.168.1.20/stream" />
          </label>
          <p className="muted">An RTSP or HTTP stream, a video file on the backend's computer, or 0 for its webcam.</p>
          <button type="submit" className="button primary" disabled={busy}>
            {busy ? "Connecting…" : "Add camera"}
          </button>
        </form>
      )}
      {error && <p className="error" role="alert">{error}</p>}
    </div>
  );
}
