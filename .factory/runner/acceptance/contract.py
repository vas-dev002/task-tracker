"""Shared dictionary shapes and vocabulary for the acceptance contract.

These annotations describe existing data without converting dictionaries.
Public validators provide shared scenario, runtime and DSL diagnostics.
Optional input fields preserve the loaders' shallow validation,
extra YAML keys remain untouched, and interpolation may supply values at run
time. Templates recommend version 1; validators leave version values unchecked.
Image/setup and Dockerfile startup are implemented; compose/devcontainer remain
recognized declarations that fail during bring-up. See docs/acceptance-contract.md.
Shapes and vocabulary import only the standard library. Scenario validation
uses the runner's existing PyYAML dependency, loaded when checking duplicate
keys. Neither operation requires the agents package or provider dependencies.
"""

import re
from dataclasses import dataclass
from typing import Any, Literal, TypedDict, get_args

ApplicationType = Literal["http", "cli", "browser", "library", "custom"]
DriverName = ApplicationType
APP_TYPES = frozenset(get_args(ApplicationType))
# Dispatch precedence is observable for legacy steps declaring multiple drivers.
DRIVER_KEYS = ("http", "cli", "browser", "custom", "library")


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


AcceptanceFormat = Literal["yaml", "gherkin"]
ACCEPTANCE_FORMATS: tuple[str, ...] = get_args(AcceptanceFormat)
DEFAULT_ACCEPTANCE_FORMAT: AcceptanceFormat = "yaml"


class AcceptanceSpec(TypedDict, total=False):
    format: AcceptanceFormat
    base_url: str
    base_urls: dict[str, str]  # name -> URL, exported as APP_BASE_URL_<NAME>


class RuntimeManifest(TypedDict, total=False):
    version: int
    app: AppSpec
    runtime: RuntimeSpec
    run: RunSpec
    checks: list[ProjectCheck]
    acceptance: AcceptanceSpec


class RetrySpec(TypedDict, total=False):
    attempts: int | str
    delay: float | str


class HttpSpec(TypedDict, total=False):
    method: str
    path: str
    json: Any
    headers: dict[str, Any]
    params: dict[str, Any]
    timeout: float


class CommandSpec(TypedDict, total=False):
    run: str
    args: list[Any]


class Viewport(TypedDict):
    width: int | str
    height: int | str


class FillSpec(TypedDict):
    selector: str
    value: Any


class ScreenshotSpec(TypedDict, total=False):
    name: str
    full_page: bool
    selector: str


class BrowserSpec(TypedDict, total=False):
    goto: str
    viewport: Viewport
    fill: list[FillSpec]
    click: str
    wait_for: str
    screenshot: str | ScreenshotSpec


# Functional syntax preserves the literal YAML key `with` (a Python keyword).
Step = TypedDict("Step", {
    "id": str, "name": str,
    "http": HttpSpec, "cli": CommandSpec, "browser": BrowserSpec,
    "custom": CommandSpec, "library": CommandSpec,
    "dsl": str, "with": dict[str, Any],
    "expect": dict[str, Any], "retry": RetrySpec,
}, total=False)


class Scenario(TypedDict, total=False):
    version: int
    scenario: str
    steps: list[Step]
    _file: str  # basename added by the manifest loader


class DslMacro(TypedDict):
    steps: list[Step]


DslBinding = Step | DslMacro


class DslManifest(TypedDict, total=False):
    version: int
    verbs: dict[str, DslBinding]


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


class GherkinScenarioResult(ScenarioResult, total=False):
    tag: str | None  # the scenario's tag, `@<feature>-<scenario>` (ADR 0027)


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


EXPECT_KEYS = frozenset({
    "status", "body_contains", "headers", "json", "exit", "stdout_contains",
    "file_exists", "url_contains", "text_visible", "visible", "console_errors",
})


# Checks whose value is a substring / selector / path the runner searches for: a
# blank value is never satisfiable, so it's an authoring mistake rather than a
# test that legitimately fails.
_NONEMPTY_VALUE_CHECKS = frozenset({
    "body_contains", "stdout_contains", "file_exists",
    "url_contains", "text_visible", "visible",
})


def validate_expect(expect):
    """Statically validate an `expect` mapping against the vocabulary.

    Returns a list of problems ([] == usable). Catches the authoring mistakes the
    runner can otherwise only surface at run time: an unknown check key, a blank
    substring/selector (`text_visible: ""`), or a `console_errors` that isn't an
    integer count (`console_errors: []` instead of `0`). Callers run this before a
    scenario is written so a bad one is repaired rather than failing in CI.
    """
    problems = []
    for key, want in (expect or {}).items():
        if key not in EXPECT_KEYS:
            problems.append(f"unknown expect {key!r}")
        elif key in _NONEMPTY_VALUE_CHECKS and not str("" if want is None else want).strip():
            problems.append(f"{key} needs a non-empty value, got {want!r}")
        elif key == "console_errors" and (isinstance(want, bool) or not isinstance(want, int)):
            problems.append(f"console_errors must be an integer count (e.g. 0), got {want!r}")
    return problems


