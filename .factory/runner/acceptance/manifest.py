"""Load and lightly validate the runtime manifest and scenario files.

Validation is intentionally shallow — enough to give a clear error at load time
instead of a confusing crash mid-run, not a full schema. Scenario expectation,
browser-step and duplicate-key rules come from the shared contract validator.
Runtime bring-up and driver execution retain their own operational checks.
"""

from __future__ import annotations

import pathlib

import yaml

from .contract import (
    APP_TYPES as APP_TYPES, DslManifest, RuntimeManifest, Scenario,
    validate_scenario, validate_runtime, validate_dsl,
)


class ManifestError(ValueError):
    pass


def load_runtime(path) -> RuntimeManifest:
    """Parse `.factory/runtime.yml` → dict. Raises ManifestError on hard problems."""
    p = pathlib.Path(path)
    if not p.is_file():
        raise ManifestError(f"runtime manifest not found: {path}")
    data = yaml.safe_load(p.read_text(encoding="utf-8")) or {}

    validation = validate_runtime(data)
    if validation.errors:
        raise ManifestError(f"{validation.errors[0]} ({path})")
    data.setdefault("runtime", {})
    data.setdefault("run", {})
    return data


def load_dsl(path) -> DslManifest:
    """Parse `.factory/dsl.yml` → {verbs: {verb: binding, ...}} (ADR 0018).

    Returns {} when the file is absent — the DSL layer is optional, so a repo with
    no bindings runs exactly as before. Validation is shallow (a clear load-time
    error, not a full schema): `verbs` must be a mapping; the per-binding shape is
    checked where it's expanded (drivers)."""
    p = pathlib.Path(path)
    if not p.is_file():
        return {}
    data = yaml.safe_load(p.read_text(encoding="utf-8")) or {}
    validation = validate_dsl(data)
    if validation.errors:
        raise ManifestError(f"{validation.errors[0]} ({path})")
    return data


def load_scenarios(directory) -> list[Scenario]:
    """Parse every `.factory/scenarios/*.yml` → [dict], sorted by filename.

    Returns [] when the directory is absent or empty — a task may be behaviourally
    not-testable (no scenarios) yet still gated by project checks, so zero scenarios
    is valid, not an error. A malformed scenario file is still a hard error."""
    d = pathlib.Path(directory)
    if not d.is_dir():
        return []

    files = sorted([*d.glob("*.yml"), *d.glob("*.yaml")])
    scenarios: list[Scenario] = []
    for f in files:
        scenario_yaml = f.read_text(encoding="utf-8")
        doc = yaml.safe_load(scenario_yaml) or {}
        steps = doc.get("steps")
        if not isinstance(steps, list) or not steps:
            raise ManifestError(f"{f.name}: missing or empty 'steps'")
        problems = validate_scenario(scenario_yaml, doc)
        if problems:
            raise ManifestError(f"{f.name}: " + "; ".join(problems))
        doc.setdefault("scenario", f.stem)
        doc["_file"] = f.name
        scenarios.append(doc)
    return scenarios
