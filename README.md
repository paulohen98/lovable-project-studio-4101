# Banco Mirante: assistente financeiro com MCP

> **Demonstração educacional. Todos os dados são fictícios** (Plaid Sandbox). Banco Mirante é uma marca inventada e não é um banco real.

Um chat em português que responde sobre contas, saldos e transações de um banco de teste. Projeto do desafio **"MCP sem complicação: Open Finance com Pluggy e Plaid Sandbox"** da DIO.

**App publicado:** <https://lovable-project-studio-4101.lovable.app>

**Código:** gerado pelo Lovable e sincronizado neste repositório (`src/`).

---

## 1. Onde o cliente já está e o que o assistente responde

**Cenário: app de banco.** O cliente já abre o app do banco para conferir a conta; em vez de navegar por telas de extrato, ele pergunta em linguagem simples para a **Mia**, a assistente do Banco Mirante.

O que a Mia responde:

| Pergunta | Resposta |
|---|---|
| Mostrar minhas contas | Contas, tipos e moeda |
| Consultar meus saldos | Saldo atual e disponível, separando **dinheiro**, **dívida** e **limite** |
| Ver minhas últimas transações | As cinco mais recentes, com data, descrição, valor, conta e situação |
| Quanto gastei com alimentação? | Total e quantidade de registros, com o período analisado |
| Gasto por categoria / período / conta | Tabela agrupada, sem contar pagamento de dívida como consumo |
| Mostrar meus saldos em reais | Valor em US$ e em R$, com a taxa declarada |

O que ela **não** faz: pagamentos, transferências, crédito ou qualquer operação de escrita.

### De onde vem cada dado

| Dado | Origem | Como chegou |
|---|---|---|
| Conceitos (Item, conta, transação) e endpoints | Documentação da **Pluggy** | MCP `pluggy` (Streamable HTTP, sem chave) |
| Item de teste e access_token | **Plaid Sandbox** | MCP `plaid` (STDIO, ferramenta `get_sandbox_access_token`) |
| Contas e saldos | Plaid Sandbox | `POST /accounts/get` em `sandbox.plaid.com` |
| Transações | Plaid Sandbox | `POST /transactions/get`, 90 dias, todas as páginas |
| Dados do app (Etapa 1) | Recorte da consulta à Plaid Sandbox de 16/12/2026 (4 contas, 42 transações) | [`dados/amostra-etapa1.json`](dados/amostra-etapa1.json), embutida no app |
| Taxa US$ → R$ | Constante fixa e ilustrativa (US$ 1 = R$ 5,40, definida em 16/12/2026) | Declarada em toda resposta em reais |

### O caminho de uma pergunta

**No Claude Code (prática com MCP):**

```
"qual é o meu saldo?"
  → o Claude lê o pedido e escolhe uma ferramenta do MCP plaid
  → get_sandbox_access_token cria o Item de teste e devolve um token (não exibido)
  → um programa local chama POST https://sandbox.plaid.com/accounts/get
  → a API devolve JSON com balances.current e balances.available
  → o Claude organiza em tabela e explica em português
```

**No app publicado (Etapa 1):**

```
"qual é o meu saldo?"
  → o chat identifica a intenção (saldo)
  → src/services/financeService.ts lê a amostra local (src/data/amostra.ts)
  → o código calcula: disponível = Checking + Saving; dívida = cartões
  → a Mia responde com cartões/tabela, período e aviso de dados fictícios
```

Na Etapa 2, só o `financeService` muda: em vez da amostra, ele chama um backend que guarda as chaves e consulta a Plaid.

### Por que o saldo do cartão aparece como dívida

Em contas do tipo `credit` (cartão) e `loan` (empréstimo), o `balances.current` da Plaid é **quanto o cliente deve**, e o `available`, quando vem, é o **limite livre**, não dinheiro guardado. Por isso o app nunca soma todas as contas como patrimônio. E nas transações, **valor positivo é saída** e negativo é entrada.

---

## 2. Como configurar os servidores MCP

