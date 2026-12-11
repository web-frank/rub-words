export type Gender = 'm' | 'f' | 'n';
export type CurrencyCode = 'RUB' | 'USD' | 'EUR' | 'KZT' | 'BYN' | 'UAH';
export type KopecksFormat = 'digits' | 'words';
export type PluralForms = readonly [one: string, few: string, many: string];

export interface NumberWordsOptions {
  gender?: Gender;
}

export interface RubWordsOptions {
  kopecks?: KopecksFormat;
  capitalize?: boolean;
  currency?: CurrencyCode;
}

interface CurrencySpec {
  major: PluralForms;
  majorGender: Gender;
  minor: PluralForms;
  minorGender: Gender;
}

const MAX_INTEGER = 999_999_999_999_999n;

const CURRENCIES: Record<CurrencyCode, CurrencySpec> = {
  RUB: {
    major: ['рубль', 'рубля', 'рублей'],
    majorGender: 'm',
    minor: ['копейка', 'копейки', 'копеек'],
    minorGender: 'f',
  },
  USD: {
    major: ['доллар США', 'доллара США', 'долларов США'],
    majorGender: 'm',
    minor: ['цент', 'цента', 'центов'],
    minorGender: 'm',
  },
  EUR: {
    major: ['евро', 'евро', 'евро'],
    majorGender: 'm',
    minor: ['евроцент', 'евроцента', 'евроцентов'],
    minorGender: 'm',
  },
  KZT: {
    major: ['тенге', 'тенге', 'тенге'],
    majorGender: 'm',
    minor: ['тиын', 'тиына', 'тиынов'],
    minorGender: 'm',
  },
  BYN: {
    major: ['белорусский рубль', 'белорусских рубля', 'белорусских рублей'],
    majorGender: 'm',
    minor: ['копейка', 'копейки', 'копеек'],
    minorGender: 'f',
  },
  UAH: {
    major: ['гривна', 'гривны', 'гривен'],
    majorGender: 'f',
    minor: ['копейка', 'копейки', 'копеек'],
    minorGender: 'f',
  },
};

