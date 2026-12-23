"""CLI entrypoint: run the repo's acceptance scenarios and gate on them.

    python -m acceptance.run --manifest .factory/runtime.yml \
                             --scenarios .factory/scenarios \
                             --artifacts ./.factory-artifacts

Brings the app up, runs the project checks, and then, when the repo has
`.factory/features/*.feature`, the Gherkin phase (gherkin_phase.py): the feature
files run with Playwright on the host, against the app.

YAML scenarios are no longer run (ADR 0027). `--scenarios` names the folder they
lived in: a YAML file left there is one failed result, so a repo never loses its
regression tests in silence. `--dsl` is accepted and ignored. Both flags stay
because target repos hold their own copy of the CI workflow.

Writes <artifacts>/summary.json (+ app.log and playwright-report.json), prints a
short table, and exits nonzero if any scenario failed — which is what makes the CI
`acceptance` check red and the factory's tester node loop the task back.
"""

from __future__ import annotations

import argparse
import json
import logging
import os

from . import gherkin_phase, manifest, project_checks
from .runtime import Runtime
from .contract import YAML_MIGRATION, AcceptanceSummary, ProjectCheckResult, ScenarioResult

log = logging.getLogger("acceptance.run")


def main(argv=None):
    ap = argparse.ArgumentParser("acceptance.run")
    ap.add_argument("--manifest", default=".factory/runtime.yml")
    ap.add_argument("--scenarios", default=".factory/scenarios",
                    help="folder of the removed YAML scenarios; a YAML file left in it fails the run")
    ap.add_argument("--dsl", default=".factory/dsl.yml",
                    help="ignored; accepted for older CI workflows")
    ap.add_argument("--artifacts", default="./.factory-artifacts")
    ap.add_argument("--workspace", default=".")
    args = ap.parse_args(argv)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(message)s")

    rt_spec = manifest.load_runtime(args.manifest)
    os.makedirs(args.artifacts, exist_ok=True)

    results: list[ScenarioResult] = _leftover_yaml(args.scenarios)
    checks: list[ProjectCheckResult] = []
    try:
        with Runtime(rt_spec, args.artifacts, workspace=args.workspace) as rt:
            # Project-level build/test gates first (discovered, or the contract's
            # `checks:` override). A hard failure skips the behavioural scenarios —
            # no point exercising behaviour that doesn't build.
            checks = project_checks.run(rt, project_checks.plan(rt_spec, rt.workspace))
            for c in checks:
                log.info("check [%s] %s (%s)", c["status"], c["name"], c["cwd"])
            if any(c["status"] == "fail" for c in checks):
                log.error("project checks failed; skipping behavioural scenarios")
            else:
                results += _gherkin(rt, rt_spec, args)
    except Exception as exc:        # noqa: BLE001 - bring-up failure == acceptance failure
        log.error("runtime error: %s", exc)
        results.append({
            "scenario": "<runtime bring-up>", "file": args.manifest, "ok": False,
            "steps": [{"id": None, "name": "bring up runtime", "ok": False,
                       "failures": [str(exc)], "screenshots": []}],
        })

    checks_ok = all(c["status"] != "fail" for c in checks)
    scenarios_ok = all(r["ok"] for r in results)
    summary: AcceptanceSummary = {"ok": checks_ok and scenarios_ok, "checks": checks, "scenarios": results}
    with open(os.path.join(args.artifacts, "summary.json"), "w", encoding="utf-8") as fh:
        json.dump(summary, fh, indent=2)
    _print(summary)
    return 0 if summary["ok"] else 1


def _leftover_yaml(scenarios_dir) -> list[ScenarioResult]:
    """One failed result for the YAML scenarios left in `scenarios_dir`; else []."""
    leftover = manifest.leftover_yaml_scenarios(scenarios_dir)
    if not leftover:
        return []
    message = (f"YAML scenarios no longer run, so what they check is untested: "
               f"{', '.join(leftover)}. To fix it, {YAML_MIGRATION}.")
    log.error("%s: %s", scenarios_dir, message)
    return [{
        "scenario": "<leftover YAML scenarios>", "file": str(scenarios_dir), "ok": False,
        "steps": [{"id": None, "name": "check for YAML scenarios", "ok": False,
                   "failures": [message], "screenshots": []}],
    }]


def _gherkin(rt, rt_spec, args) -> list[ScenarioResult]:
    """The Gherkin phase, for a repo that has feature files; else []."""
    if not gherkin_phase.has_features(args.workspace):
        log.info("no feature files; skipping the Gherkin phase")
        return []
    return gherkin_phase.run(rt, rt_spec, args.workspace, args.artifacts)


def _print(summary: AcceptanceSummary):
    for c in summary.get("checks", []):
        mark = {"pass": "ok ", "fail": "XX ", "skip": ".. "}.get(c["status"], "?? ")
        print(f"[{c['status'].upper()}] check {c['name']}")
        if c["status"] != "pass" and c.get("detail"):
            print(f"   {mark}{c['detail']}")
    for sc in summary["scenarios"]:
        print(f"[{'PASS' if sc['ok'] else 'FAIL'}] {sc['scenario']} ({sc['file']})")
        for st in sc["steps"]:
            print(f"   {'ok ' if st['ok'] else 'XX '}{st['name']}")
            for f in st["failures"]:
                print(f"       - {f}")
    print(f"\n{'ALL PASSED' if summary['ok'] else 'FAILURES'}")


if __name__ == "__main__":
    raise SystemExit(main())
