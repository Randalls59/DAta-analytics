import test from "node:test";
import assert from "node:assert/strict";
import { businessKey, classify, compareSnapshots, deduplicate } from "../src/market.js";

test("deduplicates place IDs and retains query categories", () => {
  const places = deduplicate([
    { placeId: "abc", name: "Cafe", categories: ["coffee"] },
    { placeId: "abc", name: "Cafe", categories: ["beverage"] }
  ]);
  assert.equal(places.length, 1);
  assert.deepEqual(places[0].categories, ["coffee", "beverage"]);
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
