/**
 * Временное хранилище кодов подтверждения (только в памяти вкладки).
 * В продакшене код выдаёт бэкенд; здесь — демо-имитация SMS/Email.
 */

type Entry = {
  code: string;
  expiresAt: number;
  /** Не раньше этого времени можно запросить повторную отправку */
  resendAvailableAt: number;
};

const store = new Map<string, Entry>();

const RESEND_MS = 60_000;
const TTL_MS = 10 * 60_000;

function makeKey(
  eventId: string,
  channel: "phone" | "email",
  contact: string
): string {
  return `${eventId}|${channel}|${contact.trim().toLowerCase()}`;
}

export type SendCodeResult =
  | { ok: true; cooldownSeconds: number; demoCode: string }
  | { ok: false; error: "cooldown"; waitSeconds: number };

/**
 * Генерирует код и сохраняет. При активном cooldown возвращает ошибку.
 */
export function issueVerificationCode(
  eventId: string,
  channel: "phone" | "email",
  contact: string
): SendCodeResult {
  const key = makeKey(eventId, channel, contact);
  const now = Date.now();
  const prev = store.get(key);
  if (prev && now < prev.resendAvailableAt) {
    return {
      ok: false,
      error: "cooldown",
      waitSeconds: Math.ceil((prev.resendAvailableAt - now) / 1000),
    };
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  store.set(key, {
    code,
    expiresAt: now + TTL_MS,
    resendAvailableAt: now + RESEND_MS,
  });

  return { ok: true, cooldownSeconds: 60, demoCode: code };
}

export function verifyCode(
  eventId: string,
  channel: "phone" | "email",
  contact: string,
  inputCode: string
): boolean {
  const key = makeKey(eventId, channel, contact);
  const entry = store.get(key);
  if (!entry) return false;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return false;
  }
  const ok = entry.code === inputCode.trim();
  if (ok) store.delete(key);
  return ok;
}

/** Сброс сессии кода (например при закрытии модалки) */
export function clearVerification(eventId: string, channel: "phone" | "email", contact: string) {
  store.delete(makeKey(eventId, channel, contact));
}