def _assertion_problems(doc) -> list[str]:
    """Problems in a parsed scenario doc's `expect` blocks (empty == usable).

    Each problem is labelled with its step so the author knows what to fix."""
    problems = []
    for step in (doc.get("steps") or []):
        if isinstance(step, dict) and isinstance(step.get("expect"), dict):
            label = step.get("name") or step.get("id") or "step"
            problems += [f"{label}: {msg}" for msg in validate_expect(step["expect"])]
    return problems


def browser_step_problems(doc) -> list[str]:
    """Browser steps that can't work as written (empty == usable).

    Each browser step runs in a FRESH page — the runner launches a new browser per
    step, so nothing carries over — meaning a step with no `goto` acts on a blank
    page and every interaction/assertion fails. Flag it so the author navigates (and
    does the click/fill and the assertion) within the one step."""
    problems = []
    for step in (doc.get("steps") or []):
        browser = step.get("browser") if isinstance(step, dict) else None
        if isinstance(browser, dict) and browser.get("goto") is None:
            label = step.get("name") or step.get("id") or "step"
            problems.append(
                f"{label}: browser step has no `goto` — each browser step runs in a "
                "fresh page, so it must navigate first; put the goto, any click/fill, "
                "and the assertion in this one step (to assert UI behind a toggle, open "
                "it here too)")
    return problems


def duplicate_key_problems(scenario_yaml) -> list[str]:
    """Keys repeated within one mapping (empty == usable).

    `expect` (like any mapping) holds each key once, and safe_load silently keeps
    only the last — so an author packing several `visible:`/`text_visible:` checks
    into one `expect` loses all but the last. safe_load has already collapsed them,
    so detect on the compose tree, which preserves every key."""
    import yaml

    try:
        root = yaml.compose(scenario_yaml)
    except Exception:  # noqa: BLE001 - parse errors are reported at write time
        return []
    repeated: list[str] = []
    _collect_duplicate_keys(root, repeated)
    distinct = list(dict.fromkeys(repeated))  # first-seen order, no dupes of the dupe
    return [
        f"duplicate key `{key}` in a mapping — YAML keeps only the last value, so the "
        "earlier one is silently dropped; use the key once (split into separate steps "
        "to assert more than one thing)"
        for key in distinct
    ]


def _collect_duplicate_keys(node, repeated) -> None:
    """Walk a composed YAML node tree, appending every key repeated in a mapping."""
    import yaml

    if isinstance(node, yaml.MappingNode):
        seen = set()
        for key_node, value_node in node.value:
            key = getattr(key_node, "value", None)
            if isinstance(key, str):
                if key in seen:
                    repeated.append(key)
                seen.add(key)
            _collect_duplicate_keys(value_node, repeated)
    elif isinstance(node, yaml.SequenceNode):
        for item in node.value:
            _collect_duplicate_keys(item, repeated)


def validate_scenario(scenario_yaml: str, doc: Scenario) -> list[str]:
    """Return ordered expectation, browser-step, and duplicate-key problems.

    `doc` is parsed from `scenario_yaml`; the source retains duplicate keys that
    YAML's dictionary representation loses. Callers own parsing and basic steps
    shape checks, then choose repair/skip or a load-time exception for these
    shared diagnostics.
    """
    return (_assertion_problems(doc)
            + browser_step_problems(doc)
            + duplicate_key_problems(scenario_yaml))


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
    """Problems in the optional `acceptance` block (format switch, base URLs)."""
    if acceptance is None:
        return []
    if not isinstance(acceptance, dict):
        return ["acceptance must be a mapping"]
    problems = []
    value = acceptance.get("format")
    if value is not None and value not in ACCEPTANCE_FORMATS:
        problems.append(
            f"acceptance.format must be one of {list(ACCEPTANCE_FORMATS)}, got {value!r}")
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


def acceptance_format(data) -> AcceptanceFormat:
    """The repo's acceptance format from a parsed runtime manifest.

    A missing manifest, block or key reads as `yaml`; an invalid value also
    falls back to `yaml`, since validate_runtime reports it."""
    acceptance = data.get("acceptance") if isinstance(data, dict) else None
    value = acceptance.get("format") if isinstance(acceptance, dict) else None
    return "gherkin" if value == "gherkin" else DEFAULT_ACCEPTANCE_FORMAT


def validate_dsl(data) -> ContractValidation:
    """Check the optional verbs mapping; bindings remain checked on expansion."""
    data = data or {}
    if not isinstance(data, dict):
        return ContractValidation(errors=("DSL manifest must be a mapping",))
    verbs = data.get("verbs")
    if verbs is not None and not isinstance(verbs, dict):
        return ContractValidation(errors=("`verbs` must be a mapping of verb -> binding",))
    return ContractValidation()
