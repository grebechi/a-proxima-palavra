// Adivinha a próxima palavra contando num texto. Esta pasta não depende de nada de fora: nem de biblioteca, nem da página.
//
// A ideia inteira:
//   1. corta o texto em palavras;
//   2. pega as últimas 3 palavras que a pessoa escreveu;
//   3. procura essa sequência no texto e anota o que veio depois, cada vez;
//   4. o que mais vezes veio depois é a maior aposta.
// Se a sequência nunca apareceu, tenta com 2 palavras, e depois com 1.

export type Palavra = {
  palavra: string; // em minúsculas, para comparar: "O" e "o" são a mesma
  escrita: string; // como está no texto, para mostrar
  inicio: number;  // onde começa e onde termina no texto, para poder acender o trecho
  fim: number;
};

export type Chute = {
  escrita: string;
  vezes: number;                // quantas vezes veio depois da sequência
  lugares: [number, number][];  // em cada vez: onde a sequência começa e onde está a palavra que veio depois
};

export type Contagem = { total: number; chutes: Chute[] };

export type Aposta = Contagem & {
  olhou: string | null; // a sequência que valeu ("foi para o"), ou null se nem a última palavra aparece no texto
  n: number;            // quantas palavras ela tem
  nuncaVi: string[];    // as sequências tentadas antes, que não aparecem
};

/** O fim da frase conta como uma palavra. Sem ele, "foi para o telhado" sempre pareceria continuar. */
export const PONTO = '.';
export const PALAVRAS_PARA_TRAS = 3;

/** Uma palavra (com hífen ou apóstrofo no meio) ou um fim de frase (pontuação final ou quebra de linha). */
const PEDACO = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*|[.!?…\n]+/gu;

/** Corta o texto em palavras. Vírgulas, aspas e parênteses ficam de fora. */
export function corta(texto: string): Palavra[] {
  const lista: Palavra[] = [];
  for (const achado of texto.matchAll(PEDACO)) {
    const escrita = achado[0], inicio = achado.index;
    if (/[\p{L}\p{N}]/u.test(escrita)) {
      lista.push({ palavra: escrita.toLowerCase(), escrita, inicio, fim: inicio + escrita.length });
    } else if (lista.length && lista[lista.length - 1].palavra !== PONTO) {
      // dois fins de frase seguidos valem por um
      lista.push({ palavra: PONTO, escrita: PONTO, inicio, fim: inicio + 1 });
    }
  }
  return lista;
}

/** Procura a sequência no texto e conta o que veio logo depois dela, do mais frequente para o menos. */
export function conta(base: Palavra[], sequencia: string[]): Contagem {
  const n = sequencia.length;
  const chutes = new Map<string, Chute>();
  let total = 0;
  for (let i = 0; i + n < base.length; i++) {
    const igual = sequencia.every((palavra, k) => base[i + k].palavra === palavra);
    if (!igual) continue;
    const depois = base[i + n];
    const chute = chutes.get(depois.palavra) ?? { escrita: depois.escrita, vezes: 0, lugares: [] };
    chute.vezes++;
    chute.lugares.push([i, i + n]);
    chutes.set(depois.palavra, chute);
    total++;
  }
  return { total, chutes: [...chutes.values()].sort((a, b) => b.vezes - a.vezes) };
}

/** Só a frase que está sendo escrita: o que veio antes do último ponto final não entra na conta. */
export function daFrase(palavras: Palavra[]): Palavra[] {
  return palavras.slice(palavras.findLastIndex((p) => p.palavra === PONTO) + 1);
}

/** A aposta para o que a pessoa escreveu até agora. A chance de cada chute é vezes ÷ total. */
export function aposta(base: Palavra[], digitado: string): Aposta {
  let escritas = daFrase(corta(digitado));
  if (!escritas.length) escritas = [{ palavra: PONTO, escrita: PONTO, inicio: 0, fim: 0 }]; // nada escrito: é começo de frase

  const nuncaVi: string[] = [];
  for (let n = Math.min(PALAVRAS_PARA_TRAS, escritas.length); n >= 1; n--) {
    const ultimas = escritas.slice(-n);
    const olhou = ultimas.map((p) => p.escrita).join(' ');
    const contagem = conta(base, ultimas.map((p) => p.palavra));
    if (contagem.total) return { olhou, n, nuncaVi, ...contagem };
    nuncaVi.push(olhou);
  }
  return { olhou: null, n: 0, nuncaVi, total: 0, chutes: [] };
}

/** Acrescenta a palavra escolhida ao que já estava escrito, com os espaços no lugar. */
export function junta(texto: string, escrita: string): string {
  if (escrita === PONTO) return `${texto.trimEnd()}. `;
  const espaco = texto && !/\s$/.test(texto) ? ' ' : '';
  return `${texto}${espaco}${escrita} `;
}

/** Alguma dupla de palavras aparece mais de uma vez? Se não, toda aposta seria 1 de 1, e a conta não diz nada. */
export function repete(base: Palavra[]): boolean {
  const vistas = new Set<string>();
  for (let i = 0; i + 1 < base.length; i++) {
    const a = base[i].palavra, b = base[i + 1].palavra;
    if (a === PONTO || b === PONTO) continue;
    const dupla = `${a} ${b}`;
    if (vistas.has(dupla)) return true;
    vistas.add(dupla);
  }
  return false;
}

export const LIMITES = { caracteres: 200, palavras: 30, maximo: 5000 };

/** Quanto falta para o texto servir de base. Zero nos dois quando já serve. */
export function falta(texto: string, base = corta(texto)): { caracteres: number; palavras: number } {
  const palavras = base.filter((p) => p.palavra !== PONTO).length;
  return {
    caracteres: Math.max(0, LIMITES.caracteres - texto.trim().length),
    palavras: Math.max(0, LIMITES.palavras - palavras),
  };
}
