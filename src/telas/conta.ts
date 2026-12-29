// A conta de uma frase mandada: o gráfico, as concorrentes, a divisão passo a passo e os trechos.
import { barra, largo, limpo, nome, plural, porcento, vezes } from '../ajuda.ts';
import type { Frase } from '../estado.ts';
import { aposta, conta, daFrase, PONTO, type Aposta, type Palavra } from '../previsao/contagem.ts';
import { corDe, marcas, pinta } from '../trechos.ts';

type Passo = Frase['passos'][number];
const daPalavra = (a: Pick<Aposta, 'chutes'>, p: Palavra) => a.chutes.findIndex((c) => c.escrita.toLowerCase() === p.palavra);
const chance = ({ p, aposta: a }: Passo) => { const i = daPalavra(a, p); return i < 0 ? 0 : a.chutes[i].vezes / a.total; };

export function mostraConta(lado: HTMLElement, frase: Frase, qual: number) {
  const { p, aposta: a } = frase.passos[qual];
  const antes = daFrase(frase.passos.slice(0, qual).map((x) => x.p)); // as palavras da mesma frase, antes desta
  lado.innerHTML = `
    <div class="topo"><h2 class="g-t3">A conta da frase</h2><button type="button" class="g-tecla baixa" data-faz="fecha">${largo.matches ? 'Ver o texto' : 'Voltar'}</button></div>
    <p class="nota">A chance de cada palavra, na ordem em que entrou. Toca em uma para ver a conta dela.</p>
    ${colunas(frase, qual)}
    ${concorrentes(a, p)}
    ${passoAPasso(a, p, antes, qual)}
    ${maisOuMenos(frase, a, p, antes)}
    ${trechos(frase, a)}
    ${inteira(frase)}
    <div class="acoes"><button type="button" class="g-tecla baixa" data-faz="numeros">E um modelo de verdade?</button></div>`;
  const grafico = lado.querySelector<HTMLElement>('.colunas')!, atual = grafico.querySelector<HTMLElement>('[aria-pressed=true]')!;
  grafico.scrollLeft = atual.offsetLeft - grafico.clientWidth / 2;
}

function colunas(frase: Frase, qual: number) {
  const ALTURA = 84;
  return `<div class="colunas" role="group" aria-label="Chance de cada palavra">${frase.passos.map((x, i) => {
    const c = chance(x), diz = c ? porcento(c) : 'fora';
    return `<button type="button" aria-pressed="${i === qual}" data-palavra="${i}" aria-label="${limpo(nome(x.p.escrita))}, ${c ? diz : 'fora do texto'}">
      <small>${diz}</small><i style="height:${c ? Math.max(3, c * ALTURA) : 0}px"></i><b>${limpo(x.p.escrita)}</b></button>`;
  }).join('')}</div>`;
}

function concorrentes(a: Aposta, p: Palavra) {
  const minha = daPalavra(a, p);
  const nunca = a.nuncaVi.length ? `Nunca vi “${limpo(a.nuncaVi[0])}”. ` : '';
  const titulo = !a.total ? `Nunca vi “${limpo(a.nuncaVi[a.nuncaVi.length - 1])}”, então não apostei`
    : a.olhou === PONTO ? 'O que podia começar a frase' : `${nunca}O que podia vir depois de “${limpo(a.olhou!)}”`;
  const mostra = a.chutes.map((c, i) => ({ c, i })).filter(({ i }) => i < 5 || i === minha), fora = a.chutes.length - mostra.length;
  return `<h3>${titulo}</h3>
    ${a.total && minha < 0 ? `<p class="nota">“${limpo(nome(p.escrita))}” nunca apareceu aqui no texto.</p>` : ''}
    <ul class="chances">${mostra.map(({ c, i }) => `<li class="c${corDe(i)}">
      <span><b>${limpo(nome(c.escrita))}</b>${i === minha ? ' <em>a que você mandou</em>' : ''}</span>
      <span>${c.vezes} de ${a.total} <b>${porcento(c.vezes, a.total)}</b></span>${barra(c.vezes / a.total)}</li>`).join('')}</ul>
    ${fora > 0 ? `<p class="nota">E mais ${plural(fora, 'palavra', 'palavras')}.</p>` : ''}`;
}

