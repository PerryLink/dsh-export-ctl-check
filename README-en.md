# dsh-export-ctl-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,592** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-export-ctl-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-export-ctl-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for trade compliance and export-control ledger reviews. It reads a JSON or YAML export-control ledger (exporter header plus one row per item) and runs 8 data-driven rules (`EC-001` through `EC-008`) checking controlled-status declarations, export license numbers, issue dates, end-use/end-user entries, final destinations, duplicate license numbers, organization-defined categories, and template placeholders.

![dsh-export-ctl-check tool card screenshot](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EC-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-export-ctl-check
```

### 2. Run the Offline Quickstart Check

Run the bundled fixture (`samples/quickstart/input/EC-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Expected summary output: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `export_ctl_check` on your ledger:

```text
Run export_ctl_check on samples/quickstart/input/EC-001-unsafe.json.
```

## Core Capabilities

- **8 Ledger Closure Rules (`EC-001`–`EC-008`)**: Enforces the `controlled → licenseNo → licenseAt` conditional chain alongside end-use/end-user, final destination, duplicate license number, custom category (`EC-007`), and placeholder checks.
- **Data-Driven Rule Pack & Citation Guards**: Stores rules in `rules/export-ctl-check.yaml` with load-time verification of citations and severity caps (`derived-from-principle` capped at `warn`).
- **Transparent Skip Accounting**: Unconfigured rules (`EC-007`) or rows lacking prerequisite columns are recorded in `skipped[]` with explanations rather than passing silently.
- **Bilingual Header Normalization**: Maps 13 canonical columns case- and punctuation-insensitively while preserving original headers in findings and parser `warnings`.

## How It Works

![dsh-export-ctl-check workflow diagram](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Loads the JSON or YAML ledger from `file` or inline `material` without modifying source files.
2. Normalizes header and item-row fields across 13 canonical columns while preserving original column labels.
3. Evaluates `EC-001`–`EC-008` (including the `controlled → licenseNo → licenseAt` chain), separating `issues[]` and `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `export_ctl_check` | `R0` (read-only) | Reads a local JSON/YAML export-control ledger and returns row-level discrepancy findings and summary counts |

For full tool parameters, field mappings, and rule options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`conditionValues`, `values`, `terms`) and override examples.

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided ledger inputs; never modifies originals, writes to disk, accesses the network, or invokes external models.
- **No Built-In Control Lists or Embargo Registries**: Does not map HS codes or technical specs to statutory control lists, cannot detect undeclared controlled items, and does not verify license validity or export legality.
- **Multi-Item Licenses**: Ledgers where one license covers multiple item rows will trigger `EC-006` for manual confirmation; differentiate rows or disable `EC-006` if expected.
- **Organization-Defined Categories**: `EC-007` ships with an empty `values` list (`skipped`) until configured.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Basis**: *Export Control Law of the People's Republic of China* (effective December 1, 2020)

## Extensions & Advanced Usage

- **Customize Controlled Values & Categories**: Copy `rules/export-ctl-check.yaml`, customize `EC-002` `conditionValues` or populate `EC-007` `values`, and point `rulesFile` to your custom file.
- **Scoped Checks**: Use `onlyRules` to run specific rules (e.g., `[EC-001, EC-002, EC-003]`).
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-export-ctl-check` or remove the entry from your profile patch.

## FAQ

**1. Can this plugin classify whether a product is export-controlled?**  
No. It does not bundle statutory control lists and checks only whether the ledger itself is internally complete and consistent.

**2. Why did `EC-006` flag a license shared across multiple items?**  
`EC-006` flags duplicate license numbers for human review; if your ledger intentionally lists one license across multiple rows, add row suffixes or disable `EC-006`.

**3. Why is `EC-007` reported in `skipped` by default?**  
`EC-007` ships with an empty `values` list so it does not impose a category taxonomy; populate `values` in the rule pack to enable it.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-customs-doc-check`, `dsh-hs-classify`, and `dsh-origin-rvc-check`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
