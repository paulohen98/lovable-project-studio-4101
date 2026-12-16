# 3. Especificação enviada ao Lovable

Baseada nas páginas 25 a 28 do guia, com a marca fictícia **Banco Mirante**, a assistente **Mia** e a melhoria escolhida (valores também em reais, com a conversão declarada).

**Como usar**

1. Troque `[SEU NOME]` pelo seu nome (aparece duas vezes).
2. No Lovable, crie um projeto novo e mande o texto primeiro no **modo chat** (Chat mode), pedindo: *"Antes de construir, me diga o que ficou ambíguo nesta especificação."* Responda às dúvidas.
3. Depois mande de novo no modo de construção. Teste a prévia com o P09 (no fim deste arquivo) e publique.
4. Registre o que você ajustou depois na seção "Ajustes depois da primeira versão" do [README](../README.md).

> Banco Mirante é uma marca inventada para este projeto. Se você mudar o nome, escolha um que não seja de uma instituição real.

---

<!-- COPIE A PARTIR DAQUI -->

## Objetivo e contexto

Crie uma aplicação web chamada **Banco Mirante**, com um chat para consultar contas, saldos e transações e entender gastos em linguagem simples. É uma demonstração educacional de IA, MCP e APIs financeiras, feita por [SEU NOME] no desafio da DIO. Todos os registros bancários são fictícios, no formato da Plaid Sandbox. Banco Mirante é só a marca da interface: a origem dos dados continua identificada como Plaid Sandbox.

Antes desta etapa, no Claude Code, consultei a documentação da Pluggy por MCP, configurei o MCP da Plaid, criei um Item de teste com o produto transactions e consultei contas e transações. A Pluggy foi a fonte de documentação; a Plaid forneceu os dados de teste. Os MCPs locais não estão conectados a esta aplicação web: uma integração real precisará de um backend próprio (Etapa 2).

## Identidade e experiência

- Nome: Banco Mirante. Assistente: Mia. Idioma: português do Brasil.
- Estilo de banco digital simples e acolhedor: verde profundo, branco e cinza claro. Monograma "M" no topo. Boa legibilidade, espaçamento confortável, layout responsivo.
- É um aplicativo com foco em conversa, não uma landing page.
- Selo fixo e visível: **"Demonstração · Dados fictícios"**, e a data de referência dos dados.
- Rodapé discreto: "Projeto educacional de [SEU NOME] · Dados fictícios da Plaid Sandbox · Não é um banco real".
- Funciona em desktop e celular.

**Saudação inicial:** "Olá! Sou a Mia, assistente do Banco Mirante. O que você quer entender sobre suas finanças?"

**Sugestões clicáveis** (cada uma envia a pergunta de verdade): Mostrar minhas contas · Consultar meus saldos · Ver minhas últimas transações · Quanto gastei com alimentação? · Resumir minhas movimentações · Mostrar meus saldos em reais.

O chat tem campo de mensagem fixo embaixo, botão de envio, indicador de carregamento, mensagens de erro compreensíveis e histórico. Enter envia; Shift+Enter quebra a linha; mensagem vazia não é enviada. As respostas podem trazer cartões, tabelas e gráficos simples dentro da conversa, legíveis no celular.

## O que a interface faz

1. Lista contas, tipos e moedas.
2. Mostra saldo atual e disponível por conta.
3. Separa dinheiro disponível, dívidas e limites.
4. Lista transações por período e por conta.
5. Mostra as cinco transações mais recentes.
6. Resume movimentações por categoria (gasto por categoria, por período e por conta).
7. Mostra valores também em reais, quando pedido, com a conversão declarada (ver regras).
8. Responde só com base nos dados disponíveis.
9. Inicia nova conversa e consulta o histórico de conversas (guardado no navegador, sem dados sensíveis).

Não incluir pagamentos, transferências, contratação de crédito nem nenhuma operação bancária de escrita.

## Regras dos dados e das respostas

