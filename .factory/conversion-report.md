# YAML suite conversion

Written by `python -m factory_engine.convert_yaml_suite` (ADR 0027, point 11). Each YAML file in `.factory/scenarios/` became one Gherkin scenario. The conversion left the YAML files unchanged.

The YAML files were removed on 2026-12-23, when the Factory stopped running that format.

22 of 22 YAML files converted; 0 check(s) not carried over.

## Scenarios

| YAML file | YAML scenario | Feature | Tag |
|---|---|---|---|
| `000-health.yml` | The service reports healthy | Service health | `@service-health-the-service-reports-healthy` |
| `task-10.yml` | GET /ready reports readiness while /health stays intact | Service ready | `@service-ready-readiness-endpoint-reports-ready-while-health-stays-intact` |
| `task-12.yml` | GET /live reports liveness while /health stays intact | Service live | `@service-live-live-liveness-and-health-remain-intact` |
| `task-14.yml` | GET /info reports the service name and version while /health stays intact | Service info | `@service-info-service-info-is-reported-health-unchanged` |
| `task-18.yml` | GET /e2e-5605 returns the value 5605 while /health stays intact | Service e2e-5605 | `@service-e2e-5605-new-endpoint-and-existing-routes-intact` |
| `task-2.yml` | GET /ping responds pong while /health stays intact | Service ping | `@service-ping-ping-answers-pong-while-health-stays-intact` |
| `task-33.yml` | GET /e2e-6815 returns the value 6815 while /health stays intact | Service e2e-6815 | `@service-e2e-6815-e2e-endpoint-preserves-health-and-status` |
| `task-39.yml` | GET /ui-7910 returns the value 7910 while /health stays intact | Service ui-7910 | `@service-ui-7910-ui-7910-route-and-neighboring-paths` |
| `task-4.yml` | GET /hello returns a greeting while /health and /ping stay intact | Service hello | `@service-hello-greeting-routes-preserve-existing-endpoints` |
| `task-41.yml` | GET /ui-4564 returns the value 4564 while /health and the other routes stay intact | Service ui-4564 | `@service-ui-4564-new-ui-route-keeps-neighbours-intact` |
| `task-43-1.yml` | GET /ui-8490 returns 200 with JSON {"value": 8490} | Service ui-8490 | `@service-ui-8490-get-endpoint-returns-value` |
| `task-43-2.yml` | /health remains unchanged and healthy | Service health | `@service-health-health-endpoint-remains-healthy` |
| `task-45-1.yml` | GET /uptime returns 200 with a non-negative numeric uptime_seconds | Service uptime | `@service-uptime-uptime-returns-non-negative-numeric-seconds` |
| `task-45-2.yml` | uptime_seconds grows between two calls made about a second apart | Service uptime | `@service-uptime-uptime-grows-between-calls` |
| `task-45-3.yml` | Health and other pre-existing endpoints keep working alongside /uptime | Service health | `@service-health-health-and-neighboring-endpoints-still-work` |
| `task-46-1.yml` | GET /time returns 200 with a JSON body carrying an ISO 8601 UTC timestamp under the key 'time' | Service time | `@service-time-get-time-returns-utc-time` |
| `task-46-2.yml` | GET /health keeps working alongside the new /time endpoint | Service time | `@service-time-time-and-health-endpoints-both-respond` |
| `task-50-1.yml` | GET /date returns 200 with JSON containing today's UTC date as YYYY-MM-DD | Service date | `@service-date-get-date-returns-today-s-utc-date` |
| `task-50-2.yml` | Existing GET /health endpoint keeps working | Service health | `@service-health-existing-health-endpoint-still-succeeds` |
| `task-52-1.yml` | GET /weekday returns 200 with JSON whose weekday is a full English day name matching today's UTC day | Service weekday | `@service-weekday-weekday-returns-today-s-english-day-name` |
| `task-52-2.yml` | GET /health keeps working alongside the new /weekday endpoint | Service health | `@service-health-health-and-weekday-endpoints-both-respond` |
| `task-6.yml` | GET /status reports service status while /health stays intact | Service status | `@service-status-service-status-remains-intact` |

