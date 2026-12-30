// Por que as palavras viram números: seis passos, com uma ação em cada. Começa pela ideia e termina nos números de verdade.
// Usa sempre o modelo do texto do Afonso, mesmo se a pessoa mudou o texto: os exemplos precisam existir nele.
import { AFONSO } from '../afonso.ts';
import { calmo, limpo, nome, numero, pega, porcento } from '../ajuda.ts';
import guardado from '../modelo-do-afonso.json';
import { aposta, corta } from '../previsao/contagem.ts';
import { apostaDoModelo, filaDaResposta, TAMANHO, treinaEmVoltas, type Modelo } from '../previsao/modelo.ts';
import { FRASES, NOTAS, PERGUNTAS, total } from '../previsao/notas.ts';

const { palavras } = guardado, FRASE = ['foi', 'para', 'o'], LUGARES = ['telhado', 'sofá', 'quintal'], VOLTAS = 150;
const RESPOSTAS = palavras.length * TAMANHO, POR_RESPOSTA = 3 * TAMANHO; // onde começam os números das respostas, e quantos são de cada uma
const contado = aposta(corta(AFONSO), FRASE.join(' ')), medido = (p: string) => contado.chutes.find((c) => c.escrita === p)!.vezes / contado.total;

const novo = () => ({
  passo: 0,
  compara: 'sofá',
  abertos: 1, // no passo 2, quantos números já apareceram
  frase: 0, trocou: false,
  notas: [0, 1], // as de "telhado" no passo 4, erradas de propósito
  linha: palavras.indexOf('telhado'), // a palavra escolhida na tabela
  alvo: 'telhado', qual: 0, numeros: guardado.numeros.slice(), venceu: false, // a tela de mexer nos números de verdade
});
let e = novo();
let treino: { voltas: ReturnType<typeof treinaEmVoltas>; volta: number; numeros: number[] } | null = null;
let rodando = 0;

const maiuscula = (p: string) => (p === 'afonso' || p === 'gabriel' ? p[0].toUpperCase() + p.slice(1) : nome(p));
const inteiro = (n: number) => numero(n || 0); // 0 × (−2) dá −0 no JavaScript
const chance = (c: number) => (c > 0 && c < 0.005 ? '<1%' : porcento(c));
const fila = (p: string, numeros = guardado.numeros) => filaDaResposta({ palavras, numeros }, p);
const longe = (a: number, b: number) => Math.abs(a - b) >= 0.5;

/** Uma barra: para cima é positivo, para baixo é negativo. */
function tubo(n: number) {
  const altura = Math.min(1, Math.abs(n) / 3) * 50;
  return `<span class="tubo"><i class="${n < 0 ? 'desce' : ''}" style="top:${n < 0 ? 50 : 50 - altura}%;height:${altura}%"></i></span>`;
}
/** A fila de uma palavra, como um equalizador. Em "ate" ela mostra só os primeiros; com "escolhido", as colunas são botões. */
const barras = (p: string, numeros: number[], { ate = TAMANHO, escolhido = -1 } = {}) => `<div class="linha-de-barras"><b>${limpo(maiuscula(p))}</b><div>${numeros.map((n, i) =>
  escolhido >= 0 ? `<button type="button" data-ato="qual:${i}" aria-pressed="${i === escolhido}" aria-label="Número ${i + 1}: ${numero(n, 2)}">${tubo(n)}<span>${numero(n, 2)}</span></button>`
    : i < ate ? `<span>${tubo(n)}<span>${numero(n, 2)}</span></span>` : '<span class="fechada"><span class="tubo"></span><span>?</span></span>').join('')}</div></div>`;

const botao = (ato: string, texto: string, mais = '') => `<button type="button" class="g-tecla baixa ${mais}" data-ato="${ato}">${texto}</button>`;
const escolhas = (ato: string, lista: [valor: string | number, texto: string][], atual: string | number) =>
  `<div class="acoes">${lista.map(([v, t]) => `<button type="button" class="g-tecla baixa escolha" data-ato="${ato}:${v}" aria-pressed="${v === atual}">${t}</button>`).join('')}</div>`;

