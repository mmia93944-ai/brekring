/**
 * Примеры тестирования новой системы возрастных категорий для подбора пар
 * 
 * Новые категории: 9-10, 10-11, 11-12, 12-13, 13-14, 14-15, 15-16, 16-17, 17-18, 18+
 */

import type { RegistrationApplication, RingMatch } from "@/types";
import { getAgeCategory, autoPairApplications } from "@/lib/pairing";
import { validatePairingPair, getCategoryStats } from "@/lib/pairing-analytics";

// ============================================================
// 1. ТЕСТИРОВАНИЕ ФУНКЦИИ getAgeCategory()
// ============================================================

console.log("=== Тест 1: getAgeCategory() ===");

const testAges = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 35, 50, 51];

testAges.forEach((age) => {
  const category = getAgeCategory(age);
  const status = category ? "✓" : "✗";
  console.log(`  ${status} getAgeCategory(${age}) = ${category || "null"}`);
});

console.log("Ожидаемые результаты:");
console.log("  ✓ getAgeCategory(9) = 9-10");
console.log("  ✓ getAgeCategory(10) = 9-10  (первый подходящий)");
console.log("  ✓ getAgeCategory(13) = 13-14");
console.log("  ✓ getAgeCategory(18) = 18+");
console.log("  ✗ getAgeCategory(8) = null  (вне диапазона)");

// ============================================================
// 2. ПРИМЕРЫ ЗАЯВОК ДЛЯ ТЕСТИРОВАНИЯ
// ============================================================

console.log("\n=== Тест 2: Примеры заявок ===");

const testApplications: RegistrationApplication[] = [
  // Группа 9-10 лет (должны быть спарены)
  {
    id: "app-1",
    fullName: "Иван Петров",
    age: 9,
    weightKg: 35,
    experienceYears: 1,
    experienceMonths: 6,
    fightsTotal: 3,
    wins: 2,
    losses: 1,
    draws: 0,
    club: "БРЭК",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "app-2",
    fullName: "Петр Иванов",
    age: 10,
    weightKg: 36,
    experienceYears: 1,
    experienceMonths: 4,
    fightsTotal: 2,
    wins: 1,
    losses: 1,
    draws: 0,
    club: "Спарта",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },

  // Группа 13-14 лет (должны быть спарены)
  {
    id: "app-3",
    fullName: "Мария Сергеева",
    age: 13,
    weightKg: 50,
    experienceYears: 2,
    experienceMonths: 3,
    fightsTotal: 7,
    wins: 5,
    losses: 2,
    draws: 0,
    club: "брэк",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },
  {
    id: "app-4",
    fullName: "Анна Морозова",
    age: 14,
    weightKg: 51,
    experienceYears: 2,
    experienceMonths: 1,
    fightsTotal: 6,
    wins: 4,
    losses: 2,
    draws: 0,
    club: "Вектор",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },

  // Одинокий участник 18+ (не будет спарен)
  {
    id: "app-5",
    fullName: "Максим Сидоров",
    age: 25,
    weightKg: 85,
    experienceYears: 5,
    experienceMonths: 0,
    fightsTotal: 15,
    wins: 10,
    losses: 5,
    draws: 0,
    club: "АЙ",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },

  // Участник с неподходящим возрастом (не будет спарен)
  {
    id: "app-6",
    fullName: "Вася Коваленко",
    age: 7,
    weightKg: 25,
    experienceYears: 0,
    experienceMonths: 6,
    fightsTotal: 1,
    wins: 0,
    losses: 1,
    draws: 0,
    club: "Титан",
    eventId: "event-1",
    createdAt: new Date().toISOString(),
  },
];

// ============================================================
// 3. ТЕСТ ВАЛИДАЦИИ ПАРОК
// ============================================================

console.log("\n=== Тест 3: Валидация пар ===");

// Хорошая пара
const goodPair = {
  red: testApplications[0], // Иван, 9 лет, 35 кг, БРЭК, 3 боя
  blue: testApplications[1], // Петр, 10 лет, 36 кг, Спарта, 2 боя
};

