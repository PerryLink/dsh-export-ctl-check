# dsh-export-ctl-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,592** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-export-ctl-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-export-ctl-check` é um plugin verificador offline e somente leitura para o DeepSeek Harness (DSH) voltado à conformidade comercial e revisão de registros de controle de exportação. Ele lê um registro JSON ou YAML (cabeçalho do exportador + uma linha por item) e executa 8 regras orientadas a dados (`EC-001` a `EC-008`) cobrindo status controlado, números de licença de exportação, datas de emissão, uso final/usuário final, destinos finais, licenças duplicadas, categorias personalizadas e marcadores de modelo.

![dsh-export-ctl-check tool card screenshot](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

Ou instale pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-export-ctl-check
```

### 2. Executar a verificação rápida offline

Execute o exemplo incluído (`samples/quickstart/input/EC-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Saída esperada: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de uma sessão DSH

Peça ao DeepSeek Harness para executar `export_ctl_check` no seu registro:

```text
Run export_ctl_check on samples/quickstart/input/EC-001-unsafe.json.
```

## Principais recursos

- **8 regras de fechamento de registro (`EC-001`–`EC-008`)**: Aplica a cadeia condicional `controlled → licenseNo → licenseAt` junto com uso final/usuário final, destino final, licença duplicada, categoria personalizada (`EC-007`) e marcadores de posição.
- **Pacote de regras orientado a dados e guardas de citação**: Regras em `rules/export-ctl-check.yaml` com validação de citações e limites de severidade (`derived-from-principle` limitado a `warn`).
- **Registro transparente de ignorados**: Regras não configuradas (`EC-007`) ou linhas sem colunas obrigatórias aparecem em `skipped[]` com explicações.
- **Normalização bilíngue de cabeçalhos**: Mapeia 13 colunas canônicas sem diferenciar maiúsculas ou pontuação, preservando rótulos originais.

## Como funciona

![dsh-export-ctl-check workflow diagram](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Carrega o registro JSON ou YAML de `file` ou `material` inline sem modificar arquivos de origem.
2. Normaliza campos de cabeçalho e linha em 13 colunas canônicas preservando rótulos originais.
3. Avalia `EC-001`–`EC-008` (incluindo a cadeia `controlled → licenseNo → licenseAt`), separando `issues[]` e `skipped[]`.
4. Retorna relatório `markdown` estruturado, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `export_ctl_check` | `R0` (somente leitura) | Lê um registro local JSON/YAML de controle de exportação e retorna achados por linha e contagens |

Para parâmetros completos, mapeamento de campos e opções de regra, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listadas em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de regras; vazia executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opções por regra (`conditionValues`, `values`, `terms`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: Lê apenas entradas fornecidas; nunca modifica originais, grava em disco, acessa a rede ou chama modelos externos.
- **Sem listas de controle ou embargo embutidas**: Não mapeia códigos HS nem especificações técnicas para listas legais de controle nem verifica validade oficial de licenças.
- **Licenças multi-item**: Se uma licença cobrir várias linhas, `EC-006` sinalizará para confirmação manual; diferencie linhas ou desative `EC-006` se esperado.
- **Categorias definidas pela organização**: `EC-007` vem com `values` vazio (`skipped`) até ser configurado.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referência**: *Lei de Controle de Exportação da República Popular da China* (vigente desde 1º de dezembro de 2020)

## Extensões e uso avançado

- **Personalizar valores controlados e categorias**: Copie `rules/export-ctl-check.yaml`, ajuste `EC-002` `conditionValues` ou preencha `EC-007` `values`, e aponte `rulesFile`.
- **Verificações específicas**: Use `onlyRules` para executar regras específicas (ex.: `[EC-001, EC-002, EC-003]`).
- **Desinstalação**: Execute `dsh plugin --profile <name> remove dsh-export-ctl-check`.

## Perguntas frequentes

**1. Este plugin consegue classificar se um produto é controlado para exportação?**  
Não. Ele não inclui listas oficiais de controle e verifica apenas a consistência interna do registro.

**2. Por que `EC-006` sinalizou uma licença compartilhada por vários itens?**  
`EC-006` sinaliza números de licença duplicados para revisão humana; se intencional, adicione sufixos de linha ou desative `EC-006`.

**3. Por que `EC-007` aparece em `skipped` por padrão?**  
Vem com `values` vazio para não impor uma taxonomia; preencha `values` para habilitá-lo.

## Ecossistema e interoperabilidade

Pertence à família de plugins DSH da PerryLink e combina com `dsh-customs-doc-check`, `dsh-hs-classify` e `dsh-origin-rvc-check`. Navegue pelos 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
