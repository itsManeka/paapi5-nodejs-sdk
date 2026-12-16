import { test } from 'node:test';
import assert from 'node:assert';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const WORKFLOWS_DIR = join(ROOT, '.github', 'workflows');
const EXPECTED_WORKFLOWS = ['actions-updates.yml', 'ci.yml', 'npm-publish.yml'];

const SHA_CHECKOUT = '3d3c42e5aac5ba805825da76410c181273ba90b1';

const USES_LINE = /^\s*(?:-\s+)?uses:\s*(\S+)(.*)$/;
const REMOTE_SHA_REF = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@([0-9a-f]{40})$/;
const VERSION_COMMENT = /^\s+#\s*v\d+(?:\.\d+)*\s*$/;

/** Retorna null se o `uses:` esta pinado; senao, o motivo da reprovacao. */
function checkUses(ref, rest, existsAt = (p) => existsSync(join(ROOT, p))) {
  if (ref.startsWith('./')) {
    return existsAt(ref) ? null : `acao local inexistente: ${ref}`;
  }
  if (!REMOTE_SHA_REF.test(ref)) {
    return `uses sem SHA de 40 hex (tag movel ou formato invalido): ${ref}`;
  }
  if (!VERSION_COMMENT.test(rest)) {
    return `SHA sem comentario de versao "# v<versao>": ${ref}`;
  }
  return null;
}

/** Lista `{ ref, rest }` de cada linha `uses:` do texto do workflow. */
function usesIn(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    const m = USES_LINE.exec(line);
    if (m) out.push({ ref: m[1], rest: m[2] });
  }
  return out;
}

test('C2516 every remote uses in each workflow is pinned by 40-hex SHA with # v<versao> comment', () => {
  const files = readdirSync(WORKFLOWS_DIR).filter((f) => /\.ya?ml$/.test(f));
  for (const expected of EXPECTED_WORKFLOWS) {
    assert.ok(files.includes(expected), `workflow esperado ausente: ${expected}`);
  }
  let total = 0;
  for (const file of files) {
    const uses = usesIn(readFileSync(join(WORKFLOWS_DIR, file), 'utf8'));
    assert.ok(uses.length > 0, `${file}: zero uses: encontrados`);
    for (const { ref, rest } of uses) {
      assert.equal(checkUses(ref, rest), null, `${file}: ${checkUses(ref, rest)}`);
    }
    total += uses.length;
  }
  assert.ok(total > 0, 'nenhum uses: nos workflows');
});

test('C2517 line checker rejects tag, branch, 39/41-hex SHA and missing comment, accepts existing local action', () => {
  assert.equal(SHA_CHECKOUT.length, 40, 'fixture SHA_CHECKOUT deve ter 40 hex');
  const sha39 = SHA_CHECKOUT.slice(0, -1);
  const sha41 = `${SHA_CHECKOUT}0`;

  assert.notEqual(checkUses('actions/checkout@v4', '  # v4'), null, 'tag movel aceita');
  assert.notEqual(checkUses('actions/checkout@main', '  # main'), null, 'branch aceita');
  assert.notEqual(checkUses(`actions/checkout@${sha39}`, '  # v7.0.1'), null, 'SHA de 39 hex aceito');
  assert.notEqual(checkUses(`actions/checkout@${sha41}`, '  # v7.0.1'), null, 'SHA de 41 hex aceito');
  assert.notEqual(checkUses(`actions/checkout@${SHA_CHECKOUT}`, ''), null, 'SHA sem comentario aceito');

  assert.equal(
    checkUses(`actions/checkout@${SHA_CHECKOUT}`, '  # v7.0.1'),
    null,
    'SHA de 40 hex com comentario recusado',
  );
  assert.equal(checkUses('./package.json', '', (p) => p === './package.json'), null, 'acao local existente recusada');
  assert.notEqual(
    checkUses('./scripts/acao-inexistente.mjs', '', (p) => p === './package.json'),
    null,
    'acao local inexistente aceita',
  );
});
