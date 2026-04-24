import type { RegistrationApplication, RingMatch, FightHistory } from "@/types";
import { getAgeCategory } from "@/lib/pairing";
import { normalizeClubName } from "@/lib/format-application";

export interface PairingValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface PairingQuality {
  averageWeightDiff: number;
  averageFightsDiff: number;
  unmatchedApplications: number;
  pairingRatio: number; // процент сформированных пар от всех участников
}

/**
 * Проверить, соответствует ли пара всем правилам подбора
 */
export function validatePairingPair(
  red: RegistrationApplication,
  blue: RegistrationApplication
): PairingValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Проверка возрастной категории
  const redCat = getAgeCategory(red.age);
  const blueCat = getAgeCategory(blue.age);

  if (!redCat || !blueCat) {
    errors.push("Один или оба бойца вне допустимых возрастных категорий (9-50 лет)");
  } else if (redCat !== blueCat) {
    errors.push(
      `Разные возрастные категории: ${red.fullName} (${redCat}), ${blue.fullName} (${blueCat})`
    );
  }

  // Проверка клубов
  const redClub = normalizeClubName(red.club);
  const blueClub = normalizeClubName(blue.club);

  if (redClub === blueClub) {
    errors.push(`Оба участника из одного клуба: ${red.club}`);
  }

  if (!redClub || !blueClub) {
    errors.push("Один или оба участника имеют пустое имя клуба");
  }

  // Проверка веса
  const weightDiff = Math.abs(red.weightKg - blue.weightKg);
  if (weightDiff > 3) {
    errors.push(
      `Разница в весе ${weightDiff} кг (макс 3 кг): ${red.fullName} (${red.weightKg} кг), ${blue.fullName} (${blue.weightKg} кг)`
    );
  } else if (weightDiff > 2) {
    warnings.push(`Большая разница в весе: ${weightDiff} кг`);
  }

  // Проверка опыта
  const fightsDiff = Math.abs(red.fightsTotal - blue.fightsTotal);
  if (fightsDiff > 5) {
    errors.push(
      `Разница в количестве боёв ${fightsDiff} (макс 5): ${red.fullName} (${red.fightsTotal}), ${blue.fullName} (${blue.fightsTotal})`
    );
  } else if (fightsDiff > 3) {
    warnings.push(`Значительная разница в опыте: ${fightsDiff} боёв`);
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Оценить качество подбора пар
 */
export function assessPairingQuality(
  applications: RegistrationApplication[],
  matches: RingMatch[]
): PairingQuality {
  if (matches.length === 0) {
    return {
      averageWeightDiff: 0,
      averageFightsDiff: 0,
      unmatchedApplications: applications.length,
      pairingRatio: 0,
    };
  }

  let totalWeightDiff = 0;
  let totalFightsDiff = 0;

  matches.forEach((match) => {
    const appMap = new Map(applications.map((a) => [a.id, a]));

    if (match.redApplicationId && match.blueApplicationId) {
      const red = appMap.get(match.redApplicationId);
      const blue = appMap.get(match.blueApplicationId);

      if (red && blue) {
        totalWeightDiff += Math.abs(red.weightKg - blue.weightKg);
        totalFightsDiff += Math.abs(red.fightsTotal - blue.fightsTotal);
      }
    }
  });

  const unmatchedApplications = applications.length - matches.length * 2;

  return {
    averageWeightDiff: matches.length > 0 ? totalWeightDiff / matches.length : 0,
    averageFightsDiff: matches.length > 0 ? totalFightsDiff / matches.length : 0,
    unmatchedApplications: Math.max(0, unmatchedApplications),
    pairingRatio: (matches.length * 2) / Math.max(applications.length, 1),
  };
}

/**
 * Получить рекомендации по улучшению подбора
 */
export function getPairingRecommendations(
  applications: RegistrationApplication[],
  matches: RingMatch[]
): string[] {
  const recommendations: string[] = [];
  const quality = assessPairingQuality(applications, matches);

  if (quality.unmatchedApplications > 0) {
    recommendations.push(
      `${quality.unmatchedApplications} участников не добавлены в пары. Попробуйте переформировать с учётом большей гибкости параметров.`
    );
  }

  if (quality.pairingRatio < 0.7) {
    recommendations.push("Много непарованных участников. Рассмотрите возможность снизить требования к совместимости.");
  }

  if (quality.averageWeightDiff > 2.5) {
    recommendations.push(
      "Средняя разница в весе близка к максимуму. Постарайтесь добавить участников с более сбалансированными весовыми категориями."
    );
  }

  if (quality.averageFightsDiff > 4) {
    recommendations.push(
      "Средняя разница в опыте близка к максимуму. Привлеките участников с более схожим уровнем подготовки."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push("✓ Подбор выполнен отлично! Соотношение параметров хорошее.");
  }

  return recommendations;
}

/**
 * Получить статистику по возрастным категориям
 */
export function getCategoryStats(applications: RegistrationApplication[]) {
  const stats = {
    "9-10": 0,
    "10-11": 0,
    "11-12": 0,
    "12-13": 0,
    "13-14": 0,
    "14-15": 0,
    "15-16": 0,
    "16-17": 0,
    "17-18": 0,
    "18+": 0,
    other: 0,
  };

  applications.forEach((app) => {
    const cat = getAgeCategory(app.age);
    if (cat && cat in stats) {
      (stats as any)[cat]++;
    } else {
      stats.other++;
    }
  });

  return stats;
}