const validation1 = validatePairingPair(goodPair.red, goodPair.blue);
console.log(`  Пара: ${goodPair.red.fullName} vs ${goodPair.blue.fullName}`);
console.log(`  Валидна: ${validation1.isValid ? "✓ ДА" : "✗ НЕТ"}`);
if (validation1.errors.length) console.log(`  Ошибки: ${validation1.errors.join("; ")}`);
if (validation1.warnings.length) console.log(`  Предупреждения: ${validation1.warnings.join("; ")}`);

// Плохая пара (разные возрастные категории)
const badPair1 = {
  red: testApplications[0], // Иван, 9 лет (категория 9-10)
  blue: testApplications[2], // Мария, 13 лет (категория 13-14)
};

const validation2 = validatePairingPair(badPair1.red, badPair1.blue);
console.log(`\n  Пара: ${badPair1.red.fullName} vs ${badPair1.blue.fullName}`);
console.log(`  Валидна: ${validation2.isValid ? "✓ ДА" : "✗ НЕТ"}`);
if (validation2.errors.length) console.log(`  Ошибки: ${validation2.errors.join("; ")}`);

// Плохая пара (один клуб - БРЭК, брэк, Брэк - все одно и то же)
const badPair2 = {
  red: testApplications[0], // Иван, БРЭК
  blue: {
    ...testApplications[1],
    club: "брэк", // Это тот же клуб, что и "БРЭК"
  },
};

const validation3 = validatePairingPair(badPair2.red, badPair2.blue);
console.log(`\n  Пара: ${badPair2.red.fullName} vs ${badPair2.blue.fullName}`);
console.log(`  Клубы: "${badPair2.red.club}" vs "${badPair2.blue.club}"`);
console.log(`  Валидна: ${validation3.isValid ? "✓ ДА" : "✗ НЕТ"}`);
if (validation3.errors.length) console.log(`  Ошибки: ${validation3.errors.join("; ")}`);

// ============================================================
// 4. АВТОПОДБОР ПАР
// ============================================================

console.log("\n=== Тест 4: Автоподбор пар ===");

const pairs = autoPairApplications(testApplications, "event-1");

console.log(`  Всего заявок: ${testApplications.length}`);
console.log(`  Сформировано пар: ${pairs.length}`);
console.log(`  Непарованных участников: ${testApplications.length - pairs.length * 2}`);

pairs.forEach((pair, idx) => {
  console.log(`\n  Пара #${idx + 1}:`);
  console.log(`    Красный: ${pair.red.fullName} (${pair.red.club})`);
  console.log(`    Синий: ${pair.blue.fullName} (${pair.blue.club})`);
});

// ============================================================
// 5. СТАТИСТИКА ПО ВОЗРАСТНЫМ КАТЕГОРИЯМ
// ============================================================

console.log("\n=== Тест 5: Статистика по категориям ===");

const stats = getCategoryStats(testApplications);
console.log(`  9-10 лет: ${stats["9-10"]} участников`);
console.log(`  10-11 лет: ${stats["10-11"]} участников`);
console.log(`  11-12 лет: ${stats["11-12"]} участников`);
console.log(`  12-13 лет: ${stats["12-13"]} участников`);
console.log(`  13-14 лет: ${stats["13-14"]} участников`);
console.log(`  14-15 лет: ${stats["14-15"]} участников`);
console.log(`  15-16 лет: ${stats["15-16"]} участников`);
console.log(`  16-17 лет: ${stats["16-17"]} участников`);
console.log(`  17-18 лет: ${stats["17-18"]} участников`);
console.log(`  18+ лет: ${stats["18+"]} участников`);
console.log(`  Вне диапазона: ${stats.other} участников`);

// ============================================================
// 6. ТЕСТ НОРМАЛИЗАЦИИ НАЗВАНИЯ КЛУБА
// ============================================================

console.log("\n=== Тест 6: Нормализация названия клуба ===");

import { normalizeClubName } from "@/lib/format-application";

const clubTests = [
  "БРЭК",
  "брэк",
  "Брэк",
  "  Брэк  ",
  "БРЭК  РИНГ",
  "брэк ринг",
];

clubTests.forEach((club) => {
  const normalized = normalizeClubName(club);
  console.log(`  "${club}" → "${normalized}"`);
});

console.log("\n✓ Все тесты завершены!");
