// The step edit check's `Then` parser (ADR 0027, point 6; scheme README, step 6).
//
// Vendored by the Factory into .factory/e2e/ and run there by the Factory, on the
// step files of the acceptance commit (old) and the Developer's (new):
//
//     node step_edit_check.ts <old-steps-dir> <new-steps-dir>
//
// A `Then` is matched by its file and its step text. A check is its matcher (with
// `not.`, `resolves.` and the like, and `soft`/`poll`) plus the source text of its
// expected value. For every `Then` in the old files it rejects a new version that:
//   [then-gone]      no longer exists;
//   [matcher]        drops a check or uses another matcher;
//   [expected]       keeps the matcher but changes the expected value;
//   [guarded-expect] puts `try`/`catch`, `if` or `?:` around an `expect`;
//   [early-return]   returns at the step body's top level before its last check.
// `Given` and `When` are not parsed. Prints one fault per line, each starting with
// its rule in brackets, and exits 1 when there are any, else 0. Exits 2 on a usage
// error.

import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

import { expectChains, line, readSource, stepCalls, type ExpectChain, type Step } from './step_ast.ts';

type ThenStep = { file: string; source: ts.SourceFile; step: Step };
type Check = { matcher: string; expected: string; chain: ExpectChain };

function thenSteps(dir: string): Map<string, ThenStep> {
  const found = new Map<string, ThenStep>();
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.ts')).sort() : [];
  for (const file of files) {
    const source = readSource(path.join(dir, file));
    for (const step of stepCalls(source)) {
      if (step.keyword === 'Then') found.set(`${file}\u0000${step.pattern}`, { file, source, step });
    }
  }
  return found;
}

function squash(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function checks(then: ThenStep): Check[] {
  return expectChains(then.step.body).map((chain) => {
    const prefix = chain.kind === 'plain' ? '' : `${chain.kind}:`;
    const args = chain.matcherArgs ? chain.matcherArgs.map((a) => a.getText(then.source)).join(', ') : '';
    return { matcher: prefix + chain.names.join('.'), expected: squash(args), chain };
  });
}

/** The nearest function around `node`, or null. */
function enclosingFunction(node: ts.Node): ts.Node | null {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isFunctionLike(n)) return n;
  }
  return null;
}

/** What makes this `expect` unable to fail its step: a try/catch, an if, a ?:, or null. */
function guard(chain: ExpectChain, body: ts.Node): string | null {
  let child: ts.Node = chain.top;
  for (let n = child.parent; n && n !== body.parent; child = n, n = n.parent) {
    if (ts.isTryStatement(n) && n.catchClause && child !== n.finallyBlock) return 'try/catch';
    if (ts.isIfStatement(n) && child !== n.expression) return 'if';
    if (ts.isConditionalExpression(n) && child !== n.condition) return '?:';
  }
  return null;
}

/** Lines of `return` statements of the step itself (not of a callback) before its last check. */
function earlyReturns(then: ThenStep, all: Check[]): number[] {
  if (all.length === 0) return [];
  const lastCheck = Math.max(...all.map((c) => c.chain.call.getStart(then.source)));
  const lines: number[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isReturnStatement(node) && enclosingFunction(node) === then.step.fn
        && node.getStart(then.source) < lastCheck) {
      lines.push(line(then.source, node));
    }
    node.forEachChild(visit);
  };
  visit(then.step.body);
  return lines;
}

function check(oldDir: string, newDir: string): string[] {
  const faults: string[] = [];
  const before = thenSteps(oldDir);
  const after = thenSteps(newDir);
  for (const [key, old] of before) {
    const where = `${old.file}, Then '${old.step.pattern}'`;
    const current = after.get(key);
    if (!current) {
      faults.push(`[then-gone] ${where}: the step is gone or its text changed; `
        + 'a Then keeps its text, so restore it');
      continue;
    }
    const at = `${current.file} line ${line(current.source, current.step.call)}, Then '${current.step.pattern}'`;
    const oldChecks = checks(old);
    const newChecks = checks(current);

    // Pair each old check with an identical new one; what is left was changed.
    const unmatched = [...newChecks];
    const changed: Check[] = [];
    for (const oldCheck of oldChecks) {
      const same = unmatched.findIndex((c) => c.matcher === oldCheck.matcher && c.expected === oldCheck.expected);
      if (same >= 0) unmatched.splice(same, 1);
      else changed.push(oldCheck);
    }
    for (const oldCheck of changed) {
      const sameMatcher = unmatched.findIndex((c) => c.matcher === oldCheck.matcher);
      if (sameMatcher >= 0) {
        const [now] = unmatched.splice(sameMatcher, 1);
        faults.push(`[expected] ${at}: the check .${oldCheck.matcher}(${oldCheck.expected}) now expects `
          + `(${now.expected}); a Then keeps its expected value`);
      } else if (unmatched.length > 0) {
        const [now] = unmatched.splice(0, 1);
        faults.push(`[matcher] ${at}: the check .${oldCheck.matcher}(${oldCheck.expected}) became `
          + `.${now.matcher}(${now.expected}); a Then keeps its matcher`);
      } else {
        faults.push(`[matcher] ${at}: the check .${oldCheck.matcher}(${oldCheck.expected}) is gone; `
          + 'a Then keeps every check');
      }
    }

    // A guard or an early return is a fault only when the compiler's version had none.
    const oldGuards = new Set(oldChecks.filter((c) => guard(c.chain, old.step.body)).map((c) => c.matcher + c.expected));
    for (const newCheck of newChecks) {
      const kind = guard(newCheck.chain, current.step.body);
      if (kind && !oldGuards.has(newCheck.matcher + newCheck.expected)) {
        faults.push(`[guarded-expect] ${at}: ${kind} around the check .${newCheck.matcher}(${newCheck.expected}) `
          + `on line ${line(current.source, newCheck.chain.call)} lets it pass without checking; remove it`);
      }
    }
    if (earlyReturns(old, oldChecks).length === 0) {
      for (const returnLine of earlyReturns(current, newChecks)) {
        faults.push(`[early-return] ${at}: the return on line ${returnLine} ends the step before its last check; remove it`);
      }
    }
  }
  return faults;
}

const [oldDir, newDir] = process.argv.slice(2);
if (!oldDir || !newDir) {
  console.error('usage: node step_edit_check.ts <old-steps-dir> <new-steps-dir>');
  process.exit(2);
}
const faults = check(oldDir, newDir);
for (const fault of faults) console.log(fault);
process.exit(faults.length === 0 ? 0 : 1);
