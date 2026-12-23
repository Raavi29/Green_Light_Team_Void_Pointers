// frontend/src/components/TemporalIntersection.jsx
import React from "react";
import { APPROACHES, ROADS, clock, title } from "../traffic";

const SIZE = 300;
const MID = SIZE / 2;
const HALF = 26; // half the width of a road
const TURN = { north: 0, east: 90, south: 180, west: 270 };
const MAX_DRAWN = 20;

/** Vehicles queued on one approach, drawn for the north side and rotated into place. */
function Queue({ approach, vehicles }) {
  const drawn = Math.min(MAX_DRAWN, Math.round(vehicles));
  return (
    <g transform={`rotate(${TURN[approach]} ${MID} ${MID})`}>
      <line className="stop-line" x1={MID + 2} x2={MID + HALF - 2} y1={MID - HALF - 5} y2={MID - HALF - 5} />
      {Array.from({ length: drawn }, (_, i) => (
        <rect key={i} className="queued" x={MID + 4 + (i % 2) * 11} y={MID - HALF - 17 - Math.floor(i / 2) * 11}
              width="8" height="9" rx="2" />
      ))}
    </g>
  );
}

/** The junction at one point of the timeline: who was waiting and what green they got. */
export default function TemporalIntersection({ cycle }) {
  return (
    <div className="twin-junction">
      <h3>{cycle.forecast ? "Next cycle (forecast)" : `Cycle finished at ${clock(cycle.time)}`}</h3>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className={cycle.forecast ? "is-forecast" : undefined} role="img"
           aria-label={APPROACHES.map((a) => `${title(a)} ${Math.round(cycle.counts[a] ?? 0)} vehicles`).join(", ")}>
        <rect className="road" x={MID - HALF} y="0" width={HALF * 2} height={SIZE} />
        <rect className="road" x="0" y={MID - HALF} width={SIZE} height={HALF * 2} />
        {APPROACHES.map((a) => <Queue key={a} approach={a} vehicles={cycle.counts[a] ?? 0} />)}
      </svg>
      <table>
        <thead>
          <tr>
            <th scope="col">Approach</th>
            <th scope="col">Waiting</th>
            {!cycle.forecast && <th scope="col">Forecast was</th>}
            <th scope="col">Green</th>
          </tr>
        </thead>
        <tbody>
          {APPROACHES.map((a) => (
            <tr key={a}>
              <th scope="row">{title(a)}</th>
              <td>{Math.round(cycle.counts[a] ?? 0)}</td>
              {!cycle.forecast && <td>{cycle.expected[a] === undefined ? "None" : Math.round(cycle.expected[a])}</td>}
              <td>{Math.round(cycle.greens[ROADS.findIndex((r) => r.approaches.includes(a))])} s</td>
            </tr>
          ))}
        </tbody>
      </table>
      {cycle.emergency && <p>An emergency vehicle came from the {cycle.emergency}.</p>}
    </div>
  );
}
