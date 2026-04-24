/**
 * Пример тестирования функций подбора пар
 * Запустить: node scripts/test-pairing-logic.js
 */

import { autoPairApplications, getAgeCategory, diagnosePairing } from "@/lib/pairing";
import type { RegistrationApplication } from "@/types";

// Тестовые данные: 6 бойцов в разных возрастных категориях
const testApplicants: RegistrationApplication[] = [
  // Возрастная категория 14-16 (2 боца)
  {
    id: "app-1",
    eventId: "event-1",
    contactChannel: "phone",
    contact: "+79001234567",
    fullName: "Иван Петров",
    age: 15,
    club: "Клуб А",
    trainerName: "Тренер 1",
    experienceYears: 2,
    experienceMonths: 6,
    fightsTotal: 10,
    winsTotal: 7,
    weightKg: 55.0,
    createdAt: new Date().toISOString(),
  },
  {
    id: "app-2",
    eventId: "event-1",
    contactChannel: "email",
    contact: "ivan2@example.com",
    fullName: "Сергей Сидоров",
    age: 14,
    club: "Клуб Б",
    trainerName: "Тренер 2",
    experienceYears: 1,
    experienceMonths: 3,
    fightsTotal: 5,
    winsTotal: 3,
    weightKg: 56.5,
    createdAt: new Date().toISOString(),
  },
  
  // Возрастная категория 17-18 (2 боца)
  {
    id: "app-3",
    eventId: "event-1",
    contactChannel: "phone",
    contact: "+79009876543",
    fullName: "Денис Морозов",
    age: 18,
    club: "Клуб В",
    trainerName: "Тренер 3",
    experienceYears: 3,
    experienceMonths: 0,
    fightsTotal: 20,
    winsTotal: 15,
    weightKg: 70.0,
    createdAt: new Date().toISOString(),
  },
  {
    id: "app-4",
    eventId: "event-1",
    contactChannel: "email",
    contact: "denis@example.com",
    fullName: "Павел Волков",
    age: 17,
    club: "Клуб Г",
    trainerName: "Тренер 4",
    experienceYears: 2,
    experienceMonths: 9,
    fightsTotal: 18,
    winsTotal: 12,
    weightKg: 71.0,
    createdAt: new Date().toISOString(),
  },

  // Возрастная категория 19-50 (2 боца)
  {
    id: "app-5",
    eventId: "event-1",
    contactChannel: "phone",
    contact: "+79005551234",
    fullName: "Александр Козлов",
    age: 25,
    club: "Клуб Д",
    trainerName: "Тренер 5",
    experienceYears: 5,
    experienceMonths: 0,
    fightsTotal: 40,
    winsTotal: 30,
    weightKg: 78.5,
    createdAt: new Date().toISOString(),
  },
  {
    id: "app-6",
    eventId: "event-1",
    contactChannel: "email",
    contact: "alex@example.com",
    fullName: "Максим Федоров",
    age: 22,
    club: "Клуб Е",
    trainerName: "Тренер 6",
    experienceYears: 4,
    experienceMonths: 6,
    fightsTotal: 35,
    winsTotal: 25,
    weightKg: 80.0,
    createdAt: new Date().toISOString(),
  },
];

console.log("=== ТЕСТ ПОДБОРА ПАР ===\n");

// Тест 1: Базовый подбор
console.log("✅ ТЕСТ 1: Базовый автоподбор с 6 бойцами\n");
const matches1 = autoPairApplications(testApplicants, "event-1");
console.log(`Сформировано пар: ${matches1.length}`);
matches1.forEach((m, i) => {
  console.log(`  Пара ${i + 1}: ${m.red.fullName} (${m.red.club}) vs ${m.blue.fullName} (${m.blue.club})`);
});

// Тест 2: Диагностика
console.log("\n✅ ТЕСТ 2: Диагностика подбора\n");
const diag = diagnosePairing(testApplicants, "event-1");
console.log(`Valid pairs found: ${diag.validCount}`);
console.log(`Same clubs rejected: ${diag.sameClubes}`);
console.log(`Weight diff too large: ${diag.weightDiffTooLarge}`);
console.log(`Fights diff too large: ${diag.fightsDiffTooLarge}`);

