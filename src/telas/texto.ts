// O texto de onde saem as apostas, com os trechos acesos, e a edição dele.
import { AFONSO } from '../afonso.ts';
import { limpo } from '../ajuda.ts';
import { estado, problema, tamanhoDoTexto, type Vista } from '../estado.ts';
import { LIMITES, type Aposta } from '../previsao/contagem.ts';
import { marcas, pinta } from '../trechos.ts';

/** "agora" é a aposta do que está no campo; null quando não há o que acender. */
export function mostraTexto(lado: HTMLElement, vista: Extract<Vista, { tipo: 'texto' }>, agora: Aposta | null) {
  const { texto, base, modelo } = estado, original = texto === AFONSO;
  const aviso = () => {
    const ruim = problema(), linha = lado.querySelector('.falta')!;
    linha.textContent = ruim || tamanhoDoTexto();
    linha.classList.toggle('erro', !!ruim);
  };
  // enquanto a pessoa digita, só o aviso muda: refazer a tela tiraria o cursor do lugar
  if (vista.editando && lado.querySelector('textarea')) return aviso();

  lado.innerHTML = `
    <div class="topo">
      <div><h2 class="g-t3">${original ? 'O texto do Afonso' : 'O texto, mudado'}</h2><small>${original ? 'Feito para a demonstração' : 'As apostas saem daqui'}</small></div>
      <button type="button" class="g-tecla baixa so-estreito" data-faz="fecha">Voltar</button>
    </div>
    ${vista.editando
      ? `<div class="g-campo"><textarea aria-label="Texto de base" maxlength="${LIMITES.maximo}">${limpo(texto)}</textarea></div><p class="falta" role="status"></p>`
      : `<div class="texto">${pinta(texto, base, agora ? marcas(agora.chutes.slice(0, 3)) : new Map())}</div>`}
    <div class="acoes">
      <button type="button" class="g-tecla baixa" data-faz="edita">${vista.editando ? 'Pronto' : 'Mudar o texto'}</button>
      ${original ? '' : '<button type="button" class="g-tecla baixa" data-faz="original">Voltar ao texto do Afonso</button>'}
      <button type="button" class="g-tecla baixa" data-faz="ajuda">Como funciona</button>
    </div>
    <p class="nota">Isto é a versão mais simples da tarefa. Um modelo de verdade não guarda o texto, só números.</p>
    <div class="acoes"><button type="button" class="g-tecla baixa" data-faz="${original ? 'porque' : 'numeros'}">${original || texto === modelo.texto ? 'Ver os números' : 'Treinar com este texto'}</button></div>`;
  if (vista.editando) return aviso();
  const aceso = lado.querySelector('mark');
  if (aceso && lado.offsetParent) lado.scrollTop += aceso.getBoundingClientRect().top - lado.getBoundingClientRect().top - 120;
}
