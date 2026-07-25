# START HERE — Tucson Beverage Feasibility Dashboard (Mac)

You do not need to be a programmer. The dashboard runs privately on your Mac and opens in your normal browser.

## First-time setup

1. Download this branch as a ZIP from GitHub and double-click the ZIP to unpack it.
2. Install Python 3 from <https://www.python.org/downloads/macos/> if it is not already installed.
3. Open the unpacked project folder.
4. Right-click `start.command`, choose **Open**, and choose **Open** again if macOS asks for confirmation. Do not double-click the file the first time; right-clicking allows you to approve a trusted downloaded script.
5. A Terminal window creates a private `.venv`, checks dependencies, starts the dashboard, and opens <http://127.0.0.1:4173> automatically.
6. Keep Terminal open. To stop, click Terminal and press **Control+C**.

## If macOS says permission denied

Open Terminal, type `chmod +x ` (include the final space), drag `start.command` into Terminal, press Return, and then right-click the launcher and choose **Open** again.

## What you will see

- A visual Tucson opportunity map and competitor-density layer.
- Conservative, base, and aggressive monthly scenarios.
- Editable price, customers/day, rent, labor, food-cost, and other-cost assumptions.
- Break-even customers/day and a GO, TEST, or NO-GO screening recommendation.
- Population, customer, weather, and seasonality cards.
- A source badge on every important number: **REAL**, **ESTIMATE**, **YOUR INPUT**, or **MISSING**.

The included sample mode needs no paid API key. Sample and estimated values are deliberately labeled and must not be presented as researched facts. Replace them with verified Tucson traffic, census, lease, utility, wage, and competitor data before investing.

## Load live Google listing data (optional/technical)

The visual feasibility dashboard works without this step. Google collection still uses the Node/Playwright workflow documented in `README.md`. Automated access may be limited by Google's terms or anti-automation systems; do not bypass a block.

## Troubleshooting

- **Browser cannot connect:** keep Terminal open and look for the readable error message.
- **Port already in use:** in Terminal run `PORT=8080 ./start.command`, then visit <http://127.0.0.1:8080>.
- **Python is missing:** install the current Python 3 macOS package from python.org, then retry.
- **To reset:** delete the hidden `.venv` folder; the launcher recreates it next time.
- **Privacy:** `127.0.0.1` means the dashboard is available only on your computer; it is not published online.
