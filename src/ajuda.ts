// Pequenas ajudas de tela, usadas em vários lugares.
import { PONTO } from './previsao/contagem.ts';

export const pega = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** O texto vem da pessoa: antes de entrar em HTML, os sinais viram código. */
export const limpo = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const nome = (palavra: string) => (palavra === PONTO ? 'ponto final' : palavra);
export const porcento = (parte: number, total = 1) => `${Math.round((parte / total) * 100)}%`;
export const vezes = (n: number) => (n === 1 ? '1 vez' : `${n} vezes`);
export const plural = (n: number, um: string, muitos: string) => `${n} ${n === 1 ? um : muitos}`;
export const numero = (n: number, casas = 0) =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).replace('-', '−');

export const barra = (chance: number, cor = '') => `<span class="barra"><i style="transform:scaleX(${chance})${cor && `;background:${cor}`}"></i></span>`;

export const largo = matchMedia('(min-width:860px)');
export const calmo = matchMedia('(prefers-reduced-motion:reduce)');
