# 2. Prompts e consultas

Os prompts do guia da aula (P01 a P08), adaptados para o Claude Code no Windows. Cole um por vez, numa sessão aberta na pasta do repositório. Depois de cada resultado importante, tire um print para [`evidencias/`](../evidencias/README.md), **sem chaves nem tokens na tela**.

## Prática 1: Pluggy (documentação)

### P01. Testar a conexão

```text
Teste o MCP pluggy usando apenas a documentação. Liste os endpoints do grupo Transaction e informe método, caminho e finalidade. Se as ferramentas não estiverem disponíveis nesta conversa, diga isso claramente. Não consulte contas e não execute operações de escrita.
```

Sucesso: uma chamada de ferramenta e quatro operações, entre elas `GET /v2/transactions`.

### P02. O que é um Item (pedido do desafio)

```text
Use o MCP da Pluggy para explicar, como se eu não fosse técnico:
1. O que é a Pluggy?
2. O que é um Item?
3. Qual é a diferença entre Item, conta e transação?
4. Dê um exemplo simples mostrando como essas três coisas se relacionam.
Consulte a documentação e mostre os links das fontes usadas.
```

Âncora: **o Item conecta; a conta organiza; a transação registra a movimentação.**

### P03. Endpoints e paginação

```text
Use o MCP da Pluggy para consultar a documentação e explicar:
1. Quais endpoints de transações estão disponíveis e para que serve cada um?
2. Qual é o endpoint atual para listar transações?
3. Quais informações preciso fornecer para consultar as transações de uma conta?
4. O que significa paginação por cursor? Explique com um exemplo simples.
Destaque os endpoints marcados como descontinuados e mostre os links das fontes. Consulte apenas a documentação.
```

### P04. Aprofundamento (opcional)

```text
Use o MCP da Pluggy para detalhar GET /v2/transactions. Mostre método, caminho, autenticação, parâmetro obrigatório e filtros opcionais. Explique como usar results e next para percorrer todas as páginas. Inclua um exemplo com identificadores fictícios e links das fontes. Não execute a chamada de dados.
```

## Prática 2: Plaid (Sandbox)

### P05. Testar o servidor

```text
Verifique se o MCP plaid está disponível nesta conversa. Faça uma consulta à documentação explicando o que é um Item de Sandbox e para que servem /accounts/get e /transactions/get. Não crie uma conexão ainda e não mostre credenciais. Informe se a chamada de documentação funcionou.
```

### P06. Criar o Item de teste

```text
Use o MCP plaid para criar um Item de Sandbox com o produto transactions.
Escolhas para esta demonstração: usar os dados prontos da Plaid, sem dados personalizados e sem webhook.
Se a ferramenta permitir escolher a instituição, use First Platypus Bank, ins_109508. Se não permitir, use o padrão da ferramenta e informe que a instituição ainda precisa ser confirmada. Não afirme que foi selecionado um banco sem verificar.
Não exiba Client ID, secret nem access_token na resposta. Informe apenas se a criação funcionou e se o token foi obtido. Mantenha o acesso disponível para a próxima consulta nesta conversa.
```

### P07. Contas, saldos e transações

Adaptado: no Windows as chaves estão em variáveis de ambiente, não num `config.toml`.

```text
Continue usando o Item e o access_token obtidos anteriormente. Faça consultas reais à API de testes da Plaid, exclusivamente em https://sandbox.plaid.com. Pode criar e executar um pequeno programa local para isso, na pasta tmp/ (que está no .gitignore), e apague os arquivos temporários com o token no final.
Leia as credenciais somente das variáveis de ambiente PLAID_CLIENT_ID e PLAID_SECRET. Não imprima as credenciais nem o token. Não coloque segredos em comandos visíveis, no código ou na resposta. Se o token anterior não estiver disponível, informe antes de criar outro Item.
Consulte /accounts/get e /transactions/get. Para as transações, use os últimos 90 dias incluindo hoje e percorra as páginas necessárias, usando count, offset e total_transactions. Informe as datas efetivamente consultadas.
Se ocorrer PRODUCT_NOT_READY, espere brevemente e tente novamente, com limite de três tentativas. Em falhas de rede, informe o bloqueio e solicite somente o acesso necessário. Não invente dados.
Mostre todas as contas em uma tabela com nome, tipo, saldo atual, disponível e moeda. Mostre as cinco transações mais recentes com data, descrição, valor, conta e situação. Depois apresente até três observações fundamentadas no conjunto consultado.
Preserve a moeda original. Separe dinheiro disponível, dívidas e limites. Mostre campos ausentes como "Não informado". Separe pendentes dos totais confirmados e explique os sinais dos valores. Destaque que os dados são fictícios. Informe a quantidade de registros e os endpoints usados, sem revelar segredos.
```

### P07b. Três padrões de gasto (fechamento do slide 18)

```text
Com as transações já consultadas, monte uma tabela por categoria da API (personal_finance_category ou category) com quantidade de registros e total de saídas em US$. Lembre: na Plaid, valor positivo é saída e negativo é entrada. Depois explique três padrões de gasto em linguagem simples, cada um com o número que o sustenta. Não chame transferências nem pagamentos de dívida de consumo. Deixe claro que os dados são fictícios.
```

### P07c. Exportar a amostra para o app (Etapa 1)

```text
Gere o arquivo dados/amostra-etapa1.json no mesmo formato do arquivo atual, com as 4 contas Plaid Checking, Plaid Saving, Plaid Credit Card e Plaid Business Credit Card e as transações dessas contas no período consultado. Mantenha só os campos já existentes no arquivo. Não inclua access_token, item_id, account_id nem qualquer identificador real. Atualize "data_referencia" e "periodo".
```

### P08. Diagnóstico sem expor segredos

```text
A etapa falhou. Identifique qual teste funcionou e onde parou. Mostre apenas a mensagem de erro sanitizada. Confira configuração e documentação sem exibir credenciais. Corrija o que for possível dentro desta demonstração de Sandbox e retome a etapa que falhou, sem recriar Items desnecessariamente.
```

## Como ler o resultado

- **Saldo de cartão e de empréstimo é dívida.** Em contas `credit` e `loan`, `balances.current` é quanto se deve, e `available` (quando vem) é limite livre, não dinheiro. Por isso não se somam todas as contas como patrimônio.
- **Sinal das transações:** positivo é saída; negativo é entrada.
- `/accounts/get` devolve os saldos guardados no Item; não é uma consulta em tempo real.
- Na execução registrada no guia (25/09/2026), o Sandbox padrão trouxe 14 contas e 48 transações em 90 dias. A sua execução pode trazer números diferentes: use os seus.
