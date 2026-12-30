// O mesmo palpite, mas sem guardar o texto: só números. É um modelo minúsculo, para mostrar a ideia.
//
// Cada palavra do texto vira uma fila de 6 números, que é como ela entra na conta.
// Cada palavra que pode ser a resposta tem outros 18: 6 para cada uma das 3 palavras de trás. E mais 1 número só dela.
//
// Para apostar:
//   nota da resposta = os números das 3 palavras × os 18 da resposta, tudo somado, + o número só dela
//   chance = as notas de todas as respostas transformadas em fatias de 100% (essa parte se chama softmax)
//
// Para treinar: começa com números sorteados, aposta em todas as palavras do texto, vê o quanto errou
// e muda cada número um pouquinho na direção que erra menos. Depois repete.
import { corta, PALAVRAS_PARA_TRAS, PONTO } from './contagem.ts';

export const TAMANHO = 6; // números por palavra
const ENTRADA = PALAVRAS_PARA_TRAS * TAMANHO; // 18

/** Os números ficam numa lista só, nesta ordem: as filas das palavras, os 18 de cada resposta, e o número só dela. */
export type Modelo = { palavras: string[]; numeros: number[] };
export type Volta = { volta: number; voltas: number; numeros: Float32Array };

export type Parte = { palavra: string; dela: number[]; daResposta: number[]; soma: number };
export type Nota = { resposta: string; partes: Parte[]; soDela: number; nota: number; chance: number };

/** Os 6 primeiros números de uma palavra como resposta: os que combinam com a palavra mais distante das três de trás. */
export function filaDaResposta({ palavras, numeros }: Modelo, palavra: string): number[] {
  const inicio = palavras.length * TAMANHO + palavras.indexOf(palavra) * ENTRADA;
  return numeros.slice(inicio, inicio + TAMANHO);
}

/** Aposta com um modelo pronto. Devolve todas as respostas, da maior chance para a menor, com a conta aberta. */
export function apostaDoModelo({ palavras, numeros }: Modelo, tres: string[]): Nota[] {
  const respostas = palavras.length * TAMANHO; // onde começam os 18 de cada resposta
  const sos = respostas + palavras.length * ENTRADA; // onde começam os números "só dela"

  const notas = palavras.map((resposta, r) => {
    const partes = tres.map((palavra, lugar) => {
      const a = palavras.indexOf(palavra) * TAMANHO;
      const b = respostas + r * ENTRADA + lugar * TAMANHO;
      const dela = numeros.slice(a, a + TAMANHO), daResposta = numeros.slice(b, b + TAMANHO);
      return { palavra, dela, daResposta, soma: dela.reduce((soma, x, i) => soma + x * daResposta[i], 0) };
    });
    const soDela = numeros[sos + r];
    return { resposta, partes, soDela, nota: partes.reduce((soma, p) => soma + p.soma, soDela) };
  });

  // exponencial deixa toda nota positiva e aumenta a distância entre elas; dividir pelo total faz somar 100%
  const total = notas.reduce((soma, n) => soma + Math.exp(n.nota), 0);
  return notas.map((n) => ({ ...n, chance: Math.exp(n.nota) / total })).sort((a, b) => b.chance - a.chance);
}

type Exemplo = { tres: number[]; vezes: number; depois: Map<number, number> };

/** Tudo o que o texto ensina: para cada três palavras, o que veio depois e quantas vezes. No começo da frase, pontos no lugar das que faltam. */
function exemplosDe(palavras: string[], sequencia: string[]): Exemplo[] {
  const numero = new Map(palavras.map((p, i) => [p, i]));
  const ponto = numero.get(PONTO)!;
  const exemplos = new Map<string, Exemplo>();
  let tres = [ponto, ponto, ponto];
  for (const palavra of sequencia) {
    const veio = numero.get(palavra)!, chave = tres.join();
    const e = exemplos.get(chave) ?? { tres, vezes: 0, depois: new Map() };
    e.vezes++;
    e.depois.set(veio, (e.depois.get(veio) ?? 0) + 1);
    exemplos.set(chave, e);
    tres = veio === ponto ? [ponto, ponto, ponto] : [...tres.slice(1), veio];
  }
  return [...exemplos.values()];
}

