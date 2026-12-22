# dsh-export-ctl-check 配置与规则参考

本文档列出 `dsh-export-ctl-check` 的插件配置项、工具输入参数、台账字段及 8 条内置规则（`EC-001`–`EC-008`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

### Profile Patch 覆盖示例

```yaml
- insert:
    - id: dsh-export-ctl-check
      name: dsh-export-ctl-check
      config:
        onlyRules: [EC-001, EC-002, EC-003]
        skipNotes: 本机构实施细则 2026 版
```

## 工具参数（`export_ctl_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 出口管制物项台账路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 台账文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规范字段

- **表头字段**：`exporter`（出口经营者）、`contractNo`（合同号）、`listVersion`（清单版本）
- **行字段**：`controlled`（是否受控）、`licenseNo`（许可证号）、`licenseAt`（许可日期/发证日期）、`endUse`（最终用途）、`endUser`（最终用户）、`destination`（最终目的地）、`category`（管制类别）、`itemName`（物项名称）

## 规则一览（`rules/export-ctl-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `EC-001` | 每条物项标明是否受控 `controlled` | `warn` | `derived-from-principle` | — |
| `EC-002` | 标为受控的物项填写出口许可证号 `licenseNo` | `warn` | `direct` | `conditionValues`（默认 `[是, Y, yes, true, 受控, √]`） |
| `EC-003` | 已填写许可证号的物项写明发证日期 `licenseAt` | `warn` | `derived-from-principle` | — |
| `EC-004` | 最终用途 `endUse` 与最终用户 `endUser` 至少填写一项 | `warn` | `direct` | — |
| `EC-005` | 每条物项填写最终目的地 `destination` | `warn` | `direct` | — |
| `EC-006` | 许可证号 `licenseNo` 在同一台账内不重复 | `warn` | `derived-from-principle` | — |
| `EC-007` | 管制类别取自本机构配置的取值清单（出厂为空，默认 `skipped`） | `info` | `derived-from-principle` | `values`（机构自定义分类清单） |
| `EC-008` | 物项名称 `itemName` 不残留未替换的模板占位符 | `warn` | `direct` | `terms`（如 `【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD`、`示例`） |

## 参考依据

- 《中华人民共和国出口管制法》（2020 年 10 月 17 日通过，主席令第五十八号，2020 年 12 月 1 日施行）