- Preservar USD como moeda original, com formatação brasileira: "US$ 110,00".
- **Conversão para reais (melhoria escolhida):** quando o usuário pedir, ou no botão "Ver em reais", mostrar o valor em R$ ao lado do valor em US$, sempre com a nota: "Conversão ilustrativa: US$ 1 = R$ 5,40, taxa fixa definida em 16/12/2026. Não é cotação ao vivo." A taxa fica numa única constante no código. Nunca mostrar só o valor em reais.
- Saldo devedor não é dinheiro disponível. Em cartões, "saldo atual" é dívida e "disponível" é crédito livre, não dinheiro. Não somar todas as contas como patrimônio.
- Campos ausentes aparecem como "Não informado".
- Na Plaid, valor positivo de transação é **saída** e negativo é **entrada**. Mostrar saídas e entradas de forma clara (por exemplo, "− US$ 6,33" e "+ US$ 500,00").
- Separar transações pendentes das confirmadas nos totais.
- Não tratar pagamento de fatura ou empréstimo (LOAN_PAYMENTS) nem transferência como consumo.
- Toda resposta com números informa o período e a quantidade de registros analisados.
- Não inventar transações, categorias, recorrências ou conclusões. Datas e descrições vêm dos registros, sem tradução da descrição. Categorias podem ser traduzidas (FOOD_AND_DRINK → Alimentação e bebidas; TRANSPORTATION → Transporte; LOAN_PAYMENTS → Pagamento de dívidas; GENERAL_MERCHANDISE → Compras em geral; TRAVEL → Viagens; PERSONAL_CARE → Cuidados pessoais; RENT_AND_UTILITIES → Aluguel e contas; TRANSFER_IN → Transferências de entrada).
- Não simular atualização em tempo real.
- Perguntas sem suporte nos dados recebem uma explicação da limitação e sugestões válidas.

## Etapa 1: frontend demonstrável (fazer agora)

- Interface funcional com os dados locais abaixo, sem pedir credenciais e sem backend.
- O "entendimento" das perguntas pode ser feito por regras simples no código (palavras-chave: contas, saldo, transações, últimas, alimentação, categoria, período/mês, conta, reais/real/BRL, resumo). Deixar claro na interface que as respostas são geradas localmente a partir da amostra.
- Os cálculos (totais, agrupamentos, conversão) são feitos em código sobre essa mesma amostra. A resposta usa esses resultados.
- Os dados ficam num módulo separado (por exemplo, `src/data/amostra.ts`) atrás de uma camada de serviço (`financeService`) que a Etapa 2 poderá trocar por chamadas ao backend.
- Não apresentar esta amostra como a consulta completa (14 contas e 48 transações).

Use exatamente estes dados (42 transações reais do Sandbox para estas 4 contas; o cartão empresarial não teve transações no período):

