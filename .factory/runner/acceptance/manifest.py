"""Load and lightly validate the runtime manifest; find YAML scenarios left behind.

Validation is intentionally shallow — enough to give a clear error at load time
instead of a confusing crash mid-run, not a full schema. Runtime bring-up retains
its own operational checks.
"""

from __future__ import annotations

import pathlib

import yaml

from .contract import RuntimeManifest, is_yaml_scenario, validate_runtime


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


def leftover_yaml_scenarios(directory) -> list[str]:
    """The names of the YAML scenario files still in `directory`, sorted.

    Nothing runs them any more (ADR 0027), so the runner reports them as a failure
    instead of dropping a repo's regression tests in silence. [] when the directory
    is absent or has no such file."""
    d = pathlib.Path(directory)
    if not d.is_dir():
        return []
    return sorted(f.name for f in d.iterdir() if f.is_file() and is_yaml_scenario(f.name))
