[English](README.md) · **Русский**

# rub-words

[![CI](https://github.com/web-frank/rub-words/actions/workflows/ci.yml/badge.svg)](https://github.com/web-frank/rub-words/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Сумма прописью для счетов, актов и договоров РФ. Офлайн, ноль runtime-зависимостей.

<!-- GIF: docs/demo.gif -->

## Установка

```sh
npm install rub-words
```

## Пример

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

| Функция | Сигнатура | Описание |
| --- | --- | --- |
| `rubWords` | `(amount: number \| bigint \| string, opts?: RubWordsOptions) => string` | Преобразует денежную сумму в строку прописью |
| `numberWords` | `(n: number \| bigint \| string, opts?: NumberWordsOptions) => string` | Преобразует целое число (до ±999 999 999 999 999) в слова |
| `plural` | `(n: number \| bigint, forms: readonly [string, string, string]) => string` | Выбирает форму существительного для 1 / 2-4 / 5+ |

### `RubWordsOptions`

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `kopecks` | `'digits' \| 'words'` | `'digits'` | `'digits'` даёт `67 копеек`; `'words'` даёт `шестьдесят семь копеек` |
| `capitalize` | `boolean` | `false` | Делает первую букву заглавной |
| `currency` | `'RUB' \| 'USD' \| 'EUR' \| 'KZT' \| 'BYN' \| 'UAH'` | `'RUB'` | Валюта, её род и склонение |

### `NumberWordsOptions`

| Опция | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `gender` | `'m' \| 'f' \| 'n'` | `'m'` | Род для единиц 1 и 2 (`один/одна/одно`, `два/две/два`) |

### Особенности поведения

- **Строки:** пробелы и неразрывные пробелы удаляются, принимаются точка и запятая (`"1 234,50"`, `"1234.50"`).
- **Округление:** копейки округляются математически (половина от нуля: `0.005` → `0.01`, `1.995` → `2.00`), разбор идёт по десятичным цифрам в `BigInt` без ошибок float. Банковское округление не используется.
- **Отрицательные суммы:** добавляется префикс `минус ` (`-100.5` → `минус сто рублей 50 копеек`). Для `-0` и значений, округляемых к нулю (`-0.004`), знак опускается.
- **Диапазон:** целая часть до `999 999 999 999 999` (триллионы). Некорректные значения, `NaN`, `Infinity` и выход за диапазон бросают `RangeError` или `TypeError`.

## Чего это не делает

Библиотека не склоняет суммы по косвенным падежам (родительный, дательный, творительный), не рассчитывает НДС, не конвертирует валюты и не поддерживает квадриллионы и выше. Вывод всегда в именительном падеже.

## Источники

- [Русская грамматика (1980), АН СССР — Имя числительное](https://rusgram.narod.ru/1366-1383.html)
- [Общероссийский классификатор валют (ОК 014-2000)](https://classifikators.ru/okv)
- [CLDR Plural Rules для русского языка (`ru`)](https://www.unicode.org/cldr/charts/45/supplemental/language_plural_rules.html#ru)

## Демо и разработка

Откройте [demo/index.html](demo/index.html) напрямую в браузере — скрипт сборки встраивает библиотеку, страница работает офлайн.

```sh
npm ci
npm run typecheck
npm run build
npm test
```

## Лицензия

MIT © 2026 Daniel Raskopin.
