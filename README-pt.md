# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline
<!-- /automd:compat -->

## Visão geral

`dsh-export-ctl-check` é um plugin local somente leitura e offline para DeepSeek Harness (DSH) voltado a equipes de conformidade aduaneira e controle de exportações. Ele lê registros JSON ou YAML de itens sujeitos a controle e executa 8 regras (`EC-001` a `EC-008`) verificando declaração de controle, número e data da licença, uso/usuário final, destino final, duplicidade de licença, categorias definidas pela organização e placeholders residuais por linha e coluna.

![Captura do cartão de ferramenta dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### Primeiro prompt após instalar

> Execute esta verificação na amostra incluída e diga quantos problemas foram encontrados e qual é a severidade de cada um.

*(Amostra incluída: `samples/quickstart/input/EC-001-unsafe.json`)*

### 2. Verificação rápida offline

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

```text
Execute export_ctl_check em samples/quickstart/input/EC-001-unsafe.json.
```

## Capacidades principais

- **8 regras de fechamento do registro (`EC-001`–`EC-008`)**: aplica a cadeia condicional `controlled → licenseNo → licenseAt` junto com verificações de uso/usuário final, destino final, unicidade da licença, categoria própria (`EC-007`) e placeholders.
- **Pacote de regras orientado a dados**: regras em `rules/export-ctl-check.yaml` com validação de citações e limites de severidade (`derived-from-principle` limitado a `warn`).
- **Contabilização transparente de omissões**: regras não configuradas (`EC-007`) ou colunas ausentes são registradas em `skipped[]` com justificativa.
- **Normalização bilíngue de cabeçalhos**: mapeia 13 colunas canônicas preservando os títulos originais no relatório.

## Como funciona

![Fluxograma dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Lê em modo somente leitura o registro JSON/YAML de `file` ou texto `material`.
2. Normaliza cabeçalhos e linhas em 13 colunas canônicas.
3. Avalia `EC-001`–`EC-008`, separando `issues[]` e `skipped[]`.
4. Retorna o relatório `markdown`, `reportJson` e a contagem `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `export_ctl_check` | `R0` (somente leitura) | Lê um registro local JSON/YAML de controle de exportação e retorna divergências por linha |

Veja detalhes completos em [docs/configuration.md](docs/configuration.md).

## Configuração

Principais opções de configuração:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Caminho do arquivo YAML de regras relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de regras permitidas; vazio executa todas |
| `skipNotes` | `string` | `""` | Observação opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Tempo limite cooperativo em milissegundos |

Mais detalhes em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas os dados fornecidos; nunca modifica originais, grava em disco, acessa a rede ou chama modelos externos.
- **Sem listas oficiais de controle ou embargos**: não mapeia códigos NCM/SH para listas legais, não detecta itens controlados não declarados e não valida autenticidade ou legalidade de licenças.
- **Licenças para múltiplos itens**: se uma licença cobre várias linhas, `EC-006` sinaliza duplicidade para revisão manual; diferencie as linhas ou desative `EC-006`.
- **Categorias organizacionais**: `EC-007` vem com `values` vazio (`skipped`) até ser configurado.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão do `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Base de referência**: Lei de Controle de Exportações da República Popular da China (em vigor desde 1º de dezembro de 2020)

## Extensões e uso avançado

- **Personalizar valores e categorias**: copie `rules/export-ctl-check.yaml`, ajuste `EC-002` (`conditionValues`) ou preencha `EC-007` (`values`) e informe via `rulesFile`.
- **Execuções focadas**: use `onlyRules` para rodar apenas regras prioritárias.
- **Desinstalação**: execute `dsh plugin --profile <name> remove dsh-export-ctl-check`.

## FAQ

**1. O plugin classifica automaticamente se um produto está sujeito a controle de exportação?**
Não. Ele não inclui listas legais de controle e verifica apenas a integridade interna do registro.

**2. Por que `EC-006` sinalizou uma licença compartilhada entre vários itens?**
`EC-006` sinaliza números repetidos para revisão humana; adicione sufixos por linha ou inclua `"EC-006"` em `disabledRules`.

**3. Por que `EC-007` aparece em `skipped` por padrão?**
Porque sua lista `values` é vazia por padrão para não aprovar silenciosamente antes de configurar as categorias da organização.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e integra-se com `dsh-customs-doc-check`, `dsh-hs-classify` e `dsh-origin-rvc-check`. Catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`. Licenciado sob [Apache-2.0](LICENSE).
