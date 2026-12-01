import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const WORKFLOW = join(here, '..', '.github', 'workflows', 'npm-publish.yml');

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

test('publish job keeps if and needs', () => {
  const lines = parseJobs(readWorkflow()).publish.split('\n');
  assert.ok(
    lines.includes(
      "    if: github.event_name == 'push' && (github.ref == 'refs/heads/master' || github.ref == 'refs/heads/main')",
    ),
    'if: de push em master/main alterado ou ausente',
  );
  assert.ok(lines.includes('    needs: ci'), 'needs: ci alterado ou ausente');
});

test('environment npm-publish', () => {
  const lines = parseJobs(readWorkflow()).publish.split('\n');
  assert.ok(lines.includes('    environment: npm-publish'), 'environment: npm-publish ausente no job publish');
});
