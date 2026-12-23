// frontend/src/components/CycleLog.jsx
import React from "react";
import { ROADS, clock, roadGreen, title } from "../traffic";

export default function CycleLog({ history }) {
  return (
    <div className="panel">
      <h2>Last cycles</h2>
      {history.length === 0 ? (
        <p className="muted">A row appears after each full signal cycle.</p>
      ) : (
        <div className="scroll" tabIndex={0} role="region" aria-label="Last cycles">
          <table>
            <thead>
              <tr>
                <th scope="col">Finished</th>
                {ROADS.map((road) => <th key={road.id} scope="col">{road.name} green</th>)}
                <th scope="col">Emergency</th>
              </tr>
            </thead>
            <tbody>
              {history.map((cycle) => (
                <tr key={cycle.timestamp}>
                  <th scope="row">{clock(cycle.timestamp)}</th>
                  {ROADS.map((road) => (
                    <td key={road.id}>{Math.round(roadGreen(road, cycle.optimize.green_times))} s</td>
                  ))}
                  <td>{cycle.emergency ? title(cycle.emergency) : "None"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
