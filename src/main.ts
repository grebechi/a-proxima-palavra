import './estilo.css';
import { AFONSO } from './afonso.ts';
import { barra, calmo, largo, limpo, pega, porcento } from './ajuda.ts';
import { abreConversa } from './conversa.ts';
import { comecaGuia } from './guia.ts';
import { aposta, corta } from './previsao/contagem.ts';

// A abertura mostra a aposta de verdade: os números saem da mesma conta do resto da página.
const { total, chutes } = aposta(corta(AFONSO), 'o Afonso foi para o');
const lista = pega('apostas-da-cena'), palavra = pega('palavra-da-cena');
lista.innerHTML = chutes.map((c, i) => `<li class="c${i + 1}"><span>${limpo(c.escrita)}</span>${barra(c.vezes / total)}<b>${porcento(c.vezes, total)}</b></li>`).join('');
let vez = 0;
function acende() {
  palavra.textContent = chutes[vez].escrita;
  palavra.className = `c${vez + 1}`;
  [...lista.children].forEach((li, i) => li.classList.toggle('agora', i === vez));
}
acende();
// passa de aposta em aposta, só com a abertura à vista e para quem não pediu menos movimento
let naVista = true;
new IntersectionObserver(([e]) => { naVista = e.isIntersecting; }).observe(pega('cena'));
setInterval(() => { if (naVista && !calmo.matches && !document.hidden) { vez = (vez + 1) % chutes.length; acende(); } }, 2200);

// O tutorial abre sozinho na primeira vez que a conversa aparece. No computador ela já está na página.
let guiou = false;
const guiaUmaVez = () => { if (!guiou) { guiou = true; comecaGuia(); } };
if (history.state?.nivel) history.replaceState(null, ''); // recarregou com a conversa aberta: volta para a página
pega('comecar').addEventListener('click', () => { abreConversa(); guiaUmaVez(); });
if (largo.matches) guiaUmaVez();
largo.addEventListener('change', () => { if (largo.matches) guiaUmaVez(); });
