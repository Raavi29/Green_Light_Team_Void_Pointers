// frontend/src/components/SignalPlan.jsx
import React from "react";
import {
  APPROACHES, ROADS, byApproach, congestionLevel, reasonText, roadGreen, signalHeadline, title,
} from "../traffic";
import CongestionLevel from "./CongestionLevel";

const MAX_GREEN = 60;

/** What the lights are doing and why, then what the next cycle should look like. */
export default function SignalPlan({ live }) {
  const { signal, plan, prediction, decision, vision } = live;
  if (!signal) return <div className="panel"><p>Waiting for the first decision…</p></div>;

  const expected = byApproach(prediction.predicted_counts);
  const planned = signal.planned_green;
  return (
    <div className="panel signal">
      <h2>{signalHeadline(signal.phase)}</h2>
      <p>{reasonText(decision.reason)}</p>
      <div className="progress" aria-hidden="true">
        <span style={{ width: planned ? `${Math.min(100, (signal.elapsed / planned) * 100)}%` : 0 }} />
      </div>
      <p className="muted">
        {planned
          ? `${Math.round(signal.elapsed)} s of ${Math.round(planned)} s planned`
          : "Yellow, then all red, before the next green"}
      </p>

      <h3>Green time per road</h3>
      <ul className="greens">
        {ROADS.map((road) => {
          const seconds = roadGreen(road, plan.green_times);
          return (
            <li key={road.id}>
              <span>{road.name}</span>
              <span className="bar"><i style={{ width: `${(seconds / MAX_GREEN) * 100}%` }} /></span>
              <b>{Math.round(seconds)} s</b>
            </li>
          );
        })}
      </ul>

      <h3>Expected next cycle</h3>
      {Object.keys(expected).length === 0 ? (
        <p className="muted">The forecast starts after the first full cycle.</p>
      ) : (
        <table>
          <thead><tr><th scope="col">Approach</th><th scope="col">Vehicles</th><th scope="col">Traffic</th></tr></thead>
          <tbody>
            {APPROACHES.map((a) => {
              const vehicles = Math.round(expected[a] ?? 0);
              return (
                <tr key={a}>
                  <th scope="row">{title(a)}</th>
                  <td>{vehicles}</td>
                  <td><CongestionLevel level={congestionLevel(vehicles)} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      <p className="muted">Vehicles standing still have waited {Math.round(vision.average_wait)} s on average.</p>
    </div>
  );
}
