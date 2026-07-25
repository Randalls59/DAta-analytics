#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { classify, compareSnapshots, deduplicate } from "./market.js";
import { scrapeMaps } from "./scraper.js";

const dataDirectory = path.resolve("data");
const csvEscape = value => `"${String(value ?? "").replaceAll('"', '""')}"`;

async function snapshots() {
  const files = (await fs.readdir(dataDirectory)).filter(file => /^tucson-\d{4}-\d{2}-\d{2}.*\.json$/.test(file)).sort();
  return Promise.all(files.map(async file => JSON.parse(await fs.readFile(path.join(dataDirectory, file), "utf8"))));
}

async function scrape() {
  await fs.mkdir(dataDirectory, { recursive: true });
  const places = await scrapeMaps({ headless: !process.argv.includes("--headed") });
  const capturedAt = new Date().toISOString();
  const snapshot = { capturedAt, methodology: "Google Maps UI search; two queries; deduplicated by place ID or normalized name/address", places };
  const stem = `tucson-${capturedAt.slice(0, 10)}-${capturedAt.replace(/\D/g, "").slice(8, 14)}`;
  await fs.writeFile(path.join(dataDirectory, `${stem}.json`), JSON.stringify(snapshot, null, 2) + "\n");
  const columns = ["name", "address", "category", "rating", "reviews", "url", "searchQuery"];
  await fs.writeFile(path.join(dataDirectory, `${stem}.csv`), [columns.join(","), ...places.map(place => columns.map(column => csvEscape(place[column])).join(","))].join("\n") + "\n");
  console.log(`Saved ${places.length} unique results to data/${stem}.{json,csv}`);
}

async function report() {
  const all = await snapshots();
  if (!all.length) throw new Error("No snapshots found. Run: npm run scrape");
  const latest = all.at(-1);
  const places = deduplicate(latest.places);
  const counts = Object.groupBy(places, classify);
  console.log(JSON.stringify({ capturedAt: latest.capturedAt, unique: places.length, coffeeOnly: counts.coffee?.length ?? 0, beverageOnly: counts.beverage?.length ?? 0, overlap: counts.both?.length ?? 0 }, null, 2));
  if (all.length > 1) console.log(JSON.stringify(compareSnapshots(all[0], latest), null, 2));
  else console.log("Churn unavailable: at least two snapshots are required.");
}

const command = process.argv[2];
if (command === "scrape") await scrape();
else if (command === "report") await report();
else throw new Error("Usage: node src/cli.js <scrape|report> [--headed]");
