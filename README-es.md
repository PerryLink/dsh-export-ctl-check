# dsh-export-ctl-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Complemento local de solo lectura sin conexión
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,592** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-export-ctl-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-export-ctl-check` es un complemento verificador de solo lectura y sin conexión para DeepSeek Harness (DSH) diseñado para cumplimiento comercial y revisión de registros de control de exportaciones. Lee un registro JSON o YAML (encabezado de exportador + una fila por artículo) y ejecuta 8 reglas basadas en datos (`EC-001` a `EC-008`) que verifican declaraciones de estado controlado, números de licencia de exportación, fechas de emisión, uso final/usuario final, destinos finales, licencias duplicadas, categorías definidas por la organización y marcadores de plantilla.

![dsh-export-ctl-check tool card screenshot](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Inicio rápido

### 1. Instalar el complemento

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

O instálelo desde el canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-export-ctl-check
```

### 2. Ejecutar la verificación rápida sin conexión

Ejecute el ejemplo incluido (`samples/quickstart/input/EC-001-unsafe.json`) sin conexión:

```bash
node samples/quickstart/run.mjs
```

Salida esperada: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invocar dentro de una sesión DSH

Pida a DeepSeek Harness que ejecute `export_ctl_check` en su registro:

```text
Run export_ctl_check on samples/quickstart/input/EC-001-unsafe.json.
```

## Capacidades principales

- **8 reglas de cierre de registro (`EC-001`–`EC-008`)**: Aplica la cadena condicional `controlled → licenseNo → licenseAt` junto con uso final/usuario final, destino final, número de licencia duplicado, categoría personalizada (`EC-007`) y marcadores de posición.
- **Paquete de reglas basado en datos y control de citas**: Guarda las reglas en `rules/export-ctl-check.yaml` con validación de citas y límites de severidad (`derived-from-principle` limitado a `warn`).
- **Contabilidad transparente de omitidos**: Las reglas no configuradas (`EC-007`) o las filas sin columnas previas se registran en `skipped[]` con explicaciones.
- **Normalización bilingüe de encabezados**: Mapea 13 columnas canónicas sin distinguir mayúsculas ni puntuación, conservando los encabezados originales.

## Cómo funciona

![dsh-export-ctl-check workflow diagram](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Carga el registro JSON o YAML desde `file` o `material` en línea sin modificar los archivos de origen.
2. Normaliza los campos de encabezado y fila en 13 columnas canónicas conservando etiquetas originales.
3. Evalúa `EC-001`–`EC-008` (incluida la cadena `controlled → licenseNo → licenseAt`), separando `issues[]` y `skipped[]`.
4. Devuelve un informe `markdown` estructurado, `reportJson` y recuentos `summary`.

## Comandos, herramientas e interfaz

El complemento registra 1 herramienta de solo lectura (`R0`) en DeepSeek Harness:

| Herramienta | Nivel de permiso | Propósito |
| --- | --- | --- |
| `export_ctl_check` | `R0` (solo lectura) | Lee un registro local JSON/YAML de control de exportaciones y devuelve hallazgos por fila y recuentos |

Para parámetros completos, mapeo de campos y opciones de reglas, consulte [docs/configuration.md](docs/configuration.md).

## Configuración

Las principales opciones de configuración del complemento se resumen a continuación:

| Clave | Tipo | Predeterminado | Descripción |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Ruta al paquete de reglas YAML relativa a la raíz del complemento |
| `disabledRules` | `string[]` | `[]` | IDs de reglas a desactivar (incluidas en `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista permitida de IDs de reglas; vacía ejecuta todas |
| `skipNotes` | `string` | `""` | Nota opcional añadida a cada motivo en `skipped` |
| `timeoutMs` | `number` | `120000` | Presupuesto de tiempo de espera cooperativo en milisegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opciones por regla (`conditionValues`, `values`, `terms`).

## Límites de seguridad, permisos y limitaciones conocidas

- **Solo lectura y sin conexión**: Solo lee entradas proporcionadas; nunca modifica originales, escribe en disco, accede a la red ni llama a modelos externos.
- **Sin listas de control ni registros de embargo integrados**: No asigna códigos HS ni especificaciones técnicas a listas legales de control ni verifica la validez oficial de una licencia.
- **Licencias multiartículo**: Si una licencia cubre varias filas, `EC-006` lo señalará para confirmación manual; diferencie las filas o desactive `EC-006` si corresponde.
- **Categorías definidas por la organización**: `EC-007` viene con `values` vacío (`skipped`) hasta configurarse.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (ESM puro)
- **Base de referencia**: *Ley de Control de Exportaciones de la República Popular China* (vigente desde el 1 de diciembre de 2020)

## Extensiones y uso avanzado

- **Personalizar valores controlados y categorías**: Copie `rules/export-ctl-check.yaml`, ajuste `EC-002` `conditionValues` o rellene `EC-007` `values`, y apunte `rulesFile`.
- **Verificaciones acotadas**: Use `onlyRules` para ejecutar reglas específicas (p. ej., `[EC-001, EC-002, EC-003]`).
- **Desinstalación**: Ejecute `dsh plugin --profile <name> remove dsh-export-ctl-check`.

## Preguntas frecuentes

**1. ¿Puede este complemento clasificar si un producto está sujeto a control de exportaciones?**  
No. No incluye listas de control oficiales y solo verifica la consistencia interna del registro.

**2. ¿Por qué `EC-006` marcó una licencia compartida entre varios artículos?**  
`EC-006` señala números de licencia duplicados para revisión humana; si es intencional, agregue sufijos de fila o desactive `EC-006`.

**3. ¿Por qué `EC-007` aparece en `skipped` de forma predeterminada?**  
Viene con `values` vacío para no imponer una taxonomía de categorías; rellene `values` para habilitarlo.

## Ecosistema e interoperabilidad

Pertenece a la familia de complementos DSH de PerryLink y se combina con `dsh-customs-doc-check`, `dsh-hs-classify` y `dsh-origin-rvc-check`. Explore los 99 complementos en [docs/family.md](docs/family.md).

## Desarrollo y licencia

### Desarrollo local y verificación

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` ejecuta `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` y `check:lockfile`.

### Licencia

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
