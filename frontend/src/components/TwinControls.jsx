// frontend/src/components/TwinControls.jsx
import React from "react";

const SPEEDS = [
  [1500, "Slow"],
  [800, "Normal"],
  [350, "Fast"],
];

export default function TwinControls({ playing, onPlay, speed, onSpeed, disabled }) {
  return (
    <div className="controls">
      <button type="button" className="button primary" onClick={onPlay} disabled={disabled}>
        {playing ? "Pause" : "Play"}
      </button>
      <label className="field-inline">
        Speed
        <select value={speed} onChange={(e) => onSpeed(Number(e.target.value))}>
          {SPEEDS.map(([ms, name]) => <option key={ms} value={ms}>{name}</option>)}
        </select>
      </label>
    </div>
  );
}