```json
{
  "fonte": "Plaid Sandbox, consulta de 16/12/2026 (dados fictícios)",
  "data_referencia": "2026-12-16",
  "periodo": { "inicio": "2026-09-18", "fim": "2026-12-16" },
  "moeda": "USD",
  "conversao_brl": { "taxa_usd_brl": 5.40, "definida_em": "2026-12-16", "tipo": "Taxa fixa ilustrativa, não é cotação ao vivo" },
  "contas": [
    {"id": "conta-1", "nome": "Plaid Checking", "tipo": "Conta corrente", "saldo_atual": 110, "disponivel": 100, "limite": null},
    {"id": "conta-2", "nome": "Plaid Saving", "tipo": "Poupança", "saldo_atual": 210, "disponivel": 200, "limite": null},
    {"id": "conta-3", "nome": "Plaid Credit Card", "tipo": "Cartão de crédito", "saldo_atual": 410, "disponivel": null, "limite": 2000},
    {"id": "conta-4", "nome": "Plaid Business Credit Card", "tipo": "Cartão empresarial", "saldo_atual": 5020, "disponivel": 4980, "limite": 10000}
  ],
  "transacoes": [
    {"data": "2026-12-10", "descricao": "CREDIT CARD 3333 PAYMENT *//", "valor": 25, "conta": "conta-2", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-12-10", "descricao": "Uber 063015 SF**POOL**", "valor": 5.4, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-12-08", "descricao": "Touchstone Climbing", "valor": 78.5, "conta": "conta-3", "categoria": "PERSONAL_CARE", "pendente": false},
    {"data": "2026-12-08", "descricao": "United Airlines", "valor": -500, "conta": "conta-1", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-12-07", "descricao": "McDonald's", "valor": 12, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-12-07", "descricao": "Starbucks", "valor": 4.33, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-12-06", "descricao": "SparkFun", "valor": 89.4, "conta": "conta-1", "categoria": "GENERAL_MERCHANDISE", "pendente": false},
    {"data": "2026-12-05", "descricao": "INTRST PYMNT", "valor": -4.22, "conta": "conta-2", "categoria": "TRANSFER_IN", "pendente": false},
    {"data": "2026-11-25", "descricao": "United Airlines", "valor": 500, "conta": "conta-3", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-11-23", "descricao": "Uber 072515 SF**POOL**", "valor": 6.33, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-11-20", "descricao": "Tectra Inc", "valor": 500, "conta": "conta-3", "categoria": "RENT_AND_UTILITIES", "pendente": false},
    {"data": "2026-11-19", "descricao": "AUTOMATIC PAYMENT - THANK", "valor": 2078.5, "conta": "conta-3", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-11-19", "descricao": "KFC", "valor": 500, "conta": "conta-3", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-11-19", "descricao": "Madison Bicycle Shop", "valor": 500, "conta": "conta-3", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-11-10", "descricao": "CREDIT CARD 3333 PAYMENT *//", "valor": 25, "conta": "conta-2", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-11-10", "descricao": "Uber 063015 SF**POOL**", "valor": 5.4, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-11-08", "descricao": "Touchstone Climbing", "valor": 78.5, "conta": "conta-3", "categoria": "PERSONAL_CARE", "pendente": false},
    {"data": "2026-11-08", "descricao": "United Airlines", "valor": -500, "conta": "conta-1", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-11-07", "descricao": "McDonald's", "valor": 12, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-11-07", "descricao": "Starbucks", "valor": 4.33, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-11-06", "descricao": "SparkFun", "valor": 89.4, "conta": "conta-1", "categoria": "GENERAL_MERCHANDISE", "pendente": false},
    {"data": "2026-11-05", "descricao": "INTRST PYMNT", "valor": -4.22, "conta": "conta-2", "categoria": "TRANSFER_IN", "pendente": false},
    {"data": "2026-10-26", "descricao": "United Airlines", "valor": 500, "conta": "conta-3", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-10-24", "descricao": "Uber 072515 SF**POOL**", "valor": 6.33, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-10-21", "descricao": "Tectra Inc", "valor": 500, "conta": "conta-3", "categoria": "RENT_AND_UTILITIES", "pendente": false},
    {"data": "2026-10-20", "descricao": "AUTOMATIC PAYMENT - THANK", "valor": 2078.5, "conta": "conta-3", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-10-20", "descricao": "KFC", "valor": 500, "conta": "conta-3", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-10-20", "descricao": "Madison Bicycle Shop", "valor": 500, "conta": "conta-3", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-10-11", "descricao": "CREDIT CARD 3333 PAYMENT *//", "valor": 25, "conta": "conta-2", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-10-11", "descricao": "Uber 063015 SF**POOL**", "valor": 5.4, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-10-09", "descricao": "Touchstone Climbing", "valor": 78.5, "conta": "conta-3", "categoria": "PERSONAL_CARE", "pendente": false},
    {"data": "2026-10-09", "descricao": "United Airlines", "valor": -500, "conta": "conta-1", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-10-08", "descricao": "McDonald's", "valor": 12, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-10-08", "descricao": "Starbucks", "valor": 4.33, "conta": "conta-1", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-10-07", "descricao": "SparkFun", "valor": 89.4, "conta": "conta-1", "categoria": "GENERAL_MERCHANDISE", "pendente": false},
    {"data": "2026-10-06", "descricao": "INTRST PYMNT", "valor": -4.22, "conta": "conta-2", "categoria": "TRANSFER_IN", "pendente": false},
    {"data": "2026-09-26", "descricao": "United Airlines", "valor": 500, "conta": "conta-3", "categoria": "TRAVEL", "pendente": false},
    {"data": "2026-09-24", "descricao": "Uber 072515 SF**POOL**", "valor": 6.33, "conta": "conta-1", "categoria": "TRANSPORTATION", "pendente": false},
    {"data": "2026-09-21", "descricao": "Tectra Inc", "valor": 500, "conta": "conta-3", "categoria": "RENT_AND_UTILITIES", "pendente": false},
    {"data": "2026-09-20", "descricao": "AUTOMATIC PAYMENT - THANK", "valor": 2078.5, "conta": "conta-3", "categoria": "LOAN_PAYMENTS", "pendente": false},
    {"data": "2026-09-20", "descricao": "KFC", "valor": 500, "conta": "conta-3", "categoria": "FOOD_AND_DRINK", "pendente": false},
    {"data": "2026-09-20", "descricao": "Madison Bicycle Shop", "valor": 500, "conta": "conta-3", "categoria": "TRANSPORTATION", "pendente": false}
  ]
}
```

