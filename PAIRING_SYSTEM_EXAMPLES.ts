// ============================================================================
// Примеры использования системы подбора бойцов
// ============================================================================

"use client";

import { useState } from "react";
import { autoPairApplications, getAgeCategory } from "@/lib/pairing";
import { useClubStore } from "@/store/useClubStore";
import { haveFoughtBefore, getFighterStats, getOpponentHistory } from "@/lib/fight-history";
import {
  validatePairingPair,
  assessPairingQuality,
  getPairingRecommendations,
  getCategoryStats,
} from "@/lib/pairing-analytics";
import type { RingMatch } from "@/types";
import { toast } from "@/components/ui/use-toast";

/**
 * Пример 1: Автоподбор с параметрами по умолчанию
 */
async function basicPairingExample() {
  const { applications } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  // Выполнить автоподбор
  const matches = autoPairApplications(applications, eventId);

  console.log(`Сформировано пар: ${matches.length}`);
  matches.forEach((match) => {
    console.log(`${match.red.fullName} vs ${match.blue.fullName}`);
  });

  // Сохранить результаты
  const { replaceMatchesForEvent } = useClubStore.getState();
  replaceMatchesForEvent(eventId, matches);
}

// ============================================================================
/**
 * Пример 2: Автоподбор со стратегией "по опыту"
 */
async function experienceBasedPairingExample() {
  const { applications } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  // Подобрать пары, приоритизируя опыт
  const matches = autoPairApplications(
    applications,
    eventId,
    undefined,  // история боёв
    true,       // разрешить ремачи
    "experience" // стратегия
  );

  console.log(`Подобрано пар с приоритетом опыта: ${matches.length}`);
}

// ============================================================================
/**
 * Пример 3: Автоподбор с запретом ремачей
 */
async function preventRematchesExample() {
  const { applications, fightHistory } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  // Получить историю этого события
  const eventHistory = fightHistory.filter((h) => h.eventId === eventId);

  // Подобрать пары, избегая ремачей
  const matches = autoPairApplications(
    applications,
    eventId,
    eventHistory, // передать историю
    false,        // запретить ремачи
    "balanced"    // сбалансированная стратегия
  );

  console.log(`Подобрано пар (без ремачей): ${matches.length}`);
}

// ============================================================================
// 2. УПРАВЛЕНИЕ ИСТОРИЕЙ БОЁВ
// ============================================================================

/**
 * Пример 4: Проверка, встречались ли два бойца
 */
function checkRematchExample() {
  const { fightHistory } = useClubStore.getState();

  const fighter1Id = "app-123";
  const fighter2Id = "app-456";

  const fought = haveFoughtBefore(fighter1Id, fighter2Id, fightHistory);

  if (fought) {
    console.log("Эти бойцы уже встречались ранее!");
  } else {
    console.log("Это первый поединок между ними");
  }
}

// ============================================================================
/**
 * Пример 5: Получить статистику конкретного бойца
 */
function fighterStatsExample() {
  const { applications, fightHistory } = useClubStore.getState();

  // Найти бойца
  const fighter = applications.find((a) => a.fullName === "Иван Петров");
  if (!fighter) return;

  // Получить статистику
  const stats = getFighterStats(fighter.id, fighter.fullName, fightHistory);

  console.log(`Боец: ${fighter.fullName}`);
  console.log(`Всего боёв: ${stats.totalFights}`);
  console.log(`Побед: ${stats.wins}`);
  console.log(`Поражений: ${stats.losses}`);
  console.log(`Ничьих: ${stats.draws}`);
  console.log(`Процент побед: ${((stats.wins / stats.totalFights) * 100).toFixed(1)}%`);
}

// ============================================================================
/**
 * Пример 6: Получить всех противников бойца
 */
function opponentHistoryExample() {
  const { applications, fightHistory } = useClubStore.getState();

  const fighter = applications.find((a) => a.fullName === "Мария Сидорова");
  if (!fighter) return;

  const opponents = getOpponentHistory(fighter.id, fightHistory);

  console.log(`Противники ${fighter.fullName}:`);
  opponents.forEach((opp) => {
    console.log(`  - ${opp.opponentName}: встреч ${opp.fights}`);
  });
}

// ============================================================================
// 3. ЗАПИСЬ РЕЗУЛЬТАТОВ БОЁВ
// ============================================================================

/**
 * Пример 7: Добавить результат боя
 */
async function addFightResultExample() {
  const { addFightResult } = useClubStore.getState();
  const { matches } = useClubStore.getState();

  // Найти пару
  const match = matches[0];
  if (!match) return;

  // Добавить результат: красный выиграл по очкам на 3 раунде
  addFightResult({
    id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    matchId: match.id,
    eventId: match.eventId,
    winnerId: "red",
    winnerName: match.red.fullName,
    wayOfVictory: "points",
    round: 3,
    secondsInRound: 180,
    notes: "Хорошая техника красного",
    foughtAt: new Date().toISOString(),
    recordedAt: new Date().toISOString(),
  });

  console.log("Результат боя сохранён");
}