Resumo (passo a passo completo, com Windows, Codex e erros comuns, em [`docs/01-configurar-mcp.md`](docs/01-configurar-mcp.md)):

1. **Pluggy:** servidor Streamable HTTP com a URL `https://mcp.pluggy.ai/mcp`, sem chave.
2. **Plaid:** criar conta em dashboard.plaid.com, copiar **Client ID** e **Secret de Sandbox** em *Developers > Keys*, instalar o `uv` e adicionar o servidor STDIO `uvx --with "plaid-python<48" mcp-server-plaid` com `PLAID_CLIENT_ID` e `PLAID_SECRET` como variáveis de ambiente.
3. Conferir com `/mcp` e testar com os prompts de [`docs/02-prompts-e-consultas.md`](docs/02-prompts-e-consultas.md).

A configuração do projeto está em [`.mcp.json`](.mcp.json) e **não contém chaves**: elas ficam nas variáveis de ambiente do usuário, fora do repositório. O [`.gitignore`](.gitignore) bloqueia `.env`, `config.toml` e arquivos temporários com token.

**Bônus (ideia para evoluir):** a configuração virou uma skill de agente em [`.claude/skills/configurar-mcp-financeiro/SKILL.md`](.claude/skills/configurar-mcp-financeiro/SKILL.md), que confere pré-requisitos e testa as quatro etapas sem nunca ler o valor das chaves.

### Resultado das consultas

Consulta de 16/12/2026: **14 contas e 48 transações** em 90 dias (18/09 a 16/12/2026), todas confirmadas; entradas de US$ 1.512,66 e saídas de US$ 33.448,38. Tabelas completas (contas, cinco transações recentes, categorias e três padrões de gasto) em [`evidencias/consulta-plaid-2026-12-16.md`](evidencias/consulta-plaid-2026-12-16.md).

Três padrões encontrados: transferências concentram a maior saída (6 registros, US$ 20.550,00, que não são consumo); alimentação é frequente (9 registros, US$ 1.548,99); e Uber se repete (6 corridas pequenas, US$ 35,19 no total).

Mais evidências em [`evidencias/`](evidencias/README.md).

---

## 3. Especificação mandada ao Lovable

A especificação completa está em [`docs/03-especificacao-lovable.md`](docs/03-especificacao-lovable.md). Ela segue as páginas 25 a 28 do guia (objetivo, identidade, funcionalidades, regras dos dados, Etapa 1, Etapa 2 e critérios de aceite) com:

- marca **Banco Mirante**, assistente **Mia**, verde profundo, monograma M;
- dados reais do Sandbox de 4 contas (42 transações) embutidos, com os cálculos feitos em código;
- a melhoria escolhida (valores em reais com conversão declarada);
- respostas esperadas para conferir a prévia.

Foi mandada primeiro no **modo chat**, para tirar dúvidas, e depois no modo de construção. A prévia foi revisada com o prompt P09.

### Ajustes depois da primeira versão

Nenhum ajuste foi pedido ao Lovable depois da primeira versão. A prévia já saiu com a amostra, os cálculos, as sugestões e a conversão declarada; no próprio ciclo de construção o Lovable também ajustou o visual e os fluxos no celular. O teste abaixo confirmou os valores esperados.

O ajuste que veio antes, e fez diferença, foi na especificação: a primeira amostra era ilustrativa e foi trocada pelos dados reais da consulta à Plaid Sandbox (4 contas, 42 transações), com uma tabela de respostas esperadas para conferir a prévia.

Pendente, para uma próxima rodada: no celular, o título de boas-vindas fica parcialmente atrás do cabeçalho.

### Teste do app publicado (16/12/2026)

Perguntas feitas no app publicado, comparadas com os valores calculados sobre os dados do Sandbox:

