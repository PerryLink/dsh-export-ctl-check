# Export Control Check (`dsh-export-ctl-check`)

## At a Glance

An offline, read-only DeepSeek Harness plugin for trade compliance and export-control ledger reviews. It evaluates 8 data-driven rules (`EC-001`–`EC-008`) against JSON or YAML export-control item registers and flags missing controlled-status declarations, license numbers, issue dates, end-use/end-user entries, destinations, duplicates, and placeholders by row and column.

## What It Solves

- **Controlled-to-license closure**: Enforces the `controlled → licenseNo → licenseAt` conditional chain alongside end-use/end-user and final-destination completeness checks.
- **Duplicate licenses and custom categories**: Flags duplicate license numbers for manual review (`EC-006`), validates organization-defined control categories once configured (`EC-007`), and catches template placeholders (`EC-008`).
- **Bilingual headers and explicit skips**: Normalizes 13 canonical columns while keeping original headers in reports; unconfigured rules (`EC-007`) or missing prerequisite columns are reported in `skipped[]` rather than passing silently.

## Key Highlights

- **Read-only and offline**: Registers a single `R0` tool (`export_ctl_check`) with `network: false`; never writes to disk or calls external models.
- **Data-driven rule pack**: Configure `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` without modifying code.
- **Bundled offline quickstart**: Includes `samples/quickstart/input/EC-001-unsafe.json` and `node samples/quickstart/run.mjs` for instant offline verification.

## Scope & Boundaries

- Audits internal ledger completeness and closure only; does not bundle statutory control lists or embargo registries, cannot detect undeclared controlled items, and does not determine license validity or export legality.
- For multi-item licenses, add row suffixes or disable `EC-006`; populate `EC-007` `values` in the YAML rule pack to enable category checks.
