// frontend/src/components/PhotoCheck.jsx
import React, { useState } from "react";
import { uploadFrame } from "../api";
import { byApproach, title, vehicleMix } from "../traffic";
import VisionSetup from "./VisionSetup";

const readAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("The browser could not read this file."));
    reader.readAsDataURL(file);
  });

export default function PhotoCheck({ visionReady }) {
  const [state, setState] = useState({});

  async function check(event) {
    const file = event.target.files[0];
    event.target.value = ""; // so the same photo can be picked again
    if (!file) return;
    setState({ busy: true });
    try {
      setState({ result: await uploadFrame(await readAsDataUrl(file)) });
    } catch (error) {
      setState({ error: error.message });
    }
  }

  const { busy, error, result } = state;
  const lanes = Object.entries(byApproach(result?.vision.lane_counts)).filter(([, n]) => n > 0);
  return (
    <div className="panel">
      <h2>Check a photo</h2>
      <p>The trained model finds and counts the vehicles in a traffic photo.</p>
      {!visionReady ? <VisionSetup /> : (
        <label className="button file">
          {busy ? "Counting vehicles…" : "Choose a photo"}
          <input type="file" accept="image/*" onChange={check} disabled={busy} />
        </label>
      )}
      {error && <p className="error" role="alert">{error}</p>}
      {result && (
        <figure role="status">
          <img src={result.image} alt="Your photo with a box around each vehicle" />
          <figcaption>
            {result.vision.total === 0 ? "No vehicles found." : `Found ${vehicleMix(result.vision.vehicle_classes)}.`}
            {lanes.length > 0 && ` On the marked roads: ${lanes.map(([a, n]) => `${title(a)} ${n}`).join(", ")}.`}
          </figcaption>
        </figure>
      )}
    </div>
  );
}
