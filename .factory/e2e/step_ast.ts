// Step file parsing shared by the output check and the step edit check (ADR 0027).
//
// Vendored by the Factory into .factory/e2e/ with the rest of the kit. It finds
// the `Given`, `When` and `Then` calls in a step file, their bodies, and the
// `expect` chains inside them, with the classic API of `typescript` 6.0.3.

import fs from 'node:fs';
import ts from 'typescript';

export const STEP_KEYWORDS = new Set(['Given', 'When', 'Then']);

export type Step = { keyword: string; pattern: string; body: ts.Node; fn: ts.FunctionLikeDeclaration; call: ts.CallExpression };

/** One `expect(...)...matcher(...)` chain. */
export type ExpectChain = {
  call: ts.CallExpression;   // the `expect(...)` call itself
  top: ts.Node;              // the outermost node of the chain
  kind: 'plain' | 'soft' | 'poll';
  names: string[];           // property names after expect(...), e.g. ['not', 'toContain']
  matcherArgs: ts.NodeArray<ts.Expression> | null;  // the arguments of the last call in the chain
};

export function readSource(file: string): ts.SourceFile {
  return ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
}

export function walk(node: ts.Node, visit: (n: ts.Node) => void): void {
  visit(node);
  node.forEachChild((child) => walk(child, visit));
}

export function line(source: ts.SourceFile, node: ts.Node): number {
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}

/** Every `Given(...)`, `When(...)` or `Then(...)` call with a pattern and a body. */
export function stepCalls(source: ts.SourceFile): Step[] {
  const steps: Step[] = [];
  walk(source, (node) => {
    if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression)) return;
    const keyword = node.expression.text;
    if (!STEP_KEYWORDS.has(keyword) || node.arguments.length < 2) return;
    const [patternArg, fn] = node.arguments;
    const pattern = ts.isStringLiteralLike(patternArg) ? patternArg.text : patternArg.getText(source);
    if (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) {
      steps.push({ keyword, pattern, body: fn.body, fn, call: node });
    }
  });
  return steps;
}

/** `expect(...)`, `expect.soft(...)` or `expect.poll(...)`, else null. */
export function expectKind(call: ts.CallExpression): 'plain' | 'soft' | 'poll' | null {
  const callee = call.expression;
  if (ts.isIdentifier(callee) && callee.text === 'expect') return 'plain';
  if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)
      && callee.expression.text === 'expect') {
    if (callee.name.text === 'soft') return 'soft';
    if (callee.name.text === 'poll') return 'poll';
  }
  return null;
}

/** Climb from an `expect(...)` call to the end of its matcher chain. */
export function expectChain(call: ts.CallExpression): ExpectChain | null {
  const kind = expectKind(call);
  if (!kind) return null;
  // Climb the matcher chain: expect(x).not.resolves.toBe(...)
  let top: ts.Node = call;
  const names: string[] = [];
  let matcherArgs: ts.NodeArray<ts.Expression> | null = null;
  while (true) {
    const parent: ts.Node = top.parent;
    if (ts.isPropertyAccessExpression(parent) && parent.expression === top) {
      names.push(parent.name.text);
      top = parent;
    } else if (ts.isCallExpression(parent) && parent.expression === top) {
      matcherArgs = parent.arguments;
      top = parent;
    } else if (ts.isParenthesizedExpression(parent) || ts.isNonNullExpression(parent)) {
      top = parent;
    } else {
      break;
    }
  }
  return { call, top, kind, names, matcherArgs };
}

/** Every expect chain under `node`, in source order. */
export function expectChains(node: ts.Node): ExpectChain[] {
  const chains: ExpectChain[] = [];
  walk(node, (n) => {
    if (!ts.isCallExpression(n)) return;
    const chain = expectChain(n);
    if (chain) chains.push(chain);
  });
  return chains;
}