## Etapa 2: backend e integração (não fazer agora; deixar preparado)

- Fluxo: usuário pergunta > backend interpreta a intenção > consulta a Plaid > calcula resultados > assistente explica > frontend apresenta.
- Endpoints: `POST /accounts/get` (contas e saldos) e `POST /transactions/get` (transações por período, percorrendo todas as páginas com count/offset/total_transactions). Único ambiente permitido: `https://sandbox.plaid.com`.
- Tratar `PRODUCT_NOT_READY`, autenticação inválida e indisponibilidade com mensagens claras e no máximo três tentativas.
- Segredos só no backend, com estes nomes: `PLAID_CLIENT_ID`, `PLAID_SECRET`, `PLAID_ACCESS_TOKEN`. Nunca em variáveis públicas, no navegador ou no chat. Não pedir credenciais nesta conversa. Se alguma etapa exigir configuração ou custo, explicar antes.
- A IA só usa operações de leitura; o código calcula os totais.
- Sem webhook nesta versão.

**Critério de honestidade:** a primeira entrega funciona em modo demonstrativo. A interface nunca mostra "Conectado" a uma API que ainda não foi integrada.

## Critérios de aceite

- [ ] Marca Banco Mirante e o chat como foco.
- [ ] Selo "Demonstração · Dados fictícios" sempre visível.
- [ ] Desktop e celular utilizáveis.
- [ ] Envio por botão e por Enter; mensagem vazia bloqueada.
- [ ] Sugestões clicáveis funcionando.
- [ ] Contas, saldos e transações claros; saldo, dívida e limite separados.
- [ ] Totais coerentes com a amostra.
- [ ] Valores em reais só com a nota da conversão.
- [ ] Perguntas sem resposta tratadas sem inventar números.
- [ ] Carregamento, erro e resultado vazio previstos.
- [ ] Nova conversa e histórico funcionando.
- [ ] Modo local claramente diferente de integração ativa.
- [ ] Nenhuma credencial no navegador; nenhuma operação bancária de escrita.

**Instrução final:** comece pela Etapa 1. Ao entregar a prévia, explique objetivamente o que já funciona e o que falta para ativar a Etapa 2.

<!-- COPIE ATÉ AQUI -->

---

## P09. Revisão da prévia no Lovable (mandar depois da primeira versão)

```text
Revise o Banco Mirante usando a especificação anterior. Teste o envio de mensagens, as sugestões, contas, transações, cálculos, conversão para reais, nova conversa e histórico no desktop e no celular. Confira os valores em USD, a nota da conversão e a separação entre saldo, dívida e limite. Verifique se a interface distingue demonstração local de integração ativa. Corrija problemas encontrados e liste somente o que continua pendente. Não solicite segredos pelo chat e não publique automaticamente.
```

## Respostas esperadas (para conferir a prévia)

Calculadas sobre os dados acima: 42 transações confirmadas, nenhuma pendente, de 18/09/2026 a 16/12/2026.

| Pergunta | O que deve aparecer |
|---|---|
| Quanto gastei com alimentação? | 9 transações, **US$ 1.548,99** (≈ R$ 8.364,55 na taxa ilustrativa) |
| Gasto com transporte | 9 transações, **US$ 1.535,19** |
| Dinheiro disponível | Checking US$ 100,00 + Saving US$ 200,00 = **US$ 300,00** |
| Dívidas em cartões | Credit Card US$ 410,00 + Business US$ 5.020,00 = **US$ 5.430,00** |
| Entradas | 3 × United Airlines (US$ 500,00) + 3 × INTRST PYMNT (US$ 4,22) = **US$ 1.512,66** |
| Pagamentos de dívida (não são consumo) | 6 registros, **US$ 6.310,50** |
| Gasto do cartão empresarial | Nenhuma transação no período (resultado vazio, sem inventar) |
