# Norte

Compras de supermercado por voz, com orientação dentro da loja, para quem é cego ou tem baixa visão. Projeto conceitual de Rafael Manzarotto, Senior Product Designer.

**No ar:** https://rmanzarotto.github.io/norte/

| Navegável | Para quem | Telas | Meta de acessibilidade no desenho |
|---|---|---|---|
| [App Cliente](https://rmanzarotto.github.io/norte/cliente/) | Quem compra, no celular | 57 | WCAG 2.2 AAA |
| [App Equipe](https://rmanzarotto.github.io/norte/equipe/) | Quem atende, no tablet | 12 | WCAG 2.1 AA |

As telas são geradas da árvore de camadas do arquivo do Figma, e não redesenhadas à mão.

## Como usar pela voz

Ligue o som e toque uma vez na tela: os navegadores costumam impedir que a página fale antes do primeiro toque.

- **Falar:** toque duas vezes num espaço vazio da tela, use o botão Falar agora ou aperte Ctrl e Espaço.
- **O que dizer:** o nome de um botão, o número de uma opção, ou frases como "me leva pro café", "põe feijão na lista", "quero ajuda", "voltar", "repetir", "o que eu posso falar".
- **Sem microfone:** no computador, há um campo ao lado do aparelho para escrever o que você diria. O app também funciona por toque.

O reconhecimento de fala é do navegador. No Chrome, o áudio vai para o serviço do Google. O texto do app que diz que a voz fica no aparelho descreve o produto imaginado, e não este navegável.

## Os dois juntos

Abra os dois em abas do mesmo navegador. O pedido de ajuda feito no App Cliente entra na fila do App Equipe, e o celular muda de tela quando alguém aceita e quando encerra o chamado. Com o App Equipe fechado, o atendimento acontece sozinho.

## Arquivos

| Caminho | O que é |
|---|---|
| `cliente/dados.js`, `equipe/dados.js` | Telas, fichas de leitura e componentes extraídos do Figma |
| `comum/render.js` | Transforma os dados em página |
| `cliente/nav.js`, `cliente/fluxo.js` | Papéis, foco, voltar, comandos e ligações do App Cliente |
| `cliente/voz.js` | Fala, escuta, bipes e vibração |
| `equipe/app.js` | Fila, ordens, vistoria, ronda e teclado do App Equipe |
| `comum/qa.js`, `comum/bateria.js` | As conferências descritas abaixo |

## Conferir sem ler o código

Abra um dos apps, abra o console do navegador e rode `await NorteQA.tudo()`.

| Conferência | App Cliente | App Equipe |
|---|---|---|
| Controles acionados um a um | 449 | 863 |
| Telas auditadas (contraste, nome, ordem, alvo coberto) | 57 | 12 |
| Ligações do fluxograma do Figma, com ida e volta | 120 | não se aplica |
| Frases do dia a dia | 85 | não se aplica |
| Pessoas sintéticas | 8, com 187 passos | 5, com 93 passos |

Das 120 ligações, 16 dependem de um acontecimento que o navegador não produz, como a queda de um sensor. Elas ficam em "Simular um acontecimento", no painel ao lado do aparelho, que só aparece no computador.

## O que este projeto não prova

- Nenhuma pessoa cega ou com baixa visão testou o Norte. As pessoas sintéticas são roteiros automáticos e não substituem teste com gente.
- A auditoria automática cobre parte dos critérios da WCAG. Não houve teste com leitor de tela, então as metas da tabela são metas, e não certificação.
- O App Equipe foi desenhado para tablet deitado. Em telas estreitas, ou com zoom alto, ele rola nos dois sentidos e não atende ao critério 1.4.10.
- As pessoas, a loja, os preços e os horários são fictícios. Os valores citados da NBR 9050 precisam ser conferidos na edição vigente.

Projeto e desenho de Rafael Manzarotto.
