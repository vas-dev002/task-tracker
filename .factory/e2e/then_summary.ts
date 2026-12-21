// The `Then` steps of a steps folder and their `expect` counts (ADR 0027, point 8;
// the coverage-loss floor of the merge risk, scheme README step 4).
//
// Vendored by the Factory into .factory/e2e/ and run there by the Factory, on the
// step files of the base branch and of the PR head:
//
//     node then_summary.ts <steps-dir>
//
// Prints one JSON object: file name -> [{ "pattern": <step text>, "expects": <count> }],
// in source order. A count is the number of `expect`, `expect.soft` and
// `expect.poll` chains in the step's body. A missing folder prints `{}`. Exits 2
// on a usage error.

import fs from 'node:fs';
import path from 'node:path';

import { expectChains, readSource, stepCalls } from './step_ast.ts';

type ThenSummary = { pattern: string; expects: number };

function summarize(dir: string): Record<string, ThenSummary[]> {
  const summary: Record<string, ThenSummary[]> = {};
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.ts')).sort() : [];
  for (const file of files) {
    const source = readSource(path.join(dir, file));
    summary[file] = stepCalls(source)
      .filter((step) => step.keyword === 'Then')
      .map((step) => ({ pattern: step.pattern, expects: expectChains(step.body).length }));
  }
  return summary;
}

const [dir] = process.argv.slice(2);
if (!dir) {
  console.error('usage: node then_summary.ts <steps-dir>');
  process.exit(2);
}
console.log(JSON.stringify(summarize(dir)));
