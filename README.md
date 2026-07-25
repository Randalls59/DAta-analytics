# Tucson coffee and beverage-shop market audit

**Is this only on GitHub right now?** Follow the beginner-friendly download instructions in **[GETTING_STARTED.md](GETTING_STARTED.md)**. It covers Windows, macOS, ZIP download, Git clone, and switching from demo to live data.

This project collects a **point-in-time Google Maps search inventory** for Tucson, Arizona and compares saved snapshots. It is free to run locally: it uses the public Maps web interface through Playwright and requires no paid API key.

## See it immediately (no scraper setup required)

You only need [Node.js 20 or newer](https://nodejs.org/). Open a terminal in this project folder and run:

```bash
npm start
```

Leave that terminal open. In Chrome, Safari, Firefox, or Edge, visit **http://127.0.0.1:4173**. You will immediately see the map with clearly labeled illustrative data. Stop the server later by returning to the terminal and pressing **Ctrl+C**.

If the browser says it cannot connect, confirm the terminal says `Business scanner: http://127.0.0.1:4173`. If port 4173 is already occupied, use:

```bash
PORT=8080 npm start
```

and visit **http://127.0.0.1:8080** instead.

## Replace the demo with live Google Maps results

Run these commands from the project folder, one at a time:

```bash
npm install
npx playwright install chromium
npm run scrape
npm run report
npm run dashboard
```

The `scrape` command opens a headless Chromium session, searches Google Maps, and saves a timestamped file in `data/`. The `dashboard` command then reads the newest snapshot automatically. Open `http://127.0.0.1:4173` for the picture-first scanner. It draws a Tucson heat layer, existing-location bubbles, opportunity scores, and a five-zone visual shortlist. Before a live snapshot exists it very visibly uses fictional illustrative demo records—never unlabeled fake market data.

If Google shows a consent page or the headless scrape returns no results, run the visible-browser version and complete the prompt in the opened window:

```bash
npm run scrape -- --headed
```

When the scrape finishes, restart the dashboard with `npm start` and refresh the browser. The top-left map badge changes from **ILLUSTRATIVE DATA** to **LIVE SNAPSHOT**. Files in `data/` are your evidence; do not delete them if you want annual opening/closure comparisons.

## The visual business scanner

The scanner is a **site-screening funnel**, not a claim that online reviews equal foot traffic. Google result URLs supply coordinates; review count and rating produce a bounded `0–100` popularity proxy. Candidate grid points are then scored using 65% nearby popularity-weighted demand and 35% low close-range competitor crowding. The map intentionally labels the metric as a proxy and tells the viewer to validate finalists.

For an investable site decision, enrich the shortlist with paid or public traffic counts, Tucson/Pima parcel and zoning data, rent and available square footage, road visibility, ingress/egress, drive-through feasibility, daytime population, household demographics, nearby schools/employers, and field observations by daypart. The score is useful for deciding **where to investigate**, never by itself where to sign a lease.

The concept panel turns the business thesis into a testable merchandising strategy: Japanese cream soda is the visual, hot-weather differentiator, while coffee supplies familiar morning frequency. Test menu, price, ticket time, repeat intent, and daypart mix with pop-ups before committing to land or a long lease.

Use `npm run scrape -- --headed` if Google presents a consent or anti-automation flow. Respect Google's terms, robots controls, rate limits, and applicable law. Do not increase concurrency. Search results are ranked samples, not an official business registry, and can vary by user, viewport, time, and Google's ranking system.

The scraper runs two queries, scrolls until results stabilize, and deduplicates places using a Google place identifier when exposed, otherwise normalized name plus address. A shop matching both categories is reported as overlap rather than counted twice. Raw JSON and CSV snapshots are written under `data/` and intentionally ignored by Git.

## What can—and cannot—be answered

The first successful scrape answers the reproducible question “how many unique results did these searches expose today?” It **does not** establish Tucson's complete licensed-business population. `npm run report` shows coffee-only, beverage-only, overlap, and total unique results.

Openings and closures require longitudinal evidence. Take snapshots on the same day each month for at least a year. The report treats a newly appearing stable place ID as an observed opening and a disappearing ID as an observed disappearance, then annualizes by elapsed days. A disappearance is **not automatically a closure**: renames, moves, duplicates, category changes, temporary closures, and ranking truncation must be manually verified against licensing records, the business, or archived listings.

The reported location disappearance rate is:

```text
(locations present in the first snapshot but absent in the last / first-snapshot locations)
÷ elapsed years
```

Do not call that a business “failure rate” until each disappearance has been verified as an involuntary business failure. Ownership transfers, planned retirement, relocation, and strategic chain closures are not necessarily failures.

## Findings and decision guidance

No map snapshot is committed because live Google access is unavailable in this build environment. Consequently, this repository does **not fabricate a Tucson count, annual openings/closures, or local failure rate**. Run the commands above on a network that can reach Google; retain monthly snapshots; and verify churn before making an investment decision.

There is no defensible public “Starbucks failure rate” for individual Tucson stores. Starbucks reports consolidated company-operated store openings/closures and revenue, not a cohort failure rate or store-level Tucson revenue. A closure may reflect lease, portfolio, safety, labor, format, cannibalization, or strategy—not insolvency. Labeling every closed Starbucks a failure would be misleading.

Likewise, there is no universal public Starbucks revenue or foot-traffic threshold. A location stays open when its expected store contribution and strategic value exceed the return available from alternatives. A practical underwriting model is:

```text
annual transactions = daily visits × open days
annual sales = annual transactions × average ticket
store contribution = sales − ingredients/packaging − labor − occupancy − store operating costs
break-even daily visits = annual fixed costs / ((average ticket − variable cost per ticket) × open days)
```

Illustration only: with a $9 ticket, $3 variable cost per transaction, $720,000 annual fixed costs, and 360 open days, break-even is about **334 transactions/day** ($1.08 million annual sales). This is a scenario, not a Starbucks disclosure. Replace every assumption with the subject site's rent, wages, hours, ticket, delivery mix, royalties, waste, and equipment/debt costs; then demand margin above break-even for reinvestment and volatility.

Common closure pressure includes insufficient repeat traffic, a weak site or drive-through, rent and labor burden, poor unit economics, competition/cannibalization, inconsistent product or service, inadequate working capital, seasonality, lease loss, and owner/operational issues. Diagnose causes with verified interviews and financials rather than inferring them from a Maps disappearance.

## Evidence standards for a publishable Tucson answer

1. Save the query, timestamp, geographic boundary, result URL, place ID, address, and category every month.
2. Geocode addresses and exclude results outside Tucson city limits if “Tucson” means the incorporated city rather than the metro area.
3. Match candidates across time; manually review low-confidence matches and all disappearances.
4. Confirm openings/closures with Arizona Corporation Commission records, City/County permits or licenses where applicable, health-inspection records, archived websites, phone calls, and on-site checks.
5. Report a range and coverage limitations. Keep “closed,” “moved,” “renamed,” “temporarily closed,” and “unverified disappearance” separate.
6. For Starbucks, report verified store openings and closures as portfolio churn; do not describe a closure as failure without evidence.
