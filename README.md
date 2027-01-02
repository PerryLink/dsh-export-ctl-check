# dsh-export-ctl-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,592**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-export-ctl-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-export-ctl-check` 是一款面向关务合规与出口管制复核岗的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的出口管制物项台账（出口经营者表头 + 每条物项一行），依据随包规则库 `rules/export-ctl-check.yaml`（`EC-001`–`EC-008`）逐行核对受控声明、出口许可证号、发证日期、最终用途/最终用户、最终目的地、许可证号唯一性、机构管制类别口径与模板占位符残留，输出精确到行与栏的复核差异清单。

![dsh-export-ctl-check 工具卡片截图](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/EC-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-export-ctl-check
```

### 2. 运行离线快速验证

仓库附带最小样例 `samples/quickstart/input/EC-001-unsafe.json`，可直接运行离线验证脚本：

```bash
node samples/quickstart/run.mjs
```

预期输出摘要为 `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `export_ctl_check` 工具：

```text
请用 export_ctl_check 核对 samples/quickstart/input/EC-001-unsafe.json 这份出口管制物项台账。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **8 条台账闭环规则（`EC-001`–`EC-008`）**：构成 `controlled → licenseNo → licenseAt` 条件核验链，并核对最终用途/最终用户、最终目的地、许可证号唯一性、机构管制类别口径（`EC-007`）与物项名称占位符残留。
- **规则包数据化与引文守卫**：规则位于 `rules/export-ctl-check.yaml`，加载期校验引文与严重级封顶约束（`derived-from-principle` 封顶 `warn`），替换规则库无需修改代码。
- **未执行检查写入 `skipped`**：未配置管制类别口径（`EC-007`）或缺少前置条件列时，规则主动自报 `skipped` 与原因，不静默通过。
- **中英文列名归一并保留原栏名**：忽略大小写、空格、下划线与连字符匹配 13 个规范栏目，报告指回原始栏名并附解析 `warnings`。

## 工作原理

![dsh-export-ctl-check 核验流程图](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 出口管制物项台账。
2. 归一化表头与行字段至 13 个规范栏目，保留台账原始列名。
3. 依次运行 `EC-001`–`EC-008`（含 `controlled → licenseNo → licenseAt` 条件链），分别输出 `issues[]` 与 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `export_ctl_check` | `R0`（纯只读） | 读取本地 JSON/YAML 出口管制物项台账并输出逐行差异报告与汇总计数 |

完整的工具参数、字段映射、8 条规则定义及规则级参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `EC-002` 的 `conditionValues`、`EC-007` 的 `values`、`EC-008` 的 `terms`）及覆盖示例见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取调用方传入的台账文本，不修改原件、不写盘、不联网、不调用模型。
- **不持有管制清单与禁运国家名单**：插件不将商品编号或技术参数映射到官方管制清单，无法发现“应申报受控却未申报”的遗漏，也不判定许可证真伪、有效期或出口合法性。
- **一证多物项场景适配**：若台账采用“一份许可证覆盖多条物项”的写法，`EC-006` 会按重复证号提示人工复核；可加序号区分或停用该条。
- **分类口径需机构自配**：`EC-007` 出厂 `values` 为空（写入 `skipped`），需在规则库填入本机构分类口径后启用。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考依据**：《中华人民共和国出口管制法》（2020 年 12 月 1 日起施行）

## 扩展与进阶

- **自定义受控取值与分类清单**：复制 `rules/export-ctl-check.yaml`，调整 `EC-002` 的 `conditionValues` 或填入 `EC-007` 的 `values`，通过 `rulesFile` 引用即可。
- **按需聚焦规则**：通过 `onlyRules` 仅运行核心闭环规则（如 `[EC-001, EC-002, EC-003]`）。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-export-ctl-check` 或从 profile patch 移除对应条目。

## FAQ

**1. 插件能自动判断某件商品是否属于出口管制物项吗？**  
不能。插件不内置官方管制清单，仅核对台账内部记录是否完整闭环；物项是否受控需由出口经营者对照主管部门公布的清单判断。

**2. 台账里“一份许可证对应多个物项”被 `EC-006` 报出怎么办？**  
`EC-006` 仅提示重复证号供人工复核。若属一证多物项，可在证号旁加行序号区分，或通过 `disabledRules: ["EC-006"]` 停用该条。

**3. 为什么 `EC-007` 默认出现在 `skipped` 里？**  
因为 `EC-007` 的 `values` 出厂为空，未配置本机构管制类别取值清单前会主动写入 `skipped`，避免静默通过。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-origin-rvc-check` 等关务合规插件组合运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
