# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 완전 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 소개

`dsh-export-ctl-check`는 무역 컴플라이언스 및 수출통제 대장 검토 담당자를 위한 DeepSeek Harness(DSH) 완전 로컬 읽기 전용 점검 플러그인입니다. JSON 또는 YAML 형식의 수출통제 품목 대장을 읽어 `rules/export-ctl-check.yaml`(`EC-001`–`EC-008`)에 따라 통제 대상 신고 여부, 수출허가번호, 발급일자, 최종용도·최종사용자, 최종목적지, 허가번호 중복, 기관별 통제 분류 및 템플릿 플레이스홀더 잔존 여부를 행·열 단위로 검증합니다.

![dsh-export-ctl-check 도구 카드](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## 빠른 시작

### 1. 플러그인 설치

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### 설치 후 첫 질문 예시

> 내장 샘플로 이 검사를 한 번 실행해 보고, 몇 건의 문제가 어떤 수준으로 나왔는지 알려줘.

*(내장 샘플: `samples/quickstart/input/EC-001-unsafe.json`)*

### 2. 오프라인 빠른 검증

```bash
node samples/quickstart/run.mjs
```

예상 출력: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![빠른 시작 실행 화면](docs/assets/quickstart.png)

### 3. DSH 세션에서 호출

```text
samples/quickstart/input/EC-001-unsafe.json 대장을 export_ctl_check로 점검해 줘.
```

## 핵심 기능

- **8개 대장 완결성 규칙(`EC-001`–`EC-008`)**: `controlled → licenseNo → licenseAt` 조건 체인과 최종용도/최종사용자, 최종목적지, 허가번호 고유성, 기관 분류 기준(`EC-007`), 품목명 플레이스홀더를 검증합니다.
- **데이터 기반 규칙 팩 및 인용 가드**: 규칙이 `rules/export-ctl-check.yaml`에 분리되어 있으며 로드 시 인용과 심각도 상한(`derived-from-principle`은 `warn` 상한)을 검사합니다.
- **투명한 `skipped[]` 기록**: 미구성 규칙(`EC-007`)이나 선행 열 누락은 사유와 함께 `skipped[]`에 명시되어 묵시적 통과를 방지합니다.
- **중·영문 헤더 정규화**: 13개 표준 열을 대소문자·기호 무관하게 매핑하되 보고서에는 원본 열 이름을 유지합니다.

## 동작 원리

![dsh-export-ctl-check 검증 흐름도](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. `file` 경로 또는 `material` 인라인 텍스트에서 JSON/YAML 대장을 읽기 전용으로 불러옵니다.
2. 헤더와 품목 행을 13개 표준 열로 정규화하고 원본 열 이름을 유지합니다.
3. `EC-001`–`EC-008`을 순차 평가하여 `issues[]`와 `skipped[]`를 분리 생성합니다.
4. `markdown` 보고서, `reportJson`, `summary` 집계를 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구(`R0`) 1개를 등록합니다:

| 도구 이름 | 권한 수준 | 주요 역할 |
| --- | --- | --- |
| `export_ctl_check` | `R0`(읽기 전용) | 로컬 JSON/YAML 수출통제 대장을 읽고 행별 차이 보고서와 집계 반환 |

상세 매개변수와 규칙 정의는 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 구성

주요 플러그인 구성 옵션:

| 옵션 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | 규칙 파일 경로(플러그인 루트 기준) |
| `disabledRules` | `string[]` | `[]` | 비활성화할 규칙 ID 목록(`skipped` 기록) |
| `onlyRules` | `string[]` | `[]` | 실행할 규칙 ID 허용 목록(비우면 전체 실행) |
| `skipNotes` | `string` | `""` | 각 `skipped` 사유에 덧붙일 메모 |
| `timeoutMs` | `number` | `120000` | 협력적 타임아웃 예산(밀리초) |

세부 규칙 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **읽기 전용·오프라인**: 호출자가 제공한 대장만 읽으며 원본 수정, 디스크 쓰기, 네트워크 통신, 외부 모델 호출을 수행하지 않습니다.
- **법정 통제 목록·금수국 목록 미내장**: HS 코드나 기술 사양을 공식 통제 목록에 매핑하지 않으며 미신고 누락이나 허가증 진위·유효기간·적법성을 판단하지 않습니다.
- **단일 허가증·다수 품목**: 하나의 허가번호가 여러 행에 적용되면 `EC-006`이 수동 확인을 안내합니다. 행 번호를 붙이거나 `EC-006`을 비활성화하세요.
- **기관 분류 기준 설정**: `EC-007`은 기본 `values`가 비어(`skipped`) 있으므로 기관 분류 값을 입력해 활성화해야 합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1` (순수 ESM)
- **참고 근거**: 중화인민공화국 수출통제법(2020년 12월 1일 시행)

## 확장 및 고급 사용법

- **사용자 지정 규칙**: `rules/export-ctl-check.yaml`을 복사해 `EC-002` `conditionValues` 또는 `EC-007` `values`를 설정하고 `rulesFile`로 지정하세요.
- **집중 점검**: `onlyRules`로 핵심 규칙만 선택 실행할 수 있습니다.
- **제거**: `dsh plugin --profile <name> remove dsh-export-ctl-check`를 실행하세요.

## FAQ

**1. 특정 품목이 수출통제 대상인지 자동으로 판별할 수 있나요?**
아니요. 공식 통제 목록을 내장하지 않으며 대장 내부 기재의 완결성만 점검합니다.

**2. 하나의 허가번호를 여러 품목에 기재해 `EC-006`이 감지되면 어떻게 하나요?**
`EC-006`은 수동 확인을 위한 중복 알림입니다. 의도된 공유라면 행 접미사를 추가하거나 `disabledRules: ["EC-006"]`으로 비활성화하세요.

**3. 왜 `EC-007`이 기본적으로 `skipped`에 표시되나요?**
기본 `values` 목록이 비어 있어 기관별 분류 체계를 설정하기 전까지는 묵시적 통과를 막기 위해 `skipped`로 기록됩니다.

## 생태계 및 상호 운용성

PerryLink DSH 플러그인 제품군에 속하며 `dsh-customs-doc-check`, `dsh-hs-classify`, `dsh-origin-rvc-check`와 함께 활용할 수 있습니다. 전체 목록은 [docs/family.md](docs/family.md)를 참고하세요.

## 개발 및 라이선스

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check`는 `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, `check:lockfile`을 순차 실행합니다. 라이선스는 [Apache-2.0](LICENSE)입니다.
