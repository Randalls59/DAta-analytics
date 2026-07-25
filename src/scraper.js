import { chromium } from "playwright";
import { deduplicate } from "./market.js";

const QUERIES = ["coffee shop in Tucson, Arizona", "beverage shop in Tucson, Arizona"];

function placeIdFromUrl(url = "") {
  return url.match(/[?&]query_place_id=([^&]+)/)?.[1] ?? url.match(/!1s(0x[0-9a-f]+:0x[0-9a-f]+)/i)?.[1] ?? null;
}

export function coordinatesFromUrl(url = "") {
  const match = url.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  return match ? { latitude: Number(match[1]), longitude: Number(match[2]) } : { latitude: null, longitude: null };
}

export async function scrapeMaps({ headless = true, queries = QUERIES, maxScrolls = 80 } = {}) {
  const browser = await chromium.launch({ headless });
  const context = await browser.newContext({ locale: "en-US", timezoneId: "America/Phoenix" });
  const page = await context.newPage();
  const collected = [];
  try {
    for (const query of queries) {
      await page.goto(`https://www.google.com/maps/search/${encodeURIComponent(query)}?hl=en`, { waitUntil: "domcontentloaded", timeout: 60_000 });
      const consent = page.getByRole("button", { name: /accept all/i });
      if (await consent.isVisible().catch(() => false)) await consent.click();
      const feed = page.locator('[role="feed"]');
      await feed.waitFor({ timeout: 30_000 });
      let stable = 0;
      let previous = 0;
      for (let i = 0; i < maxScrolls && stable < 4; i++) {
        const count = await feed.locator('a[href*="/maps/place/"]').count();
        stable = count === previous ? stable + 1 : 0;
        previous = count;
        await feed.evaluate(node => node.scrollTo(0, node.scrollHeight));
        await page.waitForTimeout(1_250);
      }
      const results = await feed.locator('[role="article"]').evaluateAll((cards, searchQuery) => cards.map(card => {
        const link = card.querySelector('a[href*="/maps/place/"]');
        const text = card.innerText.split("\n").map(value => value.trim()).filter(Boolean);
        const ratingText = text.find(value => /^\d(?:\.\d)?$/.test(value));
        const reviewText = text.find(value => /^\(?[\d,]+\)?$/.test(value));
        return {
          name: link?.getAttribute("aria-label") || text[0] || null,
          address: text.find(value => /\bTucson\b|\bAZ\b/i.test(value)) || null,
          category: text.find(value => /coffee|cafe|tea|boba|juice|smoothie|beverage/i.test(value)) || null,
          rating: ratingText ? Number(ratingText) : null,
          reviews: reviewText ? Number(reviewText.replace(/\D/g, "")) : null,
          url: link?.href || null,
          searchQuery
        };
      }), query);
      collected.push(...results.map(result => ({ ...result, placeId: placeIdFromUrl(result.url), ...coordinatesFromUrl(result.url), categories: [query.startsWith("coffee") ? "coffee" : "beverage"] })));
    }
  } finally {
    await browser.close();
  }
  return deduplicate(collected.filter(place => place.name));
}
