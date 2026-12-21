#!/bin/sh
# Start the whole app for acceptance (.factory/runtime.yml runs this).
#
# node-api (tasks API, :3000) and the Next.js task screen (:3001) start in the
# background. Once both answer, app.py (:8000) runs in the foreground, so its
# /health, which the runtime probes, only answers when all three are up.
# Both apps must be built first; runtime.yml's setup does that.
set -eu

DEADLINE="${START_DEADLINE:-120}"   # seconds to wait for each app
PYTHON="${PYTHON:-python3}"

(cd node-api && PORT=3000 exec node dist/server.js) &
(cd client-react && exec node_modules/.bin/next start -p 3001) &

wait_for() {
  waited=0
  until curl -fsS -o /dev/null "$1"; do
    waited=$((waited + 1))
    if [ "$waited" -ge "$DEADLINE" ]; then
      echo "start-all: $1 did not answer within ${DEADLINE}s" >&2
      exit 1
    fi
    sleep 1
  done
  echo "start-all: $1 is up"
}

wait_for http://localhost:3000/api/tasks
wait_for http://localhost:3001/

PORT=8000 exec "$PYTHON" app.py
