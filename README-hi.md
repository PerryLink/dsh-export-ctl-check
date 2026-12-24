# dsh-export-ctl-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,592** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-export-ctl-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-export-ctl-check` व्यापार अनुपालन और निर्यात-नियंत्रण खाता-बही समीक्षा के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML खाता-बही पढ़ता है और 8 डेटा-संचालित नियम (`EC-001` से `EC-008`) चलाता है।

![dsh-export-ctl-check tool card screenshot](docs/assets/dsh-export-ctl-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-export-ctl-check
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-export-ctl-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

बंडल किया गया नमूना (`samples/quickstart/input/EC-001-unsafe.json`) ऑफ़लाइन चलाएँ:

```bash
node samples/quickstart/run.mjs
```

अपेक्षित सारांश आउटपुट: `export_ctl_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 2`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी खाता-बही पर `export_ctl_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run export_ctl_check on samples/quickstart/input/EC-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **8 लेजर समापन नियम (`EC-001`–`EC-008`)**: अंतिम-उपयोग/अंतिम-उपयोगकर्ता, अंतिम गंतव्य, डुप्लिकेट लाइसेंस संख्या, कस्टम श्रेणी (`EC-007`) और प्लेसहोल्डर जांच के साथ `controlled → licenseNo → licenseAt` सशर्त श्रृंखला लागू करता है।
- **डेटा-संचालित नियम पैक और उद्धरण सुरक्षा**: नियम `rules/export-ctl-check.yaml` में उद्धरण और गंभीरता सीमा (`warn`) सत्यापन के साथ रहते हैं।
- **पारदर्शी `skipped` रिपोर्टिंग**: अनकॉन्फ़िगर नियम (`EC-007`) स्पष्टीकरण के साथ `skipped[]` में दर्ज होते हैं।
- **द्विभाषी हेडर सामान्यीकरण**: मूल हेडर सुरक्षित रखते हुए 13 मानक कॉलम मैप करता है।

## यह कैसे काम करता है

![dsh-export-ctl-check workflow diagram](docs/assets/dsh-export-ctl-check-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से खाता-बही लोड करता है।
2. 13 मानक कॉलम में हेडर और आइटम फ़ील्ड सामान्यीकृत करता है।
3. `EC-001`–`EC-008` का मूल्यांकन करता है और `issues[]` व `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `export_ctl_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML निर्यात-नियंत्रण खाता-बही पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर और नियम विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/export-ctl-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय विकल्पों (`conditionValues`, `values`, `terms`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: मूल फ़ाइलों को नहीं बदलता, डिस्क पर नहीं लिखता, नेटवर्क कॉल नहीं करता।
- **कोई अंतर्निहित नियंत्रण सूची नहीं**: HS कोड को वैधानिक नियंत्रण सूची से मैप नहीं करता और न ही लाइसेंस वैधता सत्यापित करता है।
- **बहु-आइटम लाइसेंस**: एक ही लाइसेंस कई पंक्तियों पर होने पर `EC-006` मानव पुष्टि के लिए चिह्नित करेगा।
- **संगठन-परिभाषित श्रेणियाँ**: कॉन्फ़िगर होने तक `EC-007` खाली `values` के साथ `skipped` रिपोर्ट करता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ आधार**: *पीपुल्स रिपब्लिक ऑफ चाइना का निर्यात नियंत्रण कानून* (1 दिसंबर 2020 से प्रभावी)

## विस्तार और उन्नत उपयोग

- **कस्टम नियंत्रित मान और श्रेणियाँ**: `rules/export-ctl-check.yaml` कॉपी करें और `rulesFile` इंगित करें।
- **सीमित जांच**: विशिष्ट नियम चलाने के लिए `onlyRules` का उपयोग करें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-export-ctl-check` चलाएँ।

## सामान्य प्रश्न

**1. क्या यह प्लगइन वर्गीकृत कर सकता है कि कोई उत्पाद निर्यात-नियंत्रित है?**  
नहीं। इसमें वैधानिक नियंत्रण सूचियाँ शामिल नहीं हैं।

**2. `EC-006` ने कई आइटम पर साझा लाइसेंस को क्यों चिह्नित किया?**  
यह मानव समीक्षा के लिए डुप्लिकेट लाइसेंस संख्याओं को चिह्नित करता है।

**3. `EC-007` डिफ़ॉल्ट रूप से `skipped` में क्यों है?**  
क्योंकि इसमें कोई श्रेणी वर्गीकरण थोपा नहीं गया है; सक्षम करने के लिए `values` भरें।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-customs-doc-check`, `dsh-hs-classify` और `dsh-origin-rvc-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
