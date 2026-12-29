// Animações do endereço grebechi.dev. Precisa de marca.js e da fonte Martian Mono.
// DOMINIO[nome].dura → ms;  DOMINIO[nome].em(ms, tons) → <svg>;  tons = {letra, dentro, cor, fim}
// inteira: gabriel, rebechi e .com.br são digitados em três linhas, o final vira .dev e tudo se junta em grebechi.dev. curta: o nome já está pronto e recebe .dev.
// escrita: grebechi.dev digitado do zero, uma vez. laco: a mesma, que descansa, apaga e recomeça; o enquadramento dela nunca muda, então nada em volta se mexe.
// O enquadramento das outras muda durante a animação. Quem usa dá o tamanho: um elemento com altura fixa e svg {width:100%;height:100%}. O desenho encosta embaixo, à esquerda.
// O nome usa as letras do logo; o final do endereço usa Martian Mono, porque a letra do logo é só do logo.
(() => {
const { CASA: W, LINHA: H, NOME, TRACO, BLOCO, X, PINGO, letra, pol } = globalThis.Marca, G = 'gabriel', R = 'rebechi';
const mix = (a, b, k) => a + (b - a) * k, cl = k => Math.max(0, Math.min(1, k)), ease = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, vm = (a, b, k) => a.map((n, i) => mix(n, b[i], k));
const mp = (A, B, k) => A.map((p, n) => [mix(p[0], B[n][0], k), mix(p[1], B[n][1], k)]), dec = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), tinta = (a, b, k) => k <= 0 ? a : `rgb(${vm(dec(a), dec(b), k).map(Math.round)})`;
const T = 166, P0 = X.fim - 14, passo = [0, 82, 190, 296]; // tamanho da letra e lugar de cada parte de .dev depois de pronto
let uid = 0;
const cel = (t, y = 0, a = 0) => [...t].map((c, n) => [c, (n + a) * W, y]);
// ls = letras do logo; fs = letras do final; cur = [x, y, forma]; m = quanto o final já virou apoio
const desenha = (ls, fs, cur, v, m = 0, p = 0) => o => {
  const tudo = (c, f) => ls.map(l => letra(l[0], l[1], l[2], c)).join('') + fs.map(l => `<text x="${(l[1] + 59).toFixed(1)}" y="${l[2] + 159.5}" fill="${f}" text-anchor="middle" style="font:500 ${T}px 'Martian Mono',monospace;font-stretch:87.5%">${l[0]}</text>`).join('');
  let z = tudo(o.letra, tinta(o.letra, o.fim, m)); if (p > 0) z += `<path d="${PINGO}" transform="translate(${X[7]} 0)" fill="${o.cor}" opacity="${p.toFixed(3)}"/>`;
  if (cur) { const d = pol(cur[2].map(q => [cur[0] + q[0], cur[1] + q[1]])), id = 'dom' + uid++; z += `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.cor}"/><g clip-path="url(#${id})">${tudo(o.dentro, o.dentro)}</g>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.map(n => +n.toFixed(2)).join(' ')}" preserveAspectRatio="xMinYMax meet">${z}</svg>`;
};
const V2 = [-4, 0, 8 * W + 8, 2 * H + 218], V1 = [-4, 0, 13 * W + 8, 218], larg = P0 + passo[3] + 118, VF = [-4, 0, larg + 8, 218];
const pronto = [...NOME].map((l, n) => [l, X[n], 0]), fim = [...'.dev'].map((c, n) => [c, P0 + passo[n], 0]);
const inteira = () => {
  const s = [], p = (ms, f) => s.push([ms, () => f]), mexe = (ms, f) => s.push([ms, f]), ga = cel(G), re = cel(R, H), F = t => cel(t, 2 * H);
  const q = (a, b, x, y) => desenha(a, b, [x * W, y, BLOCO], V2);
  p(260, q([], [], 0, 0)); for (let n = 1; n <= 7; n++) p(44, q(cel(G.slice(0, n)), [], n, 0));
  p(90, q(ga, [], 7, 0)); p(150, q(ga, [], 0, H)); for (let n = 1; n <= 7; n++) p(44, q([...ga, ...cel(R.slice(0, n), H)], [], n, H));
  const br = '.com.br'; p(150, q([...ga, ...re], [], 0, 2 * H)); for (let n = 1; n <= 7; n++) p(44, q([...ga, ...re], F(br.slice(0, n)), n, 2 * H)); p(420, q([...ga, ...re], F(br), 7, 2 * H));
  for (let n = 6; n >= 1; n--) p(42, q([...ga, ...re], F(br.slice(0, n)), n, 2 * H)); p(130, q([...ga, ...re], F('.'), 1, 2 * H));
  for (let n = 2; n <= 4; n++) p(60, q([...ga, ...re], F('.dev'.slice(0, n)), n, 2 * H)); p(260, q([...ga, ...re], F('.dev'), 4, 2 * H));
  p(130, q([...ga, ...re], F('.dev'), 7, 0)); for (let n = 6; n >= 1; n--) p(42, q([...cel(G.slice(0, n)), ...re], F('.dev'), n, 0)); p(70, q([['g', 0, 0], ...re], F('.dev'), 1, 0));
  mexe(260, k => { const sobe = l => [l[0], l[1] + k * W, H * (1 - k)], vira = l => [l[0], l[1] + k * 8 * W, 2 * H * (1 - k)]; return desenha([['g', 0, 0], ...re.map(sobe)], F('.dev').map(vira), [W, 0, BLOCO], vm(V2, V1, k)); });
  const uma = cel(NOME), f1 = cel('.dev', 0, 8); p(200, desenha(uma, f1, [W, 0, BLOCO], V1));
  mexe(320, k => desenha(uma.map((l, n) => [l[0], mix(l[1], X[n], k), 0]), f1.map((l, n) => [l[0], mix(l[1], fim[n][1], k), 0]), [mix(W, X[1], k), 0, mp(BLOCO, TRACO, k)], vm(V1, VF, k), k, k));
  return s;
};
const curta = () => {
  const s = [], p = (ms, f) => s.push([ms, () => f]), mexe = (ms, f) => s.push([ms, f]), xs = [...X.slice(0, 8), P0, P0 + passo[1], P0 + passo[2], P0 + passo[3], larg + 6], bl = n => { const l = n < 12 ? xs[n + 1] - xs[n] : 118; return [[0, 8], [l, 8], [l, 198], [0, 198]]; };
  const VC = [-4, 0, larg + 134, 218];
  mexe(420, k => desenha(pronto, [], [X[1], 0, TRACO], VC, 0, 1)); mexe(170, k => desenha(pronto, [], [X[1], 0, mp(TRACO, BLOCO, k)], VC, 0, 1 - k));
  for (let n = 2; n <= 8; n++) p(30, desenha(pronto, [], [xs[n], 0, bl(n)], VC)); p(110, desenha(pronto, [], [xs[8], 0, BLOCO], VC));
  for (let n = 1; n <= 4; n++) p(n == 4 ? 220 : 60, desenha(pronto, fim.slice(0, n), [xs[8 + n], 0, BLOCO], VC));
  for (let n = 11; n >= 1; n--) p(24, desenha(pronto, fim, [xs[n], 0, bl(n)], VC));
  mexe(320, k => desenha(pronto, fim, [X[1], 0, mp(BLOCO, TRACO, k)], vm(VC, VF, k), k, k)); return s;
};
const escrita = laco => {
  const s = [], p = (ms, f) => s.push([ms, () => f]), mexe = (ms, f) => s.push([ms, f]), xs = [...X.slice(0, 8), P0, P0 + passo[1], P0 + passo[2], P0 + passo[3], larg + 6], V = [-4, 0, larg + 134, 218];
  const ate = n => desenha(pronto.slice(0, Math.min(n, 8)), fim.slice(0, Math.max(0, n - 8)), [xs[n], 0, BLOCO], V), bl = n => { const l = n < 12 ? xs[n + 1] - xs[n] : 118; return [[0, 8], [l, 8], [l, 198], [0, 198]]; };
  p(420, ate(0)); for (let n = 1; n <= 12; n++) p(n == 8 ? 260 : n == 12 ? 300 : 78, ate(n));
  for (let n = 11; n >= 1; n--) p(24, desenha(pronto, fim, [xs[n], 0, bl(n)], V));
  mexe(320, k => desenha(pronto, fim, [X[1], 0, mp(BLOCO, TRACO, k)], V, k, k)); const calma = desenha(pronto, fim, [X[1], 0, TRACO], V, 1, 1); p(laco ? 6000 : 1, calma);
  if (laco) { mexe(200, k => desenha(pronto, fim, [X[1], 0, mp(TRACO, BLOCO, k)], V, 0, 1 - k)); for (let n = 2; n <= 11; n++) p(24, desenha(pronto, fim, [xs[n], 0, bl(n)], V)); p(160, ate(12)); for (let n = 11; n >= 1; n--) p(44, ate(n)); }
  return Object.assign(s, { calma });
};
const de = s => ({ dura: s.reduce((a, x) => a + x[0], 0), em(t, o) { const faz = g => g.o == o ? g.h : (g.o = o, g.h = g(o)); if (t > 1e5 && s.calma) return faz(s.calma); for (const [d, f] of s) { if (t < d) return faz(f(ease(cl(t / d)))); t -= d; } return faz(s.at(-1)[1](1)); } });
globalThis.DOMINIO = { inteira: de(inteira()), curta: de(curta()), escrita: de(escrita()), laco: de(escrita(true)) };
globalThis.TONS_DOMINIO = { claro: { letra: '#f2f0eb', dentro: '#202224', cor: '#ff7a3d', fim: '#f2f0eb' }, escuro: { letra: '#202224', dentro: '#f2f0eb', cor: '#ff7a3d', fim: '#202224' } };
})();
