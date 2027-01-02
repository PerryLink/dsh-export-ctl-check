# dsh-export-ctl-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local en lecture seule et hors ligne
<!-- /automd:compat -->

## Présentation

`dsh-export-ctl-check` est un plugin DeepSeek Harness (DSH) local, hors ligne et en lecture seule destiné aux équipes de conformité douanière et de contrôle des exportations. Il lit un registre JSON ou YAML d'articles soumis à contrôle et exécute 8 règles (`EC-001` à `EC-008`) vérifiant le statut contrôlé, le numéro et la date de licence, l'usage/utilisateur final, la destination finale, les doublons de licence, les catégories internes et les placeholders résiduels ligne par ligne.

![Carte d'outil dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## Démarrage rapide

### 1. Installer le plugin

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

### Première requête à essayer

> Exécute cette vérification sur l'échantillon inclus et indique-moi combien d'écarts sont détectés ainsi que leur gravité.

*(Échantillon inclus : `samples/quickstart/input/EC-001-unsafe.json`)*

### 2. Vérification rapide hors ligne

```bash
node samples/quickstart/run.mjs
```

Sortie attendue : `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Capture d'exécution rapide](docs/assets/quickstart.png)

### 3. Appeler dans une session DSH

```text
Lance export_ctl_check sur samples/quickstart/input/EC-001-unsafe.json.
```

## Fonctionnalités clés

- **8 règles de cohérence du registre (`EC-001`–`EC-008`)** : chaîne conditionnelle `controlled → licenseNo → licenseAt`, usage/utilisateur final, destination finale, unicité de licence, catégorie personnalisée (`EC-007`) et placeholders.
- **Pack de règles piloté par les données** : règles stockées dans `rules/export-ctl-check.yaml` avec contrôle des citations et plafonds de gravité (`derived-from-principle` plafonné à `warn`).
- **Transparence des règles ignorées** : règles non configurées (`EC-007`) ou colonnes prérequises absentes sont signalées dans `skipped[]` avec motif.
- **Normalisation bilingue des en-têtes** : associe 13 colonnes canoniques tout en conservant les libellés d'origine dans le rapport.

## Fonctionnement

![Diagramme de flux dsh-export-ctl-check](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. Charge en lecture seule le registre JSON/YAML depuis `file` ou le texte `material`.
2. Normalise les en-têtes et lignes d'articles vers 13 colonnes canoniques.
3. Évalue `EC-001`–`EC-008`, en séparant `issues[]` et `skipped[]`.
4. Retourne le rapport `markdown`, `reportJson` et le récapitulatif `summary`.

## Commandes, outils et interface

Le plugin enregistre 1 outil en lecture seule (`R0`) dans DeepSeek Harness :

| Outil | Niveau de permission | Rôle principal |
| --- | --- | --- |
| `export_ctl_check` | `R0` (lecture seule) | Lit un registre JSON/YAML local de contrôle des exportations et retourne les écarts ligne par ligne |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres et règles.

## Configuration

Principales options de configuration :

| Option | Type | Défaut | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | Chemin du pack YAML de règles relatif à la racine du plugin |
| `disabledRules` | `string[]` | `[]` | IDs des règles à désactiver (rapportées dans `skipped`) |
| `onlyRules` | `string[]` | `[]` | Liste blanche des règles à exécuter ; vide exécute tout |
| `skipNotes` | `string` | `""` | Note ajoutée à chaque motif dans `skipped` |
| `timeoutMs` | `number` | `120000` | Budget de délai coopératif en millisecondes |

Détails complémentaires dans [docs/configuration.md](docs/configuration.md).

## Sécurité, permissions et limites connues

- **Lecture seule et hors ligne** : lit uniquement le registre fourni ; aucune écriture disque, aucun accès réseau, aucun appel de modèle externe.
- **Aucune liste officielle de contrôle ou d'embargo intégrée** : ne classe pas les codes SH selon les listes légales, ne détecte pas les biens contrôlés non déclarés et ne statue pas sur la validité des licences ou la légalité d'exportation.
- **Licences multi-articles** : si une licence couvre plusieurs lignes, `EC-006` signale le doublon pour vérification humaine ; ajoutez un suffixe de ligne ou désactivez `EC-006`.
- **Catégories internes** : `EC-007` est livré avec `values` vide (`skipped`) jusqu'à configuration.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1` (ESM pur)
- **Référence** : Loi sur le contrôle des exportations de la République populaire de Chine (en vigueur depuis le 1er décembre 2020)

## Extensions et usage avancé

- **Personnaliser valeurs et catégories** : copiez `rules/export-ctl-check.yaml`, ajustez `EC-002` (`conditionValues`) ou renseignez `EC-007` (`values`), puis indiquez le chemin via `rulesFile`.
- **Contrôles ciblés** : utilisez `onlyRules` pour exécuter les règles prioritaires.
- **Désinstallation** : exécutez `dsh plugin --profile <name> remove dsh-export-ctl-check`.

## FAQ

**1. Le plugin peut-il classer automatiquement si un produit est soumis au contrôle des exportations ?**
Non. Il n'intègre pas de listes réglementaires et vérifie uniquement la complétude interne du registre.

**2. Pourquoi `EC-006` signale-t-il une licence partagée sur plusieurs lignes ?**
`EC-006` signale les doublons pour révision humaine ; ajoutez un suffixe de ligne ou ajoutez `"EC-006"` dans `disabledRules`.

**3. Pourquoi `EC-007` apparaît-il par défaut dans `skipped` ?**
Sa liste `values` est vide par défaut afin d'éviter toute validation silencieuse avant configuration de vos catégories internes.

## Écosystème et interopérabilité

Membre de la famille de plugins DSH PerryLink, il complète `dsh-customs-doc-check`, `dsh-hs-classify` et `dsh-origin-rvc-check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` exécute `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` et `check:lockfile`. Sous licence [Apache-2.0](LICENSE).
