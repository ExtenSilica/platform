#!/usr/bin/env bash
# Weekly mailbox re-measurement. regress.sh runs one full case, GHDL included.
# A successful run records the UTC time the site shows as the last re-measurement.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAMP="${XS_DATA:-/var/lib/extensilica/experiments}/remeasure.json"
bash "$ROOT/executor/neorv32/regress.sh"
python3 - "$STAMP" << 'PY'
import json, sys, time
json.dump(
    {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())},
    open(sys.argv[1], "w"),
)
PY
