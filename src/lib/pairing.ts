import type { RegistrationApplication, RingMatch, FightHistory } from "@/types";
import { normalizeClubName } from "@/lib/format-application";
import { haveFoughtBefore } from "@/lib/fight-history";

const MAX_WEIGHT_DIFF_KG = 3;
const MAX_FIGHTS_DIFF = 5;

export type AgeCategoryId = "9-10" | "10-11" | "11-12" | "12-13" | "13-14" | "14-15" | "15-16" | "16-17" | "17-18" | "18+";

/** Возрастная категория для подбора пар; вне диапазонов — null
 * Категории с тонкой детализацией для точного соответствия:
 * 9-10, 10-11, 11-12, 12-13, 13-14, 14-15, 15-16, 16-17, 17-18, 18+
 */
export function getAgeCategory(age: number): AgeCategoryId | null {
  if (age >= 9 && age < 11) return "9-10";
  if (age >= 10 && age < 12) return "10-11";
  if (age >= 11 && age < 13) return "11-12";
  if (age >= 12 && age < 14) return "12-13";
  if (age >= 13 && age < 15) return "13-14";
  if (age >= 14 && age < 16) return "14-15";
  if (age >= 15 && age < 17) return "15-16";
  if (age >= 16 && age < 18) return "16-17";
  if (age >= 17 && age < 19) return "17-18";
  if (age >= 18 && age <= 50) return "18+";
  return null;
}

function canPair(
  a: RegistrationApplication,
  b: RegistrationApplication,
  fightHistory?: FightHistory[],
  allowRematches: boolean = false
): boolean {
  const catA = getAgeCategory(a.age);
  const catB = getAgeCategory(b.age);
  if (!catA || !catB || catA !== catB) return false;
  /** В паре должны быть разные клубы (после нормализации названия). */
  if (normalizeClubName(a.club) === normalizeClubName(b.club)) return false;
  if (normalizeClubName(a.club).length === 0 || normalizeClubName(b.club).length === 0) {
    return false;
  }
  const w = Math.abs(a.weightKg - b.weightKg);
  if (w > MAX_WEIGHT_DIFF_KG) return false;
  const f = Math.abs(a.fightsTotal - b.fightsTotal);
  if (f > MAX_FIGHTS_DIFF) return false;
  
  // Проверка истории боёв (если передана и ремаячи запрещены)
  if (!allowRematches && fightHistory) {
    if (haveFoughtBefore(a.id, b.id, fightHistory)) return false;
  }
  
  return true;
}

function newMatchId() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Стратегия приоритизации при подборе пар
 */
export type PairingStrategy = "weight" | "experience" | "balanced";

/**
 * Вычислить "расстояние" между двумя бойцами для сортировки
 */
function getPairingScore(
  a: RegistrationApplication,
  b: RegistrationApplication,
  strategy: PairingStrategy = "weight"
): number {
  const weightDiff = Math.abs(a.weightKg - b.weightKg);
  const fightsDiff = Math.abs(a.fightsTotal - b.fightsTotal);
  
  switch (strategy) {
    case "weight":
      // Приоритет: минимальная разница в весе
      return weightDiff * 2 + fightsDiff * 0.5;
    case "experience":
      // Приоритет: минимальная разница в опыте
      return fightsDiff * 2 + weightDiff * 0.5;
    case "balanced":
      // Сбалансированный подход
      return weightDiff + fightsDiff;
    default:
      return weightDiff;
  }
}

/**
 * Автоподбор пар по заявкам с расширенными опциями:
 * - Одна возрастная категория
 * - Разные клубы (после нормализации)
 * - |вес| ≤ 3 кг
 * - |бои| ≤ 5
 * - Опционально: проверка истории боёв (предотвращение ремачей)
 */
export function autoPairApplications(
  applications: RegistrationApplication[],
  eventId: string,
  fightHistory?: FightHistory[],
  allowRematches: boolean = false,
  strategy: PairingStrategy = "weight"
): RingMatch[] {
  const pool = [...applications].filter((a) => a.eventId === eventId && getAgeCategory(a.age));
  const out: RingMatch[] = [];
  let order = 1;

  while (pool.length >= 2) {
    let bestI = -1;
    let bestJ = -1;
    let bestScore = Infinity;

    for (let i = 0; i < pool.length; i++) {
      for (let j = i + 1; j < pool.length; j++) {
        const a = pool[i];
        const b = pool[j];
        if (!canPair(a, b, fightHistory, allowRematches)) continue;
        const score = getPairingScore(a, b, strategy);
        if (score < bestScore) {
          bestScore = score;
          bestI = i;
          bestJ = j;
        }
      }
    }

    if (bestI < 0 || bestJ < 0) break;

    const red = pool[bestI];
    const blue = pool[bestJ];
    const hi = Math.max(bestI, bestJ);
    const lo = Math.min(bestI, bestJ);
    pool.splice(hi, 1);
    pool.splice(lo, 1);

    out.push({
      id: newMatchId(),
      eventId,
      order: order++,
      red: { fullName: red.fullName, club: red.club },
      blue: { fullName: blue.fullName, club: blue.club },
      result: null,
      redApplicationId: red.id,
      blueApplicationId: blue.id,
    });
  }

  return out;
}

/**
 * Диагностика: почему не подобрались пары
 * Возвращает анализ отклоненных пар с причинами
 */
export function diagnosePairing(
  applications: RegistrationApplication[],
  eventId: string
): { 
  validCount: number;
  invalidAgeCount: number;
  sameClubes: number;
  weightDiffTooLarge: number;
  fightsDiffTooLarge: number;
} {
  const apps = applications.filter((a) => a.eventId === eventId);
  
  let validCount = 0;
  let invalidAgeCount = 0;
  let sameClubes = 0;
  let weightDiffTooLarge = 0;
  let fightsDiffTooLarge = 0;

  // Проверим все пары
  for (let i = 0; i < apps.length; i++) {
    const a = apps[i];
    const catA = getAgeCategory(a.age);
    
    if (!catA) {
      invalidAgeCount++;
      continue;
    }

    for (let j = i + 1; j < apps.length; j++) {
      const b = apps[j];
      const catB = getAgeCategory(b.age);
      
      if (!catB || catA !== catB) continue;
      
      if (normalizeClubName(a.club) === normalizeClubName(b.club)) {
        sameClubes++;
        continue;
      }

      const w = Math.abs(a.weightKg - b.weightKg);
      if (w > MAX_WEIGHT_DIFF_KG) {
        weightDiffTooLarge++;
        continue;
      }

      const f = Math.abs(a.fightsTotal - b.fightsTotal);
      if (f > MAX_FIGHTS_DIFF) {
        fightsDiffTooLarge++;
        continue;
      }

      validCount++;
    }
  }

  return { validCount, invalidAgeCount, sameClubes, weightDiffTooLarge, fightsDiffTooLarge };
}
