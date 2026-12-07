// Testes da operação segura dos servidores (scripts/devctl.sh).
// Usam o ponto de injeção (diretório de estado temporário e portas livres), por isso
// nunca tocam no servidor real da 5177/4177. Todo processo de teste é filho deste teste.
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const ROOT = resolve('.');
const DEVCTL = join(ROOT, 'scripts/devctl.sh');
const children = [];
const dirs = [];

afterEach(() => {
  while (children.length) {
    const child = children.pop();
    try { child.kill('SIGKILL'); } catch { /* já encerrado */ }
  }
  while (dirs.length) rmSync(dirs.pop(), { recursive: true, force: true });
});

const alive = (pid) => {
  try { process.kill(pid, 0); return true; } catch { return false; }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function freePort() {
  return new Promise((ok, fail) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => ok(port));
    });
    s.on('error', fail);
  });
}

const stateDir = () => {
  const d = mkdtempSync(join(tmpdir(), 'kalloyer-devctl-'));
  dirs.push(d);
  return d;
};

const LISTEN = (port) => `require('net').createServer().listen(${port},'127.0.0.1');setInterval(()=>{},1e6)`;
const IDLE = 'setInterval(()=>{},1e6)';

/** Inicia um processo de teste. cwd e o argumento "astro" definem se ele imita o servidor do projeto. */
async function decoy({ code, cwd, port }) {
  const child = spawn(process.execPath, ['-e', code, 'astro'], { cwd, stdio: 'ignore' });
  children.push(child);
  if (port) {
    for (let i = 0; i < 50; i++) {
      const open = await new Promise((r) => {
        const c = net.connect(port, '127.0.0.1', () => { c.destroy(); r(true); });
        c.on('error', () => r(false));
      });
      if (open) break;
      await sleep(100);
    }
  } else {
    await sleep(300);
  }
  return child;
}

// Assíncrono de propósito: o processo de teste é filho deste Node e só é reaproveitado
// (sai da condição de zumbi) se o laço de eventos continuar rodando durante o devctl.
function devctl(action, { dir, port, kind = 'dev', env: extra }) {
  const env = { ...process.env };
  delete env.DEVCTL_STATE_DIR; delete env.DEVCTL_DEV_PORT; delete env.DEVCTL_PREVIEW_PORT;
  if (dir) env.DEVCTL_STATE_DIR = dir;
  if (port) env[kind === 'dev' ? 'DEVCTL_DEV_PORT' : 'DEVCTL_PREVIEW_PORT'] = String(port);
  Object.assign(env, extra);
  return new Promise((resolveRun) => {
    const child = spawn(DEVCTL, [kind, action], { env });
    let out = '';
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { out += d; });
    const timer = setTimeout(() => child.kill('SIGKILL'), 60000);
    child.on('close', (rc) => { clearTimeout(timer); resolveRun({ rc, out }); });
  });
}

const writeMeta = (dir, pid, kind = 'dev') =>
  writeFileSync(join(dir, `${kind}.json`), `{\n\t"pid": ${pid}\n}\n`);

test('parado: sem controle e porta livre', async () => {
  const dir = stateDir();
  const port = await freePort();
  const r = await devctl('status', { dir, port });
  assert.equal(r.rc, 0);
  assert.match(r.out, /parado/);
  assert.equal((await devctl('down', { dir, port })).rc, 0);
});

test('PID obsoleto: down só limpa o arquivo de controle', async () => {
  const dir = stateDir();
  const port = await freePort();
  const dead = await decoy({ code: 'process.exit(0)', cwd: ROOT });
  if (dead.exitCode === null) await new Promise((r) => dead.on('exit', r));
  writeMeta(dir, dead.pid);
  const s = await devctl('status', { dir, port });
  assert.equal(s.rc, 1);
  assert.match(s.out, /obsoleto/);
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 0);
  assert.equal(existsSync(join(dir, 'dev.json')), false);
});

test('processo de terceiro (outro cwd, sem "astro"): nunca é encerrado', async () => {
  const dir = stateDir();
  const port = await freePort();
  const other = await decoy({ code: IDLE, cwd: tmpdir() });
  // Sem "astro" no comando: spawn direto, sem o argumento extra.
  const plain = spawn('sleep', ['120'], { cwd: tmpdir(), stdio: 'ignore' });
  children.push(plain);
  await sleep(200);
  writeMeta(dir, plain.pid);
  assert.match((await devctl('status', { dir, port })).out, /outro programa/);
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 0);
  assert.ok(alive(plain.pid), 'o processo de terceiro foi encerrado');
  assert.ok(alive(other.pid));
  assert.equal(existsSync(join(dir, 'dev.json')), false, 'controle obsoleto deveria ser removido');
});

test('cwd e comando aparentemente válidos, mas sem posse da porta: identidade não comprovada', async () => {
  const dir = stateDir();
  const port = await freePort();
  const lookalike = await decoy({ code: IDLE, cwd: ROOT });
  writeMeta(dir, lookalike.pid);
  const s = await devctl('status', { dir, port });
  assert.equal(s.rc, 1);
  assert.match(s.out, /NÃO comprovada/);
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 2);
  assert.ok(alive(lookalike.pid), 'processo sem posse da porta foi encerrado');
  assert.equal(existsSync(join(dir, 'dev.json')), true, 'o controle deve permanecer para diagnóstico');
});

