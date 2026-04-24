import type { RegistrationApplication } from "@/types";
import { maskEmailDisplay } from "@/lib/mask-contact";

/** Сравнение названий клубов для подбора пар (без учёта регистра и лишних пробелов). */
export function normalizeClubName(club: string): string {
  return club.trim().replace(/\s+/g, " ").toLowerCase();
}

/** Человекочитаемый стаж: годы и месяцы. */
export function formatExperience(app: RegistrationApplication): string {
  const y = app.experienceYears;
  const m = app.experienceMonths;
  const parts: string[] = [];
  if (y > 0) parts.push(`${y} ${pluralYears(y)}`);
  if (m > 0) parts.push(`${m} ${pluralMonths()}`);
  if (parts.length === 0) return "без указания";
  return parts.join(" ");
}

function pluralYears(n: number): string {
  const k = n % 10;
  const kk = n % 100;
  if (kk >= 11 && kk <= 14) return "лет";
  if (k === 1) return "год";
  if (k >= 2 && k <= 4) return "года";
  return "лет";
}

function pluralMonths(): string {
  return "мес.";
}

/** Победы / всего боёв, например 5/5 */
export function formatWinsFights(app: RegistrationApplication): string {
  const w = Math.max(0, app.winsTotal);
  const f = Math.max(0, app.fightsTotal);
  const wins = Math.min(w, f);
  return `${wins}/${f}`;
}

/** Контакт для отображения: телефон не показываем; email — замаскированный. */
export function formatContactForList(app: RegistrationApplication): string | null {
  if (app.contactChannel === "phone") return null;
  return maskEmailDisplay(app.contact);
}
