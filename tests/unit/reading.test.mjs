// 10.5I.3: bloco em leitura (P4, decisão 1-B) e ?lang atualizado só quando já existe (A11, 2-B).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseAnchor, correction, nearestScroll, withLang } from '../../src/scripts/lib/reading.js';

const b = (top, height) => ({ top, height });

test('bloco em leitura: o menor que cruza a linha, pela fração acima dela', () => {
  const r = chooseAnchor([b(0, 300), b(40, 100), b(200, 50)], [], 64, 800);
  assert.deepEqual(r, { kind: 'block', anchor: { index: 1, mode: 'fraction', fraction: 0.24 } });
});

test('topo exatamente na linha conta; fim exatamente na linha não conta', () => {
  assert.equal(chooseAnchor([b(64, 10)], [], 64, 800).anchor.index, 0);
  assert.equal(chooseAnchor([b(54, 10)], [], 64, 800), null);
});

test('sem bloco na linha: o primeiro abaixo dela na janela, à mesma distância', () => {
  assert.deepEqual(chooseAnchor([b(-200, 100), b(120, 40), b(300, 40)], [b(-500, 2000)], 64, 800),
    { kind: 'below', anchor: { index: 1, mode: 'offset', fraction: 0 } });
});

test('sem bloco na janela: a seção que cruza a linha; sem ela, nada', () => {
  assert.deepEqual(chooseAnchor([b(900, 40)], [b(-100, 400), b(300, 400)], 64, 800),
    { kind: 'section', anchor: { index: 0, mode: 'fraction', fraction: 0.41 } });
  assert.equal(chooseAnchor([b(900, 40)], [b(100, 400)], 64, 800), null);
  assert.equal(chooseAnchor([], [], 64, 800), null);
  assert.equal(chooseAnchor([b(0, 0)], [], 64, 800), null);
});

test('correção: devolve o ponto preservado ao mesmo lugar da janela', () => {
  const fraction = { index: 0, mode: 'fraction', fraction: 0.5 };
  assert.equal(correction(b(0, 100), b(30, 160), fraction), 60);
  assert.equal(correction(b(0, 100), b(0, 100), fraction), 0);
  assert.equal(correction(b(100, 40), b(70, 90), { index: 0, mode: 'offset', fraction: 0 }), -30);
});

test('rolagem inteira: a mais próxima; no meio pixel, a de menor movimento, sem acumular na ida e volta (L-14)', () => {
  assert.equal(nearestScroll(100, 172.4), 172);
  assert.equal(nearestScroll(100, 172.6), 173);
  assert.equal(nearestScroll(100, 172.5), 172);
  assert.equal(nearestScroll(100, 27.5), 28);
  assert.equal(nearestScroll(100, 100.5), 100);
  assert.equal(nearestScroll(100, 99.4), 99);
  assert.equal(nearestScroll(100.4, 100.4), 100);
  for (const step of [172.5, 172.5 + 1e-9, 172.5 - 1e-9, 0.5, 33.25, 33.75]) {
    let y = 10000;
    for (let i = 0; i < 50; i += 1) y = nearestScroll(nearestScroll(y, y + step), nearestScroll(y, y + step) - step);
    assert.equal(y, 10000, `passo ${step}`);
  }
});

test('?lang: troca só o primeiro, preserva o resto byte a byte; sem ele, null', () => {
  assert.equal(withLang('?lang=pt', 'en'), '?lang=en');
  assert.equal(withLang('?a=1%20b&lang=xx&c=+', 'pt'), '?a=1%20b&lang=pt&c=+');
  assert.equal(withLang('?lang=pt&lang=en', 'en'), '?lang=en&lang=en');
  assert.equal(withLang('?lang', 'en'), '?lang=en');
  assert.equal(withLang('?lang=&x', 'en'), '?lang=en&x');
  assert.equal(withLang('', 'en'), null);
  assert.equal(withLang('?xlang=pt&language=en', 'en'), null);
  assert.equal(withLang('?LANG=pt', 'en'), null);
});