## Features

| Feature | File | Scenarios | Faults |
|---|---|---|---|
| Service health | `.factory/features/service-health.feature` | 5 | 0 |
| Service ready | `.factory/features/service-ready.feature` | 1 | 0 |
| Service live | `.factory/features/service-live.feature` | 1 | 0 |
| Service info | `.factory/features/service-info.feature` | 1 | 0 |
| Service e2e-5605 | `.factory/features/service-e2e-5605.feature` | 1 | 0 |
| Service ping | `.factory/features/service-ping.feature` | 1 | 0 |
| Service e2e-6815 | `.factory/features/service-e2e-6815.feature` | 1 | 0 |
| Service ui-7910 | `.factory/features/service-ui-7910.feature` | 1 | 0 |
| Service hello | `.factory/features/service-hello.feature` | 1 | 0 |
| Service ui-4564 | `.factory/features/service-ui-4564.feature` | 1 | 0 |
| Service ui-8490 | `.factory/features/service-ui-8490.feature` | 1 | 0 |
| Service uptime | `.factory/features/service-uptime.feature` | 2 | 0 |
| Service time | `.factory/features/service-time.feature` | 2 | 0 |
| Service date | `.factory/features/service-date.feature` | 1 | 0 |
| Service weekday | `.factory/features/service-weekday.feature` | 1 | 0 |
| Service status | `.factory/features/service-status.feature` | 1 | 0 |

## Not carried over

Every YAML check is in a `Then` step.

## Checks, side by side

Each YAML file's checks next to its scenario's `Then` steps, to review that no check got weaker.

### `000-health.yml` → `@service-health-the-service-reports-healthy`

YAML checks:

- GET /health returns ok (GET /health): `status: 200`
- GET /health returns ok (GET /health): `json: {"equals": {"status": "ok"}}`

Then steps:

- Then the response status is 200
- And the response JSON includes:

### `task-10.yml` → `@service-ready-readiness-endpoint-reports-ready-while-health-stays-intact`

YAML checks:

