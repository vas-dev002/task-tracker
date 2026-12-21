// The output check (ADR 0027; compiler trial results.md, "Flow change").
//
// Vendored by the Factory into .factory/e2e/ and run there before `bddgen`, on
// the acceptance compiler's step files. Its faults go into the compiler's one
// correction, as `bddgen`'s do. Its step file parsing lives in step_ast.ts, shared
// with step_edit_check.ts.
//
//     node output_check.ts <steps-dir> <features-dir> [<test-only-setup.json>]
//
// The optional JSON is the compiler's `test_only_setup` list (or an object
// holding it); it feeds rule 5. Prints one fault per line and exits 1 when there
// are any, else exits 0. Exits 2 on a usage error.
//
// Rules:
//   1. a Scenario with no tag, a tag with no step file, a step file with no tag;
//   2. `expect`, `When` or `Then` in shared.ts;
//   3. a `Then` that sends a post, put, patch or delete request, or acts on the page;
//   4. a step with an empty body, or one that only uses `void`;
//   5. a test_only_setup hook whose path is not in its scenario's step file;
//   6. an `expect(...).resolves` or `.rejects`, or an `expect` on a page or a
//      locator, that is not awaited;
//   7. a tag on a `Feature:` or `Rule:` line.

import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import { expectChain, line, readSource, stepCalls, walk } from './step_ast.ts';

const WRITE_METHODS = new Set(['post', 'put', 'patch', 'delete']);
const PAGE_ACTIONS = new Set(['click', 'dblclick', 'fill', 'type', 'press', 'check', 'uncheck', 'selectOption']);
const LOCATOR_METHODS = new Set([
  'locator', 'frameLocator', 'getByRole', 'getByText', 'getByLabel', 'getByPlaceholder',
  'getByAltText', 'getByTitle', 'getByTestId',
]);
// Playwright's web-first matchers: they return a promise, so an un-awaited one
// can let the step end before the check settles.
const ASYNC_MATCHERS = new Set([
  'toBeAttached', 'toBeChecked', 'toBeDisabled', 'toBeEditable', 'toBeEmpty', 'toBeEnabled',
  'toBeFocused', 'toBeHidden', 'toBeInViewport', 'toBeVisible', 'toBeOK', 'toContainText',
  'toContainClass', 'toHaveAccessibleDescription', 'toHaveAccessibleErrorMessage',
  'toHaveAccessibleName', 'toHaveAttribute', 'toHaveClass', 'toHaveCount', 'toHaveCSS',
  'toHaveId', 'toHaveJSProperty', 'toHaveRole', 'toHaveScreenshot', 'toHaveText',
  'toHaveTitle', 'toHaveURL', 'toHaveValue', 'toHaveValues', 'toMatchAriaSnapshot',
]);

type Fault = string;

/** Rule 4: the body has no statement, or every statement is `void x;`. */
function isFakeBody(body: ts.Node): boolean {
  if (!ts.isBlock(body)) return ts.isVoidExpression(body);
  return body.statements.every(
    (s) => ts.isEmptyStatement(s) || (ts.isExpressionStatement(s) && ts.isVoidExpression(s.expression)),
  );
}

/** Rule 3: calls in a `Then` body that act instead of read. */
function actingCalls(source: ts.SourceFile, body: ts.Node): string[] {
  const found: string[] = [];
  walk(body, (node) => {
    if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression)) return;
    const method = node.expression.name.text;
    if (WRITE_METHODS.has(method) || PAGE_ACTIONS.has(method)) {
      found.push(`${node.expression.getText(source)}(...) on line ${line(source, node)}`);
    }
  });
  return found;
}

/** True when the expression is `page`, or a chain that ends in a locator method. */
function isPageOrLocator(node: ts.Node): boolean {
  if (ts.isIdentifier(node)) return node.text === 'page';
  if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
    return LOCATOR_METHODS.has(node.expression.name.text) || isPageOrLocator(node.expression.expression);
  }
  if (ts.isPropertyAccessExpression(node)) {
    return ['first', 'last'].includes(node.name.text) && isPageOrLocator(node.expression);
  }
  return false;
}

