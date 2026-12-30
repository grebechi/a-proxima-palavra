// O treino roda aqui, fora da tela, para a animação não travar. Nada sai do aparelho.
import { treinaEmVoltas } from './previsao/modelo.ts';

self.onmessage = async ({ data: { texto, dura } }: MessageEvent<{ texto: string; dura: number }>) => {
  const treino = treinaEmVoltas(texto), comecou = performance.now();
  let conta = 0;
  for (;;) {
    const antes = performance.now(), parada = treino.next();
    conta += performance.now() - antes;
    if (parada.done) return self.postMessage({ modelo: parada.value, segundos: conta / 1000 });
    const { volta, voltas, numeros } = parada.value;
    if (volta % 3 === 0) self.postMessage({ volta, voltas, numeros: Float32Array.from(numeros) });
    // "dura" é o tempo mínimo na tela: se a conta for mais rápida, ele espera um pouco entre as voltas, para dar para ver
    const adiantado = comecou + (dura * volta) / voltas - performance.now();
    if (adiantado > 4) await new Promise((pronto) => setTimeout(pronto, adiantado));
  }
};
