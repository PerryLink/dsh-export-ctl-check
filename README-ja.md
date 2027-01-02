# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-export-ctl-check` は、貿易コンプライアンスおよび輸出管理台帳レビュー担当者向けの DeepSeek Harness（DSH）完全ローカル読み取り専用チェックプラグインです。JSON または YAML 形式の輸出管理品目台帳を読み込み、同梱ルールセット `rules/export-ctl-check.yaml`（`EC-001`–`EC-008`）に基づき規制該非申告、輸出許可番号、発行日、最終用途・最終需要者、最終仕向地、許可番号の重複、組織定義カテゴリ、テンプレート残存を行・列単位で検証します。

![dsh-export-ctl-check ツールカード](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### インストール後まず試すプロンプト

> 同梱サンプルでチェックを 1 回実行し、検出された件数と重要度を教えてください。

*(同梱サンプル：`samples/quickstart/input/EC-001-unsafe.json`)*

### 2. オフライン動作確認

```bash
node samples/quickstart/run.mjs
```

期待出力：`export_ctl_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 2`）。

![クイックスタート実行画面](docs/assets/quickstart.png)

### 3. DSH セッションでの呼び出し

```text
samples/quickstart/input/EC-001-unsafe.json に対して export_ctl_check を実行してください。
```

## 主な機能

- **8 つの台帳整合ルール（`EC-001`–`EC-008`）**：`controlled → licenseNo → licenseAt` 条件チェーンに加え、最終用途/最終需要者、最終仕向地、許可番号の一意性、組織独自カテゴリ（`EC-007`）、品目名プレースホルダーを検証します。
- **データ駆動ルールと引用ガード**：ルールは `rules/export-ctl-check.yaml` に外出しされ、ロード時に引用情報と重要度上限（`derived-from-principle` は `warn` 上限）を検証します。
- **スキップの透明化**：未設定カテゴリ（`EC-007`）や前提列の欠落は理由付きで `skipped[]` に記録され、暗黙に合格扱いになりません。
- **日中英ヘッダー正規化**：13 の標準列を大文字小文字・記号無視でマッピングし、レポートには元の列名を保持します。

## 動作の仕組み

![dsh-export-ctl-check 検証フロー](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. `file` パスまたは `material` テキストから JSON/YAML 輸出管理台帳を読み取り専用で読み込みます。
2. 表頭と各品目行を 13 の標準列に正規化し、元の列名を保持します。
3. `EC-001`–`EC-008` を順次評価し、`issues[]` と `skipped[]` を分離して生成します。
4. `markdown` レポート、`reportJson`、`summary` 集計を返します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツール（`R0`）を 1 つ登録します：

| ツール名 | 権限レベル | 主な役割 |
| --- | --- | --- |
| `export_ctl_check` | `R0`（読み取り専用） | ローカル JSON/YAML 輸出管理台帳を読み取り、行別差異レポートと集計を返す |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定項目：

| 設定項目 | 型 | デフォルト値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | ルールファイルの相対パス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行対象ルール ID の限定リスト（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に付与するメモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール別オプションは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全読み取り専用・オフライン**：指定された台帳のみを読み取り、ファイル変更・ディスク書き込み・ネットワーク通信・外部モデル呼び出しは一切行いません。
- **規制リスト・禁輸国リスト非内蔵**：HS コードや技術仕様を法令リストに自動照合する機能はなく、未申告の該非漏れや許可証の真偽・有効期限・適法性は判定しません。
- **1 許可証・複数品目**：1 つの許可番号を複数行で共有する場合は `EC-006` が目視確認用に通知します。行番号を付記するか `EC-006` を無効化してください。
- **組織カテゴリの設定**：`EC-007` は初期状態で `values` が空（`skipped`）のため、組織基準を設定してから有効化してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応済み）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM）
- **参照根拠**：中華人民共和国輸出管理法（2020 年 12 月 1 日施行）

## 拡張と応用

- **カスタム設定**：`rules/export-ctl-check.yaml` を複製して `EC-002` の `conditionValues` や `EC-007` の `values` を調整し、`rulesFile` で指定できます。
- **対象ルール限定**：`onlyRules` で主要ルールのみを実行できます。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-export-ctl-check` を実行します。

## FAQ

**1. 商品が輸出管理対象かどうかを自動判定できますか？**
いいえ。法令上の規制リストは内蔵しておらず、台帳内部の記載整合性のみを検証します。

**2. 1 つの許可番号を複数品目で共有していて `EC-006` が警告を出す場合は？**
`EC-006` は確認用の重複通知です。意図的な共有であれば行サフィックスを付けるか `disabledRules: ["EC-006"]` で無効化してください。

**3. `EC-007` がデフォルトで `skipped` になる理由は？**
初期状態の `values` が空であるため、組織のカテゴリ一覧を設定するまでは暗黙合格を避ける目的で `skipped` に記録されます。

## エコシステムと相互運用

PerryLink DSH プラグインファミリーの一員で、`dsh-customs-doc-check`、`dsh-hs-classify`、`dsh-origin-rvc-check` と組み合わせて利用できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を順に実行します。ライセンスは [Apache-2.0](LICENSE) です。
