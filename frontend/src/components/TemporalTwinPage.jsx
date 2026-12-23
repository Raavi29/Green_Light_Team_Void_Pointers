// frontend/src/components/TemporalTwinPage.jsx
import React, { useEffect, useMemo, useState } from "react";
import { buildTimeline } from "../traffic";
import TemporalIntersection from "./TemporalIntersection";
import TwinCharts from "./TwinCharts";
import TwinControls from "./TwinControls";

/** Past cycles, the latest one, and the forecast on one timeline you can move along. */
export default function TemporalTwinPage({ history, prediction }) {
  const timeline = useMemo(() => buildTimeline(history, prediction), [history, prediction]);
  // Remember the cycle, not its position: positions shift when a new cycle comes in.
  const [selectedKey, setSelectedKey] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(800);

  const last = timeline.length - 1;
  const latestPast = timeline[last]?.forecast ? last - 1 : last;
  const found = timeline.findIndex((c) => c.key === selectedKey);
  const selected = found >= 0 ? found : latestPast;

  useEffect(() => {
    if (!playing) return undefined;
    if (selected >= last) {
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setSelectedKey(timeline[selected + 1].key), speed);
    return () => clearTimeout(timer);
  }, [playing, selected, last, speed]);

  function togglePlay() {
    if (!playing && selected >= last) setSelectedKey(timeline[0].key); // start over from the end
    setPlaying(!playing);
  }

  return (
    <section className="panel twin" aria-label="Temporal twin">
      <div className="twin-header">
        <div>
          <h2>Temporal twin</h2>
          <p>Move through past signal cycles, up to the forecast for the next one.</p>
        </div>
        <TwinControls playing={playing} onPlay={togglePlay} speed={speed} onSpeed={setSpeed}
                      disabled={timeline.length < 2} />
      </div>
      {timeline.length === 0 ? (
        <p className="empty">The timeline starts after the first full signal cycle, about a minute from now.</p>
      ) : (
        <div className="twin-body">
          <TwinCharts timeline={timeline} selected={selected}
                      onSelect={(i) => { setPlaying(false); setSelectedKey(timeline[i].key); }} />
          <TemporalIntersection cycle={timeline[selected]} />
        </div>
      )}
    </section>
  );
}
