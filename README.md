**English** · [Русский](README.ru.md)

# rub-words

[![CI](https://github.com/web-frank/rub-words/actions/workflows/ci.yml/badge.svg)](https://github.com/web-frank/rub-words/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Convert monetary amounts and integers into Russian words for invoices, acts, and contracts. Offline, zero runtime dependencies.

<!-- GIF: docs/demo.gif -->

## Install

```sh
npm install rub-words
```

## Example

```ts
import { rubWords, numberWords, plural } from 'rub-words';

rubWords(12345.67);
// "двенадцать тысяч триста сорок пять рублей 67 копеек"

rubWords('1 234,50', { kopecks: 'words', capitalize: true });
// "Одна тысяча двести тридцать четыре рубля пятьдесят копеек"

numberWords(21, { gender: 'f' });
// "двадцать одна"

plural(12, ['рубль', 'рубля', 'рублей']);
// "рублей"
```

## API

| Function | Signature | Description |
| --- | --- | --- |
| `rubWords` | `(amount: number \| bigint \| string, opts?: RubWordsOptions) => string` | Formats a monetary amount in Russian words |
| `numberWords` | `(n: number \| bigint \| string, opts?: NumberWordsOptions) => string` | Converts an integer (up to ±999 999 999 999 999) into Russian words |
| `plural` | `(n: number \| bigint, forms: readonly [string, string, string]) => string` | Picks the Russian plural form for 1 / 2-4 / 5+ |

### `RubWordsOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `kopecks` | `'digits' \| 'words'` | `'digits'` | `'digits'` outputs `67 копеек`; `'words'` outputs `шестьдесят семь копеек` |
| `capitalize` | `boolean` | `false` | Uppercases the first character |
| `currency` | `'RUB' \| 'USD' \| 'EUR' \| 'KZT' \| 'BYN' \| 'UAH'` | `'RUB'` | Currency unit and grammatical gender |

### `NumberWordsOptions`

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `gender` | `'m' \| 'f' \| 'n'` | `'m'` | Grammatical gender for units 1 and 2 (`один/одна/одно`, `два/две/два`) |

### Behavior notes

- **String inputs:** spaces and non-breaking spaces are stripped; both `.` and `,` are accepted as decimal separators (`"1 234,50"`, `"1234.50"`).
- **Rounding:** fractional parts are rounded mathematically (half away from zero: `0.005` → `0.01`, `1.995` → `2.00`) using exact decimal parsing and `BigInt` kopecks to avoid IEEE 754 float drift. Banker's rounding is not used.
- **Negative amounts:** prefixed with `минус ` (`-100.5` → `минус сто рублей 50 копеек`). `-0` and values that round to zero (e.g. `-0.004`) omit the sign.
- **Range:** integer part up to `999 999 999 999 999` (trillions). Out-of-range, `NaN`, `Infinity`, or malformed values throw `RangeError` or `TypeError`.

## What it doesn't do

It does not decline numbers into oblique Russian cases (genitive, dative, instrumental), format VAT lines, convert exchange rates, or support quadrillions and above. It outputs nominative case only.

## Sources

- [Russian Grammar (1980), Academy of Sciences of the USSR — Numerals](https://rusgram.narod.ru/1366-1383.html)
- [All-Russian Classifier of Currencies (OK 014-2000)](https://classifikators.ru/okv)
- [CLDR Plural Rules for Russian (`ru`)](https://www.unicode.org/cldr/charts/45/supplemental/language_plural_rules.html#ru)

## Demo and development

Open [demo/index.html](demo/index.html) directly in a browser; the build script embeds the library so it works offline.

```sh
npm ci
npm run typecheck
npm run build
npm test
```

## License

MIT © 2026 Daniel Raskopin.
