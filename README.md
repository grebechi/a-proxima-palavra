# A próxima palavra

No ar em [palavra.grebechi.dev](https://palavra.grebechi.dev).

![A abertura da página: um gato no telhado à noite e as apostas para "O Afonso foi para o": telhado 57%, sofá 29%, quintal 14%](docs/abertura.png)

O teclado do celular tenta adivinhar o que você vai escrever. Esta página faz a versão mais simples dessa aposta, com a conta aberta: você escreve, escolhe entre três palavras, manda a frase e toca nela para ver de onde veio cada chance.

As apostas saem de um texto pequeno sobre o Afonso, o meu gato. O texto foi feito para a demonstração: os costumes dele são reais, os dias da semana não.

## A conta

A página pega as últimas 3 palavras que você escreveu, procura essa sequência no texto e conta o que veio depois.

"foi para o" aparece 7 vezes:

| Veio depois | Vezes | Chance |
|---|---|---|
| telhado | 4 de 7 | 57% |
| sofá | 2 de 7 | 29% |
| quintal | 1 de 7 | 14% |

Se a sequência nunca apareceu, ela tenta com 2 palavras, e depois com 1. É aí que a conta escorrega: depois de "o Afonso pegou um" ela aposta em "passarinho", porque só achou "pegou um". O texto diz que ele **nunca** pegou um passarinho.

<img src="docs/conta.png" width="300" alt="A conta de uma frase: a chance de cada palavra em colunas, as palavras que podiam vir no lugar e a divisão passo a passo">

## E um modelo de verdade?

Um modelo de linguagem não guarda o texto, só números. A página tem um minúsculo, treinado com o mesmo texto: 6 números para cada palavra que entra e 19 para cada palavra que pode sair. São 3.925 números, e com eles "telhado" fica perto dos mesmos 57%.

### Por que números

A página explica em seis passos, com uma ação em cada. O principal usa um exemplo inventado, com duas notas por palavra. A frase dá o peso de cada nota:

| | É lugar? | É comida? | "foi para o…" (pesos 3 e −2) | "come…" (pesos −2 e 3) |
|---|---|---|---|---|
| telhado | 2 | 0 | **6** | −4 |
| ração | 0 | 2 | −4 | **6** |

Multiplicar faz a mesma nota ajudar numa frase e atrapalhar em outra. Somar dá um total só, para comparar. Treinar é mexer nas notas até o total certo ganhar.

No modelo de verdade, ninguém escreve "é lugar". Os números começam sorteados e o treino vai corrigindo. Mesmo assim, "telhado" e "sofá" terminam com números quase iguais como resposta, porque no texto os dois vêm depois das mesmas palavras.

<img src="docs/porque.png" width="300" alt="O passo que explica por que multiplicar e somar: com a frase “come…”, as notas são as mesmas, mas ração ganha de telhado">

Dá para trocar o texto pelo seu e treinar de novo, no próprio navegador. Um modelo grande tem bilhões de números e faz muito mais contas no meio.

## O que você escreve não sai do aparelho

Não tem servidor, banco, login nem cookie, e nada fica salvo: recarregar a página apaga tudo. Além disso, a página tem uma regra (`Content-Security-Policy`, no `index.html`) que manda o navegador bloquear envio para qualquer outro endereço.

## Rodar

Precisa do Node 24 ou mais novo.

```bash
npm install
npm run dev
```

`npm run teste` confere as contas. `npm run build` monta o site em `dist/`. Se mudar o texto do Afonso, rode `npm run modelo` para treinar os números de novo.

## Onde está cada coisa

| Arquivo | O que faz |
|---|---|
| `src/previsao/contagem.ts` | A conta: corta o texto, procura a sequência, conta o que veio depois. Comece por aqui |
| `src/previsao/modelo.ts` | O modelo minúsculo: como ele aposta e como treina |
| `src/previsao/notas.ts` | O exemplo inventado das notas e dos pesos |
| `src/afonso.ts` | O texto |
| `src/conversa.ts` | O campo, as três apostas e as frases mandadas |
| `src/telas/` | O texto, a conta de uma frase, os seis passos (`porque.ts`) e a conta completa do modelo (`numeros.ts`) |
| `src/treino.worker.ts` | Roda o treino fora da tela, para a animação não travar |
| `testes/` | As contas conferidas, com os números desta página |

A pasta `src/previsao/` não depende de nada: nem de biblioteca, nem da página.

## O que os testes mostraram

- **Olhar mais palavras acerta mais, mas acha menos.** Com 3 a aposta é mais certeira, só que muita sequência nunca apareceu. Por isso ela volta para 2 e para 1.
- **Se nada se repete no texto, toda aposta é 1 de 1.** Parece certeza e não diz nada. A página avisa quando isso acontece.
- **O ponto final também é uma aposta.** Depois de "foi para o telhado", 3 em cada 4 vezes a frase acaba.
- **Só com números, nenhuma palavra fica com zero.** Contando, o que nunca apareceu vale 0%. No modelo, até a menos provável leva uma fatia.

## Marca e licenças

O logo, a foto e o visual grebechi são meus e não fazem parte do código para reaproveitar. As letras Martian Mono e Atkinson Hyperlegible Next usam a SIL Open Font License.

Gabriel Rebechi, [grebechi.dev](https://grebechi.dev)
