# 1. Configurar os servidores MCP (Windows + Claude Code)

O guia da aula foi feito num Mac com o Codex. Aqui está o mesmo caminho no **Windows 10/11** com o **Claude Code**, mais a variante para o Codex no fim.

| Servidor | Tipo | O que faz | Precisa de chave? |
|---|---|---|---|
| `pluggy` | Streamable HTTP (remoto) | Consulta a documentação da Pluggy (Open Finance brasileiro) | Não |
| `plaid` | STDIO (local, iniciado pelo `uvx`) | Cria Items de teste e tokens no Sandbox da Plaid | Sim: Client ID e Secret de **Sandbox** |

A configuração dos dois está em [`.mcp.json`](../.mcp.json), na raiz do repositório. Ela **não tem nenhuma chave**: a Plaid lê `PLAID_CLIENT_ID` e `PLAID_SECRET` das variáveis de ambiente do seu usuário (`${PLAID_CLIENT_ID}`).

---

## 1.1 Pluggy: nada para instalar

O bloco abaixo já está no `.mcp.json`:

```json
"pluggy": { "type": "http", "url": "https://mcp.pluggy.ai/mcp" }
```

Para adicionar fora deste repositório (em todos os projetos), no terminal:

```powershell
claude mcp add --transport http --scope user pluggy https://mcp.pluggy.ai/mcp
```

## 1.2 Plaid: conta, chaves e `uv`

1. Crie a conta em <https://dashboard.plaid.com/> e fique no ambiente **Sandbox** (não é preciso pedir acesso de produção nem conectar seu banco).
2. Vá em **Developers > Keys** e localize o **Client ID** e o **Secret** da linha **Sandbox**.
3. Instale o `uv` (uma das opções, só uma):

   ```powershell
   winget install --id=astral-sh.uv -e
   ```

   ```powershell
   powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
   ```

4. **Feche e abra o terminal** e confira:

   ```powershell
   uv --version
   ```

   ```powershell
   (Get-Command uvx).Source
   ```

   O segundo comando mostra o caminho do `uvx`, o equivalente do `command -v uvx` do Mac. Com o instalador da Astral, ele fica em `C:\Users\<você>\.local\bin\uvx.exe`. Com o winget, fica em `C:\Users\<você>\AppData\Local\Microsoft\WinGet\Packages\astral-sh.uv_...\uvx.exe` (foi o caso neste projeto, com o uv 0.13.16).

5. **Guarde as chaves como variáveis de ambiente do usuário**, pela janela do Windows (assim elas não ficam no histórico do terminal):

   ```powershell
   rundll32 sysdm.cpl,EditEnvironmentVariables
   ```

   Em **Variáveis de usuário**, clique em **Novo** duas vezes:

   | Nome | Valor |
   |---|---|
   | `PLAID_CLIENT_ID` | o Client ID do painel |
   | `PLAID_SECRET` | o Secret da linha **Sandbox** |

6. **Feche o app do Claude (ou o terminal) por completo e abra de novo**, para que ele enxergue as variáveis novas.

> Por que variáveis de ambiente e não `--client-id` nos argumentos, como no slide 17? Porque argumentos ficam visíveis na lista de processos e acabam copiados em prints. O servidor oficial aceita as duas formas; o guia (p. 14) usa variáveis.

> **Atenção: versão da biblioteca.** Em dezembro de 2026, o `mcp-server-plaid` 0.1.1 quebra com a `plaid-python` 48 (`ModuleNotFoundError: No module named 'plaid.api'`), porque a versão 48 reorganizou o pacote. Por isso os argumentos são `--with plaid-python<48 mcp-server-plaid`, que fixam a 47.0.0. O guia da aula, de setembro, não tinha esse problema.

## 1.3 Conferir

Abra uma sessão nova do Claude Code **nesta pasta** (o `.mcp.json` só é lido no início da sessão), aprove os servidores do projeto quando ele perguntar e digite:

```
/mcp
```

Os dois servidores, `pluggy` e `plaid`, devem aparecer como conectados. Aparecer na configuração não prova que as ferramentas carregaram: rode o teste P01 de [02-prompts-e-consultas.md](02-prompts-e-consultas.md).

Se o `plaid` falhar porque não acha o `uvx`, troque `"command": "uvx"` pelo caminho completo do passo 4, com barras duplas: `"C:\\Users\\<você>\\.local\\bin\\uvx.exe"`.

---

## 1.4 Variante: Codex no Windows

Arquivo: `%USERPROFILE%\.codex\config.toml`. Faça uma cópia antes de editar e não crie uma segunda seção `plaid`.

```toml
[mcp_servers.pluggy]
url = "https://mcp.pluggy.ai/mcp"

[mcp_servers.plaid]
command = "C:\\Users\\<você>\\.local\\bin\\uvx.exe"
args = ["--with", "plaid-python<48", "mcp-server-plaid"]
startup_timeout_sec = 60

[mcp_servers.plaid.env]
PLAID_CLIENT_ID = "COLE_SEU_CLIENT_ID"
PLAID_SECRET = "COLE_SEU_SANDBOX_SECRET"
```

Esse arquivo passa a ter as chaves: **nunca** o coloque no repositório nem em prints (o `.gitignore` já ignora `config.toml`).

---

## 1.5 Erros comuns (guia, p. 23, adaptado ao Windows)

| Sintoma | Como agir |
|---|---|
| `uv : O termo 'uv' não é reconhecido` | Instale o `uv`, feche e reabra o terminal. |
| `plaid` não inicia / `uvx` não encontrado | Use o caminho absoluto de `(Get-Command uvx).Source` no `command`. |
| Servidor configurado, mas sem ferramentas | Feche o app por completo, reabra e inicie uma conversa nova. |
| Filtro "Transactions" na Pluggy volta vazio | O grupo se chama **Transaction**, no singular. |
| Erro de autenticação da Plaid | Confira se usou o Secret da linha **Sandbox** e se as variáveis foram criadas como *de usuário*; reabra o app. |
| `${PLAID_CLIENT_ID}` não é substituído | O app foi aberto antes de criar a variável: feche-o por completo e abra de novo. |
| `No module named 'plaid.api'` | Use `--with plaid-python<48` antes de `mcp-server-plaid` nos argumentos (seção 1.2). |
| `plaid` com `CONNECT_TIMEOUT` | Teste no terminal: `uvx --with "plaid-python<48" mcp-server-plaid --help`. Se der erro, é dependência, não tempo. |
| `PRODUCT_NOT_READY` | Espere alguns segundos e tente até três vezes; não invente o extrato. |
| Falha de rede | Confira a internet e aprove somente o acesso a `sandbox.plaid.com`. |
