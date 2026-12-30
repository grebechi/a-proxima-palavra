// Os números que um modelo guarda no lugar do texto, e o treino com o texto da pessoa.
import '../marca/marca.js';
import '../marca/dominio.js';
import '../marca/movimento.js';
import { AFONSO } from '../afonso.ts';
import { barra, calmo, limpo, nome, numero, pega, porcento } from '../ajuda.ts';
import { estado, problema, type Vista } from '../estado.ts';
import { aposta, conta, corta, PONTO, type Palavra } from '../previsao/contagem.ts';
import { apostaDoModelo, type Modelo, type Volta } from '../previsao/modelo.ts';

type VistaDosNumeros = Extract<Vista, { tipo: 'numeros' }>;
type Recado = Volta | { modelo: Modelo; segundos: number };
const FORTE = 2.5; // deste tamanho para cima, a cor é a mais forte
const NEGATIVO = [58, 106, 196], POSITIVO = [255, 122, 61], NEUTRO = [233, 229, 220];

let treino: { trabalho: Worker; logo?: { para: () => void } } | null = null;

const pontos = (): Palavra[] => [0, 1].map(() => ({ palavra: PONTO, escrita: PONTO, inicio: 0, fim: 0 }));
/** O modelo só conhece minúsculas. Para mostrar, só fica com maiúscula a palavra que o texto dele nunca escreve sem: "Afonso". */
function escritas(base: Palavra[]) {
  const jeitos = new Map<string, string>();
  for (const p of base) if (!jeitos.has(p.palavra) || p.escrita === p.palavra) jeitos.set(p.palavra, p.escrita);
  return (palavra: string) => nome(jeitos.get(palavra) ?? palavra);
}

/** Três exemplos: no texto do Afonso, escolhidos; no da pessoa, as sequências que mais aparecem, de preferência com mais de uma resposta. */
function exemplos(base: Palavra[]): string[][] {
  if (estado.modelo.texto === AFONSO) return [['foi', 'para', 'o'], ['afonso', 'gosta', 'de'], ['afonso', 'pegou', 'um']];
  const vistos = new Map<string, { tres: string[]; valor: number; saida: string }>();
  for (let i = 0; i + 3 < base.length; i++) {
    let tres = base.slice(i, i + 3).map((p) => p.palavra);
    const ponto = tres.lastIndexOf(PONTO);
    if (ponto === 2) continue;
    tres = tres.map((p, k) => (k <= ponto ? PONTO : p)); // antes do começo da frase, só pontos
    if (vistos.has(tres.join(' '))) continue;
    const { total, chutes } = conta(base, tres);
    vistos.set(tres.join(' '), { tres, valor: (ponto < 0 ? 100 : 0) + (chutes.length > 1 ? 50 : 0) + total, saida: chutes.map((c) => c.escrita).join() });
  }
  const saidas = new Set<string>();
  return [...vistos.values()].sort((a, b) => b.valor - a.valor).filter((x) => !saidas.has(x.saida) && saidas.add(x.saida)).slice(0, 3).map((x) => x.tres);
}

/** Um quadradinho por número. */
function mapa(numeros: ArrayLike<number>) {
  const tela = pega<HTMLCanvasElement>('mapa');
  if (!tela) return;
  const colunas = numeros.length < 1500 ? 30 : 75, lado = 600 / colunas, altura = Math.ceil(numeros.length / colunas) * lado;
  if (tela.width !== 600) tela.width = 600;
  if (tela.height !== altura) tela.height = altura;
  const g = tela.getContext('2d')!;
  g.clearRect(0, 0, 600, altura);
  for (let i = 0; i < numeros.length; i++) {
    const n = numeros[i], forca = Math.min(1, Math.abs(n) / FORTE), cor = n < 0 ? NEGATIVO : POSITIVO;
    g.fillStyle = `rgb(${NEUTRO.map((x, k) => Math.round(x + (cor[k] - x) * forca)).join()})`;
    g.fillRect((i % colunas) * lado, Math.floor(i / colunas) * lado, lado - 1, lado - 1);
  }
}