function passoAPasso(a: Aposta, p: Palavra, antes: Palavra[], qual: number) {
  const alvo = limpo(nome(p.escrita)), minha = daPalavra(a, p), linhas: string[] = [];
  if (a.olhou === PONTO) {
    linhas.push(`${qual ? 'Antes dela tem um ponto final' : 'Não há nenhuma palavra antes'}. Então olhei como as ${a.total} frases do texto começam.`);
  } else {
    const pegou = Math.min(3, antes.length);
    linhas.push(`Peguei ${pegou === 1 ? 'a palavra' : `as ${pegou} palavras`} antes de “${alvo}”.`);
    a.nuncaVi.forEach((s, i) => {
      const ultima = i === a.nuncaVi.length - 1 && !a.total;
      linhas.push(`Procurei “${limpo(s)}”: não aparece no texto. ${ultima ? 'Acabaram as palavras, então fiquei sem aposta.' : 'Tirei a primeira palavra e tentei de novo.'}`);
    });
    if (a.total) linhas.push(`Procurei “${limpo(a.olhou!)}”: aparece ${vezes(a.total)}.`);
  }
  if (a.total) {
    const outras = a.chutes.length - 5;
    linhas.push(`Contei o que veio depois: ${a.chutes.slice(0, 5).map((c) => `${limpo(nome(c.escrita))} ${c.vezes}`).join(', ')}${outras > 0 ? ` e mais ${plural(outras, 'palavra', 'palavras')}` : ''}.`);
    linhas.push(minha < 0 ? `“${alvo}” não está na lista: 0 ÷ ${a.total} = <b>0%</b>.`
      : `Dividi: ${a.chutes[minha].vezes} ÷ ${a.total} = <b>${porcento(a.chutes[minha].vezes, a.total)}</b> para “${alvo}”.`);
  }
  return `<h3>A conta, passo a passo</h3><ol class="passo-a-passo">${linhas.map((l) => `<li>${l}</li>`).join('')}</ol>`;
}

/** A mesma palavra, olhando 1, 2 ou 3 para trás. */
function maisOuMenos(frase: Frase, a: Aposta, p: Palavra, antes: Palavra[]) {
  if (!antes.length) return '';
  const linhas = [1, 2, 3].filter((n) => n <= antes.length).map((n) => {
    const ultimas = antes.slice(-n), r = conta(frase.base, ultimas.map((x) => x.palavra)), i = daPalavra(r, p), v = i < 0 ? 0 : r.chutes[i].vezes;
    return `<li class="${n === a.n ? 'usada' : 'c0'}">
      <span>${plural(n, 'palavra', 'palavras')}, <b>“${limpo(ultimas.map((x) => x.escrita).join(' '))}”</b>${n === a.n ? ' <em>usada</em>' : ''}</span>
      <span>${r.total ? `${v} de ${r.total} <b>${porcento(v, r.total)}</b>` : 'nunca vi'}</span>${barra(r.total ? v / r.total : 0)}
      ${r.total ? `<em class="maior">Maior aposta: ${limpo(nome(r.chutes[0].escrita))}, ${porcento(r.chutes[0].vezes, r.total)}</em>` : ''}</li>`;
  });
  return `<h3>E se olhasse mais ou menos palavras?</h3><ul class="chances">${linhas.join('')}</ul>`;
}

/** As frases do texto de onde saíram as apostas, na ordem em que estão nele. */
function trechos(frase: Frase, a: Aposta) {
  if (!a.total || a.olhou === PONTO) return '';
  const { base, texto } = frase, acesas = marcas(a.chutes), comecos = new Set<number>();
  for (const [de] of a.chutes.flatMap((c) => c.lugares).sort((x, y) => x[0] - y[0])) {
    let i = de;
    while (i > 0 && base[i - 1].palavra !== PONTO) i--;
    comecos.add(i);
  }
  const lista = [...comecos].map((de) => {
    let ate = de;
    while (ate < base.length - 1 && base[ate].palavra !== PONTO) ate++;
    return `<li>${pinta(texto, base, acesas, base[de].inicio, base[ate].fim)}</li>`;
  });
  const MAXIMO = 9;
  return `<h3>De onde saiu</h3><ul class="trechos">${lista.slice(0, MAXIMO).join('')}</ul>${lista.length > MAXIMO ? `<p class="nota">E mais ${plural(lista.length - MAXIMO, 'frase', 'frases')}.</p>` : ''}`;
}

function inteira(frase: Frase) {
  if (frase.passos.length < 2) return '';
  const zero = frase.passos.find((x) => !chance(x)), tudo = frase.passos.reduce((v, x) => v * chance(x), 1);
  const texto = zero ? `“${limpo(nome(zero.p.escrita))}” nunca veio ali no texto, então vale zero. Multiplicando tudo, a frase inteira também dá <b>0%</b>.`
    : `Multiplicando a chance de todas as palavras, dá <b>${(tudo * 100).toLocaleString('pt-BR', { maximumSignificantDigits: 2 })}%</b>${tudo < 0.5 ? `, perto de 1 em ${Math.round(1 / tudo).toLocaleString('pt-BR')}` : ''}. Cada palavra a mais costuma baixar a conta.`;
  return `<h3>A frase inteira</h3><p class="fecho">${texto}</p>`;
}

/** A conta de cada palavra da frase, feita na hora de mandar. */
export function contas(base: Palavra[], palavras: Palavra[]) {
  return palavras.map((p, i) => ({ p, aposta: aposta(base, palavras.slice(0, i).map((x) => x.escrita).join(' ')) }));
}
