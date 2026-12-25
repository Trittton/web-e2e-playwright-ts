// Runs the suite once per injected fault and compares the tests that failed
// with the tests that should have failed. A fault nobody notices is an error,
// and so is a test that fails for a fault it has nothing to do with.
import { execFile } from 'node:child_process';

const PARALLEL_RUNS = 2;

const expectations = {
  'catalogue shows a wrong price': ['search shows exactly the matching products with their prices'],
  'rejected login shows no reason': ['a wrong password is rejected with a reason'],
  'quantity change is not saved': ['changing the quantity updates the total and is saved'],
  'delivery is not added to the total': [
    'the review adds One Day Delivery to the total',
    'the review adds Fast Delivery to the total',
  ],
  'order is missing from the history': [
    'a paid order is stored, shown in the history and leaves the basket empty',
  ],
};

async function failedTests(fault, index) {
  const { stdout, stderr } = await new Promise((resolve) => {
    execFile(
      process.execPath,
      [
        'node_modules/@playwright/test/cli.js',
        'test',
        '--project=chromium',
        '--reporter=json',
        '--workers=2',
        `--output=test-results/fault-${index}`,
      ],
      { env: { ...process.env, FAULT: fault, CI: '' }, maxBuffer: 64 * 1024 * 1024 },
      // The exit code is ignored on purpose: these runs are supposed to fail.
      (_error, out, err) => resolve({ stdout: out, stderr: err }),
    );
  });
  let report;
  try {
    report = JSON.parse(stdout);
  } catch {
    throw new Error(`The run did not produce a report:\n${stdout}\n${stderr}`);
  }
  if (report.errors.length > 0) throw new Error(report.errors.map((e) => e.message).join('\n'));

  const specs = [];
  const collect = (suite) => {
    specs.push(...(suite.specs ?? []));
    (suite.suites ?? []).forEach(collect);
  };
  report.suites.forEach(collect);
  return specs.filter((spec) => !spec.ok).map((spec) => spec.title);
}

const faults = Object.entries(expectations);
const results = [];
const queue = [...faults.keys()];
await Promise.all(
  Array.from({ length: PARALLEL_RUNS }, async () => {
    for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
      results[index] = await failedTests(faults[index][0], index);
    }
  }),
);

let problems = 0;
for (const [index, [fault, expected]] of faults.entries()) {
  const actual = results[index];
  const missed = expected.filter((title) => !actual.includes(title));
  const unrelated = actual.filter((title) => !expected.includes(title));
  const ok = missed.length === 0 && unrelated.length === 0;
  if (!ok) problems += 1;

  console.log(`${ok ? 'caught' : 'WRONG '}  ${fault}`);
  for (const title of actual) console.log(`          failed: ${title}`);
  for (const title of missed) console.log(`          NOT NOTICED BY: ${title}`);
  for (const title of unrelated) console.log(`          UNRELATED: ${title}`);
}

console.log(`\n${faults.length - problems} of ${faults.length} faults caught by the right tests`);
process.exit(problems === 0 ? 0 : 1);