const fila = (numeros: number[]) => `<span class="fila">${numeros.map((n) =>
  `<i style="background:color-mix(in oklab,${n < 0 ? '#6f95d8' : '#ff7a3d'} ${Math.round(Math.min(1, Math.abs(n) / FORTE) * 100)}%,#e9e5dc)">${numero(n, 2)}</i>`).join('')}</span>`;

export function mostraNumeros(lado: HTMLElement, vista: VistaDosNumeros) {
  const topo = '<div class="topo"><h2 class="g-t3">Os números</h2><button type="button" class="g-tecla baixa" data-faz="sai">Voltar</button></div>';
  if (treino) {
    lado.innerHTML = `${topo}
      <div class="treino g-escuro"><div id="logo-do-treino" role="img" aria-label="grebechi.dev"></div>
        <p role="status">Treinando com o texto ${estado.texto === AFONSO ? 'do Afonso' : 'que você mudou'}</p>
        <span class="barra"><i id="progresso" style="transform:scaleX(0)"></i></span>
        <div class="pe"><span id="volta">Começando</span><button type="button" class="g-tecla baixa" data-faz="cancela">Cancelar</button></div></div>
      <canvas id="mapa" role="img" aria-label="Os números mudando durante o treino"></canvas>
      <p class="nota">Os números começam sorteados. A cada volta o modelo aposta em todas as palavras do texto, vê o quanto errou e muda um pouco cada número.</p>`;
    treino.logo?.para();
    treino.logo = Grebechi.toca(pega('logo-do-treino'), DOMINIO.laco, TONS_DOMINIO.claro, 1);
    return;
  }

  const { modelo } = estado, doAfonso = modelo.texto === AFONSO, velho = modelo.texto !== estado.texto, ruim = problema();
  const base = [...pontos(), ...corta(modelo.texto)], dito = escritas(base), lista = exemplos(base), tres = lista[vista.exemplo];
  const respostas = apostaDoModelo(modelo, tres).slice(0, 3), esta = respostas[vista.resposta];
  const contado = tres.includes(PONTO) ? conta(base, tres) : aposta(base, tres.join(' '));
  const contada = (r: string) => (contado.chutes.find((c) => c.escrita.toLowerCase() === r)?.vezes ?? 0) / contado.total;
  const alvo = limpo(dito(esta.resposta));
  const tempo = modelo.segundos === undefined ? '' : ` A conta levou ${modelo.segundos < 0.1 ? 'menos de 0,1' : numero(modelo.segundos, 1)} s${modelo.segundos < 3.5 && !calmo.matches ? '; a tela foi mais devagar para dar para ver' : ''}.`;

  lado.innerHTML = `${topo}
    ${velho ? `<div class="muda"><p>${ruim || `Você mudou o texto. Os números daqui ainda são do texto ${doAfonso ? 'do Afonso' : 'de antes'}.`}</p>${ruim ? '' : '<button type="button" class="g-tecla baixa enter" data-faz="treina">Treinar com este texto</button>'}</div>` : ''}
    ${vista.falhou ? '<p class="nota erro" role="status">O treino não funcionou neste navegador. Os números de antes continuam aqui.</p>' : ''}
    ${vista.antes.tipo === 'porque' ? '' : '<div class="acoes"><button type="button" class="g-tecla baixa" data-faz="porque">Por que números?</button></div>'}
    <h3>O que um modelo guarda</h3>
    <canvas id="mapa" role="img" aria-label="Quadro com ${modelo.numeros.length} quadradinhos coloridos, um para cada número guardado"></canvas>
    <p class="nota">São os ${modelo.numeros.length.toLocaleString('pt-BR')} números de um modelo minúsculo, treinado com ${doAfonso ? 'o texto do Afonso' : 'o teu texto, neste aparelho'}. Cada quadradinho é um: laranja é positivo, azul é negativo. Nenhuma frase do texto está aí.${tempo}</p>
    ${velho ? '' : '<div class="acoes"><button type="button" class="g-tecla baixa" data-faz="treina">Treinar de novo</button></div>'}

    <h3>Ele também aposta</h3>
    <div class="acoes">${lista.map((e, i) => `<button type="button" class="g-tecla baixa escolha" aria-pressed="${i === vista.exemplo}" data-exemplo="${i}">${limpo(e.filter((p) => p !== PONTO).map(dito).join(' '))}…</button>`).join('')}</div>
    <ul class="chances dupla">${respostas.map((r) => `<li><b>${limpo(dito(r.resposta))}</b><span></span>
      <em>Contando no texto</em><span>${porcento(contada(r.resposta))}</span>${barra(contada(r.resposta), '#8b8f94')}
      <em>Só com os números</em><span><b>${porcento(r.chance)}</b></span>${barra(r.chance, 'var(--g-azul-2)')}</li>`).join('')}</ul>

    <h3>De onde vem a nota de uma palavra</h3>
    <div class="acoes">${respostas.map((r, i) => `<button type="button" class="g-tecla baixa escolha" aria-pressed="${i === vista.resposta}" data-resposta="${i}">${limpo(dito(r.resposta))}</button>`).join('')}</div>
    <p class="nota">Cada palavra virou uma fila de 6 números. Os de cima multiplicam os de baixo, um a um, e tudo é somado.</p>
    ${esta.partes.map((p) => `<div class="multiplica"><b>${p.palavra === PONTO ? 'começo' : limpo(dito(p.palavra))}</b>${fila(p.dela)}<b>${alvo}</b>${fila(p.daResposta)}<span class="soma">soma: <b>${numero(p.soma, 2)}</b></span></div>`).join('')}
    <p class="fecho">${esta.partes.map((p) => numero(p.soma, 2)).join(' + ').replaceAll('+ −', '− ')} ${esta.soDela < 0 ? '−' : '+'} ${numero(Math.abs(esta.soDela), 2)} (um número só de “${alvo}”) = nota <b>${numero(esta.nota, 2)}</b>.</p>
    <p class="fecho">As ${modelo.palavras.length - 1} palavras do texto e o ponto final ganham uma nota. Quanto maior a nota, maior a fatia dos 100%: “${alvo}” ficou com <b>${porcento(esta.chance)}</b>.</p>

    <h3>O que muda</h3>
    <p class="fecho">Aqui não dá para acender o trecho de onde saiu, porque o trecho não está guardado. Mesmo assim, um modelo às vezes consegue repetir pedaços do que leu. E nenhuma palavra fica com zero: até a menos provável leva uma fatia, mesmo que mínima.</p>
    <p class="nota">Os modelos grandes têm bilhões de números, trabalham com pedaços de palavras e fazem muito mais contas no meio. Continua sendo multiplicar e somar números.</p>`;
  mapa(modelo.numeros);
}

