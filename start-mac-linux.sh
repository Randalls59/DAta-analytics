#!/usr/bin/env sh
set -eu
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed. Install the LTS version from https://nodejs.org/ and try again."
  exit 1
fi
(sleep 1; if command -v open >/dev/null 2>&1; then open http://127.0.0.1:4173; elif command -v xdg-open >/dev/null 2>&1; then xdg-open http://127.0.0.1:4173; fi) &
echo "Starting the Tucson Beverage Opportunity Scanner..."
exec node src/server.js
