import type { RegistrationApplication, RingMatch, FightHistory } from "@/types";
import { normalizeClubName } from "@/lib/format-application";
import { haveFoughtBefore } from "@/lib/fight-history";

const MAX_WEIGHT_DIFF_KG = 3;
const MAX_FIGHTS_DIFF = 5;

// Минимальный возраст для участия
const MIN_AGE = 9;
// Максимальный возраст для участия
const MAX_AGE = 50;

export type AgeCategoryId = 
  | "9-10" | "10-11" | "11-12" | "12-13" | "13-14" | "14-15" | "15-16" | "16-17" | "17-18" 
  | "18-19" | "19-20" | "20-21" | "21-22" | "22-23" | "23-24" | "24-25" | "25-26" | "26-27"
  | "27-28" | "28-29" | "29-30" | "30-31" | "31-32" | "32-33" | "33-34" | "34-35" | "35-36"
  | "36-37" | "37-38" | "38-39" | "39-40" | "40-41" | "41-42" | "42-43" | "43-44" | "44-45"
  | "45+";

/** Возрастная категория для отображения; вне диапазонов — null
 * Для возрастов 9-17 лет: категория определяется как "N-(N+1)" где N - возраст бойца
 * Для возрастов 18-45 лет: категория определяется как "N-(N+1)" где N - возраст бойца
 * Для возраста 45+: категория "45+"
 */
export function getAgeCategory(age: number): AgeCategoryId | null {
  if (age < MIN_AGE || age > MAX_AGE) return null;
  
  // Для возрастов 9-44: категория "N-(N+1)"
  if (age >= 9 && age < 45) {
    return `${age}-${age + 1}` as AgeCategoryId;
  }
  
  // Для возраста 45+: категория "45+"
  if (age >= 45) {
    return "45+" as AgeCategoryId;
  }
  
  return null;
}

/**
 * Проверка возможности создания пары по возрастному критерию
 * 
 * Правила:
 * 1. Для возрастов 9-17 лет: разрешены пары только с разницей не более 1 года
 *    (9-9, 9-10, 10-10, 10-11, 11-11, 11-12, ..., 16-16, 16-17, 17-17)
 * 
 * 2. Для людей 18 лет и старше:
 *    - Они могут быть в паре с людьми от 17 лет и старше
 *    - Максимальный возраст партнёра — до 45 лет
 *    - Допускаются любые комбинации в диапазоне 17-45 лет
 */
export function canPairByAge(ageA: number, ageB: number): boolean {
  // Оба должны быть в допустимом диапазоне (9-50)
  if (ageA < MIN_AGE || ageA > MAX_AGE || ageB < MIN_AGE || ageB > MAX_AGE) {
    return false;
  }
  
  // Если оба в диапазоне 9-17 лет: разница не более 1 года
  if (ageA <= 17 && ageB <= 17) {
    return Math.abs(ageA - ageB) <= 1;
  }
  
  // Если обоим 18+ лет: могут pairing с 17 до 45 лет
  if (ageA >= 18 && ageB >= 18) {
    // Оба должны быть в диапазоне 17-45
    return ageA <= 45 && ageB <= 45;
  }
  
  // Смешанные пары (один 17, другой 18+):
  // 17-летний может pairing с 18+ (так как 18+ могут pairing с 17+)
  // Но 18+ должен быть <= 45
  if ((ageA === 17 && ageB >= 18) || (ageB === 17 && ageA >= 18)) {
    const adultAge = ageA >= 18 ? ageA : ageB;
    return adultAge <= 45;
  }
  
  return false;
}

function canPair(
  a: RegistrationApplication,
  b: RegistrationApplication,
  fightHistory?: FightHistory[],
  allowRematches: boolean = false
): boolean {
  // Проверка возраста по новым правилам
  if (!canPairByAge(a.age, b.age)) return false;
  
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
    
    // Считаем заявки с некорректным возрастом
    if (!getAgeCategory(a.age)) {
      invalidAgeCount++;
      continue;
    }

    for (let j = i + 1; j < apps.length; j++) {
      const b = apps[j];
      
      // Считаем заявки с некорректным возрастом
      if (!getAgeCategory(b.age)) {
        continue;
      }
      
      // Проверяем возрастную совместимость
      if (!canPairByAge(a.age, b.age)) {
        continue;
      }
      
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
