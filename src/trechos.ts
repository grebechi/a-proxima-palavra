// Acende no texto os trechos de onde saiu cada aposta.
import { limpo } from './ajuda.ts';
import type { Chute, Palavra } from './previsao/contagem.ts';

type Marca = { depois: boolean; cor: number };

/** As três maiores apostas têm cor própria; as outras, a cor 0. */
export const corDe = (posicao: number) => (posicao < 3 ? posicao + 1 : 0);

export function marcas(chutes: Chute[]): Map<number, Marca> {
  const lista = new Map<number, Marca>();
  chutes.forEach((chute, posicao) => {
    const cor = corDe(posicao);
    for (const [de, ate] of chute.lugares) {
      for (let i = de; i < ate; i++) if (!lista.has(i)) lista.set(i, { depois: false, cor });
      lista.set(ate, { depois: true, cor });
    }
  });
  return lista;
}

/** O pedaço do texto entre duas posições, com a sequência sublinhada e a palavra que veio depois acesa. */
export function pinta(texto: string, base: Palavra[], acesas: Map<number, Marca>, de = 0, ate = texto.length): string {
  let html = '', parou = de;
  base.forEach((p, i) => {
    const marca = acesas.get(i);
    if (!marca || p.inicio < de || p.fim > ate) return;
    const palavra = limpo(texto.slice(p.inicio, p.fim));
    html += limpo(texto.slice(parou, p.inicio));
    html += marca.depois ? `<mark class="c${marca.cor}">${palavra}</mark>` : `<span class="antes c${marca.cor}">${palavra}</span>`;
    parou = p.fim;
  });
  return html + limpo(texto.slice(parou, ate));
}
