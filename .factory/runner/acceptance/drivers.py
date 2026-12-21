"""Scenario drivers: execute one step against the running app, record its result.

A step names exactly one driver (http/cli/browser/custom/library) plus an
optional `expect`. The result of a step with an `id` is stored so later steps can
interpolate it (see checks.interpolate). A scenario stops at the first failed step.
"""

from __future__ import annotations

import logging
import os
import shlex
import time

import httpx

from . import checks
from .contract import DRIVER_KEYS, Scenario, ScenarioResult, Step, StepResult

log = logging.getLogger("acceptance.drivers")

_DRIVER_KEYS = DRIVER_KEYS  # compatibility alias; vocabulary lives in contract.py


def run_scenario(scenario: Scenario, rt, artifacts) -> ScenarioResult:
    steps_ctx = {}          # id -> recorded result, for interpolation
    results: list[StepResult] = []
    ok_all = True
    for i, step in enumerate(scenario["steps"]):
        name = step.get("name") or step.get("id") or step.get("dsl") or f"step{i + 1}"
        try:
            record, failures = _run_step(step, rt, steps_ctx, artifacts)
        except Exception as exc:    # noqa: BLE001 - a step error is a failure, not a crash
            record, failures = {}, [f"error: {exc}"]
        if step.get("id"):
            steps_ctx[step["id"]] = record
        ok = not failures
        ok_all &= ok
        results.append({
            "id": step.get("id"), "name": name, "ok": ok,
            "failures": failures, "screenshots": record.get("screenshots", []),
        })
        if not ok:
            break               # fail fast within a scenario
    return {
        "scenario": scenario.get("scenario"), "file": scenario.get("_file"),
        "ok": ok_all, "steps": results,
    }


def _run_step(step: Step, rt, steps_ctx, artifacts):
    if "dsl" in step:
        return _run_dsl(step, rt, steps_ctx, artifacts)
    for key in _DRIVER_KEYS:
        if key in step:
            spec = checks.interpolate(step[key], steps_ctx)
            expect = checks.interpolate(step.get("expect", {}), steps_ctx)
            return _run_driver(_DRIVERS[key], spec, expect, rt, artifacts, step.get("retry"))
    raise ValueError("step declares no driver (one of http/cli/browser/custom/library) or a `dsl` verb")


def _run_driver(driver_fn, spec, expect, rt, artifacts, retry):
    """Invoke a driver, polling until its expectations hold or the retry budget is
    spent. `retry` is `{attempts, delay}` (attempts defaults to 1 — no retry).

    This is the async/eventual-consistency guard (G4): some behaviour settles a beat
    after the request returns — a read after a write, a queued job, a cache that
    updates late — so a one-shot check fails spuriously and loops the task for
    nothing. It only ever waits for the EXPECTED state to appear: a genuinely-wrong
    result just exhausts the budget and still fails, so retry costs latency on real
    failures, never a false pass. It re-invokes the driver (re-issues the request /
    re-runs the command), so it is sound ONLY on read/idempotent steps — authors put
    `retry` on the assertion, never on a mutating action. (The browser driver already
    auto-waits, so `retry` is for http/cli.)"""
    attempts = max(1, int((retry or {}).get("attempts", 1)))
    delay = float((retry or {}).get("delay", 0.5))
    record, failures = driver_fn(spec, expect, rt, artifacts)
    tries = 1
    while failures and tries < attempts:
        time.sleep(delay)
        tries += 1
        record, failures = driver_fn(spec, expect, rt, artifacts)
    return record, failures


def _run_dsl(step: Step, rt, steps_ctx, artifacts):
    """Expand a `dsl: "<verb>"` step against the repo's bindings (ADR 0018) and run it.

    A binding is either a single driver step or a `steps:` list (a macro); the
    single form is just the one-element case. Sub-steps run in order, fail-fast; a
    sub-step `id` is visible to later sub-steps in the same verb; the scenario
    step's own `expect` merges onto the LAST sub-step (it asserts the verb's
    outcome); the verb's result (for `${steps.<id>...}`) is the last sub-step's
    record. The verb's params are exposed to the binding as `${with.<name>}`."""
    verb = step["dsl"]
    binding = ((getattr(rt, "dsl", None) or {}).get("verbs") or {}).get(verb)
    if binding is None:
        raise ValueError(f"unknown DSL verb {verb!r}: define it in .factory/dsl.yml")
    sub_steps = binding["steps"] if isinstance(binding.get("steps"), list) else [binding]
    with_params = checks.interpolate(step.get("with") or {}, steps_ctx)
    local_ctx = dict(steps_ctx)              # sub-steps see prior scenario steps + each other
    record, failures = {}, []
    for i, sub in enumerate(sub_steps):
        key = next((k for k in _DRIVER_KEYS if k in sub), None)
        if key is None:
            raise ValueError(f"DSL verb {verb!r} step {i + 1} binds no driver "
                             f"(one of {', '.join(_DRIVER_KEYS)})")
        spec = checks.interpolate(sub[key], local_ctx, with_params)
        expect = checks.interpolate(sub.get("expect") or {}, local_ctx, with_params)
        retry = sub.get("retry")
        if i == len(sub_steps) - 1:          # the scenario step asserts the verb's outcome
            expect = {**expect, **checks.interpolate(step.get("expect") or {}, local_ctx, with_params)}
            if step.get("retry") is not None:
                retry = step["retry"]
        record, failures = _run_driver(_DRIVERS[key], spec, expect, rt, artifacts, retry)
        if sub.get("id"):
            local_ctx[sub["id"]] = record
        if failures:
            break                            # fail-fast within the verb
    return record, failures


