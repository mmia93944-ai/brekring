/**
 * Валидация email, кода подтверждения и числовых полей анкеты.
 */

const EMAIL_RE =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export function isValidEmail(email: string): boolean {
  const t = email.trim();
  return t.length <= 254 && EMAIL_RE.test(t);
}

/** Код из SMS / email: ровно 6 цифр */
export function isValidVerificationCode(code: string): boolean {
  return /^\d{6}$/.test(code.trim());
}

export function parsePositiveInt(value: string, max: number): number | null {
  const n = Number.parseInt(value, 10);
  if (Number.isNaN(n) || n < 0 || n > max) return null;
  return n;
}