// ============================================================================
/**
 * Пример 8: Записать бой в историю
 */
async function recordFightHistoryExample() {
  const { matches, recordFightAsHistory } = useClubStore.getState();

  // Найти пару с результатом
  const matchWithResult = matches.find((m) => m.result !== null);
  if (!matchWithResult) return;

  // Записать в историю
  recordFightAsHistory(matchWithResult);

  console.log("Бой добавлен в историю");
}

// ============================================================================
// 4. АНАЛИЗ КАЧЕСТВА ПОДБОРА
// ============================================================================

/**
 * Пример 9: Валидировать одну пару
 */
function validatePairExample() {
  const { applications } = useClubStore.getState();

  const [fighter1, fighter2] = applications.slice(0, 2);
  if (!fighter1 || !fighter2) return;

  const validation = validatePairingPair(fighter1, fighter2);

  if (validation.isValid) {
    console.log("✓ Пара валидна!");
  } else {
    console.log("✗ Ошибки в паре:");
    validation.errors.forEach((err) => console.log(`  - ${err}`));
  }

  if (validation.warnings.length > 0) {
    console.log("⚠ Предупреждения:");
    validation.warnings.forEach((warn) => console.log(`  - ${warn}`));
  }
}

// ============================================================================
/**
 * Пример 10: Оценить общее качество подбора пар
 */
function assessQualityExample() {
  const { applications, matches } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  const eventApps = applications.filter((a) => a.eventId === eventId);
  const eventMatches = matches.filter((m) => m.eventId === eventId);

  const quality = assessPairingQuality(eventApps, eventMatches);

  console.log("Качество подбора:");
  console.log(`  Средняя разница в весе: ${quality.averageWeightDiff.toFixed(2)} кг`);
  console.log(
    `  Средняя разница в боях: ${quality.averageFightsDiff.toFixed(2)}`
  );
  console.log(`  Непарованных участников: ${quality.unmatchedApplications}`);
  console.log(`  Процент парованных: ${(quality.pairingRatio * 100).toFixed(1)}%`);
}

// ============================================================================
/**
 * Пример 11: Получить рекомендации по улучшению подбора
 */
function getRecommendationsExample() {
  const { applications, matches } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  const eventApps = applications.filter((a) => a.eventId === eventId);
  const eventMatches = matches.filter((m) => m.eventId === eventId);

  const recommendations = getPairingRecommendations(eventApps, eventMatches);

  console.log("Рекомендации:");
  recommendations.forEach((rec) => console.log(`  • ${rec}`));
}

// ============================================================================
/**
 * Пример 12: Получить статистику по возрастным категориям
 */
function getCategoryStatsExample() {
  const { applications } = useClubStore.getState();
  const eventId = "brekring-3-may-2026";

  const eventApps = applications.filter((a) => a.eventId === eventId);
  const stats = getCategoryStats(eventApps);

  console.log("Статистика по категориям:");
  console.log(`  9–13 лет: ${stats["9-13"]}`);
  console.log(`  14–16 лет: ${stats["14-16"]}`);
  console.log(`  17–18 лет: ${stats["17-18"]}`);
  console.log(`  19–50 лет: ${stats["19-50"]}`);
  console.log(`  Вне категорий: ${stats.other}`);
}

// ============================================================================
/**
 * Пример 13: Компонент для автоподбора с обработкой ошибок
 * 
 * ПРИМЕЧАНИЕ: Это псевдокод. Используйте как шаблон для своих компонентов.
 * 
 * Файл: src/components/AdminPairingForm.tsx
 */

/**
 * ИНСТРУКЦИЯ: Как использовать рекомендации выше в реальных компонентах React
 * 
 * 1. Создайте новый файл: src/components/AdminPairingForm.tsx
 * 2. Добавьте "use client" в начало файла
 * 3. Импортируйте необходимые функции и типы
 * 4. Используйте примеры 1-3 как шаблон для логики автоподбора
 * 5. Примеры 4-12 используйте для обработки данных
 * 
 * Примеры компонентов находятся в src/app/admin/pairs/page.tsx,
 * src/app/admin/results/page.tsx и src/app/admin/stats/page.tsx
 */

// ============================================================================
// ЭКСПОРТ
// ============================================================================

export {
  basicPairingExample,
  experienceBasedPairingExample,
  preventRematchesExample,
  checkRematchExample,
  fighterStatsExample,
  opponentHistoryExample,
  addFightResultExample,
  recordFightHistoryExample,
  validatePairExample,
  assessQualityExample,
  getRecommendationsExample,
  getCategoryStatsExample,
};