# --- http --------------------------------------------------------------------

def _http(spec, expect, rt, artifacts):
    base = (rt.base_url or "").rstrip("/")
    url = base + "/" + str(spec.get("path", "")).lstrip("/")
    resp = httpx.request(
        str(spec.get("method", "GET")).upper(), url,
        headers=spec.get("headers"), json=spec.get("json"),
        params=spec.get("params"), timeout=spec.get("timeout", 30),
    )
    try:
        body = resp.json()
    except Exception:           # noqa: BLE001 - non-JSON body is fine
        body = None
    record = {"response": {
        "status": resp.status_code, "headers": dict(resp.headers),
        "json": body, "text": resp.text,
    }}
    ctx = {"status": resp.status_code, "headers": dict(resp.headers),
           "json": body, "text": resp.text, "_rt": rt}
    return record, checks.check_expect(expect, ctx)


# --- cli / custom / library (run a command in the container) -----------------

def _exec(spec, expect, rt, artifacts):
    cmd = spec.get("run")
    if not cmd and spec.get("args") is not None:
        cmd = " ".join(shlex.quote(str(a)) for a in spec["args"])
    if not cmd:
        raise ValueError("step needs 'run' (string) or 'args' (list)")
    res = rt.exec(cmd)
    ctx = {"exit": res["exit"], "stdout": res["stdout"], "stderr": res["stderr"], "_rt": rt}
    return {"result": ctx}, checks.check_expect(expect, ctx)


# --- browser (Playwright) ----------------------------------------------------

def _browser(spec, expect, rt, artifacts, *, playwright_factory=None):
    # ponytail: Playwright runs in-process in the factory's acceptance run, so the
    # factory host needs chromium (`playwright install chromium`) for browser
    # scenarios. Stage-2 hermetic option: run in mcr.microsoft.com/playwright via
    # launch-server + connect() on a shared Docker network. Deferred.
    if playwright_factory is None:
        try:
            from playwright.sync_api import sync_playwright
        except ImportError:
            return {}, ["playwright not installed; run `playwright install chromium`"]
        playwright_factory = sync_playwright

    base = (rt.base_url or "").rstrip("/")
    shots = []
    status = None
    with playwright_factory() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        # Size the viewport before anything loads, so a breakpoint-specific scenario
        # (a mobile menu "under 720px") actually renders at that width. Without this
        # the page uses Playwright's default desktop size and asserts the wrong layout.
        vp = spec.get("viewport")
        if vp:
            page.set_viewport_size({"width": int(vp["width"]), "height": int(vp["height"])})
        # Collect error-level console messages + uncaught page exceptions so a
        # scenario can assert `console_errors: 0`. An SPA that boots with a JS error
        # often still returns 200 and renders <app-root>, so this catches what the
        # status/visibility checks miss. Registered before goto to catch load-time.
        console_errors = []
        page.on("console",
                lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: console_errors.append(str(e)))
        try:
            if spec.get("goto") is not None:
                # networkidle, not the default 'load': an SPA (Angular/React/…)
                # paints after its JS bundle executes, so 'load' fires on a blank
                # page. Waiting for the network to settle gives it time to render
                # before we screenshot/assert.
                resp = page.goto(base + "/" + str(spec["goto"]).lstrip("/"),
                                 wait_until="networkidle")
                # Expose the navigation response status (index.html for an SPA) so a
                # browser step can assert `status: 200` like an http step. None when
                # the goto yields no response (e.g. a same-document route change).
                if resp is not None:
                    status = resp.status
            for item in (spec.get("fill") or []):
                page.fill(item["selector"], str(item["value"]))
            if spec.get("click"):
                page.click(spec["click"])
            if spec.get("wait_for"):
                page.wait_for_selector(spec["wait_for"])
            if "screenshot" in spec:
                shots.append(_screenshot(page, spec["screenshot"], artifacts))
            ctx = {"page": page, "url": page.url, "status": status,
                   "console_errors": console_errors, "_rt": rt}
            failures = checks.check_expect(expect, ctx)
        finally:
            browser.close()
    return {"screenshots": shots}, failures


def _screenshot(page, spec, artifacts):
    outdir = os.path.join(artifacts, "screenshots")
    os.makedirs(outdir, exist_ok=True)
    if isinstance(spec, str):
        name, full, selector = spec, False, None
    else:
        name = spec.get("name", "screenshot.png")
        full = bool(spec.get("full_page"))
        selector = spec.get("selector")
    path = os.path.join(outdir, name)
    if selector:
        page.locator(selector).first.screenshot(path=path)
    else:
        page.screenshot(path=path, full_page=full)
    return os.path.relpath(path, artifacts)


_DRIVERS = {
    "http": _http,
    "cli": _exec,
    "custom": _exec,
    "library": _exec,
    "browser": _browser,
}
