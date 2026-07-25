import test from "node:test";
import assert from "node:assert/strict";
import { businessKey, classify, compareSnapshots, deduplicate, distanceMiles, scoreCandidates, trafficProxy } from "../src/market.js";

test("deduplicates place IDs and retains query categories", () => {
  const places = deduplicate([
    { placeId: "abc", name: "Cafe", categories: ["coffee"] },
    { placeId: "abc", name: "Cafe", categories: ["beverage"] }
  ]);
  assert.equal(places.length, 1);
  assert.deepEqual(places[0].categories, ["coffee", "beverage"]);
});

test("builds bounded popularity proxies and opportunity scores", () => {
  assert.equal(trafficProxy({ reviews: 0, rating: 3 }), 0);
  assert.equal(trafficProxy({ reviews: 0, rating: 0 }), 0);
  assert.equal(trafficProxy({ reviews: 100000, rating: 5 }), 100);
  assert.ok(distanceMiles({ latitude: 32.22, longitude: -110.97 }, { latitude: 32.23, longitude: -110.97 }) > 0.6);
  const scores = scoreCandidates([{ latitude: 32.22, longitude: -110.97, reviews: 500, rating: 4.5 }], [{ latitude: 32.23, longitude: -110.97 }, { latitude: 32.3, longitude: -110.8 }]);
  assert.equal(scores.length, 2);
  assert.ok(scores.every(item => item.score >= 0 && item.score <= 100));
});

test("fallback key normalizes name and address", () => {
  assert.equal(businessKey({ name: "A-Café!", address: "1 Main St." }), "fallback:a caf|1 main st");
});

test("classifies overlap without double-counting inventory", () => {
  assert.equal(classify({ name: "Coffee & Boba House" }), "both");
});

test("computes observed and annualized snapshot churn", () => {
  const oldSnapshot = { capturedAt: "2024-01-01T00:00:00Z", places: [{ placeId: "a" }, { placeId: "b" }] };
  const newSnapshot = { capturedAt: "2024-12-31T05:49:12Z", places: [{ placeId: "b" }, { placeId: "c" }] };
  const result = compareSnapshots(oldSnapshot, newSnapshot);
  assert.equal(result.opened.length, 1);
  assert.equal(result.disappeared.length, 1);
  assert.ok(Math.abs(result.annualizedDisappearanceRate - 0.5) < 0.001);
});
