import { test } from 'node:test';
import assert from 'node:assert';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const CI = join(ROOT, '.github', 'workflows', 'ci.yml');

const readCi = () => readFileSync(CI, 'utf8');

/** Divide `jobs:` em blocos por job (chave com 2 espacos de indentacao). */
function parseJobs(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.indexOf('jobs:');
  assert.ok(start >= 0, 'secao jobs: ausente');
  const blocks = {};
  let current = null;
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break;
    const header = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(line);
    if (header) {
      current = header[1];
      blocks[current] = [];
      continue;
    }
    if (current) blocks[current].push(line);
  }
  return Object.fromEntries(Object.entries(blocks).map(([name, body]) => [name, body.join('\n')]));
}

function topLevel(text) {
  const lines = text.split(/\r?\n/);
  return lines.slice(0, lines.indexOf('jobs:')).join('\n');
}

test('C3212 ci.yml triggers: pull_request on master, workflow_call and schedule, no push', () => {
  const top = topLevel(readCi());
  assert.match(top, /^ {2}pull_request:\n {4}branches: \[ master \]$/m);
  assert.match(top, /^ {2}workflow_call:$/m);
  assert.match(top, /^ {2}schedule:$/m);
  assert.doesNotMatch(top, /^ {2}push:/m);
  assert.match(top, /^permissions:\n {2}contents: read$/m);
  assert.match(top, /^concurrency:$/m);
});

test('C3212 ci.yml audit job audits runtime deps only (--omit=dev)', () => {
  const audit = parseJobs(readCi()).audit;
  assert.match(audit, /run: npm audit --omit=dev --audit-level=high/);
});

test('C3212 ci.yml every job has timeout-minutes and checkout without persisted credentials', () => {
  const jobs = parseJobs(readCi());
  assert.deepEqual(Object.keys(jobs), ['test', 'audit']);
  for (const [name, body] of Object.entries(jobs)) {
    assert.match(body, /^ {4}timeout-minutes: \d+$/m, `job ${name} sem timeout-minutes`);
    assert.match(body, /persist-credentials: false/, `job ${name} sem persist-credentials: false`);
  }
});

test('C3212 ci.yml test job runs typecheck, tests and script tests on 22.x and 24.x', () => {
  const body = parseJobs(readCi()).test;
  assert.match(body, /node-version: \[22\.x, 24\.x\]/);
  for (const cmd of ['npm ci', 'npm run typecheck', 'npm test', 'npm run test:scripts']) {
    assert.match(body, new RegExp(`run: ${cmd}$`, 'm'), `passo ausente: ${cmd}`);
  }
});

test('ci.yml weekly schedule runs only the audit job', () => {
  const jobs = parseJobs(readCi());
  assert.match(jobs.test, /^ {4}if: github\.event_name != 'schedule'$/m, 'job test roda no cron');
  assert.doesNotMatch(jobs.audit, /^ {4}if:/m, 'audit precisa rodar no cron');
});

test('C3213 .nvmrc exists with 22', () => {
  const path = join(ROOT, '.nvmrc');
  assert.ok(existsSync(path), '.nvmrc ausente');
  assert.equal(readFileSync(path, 'utf8').trim(), '22');
});
