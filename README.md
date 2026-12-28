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

Em "Conceder as três", o navegador pede a localização de verdade. A resposta só decide a próxima tela: a posição não é guardada nem enviada.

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
| `equipe/estreito.js` | Empilha o App Equipe em tela estreita ou com zoom alto |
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

### Fala de verdade no microfone

As 85 frases foram geradas em áudio e entregues ao reconhecimento de fala do Chrome, e o teste conferiu a tela de chegada. Repeti as escutas que o próprio navegador interrompeu e cinco frases da tela 9, que esbarravam num defeito do pedido de localização, corrigido depois.

| Áudio | Frases que chegaram à tela certa |
|---|---|
| Voz feminina, sem ruído | 81 de 85 |
| Voz masculina, com burburinho e chiado por cima | 79 de 85 |

Palavras de uma sílaba ditas sozinhas, como "sim" e "dois", são as que o serviço mais devolve vazias. Quando isso acontece, o app avisa e reabre o microfone uma vez. As telas sugerem "opção dois" no lugar de "dois".

As 120 ligações têm um acionamento que não depende do menu "Simular um acontecimento": 79 por toque, 22 por voz e 19 por acontecimento, como a internet cair, a permissão ser negada ou a lista não carregar. Etiquetas, balizas e caixas são da loja, então nesses casos é a pessoa que conta: "a etiqueta não responde", "peguei o desnatado", "só tem autoatendimento".

## O que este projeto não prova

- Nenhuma pessoa cega ou com baixa visão testou o Norte. As pessoas sintéticas são roteiros automáticos e não substituem teste com gente.
- A auditoria automática cobre parte dos critérios da WCAG. As metas da tabela são metas, e não certificação.
- Leitor de tela: as 69 telas foram percorridas com o NVDA 2026.3.3 no Chrome, do título ao fim, e o que ele mandou para a voz foi comparado com o texto da tela. O texto acima do título e a navegação do App Equipe só pelo teclado ainda não foram conferidos com ele. O Narrador, o TalkBack e o VoiceOver não foram ouvidos, e quem operou foi um roteiro, não uma pessoa que usa leitor de tela.
- Fala: as 85 frases passaram pelo reconhecimento do Chrome ditas por duas vozes sintéticas. Sotaque, idade, pressa e o barulho real de uma loja não foram testados.
- Nenhuma etiqueta NFC nem baliza Bluetooth de verdade foi usada.
- O App Equipe foi desenhado para tablet deitado. Abaixo de 1180 px, ou com zoom alto, ele empilha o conteúdo até 320 px, sem rolagem lateral. A planta da loja é a exceção: ela rola dentro do próprio quadro.
- As pessoas, a loja, os preços e os horários são fictícios. Os valores citados da NBR 9050 precisam ser conferidos na edição vigente.

Projeto e desenho de Rafael Manzarotto.
