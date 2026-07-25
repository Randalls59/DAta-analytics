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
