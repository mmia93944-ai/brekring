# Реализация публичного API для открытых рингов

## Проблема

Сторонние клиенты не могли видеть состав участников и пар открытых рингов, так как данные хранились только в локальном хранилище браузера (localStorage) или в Supabase без публичного доступа.

## Решение

Создан публичный REST API с CORS поддержкой, который позволяет сторонним клиентам получать:
1. Список участников конкретного открытого ринга
2. Состав пар (матчей) конкретного открытого ринга

## Изменения в проекте

### 1. База данных (Supabase)

#### Новая таблица `matches`
Создан файл `supabase/matches_schema.sql` который добавляет таблицу для хранения пар:

```sql
CREATE TABLE public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id TEXT NOT NULL,
    match_order INTEGER NOT NULL DEFAULT 0,
    
    -- Red corner fighter
    red_full_name TEXT NOT NULL,
    red_club TEXT NOT NULL,
    red_age INTEGER,
    red_weight_kg NUMERIC(5,1),
    red_fights_total INTEGER DEFAULT 0,
    red_wins_total INTEGER DEFAULT 0,
    red_application_id UUID,
    
    -- Blue corner fighter
    blue_full_name TEXT NOT NULL,
    blue_club TEXT NOT NULL,
    blue_age INTEGER,
    blue_weight_kg NUMERIC(5,1),
    blue_fights_total INTEGER DEFAULT 0,
    blue_wins_total INTEGER DEFAULT 0,
    blue_application_id UUID,
    
    -- Match result
    result TEXT CHECK (result IN ('red', 'blue', 'draw')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**RLS политики:**
- SELECT: разрешён всем (публичный доступ)
- INSERT/UPDATE/DELETE: только для аутентифицированных пользователей

### 2. Типы TypeScript

#### Обновлён `src/types/index.ts`
Добавлены дополнительные поля в тип `Corner`:

```typescript
export type Corner = {
  fullName: string;
  club: string;
  age?: number;
  weightKg?: number;
  fightsTotal?: number;
  winsTotal?: number;
};
```

#### Обновлён `src/lib/supabase/database.types.ts`
Добавлены типы для таблицы `matches`.

### 3. Сервисы Supabase

#### Обновлён `src/lib/supabase/services.ts`
Добавлены функции для работы с матчами:

- `getMatchesForEvent(eventId)` - получение пар события (публичный доступ)
- `getAllMatches()` - получение всех пар
- `addMatchToSupabase(match)` - добавление пары (требует аутентификации)
- `addMatchesToSupabase(matches)` - добавление нескольких пар
- `updateMatchInSupabase(matchId, updates)` - обновление пары
- `deleteMatch(matchId)` - удаление пары
- `deleteMatchesForEvent(eventId)` - удаление всех пар события

### 4. Публичные API эндпоинты

#### `GET /api/open-rings/[eventId]/participants`
Возвращает список участников события.

**Ответ:**
```json
{
  "success": true,
  "eventId": "brekring-3-may-2026",
  "participants": [...],
  "count": 2
}
```

#### `GET /api/open-rings/[eventId]/matches`
Возвращает состав пар события.

**Ответ:**
```json
{
  "success": true,
  "eventId": "brekring-3-may-2026",
  "matches": [...],
  "count": 2
}
```

Оба эндпоинта:
- Поддерживают CORS (доступ из любого домена)
- Работают как с Supabase, так и с локальным хранилищем
- Не раскрывают конфиденциальные данные (контакты)

### 5. Документация

Создан файл `THIRD_PARTY_API_GUIDE.md` с полной документацией API, включая:
- Описание эндпоинтов
- Примеры ответов
- Примеры кода на JavaScript, Python и cURL
- CORS заголовки
- Ограничения и рекомендации

## Как использовать

### Настройка базы данных

1. Выполните SQL из `supabase/matches_schema.sql` в Supabase SQL Editor
2. Убедитесь, что переменные окружения Supabase настроены

### Для сторонних разработчиков

```javascript
// Получение участников
const response = await fetch('https://your-domain.com/api/open-rings/brekring-3-may-2026/participants');
const data = await response.json();
console.log(data.participants);

// Получение состава пар
const response = await fetch('https://your-domain.com/api/open-rings/brekring-3-may-2026/matches');
const data = await response.json();
console.log(data.matches);
```

## Тестирование

1. Запустите `npm run lint` - проверка на ошибки линтера
2. Запустите `npm run tsc --noEmit` - проверка типов TypeScript
3. Запустите `npm run dev` и протестируйте API через браузер или cURL

## Примеры запросов

```bash
# Получить участников
curl https://localhost:3000/api/open-rings/brekring-3-may-2026/participants

# Получить пары
curl https://localhost:3000/api/open-rings/brekring-3-may-2026/matches
```

## Будущие улучшения

1. Добавить эндпоинт `GET /api/open-rings` для получения списка всех событий
2. Добавить пагинацию для больших списков
3. Добавить кэширование на стороне сервера
4. Добавить rate limiting для защиты от злоупотреблений
5. Добавить WebSocket поддержку для real-time обновлений