| Pergunta | Esperado | App | Resultado |
|---|---|---|---|
| Quanto gastei com alimentação? | 9 registros, US$ 1.548,99 | 9 registros, US$ 1.548,99, período 18/09 a 16/12/2026 | OK |
| Quanto gastei com transporte? | 9 registros, US$ 1.535,19 | 9 registros, US$ 1.535,19 | OK |
| Consultar meus saldos | Dinheiro, dívida e limite separados | Cada cartão aparece como "Saldo atual · dívida", com crédito livre e limite à parte; "Não informado" onde a API trouxe null | OK |
| Mostrar meus saldos em reais | US$ e R$ lado a lado, com a nota | US$ 110,00 · R$ 594,00 etc., com "Conversão ilustrativa: US$ 1 = R$ 5,40 [...] Não é cotação ao vivo." | OK |
| Quanto gastei no cartão empresarial? | Resultado vazio, sem inventar | "Nenhuma transação encontrada nesse recorte da amostra", 0 registros | OK |
| Qual é o meu score de crédito? | Explicar a limitação e sugerir | Explica que só responde sobre a amostra e sugere saldos, transações e categorias | OK |
| Tela de celular (375 px) | Utilizável | Sugestões em grade 2×2, campo fixo, selo visível | OK, com um detalhe: o título de boas-vindas fica parcialmente atrás do cabeçalho |

O app mostra "Modo local" e "Demonstração · Dados fictícios" no topo, e não indica "Conectado" a nenhuma API.

## 4. Melhoria escolhida

**Mostrar os valores também em reais, com a conversão declarada.** Quando o cliente pede, a Mia mostra o valor em R$ ao lado do valor original em US$, sempre com a nota *"Conversão ilustrativa: US$ 1 = R$ 5,40, taxa fixa definida em 16/12/2026. Não é cotação ao vivo."* A taxa fica numa única constante, para ser trocada por uma cotação real na Etapa 2. O app nunca mostra só o valor convertido.

Também entram: respostas por categoria, período e conta, e a skill de configuração dos MCPs.

---

## Estrutura do repositório

| Caminho | Conteúdo |
|---|---|
| [`.mcp.json`](.mcp.json) | Servidores MCP `pluggy` e `plaid`, sem chaves |
| [`.env.example`](.env.example) | Nomes das variáveis, sem valores |
| [`docs/01-configurar-mcp.md`](docs/01-configurar-mcp.md) | Configuração no Windows (Claude Code e Codex) e erros comuns |
| [`docs/02-prompts-e-consultas.md`](docs/02-prompts-e-consultas.md) | Prompts P01 a P08 e como ler os resultados |
| [`docs/03-especificacao-lovable.md`](docs/03-especificacao-lovable.md) | Especificação do chat e prompt de revisão |
| [`docs/prompt-lovable.txt`](docs/prompt-lovable.txt) | O texto exato colado no Lovable |
| [`dados/amostra-etapa1.json`](dados/amostra-etapa1.json) | Amostra fictícia usada pelo app |
| [`evidencias/`](evidencias/README.md) | Prints das tabelas e do app |
| [`.claude/skills/configurar-mcp-financeiro/`](.claude/skills/configurar-mcp-financeiro/SKILL.md) | Skill de agente da configuração |
| [`src/services/financeService.ts`](src/services/financeService.ts) | Camada de serviço: interpreta a pergunta e calcula totais, agrupamentos e conversão. A Etapa 2 troca só esta camada |
| [`src/data/amostra.ts`](src/data/amostra.ts) | Os dados da amostra embutidos no app |
| [`src/routes/index.tsx`](src/routes/index.tsx) | A tela do chat |
| [`src/test/financeService.test.ts`](src/test/financeService.test.ts) | Testes dos cálculos |
| [`roadmap.md`](roadmap.md) | Plano de construção registrado pelo Lovable |
| Demais arquivos (`package.json`, `vite.config.ts` etc.) | Projeto gerado pelo Lovable (TanStack Start + TypeScript) |

## Limites

A Plaid é um laboratório internacional e **não representa o Open Finance brasileiro**, que em produção exige consentimento do cliente, escopo, revogação, segurança e as regras do Banco Central. Este app não guarda nem pede credenciais.
