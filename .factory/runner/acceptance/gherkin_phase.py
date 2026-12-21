"""The Gherkin phase of the vendored runner (ADR 0027): run the repo's feature
files with playwright-bdd against the app the runner started.

For a repo whose runtime.yml sets `acceptance.format: gherkin` and that has
`.factory/features/*.feature`. It runs on the CI host, not in the app container:
Playwright needs a browser and OS packages, and the app's ports are published to
the host. In `.factory/e2e/` (the vendored kit) it runs, each with a timeout:

    npm ci
    npx playwright install --with-deps chromium   # retried once, then without --with-deps
    npx bddgen
    npx playwright test       # APP_BASE_URL = acceptance.base_url or rt.base_url,
                              # APP_BASE_URL_<NAME> for each acceptance.base_urls entry

The JSON reporter writes `playwright-report.json` into the artifacts folder, and
each scenario in it becomes one ScenarioResult. A skipped scenario counts as
failed (ADR 0027). A stage that fails before any result exists is one failed
result named for that stage. This module never raises: failures are results.

The browser install depends on the CI host's apt sources: one third-party source
answering 403 made it fail with no change to the code (e2e-run-1). So it tries
`--with-deps` twice, 20 seconds apart, then installs only the browser, without
system packages, and logs a warning. The tests then decide whether the browser
works. The stage fails only when the last attempt fails.
"""

from __future__ import annotations

import glob
import json
import logging
import os
import re
import shutil
import subprocess
import time
from dataclasses import dataclass
from typing import Callable, Optional

from .contract import (GherkinScenarioResult, ScenarioResult, StepResult, acceptance_base_url,
                       acceptance_base_urls)

log = logging.getLogger("acceptance.gherkin")

E2E_DIR = os.path.join(".factory", "e2e")
FEATURES_DIR = os.path.join(".factory", "features")
REPORT_NAME = "playwright-report.json"

NPM_CI_TIMEOUT = 600.0
BROWSER_TIMEOUT = 600.0
BDDGEN_TIMEOUT = 120.0
TESTS_TIMEOUT = 1200.0
BROWSER_RETRY_DELAY = 20.0  # seconds before the second `--with-deps` attempt
_OUTPUT_LIMIT = 4000  # characters of a stage's output kept in one failure

SKIPPED_MESSAGE = "skipped (counts as failed, ADR 0027)"
_FAILED_STATUSES = {"failed", "timedOut", "interrupted"}
_ANSI = re.compile(r"\x1b\[[0-9;]*[A-Za-z]")


@dataclass(frozen=True)
class ProcessResult:
    returncode: int
    output: str  # stdout and stderr together


# run(args, cwd, timeout, env) -> ProcessResult; raises subprocess.TimeoutExpired
# on a timeout and OSError when the program can't start.
ProcessRunner = Callable[[list[str], str, float, dict], ProcessResult]


def run_process(args: list[str], cwd: str, timeout: float, env: dict) -> ProcessResult:
    # UTF-8 with replacement, as runtime._run: npm and Playwright print glyphs
    # that the Windows code page can't decode.
    completed = subprocess.run(args, cwd=cwd, env=env, capture_output=True,
                               encoding="utf-8", errors="replace", timeout=timeout)
    return ProcessResult(completed.returncode,
                         ((completed.stdout or "") + (completed.stderr or "")).strip())


def has_features(workspace) -> bool:
    """True when the workspace has at least one `.factory/features/*.feature`."""
    return bool(glob.glob(os.path.join(workspace, FEATURES_DIR, "*.feature")))


def base_url(rt, rt_spec) -> Optional[str]:
    """`acceptance.base_url`, else the runtime's inferred base URL (may be None)."""
    return acceptance_base_url(rt_spec) or getattr(rt, "base_url", None)


def run(rt, rt_spec, workspace, artifacts, *, runner: ProcessRunner = run_process,
        which: Callable[[str], Optional[str]] = shutil.which,
        sleep: Callable[[float], None] = time.sleep) -> list[ScenarioResult]:
    """Run the Gherkin tests in `<workspace>/.factory/e2e` and return their results."""
    try:
        return _run(rt, rt_spec, os.path.abspath(workspace), os.path.abspath(artifacts),
                    runner, which, sleep)
    except Exception as exc:  # noqa: BLE001 - a crash here is a failed acceptance, not a crash
        log.error("gherkin phase failed to run: %s", exc)
        return [_stage_failure("gherkin phase", f"could not run: {exc}")]