/** As chances com uma lista de números, e o risco da conta feita no texto, quando pedido. */
function chances(numeros: number[], lista = LUGARES, risco = false) {
  const respostas = apostaDoModelo({ palavras, numeros } as Modelo, FRASE), de = (p: string) => respostas.find((r) => r.resposta === p)!.chance;
  return {
    maior: respostas[0].resposta,
    html: `<ul class="apostas-do-modelo">${lista.map((p, i) => `<li class="c${i < 3 ? i + 1 : 0}"><b>${limpo(maiuscula(p))}</b><span class="barra"><i style="transform:scaleX(${de(p)})"></i>${risco ? `<u style="left:${medido(p) * 100}%"></u>` : ''}</span><b>${chance(de(p))}</b></li>`).join('')}</ul>`,
  };
}

// ---- o exemplo das notas ----
const pesos = (f: (typeof FRASES)[number]) => `<p class="pesos">“${f.nome}” dá peso ${f.pesos.map((p, i) => `<b class="${p < 0 ? 'contra' : ''}">${PERGUNTAS[i].slice(2, -1)} ${inteiro(p)}</b>`).join(' ')}</p>`;
const cartao = (p: string, notas: number[], pesos: number[], ganha: boolean, muda = false) => `<div class="cartao ${ganha ? 'ganha' : ''}">
  <div class="cabeca"><b>${p}</b><em>${ganha ? 'ganha' : ''}</em><small>total</small><strong>${inteiro(total(notas, pesos))}</strong></div>
  ${notas.map((n, i) => `<div class="produto"><span>${PERGUNTAS[i]}</span>${muda
    ? `<span class="muda-nota"><button type="button" class="g-tecla baixa" data-ato="menos:${i}" aria-label="Diminuir a nota de ${PERGUNTAS[i]}" ${n <= -3 ? 'disabled' : ''}>−</button><b>${inteiro(n)}</b><button type="button" class="g-tecla baixa" data-ato="mais:${i}" aria-label="Aumentar a nota de ${PERGUNTAS[i]}" ${n >= 3 ? 'disabled' : ''}>+</button></span>`
    : `<b>${inteiro(n)}</b>`}<span>× ${pesos[i] < 0 ? `(${inteiro(pesos[i])})` : pesos[i]}</span><b>${inteiro(n * pesos[i])}</b></div>`).join('')}</div>`;

