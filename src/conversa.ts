// A conversa: o campo com as três apostas, as frases mandadas e o lado, que mostra o texto, a conta ou os números.
import { AFONSO } from './afonso.ts';
import { barra, largo, limpo, nome, pega, porcento } from './ajuda.ts';
import { estado, problema, trocaTexto } from './estado.ts';
import { aposta, corta, junta, PONTO, type Aposta } from './previsao/contagem.ts';
import { contas, mostraConta } from './telas/conta.ts';
import { mostraNumeros, paraTreino, treinar } from './telas/numeros.ts';
import { mostraPorque } from './telas/porque.ts';
import { mostraTexto } from './telas/texto.ts';
import { comecaGuia } from './guia.ts';

const tela = pega('tela'), lado = pega('lado'), lista = pega('lista'), campo = pega<HTMLInputElement>('campo'), apostas = pega('apostas'), diz = pega('diz');

/** A aposta para o que está no campo. No meio de uma palavra que o texto não conhece, vale a aposta de antes dela. */
function agora(): { escrito: string; a: Aposta } {
  let escrito = campo.value;
  const ultima = corta(escrito).at(-1)?.palavra, noMeio = escrito && !/\s$/.test(escrito) && !estado.base.some((p) => p.palavra === ultima);
  if (noMeio) escrito = escrito.replace(/\S+$/, '');
  return { escrito, a: aposta(estado.base, escrito) };
}

export function mostra() {
  const { escrito, a } = agora(), ruim = problema();
  apostas.innerHTML = [0, 1, 2].map((i) => {
    const c = ruim ? undefined : a.chutes[i];
    if (!c) return '<div class="sem-aposta"></div>';
    const n = nome(c.escrita);
    return `<button type="button" class="g-tecla c${i + 1}" data-escrita="${limpo(c.escrita)}"><b class="${n.length > 9 ? 'longa' : ''}">${limpo(n)}</b>${barra(c.vezes / a.total)}<span class="conta"><span>${c.vezes} de ${a.total}</span><strong>${porcento(c.vezes, a.total)}</strong></span></button>`;
  }).join('');
  const aspas = (s: string) => `<b>“${limpo(s)}”</b>`;
  diz.innerHTML = ruim ? ruim
    : a.olhou === PONTO ? 'Como as frases do texto começam:'
    : !a.olhou ? `Nunca vi ${aspas(a.nuncaVi[a.nuncaVi.length - 1])}. Sem aposta.`
    : a.nuncaVi.length ? `Nunca vi ${aspas(a.nuncaVi[0])}. Olhei só ${aspas(a.olhou)}:`
    : `Depois de ${aspas(a.olhou)}, no texto:`;
  if (estado.vista.tipo === 'texto') mostraTexto(lado, estado.vista, !ruim && escrito.trim() && a.olhou !== PONTO ? a : null);
}

function mostraLado() {
  const { vista } = estado;
  if (vista.tipo === 'texto') return mostra();
  if (vista.tipo === 'conta') return mostraConta(lado, estado.frases[vista.frase], vista.palavra);
  if (vista.tipo === 'porque') return mostraPorque(lado);
  mostraNumeros(lado, vista);
}

// No celular, a conversa e o lado são camadas por cima da página. O gesto de voltar do aparelho fecha uma de cada vez.
const nivel = () => (history.state?.nivel ?? 0) as number;
function camadas(n: number) {
  tela.classList.toggle('aberta', n > 0);
  document.documentElement.classList.toggle('presa', n > 0);
  tela.classList.toggle('com-lado', n > 1);
  lado.hidden = n < 2;
}
addEventListener('popstate', () => {
  camadas(nivel());
  if (nivel() < 2 && !largo.matches) voltaAoTexto();
});
function sobe(n: number) {
  if (!largo.matches && nivel() < n) history.pushState({ nivel: n }, '');
  camadas(n);
}
export const abreConversa = () => sobe(1);
function voltaAoTexto() { paraTreino(); estado.vista = { tipo: 'texto' }; mostra(); }
export function fechaLado() {
  if (largo.matches) camadas(0);
  else { if (nivel() === 2) history.back(); camadas(1); }
  voltaAoTexto();
}

export function manda(frase = campo.value) {
  const palavras = corta(frase.trim());
  if (!palavras.length || problema()) return;
  const passos = contas(estado.base, palavras), soPalavras = passos.filter((x) => x.p.palavra !== PONTO);
  const certas = soPalavras.filter(({ p, aposta: a }) => a.chutes.slice(0, 3).some((c) => c.escrita.toLowerCase() === p.palavra)).length;
  estado.frases.push({ passos, base: estado.base, texto: estado.texto });
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'frase';
  b.dataset.frase = String(estado.frases.length - 1);
  b.innerHTML = `<span>${limpo(frase.trim())}</span><small>${certas} de ${soPalavras.length} nas três apostas <b>Ver a conta</b></small>`;
  lista.append(b);
  campo.value = '';
  mostra();
  lista.scrollTop = lista.scrollHeight;
  if (largo.matches) abreConta(estado.frases.length - 1);
}

