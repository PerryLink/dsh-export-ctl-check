# Screenshot Storyboard — `dsh-export-ctl-check`

## Existing Visual Assets (Preserved)

| Asset Path | Role | Status |
| --- | --- | --- |
| `docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png` | Primary README tool-card showcase | Preserved |
| `docs/assets/dsh-export-ctl-check-flow-v5-light.svg` | Conditional closure verification workflow diagram | Preserved |
| `docs/assets/quickstart.png` | Offline quickstart run screenshot | Preserved |
| `docs/social-preview.png` | Repository social preview banner | Preserved |

## Reproducible Capture Plan (1440×900, Sanitized)

1. **Shot 1 — Tool Card Overview**: Run `export_ctl_check` on `samples/quickstart/input/EC-001-unsafe.json` with prompt `用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。` showing `1 issue(s) — error 0, warn 1, info 0` and `skipped: 2`.
2. **Shot 2 — Row & Column Findings**: Capture the Markdown findings table showing `locator`, `found`, `expected`, and `fix`.
3. **Shot 3 — Skipped & Scope Disclaimer**: Capture `EC-007` in `skipped[]` and the non-verdict compliance boundary note.
4. **Sanitization**: Use bundled synthetic fixtures only; mask any real exporter names, license numbers, end-users, or absolute local paths.
