// O que a página sabe agora. Fica só na memória: recarregar volta ao texto do Afonso.
import { AFONSO } from './afonso.ts';
import guardado from './modelo-do-afonso.json';
import { corta, falta, LIMITES, repete, type Aposta, type Palavra } from './previsao/contagem.ts';
import type { Modelo } from './previsao/modelo.ts';
import { plural } from './ajuda.ts';

/** Uma frase mandada, com a conta de cada palavra e o texto daquela hora: mudar o texto depois não muda a conta. */
export type Frase = { passos: { p: Palavra; aposta: Aposta }[]; base: Palavra[]; texto: string };

export type Vista =
  | { tipo: 'texto'; editando?: boolean }
  | { tipo: 'conta'; frase: number; palavra: number }
  | { tipo: 'porque'; antes: Vista }
  | { tipo: 'numeros'; exemplo: number; resposta: number; antes: Vista; falhou?: boolean };

export const estado = {
  texto: AFONSO,
  base: corta(AFONSO),
  frases: [] as Frase[],
  vista: { tipo: 'texto' } as Vista,
  modelo: { ...guardado, texto: AFONSO } as Modelo & { texto: string; segundos?: number },
};

export function trocaTexto(texto: string) {
  estado.texto = texto;
  estado.base = corta(texto);
}

/** Por que o texto ainda não serve para apostar. Vazio quando serve. */
export function problema(): string {
  const { caracteres, palavras } = falta(estado.texto, estado.base);
  const partes = [caracteres && plural(caracteres, 'caractere', 'caracteres'), palavras && plural(palavras, 'palavra', 'palavras')].filter(Boolean);
  if (partes.length) return `Para dar para apostar, ainda falta: ${partes.join(' e ')}.`;
  return repete(estado.base) ? '' : 'Nada se repete neste texto, então não há o que contar. Tenta frases parecidas.';
}

export const tamanhoDoTexto = () => `${estado.texto.length.toLocaleString('pt-BR')} de ${LIMITES.maximo.toLocaleString('pt-BR')} caracteres.`;