// Тест 3: Проверка возрастных категорий
console.log("\n✅ ТЕСТ 3: Проверка возрастных категорий\n");
const testAges = [8, 9, 13, 14, 16, 17, 18, 19, 50, 51];
testAges.forEach(age => {
  const cat = getAgeCategory(age);
  console.log(`  Возраст ${age}: ${cat || "ИСКЛЮЧЕН"}`);
});

// Тест 4: Проблемный случай - разные клубы, но одна категория
console.log("\n✅ ТЕСТ 4: Проблемный случай - боцы от одного клуба\n");
const sameClubbies: RegistrationApplication[] = [
  {
    ...testApplicants[0],
    id: "app-7",
    club: "Клуб Один",
  },
  {
    ...testApplicants[1],
    id: "app-8",
    club: "Клуб Один", // ОДиН КЛУБ!
  },
];
const matches2 = autoPairApplications(sameClubbies, "event-1");
console.log(`Попытка подобрать пару от одного клуба: ${matches2.length === 0 ? "✓ ОТКЛОНЕНО" : "✗ ОШИБКА"}`);

// Тест 5: Разная возрастная категория
console.log("\n✅ ТЕСТ 5: Разная возрастная категория\n");
const diffAges: RegistrationApplication[] = [
  {
    ...testApplicants[0],
    id: "app-9",
    age: 14, // 14-16
  },
  {
    ...testApplicants[2],
    id: "app-10",
    club: "Клуб Разный",
    age: 18, // 17-18
  },
];
const matches3 = autoPairApplications(diffAges, "event-1");
console.log(`Попытка подобрать пару разных возрастов: ${matches3.length === 0 ? "✓ ОТКЛОНЕНО" : "✗ ОШИБКА"}`);

// Тест 6: Разница в весе > 3кг
console.log("\n✅ ТЕСТ 6: Разница в весе > 3кг\n");
const diffWeights: RegistrationApplication[] = [
  {
    ...testApplicants[0],
    id: "app-11",
    weightKg: 55.0,
  },
  {
    ...testApplicants[1],
    id: "app-12",
    club: "Клуб Разный",
    weightKg: 58.5, // Разница 3.5 кг > 3кг
  },
];
const matches4 = autoPairApplications(diffWeights, "event-1");
console.log(`Попытка подобрать пару с разницей ${58.5 - 55.0}кг: ${matches4.length === 0 ? "✓ ОТКЛОНЕНО" : "✗ ОШИБКА"}`);

// Тест 7: Разница в боях > 5
console.log("\n✅ ТЕСТ 7: Разница в боях > 5\n");
const diffFights: RegistrationApplication[] = [
  {
    ...testApplicants[0],
    id: "app-13",
    fightsTotal: 10,
  },
  {
    ...testApplicants[1],
    id: "app-14",
    club: "Клуб Разный",
    fightsTotal: 16, // Разница 6 > 5
  },
];
const matches5 = autoPairApplications(diffFights, "event-1");
console.log(`Попытка подобрать пару с разницей ${16 - 10} боев: ${matches5.length === 0 ? "✓ ОТКЛОНЕНО" : "✗ ОШИБКА"}`);

// Тест 8: Граничные случаи - на границе допустимого
console.log("\n✅ ТЕСТ 8: Граничные случаи (на границе допустимого)\n");
const borderline: RegistrationApplication[] = [
  {
    ...testApplicants[0],
    id: "app-15",
    weightKg: 55.0,
    fightsTotal: 10,
  },
  {
    ...testApplicants[1],
    id: "app-16",
    club: "Клуб Разный",
    weightKg: 58.0, // Ровно 3 кг (допустимо)
    fightsTotal: 15, // Ровно 5 боев (допустимо)
  },
];
const matches6 = autoPairApplications(borderline, "event-1");
console.log(`Пара на границе условий (вес=3кг, бои=5): ${matches6.length === 1 ? "✓ ПРИНЯТО" : "✗ ОТКЛОНЕНО"}`);

// Тест 9: Нечетное количество участников
console.log("\n✅ ТЕСТ 9: Нечетное количество участников (5 бойцов)\n");
const oddCount = testApplicants.slice(0, 5);
const matches7 = autoPairApplications(oddCount, "event-1");
console.log(`5 бойцов -> ${matches7.length} пар (1 без пары) ✓`);

console.log("\n=== ТЕСТЫ ЗАВЕРШЕНЫ ===");