test('cwd e comando válidos, porta ocupada por terceiro: nenhum dos dois é encerrado', async () => {
  const dir = stateDir();
  const port = await freePort();
  const owner = await decoy({ code: LISTEN(port), cwd: tmpdir(), port });
  const lookalike = await decoy({ code: IDLE, cwd: ROOT });
  writeMeta(dir, lookalike.pid);
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 2);
  assert.match(d.out, /NÃO comprovada/);
  assert.ok(alive(lookalike.pid));
  assert.ok(alive(owner.pid), 'o dono da porta (terceiro) foi encerrado');
});

test('dono da porta com outro cwd: tratado como programa de outro projeto', async () => {
  const dir = stateDir();
  const port = await freePort();
  const owner = await decoy({ code: LISTEN(port), cwd: tmpdir(), port });
  writeMeta(dir, owner.pid);
  assert.match((await devctl('status', { dir, port })).out, /outro programa/);
  assert.equal((await devctl('down', { dir, port })).rc, 0);
  assert.ok(alive(owner.pid), 'processo de outro diretório foi encerrado');
});

test('sem controle e porta de terceiro: down e status não encerram nada', async () => {
  const dir = stateDir();
  const port = await freePort();
  const owner = await decoy({ code: LISTEN(port), cwd: ROOT, port });
  const s = await devctl('status', { dir, port });
  assert.equal(s.rc, 1);
  assert.match(s.out, /ocupada por outro processo/);
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 0);
  assert.match(d.out, /Nada foi encerrado/);
  assert.ok(alive(owner.pid));
});

test('servidor comprovado (cwd, comando e posse da porta): é encerrado pelo sinal verificado', async () => {
  const dir = stateDir();
  const port = await freePort();
  const server = await decoy({ code: LISTEN(port), cwd: ROOT, port });
  writeMeta(dir, server.pid);
  const s = await devctl('status', { dir, port });
  assert.equal(s.rc, 0, s.out);
  assert.match(s.out, /em execução/);
  const exited = new Promise((r) => server.on('exit', r));
  const d = await devctl('down', { dir, port });
  assert.equal(d.rc, 0, d.out);
  await exited;
  assert.equal(alive(server.pid), false);
  assert.equal(existsSync(join(dir, 'dev.json')), false);
});

test("'up' fica desativado nos modos de teste (não toca no servidor real)", async () => {
  const dir = stateDir();
  const port = await freePort();
  assert.equal((await devctl('up', { dir, port })).rc, 64);
});

test('preview usa a mesma proteção (estado e porta próprios)', async () => {
  const dir = stateDir();
  const port = await freePort();
  const lookalike = await decoy({ code: IDLE, cwd: ROOT });
  writeMeta(dir, lookalike.pid, 'preview');
  const d = await devctl('down', { dir, port, kind: 'preview' });
  assert.equal(d.rc, 2);
  assert.ok(alive(lookalike.pid));
});

test('cwd do projeto e dono da porta, mas sem "astro" no comando: não é encerrado', async () => {
  const dir = stateDir();
  const port = await freePort();
  // Sem o argumento "astro": spawn direto de node com o código de escuta.
  const child = spawn(process.execPath, ['-e', LISTEN(port).replace(/astro/g, '')], { cwd: ROOT, stdio: 'ignore' });
  children.push(child);
  for (let i = 0; i < 50 && !(await new Promise((r) => { const c = net.connect(port, '127.0.0.1', () => { c.destroy(); r(true); }); c.on('error', () => r(false)); })); i++) await sleep(100);
  writeMeta(dir, child.pid);
  assert.match((await devctl('status', { dir, port })).out, /outro programa/);
  assert.equal((await devctl('down', { dir, port })).rc, 0);
  assert.ok(alive(child.pid), 'processo sem "astro" no comando foi encerrado');
});

test('outro cwd e comando com "astro" listado no controle: removido o controle, processo preservado', async () => {
  const dir = stateDir();
  const port = await freePort();
  const other = await decoy({ code: IDLE, cwd: tmpdir() });
  writeMeta(dir, other.pid);
  assert.equal((await devctl('down', { dir, port })).rc, 0);
  assert.ok(alive(other.pid));
  assert.equal(existsSync(join(dir, 'dev.json')), false);
});

test('modo de teste recusa portas reais, diretório .astro e configuração incompleta', async () => {
  const dir = stateDir();
  const port = await freePort();
  assert.equal((await devctl('down', { dir, port: 5177 })).rc, 64);
  assert.equal((await devctl('down', { dir, port: 4177, kind: 'preview' })).rc, 64);
  assert.equal((await devctl('down', { dir: '.astro', port })).rc, 64);
  assert.equal((await devctl('down', { port })).rc, 64, 'porta sem diretório de estado');
  assert.equal((await devctl('down', { dir })).rc, 64, 'diretório de estado sem porta');
});
