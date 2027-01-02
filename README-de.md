# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Rein lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-export-ctl-check` ist ein rein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness (DSH) zur Prüfung von Exportkontroll-Registern. Es liest JSON- oder YAML-Register und wendet 8 datengetriebene Regeln (`EC-001`–`EC-008`) an, die Kontrollstatus, Ausfuhrgenehmigungsnummer, Ausstellungsdatum, Endverwendung/Endverwender, Endbestimmung, doppelte Genehmigungsnummern, organisationsspezifische Kategorien und Platzhalter zeilen- und spaltengenau prüfen.

![dsh-export-ctl-check Tool-Karte](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Schnellstart

### 1. Plugin installieren

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### Erster Beispiel-Prompt

> Führe diese Prüfung mit dem mitgelieferten Beispiel aus und nenne mir die Anzahl der Befunde sowie deren Schweregrade.

*(Mitgeliefertes Beispiel: `samples/quickstart/input/EC-001-unsafe.json`)*

### 2. Offline-Schnellprüfung ausführen

```bash
node samples/quickstart/run.mjs
```

Erwartete Ausgabe: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Schnellstart-Screenshot](docs/assets/quickstart.png)

### 3. In einer DSH-Sitzung aufrufen

```text
Führe export_ctl_check für samples/quickstart/input/EC-001-unsafe.json aus.
```

## Kernfunktionen

- **8 Register-Vollständigkeitsregeln (`EC-001`–`EC-008`)**: prüft die Bedingungskette `controlled → licenseNo → licenseAt` sowie Endverwendung/Endverwender, Endbestimmung, Genehmigungsnummern-Eindeutigkeit, eigene Kategorien (`EC-007`) und Platzhalter.
- **Datengetriebenes Regelpaket**: Regeln liegen in `rules/export-ctl-check.yaml` inklusive Ladezeitprüfung für Zitate und Schweregradobergrenzen (`derived-from-principle` maximal `warn`).
- **Transparentes `skipped[]`-Protokoll**: unkonfigurierte Regeln (`EC-007`) oder fehlende Pflichtspalten werden begründet in `skipped[]` ausgegeben.
- **Zweisprachige Spaltennormalisierung**: ordnet 13 kanonische Spalten zu und behält Originalüberschriften im Bericht bei.

## Funktionsweise

![dsh-export-ctl-check Prüfablauf](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Lädt das JSON-/YAML-Register schreibgeschützt aus `file` oder Inline-Text `material`.
2. Normalisiert Kopf- und Positionsfelder auf 13 kanonische Spalten.
3. Wertet `EC-001`–`EC-008` aus und trennt `issues[]` von `skipped[]`.
4. Gibt `markdown`-Bericht, `reportJson` und `summary`-Zähler zurück.

## Befehle, Tools & Oberfläche

Das Plugin registriert 1 schreibgeschütztes (`R0`) Tool in DeepSeek Harness:

| Tool-Name | Berechtigungsstufe | Zweck |
| --- | --- | --- |
| `export_ctl_check` | `R0` (nur lesend) | Liest ein lokales JSON-/YAML-Exportkontrollregister und meldet zeilenweise Abweichungen |

Alle Parameter und Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Wichtige Konfigurationsoptionen:

| Option | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Pfad zur YAML-Regeldatei relativ zum Plugin-Stammverzeichnis |
| `disabledRules` | `string[]` | `[]` | Zu deaktivierende Regel-IDs (werden unter `skipped` aufgeführt) |
| `onlyRules` | `string[]` | `[]` | Positivliste auszuführender Regel-IDs; leer führt alle aus |
| `skipNotes` | `string` | `""` | Optionaler Hinweis für jeden `skipped`-Eintrag |
| `timeoutMs` | `number` | `120000` | Kooperatives Zeitbudget in Millisekunden |

Details siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Nur lesend & offline**: liest nur übergebene Daten; keine Schreibzugriffe, kein Netzwerk, keine externen Modelle.
- **Keine amtlichen Kontroll- oder Embargolisten**: ordnet keine HS-Codes gesetzlichen Güterlisten zu, erkennt keine nicht deklarierten Kontrollgüter und prüft weder Gültigkeit von Genehmigungen noch Rechtmäßigkeit der Ausfuhr.
- **Sammelgenehmigungen**: deckt eine Genehmigung mehrere Zeilen ab, meldet `EC-006` Duplikate zur manuellen Prüfung; Zeilen unterscheiden oder `EC-006` deaktivieren.
- **Organisationskategorien**: `EC-007` wird mit leerer `values`-Liste (`skipped`) ausgeliefert, bis eigene Werte gepflegt werden.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1` (reines ESM)
- **Referenzbasis**: Exportkontrollgesetz der Volksrepublik China (in Kraft seit 1. Dezember 2020)

## Erweiterung & Fortgeschrittenes

- **Eigene Werte & Kategorien**: `rules/export-ctl-check.yaml` kopieren, `EC-002` (`conditionValues`) oder `EC-007` (`values`) pflegen und über `rulesFile` einbinden.
- **Fokussierte Prüfung**: mit `onlyRules` gezielt Kernregeln ausführen.
- **Deinstallation**: `dsh plugin --profile <name> remove dsh-export-ctl-check` ausführen.

## FAQ

**1. Kann das Plugin automatisch einstufen, ob ein Produkt der Exportkontrolle unterliegt?**
Nein. Es enthält keine gesetzlichen Güterlisten und prüft ausschließlich die interne Vollständigkeit des Registers.

**2. Warum meldet `EC-006` eine Genehmigung, die für mehrere Positionen gilt?**
`EC-006` markiert doppelte Nummern zur manuellen Prüfung; fügen Sie Zeilensuffixe hinzu oder deaktivieren Sie `EC-006` per `disabledRules`.

**3. Warum steht `EC-007` standardmäßig in `skipped`?**
Weil `values` ab Werk leer ist, damit ohne hinterlegte Organisationskategorien keine stille Freigabe erfolgt.

## Ökosystem & Interoperabilität

Gehört zur PerryLink-DSH-Plugin-Familie und ergänzt `dsh-customs-doc-check`, `dsh-hs-classify` und `dsh-origin-rvc-check`. Gesamtkatalog siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` führt `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` und `check:lockfile` aus. Lizenziert unter [Apache-2.0](LICENSE).
