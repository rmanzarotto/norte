/* Norte · o que a loja tem. As seções vêm da tela 9; os produtos de laticínios
   vêm da tela 12, e as outras seções seguem o mesmo molde. */
window.LOJA = {
  secoes: {
    laticinios: { titulo: "Laticínios e iogurtes", nome: "laticínios", gondola: "Gôndola de laticínios", m: 12, corredor: 3, pos: "3B", ache: /latic|leite|iogurt|manteig|queijo/ },
    cafe: { titulo: "Café e matinais", nome: "café e matinais", gondola: "Gôndola de café e matinais", m: 18, corredor: 4, pos: "4A", ache: /cafe|matina|achocolat|cha\b|grao|capsula/ },
    horti: { titulo: "Hortifruti e feira", nome: "hortifruti", gondola: "Bancada do hortifruti", m: 25, corredor: 1, pos: "1A", ache: /horti|feira|fruta|verdura|legume|banana|maca\b|tomate|alface/ },
    padaria: { titulo: "Padaria artesanal", nome: "padaria", gondola: "Gôndola da padaria", m: 38, corredor: 9, pos: "9A", ache: /padaria|pao\b|paes|bolo/, onde: "No fundo da loja" },
    limpeza: { titulo: "Limpeza e utilidades", nome: "limpeza", gondola: "Gôndola de limpeza", m: 45, corredor: 8, pos: "8B", ache: /limpeza|sabao|detergente|sanitaria|esponja|utilidade/ },
    mercearia: { titulo: "Mercearia seca", nome: "mercearia", gondola: "Gôndola de mercearia", m: 20, corredor: 5, pos: "5C", ache: /mercearia|arroz|feijao/, lista: false },
    porta: { titulo: "Porta principal", nome: "a porta principal", gondola: "Porta principal", m: 14, corredor: 0, pos: "", ache: /porta|saida/, fim: "Você chegou à porta principal. Obrigado pela companhia, Ana Lúcia. Até a próxima compra." },
    balcao: { titulo: "Balcão central", nome: "o balcão central", gondola: "Balcão central", m: 28, corredor: 0, pos: "", ache: /balcao/, fim: "Você chegou ao balcão central. Há dois atendentes livres, e o seu chamado já está com eles." }
  },
  produtos: {
    laticinios: [
      { n: "Leite integral tipo A, 1 litro", curto: "Leite integral, 1 litro", p: 6.8, v: "Vence em 18 de novembro", o: "Primeira prateleira, à sua esquerda", original: true },
      { n: "Leite desnatado, 1 litro", curto: "Leite Desnatado Bela Vista", p: 5.9, v: "Vence em 22 de novembro", o: "No centro da gôndola", a: "Contém leite e lactose" },
      { n: "Iogurte natural, 170 gramas", curto: "Iogurte natural", p: 4.2, v: "Vence em 14 de novembro", o: "Na prateleira de cima", a: "Contém leite e lactose" },
      { n: "Manteiga com sal, 200 gramas", curto: "Manteiga com sal", p: 11.5, v: "Vence em 5 de dezembro", o: "No lado direito da prateleira", a: "Contém leite e lactose" }
    ],
    cafe: [
      { n: "Café torrado, 500 gramas", curto: "Café torrado", p: 18.9, v: "Vence em 20 de março", o: "Primeira prateleira, à sua esquerda", a: "Não contém leite" },
      { n: "Café em cápsula, 10 unidades", curto: "Café em cápsula", p: 21.5, v: "Vence em 8 de maio", o: "No centro da gôndola", a: "Não contém leite" },
      { n: "Achocolatado, 400 gramas", curto: "Achocolatado", p: 9.8, v: "Vence em 2 de fevereiro", o: "Na prateleira de cima", a: "Pode conter leite" },
      { n: "Chá de camomila, 15 sachês", curto: "Chá de camomila", p: 5.4, v: "Vence em 30 de junho", o: "No lado direito da prateleira", a: "Não contém leite" }
    ],
    horti: [
      { n: "Banana prata, meio quilo", curto: "Banana prata", p: 3.4, v: "Chegou hoje de manhã", o: "Primeira bancada, à sua esquerda", a: "Alimento natural, sem mistura" },
      { n: "Maçã gala, 1 quilo", curto: "Maçã gala", p: 9.9, v: "Chegou hoje de manhã", o: "No centro da bancada", a: "Alimento natural, sem mistura" },
      { n: "Tomate italiano, meio quilo", curto: "Tomate italiano", p: 4.6, v: "Chegou ontem", o: "Na bancada de cima", a: "Alimento natural, sem mistura" },
      { n: "Alface crespa, 1 unidade", curto: "Alface crespa", p: 3.2, v: "Chegou hoje de manhã", o: "No lado direito da bancada", a: "Alimento natural, sem mistura" }
    ],
    padaria: [
      { n: "Pão de Forma Integral, 500 gramas", curto: "Pão de Forma Integral", p: 10.9, v: "Vence em 6 de novembro", o: "Primeira prateleira, à sua esquerda", gluten: true },
      { n: "Pão de Forma Sem Glúten, 400 gramas", curto: "Pão de Forma Sem Glúten", p: 12.9, v: "Vence em 9 de novembro", o: "Na prateleira logo abaixo", a: "Contém ovos" },
      { n: "Pão de queijo, 300 gramas", curto: "Pão de queijo", p: 14.5, v: "Vence em 12 de novembro", o: "Na prateleira de cima", a: "Contém leite e lactose" },
      { n: "Bolo de fubá, 350 gramas", curto: "Bolo de fubá", p: 13.2, v: "Vence em 4 de novembro", o: "No lado direito da prateleira", a: "Contém ovos" }
    ],
    limpeza: [
      { n: "Detergente neutro, 500 mililitros", curto: "Detergente neutro", p: 2.9, v: "Vence em 10 de março", o: "Primeira prateleira, à sua esquerda", a: "Não é alimento" },
      { n: "Sabão em pó, 1 quilo", curto: "Sabão em pó", p: 14.9, v: "Vence em 15 de abril", o: "No centro da gôndola", a: "Não é alimento" },
      { n: "Água sanitária, 1 litro", curto: "Água sanitária", p: 5.3, v: "Vence em 22 de fevereiro", o: "Na prateleira de baixo", a: "Não é alimento" },
      { n: "Esponja, 3 unidades", curto: "Esponja", p: 4.8, v: "Sem data de validade", o: "No lado direito da prateleira", a: "Não é alimento" }
    ]
  }
};
