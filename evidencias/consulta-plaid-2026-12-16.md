# Consulta à Plaid Sandbox em 16/12/2026

Resultado do prompt P07 e P07b, executado no Claude Code com o MCP `plaid` (Item criado por `get_sandbox_access_token`, produto `transactions`, dados padrão, sem webhook) e um programa local que chamou `POST /accounts/get` e `POST /transactions/get` em `https://sandbox.plaid.com`. Nenhuma credencial, token ou identificador aparece aqui.

> **Dados fictícios da Plaid Sandbox.** Valores em USD, com formatação brasileira.

- Período: **18/09/2026 a 16/12/2026** (90 dias, incluindo hoje)
- Registros: **14 contas** e **48 transações** (a API informou `total_transactions` = 48)
- Confirmadas / pendentes: 48 / 0
- Entradas confirmadas: US$ 1.512,66
- Saídas confirmadas: US$ 33.448,38
- Instituição: não confirmada (a ferramenta não permite escolher o banco e devolveu só o token e o item_id)

## Contas e saldos

| Conta | Tipo | Natureza | Saldo atual (US$) | Disponível (US$) | Limite (US$) |
|---|---|---|--:|--:|--:|
| Plaid Checking | Corrente | Dinheiro | 110,00 | 100,00 | Não informado |
| Plaid Saving | Poupança | Dinheiro | 210,00 | 200,00 | Não informado |
| Plaid CD | Depósito a prazo | Dinheiro | 1.000,00 | Não informado | Não informado |
| Plaid Credit Card | Cartão | Dívida | 410,00 | Não informado | 2.000,00 |
| Plaid Money Market | Mercado monetário | Dinheiro | 43.200,00 | 43.200,00 | Não informado |
| Plaid IRA | Aposentadoria IRA | Investimento | 320,76 | Não informado | Não informado |
| Plaid 401k | Aposentadoria 401k | Investimento | 23.631,98 | Não informado | Não informado |
| Plaid Student Loan | Crédito estudantil | Dívida | 65.262,00 | Não informado | Não informado |
| Plaid Mortgage | Crédito imobiliário | Dívida | 56.302,06 | Não informado | Não informado |
| Plaid HSA | Conta de saúde | Dinheiro | 6.009,00 | 6.009,00 | Não informado |
| Plaid Cash Management | Gestão de caixa | Dinheiro | 12.060,00 | 12.060,00 | Não informado |
| Plaid Auto Loan | Crédito de veículo | Dívida | 23.211,33 | Não informado | Não informado |
| Plaid Home Equity Line of Credit | Crédito com garantia | Dívida | 13.500,50 | 47.647,50 | 61.148,00 |
| Plaid Business Credit Card | Cartão | Dívida | 5.020,00 | 4.980,00 | 10.000,00 |

Em cartões e empréstimos, o saldo atual é **dívida** e o disponível é **crédito livre**, não dinheiro. Não some as linhas como patrimônio. Saldo do 401k arredondado (a API devolveu 23631.9805). Saldos de `/accounts/get` são os guardados no Item, não uma consulta em tempo real.

## Cinco transações mais recentes

| Data | Descrição | Conta | Valor (US$) | Situação |
|---|---|---|--:|---|
| 10/12/2026 | CREDIT CARD 3333 PAYMENT *// | Plaid Saving | 25,00 (saída) | Confirmada |
| 10/12/2026 | Uber 063015 SF**POOL** | Plaid Checking | 5,40 (saída) | Confirmada |
| 09/12/2026 | ACH Electronic CreditGUSTO PAY 123456 | Plaid Money Market | 5.850,00 (saída) | Confirmada |
| 09/12/2026 | CD DEPOSIT .INITIAL. | Plaid CD | 1.000,00 (saída) | Confirmada |
| 08/12/2026 | Touchstone Climbing | Plaid Credit Card | 78,50 (saída) | Confirmada |

Na Plaid, valor positivo é saída e negativo é entrada. As descrições foram mantidas como vieram, mesmo quando sugerem outra coisa (por exemplo, "ACH Electronic CreditGUSTO PAY" veio como saída).

## Saídas por categoria da API

| Categoria | Registros | Saídas (US$) |
|---|--:|--:|
| Transferências de saída (`TRANSFER_OUT`) | 6 | 20.550,00 |
| Pagamentos de dívidas (`LOAN_PAYMENTS`) | 6 | 6.310,50 |
| Alimentação e bebidas (`FOOD_AND_DRINK`) | 9 | 1.548,99 |
| Transporte (`TRANSPORTATION`) | 9 | 1.535,19 |
| Viagens (`TRAVEL`) | 3 | 1.500,00 |
| Aluguel e contas (`RENT_AND_UTILITIES`) | 3 | 1.500,00 |
| Compras em geral (`GENERAL_MERCHANDISE`) | 3 | 268,20 |
| Cuidados pessoais (`PERSONAL_CARE`) | 3 | 235,50 |

## Três padrões de gasto

1. **Transferências concentram a maior saída.** 6 registros somam US$ 20.550,00. Transferência pode ser dinheiro indo para outra conta da mesma pessoa (como o depósito no CD), então não deve ser chamada de consumo.
2. **Alimentação é frequente.** 9 registros somam US$ 1.548,99 no período, empatada em frequência com transporte (9 registros, US$ 1.535,19).
3. **Uber se repete.** 6 corridas somam só US$ 35,19: muitas saídas pequenas. Isso mostra repetição no conjunto fictício, não prova um hábito real.

Pagamentos de dívida (6 registros, US$ 6.310,50) também não são consumo: reduzem o saldo devedor de outra conta.
