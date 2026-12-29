// Treina o modelo do texto do Afonso e grava em src/modelo-do-afonso.json, para a página já abrir com ele.
import { writeFileSync } from 'node:fs';
import { AFONSO } from '../src/afonso.ts';
import { treina } from '../src/previsao/modelo.ts';
const modelo = treina(AFONSO);
writeFileSync(new URL('../src/modelo-do-afonso.json', import.meta.url), JSON.stringify(modelo));
console.log(`${modelo.palavras.length - 1} palavras, ${modelo.numeros.length} números`);