def _run(rt, rt_spec, workspace, artifacts, runner, which, sleep) -> list[ScenarioResult]:
    e2e_dir = os.path.join(workspace, E2E_DIR)
    if not os.path.isfile(os.path.join(e2e_dir, "package.json")):
        return [_stage_failure("gherkin phase",
                               f"the E2E kit is missing: no {E2E_DIR}/package.json")]
    npm, npx = which("npm"), which("npx")
    if not npm or not npx:
        return [_stage_failure("gherkin phase",
                               "npm and npx must be on the PATH to run the Gherkin tests")]

    os.makedirs(artifacts, exist_ok=True)
    report_path = os.path.join(artifacts, REPORT_NAME)
    if os.path.exists(report_path):
        os.remove(report_path)
    env = dict(os.environ)
    env["PLAYWRIGHT_JSON_OUTPUT_NAME"] = report_path
    env.setdefault("FORCE_COLOR", "0")
    url = base_url(rt, rt_spec)
    if url:
        env["APP_BASE_URL"] = url
    log.info("gherkin phase: APP_BASE_URL=%s", url or "(kit default)")
    for variable, named_url in acceptance_base_urls(rt_spec).items():
        env[variable] = named_url
        log.info("gherkin phase: %s=%s", variable, named_url)

    failure = (_run_stage("npm ci", [npm, "ci", "--no-audit", "--no-fund"], NPM_CI_TIMEOUT,
                          e2e_dir, env, runner)
               or _install_browser(npx, e2e_dir, env, runner, sleep)
               or _run_stage("bddgen", [npx, "bddgen"], BDDGEN_TIMEOUT, e2e_dir, env, runner))
    if failure:
        return [failure]

    name, timeout = "playwright test", TESTS_TIMEOUT
    args = [npx, "playwright", "test", "--reporter=list,json"]
    try:
        result = _exec(name, args, timeout, e2e_dir, env, runner, echo=True)
    except subprocess.TimeoutExpired:
        return [_stage_failure(name, f"timed out after {timeout:.0f}s")]
    except OSError as exc:
        return [_stage_failure(name, f"could not start: {exc}")]

    results = read_report(report_path)
    if results is None:
        return [_stage_failure(name, f"exit {result.returncode}, no readable {REPORT_NAME}: "
                                     f"{_clip(result.output)}")]
    report_errors = _report_errors(report_path)
    if result.returncode != 0 and all(r["ok"] for r in results):
        detail = "; ".join(report_errors) or _clip(result.output)
        results.append(_stage_failure(name, f"exit {result.returncode}: {detail}"))
    elif not results:
        results.append(_stage_failure(name, "no scenarios ran"
                                      + (f": {'; '.join(report_errors)}" if report_errors else "")))
    return results


def _exec(name, args, timeout, cwd, env, runner, echo=False) -> ProcessResult:
    log.info("gherkin phase: %s", name)
    result = runner(args, cwd, timeout, env)
    if echo and result.output:
        print(result.output, flush=True)
    return result


def _run_stage(name, args, timeout, cwd, env, runner) -> Optional[ScenarioResult]:
    """Run one setup stage; a failed result naming it, or None when it exits 0."""
    try:
        result = _exec(name, args, timeout, cwd, env, runner)
    except subprocess.TimeoutExpired:
        return _stage_failure(name, f"timed out after {timeout:.0f}s")
    except OSError as exc:
        return _stage_failure(name, f"could not start: {exc}")
    if result.returncode == 0:
        return None
    return _stage_failure(name, f"exit {result.returncode}: {_clip(result.output)}")


def _install_browser(npx, cwd, env, runner, sleep) -> Optional[ScenarioResult]:
    """Install Chromium: `--with-deps`, the same again after a pause, then the
    browser alone. A failed result for the last attempt, or None once one passes."""
    name = "browser install"
    with_deps = [npx, "playwright", "install", "--with-deps", "chromium"]
    attempts = [(with_deps, 0.0), (with_deps, BROWSER_RETRY_DELAY),
                ([npx, "playwright", "install", "chromium"], 0.0)]
    failure = None
    for number, (args, delay) in enumerate(attempts, 1):
        if delay:
            sleep(delay)
        log.info("gherkin phase: %s, attempt %d of %d: %s", name, number, len(attempts),
                 " ".join(args[1:]))
        failure = _run_stage(name, args, BROWSER_TIMEOUT, cwd, env, runner)
        if failure is None:
            if number == len(attempts):
                log.warning("gherkin phase: installed Chromium without its system packages, "
                            "because `--with-deps` failed twice; the tests decide whether it works")
            return None
        log.warning("gherkin phase: %s, attempt %d of %d failed: %s", name, number,
                    len(attempts), failure["steps"][0]["failures"][0])
    return failure


