// frontend/src/components/TwinCharts.jsx
import React, { useEffect, useRef, useState } from "react";
import { APPROACHES, ROADS, clock, shortClock, title } from "../traffic";

const LEFT = 56;
const RIGHT = 10;
const ROW = 34;
const HEAT_H = APPROACHES.length * ROW;
const LINE_TOP = HEAT_H + 54;
const LINE_H = 180;
const HEIGHT = LINE_TOP + LINE_H + 26;
const GAP = 2;
const THUMB = 16; // width of the slider handle, so it sits exactly under its cycle
const HEAT_STEPS = 6; // --heat-0 (empty) to --heat-6 (busiest)

function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/**
 * Two charts on one time axis: vehicles waiting per approach (heatmap) and the green
 * time each road got (lines). The slider under them uses the same axis.
 */
export default function TwinCharts({ timeline, selected, onSelect }) {
  const [ref, width] = useWidth();
  const [hovered, setHovered] = useState(null);

  const n = timeline.length;
  const step = Math.max(1, (width - LEFT - RIGHT) / n);
  const middle = (i) => LEFT + (i + 0.5) * step;
  const busiest = Math.max(4, ...timeline.flatMap((c) => Object.values(c.counts)));
  const heat = (v) => `var(--heat-${v === 0 ? 0 : Math.max(1, Math.ceil((v / busiest) * HEAT_STEPS))})`;

  const longest = Math.max(20, ...timeline.flatMap((c) => c.greens));
  const top = Math.ceil(longest / 20) * 20;
  const y = (seconds) => LINE_TOP + LINE_H - (seconds / top) * LINE_H;
  const hasForecast = timeline[n - 1].forecast;
  const past = hasForecast ? timeline.slice(0, -1) : timeline;
  const every = Math.ceil(80 / step); // cycles between two time labels

  function pointed(event) {
    const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
    return Math.min(n - 1, Math.max(0, Math.floor((x - LEFT) / step)));
  }

  const tip = hovered === null ? null : timeline[hovered];
  return (
    <div className="charts" ref={ref}>
      <h3>Vehicles waiting when the light turned green</h3>
      <div className="plot">
        {width > 0 && (
          <svg width={width} height={HEIGHT} role="img"
               aria-label="Vehicles waiting and green time for each signal cycle. The table of last cycles has the same green times."
               onPointerMove={(e) => setHovered(pointed(e))} onPointerLeave={() => setHovered(null)}
               onClick={(e) => onSelect(pointed(e))}>
            <rect className="picked" x={LEFT + selected * step} y={0} width={step} height={LINE_TOP + LINE_H} />
            {APPROACHES.map((a, row) => (
              <g key={a}>
                <text x={LEFT - 10} y={row * ROW + ROW / 2} textAnchor="end" dominantBaseline="central">{title(a)}</text>
                {timeline.map((c, i) => (
                  <rect key={c.key} x={LEFT + i * step + GAP / 2} y={row * ROW + GAP / 2}
                        width={Math.max(1, step - GAP)} height={ROW - GAP} rx="2"
                        fill={heat(c.counts[a] ?? 0)} className={c.forecast ? "forecast-cell" : undefined} />
                ))}
              </g>
            ))}

            <text className="chart-title" x={0} y={LINE_TOP - 20}>Green time given (seconds)</text>
            {[0, top / 2, top].map((seconds) => (
              <g key={seconds}>
                <line className="grid" x1={LEFT} x2={width - RIGHT} y1={y(seconds)} y2={y(seconds)} />
                <text x={LEFT - 10} y={y(seconds)} textAnchor="end" dominantBaseline="central">{seconds}</text>
              </g>
            ))}
            {ROADS.map((road, r) => (
              <g key={road.id} className={`series-${r + 1}`}>
                <polyline points={past.map((c, i) => `${middle(i)},${y(c.greens[r])}`).join(" ")} />
                {hasForecast && n > 1 && (
                  <>
                    <line className="to-forecast" x1={middle(n - 2)} y1={y(timeline[n - 2].greens[r])}
                          x2={middle(n - 1)} y2={y(timeline[n - 1].greens[r])} />
                    <circle className="forecast-dot" cx={middle(n - 1)} cy={y(timeline[n - 1].greens[r])} r="4" />
                  </>
                )}
                <circle className="dot" cx={middle(selected)} cy={y(timeline[selected].greens[r])} r="5" />
              </g>
            ))}
            {past.map((c, i) => (past.length - 1 - i) % every === 0 && middle(i) > LEFT + 24 && (
              <text key={c.key} x={Math.min(middle(i), width - 28)} y={HEIGHT - 6} textAnchor="middle">{shortClock(c.time)}</text>
            ))}
            {hovered !== null && (
              <line className="crosshair" x1={middle(hovered)} x2={middle(hovered)} y1={0} y2={LINE_TOP + LINE_H} />
            )}
          </svg>
        )}
        {tip && (
          <div className="tooltip" style={middle(hovered) > width / 2
            ? { right: width - middle(hovered) + 12 } : { left: middle(hovered) + 12 }}>
            <p>{tip.forecast ? "Next cycle (forecast)" : clock(tip.time)}</p>
            <ul>
              {APPROACHES.map((a) => <li key={a}><b>{Math.round(tip.counts[a] ?? 0)}</b> waiting {title(a)}</li>)}
              {ROADS.map((road, r) => (
                <li key={road.id}><i className={`key series-${r + 1}`} /><b>{Math.round(tip.greens[r])} s</b> {road.name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="slider" style={{ paddingLeft: LEFT, paddingRight: RIGHT }}>
        <input type="range" style={{ width: Math.max(0, n * step - step + THUMB), marginLeft: (step - THUMB) / 2 }} min={0} max={n - 1} value={selected} aria-label="Signal cycle"
               aria-valuetext={timeline[selected].forecast ? "Next cycle, forecast" : clock(timeline[selected].time)}
               onChange={(e) => onSelect(Number(e.target.value))} />
        <div className="slider-ends"><span>Oldest</span><span>{hasForecast ? "Forecast" : "Latest"}</span></div>
      </div>

      <div className="legend">
        <span className="heat-legend">
          0 {[...Array(HEAT_STEPS + 1).keys()].map((i) => <i key={i} style={{ background: `var(--heat-${i})` }} />)} {Math.round(busiest)} vehicles
        </span>
        {ROADS.map((road, r) => <span key={road.id}><i className={`key series-${r + 1}`} />{road.name}</span>)}
        {hasForecast && <span><i className="key dashed" />Forecast</span>}
      </div>
    </div>
  );
}
