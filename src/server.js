import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { scoreCandidates, trafficProxy } from "./market.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");
const demo = JSON.parse(await fs.readFile(path.join(publicDir, "demo.json"), "utf8"));

async function latestPlaces() {
  const files = (await fs.readdir(path.join(root, "data"))).filter(file => /^tucson-.*\.json$/.test(file)).sort();
  if (!files.length) return { ...demo, demo: true };
  const snapshot = JSON.parse(await fs.readFile(path.join(root, "data", files.at(-1)), "utf8"));
  const places = snapshot.places.filter(place => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
  return places.length ? { capturedAt: snapshot.capturedAt, places, demo: false } : { ...demo, demo: true };
}

const grid = () => Array.from({ length: 12 * 16 }, (_, index) => ({
  id: index,
  latitude: 32.12 + Math.floor(index / 16) * 0.018,
  longitude: -111.08 + (index % 16) * 0.018
}));

const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml" };
const server = http.createServer(async (request, response) => {
  try {
    if (request.url === "/api/market") {
      const market = await latestPlaces();
      const places = market.places.map(place => ({ ...place, trafficProxy: trafficProxy(place) }));
      response.writeHead(200, { "Content-Type": "application/json" });
      return response.end(JSON.stringify({ ...market, places, candidates: scoreCandidates(places, grid()).slice(0, 40) }));
    }
    const relative = request.url === "/" ? "index.html" : request.url.split("?")[0].slice(1);
    const file = path.resolve(publicDir, relative);
    if (!file.startsWith(publicDir)) throw new Error("Invalid path");
    const body = await fs.readFile(file);
    response.writeHead(200, { "Content-Type": types[path.extname(file)] || "application/octet-stream" });
    response.end(body);
  } catch (error) {
    response.writeHead(404); response.end("Not found");
  }
});
server.listen(process.env.PORT || 4173, "127.0.0.1", () => console.log(`Business scanner: http://127.0.0.1:${process.env.PORT || 4173}`));