const PASSOS: { titulo: string; tela: () => string }[] = [
  { titulo: 'Por que números?', tela() {
    const a = fila('telhado'), b = fila(e.compara), perto = a.map((n, i) => !longe(n, b[i])), quantos = perto.filter(Boolean).length;
    return `<p>O computador não sabe o que é um telhado. Mas sabe comparar números, então cada palavra ganhou uma fila deles.</p>
      ${barras('telhado', a)}${barras(e.compara, b)}
      <div class="perto">${perto.map((p) => (p ? '<b>perto</b>' : '<span>longe</span>')).join('')}</div>
      ${escolhas('compara', ['sofá', 'quintal', 'mesa', 'passarinho'].map((p) => [p, p]), e.compara)}
      <p class="recado" role="status"><b>${quantos} de 6 números perto.</b> ${quantos > 4 ? 'Ninguém contou a ele que são lugares. No texto, os dois vêm depois de “foi para o”.' : `“${e.compara}” aparece em outros pontos do texto, então ganhou outra fila.`}</p>`;
  } },
  { titulo: 'Por que uma fila, e não um só?', tela() {
    const a = fila('passarinho'), b = fila('mesa'), n = e.abertos, diferem = a.slice(0, n).filter((x, i) => longe(x, b[i])).length;
    return `<p>Com um número só, muita palavra diferente fica parecida. Cada número a mais é outro jeito de comparar.</p>
      ${barras('passarinho', a, { ate: n })}${barras('mesa', b, { ate: n })}
      <div class="acoes">${n < TAMANHO ? botao('abre', 'Mostrar mais um') : ''}${n > 1 ? botao('fecha-numeros', 'Começar de novo', 'lisa') : ''}</div>
      <p class="recado" role="status">${n === 1 ? '<b>Só com o primeiro, parecem quase a mesma palavra.</b>' : n < TAMANHO ? `<b>Com ${n} números, diferem em ${diferem}.</b>` : `<b>Com os 6, diferem em ${diferem}.</b> Um modelo grande costuma usar milhares de números por palavra.`}</p>`;
  } },
  { titulo: 'Por que multiplicar e somar?', tela() {
    const f = FRASES[e.frase], lista = Object.keys(NOTAS), ganha = lista.reduce((x, y) => (total(NOTAS[y], f.pesos) > total(NOTAS[x], f.pesos) ? y : x));
    return `<p>Cada palavra tem suas notas, e elas não mudam. Quem muda é a frase: ela diz quanto cada nota vale.</p>
      ${escolhas('frase', FRASES.map((x, i) => [i, x.nome]), e.frase)}${pesos(f)}
      <p class="recado" role="status">${e.trocou ? `<b>As notas são as mesmas, mas agora ganha “${ganha}”.</b> Multiplicar faz a nota ajudar ou atrapalhar. Somar dá um total só, para comparar.` : '<b>Troca a frase</b> e olha o que acontece com os totais.'}</p>
      ${lista.map((p) => cartao(p, NOTAS[p], f.pesos, p === ganha)).join('')}
      <p class="nota">Notas e pesos inventados, só para o exemplo.</p>`;
  } },
  { titulo: 'Por que mexer num número?', tela() {
    const f = FRASES[0], racao = [1, 0], meu = total(e.notas, f.pesos), dela = total(racao, f.pesos), certo = meu > dela;
    return `<p>As notas começam sorteadas, então ele erra. O texto diz “foi para o <b>telhado</b>”. Muda as notas de “telhado” até ele acertar.</p>
      ${pesos(f)}
      <p class="recado fixo ${certo ? 'certo' : 'errado'}" role="status">${certo ? '<b>Acertou.</b> Você fez o que o treino faz: viu o erro e mexeu nas notas. Ele repete isso com todas as palavras.' : meu === dela ? '<b>Empatou.</b> Falta pouco.' : '<b>Ele aposta “foi para o ração”.</b> Errado, porque “ração” tem o total maior.'}</p>
      ${cartao('telhado', e.notas, f.pesos, certo, true)}${cartao('ração', racao, f.pesos, dela > meu)}
      <p class="nota">Este exemplo também é inventado.</p>`;
  } },
  { titulo: 'Quem escolheu os números?', tela() {
    treino ??= sorteia();
    const { maior, html } = chances(treino.numeros, LUGARES, true), fim = treino.volta >= VOLTAS;
    return `<p>Ninguém. Agora são os números de verdade, sem nome como “é lugar”. Começam sorteados, e a cada volta o modelo vê o erro e mexe um pouco em todos.</p>
      ${barras('telhado', fila('telhado', treino.numeros))}${html}
      <p class="placar" role="${rodando ? 'presentation' : 'status'}"><span>Volta ${treino.volta} de ${VOLTAS}</span><span>aposta: <b>${limpo(maiuscula(maior))}</b></span></p>
      ${fim ? `<p class="recado certo"><b>Chegou perto sem guardar nenhuma frase.</b> É isso que chamam de treinar.</p><div class="acoes">${botao('sorteia', 'Sortear de novo')}</div>`
        : `<div class="acoes">${rodando ? botao('para', 'Parar') : botao('volta', 'Uma volta') + botao('todas', 'Todas as voltas')}</div>`}
      <p class="nota">O risco preto é a conta feita no texto: ${LUGARES.map((p) => porcento(medido(p))).join(', ')}.</p>`;
  } },
  { titulo: 'Agora, todas as palavras', tela() {
    const p = palavras[e.linha];
    return `<p>Empilha a fila de cada palavra e vira uma tabela. É isso que chamam de matriz. Toca em uma linha.</p>
      <canvas id="tabela" role="img" aria-label="Tabela com uma linha para cada palavra. Os botões abaixo trocam de palavra"></canvas>
      <div class="acoes"><button type="button" class="g-tecla baixa" data-ato="linha:-1" aria-label="Palavra anterior">‹</button><button type="button" class="g-tecla baixa" data-ato="linha:1" aria-label="Próxima palavra">›</button>${botao('mexe', `Mexer em “${limpo(maiuscula(p))}”`)}</div>
      ${barras(p, fila(p))}
      <p class="nota">Cada linha tem ${POR_RESPOSTA} números: 6 para cada uma das 3 palavras de trás. As barras são os 6 primeiros. Com os números de entrada, são ${numero(guardado.numeros.length)} ao todo.</p>
      <div class="acoes"><button type="button" class="g-tecla baixa" data-faz="numeros">Ver a conta completa</button></div>`;
  } },
  // fora do caminho principal: abre pela tabela
  { titulo: 'Mexer nos números de verdade', tela() {
    const { html, maior } = chances(e.numeros, [...new Set([...LUGARES, e.alvo])]), f = fila(e.alvo, e.numeros);
    e.venceu ||= venceu(maior);
    return `<p>Apostas para “o Afonso foi para o…”. Escolhe uma barra de “${limpo(maiuscula(e.alvo))}” e arrasta.</p>
      <div id="apostas-mexidas">${html}</div>
      ${barras(e.alvo, f, { escolhido: e.qual })}
      <label class="arrasta"><span>Número ${e.qual + 1}</span><span>era ${numero(fila(e.alvo)[e.qual], 2)}</span><input type="range" min="-3" max="3" step="0.05" value="${f[e.qual]}"></label>
      <p class="recado ${e.venceu ? 'certo' : 'errado'}" id="desafio" role="status">${desafio()}</p>
      <div class="acoes">${botao('desfaz', 'Desfazer')}</div>`;
  } },
];
const TABELA = 5, MEXER = 6;

