const normalize = value => (value ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export function businessKey(place) {
  if (place.placeId) return `id:${place.placeId}`;
  return `fallback:${normalize(place.name)}|${normalize(place.address)}`;
}

export function deduplicate(places) {
  const unique = new Map();
  for (const place of places) {
    const key = businessKey(place);
    const previous = unique.get(key);
    unique.set(key, previous ? { ...previous, ...place, categories: [...new Set([...(previous.categories ?? []), ...(place.categories ?? [])])] } : place);
  }
  return [...unique.values()];
}

export function compareSnapshots(oldSnapshot, newSnapshot) {
  const oldPlaces = new Map(deduplicate(oldSnapshot.places).map(place => [businessKey(place), place]));
  const newPlaces = new Map(deduplicate(newSnapshot.places).map(place => [businessKey(place), place]));
  const opened = [...newPlaces].filter(([key]) => !oldPlaces.has(key)).map(([, place]) => place);
  const disappeared = [...oldPlaces].filter(([key]) => !newPlaces.has(key)).map(([, place]) => place);
  const elapsedDays = (new Date(newSnapshot.capturedAt) - new Date(oldSnapshot.capturedAt)) / 86_400_000;
  if (!(elapsedDays > 0)) throw new Error("Snapshots must have increasing capturedAt timestamps");
  const years = elapsedDays / 365.2425;
  return {
    elapsedDays,
    startingLocations: oldPlaces.size,
    endingLocations: newPlaces.size,
    opened,
    disappeared,
    annualizedOpenings: opened.length / years,
    annualizedDisappeared: disappeared.length / years,
    annualizedDisappearanceRate: (disappeared.length / oldPlaces.size) / years
  };
}

export function classify(place) {
  const text = normalize([place.name, place.category, ...(place.categories ?? [])].join(" "));
  const coffee = /coffee|cafe|espresso/.test(text);
  const beverage = /tea|boba|juice|smoothie|beverage|drink/.test(text);
  return coffee && beverage ? "both" : coffee ? "coffee" : beverage ? "beverage" : "unclassified";
}

const radians = degrees => degrees * Math.PI / 180;
export function distanceMiles(a, b) {
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export function trafficProxy(place) {
  const reviews = Math.max(0, Number(place.reviews) || 0);
  const rating = Math.min(5, Math.max(0, Number(place.rating) || 0));
  return Math.round(Math.max(0, Math.min(100, 12 * Math.log1p(reviews) + 4 * (rating - 3))));
}

export function scoreCandidates(places, candidates) {
  const located = places.filter(place => Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
  const raw = candidates.map(candidate => {
    const distances = located.map(place => ({ place, miles: distanceMiles(candidate, place) }));
    const demand = distances.reduce((sum, item) => sum + trafficProxy(item.place) * Math.exp(-item.miles / 2.5), 0);
    const crowding = distances.reduce((sum, item) => sum + Math.exp(-item.miles / 0.65), 0);
    const nearest = Math.min(...distances.map(item => item.miles), 10);
    return { ...candidate, demand, crowding, nearestCompetitorMiles: nearest };
  });
  const range = key => ({ min: Math.min(...raw.map(item => item[key])), max: Math.max(...raw.map(item => item[key])) });
  const demandRange = range("demand");
  const crowdRange = range("crowding");
  const normalize = (value, limits) => limits.max === limits.min ? 0.5 : (value - limits.min) / (limits.max - limits.min);
  return raw.map(item => ({ ...item, score: Math.round(100 * (0.65 * normalize(item.demand, demandRange) + 0.35 * (1 - normalize(item.crowding, crowdRange)))) })).sort((a, b) => b.score - a.score);
}