- GET /ready returns 200 with JSON {"ready": true} (GET /ready): `status: 200`
- GET /ready returns 200 with JSON {"ready": true} (GET /ready): `headers: {"content-type": "application/json"}`
- GET /ready returns 200 with JSON {"ready": true} (GET /ready): `body_contains: "ready"`
- GET /ready returns 200 with JSON {"ready": true} (GET /ready): `json: {"has": ["ready"], "equals": {"ready": true}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /ready is still 404 (GET /ready/extra): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"ready\""
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON includes:
- Then the response status is 404

### `task-12.yml` → `@service-live-live-liveness-and-health-remain-intact`

YAML checks:

- GET /live returns 200 with JSON {"alive": true} (GET /live): `status: 200`
- GET /live returns 200 with JSON {"alive": true} (GET /live): `headers: {"content-type": "application/json"}`
- GET /live returns 200 with JSON {"alive": true} (GET /live): `body_contains: "alive"`
- GET /live returns 200 with JSON {"alive": true} (GET /live): `json: {"has": ["alive"], "equals": {"alive": true}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /live is still 404 (GET /live/extra): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"alive\""
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON includes:
- Then the response status is 404

### `task-14.yml` → `@service-info-service-info-is-reported-health-unchanged`

YAML checks:

- GET /info returns 200 with JSON {"name": "task-tracker", "version": "0.1.0"} (GET /info): `status: 200`
- GET /info returns 200 with JSON {"name": "task-tracker", "version": "0.1.0"} (GET /info): `headers: {"content-type": "application/json"}`
- GET /info returns 200 with JSON {"name": "task-tracker", "version": "0.1.0"} (GET /info): `body_contains: "version"`
- GET /info returns 200 with JSON {"name": "task-tracker", "version": "0.1.0"} (GET /info): `json: {"has": ["name", "version"], "equals": {"name": "task-tracker", "version": "0.1.0"}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /info is still 404 (GET /info/extra): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"version\""
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 404

### `task-18.yml` → `@service-e2e-5605-new-endpoint-and-existing-routes-intact`

YAML checks:

- GET /e2e-5605 returns 200 with JSON {"value": 5605} (GET /e2e-5605): `status: 200`
- GET /e2e-5605 returns 200 with JSON {"value": 5605} (GET /e2e-5605): `headers: {"content-type": "application/json"}`
- GET /e2e-5605 returns 200 with JSON {"value": 5605} (GET /e2e-5605): `json: {"has": ["value"], "equals": {"value": 5605}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `status: 200`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `headers: {"content-type": "application/json"}`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /e2e-5605 is still 404 (GET /e2e-5605/extra): `status: 404`
- A path that merely starts with /status is still 404 (GET /status/extra): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON has the key "value"
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 404
- Then the response status is 404

### `task-2.yml` → `@service-ping-ping-answers-pong-while-health-stays-intact`

YAML checks:

- GET /ping returns 200 with {"ping": "pong"} (GET /ping): `status: 200`
- GET /ping returns 200 with {"ping": "pong"} (GET /ping): `headers: {"content-type": "application/json"}`
- GET /ping returns 200 with {"ping": "pong"} (GET /ping): `body_contains: "ping"`
- GET /ping returns 200 with {"ping": "pong"} (GET /ping): `json: {"has": ["ping"], "equals": {"ping": "pong"}}`
- /health still reports ok (GET /health): `status: 200`
- /health still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- An unknown path is still 404 (GET /ping/nope): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"ping\""
- And the response JSON has the key "ping"
- And the response JSON equals:
- Then the response status is 200
- And the response JSON equals:
- Then the response status is 404

### `task-33.yml` → `@service-e2e-6815-e2e-endpoint-preserves-health-and-status`

YAML checks:

- GET /e2e-6815 returns 200 with JSON {"value": 6815} (GET /e2e-6815): `status: 200`
- GET /e2e-6815 returns 200 with JSON {"value": 6815} (GET /e2e-6815): `headers: {"content-type": "application/json"}`
- GET /e2e-6815 returns 200 with JSON {"value": 6815} (GET /e2e-6815): `body_contains: "value"`
- GET /e2e-6815 returns 200 with JSON {"value": 6815} (GET /e2e-6815): `json: {"has": ["value"], "equals": {"value": 6815}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `status: 200`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `headers: {"content-type": "application/json"}`
- GET /status still returns 200 with JSON {"status": "ok"} (GET /status): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /e2e-6815 is still 404 (GET /e2e-6815/extra): `status: 404`
- The value is not reachable under a neighbouring e2e route (GET /e2e-6815x): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"value\""
- And the response JSON has the key "value"
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 404
- Then the response status is 404

### `task-39.yml` → `@service-ui-7910-ui-7910-route-and-neighboring-paths`

YAML checks:

- GET /ui-7910 returns 200 with JSON {"value": 7910} (GET /ui-7910): `status: 200`
- GET /ui-7910 returns 200 with JSON {"value": 7910} (GET /ui-7910): `headers: {"content-type": "application/json"}`
- GET /ui-7910 returns 200 with JSON {"value": 7910} (GET /ui-7910): `body_contains: "value"`
- GET /ui-7910 returns 200 with JSON {"value": 7910} (GET /ui-7910): `json: {"has": ["value"], "equals": {"value": 7910}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `body_contains: "status"`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /ui-7910 is still 404 (GET /ui-7910/extra): `status: 404`
- A neighbouring path is still 404 (GET /ui-7910x): `status: 404`
- The route is GET-only and rejects a non-GET method (POST /ui-7910): `status: 501`
- The 7910 value is served under its own route, not under a different value route (GET /ui-7911): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"value\""
- And the response JSON has the key "value"
- And the response JSON includes:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"status\""
- And the response JSON equals:
- Then the response status is 404
- Then the response status is 404
- Then the response status is 501
- Then the response status is 404

### `task-4.yml` → `@service-hello-greeting-routes-preserve-existing-endpoints`

YAML checks:

- GET /hello returns 200 with JSON {"message": "hello"} (GET /hello): `status: 200`
- GET /hello returns 200 with JSON {"message": "hello"} (GET /hello): `headers: {"content-type": "application/json"}`
- GET /hello returns 200 with JSON {"message": "hello"} (GET /hello): `body_contains: "message"`
- GET /hello returns 200 with JSON {"message": "hello"} (GET /hello): `json: {"has": ["message"], "equals": {"message": "hello"}}`
- The existing /health endpoint still reports ok (GET /health): `status: 200`
- The existing /health endpoint still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- The existing /ping endpoint still answers pong (GET /ping): `status: 200`
- The existing /ping endpoint still answers pong (GET /ping): `json: {"equals": {"ping": "pong"}}`
- A path that merely starts with /hello is still 404 (GET /hello/world): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"message\""
- And the response JSON has the key "message"
- And the response JSON includes:
- Then the response status is 200
- And the response JSON includes:
- Then the response status is 200
- And the response JSON includes:
- Then the response status is 404

### `task-41.yml` → `@service-ui-4564-new-ui-route-keeps-neighbours-intact`

YAML checks:

- GET /ui-4564 returns 200 with JSON {"value": 4564} (GET /ui-4564): `status: 200`
- GET /ui-4564 returns 200 with JSON {"value": 4564} (GET /ui-4564): `headers: {"content-type": "application/json"}`
- GET /ui-4564 returns 200 with JSON {"value": 4564} (GET /ui-4564): `body_contains: "value"`
- GET /ui-4564 returns 200 with JSON {"value": 4564} (GET /ui-4564): `json: {"has": ["value"], "equals": {"value": 4564}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `headers: {"content-type": "application/json"}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- The neighbouring /ui-7910 route still answers with its own value (GET /ui-7910): `status: 200`
- The neighbouring /ui-7910 route still answers with its own value (GET /ui-7910): `headers: {"content-type": "application/json"}`
- The neighbouring /ui-7910 route still answers with its own value (GET /ui-7910): `json: {"equals": {"value": 7910}}`
- A path that merely starts with /ui-4564 is still 404 (GET /ui-4564/extra): `status: 404`
- Off-by-one neighbour /ui-4564x is still 404 (no prefix matching) (GET /ui-4564x): `status: 404`
- A neighbouring value route /ui-4565 does not exist (GET /ui-4565): `status: 404`
- The new route is GET-only and rejects a non-GET method (POST /ui-4564): `status: 501`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"value\""
- And the response JSON has the key "value"
- And the response JSON equals:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 404
- Then the response status is 404
- Then the response status is 404
- Then the response status is 501

### `task-43-1.yml` → `@service-ui-8490-get-endpoint-returns-value`

YAML checks:

- Request the new endpoint (GET /ui-8490): `status: 200`
- Request the new endpoint (GET /ui-8490): `json: {"equals": {"value": 8490}}`

Then steps:

- Then the response status is 200
- And the response JSON equals:

### `task-43-2.yml` → `@service-health-health-endpoint-remains-healthy`

YAML checks:

- Probe the existing health endpoint (GET /health): `status: 200`

Then steps:

- Then the response status is 200

### `task-45-1.yml` → `@service-uptime-uptime-returns-non-negative-numeric-seconds`

YAML checks:

- Call the uptime endpoint (GET /uptime): `status: 200`
- Call the uptime endpoint (GET /uptime): `headers: {"content-type": "application/json"}`
- Call the uptime endpoint (GET /uptime): `body_contains: uptime_seconds`
- Call the uptime endpoint (GET /uptime): `json: {"has": ["uptime_seconds"]}`
- uptime_seconds is a non-negative number (custom): `exit: 0`
- uptime_seconds is a non-negative number (custom): `stdout_contains: uptime ok`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "uptime_seconds"
- And the response JSON has the key "uptime_seconds"
- And the uptime in the answer is a number, not a boolean, and is at least 0

### `task-45-2.yml` → `@service-uptime-uptime-grows-between-calls`

YAML checks:

- First uptime call (GET /uptime): `status: 200`
- First uptime call (GET /uptime): `json: {"has": ["uptime_seconds"]}`
- Wait about a second in the app container so uptime has to advance (custom): `exit: 0`
- Second uptime call after the pause (GET /uptime): `status: 200`
- Second uptime call after the pause (GET /uptime): `json: {"has": ["uptime_seconds"]}`
- The second reading is strictly greater than the first (custom): `exit: 0`
- The second reading is strictly greater than the first (custom): `stdout_contains: uptime grew`

Then steps:

- Then the response status is 200
- And the response JSON has the key "uptime_seconds"
- Then the response status is 200
- And the response JSON has the key "uptime_seconds"
- Then the uptime in the first answer is a number of at least 0
- And the uptime in the second answer is a number of at least 0
- And the uptime in the second answer is strictly greater than the uptime in the first answer

### `task-45-3.yml` → `@service-health-health-and-neighboring-endpoints-still-work`

YAML checks:

- Health check still responds (GET /health): `status: 200`
- Health check still responds (GET /health): `headers: {"content-type": "application/json"}`
- Health check still responds (GET /health): `json: {"equals": {"status": "ok"}}`
- Uptime endpoint available on the same running app (GET /uptime): `status: 200`
- Uptime endpoint available on the same running app (GET /uptime): `body_contains: uptime_seconds`
- Uptime endpoint available on the same running app (GET /uptime): `json: {"has": ["uptime_seconds"]}`
- The neighbouring /ping route still answers with its own payload (GET /ping): `status: 200`
- The neighbouring /ping route still answers with its own payload (GET /ping): `json: {"equals": {"ping": "pong"}}`
- The neighbouring /info route still answers with its own payload (GET /info): `status: 200`
- The neighbouring /info route still answers with its own payload (GET /info): `json: {"has": ["name", "version"]}`
- An unknown path is still a 404, so /uptime did not swallow the fallback (GET /uptime-not-a-route): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response JSON equals:
- Then the response status is 200
- And the response body contains "uptime_seconds"
- And the response JSON has the key "uptime_seconds"
- Then the response status is 200
- And the response JSON equals:
- Then the response status is 200
- And the response JSON has the key "name"
- And the response JSON has the key "version"
- Then the response status is 404

### `task-46-1.yml` → `@service-time-get-time-returns-utc-time`

YAML checks:

- Request /time from the running app (GET /time): `status: 200`
- Request /time from the running app (GET /time): `headers: {"content-type": "application/json"}`
- Request /time from the running app (GET /time): `body_contains: time`
- Request /time from the running app (GET /time): `json: {"has": ["time"]}`
- The reported time parses as an ISO 8601 UTC timestamp (custom): `exit: 0`
- The reported time parses as an ISO 8601 UTC timestamp (custom): `stdout_contains: ok `

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "time"
- And the response JSON has the key "time"
- And the time in the answer is an ISO 8601 UTC timestamp

### `task-46-2.yml` → `@service-time-time-and-health-endpoints-both-respond`

YAML checks:

- New /time endpoint responds (GET /time): `status: 200`
- New /time endpoint responds (GET /time): `json: {"has": ["time"]}`
- Existing /health endpoint still responds (GET /health): `status: 200`

Then steps:

- Then the response status is 200
- And the response JSON has the key "time"
- Then the response status is 200

### `task-50-1.yml` → `@service-date-get-date-returns-today-s-utc-date`

YAML checks:

- Request /date and check status and shape (GET /date): `status: 200`
- Request /date and check status and shape (GET /date): `json: {"has": ["date"]}`
- The date is YYYY-MM-DD and is today's UTC date (custom): `exit: 0`
- The date is YYYY-MM-DD and is today's UTC date (custom): `stdout_contains: date ok`

Then steps:

- Then the response status is 200
- And the response JSON has the key "date"
- And the date in the answer is formatted as "YYYY-MM-DD"
- And the date in the answer is today's UTC date, allowing for a "5" minute midnight rollover

### `task-50-2.yml` → `@service-health-existing-health-endpoint-still-succeeds`

YAML checks:

- Request /health and check it still succeeds (GET /health): `status: 200`

Then steps:

- Then the response status is 200

### `task-52-1.yml` → `@service-weekday-weekday-returns-today-s-english-day-name`

YAML checks:

- Fetch /weekday and validate status and payload shape (GET /weekday): `status: 200`
- Fetch /weekday and validate status and payload shape (GET /weekday): `json: {"has": ["weekday"]}`
- Assert the weekday is a full English day name equal to today's UTC day (custom): `exit: 0`
- Assert the weekday is a full English day name equal to today's UTC day (custom): `stdout_contains: weekday ok:`
- Confirm consecutive calls report the same weekday (no flicker across refreshes) (GET /weekday): `status: 200`
- Confirm consecutive calls report the same weekday (no flicker across refreshes) (GET /weekday): `json: {"equals": {"weekday": "${steps.first.response.json.weekday}"}}`

Then steps:

- Then the response status is 200
- And the response JSON has the key "weekday"
- And the "weekday" value in the answer is a full English day name matching today's UTC day, allowing for a midnight rollover
- Then the response status is 200
- And the response JSON includes:

### `task-52-2.yml` → `@service-health-health-and-weekday-endpoints-both-respond`

YAML checks:

- Health probe still returns 200 (GET /health): `status: 200`
- Health probe still returns 200 (GET /health): `json: {"has": ["status"], "equals": {"status": "ok"}}`
- Weekday endpoint is served on the same app (GET /weekday): `status: 200`
- Weekday endpoint is served on the same app (GET /weekday): `json: {"has": ["weekday"]}`

Then steps:

- Then the response status is 200
- And the response JSON has the key "status"
- And the response JSON includes:
- Then the response status is 200
- And the response JSON has the key "weekday"

### `task-6.yml` → `@service-status-service-status-remains-intact`

YAML checks:

- GET /status returns 200 with JSON {"status": "ok"} (GET /status): `status: 200`
- GET /status returns 200 with JSON {"status": "ok"} (GET /status): `headers: {"content-type": "application/json"}`
- GET /status returns 200 with JSON {"status": "ok"} (GET /status): `body_contains: "status"`
- GET /status returns 200 with JSON {"status": "ok"} (GET /status): `json: {"has": ["status"], "equals": {"status": "ok"}}`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `status: 200`
- The existing /health endpoint is unchanged and still reports ok (GET /health): `json: {"equals": {"status": "ok"}}`
- A path that merely starts with /status is still 404 (GET /status/extra): `status: 404`

Then steps:

- Then the response status is 200
- And the response header "content-type" is exactly "application/json"
- And the response body contains "\"status\""
- And the response JSON has the key "status"
- And the response JSON includes:
- Then the response status is 200
- And the response JSON equals:
- Then the response status is 404

## Fixed by hand after the run

The tool's run left no faults: the output check and `bddgen` passed. Run
locally against the host-started apps through the Gherkin phase, 26 of 28
scenarios passed. Two step files read the response wrongly; neither change alters
what a `Then` checks:

- `service-info-service-info-is-reported-health-unchanged.ts`: the doc string
  arrives as a string, so `the response JSON includes:` and `the response JSON
  equals:` now parse it (`JSON.parse(expected)`) before `toMatchObject`.
- `service-status-service-status-remains-intact.ts`: the `When` stores the body
  as `ctx.responseText`, but three `Then` steps read the unset
  `ctx.responseBody`. They now parse `ctx.responseText`; `the response JSON
  equals:` uses `toMatchObject`, the YAML's subset match.

After the fixes, 28 of 28 passed (22 converted, 6 existing).

One more fix: stage A returned `task-2.yml`'s scenario with no name, so it was
tagged `@service-ping-scenario`. It is now named "Ping answers pong while health
stays intact", with the tag `@service-ping-ping-answers-pong-while-health-stays-intact`
and its step file renamed to match. The tool now sends a nameless scenario back
for a correction.