/** Rule 6: assertions that return a promise nobody waits for. */
function unawaitedExpects(source: ts.SourceFile): string[] {
  const found: string[] = [];
  walk(source, (node) => {
    if (!ts.isCallExpression(node)) return;
    const chain = expectChain(node);
    if (!chain) return;
    const { kind, names, top } = chain;
    const matcher = names[names.length - 1] ?? '';
    const subject = node.arguments[0];
    const isAsync = kind === 'poll' || names.includes('resolves') || names.includes('rejects')
      || ASYNC_MATCHERS.has(matcher) || (subject !== undefined && isPageOrLocator(subject));
    if (!isAsync) return;
    const parent = top.parent;
    const awaited = ts.isAwaitExpression(parent) || ts.isReturnStatement(parent)
      || (ts.isArrowFunction(parent) && parent.body === top);
    if (!awaited) {
      const text = top.getText(source).replace(/\s+/g, ' ');
      found.push(`line ${line(source, top)}: \`${text.length > 80 ? text.slice(0, 77) + '...' : text}\` is not awaited; `
        + 'write `await expect(...)` so the step waits for the check');
    }
  });
  return found;
}

/** The `tags` option of `createBdd(test, { tags: '...' })`, or null. */
function boundTag(source: ts.SourceFile): string | null {
  let tag: string | null = null;
  walk(source, (node) => {
    if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression)) return;
    if (node.expression.text !== 'createBdd' || node.arguments.length < 2) return;
    const options = node.arguments[1];
    if (!ts.isObjectLiteralExpression(options)) return;
    for (const prop of options.properties) {
      if (ts.isPropertyAssignment(prop) && prop.name.getText(source) === 'tags' && ts.isStringLiteralLike(prop.initializer)) {
        tag = prop.initializer.text.trim();
      }
    }
  });
  return tag;
}

/** A feature file's scenarios with the tags above each, and tags on Feature/Rule lines. */
function readFeature(featureText: string) {
  const scenarios: { name: string; line: number; tags: string[] }[] = [];
  const containerTags: { keyword: string; line: number; tags: string[] }[] = [];
  let pending: string[] = [];
  featureText.split(/\r?\n/).forEach((raw, index) => {
    const text = raw.trim();
    if (text.startsWith('@')) {
      pending.push(...text.split(/\s+/).filter((t) => t.startsWith('@')).map((t) => t.slice(1)));
    } else if (/^(Scenario|Scenario Outline|Example|Scenario Template):/.test(text)) {
      scenarios.push({ name: text.replace(/^[^:]+:\s*/, ''), line: index + 1, tags: pending });
      pending = [];
    } else if (/^(Feature|Rule):/.test(text)) {
      if (pending.length > 0) containerTags.push({ keyword: text.split(':')[0], line: index + 1, tags: pending });
      pending = [];
    } else if (/^(Background|Examples|Scenarios):/.test(text)) {
      pending = [];
    }
  });
  return { scenarios, containerTags };
}

function readSetup(setupJson: string | undefined): { scenario_tag?: string; hook?: string }[] {
  if (!setupJson) return [];
  const parsed = JSON.parse(fs.readFileSync(setupJson, 'utf8'));
  return Array.isArray(parsed) ? parsed : parsed?.test_only_setup ?? [];
}