/** Treina com o texto de agora. "mudou" pede para a tela se refazer. */
export function treinar(mudou: () => void) {
  if (treino || problema()) return;
  const texto = estado.texto, trabalho = new Worker(new URL('../treino.worker.ts', import.meta.url), { type: 'module' });
  treino = { trabalho };
  trabalho.onmessage = ({ data }: MessageEvent<Recado>) => {
    if ('modelo' in data) {
      paraTreino();
      estado.modelo = { ...data.modelo, texto, segundos: data.segundos };
      if (estado.vista.tipo === 'numeros') Object.assign(estado.vista, { exemplo: 0, resposta: 0 });
      return mudou();
    }
    mapa(data.numeros);
    pega('progresso').style.transform = `scaleX(${data.volta / data.voltas})`;
    pega('volta').textContent = `Volta ${data.volta} de ${data.voltas}`;
  };
  trabalho.onerror = () => {
    paraTreino();
    if (estado.vista.tipo === 'numeros') estado.vista.falhou = true;
    mudou();
  };
  if (estado.vista.tipo === 'numeros') estado.vista.falhou = false;
  trabalho.postMessage({ texto, dura: calmo.matches ? 0 : 4000 });
  mudou();
}

export function paraTreino() {
  treino?.trabalho.terminate();
  treino?.logo?.para();
  treino = null;
}
