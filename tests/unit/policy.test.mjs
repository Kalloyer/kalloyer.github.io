import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { PUBLICATION, VALIDATION } from '../helpers/workflow-policy.mjs';

const tracked = () =>
  execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter(Boolean);

const BINARY = /\.(png|ico|webp|pdf|woff2)$/i;
// Acentos e caixa: a comparação é em UTF-8 e sem distinção de maiúsculas.
const textFiles = () => tracked().filter((f) => !BINARY.test(f) && existsSync(f));

test('configuração do Astro: estático, domínio na raiz, sem adapter SSR', () => {
  const config = readFileSync('astro.config.mjs', 'utf8');
  assert.match(config, /site: 'https:\/\/kalloyer\.github\.io\/'/);
  assert.match(config, /base: '\/'/);
  assert.match(config, /output: 'static'/);
  assert.match(config, /strictPort: true/);
  assert.match(config, /host: '127\.0\.0\.1'/);
  assert.doesNotMatch(config, /adapter/);
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  assert.ok(!deps.some((d) => /^@astrojs\/(node|vercel|netlify|cloudflare)$/.test(d)));
  assert.ok(!deps.some((d) => /^(react|react-dom|motion|framer-motion)$/.test(d)));
});

test('dependências diretas com versão exata (sem ^ nem ~)', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  for (const [name, range] of Object.entries({ ...pkg.dependencies, ...pkg.devDependencies })) {
    assert.match(range, /^\d+\.\d+\.\d+$/, `${name}: ${range}`);
  }
});

test('no .github só existem os workflows de validação e de publicação manual', () => {
  assert.deepEqual(tracked().filter((f) => f.startsWith('.github/')).sort(), [PUBLICATION, VALIDATION]);
});

test('materiais privados e resíduos operacionais não estão versionados', () => {
  const bad = tracked().filter((f) =>
    /(^|\/)(CONTENT_[A-Z_]+\.md|PROTOTYPE_NOTES\.md|\.env(\..*)?|node_modules|dist|\.astro|test-results|playwright-report)(\/|$)/.test(f) ||
    /^docs\/(content|design\/(prototypes|references))\//.test(f),
  );
  assert.deepEqual(bad, []);
});

test('arquivos de texto não contêm caminhos locais, e-mails pessoais nem credenciais', () => {
  const offenders = [];
  for (const file of textFiles()) {
    if (file === 'package-lock.json') continue;
    const text = readFileSync(file, 'utf8');
    const emails = [...text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)]
      .map((m) => m[0])
      .filter((e) => !/@users\.noreply\.github\.com$/.test(e));
    if (emails.length) offenders.push(`${file}: e-mail ${emails[0]}`);
    if (/\/home\/[a-z]|C:\\Users\\|\/Users\/[a-z]/i.test(text)) offenders.push(`${file}: caminho local`);
    if (/gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk-[A-Za-z0-9]{32,}/.test(text)) {
      offenders.push(`${file}: possível credencial`);
    }
  }
  assert.deepEqual(offenders, []);
});

test('lista privada de termos restritos (opcional): nenhum arquivo versionado a contém', (t) => {
  const list = process.env.RESTRICTED_TERMS_FILE;
  if (!list || !existsSync(list)) {
    t.skip('RESTRICTED_TERMS_FILE não definido');
    return;
  }
  const terms = readFileSync(list, 'utf8').split('\n').map((s) => s.trim()).filter(Boolean);
  assert.ok(terms.length > 0, 'lista vazia');
  let hits = 0;
  for (const file of tracked().filter((f) => existsSync(f))) {
    const buf = readFileSync(file);
    // Binários: só bytes exatos (decodificar ruído em UTF-8 geraria falsos positivos).
    const text = BINARY.test(file) ? '' : buf.toString('utf8').toLowerCase();
    if (terms.some((term) => (text && text.includes(term.toLowerCase())) || buf.includes(Buffer.from(term, 'utf8')))) hits += 1;
  }
  // Só a contagem é exibida: os termos são privados.
  assert.equal(hits, 0, `${hits} arquivo(s) com termos restritos`);
});
