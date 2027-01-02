# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-export-ctl-check` 是一款面向關務合規與出口管制複核崗的 DeepSeek Harness（DSH）純本地唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的出口管制物項台帳（出口經營者表頭 + 每條物項一行），依據隨附規則庫 `rules/export-ctl-check.yaml`（`EC-001`–`EC-008`）逐列核對受控聲明、出口許可證號、發證日期、最終用途/最終使用者、最終目的地、許可證號唯一性、機構管制類別口徑與範本佔位符殘留，輸出精確到列與欄的複核差異清單。

![dsh-export-ctl-check 工具卡片截圖](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶樣例路徑：`samples/quickstart/input/EC-001-unsafe.json`，零準備直接可測)*

### 2. 執行離線快速驗證

```bash
node samples/quickstart/run.mjs
```

預期輸出摘要為 `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 工作階段中呼叫

```text
請用 export_ctl_check 核對 samples/quickstart/input/EC-001-unsafe.json 這份出口管制物項台帳。
```

## 核心能力

- **8 條台帳閉環規則（`EC-001`–`EC-008`）**：構成 `controlled → licenseNo → licenseAt` 條件核驗鏈，並核對最終用途/最終使用者、最終目的地、許可證號唯一性、機構管制類別口徑（`EC-007`）與物項名稱佔位符殘留。
- **規則包資料化與引文守衛**：規則位於 `rules/export-ctl-check.yaml`，載入期校驗引文與嚴重級封頂約束（`derived-from-principle` 封頂 `warn`），替換規則庫無需修改程式碼。
- **未執行檢查寫入 `skipped`**：未配置管制類別口徑（`EC-007`）或缺少前置條件欄時，規則主動自報 `skipped[]` 與原因，不靜默通過。
- **中英文欄名歸一並保留原欄名**：忽略大小寫、空白、底線與連字號匹配 13 個規範欄目，報告指回原始欄名並附解析 `warnings`。

## 工作原理

![dsh-export-ctl-check 核驗流程圖](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內嵌文字唯讀載入 JSON/YAML 出口管制物項台帳。
2. 歸一化表頭與列欄位至 13 個規範欄目，保留台帳原始欄名。
3. 依序執行 `EC-001`–`EC-008`（含 `controlled → licenseNo → licenseAt` 條件鏈），分別輸出 `issues[]` 與 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `export_ctl_check` | `R0`（純唯讀） | 讀取本地 JSON/YAML 出口管制物項台帳並輸出逐列差異報告與彙總計數 |

完整參數、欄位對應與規則定義見 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項如下：

| 配置項 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | 規則庫檔案路徑（相對外掛套件根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數與覆寫範例見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外聯**：僅讀取呼叫端傳入的台帳文字，不修改原件、不寫入磁碟、不聯網、不呼叫模型。
- **不持有管制清單與禁運國家名單**：不將商品編號或技術參數對應到官方管制清單，無法發現「應申報受控卻未申報」的遺漏，也不判定許可證真偽、有效期或出口合法性。
- **一證多物項場景適配**：若一份許可證涵蓋多條物項，`EC-006` 會按重複證號提示人工複核，可加序號區分或停用該條。
- **分類口徑需機構自配**：`EC-007` 出廠 `values` 為空（寫入 `skipped`），需填入本機構分類口徑後啟用。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考依據**：《中華人民共和國出口管制法》（2020 年 12 月 1 日起施行）

## 擴展與進階

- **自訂受控取值與分類清單**：複製 `rules/export-ctl-check.yaml`，調整 `EC-002` 的 `conditionValues` 或填入 `EC-007` 的 `values`，透過 `rulesFile` 引用即可。
- **按需聚焦規則**：透過 `onlyRules` 僅執行核心閉環規則（如 `[EC-001, EC-002, EC-003]`）。
- **解除安裝**：執行 `dsh plugin --profile <name> remove dsh-export-ctl-check`。

## FAQ

**1. 外掛能自動判斷某件商品是否屬於出口管制物項嗎？**
不能。外掛不內建官方管制清單，僅核對台帳內部記錄是否完整閉環；物項是否受控需由出口經營者對照主管部門清單判斷。

**2. 台帳裡「一份許可證對應多個物項」被 `EC-006` 報出怎麼辦？**
`EC-006` 僅提示重複證號供人工複核。若屬一證多物項，可在證號旁加列序號區分，或透過 `disabledRules: ["EC-006"]` 停用該條。

**3. 為什麼 `EC-007` 預設出現在 `skipped` 裡？**
因為 `EC-007` 的 `values` 出廠為空，未配置本機構管制類別取值清單前會主動寫入 `skipped`，避免靜默通過。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-origin-rvc-check` 等關務合規外掛組合執行。完整目錄見 [docs/family.md](docs/family.md)。

## 開發與授權

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案採用 [Apache-2.0](LICENSE) 授權條款。
