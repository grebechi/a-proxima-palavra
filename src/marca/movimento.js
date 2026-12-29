// Movimento das telas grebechi. Versão para site das passagens dos vídeos: Bloco cresce, Janela abre, Minimizar e Traço corta.
// Todas recebem a moldura (elemento com position: relative e overflow: hidden) e devolvem uma promessa.
(() => {
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches, LAR = 'var(--g-laranja)';
// anima e nunca deixa a tela presa, mesmo se a aba perder o foco no meio
const anda = (el, q, o) => { const a = el.animate(q, { fill: 'both', ...o }); return Promise.race([a.finished.catch(() => {}), new Promise(r => setTimeout(r, o.duration + 80))]).then(() => a); };
const bloco = m => { const b = document.createElement('div'); b.className = 'g-bloco'; m.append(b); return b; };
const lugar = (m, el) => { const a = m.getBoundingClientRect(), b = el.getBoundingClientRect(), l = n => Math.max(0, n); return `inset(${l(b.top - a.top)}px ${l(a.right - b.right)}px ${l(a.bottom - b.bottom)}px ${l(b.left - a.left)}px round 6px)`; };
const meio = (m, el) => { const a = m.getBoundingClientRect(), b = el.getBoundingClientRect(); return `${b.left + b.width / 2 - a.left}px ${b.top + b.height / 2 - a.top}px`; };
const TUDO = 'inset(0px 0px 0px 0px round 0px)';
globalThis.Grebechi = {
  // aplicativo: o cursor nasce na tecla, cobre a tela e sai em passos. troca() monta a tela nova enquanto está coberta
  async abre(m, tecla, troca) { if (calmo()) return troca(); const b = bloco(m); await anda(b, { clipPath: [lugar(m, tecla), TUDO] }, { duration: 210, easing: 'cubic-bezier(.7,0,.2,1)' }); troca(); await anda(b, { clipPath: ['inset(0 0 0 0)', 'inset(0 100% 0 0)'] }, { duration: 230, easing: 'steps(7)' }); b.remove(); },
  // volta do aplicativo: a tela vira cursor e pousa na tecla de onde saiu. troca() devolve a tecla
  async fecha(m, troca) { if (calmo()) return troca(); const b = bloco(m), t = troca(); await anda(b, { clipPath: [TUDO, t ? lugar(m, t) : 'inset(50% 50% 50% 50%)'] }, { duration: 190, easing: 'cubic-bezier(.7,0,.2,1)' }); b.remove(); },
  // pasta: a tela de dentro cresce a partir da pasta tocada, sem laranja
  async pasta(m, tecla, nova) { if (calmo()) return; nova.style.transformOrigin = meio(m, tecla); nova.style.outline = '4px solid #8d9196'; nova.style.outlineOffset = '-4px'; const a = await anda(nova, { transform: ['scale(.3)', 'none'], clipPath: ['inset(0 round 20px)', 'inset(0 round 0px)'] }, { duration: 210, easing: 'cubic-bezier(0,0,.2,1)' }); a.cancel(); nova.style.outline = ''; },
  async guarda(m, velha, tecla) { if (calmo()) return velha.remove(); if (tecla) velha.style.transformOrigin = meio(m, tecla); velha.style.outline = '4px solid #8d9196'; velha.style.outlineOffset = '-4px'; await anda(velha, { transform: ['none', 'scale(.25)'], opacity: [1, 1, 0] }, { duration: 190, easing: 'cubic-bezier(.4,0,1,1)' }); velha.remove(); },
  // irmãos: o traço inclinado corta de baixo para cima e deixa a tela seguinte
  async corta(m, nova) { if (calmo()) return; const b = bloco(m), t = 26, g = 24, o = { duration: 420, easing: 'cubic-bezier(.7,0,.2,1)' }, F = (y, h) => `polygon(0% ${y}%,100% ${y - t}%,100% ${y - t + h}%,0% ${y + h}%)`, N = y => `polygon(0% ${y}%,100% ${y - t}%,100% 240%,0% 240%)`;
    const [, a] = await Promise.all([anda(b, { clipPath: [F(100 + t, g), F(-g, g)] }, o), anda(nova, { clipPath: [N(100 + t + g / 2), N(-g / 2)] }, o)]); a.cancel(); b.remove(); },
  // caminho: apaga só o que mudou e digita o resto
  caminho(el, texto) { const v = el._v = (el._v || 0) + 1, de = el.textContent; if (el.tagName != 'BUTTON') el.setAttribute('role', 'text'); el.setAttribute('aria-label', texto); if (calmo()) { el.textContent = texto; return Promise.resolve(); }
    let n = 0; while (n < de.length && de[n] == texto[n]) n++; const passos = []; for (let i = de.length - 1; i >= n; i--) passos.push(de.slice(0, i)); for (let i = n + 1; i <= texto.length; i++) passos.push(texto.slice(0, i));
    const ms = Math.min(44, 420 / (passos.length || 1)); return new Promise(r => { const p = () => { if (el._v != v || !passos.length) return r(); el.textContent = passos.shift(); setTimeout(p, ms); }; p(); }); },
  // digita um texto que já está na tela, uma vez. O lugar dele fica reservado, então nada se mexe em volta
  digita(el, ms = 38) { const v = el._d = (el._d || 0) + 1, t = el._t || (el._t = el.textContent); if (calmo()) return Promise.resolve(); el.setAttribute('aria-label', t); const a = document.createElement('span'), c = document.createElement('i'), b = document.createElement('span'); c.className = 'g-cursor'; b.style.visibility = 'hidden'; el.replaceChildren(a, c, b);
    return new Promise(r => { let n = 0; const p = () => { if (el._d != v) return r(); a.textContent = t.slice(0, n); b.textContent = t.slice(n); if (n++ < t.length) return setTimeout(p, ms); setTimeout(() => { if (el._d == v) { el.textContent = t; el.removeAttribute('aria-label'); } r(); }, 700); }; p(); }); },
  // janela no computador: vermelho fecha e deixa um atalho, amarelo guarda na doca, verde ocupa a tela.
  // mesa = elemento .g-mesa com uma .g-janela que tem .g-luzes na barra. icone = svg do atalho.
  // devolve { mostra(nome, icone), fechar() }. op.sai('fechar' | 'minimizar') avisa que ela saiu e dispensa o atalho; op.volta() avisa que voltou da doca
  janela(mesa, nome, icone = '', op = {}) { const jan = mesa.querySelector('.g-janela'), luzes = jan.querySelector('.g-luzes'), faz = c => { const e = document.createElement(c == 'g-atalho' ? 'button' : 'div'); e.className = c; mesa.append(e); return e; }, ata = faz('g-atalho'), doca = faz('g-doca');
    luzes.innerHTML = [['fechar', 'Fechar', 'M5.5 5.5l7 7M12.5 5.5l-7 7'], ['minimizar', 'Minimizar', 'M4.5 9h9'], ['expandir', 'Tela inteira', 'M9 4.5v9M4.5 9h9']].map(([k, n, d]) => `<button data-l="${k}" aria-label="${n}"><svg viewBox="0 0 18 18" style="--l:var(--g-${k})" aria-hidden="true"><path d="${d}"/></svg></button>`).join('');
    const rotula = () => { ata.innerHTML = icone; ata.append(nome); }; rotula(); ata.hidden = true;
    const vai = async (q, ms) => { if (!calmo()) (await anda(jan, q, { duration: ms, easing: 'cubic-bezier(.4,0,.6,1)' })).cancel(); }, foco = e => e.focus({ preventScroll: true });
    const cheia = v => { jan.classList.toggle('cheia', v); document.documentElement.style.overflow = v ? 'hidden' : ''; luzes.lastElementChild.setAttribute('aria-label', v ? 'Voltar ao tamanho normal' : 'Tela inteira'); };
    const abre = async q => { op.volta?.(); ata.hidden = true; doca.innerHTML = ''; jan.hidden = false; foco(luzes.firstElementChild); await vai(q, 210); };
    const acao = { async fechar() { cheia(false); await vai({ transform: ['none', 'scale(.96)'], opacity: [1, 0] }, 150); jan.hidden = true; if (op.sai) return op.sai('fechar'); ata.hidden = false; foco(ata); },
      async minimizar() { cheia(false); await vai({ transform: ['none', 'translateY(40px) scale(.12)'], opacity: [1, .4] }, 190); jan.hidden = true; const b = document.createElement('button'); b.className = 'g-tecla baixa'; b.textContent = nome; b.onclick = () => abre({ transform: ['translateY(40px) scale(.12)', 'none'] }); doca.append(b); op.sai?.('minimizar'); foco(b); },
      async expandir() { cheia(!jan.classList.contains('cheia')); await vai({ opacity: [.5, 1] }, 150); } };
    ata.onclick = () => abre({ transform: ['scale(.96)', 'none'], opacity: [0, 1] });
    luzes.onclick = e => { const b = e.target.closest('button'); if (b) acao[b.dataset.l](); };
    jan.addEventListener('keydown', e => { if (e.key == 'Escape' && jan.classList.contains('cheia')) { e.stopPropagation(); cheia(false); } });
    return { fechar: acao.fechar, mostra(n, i) { nome = n; icone = i; rotula(); cheia(false); ata.hidden = true; doca.innerHTML = ''; jan.hidden = false; } }; },
  // toca uma animação da marca dentro de um elemento. fonte = ANIMACOES.nome, DOMINIO.inteira...
  toca(el, fonte, tons, ciclo = 0) { if (calmo()) { el.innerHTML = fonte.em(1e6, tons); return { para() {}, denovo() {} }; } let t0 = performance.now(), q, vivo = true, ant;
    const f = n => { const t = Math.max(0, n - t0); const h = fonte.em(ciclo ? t % (fonte.dura + ciclo) : t, tons); if (h != ant) el.innerHTML = ant = h; if (vivo && (ciclo || t < fonte.dura)) q = requestAnimationFrame(f); }; q = requestAnimationFrame(f);
    return { para() { vivo = false; cancelAnimationFrame(q); }, denovo() { cancelAnimationFrame(q); vivo = true; t0 = performance.now(); q = requestAnimationFrame(f); } }; }
};
})();
