// frontend/src/traffic.js
// Names, wording and small calculations. No React here, so it can be tested with plain Node.

export const APPROACHES = ["north", "east", "south", "west"];

export const ROADS = [
  { id: "north_south", name: "North–South", approaches: ["north", "south"] },
  { id: "east_west", name: "East–West", approaches: ["east", "west"] },
];

export const title = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** Adds up "north_1", "north_2"... so every approach has one number. */
export function byApproach(lanes = {}, combine = (a, b) => a + b) {
  const out = {};
  for (const [lane, value] of Object.entries(lanes)) {
    const approach = lane.toLowerCase().split("_")[0];
    out[approach] = approach in out ? combine(out[approach], value) : value;
  }
  return out;
}

/** Same limits as congestion_level() in the backend. */
export function congestionLevel(vehicles) {
  if (vehicles < 4) return "low";
  return vehicles < 10 ? "medium" : "high";
}

/** Green seconds of a road: both its approaches share one light. */
export function roadGreen(road, greenTimes = {}) {
  const greens = byApproach(greenTimes, Math.max);
  return Math.max(0, ...road.approaches.map((a) => greens[a] ?? 0));
}

const REASONS = {
  lights_changing: "The lights are changing.",
  minimum_green: "Every green lasts at least 10 seconds.",
  planned_green: "The queue still needs this green.",
  other_road_empty: "Nobody is waiting on the other road.",
  queue_still_clearing: "This road is still the busier one, so the green is extended.",
  planned_green_over: "The planned green is over.",
  green_road_empty: "This road is empty, so the other one gets its turn early.",
  maximum_green: "The green reached its 60 second limit.",
  emergency_vehicle: "An emergency vehicle has priority.",
  emergency_waiting_for_safe_green: "An emergency vehicle is waiting for a safe change of lights.",
};

export const reasonText = (reason) => REASONS[reason] || "";

export function signalHeadline(phase) {
  if (phase === "north_south_green") return "North–South has green";
  if (phase === "east_west_green") return "East–West has green";
  return "Lights are changing";
}

const PLURALS = { bus: "buses", autorickshaw: "auto-rickshaws", "vehicle fallback": "other vehicles" };
const SINGULARS = { autorickshaw: "auto-rickshaw", "vehicle fallback": "other vehicle" };

/** { car: 2, bus: 1 } -> "2 cars, 1 bus" */
export function vehicleMix(classes = {}) {
  return Object.entries(classes)
    .sort((a, b) => b[1] - a[1])
    .map(([name, n]) => `${n} ${n === 1 ? SINGULARS[name] || name : PLURALS[name] || `${name}s`}`)
    .join(", ");
}

/** Past cycles oldest first, then the forecast for the next one. */
export function buildTimeline(history = [], prediction = {}) {
  const past = [...history].reverse().map((cycle) => ({
    key: cycle.timestamp,
    forecast: false,
    time: cycle.timestamp,
    seconds: cycle.cycle_seconds,
    counts: byApproach(cycle.vision?.lane_counts),
    expected: byApproach(cycle.prediction?.predicted_counts),
    greens: ROADS.map((road) => roadGreen(road, cycle.optimize?.green_times)),
    emergency: cycle.emergency,
  }));
  if (past.length === 0 || Object.keys(prediction.predicted_counts || {}).length === 0) return past;
  return [
    ...past,
    {
      key: "forecast",
      forecast: true,
      counts: byApproach(prediction.predicted_counts),
      greens: ROADS.map((road) => roadGreen(road, prediction.green_times)),
    },
  ];
}

export const shortClock = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export const clock = (timestamp) =>
  new Date(timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
