// O tutorial de quatro passos, em cima do texto do Afonso. Dá para pular e abrir de novo em "Como funciona".
import { AFONSO } from './afonso.ts';
import { pega } from './ajuda.ts';
import { abreConta, escreve, fechaLado, manda } from './conversa.ts';
import { estado, trocaTexto } from './estado.ts';

const PASSOS: [fala: string, faz: () => void][] = [
  ['Escrevi “o Afonso foi para o”. No texto, “telhado” veio depois disso 4 vezes em 7.', () => {
    fechaLado(); trocaTexto(AFONSO); escreve('o Afonso foi para o');
  }],
  ['Mandei com “telhado”. Esta é a conta: o que mais podia vir ali e de onde cada palavra saiu.', () => {
    manda('o Afonso foi para o telhado'); abreConta(estado.frases.length - 1);
  }],
  ['Coloquei “O Afonso foi para o sofá.” mais duas vezes no texto. Agora os dois empatam. A frase mandada antes não muda.', () => {
    fechaLado(); trocaTexto(`${AFONSO}\nO Afonso foi para o sofá. O Afonso foi para o sofá.`); escreve('o Afonso foi para o');
  }],
  ['O texto diz que ele nunca pegou um passarinho. A conta só olha “pegou um”, e completa com o que não aconteceu.', () => {
    trocaTexto(AFONSO); escreve('o Afonso pegou um');
  }],
];

let passo = 0;
function vai(n: number) {
  passo = n;
  const guia = pega('guia');
  guia.hidden = n >= PASSOS.length;
  if (guia.hidden) { fechaLado(); trocaTexto(AFONSO); return escreve(''); }
  [...pega('passos').children].forEach((barrinha, i) => { barrinha.className = i <= n ? 'feito' : ''; });
  pega('fala-do-guia').textContent = PASSOS[n][0];
  pega('segue').textContent = n === PASSOS.length - 1 ? 'Agora é contigo' : 'Próximo';
  PASSOS[n][1]();
  const lista = pega('lista');
  lista.scrollTop = lista.scrollHeight;
}

export const comecaGuia = () => vai(0);
pega('pula').addEventListener('click', () => vai(PASSOS.length));
pega('segue').addEventListener('click', () => vai(passo + 1));