function check(stepsDir: string, featuresDir: string, setupJson: string | undefined): Fault[] {
  const faults: Fault[] = [];
  const featureFiles = fs.existsSync(featuresDir) ? fs.readdirSync(featuresDir).filter((f) => f.endsWith('.feature')) : [];
  const stepFiles = fs.existsSync(stepsDir) ? fs.readdirSync(stepsDir).filter((f) => f.endsWith('.ts')) : [];
  if (featureFiles.length === 0) faults.push('no feature file in .factory/features/');
  if (!stepFiles.includes('shared.ts')) faults.push('no .factory/e2e/steps/shared.ts');

  // Rules 1 and 7: scenarios, tags and step files match one to one; no feature-level tag.
  const scenarioTags = new Set<string>();
  for (const featureFile of featureFiles) {
    const { scenarios, containerTags } = readFeature(fs.readFileSync(path.join(featuresDir, featureFile), 'utf8'));
    for (const container of containerTags) {
      faults.push(`${featureFile} line ${container.line}: the ${container.keyword}: line carries `
        + `${container.tags.map((t) => '@' + t).join(' ')}; every scenario inherits it, so tag only scenarios`);
    }
    for (const scenario of scenarios) {
      const where = `${featureFile} line ${scenario.line}, Scenario "${scenario.name}"`;
      if (scenario.tags.length === 0) {
        faults.push(`${where}: the scenario has no tag`);
        continue;
      }
      scenario.tags.forEach((t) => scenarioTags.add(t));
      if (!scenario.tags.some((t) => stepFiles.includes(`${t}.ts`))) {
        const tag = scenario.tags[scenario.tags.length - 1];
        faults.push(`${where}: no step file for its tag @${tag} (expected .factory/e2e/steps/${tag}.ts)`);
      }
    }
  }

  for (const stepFile of stepFiles) {
    const source = readSource(path.join(stepsDir, stepFile));
    const steps = stepCalls(source);

    if (stepFile === 'shared.ts') {
      // Rule 2: shared.ts holds no checks and no When or Then.
      walk(source, (node) => {
        if (ts.isIdentifier(node) && node.text === 'expect') {
          faults.push(`shared.ts line ${line(source, node)}: uses \`expect\`; shared.ts holds no checks (throw an Error instead)`);
        }
      });
      for (const step of steps.filter((s) => s.keyword !== 'Given')) {
        faults.push(`shared.ts line ${line(source, step.call)}: defines the ${step.keyword} step '${step.pattern}'; shared.ts holds only Given steps`);
      }
    } else {
      const tag = boundTag(source);
      const fileTag = stepFile.slice(0, -'.ts'.length);
      if (!tag) {
        faults.push(`${stepFile}: createBdd has no tags option; a step file is bound to its scenario's tag`);
      } else if (tag !== `@${fileTag}`) {
        faults.push(`${stepFile}: bound to tags '${tag}', but its name says @${fileTag}`);
      }
      if (!scenarioTags.has(fileTag)) {
        faults.push(`${stepFile}: no scenario carries the tag @${fileTag}`);
      }
    }

    for (const step of steps) {
      const where = `${stepFile} line ${line(source, step.call)}, ${step.keyword} '${step.pattern}'`;
      // Rule 3: a Then only reads.
      if (step.keyword === 'Then') {
        for (const call of actingCalls(source, step.body)) {
          faults.push(`${where}: a Then only reads, but it calls ${call}; let the When act and store the response in ctx`);
        }
      }
      // Rule 4: no empty or void-only step.
      if (isFakeBody(step.body)) {
        faults.push(`${where}: the step does nothing (empty or only \`void\`); write it, or name the gap in not_expressible`);
      }
    }

    // Rule 6: every async assertion is awaited.
    for (const fault of unawaitedExpects(source)) faults.push(`${stepFile} ${fault}`);
  }

  // Rule 5: each test-only setup hook is called from its scenario's step file.
  for (const setup of readSetup(setupJson)) {
    const tag = String(setup.scenario_tag ?? '').replace(/^@/, '');
    const hookPath = String(setup.hook ?? '').match(/\/[^\s,;'"`)]+/)?.[0];
    const stepFile = path.join(stepsDir, `${tag}.ts`);
    if (!hookPath) {
      faults.push(`test_only_setup for @${tag}: the hook '${setup.hook}' names no path`);
    } else if (!fs.existsSync(stepFile)) {
      faults.push(`test_only_setup for @${tag}: no step file ${tag}.ts to call ${hookPath}`);
    } else if (!fs.readFileSync(stepFile, 'utf8').includes(hookPath)) {
      faults.push(`test_only_setup for @${tag}: ${tag}.ts never calls ${hookPath}; the step must call the hook it names`);
    }
  }
  return faults;
}

const [stepsDir, featuresDir, setupJson] = process.argv.slice(2);
if (!stepsDir || !featuresDir) {
  console.error('usage: node output_check.ts <steps-dir> <features-dir> [<test-only-setup.json>]');
  process.exit(2);
}
const faults = check(stepsDir, featuresDir, setupJson);
for (const fault of faults) console.log(fault);
process.exit(faults.length === 0 ? 0 : 1);
