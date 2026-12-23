// frontend/src/components/JunctionView.jsx
import React from "react";
import { APPROACHES, byApproach, congestionLevel, title, vehicleMix } from "../traffic";
import CongestionLevel from "./CongestionLevel";
import LiveVideo from "./LiveVideo";

const LAMPS = ["red", "yellow", "green"];

/** A road sign for one approach, placed on the side of the picture the traffic comes from. */
function Sign({ approach, vehicles, light }) {
  return (
    <div className={`sign sign-${approach}`}>
      <span className="lamps" role="img" aria-label={`${light} light`}>
        {LAMPS.map((lamp) => <i key={lamp} className={lamp === light ? `lit ${lamp}` : undefined} />)}
      </span>
      <div className="sign-text">
        <h3>{title(approach)}</h3>
        <p><b>{vehicles}</b> {vehicles === 1 ? "vehicle" : "vehicles"}</p>
        <CongestionLevel level={congestionLevel(vehicles)} />
      </div>
    </div>
  );
}

export default function JunctionView({ cameraId, live }) {
  const counts = byApproach(live.vision?.lane_counts);
  const lights = live.signal?.lights || {};
  const simulated = live.source === "simulation";
  const noneOnRoads = Object.values(counts).every((n) => n === 0) && live.vision?.total > 0;
  const mix = vehicleMix(live.vision?.vehicle_classes);
  return (
    <div className="junction">
      <div className="junction-grid">
        <LiveVideo cameraId={cameraId} simulated={simulated} />
        {APPROACHES.map((a) => (
          <Sign key={a} approach={a} vehicles={counts[a] ?? 0} light={lights[a] || "red"} />
        ))}
      </div>
      <p className="caption">
        {simulated && "Simulated traffic, no camera connected. "}
        {mix ? `In view: ${mix}.` : "No vehicles in view."}
        {!simulated && noneOnRoads && " None of them are on a marked road. Edit backend/lanes.json to match this camera."}
      </p>
    </div>
  );
}