const venceu = (maior: string) => (e.alvo === 'telhado' ? maior !== 'telhado' : maior === e.alvo);
const desafio = () => e.venceu ? `<b>Conseguiu.</b> ${e.alvo === 'telhado' ? 'Mudar um número já muda a aposta.' : `Agora ele diria “foi para o ${limpo(maiuscula(e.alvo))}”.`}`
  : `<b>Desafio:</b> ${e.alvo === 'telhado' ? 'faz o sofá passar o telhado.' : `faz “${limpo(maiuscula(e.alvo))}” ganhar. Talvez precise mexer em mais de um.`}`;

function sorteia() {
  const voltas = treinaEmVoltas(AFONSO, VOLTAS), primeira = voltas.next();
  return { voltas, volta: 0, numeros: primeira.done ? [] : Array.from(primeira.value.numeros) };
}
function avanca(quantas: number) {
  for (let i = 0; i < quantas && treino!.volta < VOLTAS; i++) {
    const parada = treino!.voltas.next();
    if (parada.done) return;
    treino!.volta = parada.value.volta;
    if (i === quantas - 1 || treino!.volta === VOLTAS) treino!.numeros = Array.from(parada.value.numeros);
  }
}
function para() { cancelAnimationFrame(rodando); rodando = 0; }

export function mostraPorque(lado: HTMLElement) {
  para();
  const tudo = document.createElement('div');
  tudo.className = 'porque';
  lado.replaceChildren(tudo);

  function mostra(foco?: string) {
    const { titulo, tela } = PASSOS[e.passo], fora = e.passo === MEXER;
    tudo.innerHTML = `
      <div class="topo"><h2 class="g-t3">${titulo}</h2><button type="button" class="g-tecla baixa" data-faz="sai">Fechar</button>
        <nav aria-label="Passos">${PASSOS.slice(0, MEXER).map((p, i) => `<button type="button" data-ato="ir:${i}" class="${i < e.passo ? 'feito' : ''}" ${i === e.passo ? 'aria-current="step"' : ''} aria-label="Passo ${i + 1}: ${p.titulo}"><i></i></button>`).join('')}</nav></div>
      <div class="passo">${tela()}</div>
      <div class="anda g-escuro">${fora ? botao(`ir:${TABELA}`, 'Voltar para a tabela') : `<button type="button" class="g-tecla baixa" data-ato="ir:${e.passo - 1}" ${e.passo ? '' : 'disabled'}>Voltar</button>${e.passo < TABELA ? botao(`ir:${e.passo + 1}`, 'Próximo', 'enter') : botao('recomeca', 'Do começo')}`}</div>`;
    if (e.passo === TABELA) desenhaTabela();
    if (foco) tudo.querySelector<HTMLElement>(`[data-ato="${foco}"]`)?.focus({ preventScroll: true });
  }
  function vai(passo: number) { para(); e.passo = passo; mostra(); lado.scrollTop = 0; }

  tudo.addEventListener('click', ({ target }) => {
    const ato = (target as Element).closest<HTMLElement>('[data-ato]')?.dataset.ato;
    if (!ato) return;
    const [faz, valor] = ato.split(':'), n = Number(valor);
    switch (faz) {
      case 'ir': return vai(n);
      case 'recomeca': e = novo(); treino = null; return vai(0);
      case 'compara': e.compara = valor; break;
      case 'abre': e.abertos++; break;
      case 'fecha-numeros': e.abertos = 1; break;
      case 'frase': e.trocou ||= n !== e.frase; e.frase = n; break;
      case 'mais': case 'menos': e.notas[n] = Math.max(-3, Math.min(3, e.notas[n] + (faz === 'mais' ? 1 : -1))); break;
      case 'volta': avanca(1); break;
      case 'todas': {
        const quadro = () => {
          if (!tudo.isConnected) return para();
          avanca(calmo.matches ? VOLTAS : 1);
          rodando = treino!.volta < VOLTAS ? requestAnimationFrame(quadro) : 0;
          mostra();
        };
        rodando = 1;
        return quadro();
      }
      case 'para': para(); break;
      case 'sorteia': treino = null; break;
      case 'linha': e.linha = (e.linha + n + palavras.length) % palavras.length; break;
      case 'mexe': Object.assign(e, { alvo: palavras[e.linha], qual: 0, numeros: guardado.numeros.slice(), venceu: false }); return vai(MEXER);
      case 'qual': e.qual = n; break;
      case 'desfaz': e.numeros = guardado.numeros.slice(); e.venceu = false; break;
    }
    mostra(ato);
  });

  // Enquanto arrasta, troca só o que muda: refazer a tela soltaria o dedo do controle.
  tudo.addEventListener('input', ({ target }) => {
    const valor = Number((target as HTMLInputElement).value);
    e.numeros[RESPOSTAS + palavras.indexOf(e.alvo) * POR_RESPOSTA + e.qual] = valor;
    const { html, maior } = chances(e.numeros, [...new Set([...LUGARES, e.alvo])]);
    pega('apostas-mexidas').innerHTML = html;
    const coluna = tudo.querySelector(`[data-ato="qual:${e.qual}"]`)!;
    coluna.innerHTML = `${tubo(valor)}<span>${numero(valor, 2)}</span>`;
    coluna.setAttribute('aria-label', `Número ${e.qual + 1}: ${numero(valor, 2)}`);
    if (!e.venceu && venceu(maior)) {
      e.venceu = true;
      pega('desafio').innerHTML = desafio();
      pega('desafio').className = 'recado certo';
    }
  });

  /** Uma linha por palavra, em três blocos lado a lado. Um quadradinho é pequeno para o dedo, então o toque escolhe a linha. */
  function desenhaTabela() {
    const tela = pega<HTMLCanvasElement>('tabela'), largura = tela.clientWidth, VAO = 10, porBloco = Math.ceil(palavras.length / 3);
    const bloco = (largura - 2 * VAO) / 3, coluna = bloco / POR_RESPOSTA, linha = Math.min(6, Math.max(5, coluna)), z = devicePixelRatio;
    tela.style.height = `${porBloco * linha}px`;
    tela.width = largura * z;
    tela.height = porBloco * linha * z;
    const g = tela.getContext('2d')!;
    g.scale(z, z);
    palavras.forEach((_, i) => {
      const x = Math.floor(i / porBloco) * (bloco + VAO), y = (i % porBloco) * linha;
      for (let k = 0; k < POR_RESPOSTA; k++) {
        const n = guardado.numeros[RESPOSTAS + i * POR_RESPOSTA + k], forca = Math.min(1, Math.abs(n) / 2.5), cor = n < 0 ? [58, 106, 196] : [255, 122, 61];
        g.fillStyle = `rgb(${[228, 224, 214].map((c, j) => Math.round(c + (cor[j] - c) * forca)).join()})`;
        g.fillRect(x + k * coluna, y, coluna - 0.6, linha - 0.6);
      }
    });
    g.strokeStyle = '#202224';
    g.lineWidth = 2.5;
    g.strokeRect(Math.floor(e.linha / porBloco) * (bloco + VAO) + 1, (e.linha % porBloco) * linha - 1, bloco - 2, linha + 1.4);
    tela.onclick = ({ clientX, clientY }) => {
      const { left, top } = tela.getBoundingClientRect(), b = Math.min(2, Math.floor((clientX - left) / (bloco + VAO))), l = Math.min(porBloco - 1, Math.floor((clientY - top) / linha));
      e.linha = Math.min(palavras.length - 1, Math.max(0, b * porBloco + l));
      mostra();
    };
  }
  mostra();
}
