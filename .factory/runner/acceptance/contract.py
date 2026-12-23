"""Shared dictionary shapes and vocabulary for the acceptance contract.

These annotations describe existing data without converting dictionaries.
`validate_runtime` provides the runtime diagnostics the runner and preflight share.
Optional input fields preserve the loader's shallow validation, and extra YAML
keys remain untouched. Templates recommend version 1; the validator leaves
version values unchecked.
Image/setup and Dockerfile startup are implemented; compose/devcontainer remain
recognized declarations that fail during bring-up. See docs/acceptance-contract.md.
This module imports only the standard library, never the agents package or
provider dependencies.
"""

import re
from dataclasses import dataclass
from typing import Any, Literal, NotRequired, TypedDict, get_args

ApplicationType = Literal["http", "cli", "browser", "library", "custom"]
APP_TYPES = frozenset(get_args(ApplicationType))


class AppSpec(TypedDict, total=False):
    type: ApplicationType
    name: str


class RuntimeSpec(TypedDict, total=False):
    image: str
    setup: list[str]
    dockerfile: str
    compose: str
    service: str
    devcontainer: str


class ReadySpec(TypedDict, total=False):
    http: str
    tcp: str
    log: str
    timeout: int


class RunSpec(TypedDict, total=False):
    start: str
    workdir: str
    env: dict[str, Any]
    ports: list[int]
    ready: ReadySpec
    stop: str


class ProjectCheck(TypedDict, total=False):
    name: str
    run: str
    cwd: str
    tool: str | None
    kind: str | None


class AcceptanceSpec(TypedDict, total=False):
    format: Literal["gherkin"]  # optional; the only format (ADR 0027)
    base_url: str
    base_urls: dict[str, str]  # name -> URL, exported as APP_BASE_URL_<NAME>


class RuntimeManifest(TypedDict, total=False):
    version: int
    app: AppSpec
    runtime: RuntimeSpec
    run: RunSpec
    checks: list[ProjectCheck]
    acceptance: AcceptanceSpec


class StepResult(TypedDict):
    id: str | None
    name: str
    ok: bool
    failures: list[str]
    screenshots: list[str]


class ScenarioResult(TypedDict):
    scenario: str | None
    file: str | None
    ok: bool
    steps: list[StepResult]
    # The scenario's tag, `@<feature>-<scenario>` (ADR 0027). Only a scenario that
    # ran has the key; a failed stage or bring-up does not.
    tag: NotRequired[str | None]


class ProjectCheckResult(TypedDict):
    name: str
    cwd: str
    status: Literal["pass", "fail", "skip"]
    exit: int | None
    detail: str


class AcceptanceSummary(TypedDict):
    ok: bool
    checks: list[ProjectCheckResult]
    scenarios: list[ScenarioResult]


# How a repo moves off the removed YAML scenarios; every refusal of them says it.
YAML_MIGRATION = ("convert what they check to Gherkin (.factory/features/, with step files in "
                  ".factory/e2e/steps/), then delete the YAML files (ADR 0027)")
YAML_FORMAT_REMOVED = ("acceptance.format: yaml was removed; Gherkin is the only format. "
                       "Remove the key or set it to gherkin")
SCENARIOS_DIR = ".factory/scenarios"


def is_yaml_scenario(name: str) -> bool:
    """Whether a file name in `.factory/scenarios/` is a YAML scenario of the removed format."""
    return name.lower().endswith((".yml", ".yaml"))


RUNTIME_FORMS = ("image", "dockerfile", "compose", "devcontainer")


@dataclass(frozen=True)
class ContractValidation:
    """Loader errors and readiness advisories; preflight reports both as warnings."""

    errors: tuple[str, ...] = ()
    warnings: tuple[str, ...] = ()


