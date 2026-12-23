import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildTimeline,
  byApproach,
  congestionLevel,
  reasonText,
  roadGreen,
  ROADS,
  signalHeadline,
  vehicleMix,
} from "./traffic.js";

const cycle = (timestamp, north) => ({
  timestamp,
  cycle_seconds: 40,
  vision: { lane_counts: { north, south: 1, east: 2, west: 3 } },
  prediction: { predicted_counts: { north: 4 } },
  optimize: { green_times: { north: 12, south: 12, east: 20, west: 20 } },
  emergency: null,
});

test("numbered lanes are added to their approach", () => {
  assert.deepEqual(byApproach({ north_1: 2, north_2: 3, east: 1 }), { north: 5, east: 1 });
});

test("a road's green is not added twice", () => {
  assert.equal(roadGreen(ROADS[0], { north_1: 12, north_2: 12, south: 12 }), 12);
  assert.equal(roadGreen(ROADS[1], {}), 0);
});

test("timeline runs from the oldest cycle to the forecast", () => {
  const timeline = buildTimeline([cycle(200, 9), cycle(100, 5)], {
    predicted_counts: { north: 8 },
    green_times: { north: 14, east: 10 },
  });
  assert.deepEqual(timeline.map((c) => c.counts.north), [5, 9, 8]);
  assert.deepEqual(timeline.map((c) => c.forecast), [false, false, true]);
  assert.deepEqual(timeline[0].greens, [12, 20]);
});

test("no forecast is shown before the first cycle is finished", () => {
  assert.deepEqual(buildTimeline([], { predicted_counts: {} }), []);
  assert.deepEqual(buildTimeline(undefined, undefined), []);
});

test("wording", () => {
  assert.equal(vehicleMix({ bus: 1, car: 3, autorickshaw: 2 }), "3 cars, 2 auto-rickshaws, 1 bus");
  assert.equal(signalHeadline("all_red"), "Lights are changing");
  assert.equal(reasonText("something_new"), "");
  assert.deepEqual([0, 4, 10].map(congestionLevel), ["low", "medium", "high"]);
});