/** Sorteio que dá sempre o mesmo resultado: o mesmo texto treina sempre o mesmo modelo. */
function sorteador(semente = 7) {
  return () => (semente = (semente * 1664525 + 1013904223) >>> 0) / 2 ** 32 - 0.5;
}

/** Treina parando a cada volta, para a tela mostrar os números mudando. A volta 0 são os sorteados. No fim, devolve o modelo. */
export function* treinaEmVoltas(texto: string, voltas = 150): Generator<Volta, Modelo> {
  const sequencia = corta(texto).map((p) => p.palavra);
  if (sequencia[sequencia.length - 1] !== PONTO) sequencia.push(PONTO);
  const palavras = [...new Set([PONTO, ...sequencia])];
  const exemplos = exemplosDe(palavras, sequencia);

  const V = palavras.length, respostas = V * TAMANHO, sos = respostas + V * ENTRADA, quantos = sos + V;
  const sorteia = sorteador();
  const w = new Float32Array(quantos).map(() => sorteia() * 0.4); // os números do modelo
  const muda = new Float32Array(quantos); // para que lado cada um deve andar nesta volta
  const embalo = new Float32Array(quantos), tremor = new Float32Array(quantos); // memória das voltas anteriores (método Adam)
  const x = new Float32Array(ENTRADA), mudaX = new Float32Array(ENTRADA), notas = new Float32Array(V);

  yield { volta: 0, voltas, numeros: w };
  for (let volta = 1; volta <= voltas; volta++) {
    muda.fill(0);

    for (const { tres, vezes, depois } of exemplos) {
      // 1. põe lado a lado as filas das três palavras
      for (let i = 0; i < ENTRADA; i++) x[i] = w[tres[Math.floor(i / TAMANHO)] * TAMANHO + (i % TAMANHO)];

      // 2. dá a nota de cada resposta e transforma em fatias (tirar a maior nota antes evita números gigantes)
      let maior = -Infinity, total = 0;
      for (let r = 0; r < V; r++) {
        let nota = w[sos + r];
        const b = respostas + r * ENTRADA;
        for (let i = 0; i < ENTRADA; i++) nota += x[i] * w[b + i];
        notas[r] = nota;
        if (nota > maior) maior = nota;
      }
      for (let r = 0; r < V; r++) total += notas[r] = Math.exp(notas[r] - maior);

      // 3. erro = a chance que ele deu menos a que devia ter dado. Cada número leva a sua parte da culpa
      mudaX.fill(0);
      for (let r = 0; r < V; r++) {
        const erro = ((vezes * notas[r]) / total - (depois.get(r) ?? 0)) / sequencia.length;
        const b = respostas + r * ENTRADA;
        muda[sos + r] += erro;
        for (let i = 0; i < ENTRADA; i++) {
          muda[b + i] += erro * x[i];
          mudaX[i] += erro * w[b + i];
        }
      }
      for (let i = 0; i < ENTRADA; i++) muda[tres[Math.floor(i / TAMANHO)] * TAMANHO + (i % TAMANHO)] += mudaX[i];
    }

    // 4. anda um passo contra o erro. No fim do treino os passos diminuem, para assentar
    const andado = volta / voltas, passo = 0.06 * (andado > 0.6 ? 1 - (andado - 0.6) * 2 : 1);
    const acerto1 = 1 - 0.9 ** volta, acerto2 = 1 - 0.999 ** volta;
    for (let i = 0; i < quantos; i++) {
      const g = muda[i] + 0.00002 * w[i]; // um empurrão leve para zero impede que os números cresçam sem fim
      embalo[i] = 0.9 * embalo[i] + 0.1 * g;
      tremor[i] = 0.999 * tremor[i] + 0.001 * g * g;
      w[i] -= (passo * (embalo[i] / acerto1)) / (Math.sqrt(tremor[i] / acerto2) + 1e-8);
    }
    yield { volta, voltas, numeros: w };
  }
  return { palavras, numeros: Array.from(w, (n) => Math.round(n * 100) / 100) };
}

/** Treina de uma vez, sem parar para mostrar. */
export function treina(texto: string, voltas?: number): Modelo {
  const treino = treinaEmVoltas(texto, voltas);
  for (;;) {
    const parada = treino.next();
    if (parada.done) return parada.value;
  }
}
