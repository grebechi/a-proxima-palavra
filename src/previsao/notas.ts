// O exemplo inventado que explica por que o modelo multiplica e soma, antes de mostrar os números de verdade.
// Cada palavra tem notas, que não mudam. A frase dá o peso de cada nota. O total é nota × peso, tudo somado.
export const PERGUNTAS = ['É lugar?', 'É comida?'];
export const NOTAS: Record<string, number[]> = { telhado: [2, 0], ração: [0, 2] };
export const FRASES = [
  { nome: 'foi para o…', pesos: [3, -2] },
  { nome: 'come…', pesos: [-2, 3] },
];

export const total = (notas: number[], pesos: number[]) => notas.reduce((soma, nota, i) => soma + nota * pesos[i], 0);