def validate_runtime(data) -> ContractValidation:
    """Check existing manifest rules and report missing runtime as advisory.

    Declared compose/devcontainer forms and unchecked versions remain accepted.
    Runtime bring-up owns operational support; readiness remains non-blocking.
    """
    data = data or {}
    if not isinstance(data, dict):
        return ContractValidation(errors=("runtime manifest must be a mapping",))
    errors = []
    warnings = []
    app = data.get("app") or {}
    if not isinstance(app, dict):
        errors.append("app must be a mapping")
    else:
        atype = app.get("type")
        if not isinstance(atype, str) or atype not in APP_TYPES:
            errors.append(f"app.type must be one of {sorted(APP_TYPES)}, got {atype!r}")
    checks = data.get("checks")
    if checks is not None:
        if not isinstance(checks, list):
            errors.append("`checks` must be a list of {name?, run, cwd?}")
        else:
            for i, check in enumerate(checks):
                if not isinstance(check, dict) or not check.get("run"):
                    errors.append(f"checks[{i}] needs a 'run' command")
    errors += _acceptance_problems(data.get("acceptance"))
    runtime = data.get("runtime") or {}
    if not isinstance(runtime, dict):
        warnings.append("runtime must be a mapping")
    elif not any(form in runtime for form in RUNTIME_FORMS):
        warnings.append("runtime must declare one of " + "/".join(RUNTIME_FORMS))
    return ContractValidation(tuple(errors), tuple(warnings))


def _acceptance_problems(acceptance) -> list[str]:
    """Problems in the optional `acceptance` block (format, base URLs)."""
    if acceptance is None:
        return []
    if not isinstance(acceptance, dict):
        return ["acceptance must be a mapping"]
    problems = []
    value = acceptance.get("format")
    if value == "yaml":
        problems.append(YAML_FORMAT_REMOVED)
    elif value is not None and value != "gherkin":
        problems.append(f"acceptance.format must be 'gherkin' or left out, got {value!r}")
    base_url = acceptance.get("base_url")
    if base_url is not None and not _is_http_url(base_url):
        problems.append(
            f"acceptance.base_url must be an absolute http or https URL, got {base_url!r}")
    return problems + _base_urls_problems(acceptance.get("base_urls"))


_BASE_URL_NAME = re.compile(r"[A-Za-z0-9_]+")


def _base_urls_problems(base_urls) -> list[str]:
    """Problems in `acceptance.base_urls`: a mapping of name -> http(s) URL."""
    if base_urls is None:
        return []
    if not isinstance(base_urls, dict):
        return ["acceptance.base_urls must be a mapping of name -> URL"]
    problems = []
    for name, url in base_urls.items():
        if not isinstance(name, str) or not _BASE_URL_NAME.fullmatch(name):
            problems.append(f"acceptance.base_urls name {name!r} may use only letters, "
                            "digits and `_`, so it maps to APP_BASE_URL_<NAME>")
        elif not _is_http_url(url):
            problems.append(f"acceptance.base_urls.{name} must be an absolute http or "
                            f"https URL, got {url!r}")
    return problems


def base_url_variable(name: str) -> str:
    """The environment variable a named base URL is exported as: `APP_BASE_URL_<NAME>`."""
    return f"APP_BASE_URL_{name.upper()}"


def acceptance_base_urls(data) -> dict[str, str]:
    """The valid entries of `acceptance.base_urls` as `variable -> URL`, in file order.

    Invalid names and URLs are left out; validate_runtime reports them."""
    acceptance = data.get("acceptance") if isinstance(data, dict) else None
    base_urls = acceptance.get("base_urls") if isinstance(acceptance, dict) else None
    if not isinstance(base_urls, dict):
        return {}
    return {base_url_variable(name): url for name, url in base_urls.items()
            if isinstance(name, str) and _BASE_URL_NAME.fullmatch(name) and _is_http_url(url)}


def _is_http_url(value) -> bool:
    """True for an absolute `http://host...` or `https://host...` URL."""
    from urllib.parse import urlsplit

    if not isinstance(value, str):
        return False
    try:
        parts = urlsplit(value)
    except ValueError:
        return False
    return parts.scheme in ("http", "https") and bool(parts.netloc)


def acceptance_base_url(data) -> str | None:
    """The declared `acceptance.base_url`, or None when absent or invalid."""
    acceptance = data.get("acceptance") if isinstance(data, dict) else None
    value = acceptance.get("base_url") if isinstance(acceptance, dict) else None
    return value if _is_http_url(value) else None
