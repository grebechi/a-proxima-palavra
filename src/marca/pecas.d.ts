// As peças da marca são scripts simples, que se penduram no globalThis.
type Tons = { letra: string; dentro: string; cor: string; fim: string };
type Animacao = { dura: number; em: (ms: number, tons: Tons) => string };
declare var DOMINIO: Record<'inteira' | 'curta' | 'escrita' | 'laco', Animacao>;
declare var TONS_DOMINIO: { claro: Tons; escuro: Tons };
declare var Grebechi: { toca: (el: Element, fonte: Animacao, tons: Tons, ciclo?: number) => { para: () => void } };