const UNITS_M = ['', 'один', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
const UNITS_F = ['', 'одна', 'две', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];
const UNITS_N = ['', 'одно', 'два', 'три', 'четыре', 'пять', 'шесть', 'семь', 'восемь', 'девять'];

const TEENS = [
  'десять',
  'одиннадцать',
  'двенадцать',
  'тринадцать',
  'четырнадцать',
  'пятнадцать',
  'шестнадцать',
  'семнадцать',
  'восемнадцать',
  'девятнадцать',
];

const TENS = [
  '',
  '',
  'двадцать',
  'тридцать',
  'сорок',
  'пятьдесят',
  'шестьдесят',
  'семьдесят',
  'восемьдесят',
  'девяносто',
];

const HUNDREDS = [
  '',
  'сто',
  'двести',
  'триста',
  'четыреста',
  'пятьсот',
  'шестьсот',
  'семьсот',
  'восемьсот',
  'девятьсот',
];

const SCALES: ReadonlyArray<{ forms: PluralForms; gender: Gender } | null> = [
  null,
  { forms: ['тысяча', 'тысячи', 'тысяч'], gender: 'f' },
  { forms: ['миллион', 'миллиона', 'миллионов'], gender: 'm' },
  { forms: ['миллиард', 'миллиарда', 'миллиардов'], gender: 'm' },
  { forms: ['триллион', 'триллиона', 'триллионов'], gender: 'm' },
];

/**
 * Selects the Russian plural form for an integer:
 * forms[0] for 1, 21, 31...; forms[1] for 2-4, 22-24...; forms[2] for 0, 5-20, 25-30...
 */
export function plural(n: number | bigint, forms: PluralForms): string {
  let abs: bigint;
  if (typeof n === 'bigint') {
    abs = n < 0n ? -n : n;
  } else {
    if (!Number.isFinite(n)) {
      throw new RangeError('Expected a finite number');
    }
    abs = BigInt(Math.abs(Math.trunc(n)));
  }

  const mod100 = Number(abs % 100n);
  if (mod100 >= 11 && mod100 <= 14) {
    return forms[2];
  }
  const mod10 = mod100 % 10;
  if (mod10 === 1) {
    return forms[0];
  }
  if (mod10 >= 2 && mod10 <= 4) {
    return forms[1];
  }
  return forms[2];
}

function tripletToWords(value: number, gender: Gender): string {
  const parts: string[] = [];
  const h = Math.floor(value / 100);
  const rem = value % 100;
  const t = Math.floor(rem / 10);
  const u = rem % 10;

  if (h > 0) {
    parts.push(HUNDREDS[h]);
  }
  if (rem >= 10 && rem <= 19) {
    parts.push(TEENS[rem - 10]);
  } else {
    if (t >= 2) {
      parts.push(TENS[t]);
    }
    if (u > 0) {
      const table = gender === 'f' ? UNITS_F : gender === 'n' ? UNITS_N : UNITS_M;
      parts.push(table[u]);
    }
  }
  return parts.join(' ');
}

function bigintToWords(n: bigint, gender: Gender): string {
  if (n === 0n) {
    return 'ноль';
  }
  const negative = n < 0n;
  let remaining = negative ? -n : n;

  if (remaining > MAX_INTEGER) {
    throw new RangeError(`Value exceeds maximum supported integer (${MAX_INTEGER.toString()})`);
  }

  const parts: string[] = [];
  let scaleIndex = 0;

  while (remaining > 0n) {
    const triplet = Number(remaining % 1000n);
    remaining = remaining / 1000n;

    if (triplet > 0) {
      const scale = SCALES[scaleIndex];
      const tripletGender = scale ? scale.gender : gender;
      const words = tripletToWords(triplet, tripletGender);
      if (scale) {
        parts.unshift(`${words} ${plural(triplet, scale.forms)}`);
      } else {
        parts.unshift(words);
      }
    }
    scaleIndex += 1;
  }

  const body = parts.join(' ');
  return negative ? `минус ${body}` : body;
}

function expandScientific(str: string): string {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?[eE]([+-]?\d+)$/.exec(str);
  if (!match) {
    return str;
  }
  const [, sign, intPart, fracPart = '', expStr] = match;
  const exp = Number(expStr);
  const digits = intPart + fracPart;
  const dotPos = intPart.length + exp;

  if (dotPos <= 0) {
    return `${sign}0.${'0'.repeat(-dotPos)}${digits}`;
  }
  if (dotPos >= digits.length) {
    return `${sign}${digits}${'0'.repeat(dotPos - digits.length)}`;
  }
  return `${sign}${digits.slice(0, dotPos)}.${digits.slice(dotPos)}`;
}

function parseIntegerInput(input: number | bigint | string): bigint {
  if (typeof input === 'bigint') {
    return input;
  }
  if (typeof input === 'number') {
    if (!Number.isFinite(input) || !Number.isInteger(input)) {
      throw new RangeError('Expected a finite integer');
    }
    if (!Number.isSafeInteger(input)) {
      throw new RangeError('Number exceeds safe integer precision; pass a bigint or string');
    }
    return BigInt(input);
  }
  if (typeof input === 'string') {
    const cleaned = input.replace(/\s+/g, '');
    if (!/^[+-]?\d+$/.test(cleaned)) {
      throw new TypeError(`Invalid integer string: "${input}"`);
    }
    return BigInt(cleaned);
  }
  throw new TypeError('Expected a number, bigint, or numeric string');
}

function parseAmountToCents(input: number | bigint | string): { negative: boolean; major: bigint; minor: number } {
  if (typeof input === 'bigint') {
    const negative = input < 0n;
    const major = negative ? -input : input;
    if (major > MAX_INTEGER) {
      throw new RangeError(`Amount exceeds maximum supported integer (${MAX_INTEGER.toString()})`);
    }
    return { negative: major === 0n ? false : negative, major, minor: 0 };
  }

  let raw: string;
  if (typeof input === 'number') {
    if (!Number.isFinite(input)) {
      throw new RangeError('Amount must be a finite number');
    }
    raw = expandScientific(String(input));
  } else if (typeof input === 'string') {
    raw = input.replace(/\s+/g, '').replace(/,/g, '.');
    if (raw.length === 0) {
      throw new TypeError('Amount string is empty');
    }
    if (/[eE]/.test(raw)) {
      throw new TypeError(`Invalid amount string: "${input}"`);
    }
  } else {
    throw new TypeError('Amount must be a number, bigint, or string');
  }

  const match = /^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))$/.exec(raw);
  if (!match) {
    throw new TypeError(`Invalid amount: "${String(input)}"`);
  }

  const sign = match[1];
  const intDigits = match[2] ?? '0';
  const fracDigits = match[3] ?? match[4] ?? '';

  const paddedFrac = (fracDigits + '000').slice(0, 3);
  let cents = BigInt(paddedFrac.slice(0, 2));
  const thirdDigit = Number(paddedFrac[2]);
  // Mathematical rounding (half away from zero), not banker's rounding.
  if (thirdDigit >= 5) {
    cents += 1n;
  }

  const totalCents = BigInt(intDigits) * 100n + cents;
  const major = totalCents / 100n;
  const minor = Number(totalCents % 100n);

  if (major > MAX_INTEGER) {
    throw new RangeError(`Amount exceeds maximum supported integer (${MAX_INTEGER.toString()})`);
  }

  const negative = sign === '-' && totalCents > 0n;
  return { negative, major, minor };
}

/**
 * Converts an integer (up to ±999 999 999 999 999) into Russian words.
 */
export function numberWords(n: number | bigint | string, opts: NumberWordsOptions = {}): string {
  const gender: Gender = opts.gender ?? 'm';
  if (gender !== 'm' && gender !== 'f' && gender !== 'n') {
    throw new TypeError(`Unsupported gender: "${String(gender)}"`);
  }
  const value = parseIntegerInput(n);
  return bigintToWords(value, gender);
}

/**
 * Converts a monetary amount into Russian words with currency units and kopecks/cents.
 */
export function rubWords(amount: number | bigint | string, opts: RubWordsOptions = {}): string {
  const currency: CurrencyCode = opts.currency ?? 'RUB';
  const spec = CURRENCIES[currency];
  if (!spec) {
    throw new TypeError(`Unsupported currency: "${String(currency)}"`);
  }

  const kopecksMode: KopecksFormat = opts.kopecks ?? 'digits';
  if (kopecksMode !== 'digits' && kopecksMode !== 'words') {
    throw new TypeError(`Unsupported kopecks format: "${String(kopecksMode)}"`);
  }

  const { negative, major, minor } = parseAmountToCents(amount);

  const majorWords = bigintToWords(major, spec.majorGender);
  const majorUnit = plural(major, spec.major);
  const minorPart =
    kopecksMode === 'words'
      ? bigintToWords(BigInt(minor), spec.minorGender)
      : String(minor).padStart(2, '0');
  const minorUnit = plural(minor, spec.minor);

  const prefix = negative ? 'минус ' : '';
  const result = `${prefix}${majorWords} ${majorUnit} ${minorPart} ${minorUnit}`;

  if (opts.capitalize) {
    return result.charAt(0).toUpperCase() + result.slice(1);
  }
  return result;
}
