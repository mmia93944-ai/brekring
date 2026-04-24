/**
 * Маска российского мобильного: +7 (9__) ___-__-__
 * Внутри компонентов храним 10 национальных цифр (начинаются с 9).
 */

export function digitsOnly(s: string): string {
  return s.replace(/\D/g, "");
}

/**
 * Из произвольного ввода извлекает до 10 национальных цифр после +7.
 */
export function extractNationalDigits(input: string): string {
  let d = digitsOnly(input);
  if (d.startsWith("8")) d = "7" + d.slice(1);
  if (d.startsWith("7")) d = d.slice(1);
  return d.slice(0, 10);
}

/**
 * Отображение в поле ввода.
 */
export function formatPhoneMaskFromNationalDigits(national: string): string {
  const d = national.slice(0, 10);
  if (d.length === 0) return "+7 ";
  let s = "+7 (";
  s += d.slice(0, 3);
  if (d.length <= 3) {
    return d.length === 3 ? s + ") " : s;
  }
  s += ") " + d.slice(3, 6);
  if (d.length <= 6) return s;
  s += "-" + d.slice(6, 8);
  if (d.length <= 8) return s;
  s += "-" + d.slice(8, 10);
  return s;
}

/** Готовый нормализованный номер для API / ключа или null */
export function normalizeRuPhone(national10: string): string | null {
  const d = national10.replace(/\D/g, "").slice(0, 10);
  if (d.length !== 10 || d[0] !== "9") return null;
  return `+7${d}`;
}

export function isCompleteRuPhone(national10: string): boolean {
  return /^9\d{9}$/.test(national10.replace(/\D/g, "").slice(0, 10));
}
