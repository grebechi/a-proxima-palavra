// Desenho oficial da marca grebechi. Cada letra é feita de contornos exatos, em uma casa de 118 de largura.
// Usado pela página e por exportar.mjs.
(() => {
const R = 39, E = 10.5, f = n => +n.toFixed(2);
const ret = (a, b, c, d) => `M${a} ${b}H${c}V${d}H${a}z`;
const pol = ps => 'M' + ps.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + 'z';
const pt = (cx, cy, r, g) => `${f(cx + r * Math.cos(g * Math.PI / 180))} ${f(cy + r * Math.sin(g * Math.PI / 180))}`;
// trecho de anel, de a até b graus, no sentido do relógio
const arco = (cx, cy, a, b) => { const g = b - a > 180 ? 1 : 0, o = R + E, i = R - E; return `M${pt(cx, cy, o, a)}A${o} ${o} 0 ${g} 1 ${pt(cx, cy, o, b)}L${pt(cx, cy, i, b)}A${i} ${i} 0 ${g} 0 ${pt(cx, cy, i, a)}z`; };
const anel = (cx, cy) => arco(cx, cy, 0, 180) + arco(cx, cy, 180, 360);
const barra = (() => { const t = -11.86 * Math.PI / 180, u = [Math.cos(t), Math.sin(t)], n = [-u[1], u[0]], p = (k, s) => [59 + u[0] * k + n[0] * s, 110 + u[1] * k + n[1] * s]; return pol([p(-R, -E), p(R + E, -E), p(R + E, E), p(-R, E)]); })();
const base = ret(48.5, 60.5, 69.5, 159.5) + ret(22, 138.5, 98, 159.5), bojo = anel(59, 110);
const LETRA = {
  g: bojo + ret(87.5, 60.5, 108.5, 165) + arco(59, 165, 0, 145), a: bojo + ret(87.5, 60.5, 108.5, 159.5), b: bojo + ret(9.5, 12, 30.5, 159.5),
  r: ret(17.5, 60.5, 38.5, 159.5) + arco(67, 110, 180, 270) + ret(67, 60.5, 98, 81.5),
  i: ret(28, 60.5, 69.5, 81.5) + base, l: ret(28, 12, 69.5, 33) + ret(48.5, 12, 69.5, 159.5) + ret(22, 138.5, 98, 159.5),
  e: barra + arco(59, 110, 52.8, 348.14), c: arco(62.5, 110, 47.2, 312.8),
  h: ret(9.5, 12, 30.5, 159.5) + arco(59, 110, 180, 360) + ret(87.5, 110, 108.5, 159.5)
};
const PINGO = pol([[43.5, 22], [64.5, 16], [70.5, 37], [49.5, 43]]);
const CASA = 118, LINHA = 190, NOME = 'grebechi';
const TRACO = [[17.5, 184], [96, 163], [96, 187], [17.5, 208]], BLOCO = [[0, 8], [118, 8], [118, 198], [0, 198]];
// posição de cada letra com espaçamento ajustado no olho
const X = (() => { const T = { g: [9.5, 108.5], r: [17.5, 98], e: [9.5, 107], b: [9.5, 108.5], c: [13, 96], h: [9.5, 108.5], i: [22, 98] }, G = [19, 3, 14, 8, 8, 10, 14], o = [0]; let e = 108.5; for (let n = 1; n < 8; n++) { const k = T[NOME[n]]; o[n] = e + G[n - 1] - k[0]; e = o[n] + k[1]; } o.fim = e; return o; })();
const CORES = { Grafite: ['#202224', '#f2f0eb', '#ff7a3d'], 'Azul-noite': ['#15233f', '#f2f0eb', '#ff7a3d'], Garrafa: ['#103b32', '#f2f0eb', '#ff7a3d'], Papel: ['#f2f0eb', '#202224', '#ff7a3d'] };
const letra = (c, x, y, cor, pingo) => `<g transform="translate(${f(x)} ${f(y)})" fill="${cor}"><path d="${LETRA[c]}"/>${c == 'i' ? `<path d="${PINGO}"${pingo ? ` fill="${pingo}"` : ''}/>` : ''}</g>`;
// logo parado. o: {gr, cor, traco (cor ou null), pingo, contorno (cor), esp}
const logo = o => {
  const n = o.gr ? 2 : 8, corpo = (c, t, p) => [...NOME].slice(0, n).map((l, k) => letra(l, X[k], 0, c, p)).join('') + (t ? `<path d="${pol(TRACO.map(q => [q[0] + X[1], q[1]]))}" fill="${t}"/>` : '');
  return (o.contorno ? `<g stroke="${o.contorno}" stroke-width="${2 * (o.esp || 16)}" stroke-linejoin="round">${corpo(o.contorno, o.traco && o.contorno)}</g>` : '') + corpo(o.cor, o.traco, o.pingo);
};
const caixa = (gr, m = 0) => { const x1 = gr ? X[1] + 98 : X.fim, y0 = gr ? 60.5 : 12; return [9.5 - m, y0 - m, x1 - 9.5 + 2 * m, 214.5 - y0 + 2 * m].map(f).join(' '); };
// gr centralizado para círculo ou ícone quadrado
const redondo = (() => { const r = X[1] + 98, cx = (r + 9.5) / 2, cy = 137.5, m = Math.hypot(r - 9.5, 154) / 2 / .64; return [cx - m, cy - m, 2 * m, 2 * m].map(f).join(' '); })();
globalThis.Marca = { LETRA, PINGO, CASA, LINHA, NOME, TRACO, BLOCO, X, CORES, letra, logo, caixa, redondo, pol };
})();
