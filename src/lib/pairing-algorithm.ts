import { Participant, Pair, AgeCategory } from '@/types';

/**
 * Автоматический подбор пар для боксёрского турнира
 * 
 * Правила:
 * 1. Пары только внутри одной возрастной группы
 * 2. Разные клубы (один клуб не может драться друг с другом)
 * 3. Разница в количестве боёв: 0-5 боёв
 * 4. Разница в весе: максимум 3 кг
 */

interface PairingRule {
  minFightsDiff: number;
  maxFightsDiff: number;
  maxWeightDiff: number;
}

const PAIRING_RULES: PairingRule = {
  minFightsDiff: 0,
  maxFightsDiff: 5,
  maxWeightDiff: 3, // кг
};

/**
 * Определяет возрастную категорию на основе возраста
 */
export function getAgeCategory(age: number): AgeCategory {
  if (age >= 9 && age <= 10) return '9-10';
  if (age === 11) return '11-12';
  if (age === 12) return '12-13';
  if (age === 13) return '13-14';
  if (age === 14) return '14-15';
  if (age === 15) return '15-16';
  if (age === 16) return '16-17';
  if (age === 17) return '17-18';
  if (age >= 18) return '18+';
  throw new Error(`Возраст ${age} не попадает ни в одну категорию`);
}

/**
 * Проверяет, можно ли составить пару между двумя участниками
 */
export function canPair(participant1: Participant, participant2: Participant): {
  valid: boolean;
  reason?: string;
} {
  // Проверка возрастной категории
  if (participant1.category !== participant2.category) {
    return {
      valid: false,
      reason: `Разные возрастные категории: ${participant1.category} vs ${participant2.category}`,
    };
  }

  // Проверка клуба
  if (participant1.club_name === participant2.club_name) {
    return {
      valid: false,
      reason: `Оба из клуба "${participant1.club_name}"`,
    };
  }

  // Проверка разницы в количестве боёв
  const fightsDiff = Math.abs(participant1.fights_count - participant2.fights_count);
  if (fightsDiff > PAIRING_RULES.maxFightsDiff) {
    return {
      valid: false,
      reason: `Разница в боях ${fightsDiff} > ${PAIRING_RULES.maxFightsDiff}`,
    };
  }

  // Проверка разницы в весе
  const weightDiff = Math.abs(participant1.weight_kg - participant2.weight_kg);
  if (weightDiff > PAIRING_RULES.maxWeightDiff) {
    return {
      valid: false,
      reason: `Разница в весе ${weightDiff.toFixed(1)} кг > ${PAIRING_RULES.maxWeightDiff} кг`,
    };
  }

  return { valid: true };
}

/**
 * Основной алгоритм автоподбора пар
 * Использует жадный алгоритм (greedy matching)
 */
export function generatePairs(participants: Participant[]): Pair[] {
  // Группируем по возрастным категориям
  const byCategory = new Map<AgeCategory, Participant[]>();

  participants.forEach((p) => {
    if (!byCategory.has(p.category)) {
      byCategory.set(p.category, []);
    }
    byCategory.get(p.category)!.push(p);
  });

  const pairs: Pair[] = [];
  let pairId = 1;

  // Обрабатываем каждую возрастную группу отдельно
  byCategory.forEach((categoryParticipants) => {
    // Сортируем по весу для лучшего подбора
    const sorted = [...categoryParticipants].sort((a, b) => a.weight_kg - b.weight_kg);
    const used = new Set<string>();

    // Жадный алгоритм: берём первого неиспользованного и ищем лучшего соперника
    for (let i = 0; i < sorted.length; i++) {
      const p1 = sorted[i];
      if (used.has(p1.id)) continue;

      // Ищем лучшего соперника
      let bestMatch: Participant | null = null;
      let bestScore = -Infinity;

      for (let j = i + 1; j < sorted.length; j++) {
        const p2 = sorted[j];
        if (used.has(p2.id)) continue;

        const validation = canPair(p1, p2);
        if (!validation.valid) continue;

        // Считаем оценку: меньше разница в весе = выше оценка
        // меньше разница в боях = выше оценка
        const weightScore = PAIRING_RULES.maxWeightDiff - Math.abs(p1.weight_kg - p2.weight_kg);
        const fightsScore = PAIRING_RULES.maxFightsDiff - Math.abs(p1.fights_count - p2.fights_count);

        const score = weightScore * 10 + fightsScore;

        if (score > bestScore) {
          bestScore = score;
          bestMatch = p2;
        }
      }

      // Если нашли соперника, создаём пару
      if (bestMatch) {
        used.add(p1.id);
        used.add(bestMatch.id);

        pairs.push({
          id: `pair-${pairId++}`,
          event_id: '', // заполнится позже
          fighter1_id: p1.id,
          fighter2_id: bestMatch.id,
          fighter1: p1,
          fighter2: bestMatch,
          status: 'pending',
          created_at: new Date().toISOString(),
        });
      }
    }
  });

  return pairs;
}

/**
 * Подбирает кандидатов для замены одного из боёв
 */
export function findReplacementCandidates(
  pair: Pair,
  allParticipants: Participant[],
  usedInOtherPairs: Set<string>,
  fighterToReplace: 'fighter1' | 'fighter2'
): Participant[] {
  const otherFighter = fighterToReplace === 'fighter1' ? pair.fighter2 : pair.fighter1;
  const candidates: Participant[] = [];

  allParticipants.forEach((p) => {
    // Пропускаем если уже используется в парах
    if (usedInOtherPairs.has(p.id)) return;
    // Пропускаем самого себя
    if (p.id === otherFighter.id) return;
    // Пропускаем того, кого нужно заменить
    if (p.id === (fighterToReplace === 'fighter1' ? pair.fighter1_id : pair.fighter2_id)) return;

    const validation = canPair(p, otherFighter);
    if (validation.valid) {
      candidates.push(p);
    }
  });

  // Сортируем кандидатов по схожести (вес и опыт)
  return candidates.sort((a, b) => {
    const weightDiffA = Math.abs(a.weight_kg - otherFighter.weight_kg);
    const weightDiffB = Math.abs(b.weight_kg - otherFighter.weight_kg);
    const fightsDiffA = Math.abs(a.fights_count - otherFighter.fights_count);
    const fightsDiffB = Math.abs(b.fights_count - otherFighter.fights_count);

    const scoreA = weightDiffA + fightsDiffA;
    const scoreB = weightDiffB + fightsDiffB;

    return scoreA - scoreB;
  });
}

/**
 * Анализирует результаты генерации пар
 */
export function analyzePairingResults(
  participants: Participant[],
  pairs: Pair[]
): {
  totalParticipants: number;
  pairedParticipants: number;
  unpaired: Participant[];
  totalPairs: number;
  successRate: number;
} {
  const pairedIds = new Set<string>();
  pairs.forEach((p) => {
    pairedIds.add(p.fighter1_id);
    pairedIds.add(p.fighter2_id);
  });

  const unpaired = participants.filter((p) => !pairedIds.has(p.id));

  return {
    totalParticipants: participants.length,
    pairedParticipants: pairedIds.size,
    unpaired,
    totalPairs: pairs.length,
    successRate: participants.length > 0 ? (pairedIds.size / participants.length) * 100 : 0,
  };
}
