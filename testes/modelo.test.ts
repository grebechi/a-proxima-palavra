import assert from 'node:assert/strict';
import { test } from 'node:test';
import guardado from '../src/modelo-do-afonso.json' with { type: 'json' };
import { AFONSO } from '../src/afonso.ts';
import { aposta, corta, PONTO } from '../src/previsao/contagem.ts';
import { apostaDoModelo, treina, treinaEmVoltas } from '../src/previsao/modelo.ts';

const perto = (a: number, b: number, margem: number, oque: string) => assert.ok(Math.abs(a - b) <= margem, `${oque}: ${a} e ${b}`);

test('só com os números, o modelo chega perto da contagem', () => {
  const contado = aposta(corta(AFONSO), 'foi para o'), notas = apostaDoModelo(guardado, ['foi', 'para', 'o']);
  for (const c of contado.chutes) perto(notas.find((n) => n.resposta === c.escrita)!.chance, c.vezes / contado.total, 0.03, c.escrita);
  assert.equal(apostaDoModelo(guardado, ['afonso', 'pegou', 'um'])[0].resposta, 'passarinho');
});

test('as chances somam 100% e nenhuma é zero', () => {
  const notas = apostaDoModelo(guardado, ['afonso', 'gosta', 'de']);
  perto(notas.reduce((s, n) => s + n.chance, 0), 1, 1e-9, 'soma');
  assert.ok(notas.every((n) => n.chance > 0));
});

test('a conta aberta fecha com a nota', () => {
  const [n] = apostaDoModelo(guardado, ['foi', 'para', 'o']);
  perto(n.partes.reduce((s, p) => s + p.dela.reduce((t, x, i) => t + x * p.daResposta[i], 0), n.soDela), n.nota, 1e-9, 'nota');
});

test('o modelo guardado é o do texto de agora (se falhar: npm run modelo)', () => {
  assert.deepEqual(new Set(guardado.palavras), new Set([PONTO, ...corta(AFONSO).map((p) => p.palavra)]));
  const agora = apostaDoModelo(treina(AFONSO), ['foi', 'para', 'o']), antes = apostaDoModelo(guardado, ['foi', 'para', 'o']);
  perto(agora[0].chance, antes[0].chance, 0.01, agora[0].resposta);
});

test('aprende outro texto, mesmo sem ponto no fim', () => {
  const outro = 'Eu gosto de café. Eu gosto de café. Eu gosto de pão. Ela gosta de pão';
  const [primeira, segunda] = apostaDoModelo(treina(outro), ['eu', 'gosto', 'de']);
  assert.deepEqual([primeira.resposta, segunda.resposta], ['café', 'pão']);
  perto(primeira.chance, 2 / 3, 0.05, 'café');
});

test('para em cada volta, dos números sorteados até o fim', () => {
  const voltas = [];
  for (const v of treinaEmVoltas('Um dois. Um dois.', 4)) voltas.push(v.volta);
  assert.deepEqual(voltas, [0, 1, 2, 3, 4]);
});
