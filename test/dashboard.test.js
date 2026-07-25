import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const model = JSON.parse(fs.readFileSync(new URL("../public/model.json", import.meta.url)));
const html = fs.readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const client = fs.readFileSync(new URL("../public/app.js", import.meta.url), "utf8");

test("sample model separates source quality and required evidence", () => {
  const allowed = new Set(["real", "estimate", "user", "missing", "sample"]);
  for (const item of [...Object.values(model.tucson), ...Object.values(model.assumptions)]) {
    assert.ok(allowed.has(item.source), `unexpected source: ${item.source}`);
  }
  assert.equal(model.meta.mode, "sample");
  assert.ok(model.missing.length >= 5);
});

test("dashboard exposes feasibility decision sections", () => {
  for (const text of ["TUCSON OPPORTUNITY SCORE", "COMPETITOR DENSITY", "BREAK-EVEN CUSTOMERS / DAY", "BASE MONTHLY PROFIT", "What is real—and what is not?"]) {
    assert.ok(`${html}\n${client}`.includes(text), `missing dashboard section: ${text}`);
  }
});
