// Resumo por navegador (10.5I.1). Um teste com falha real conhecida (knownFailure)
// termina bem para o Playwright; aqui ele aparece à parte, e não entre os aprovados.
const strip = (s) => s.replace(/\x1b\[[0-9;]*m/g, '');

export default class BrowsersReporter {
  onBegin(config, suite) { this.suite = suite; }

  onTestEnd(test, result) {
    if (test.outcome() !== 'unexpected') return;
    const message = strip(result.error?.message ?? result.status).split('\n').slice(0, 14).join('\n    ');
    console.log(`  FALHA [${test.parent.project().name}] ${test.titlePath().slice(2).join(' › ')}\n    ${message}`);
  }

  onError(error) { console.log(strip(error.message ?? String(error))); }

  onEnd(result) {
    const groups = new Map();
    for (const test of this.suite.allTests()) {
      const name = test.parent.project().name;
      if (!groups.has(name)) groups.set(name, { ok: 0, bad: 0, none: 0, known: [], skipped: [], simulated: [] });
      const g = groups.get(name);
      const title = test.titlePath().slice(2).join(' › ');
      const last = test.results.at(-1);
      const notes = [...test.annotations, ...(last?.annotations ?? [])];
      const has = (type) => notes.some((a) => a.type === type);
      const note = (type) => notes.find((a) => a.type === type)?.description ?? 'sem motivo registrado';
      if (!last || last.status === 'interrupted' || (last.status === 'skipped' && test.expectedStatus !== 'skipped')) g.none += 1;
      else if (test.outcome() === 'skipped') g.skipped.push(`${title}: ${note('skip')}`);
      else if (test.outcome() !== 'expected') g.bad += 1;
      else if (has('falha real')) g.known.push(`${title}: ${note('falha real')}`);
      else {
        g.ok += 1;
        if (has('simulação')) g.simulated.push(title);
      }
    }
    for (const [name, g] of groups) {
      console.log(`\n${name}: ${g.ok + g.bad + g.none + g.known.length + g.skipped.length} testes, ${g.ok} aprovados (${g.simulated.length} por simulação), ${g.bad} falhas novas, ${g.known.length} falhas reais conhecidas, ${g.skipped.length} não aplicáveis, ${g.none} não executados`);
      for (const line of g.known) console.log(`  falha real conhecida: ${line}`);
      for (const line of g.skipped) console.log(`  não aplicável: ${line}`);
      for (const line of g.simulated) console.log(`  por simulação: ${line}`);
    }
    const known = [...groups.values()].reduce((n, g) => n + g.known.length, 0);
    console.log(`\nresultado: ${result.status === 'passed' ? `nenhuma falha nova, ${known} testes com falha real conhecida (não são aprovações)` : result.status}`);
  }
}
