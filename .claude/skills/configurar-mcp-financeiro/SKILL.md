---
name: configurar-mcp-financeiro
description: Configura e testa os servidores MCP da Pluggy (documentação) e da Plaid Sandbox (dados fictícios) neste projeto, sem expor chaves. Use quando pedirem para configurar, conferir ou consertar os MCPs da Pluggy ou da Plaid.
---

# Configurar os MCPs da Pluggy e da Plaid

Objetivo: deixar `pluggy` e `plaid` funcionando e provar isso com uma chamada de ferramenta, sem que nenhuma chave apareça na conversa, em arquivos versionados ou em prints.

## Regras

- Nunca peça, imprima, grave ou repita `PLAID_CLIENT_ID`, `PLAID_SECRET`, `access_token` ou `item_id`. Para saber se uma variável existe, verifique apenas se ela está definida (por exemplo `[bool]$env:PLAID_SECRET`), nunca o valor.
- A Plaid é só laboratório: use exclusivamente `https://sandbox.plaid.com`.
- Não execute operações de escrita em contas na Pluggy; ela serve só para documentação.

## Passos

1. **Configuração.** Confira se `.mcp.json` existe na raiz com `pluggy` (type `http`, URL `https://mcp.pluggy.ai/mcp`) e `plaid` (type `stdio`, command `uvx`, args `["--with", "plaid-python<48", "mcp-server-plaid"]` (a plaid-python 48 remove `plaid.api` e quebra o servidor), env `PLAID_CLIENT_ID` e `PLAID_SECRET` como `${...}`). Se faltar, recrie igual a `docs/01-configurar-mcp.md`.
2. **Pré-requisitos da Plaid.**
   - `uv --version` responde? Se não, diga ao usuário como instalar (seção 1.2 do doc) e peça permissão antes de baixar qualquer coisa.
   - `(Get-Command uvx).Source` devolve um caminho? Se o servidor não achar o `uvx`, sugira trocar `command` pelo caminho absoluto.
   - As variáveis `PLAID_CLIENT_ID` e `PLAID_SECRET` estão definidas? Se não, mande o usuário criá-las em `rundll32 sysdm.cpl,EditEnvironmentVariables` e reabrir o app. Nunca as defina você mesmo.
3. **Teste em etapas** (cada uma prova uma coisa diferente):
   - Pluggy: prompt P01 de `docs/02-prompts-e-consultas.md`. Sucesso = endpoints do grupo **Transaction** (singular).
   - Plaid servidor: P05. Sucesso = resposta da documentação.
   - Plaid credenciais: P06. Sucesso = Item criado e token obtido (sem mostrar).
   - Plaid dados: P07. Sucesso = contas e transações reais do Sandbox.
4. **Relatório.** Diga qual etapa passou e onde parou. Em erro, siga a tabela 1.5 do doc e o P08, mostrando só a mensagem sanitizada.
