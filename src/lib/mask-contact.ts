/**
 * Маскирование контакта для публичного списка участников.
 */

export function maskPhoneDisplay(normalized: string): string {
  const d = normalized.replace(/\D/g, "");
  if (d.length < 4) return "+7 (***) ***-**-**";
  const tail = d.slice(-2);
  return `+7 (***) ***-**-${tail.padStart(2, "0")}`;
}

export function maskEmailDisplay(email: string): string {
  const [user, domain] = email.toLowerCase().split("@");
  if (!user || !domain) return "***@***";
  const u =
    user.length <= 2
      ? `${user[0] ?? "*"}*`
      : `${user[0]}${"*".repeat(Math.min(4, user.length - 2))}${user[user.length - 1]}`;
  return `${u}@${domain}`;
}
