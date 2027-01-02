# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura y sin conexión
<!-- /automd:compat -->

## Descripción general

`dsh-export-ctl-check` es un plugin local de solo lectura y sin conexión para DeepSeek Harness (DSH) orientado a cumplimiento aduanero y revisión de registros de control de exportaciones. Lee registros JSON o YAML de artículos controlados y ejecuta 8 reglas (`EC-001` a `EC-008`) verificando estado controlado, número y fecha de licencia, uso/usuario final, destino final, duplicados de licencia, categorías definidas por la organización y marcadores residuales por fila y columna.

![Captura de tarjeta de herramienta dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el plugin

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### Primer prompt recomendado

> Ejecuta esta verificación con la muestra incluida e indícame cuántos hallazgos aparecen y su nivel de severidad.

*(Muestra incluida: `samples/quickstart/input/EC-001-unsafe.json`)*

### 2. Verificación rápida sin conexión

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Captura de ejecución rápida](docs/assets/quickstart.png)

### 3. Invocar en una sesión DSH

```text
Ejecuta export_ctl_check sobre samples/quickstart/input/EC-001-unsafe.json.
```

## Capacidades principales

- **8 reglas de cierre del registro (`EC-001`–`EC-008`)**: aplica la cadena condicional `controlled → licenseNo → licenseAt` junto con comprobaciones de uso/usuario final, destino final, unicidad de licencia, categoría propia (`EC-007`) y marcadores en nombres.
- **Reglas basadas en datos y guardas de citas**: las reglas residen en `rules/export-ctl-check.yaml` con validación de citas y topes de severidad (`derived-from-principle` limitado a `warn`).
- **Contabilidad transparente de omisiones**: reglas sin configurar (`EC-007`) o columnas prerrequisito faltantes se reportan en `skipped[]` con motivo.
- **Normalización bilingüe de encabezados**: asigna 13 columnas canónicas conservando los nombres originales en el informe.

## Cómo funciona

![Diagrama de flujo dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Carga en modo solo lectura el registro JSON/YAML desde `file` o texto `material`.
2. Normaliza encabezados y filas de artículos en 13 columnas canónicas.
3. Evalúa `EC-001`–`EC-008` separando `issues[]` y `skipped[]`.
4. Devuelve el informe `markdown`, `reportJson` y el resumen `summary`.

## Comandos, herramientas e interfaz

El plugin registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `export_ctl_check` | `R0` (solo lectura) | Lee un registro local JSON/YAML de control de exportaciones y devuelve hallazgos fila por fila |

Consulta detalles completos en [docs/configuration.md](docs/configuration.md).

## Configuración

Opciones principales del plugin:

| Opción | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Ruta del archivo YAML de reglas relativa a la raíz del plugin |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (registradas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista blanca de reglas a ejecutar; vacío ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Tiempo máximo cooperativo en milisegundos |

Más detalles en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: únicamente lee el registro proporcionado; no modifica originales, no escribe en disco, no accede a la red ni invoca modelos externos.
- **Sin listas oficiales de control ni embargos**: no clasifica códigos SA frente a listas legales, no detecta artículos controlados no declarados y no certifica validez de licencias ni legalidad de exportación.
- **Licencias multiartículo**: si una licencia cubre varias filas, `EC-006` señalará el duplicado para revisión manual; añade sufijos de fila o desactiva `EC-006`.
- **Categorías de la organización**: `EC-007` viene con `values` vacío (`skipped`) hasta configurarlo.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC predeterminado de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (ESM puro)
- **Referencia**: Ley de Control de Exportaciones de la República Popular China (en vigor desde el 1 de diciembre de 2020)

## Extensiones y uso avanzado

- **Personalizar valores y categorías**: copia `rules/export-ctl-check.yaml`, ajusta `EC-002` (`conditionValues`) o rellena `EC-007` (`values`) y apúntalo con `rulesFile`.
- **Verificaciones acotadas**: usa `onlyRules` para ejecutar solo reglas clave.
- **Desinstalación**: ejecuta `dsh plugin --profile <name> remove dsh-export-ctl-check`.

## FAQ

**1. ¿Puede este plugin determinar automáticamente si un producto está sujeto a control de exportación?**
No. No incluye listas oficiales de control; únicamente comprueba la completitud interna del registro.

**2. ¿Qué hago si una misma licencia aparece en varias filas y dispara `EC-006`?**
`EC-006` solo avisa para revisión humana; añade sufijos por fila o añade `"EC-006"` a `disabledRules`.

**3. ¿Por qué `EC-007` aparece en `skipped` por defecto?**
Porque su lista `values` viene vacía de fábrica para no imponer una taxonomía y evitar aprobaciones silenciosas.

## Ecosistema e interoperabilidad

Pertenece a la familia de plugins DSH de PerryLink y se complementa con `dsh-customs-doc-check`, `dsh-hs-classify` y `dsh-origin-rvc-check`. Catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`. Bajo licencia [Apache-2.0](LICENSE).
