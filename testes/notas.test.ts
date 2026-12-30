import assert from 'node:assert/strict';
import { test } from 'node:test';
import guardado from '../src/modelo-do-afonso.json' with { type: 'json' };
import { filaDaResposta } from '../src/previsao/modelo.ts';
import { FRASES, NOTAS, total } from '../src/previsao/notas.ts';

test('as notas são as mesmas, e a frase muda quem ganha', () => {
  const totais = FRASES.map((f) => [total(NOTAS.telhado, f.pesos), total(NOTAS.ração, f.pesos)]);
  assert.deepEqual(totais, [[6, -4], [-4, 6]]);
});

test('no modelo de verdade, o que a tela diz sobre as filas de números', () => {
  const fila = (p: string) => filaDaResposta(guardado, p);
  const perto = (a: string, b: string) => fila(a).map((x, i) => Math.abs(x - fila(b)[i]) < 0.5);
  assert.deepEqual(perto('telhado', 'sofá'), [true, true, true, true, true, true]);
  assert.ok(perto('telhado', 'mesa').filter(Boolean).length <= 2, 'mesa fica longe de telhado');
  assert.equal(perto('passarinho', 'mesa')[0], true, 'só com o primeiro número, parecem iguais');
  assert.ok(perto('passarinho', 'mesa').filter((x) => !x).length >= 3, 'com os seis, não');
});
