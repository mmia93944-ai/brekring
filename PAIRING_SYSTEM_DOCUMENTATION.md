# Система автоматического подбора бойцов

## Описание

Система автоматически подбирает пары бойцов для турниров по боксу в соответствии со строгими правилами, обеспечивая справедливые и конкурентные поединки.

## Правила подбора пар

### 1. Возрастные категории

Подбор пар **возможен только внутри одной возрастной категории**:

- **9–13 лет** (дети)
- **14–16 лет** (юноши)
- **17–18 лет** (юниоры)
- **19–50 лет** (взрослые)

Бойцы вне этих диапазонов не могут участвовать в подборе.

### 2. Разница в весе

Максимальная допустимая разница: **от 0 до 3 кг**

Система отдаёт предпочтение парам с минимальной разницей в весе.

### 3. Разница в опыте

Максимальная допустимая разница в количестве боёв: **от 0 до 5**

Опыт влияет на вторичное расстояние при выборе оптимальной пары.

### 4. Клубная принадлежность

Бойцы **должны быть из разных клубов** (после нормализации названий).

Это предотвращает искусственное манипулирование результатами.

### 5. История боёв (опционально)

Система может проверять историю и предотвращать ремачи между бойцами, уже встречавшимися ранее.

## Логика подбора

### Основной алгоритм

1. Отфильтровать всех участников события, находящихся в допустимых возрастных категориях
2. Для каждой пары проверить все ограничения (возраст, клуб, вес, опыт, история)
3. Рассчитать "расстояние" между бойцами на основе выбранной стратегии
4. Выбрать пару с минимальным расстоянием
5. Повторить до тех пор, пока есть минимум 2 непарованных бойца

### Стратегии подбора

#### 1. Weight (по весу)
**Приоритет:** Минимальная разница в весе (вес важнее опыта)

Формула: `weightDiff * 2 + fightsDiff * 0.5`

Используется по умолчанию.

#### 2. Experience (по опыту)
**Приоритет:** Минимальная разница в опыте (опыт важнее веса)

Формула: `fightsDiff * 2 + weightDiff * 0.5`

#### 3. Balanced (сбалансированно)
**Приоритет:** Одинаковое влияние обоих параметров

Формула: `weightDiff + fightsDiff`

## Компоненты системы

### 1. Модуль `pairing.ts`
Основная логика подбора пар с поддержкой разных стратегий.

**Функции:**
- `getAgeCategory(age)` — определить возрастную категорию
- `autoPairApplications(applications, eventId, fightHistory?, allowRematches?, strategy?)` — выполнить автоподбор

### 2. Модуль `fight-history.ts`
Управление историей боёв и статистикой бойцов.

**Функции:**
- `haveFoughtBefore(fighter1Id, fighter2Id, history)` — проверить, встречались ли бойцы
- `getFightsBetween(fighter1Id, fighter2Id, history)` — получить все бои между двумя бойцами
- `getFighterStats(fighterId, fighterName, history)` — получить статистику бойца
- `getOpponentHistory(fighterId, history)` — получить список противников

### 3. Модуль `pairing-analytics.ts`
Анализ и оценка качества подбора.

**Функции:**
- `validatePairingPair(red, blue)` — проверить соответствие пары правилам
- `assessPairingQuality(applications, matches)` — оценить общее качество подбора
- `getPairingRecommendations(applications, matches)` — получить рекомендации по улучшению
- `getCategoryStats(applications)` — получить статистику по категориям

### 4. Хранилище `useClubStore`
Управление данными через Zustand.

**Состояние:**
- `applications` — все заявки
- `matches` — сформированные пары
- `fightHistory` — история всех боёв
- `fightResults` — подробные результаты боёв

**Основные методы:**
- `addApplication(payload)` — добавить заявку
- `replaceMatchesForEvent(eventId, matches)` — сохранить пары для события
- `addFightResult(result)` — добавить результат боя
- `recordFightAsHistory(match)` — записать бой в историю
- `getFightHistoryForEvent(eventId)` — получить историю по событию

## Роль администратора

### Доступные операции

#### 1. **Подбор пар** (`/admin/pairs`)
- Автоматический подбор одним кликом
- Ручное редактирование сформированных пар
- Добавление/удаление пар
- Выбор участников из заявок или ввод данных вручную
- Сохранение финального списка боёв

#### 2. **Ввод результатов** (`/admin/results`)
- Указание победителя каждого боя
- Выбор способа победы (по очкам, нокаут, техн. нокаут, дисквалификация, ничья)
- Указание раунда и времени победы
- Добавление дополнительных заметок
- Автоматическое обновление истории боёв

#### 3. **Статистика бойцов** (`/admin/stats`)
- Просмотр индивидуальной статистики каждого бойца
- История боёв на конкретном событии
- Список противников и количество встреч с ними
- Анализ побед/поражений

## Типы данных

### RegistrationApplication
Заявка на участие в событии:
```typescript
{
  id: string;
  eventId: string;
  fullName: string;
  age: number;
  weightKg: number;
  club: string;
  fightsTotal: number;
  experienceYears: number;
  experienceMonths: number;
  // ... и другие поля
}
```

