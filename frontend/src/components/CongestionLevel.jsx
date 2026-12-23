// frontend/src/components/CongestionLevel.jsx
import React from "react";

const BARS = { low: 1, medium: 2, high: 3 };

/** The word plus one to three bars, so the level never depends on colour. */
export default function CongestionLevel({ level }) {
  return (
    <span className="level">
      <svg viewBox="0 0 16 12" width="16" height="12" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <rect key={n} x={(n - 1) * 6} y={12 - n * 4} width="4" height={n * 4} rx="1"
                fill="currentColor" opacity={n <= BARS[level] ? 1 : 0.25} />
        ))}
      </svg>
      {level}
    </span>
  );
}