def _stage_failure(stage: str, message: str) -> ScenarioResult:
    return {
        "scenario": f"<gherkin: {stage}>", "file": E2E_DIR.replace(os.sep, "/"), "ok": False,
        "steps": [{"id": None, "name": stage, "ok": False, "failures": [message],
                   "screenshots": []}],
    }


# --- The Playwright JSON report ----------------------------------------------


def read_report(path) -> Optional[list[ScenarioResult]]:
    """Each spec in a Playwright JSON report as a ScenarioResult; None if unreadable."""
    try:
        with open(path, encoding="utf-8") as fh:
            report = json.load(fh)
    except (OSError, ValueError):
        return None
    if not isinstance(report, dict):
        return None
    results: list[ScenarioResult] = []
    for suite in report.get("suites") or []:
        _walk(suite, results)
    return results


def _report_errors(path) -> list[str]:
    try:
        with open(path, encoding="utf-8") as fh:
            report = json.load(fh)
    except (OSError, ValueError):
        return []
    return [_strip(e.get("message", "")) for e in (report.get("errors") or [])
            if isinstance(e, dict)]


def _walk(suite, results, file=None):
    file = suite.get("file") or file
    for spec in suite.get("specs") or []:
        results.append(_spec_result(spec, spec.get("file") or file))
    for child in suite.get("suites") or []:
        _walk(child, results, file)


def _spec_result(spec, file) -> GherkinScenarioResult:
    tags = [t if t.startswith("@") else f"@{t}" for t in (spec.get("tags") or [])]
    failures: list[str] = []
    screenshots: list[str] = []
    for test in spec.get("tests") or []:
        runs = test.get("results") or []
        final = runs[-1] if runs else {}
        status = final.get("status") or ("skipped" if test.get("status") == "skipped" else None)
        if status == "skipped":
            failures.append(SKIPPED_MESSAGE)
        elif status in _FAILED_STATUSES:
            messages = [_strip(e.get("message", "")) for e in (final.get("errors") or [])
                        if isinstance(e, dict)]
            if not messages and isinstance(final.get("error"), dict):
                messages = [_strip(final["error"].get("message", ""))]
            messages = [m for m in messages if m and m != "(no output)"]
            failures.extend(messages or [f"test {status}"])
        elif status != "passed":
            failures.append(f"no result (status {status!r})")
        screenshots += [a["path"] for a in (final.get("attachments") or [])
                        if isinstance(a, dict) and a.get("path")
                        and str(a.get("contentType", "")).startswith("image/")]
    if not spec.get("tests"):
        failures.append("no test ran for this scenario")
    step: StepResult = {"id": tags[0] if tags else None, "name": "playwright-bdd scenario",
                        "ok": not failures, "failures": failures, "screenshots": screenshots}
    return {"scenario": spec.get("title"), "file": feature_path(file), "tag": tags[0] if tags else None,
            "ok": not failures, "steps": [step]}


def feature_path(generated) -> Optional[str]:
    """Map a generated test file back to its feature: `.features-gen/x.feature.spec.js`
    (or the report's path relative to the test dir) -> `.factory/features/x.feature`."""
    if not generated:
        return None
    path = str(generated).replace("\\", "/")
    marker = ".features-gen/"
    if marker in path:
        path = path.split(marker, 1)[1]
    path = re.sub(r"\.spec\.[cm]?[jt]s$", "", path)
    return f"{FEATURES_DIR.replace(os.sep, '/')}/{path}"


def _strip(text: str) -> str:
    return _clip(_ANSI.sub("", text or ""))


def _clip(text: str) -> str:
    text = (text or "").strip() or "(no output)"
    return text if len(text) <= _OUTPUT_LIMIT else text[:_OUTPUT_LIMIT] + " ... (truncated)"
