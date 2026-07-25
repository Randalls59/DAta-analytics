# Get the cloud project onto your computer

The GitHub pull-request page is only showing files stored in the cloud. Nothing runs inside the **Files changed** page. First download those files, then start the included local web server.

## Easiest method: download the pull request as a ZIP

1. Install the **LTS** version of Node.js from <https://nodejs.org/>. Accept the installer defaults.
2. Download pull request 1 directly: <https://github.com/Randalls59/DAta-analytics/archive/refs/pull/1/head.zip>.
3. Open Downloads and extract/unzip `DAta-analytics-pull-1-head.zip`.
4. Open the extracted `DAta-analytics-pull-1-head` folder.
5. On **Windows**, double-click `start-windows.bat`. If Windows warns you, choose “More info” and only continue if you trust this repository.
6. On **macOS**, open Terminal, type `cd ` (including the space), drag the extracted folder onto Terminal, press Enter, and run `./start-mac-linux.sh`. If needed, first run `chmod +x start-mac-linux.sh`.
7. The browser should open <http://127.0.0.1:4173>. Keep the terminal/command window open while using the scanner. Press **Ctrl+C** there to stop it.

The first screen says **ILLUSTRATIVE DATA** because it is the safe demo. It proves the visual dashboard works; it is not a live Tucson business recommendation.

## Alternative: merge and clone with Git

If you own the repository, open pull request 1, review it, and click **Merge pull request**. Then run:

```bash
git clone https://github.com/Randalls59/DAta-analytics.git
cd DAta-analytics
npm start
```

If the pull request is not merged, a Git user can check it out directly:

```bash
git clone https://github.com/Randalls59/DAta-analytics.git
cd DAta-analytics
git fetch origin pull/1/head:scanner
git switch scanner
npm start
```

## Turn the demo into a live scan

In the extracted or cloned folder, stop the dashboard with **Ctrl+C**, then run:

```bash
npm install
npx playwright install chromium
npm run scrape -- --headed
```

Google Maps opens in a real browser window. Complete a consent screen if one appears and wait for the terminal to say that JSON and CSV files were saved. Then run:

```bash
npm start
```

Refresh <http://127.0.0.1:4173>. The badge should say **LIVE SNAPSHOT**. If scraping is blocked by Google, do not try to bypass the block; the collection method may need to be replaced with an approved data provider or Google Places API.

## Common problems

| What you see | What to do |
| --- | --- |
| “node is not recognized” or “command not found: node” | Install Node.js LTS, close/reopen the terminal, and try again. |
| Browser says it cannot connect | Keep the terminal open and look for an error. Run `npm start` again from the project folder. |
| Port 4173 is already in use | macOS/Linux: `PORT=8080 npm start`. Windows PowerShell: `$env:PORT=8080; npm start`. Then open `http://127.0.0.1:8080`. |
| `npm install` fails | Check internet access, VPN/firewall, and npm registry access. The demo dashboard still works without installing Playwright. |
| Map still says illustrative data | Confirm `npm run scrape` saved a JSON file under `data/`, then stop and restart the dashboard. |

`127.0.0.1` means **this computer only**. Starting this tool does not publish it to the internet. Do not close the server window until you are finished.