### RingMatch
Пара на ринге:
```typescript
{
  id: string;
  eventId: string;
  order: number;
  red: { fullName: string; club: string };
  blue: { fullName: string; club: string };
  result: "red" | "blue" | "draw" | null;
  redApplicationId?: string;
  blueApplicationId?: string;
  resultDetails?: FightResultRecord;
}
```

### FightHistory
Запись в историю боёв:
```typescript
{
  id: string;
  fighter1Id: string;
  fighter1Name: string;
  fighter2Id: string;
  fighter2Name: string;
  eventId: string;
  matchId: string;
  result: MatchResult;
  foughtAt: string;
  resultDetails?: FightResultRecord;
}
```

### FightResultRecord
Подробный результат боя:
```typescript
{
  id: string;
  matchId: string;
  eventId: string;
  winnerId?: string;
  winnerName?: string;
  wayOfVictory?: "knockout" | "technical-knockout" | "points" | "disqualification" | "draw";
  round?: number;
  secondsInRound?: number;
  notes?: string;
  foughtAt: string;
  recordedAt: string;
}
```

## Установка и использование

### 1. Основной автоподбор

```typescript
import { autoPairApplications } from "@/lib/pairing";

const matches = autoPairApplications(
  applications,
  eventId,
  fightHistory,     // опционально
  false,             // запретить ремачи
  "weight"           // стратегия подбора
);
```

### 2. Сохранение пар

```typescript
import { useClubStore } from "@/store/useClubStore";

const replaceMatchesForEvent = useClubStore((s) => s.replaceMatchesForEvent);
replaceMatchesForEvent(eventId, matches);
```

### 3. Запись результата боя

```typescript
const addFightResult = useClubStore((s) => s.addFightResult);

addFightResult({
  id: `fr-${Date.now()}...`,
  matchId: match.id,
  eventId,
  winnerId: "red",
  winnerName: match.red.fullName,
  wayOfVictory: "points",
  round: 3,
  secondsInRound: 120,
  foughtAt: new Date().toISOString(),
  recordedAt: new Date().toISOString(),
});
```

### 4. Проверка истории боёв

```typescript
import { haveFoughtBefore, getFighterStats } from "@/lib/fight-history";

// Проверить, встречались ли бойцы
const fought = haveFoughtBefore(fighter1Id, fighter2Id, fightHistory);

// Получить статистику
const stats = getFighterStats(fighterId, fighterName, fightHistory);
console.log(stats.wins, stats.losses, stats.draws);
```

## Безопасность и валидация

### PIN-защита

Все администраторские страницы защищены опциональным PIN-кодом, задаваемым через переменную окружения:

```
NEXT_PUBLIC_ADMIN_PAIR_PIN=1234
```

### Валидация данных

Система автоматически:
- Проверяет соответствие всех пар правилам
- Предупреждает о подозрительных сочетаниях параметров
- Предотвращает добавление одного бойца в несколько пар
- Сохраняет историю всех изменений

## Примеры сценариев использования

### Сценарий 1: Типовой турнир

1. Администратор переходит на страницу `/admin/pairs`
2. Вводит PIN (если требуется)
3. Выбирает событие из списка
4. Нажимает кнопку "Автоподбор пар"
5. Система формирует пары по базовым правилам
6. При необходимости администратор редактирует пары вручную
7. Сохраняет финальный список
8. После проведения боёв переходит на `/admin/results`
9. Вводит результаты каждого боя
10. История автоматически обновляется

### Сценарий 2: Проверка совместимости перед турниром

1. Администратор просматривает `/admin/pairs`
2. Проверяет предупреждения системы о несовместимых парах
3. Использует рекомендации для оптимизации
4. Может переформировать пары с другой стратегией (по опыту вместо веса)

### Сценарий 3: Анализ статистики

1. Администратор переходит на `/admin/stats`
2. Выбирает события и интересующего бойца
3. Просматривает его историю боёв
4. Видит списки противников и количество встреч
5. Использует эту информацию для принятия решений по подбору

## Расширение функционала

### Добавление новой стратегии подбора

```typescript
// В pairing.ts добавить новый случай в getPairingScore()
case "custom":
  // Ваша логика расчёта расстояния
  return customLogic(a, b);
```

### Сохранение результатов в БД

Текущая реализация использует localStorage, но легко может быть адаптирована для:
- PostgreSQL/MySQL через API
- Firebase
- MongoDB
- Любой другой БД

### Экспорт данных

Для экспорта результатов турнира:

```typescript
const { matches, fightHistory, fightResults } = useClubStore.getState();
const csvData = generateCSV(matches, fightHistory, fightResults);
downloadCSV(csvData, `tournament-${eventId}.csv`);
```

## Получение помощи

При возникновении вопросов или проблем:

1. Проверьте консоль браузера на ошибки
2. Убедитесь, что PIN-код введён правильно (если задан)
3. Проверьте, что параметры участников соответствуют правилам
4. Перезагрузите страницу и попробуйте снова

## Версия

- **Текущая версия:** 1.0.0
- **Последнее обновление:** 22 апреля 2026 г.
- **Автоматическое сохранение:** localStorage (v6)