export function abreConta(frase: number, palavra?: number) {
  const { passos } = estado.frases[frase];
  estado.vista = { tipo: 'conta', frase, palavra: palavra ?? Math.max(0, passos.findLastIndex((x) => x.p.palavra !== PONTO)) };
  sobe(2);
  mostraLado();
  if (palavra === undefined) lado.scrollTop = 0;
}

export function escreve(texto: string) { campo.value = texto; if (estado.vista.tipo !== 'texto') voltaAoTexto(); else mostra(); campo.scrollLeft = campo.scrollWidth; }

// ---- toques ----
// tocar numa aposta ou em Mandar não tira o foco do campo: o teclado do celular continua aberto
pega('form').addEventListener('mousedown', (e) => { if ((e.target as Element).closest('button')) e.preventDefault(); });
pega('form').addEventListener('submit', (e) => { e.preventDefault(); manda(); });
campo.addEventListener('input', () => { if (estado.vista.tipo === 'texto') mostra(); else voltaAoTexto(); });
apostas.addEventListener('click', (e) => {
  const escrita = (e.target as Element).closest<HTMLElement>('[data-escrita]')?.dataset.escrita;
  if (escrita) escreve(junta(campo.value, escrita));
});
lista.addEventListener('click', (e) => {
  const frase = (e.target as Element).closest<HTMLElement>('[data-frase]')?.dataset.frase;
  if (frase) { campo.blur(); abreConta(+frase); }
});
pega('abre-texto').addEventListener('click', () => { campo.blur(); estado.vista = { tipo: 'texto' }; sobe(2); mostra(); });
pega('sair').addEventListener('click', () => { if (nivel()) history.go(-nivel()); else camadas(0); });

lado.addEventListener('input', (e) => { if (e.target instanceof HTMLTextAreaElement) { trocaTexto(e.target.value); mostra(); } });
lado.addEventListener('click', (e) => {
  const botao = (e.target as Element).closest<HTMLElement>('button');
  if (!botao) return;
  const { vista } = estado, { faz, palavra, exemplo, resposta } = botao.dataset, altura = lado.scrollTop;
  const doMesmoLugar = () => { mostraLado(); lado.scrollTop = altura; };
  if (vista.tipo === 'conta' && palavra) { abreConta(vista.frase, +palavra); lado.scrollTop = altura; lado.querySelector<HTMLElement>(`[data-palavra="${palavra}"]`)?.focus({ preventScroll: true }); }
  if (vista.tipo === 'numeros' && exemplo) { vista.exemplo = +exemplo; vista.resposta = 0; doMesmoLugar(); lado.querySelector<HTMLElement>(`[data-exemplo="${exemplo}"]`)?.focus({ preventScroll: true }); }
  if (vista.tipo === 'numeros' && resposta) { vista.resposta = +resposta; doMesmoLugar(); lado.querySelector<HTMLElement>(`[data-resposta="${resposta}"]`)?.focus({ preventScroll: true }); }
  switch (faz) {
    case 'fecha': fechaLado(); break;
    case 'edita': if (vista.tipo === 'texto') { vista.editando = !vista.editando; mostra(); if (vista.editando) lado.scrollTop = 0; } break;
    case 'original': trocaTexto(AFONSO); estado.vista = { tipo: 'texto' }; mostra(); break;
    case 'ajuda': comecaGuia(); break;
    case 'porque': estado.vista = { tipo: 'porque', antes: vista }; mostraLado(); lado.scrollTop = 0; break;
    case 'numeros': estado.vista = { tipo: 'numeros', exemplo: 0, resposta: 0, antes: vista }; mostraLado(); lado.scrollTop = 0; break;
    case 'sai': paraTreino(); if (vista.tipo === 'numeros' || vista.tipo === 'porque') estado.vista = vista.antes; mostraLado(); lado.scrollTop = 0; break;
    case 'treina': treinar(mostraLado); lado.scrollTop = 0; break;
    case 'cancela': paraTreino(); mostraLado(); break;
  }
});

// O Safari do iPhone não encolhe a página quando o teclado abre: a conversa acompanha a área que ficou à vista.
const vista = window.visualViewport;
function acompanha() {
  if (!vista || largo.matches || !tela.classList.contains('aberta')) { tela.style.height = tela.style.transform = ''; return; }
  tela.style.height = `${vista.height}px`;
  tela.style.transform = `translateY(${vista.offsetTop}px)`;
  tela.classList.toggle('com-teclado', vista.height < 520);
  lista.scrollTop = lista.scrollHeight;
}
vista?.addEventListener('resize', acompanha);
vista?.addEventListener('scroll', acompanha);
largo.addEventListener('change', () => { camadas(largo.matches ? 0 : nivel()); acompanha(); mostraLado(); });
new MutationObserver(acompanha).observe(tela, { attributeFilter: ['class'] });
