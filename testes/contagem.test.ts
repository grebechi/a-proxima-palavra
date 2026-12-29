import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AFONSO } from '../src/afonso.ts';
import { aposta, conta, corta, falta, junta, repete } from '../src/previsao/contagem.ts';

const base = corta(AFONSO);
/** "telhado 57, sofá 29": as apostas com a porcentagem arredondada, como aparecem na tela. */
const lista = (digitado: string, b = base) => {
  const a = aposta(b, digitado);
  return a.chutes.map((c) => `${c.escrita} ${Math.round((c.vezes / a.total) * 100)}`).join(', ');
};

test('as apostas medidas no texto do Afonso', () => {
  assert.equal(lista('o Afonso foi para o'), 'telhado 57, sofá 29, quintal 14');
  assert.equal(lista('o Afonso subiu na'), 'mesa 40, estante 40, cerca 20');
  assert.equal(lista('o Afonso deitou em cima do'), 'celular 67, Gabriel 33');
  assert.equal(lista('o Afonso gosta de'), 'brincar 33, arranhar 17, outros 17, sol 17, caixa 17');
  assert.equal(lista('o Afonso come'), 'ração 67, petisco 33');
  assert.equal(lista('o Afonso dormiu a'), 'tarde 67, manhã 33');
  assert.equal(lista('o Afonso tem medo de'), 'cachorro 100');
  assert.equal(lista('o passarinho'), 'vai 67, foi 33');
});

test('"o Afonso pegou um" completa "passarinho" olhando só duas palavras', () => {
  const a = aposta(base, 'o Afonso pegou um');
  assert.equal(a.olhou, 'pegou um');
  assert.equal(a.n, 2);
  assert.deepEqual(a.nuncaVi, ['Afonso pegou um']);
  assert.deepEqual([a.total, a.chutes.length, a.chutes[0].escrita], [1, 1, 'passarinho']);
  assert.ok(AFONSO.includes('nunca pegou um passarinho'), 'o texto diz o contrário do que sai');
});

test('mais duas idas ao sofá empatam com o telhado', () => {
  const mais = corta(`${AFONSO}\nO Afonso foi para o sofá. O Afonso foi para o sofá.`);
  assert.equal(lista('o Afonso foi para o', mais), 'telhado 44, sofá 44, quintal 11');
});

test('o fim da frase é uma aposta como as outras', () => {
  assert.equal(lista('o Afonso foi para o telhado'), '. 75, de 25');
});

test('cada frase começa do zero', () => {
  assert.equal(lista('O Afonso dorme demais. o passarinho'), lista('o passarinho'));
  assert.equal(lista('O Afonso dorme demais.'), lista(''));
});

test('maiúscula e vírgula não mudam a conta', () => {
  assert.equal(lista('O AFONSO, foi para o'), lista('o Afonso foi para o'));
});

test('palavra que não está no texto fica sem aposta', () => {
  const a = aposta(base, 'computador quântico');
  assert.equal(a.olhou, null);
  assert.deepEqual(a.nuncaVi, ['computador quântico', 'quântico']);
  assert.deepEqual(a.chutes, []);
});

test('os lugares apontam para a sequência e para a palavra que veio depois', () => {
  for (const chute of aposta(base, 'o Afonso foi para o').chutes) {
    for (const [de, ate] of chute.lugares) {
      assert.equal(AFONSO.slice(base[de].inicio, base[ate - 1].fim), 'foi para o');
      assert.equal(AFONSO.slice(base[ate].inicio, base[ate].fim), chute.escrita);
    }
  }
});

test('os chutes somam o total', () => {
  for (const s of ['o', 'afonso', '.']) {
    const c = conta(base, [s]);
    assert.equal(c.chutes.reduce((soma, x) => soma + x.vezes, 0), c.total);
  }
});

test('corta: acento, hífen e pontuação repetida', () => {
  assert.deepEqual(corta('Batata-doce às seis?!\n\nÉ, sim...').map((p) => p.palavra), ['batata-doce', 'às', 'seis', '.', 'é', 'sim', '.']);
});

test('junta: espaço e ponto no lugar', () => {
  assert.equal(junta('', 'O'), 'O ');
  assert.equal(junta('o Afonso', 'foi'), 'o Afonso foi ');
  assert.equal(junta('o telhado ', '.'), 'o telhado. ');
});

test('quanto falta para o texto servir, e se algo se repete', () => {
  assert.deepEqual(falta('Oi.'), { caracteres: 197, palavras: 29 });
  assert.deepEqual(falta(AFONSO), { caracteres: 0, palavras: 0 });
  assert.equal(repete(base), true);
  assert.equal(repete(corta('um dois três. quatro cinco seis')), false);
});
