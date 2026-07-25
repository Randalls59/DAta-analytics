#!/bin/bash
set -u
cd "$(dirname "$0")" || { echo "Could not open the project folder."; read -r; exit 1; }

fail() {
  echo
  echo "============================================================"
  echo "STARTUP FAILED: $1"
  echo "============================================================"
  echo "Read README_START_HERE.md or email the person who sent you this folder."
  echo "Press Return to close this window."
  read -r
  exit 1
}

command -v python3 >/dev/null 2>&1 || fail "Python 3 is not installed. Install it from https://www.python.org/downloads/macos/"

if [ ! -x ".venv/bin/python" ]; then
  echo "First run: creating a private Python environment..."
  python3 -m venv .venv || fail "Could not create the Python environment."
fi

echo "Checking local dependencies..."
".venv/bin/python" -m pip install --disable-pip-version-check -r requirements.txt || fail "Dependencies could not be installed. Check your internet connection."

PORT_TO_USE="${PORT:-4173}"
(sleep 1; open "http://127.0.0.1:${PORT_TO_USE}") &
echo
echo "Opening the dashboard. Keep this window open while you use it."
echo "To stop: return here and press Control+C."
".venv/bin/python" app.py || fail "The dashboard server stopped unexpectedly. Port ${PORT_TO_USE} may already be in use."
