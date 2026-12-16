import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const WORKFLOW = join(here, '..', '.github', 'workflows', 'npm-publish.yml');
const CI_WORKFLOW = join(here, '..', '.github', 'workflows', 'ci.yml');

/** Texto do workflow antes da secao `jobs:` (permissoes de nivel de workflow). */
function topLevel(text) {
  const lines = text.split(/\r?\n/);
  const start = lines.indexOf('jobs:');
  assert.ok(start >= 0, 'secao jobs: ausente');
  return lines.slice(0, start).join('\n');
}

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

/** Bloco `permissions:` de um job (4 espacos, filhos com 6). Vazio se o job nao declara. */
function jobPermissions(job) {
  const lines = job.split('\n');
  const i = lines.findIndex((l) => /^ {4}permissions:\s*$/.test(l));
  if (i < 0) return '';
  const out = [];
  for (const line of lines.slice(i + 1)) {
    if (!/^ {6}\S/.test(line)) break;
    out.push(line);
  }
  return out.join('\n');
}

const readWorkflow = () => readFileSync(WORKFLOW, 'utf8');

test('publish step uses --provenance', () => {
  const jobs = parseJobs(readWorkflow());
  const publishStep = jobs.publish.split('\n').find((l) => /npm publish\b/.test(l));
  assert.ok(publishStep, 'passo com `npm publish` ausente no job publish');
  assert.match(publishStep, /--provenance/);
  assert.match(publishStep, /--access public/);
});

test('id-token write only in publish job', () => {
  const text = readWorkflow();
  const jobs = parseJobs(text);
  assert.match(jobPermissions(jobs.publish), /^ {6}id-token: write$/m);
  assert.doesNotMatch(topLevel(text), /id-token/);
  for (const [name, body] of Object.entries(jobs)) {
    if (name !== 'publish') assert.doesNotMatch(body, /id-token/, `job ${name} nao deve ter id-token`);
  }
});

test('C3212 publish job keeps if (push on master only) and needs ci', () => {
  const lines = parseJobs(readWorkflow()).publish.split('\n');
  assert.ok(
    lines.includes("    if: github.event_name == 'push' && github.ref == 'refs/heads/master'"),
    'if: de push em master alterado ou ausente',
  );
  assert.ok(lines.includes('    needs: ci'), 'needs: ci alterado ou ausente');
});

test('C3212 trigger is push on master only, without main and without pull_request', () => {
  const top = topLevel(readWorkflow());
  assert.match(top, /^ {2}push:\n {4}branches: \[ master \]$/m);
  assert.doesNotMatch(top, /\bmain\b/);
  assert.doesNotMatch(top, /pull_request/);
});

test('C3212 ci job calls the reusable ci.yml and the publish file has no matrix nor audit', () => {
  const text = readWorkflow();
  const jobs = parseJobs(text);
  assert.ok(jobs.ci.split('\n').includes('    uses: ./.github/workflows/ci.yml'), 'job ci deve chamar ./.github/workflows/ci.yml');
  assert.doesNotMatch(text, /matrix/);
  assert.doesNotMatch(text, /npm audit/);
  assert.deepEqual(Object.keys(jobs), ['ci', 'publish']);
});

test('publish workflow has concurrency and publish job has timeout-minutes', () => {
  const text = readWorkflow();
  assert.match(topLevel(text), /^concurrency:$/m);
  assert.match(parseJobs(text).publish, /^ {4}timeout-minutes: \d+$/m);
});

test('C2513 publish job and whole file carry neither NPM_TOKEN nor NODE_AUTH_TOKEN', () => {
  const text = readWorkflow();
  const jobs = parseJobs(text);
  assert.doesNotMatch(jobs.publish, /NPM_TOKEN/);
  assert.doesNotMatch(jobs.publish, /NODE_AUTH_TOKEN/);
  assert.doesNotMatch(text, /NPM_TOKEN/);
  assert.doesNotMatch(text, /NODE_AUTH_TOKEN/);
});

test('C2514 npm >= 11.5.1 pinned to an exact version is installed globally in publish before npm publish', () => {
  const lines = parseJobs(readWorkflow()).publish.split('\n');
  const install = lines.findIndex((l) => /npm install -g npm@\d+\.\d+\.\d+(\s|$)/.test(l));
  const publish = lines.findIndex((l) => /npm publish\b/.test(l));
  assert.ok(install >= 0, 'passo `npm install -g npm@<x.y.z>` (versao exata, sem ^/~/tag) ausente no job publish');
  const [major, minor, patch] = lines[install].match(/npm@(\d+)\.(\d+)\.(\d+)/).slice(1).map(Number);
  const atLeast = major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1)));
  assert.ok(atLeast, `npm ${major}.${minor}.${patch} abaixo do minimo 11.5.1 do Trusted Publishing`);
  assert.ok(publish >= 0, 'passo `npm publish` ausente no job publish');
  assert.ok(install < publish, 'npm install -g deve vir antes do npm publish');
});

test('C2515 C3212 ci.yml test matrix has 22.x and 24.x and not 20.x', () => {
  const ci = parseJobs(readFileSync(CI_WORKFLOW, 'utf8')).test;
  const matrix = ci.split('\n').find((l) => /^\s+node-version:\s*\[/.test(l));
  assert.ok(matrix, 'matriz node-version ausente no job test do ci.yml');
  assert.match(matrix, /22\.x/);
  assert.match(matrix, /24\.x/);
  assert.doesNotMatch(matrix, /20\.x/);
});

test('environment npm-publish', () => {
  const lines = parseJobs(readWorkflow()).publish.split('\n');
  assert.ok(lines.includes('    environment: npm-publish'), 'environment: npm-publish ausente no job publish');
});
