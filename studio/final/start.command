#!/bin/sh
# Local Elnova AI build and preview. Run from the extracted project folder.
set -eu
cd "$(dirname "$0")/../.."
python3 -B build.py
port="${1:-8796}"
printf 'Elnova AI preview at http://127.0.0.1:%s/\nPress Control-C to stop.\n' "$port"
exec python3 -B preview.py "$port"
