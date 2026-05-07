# Руководство по публичному API для сторонних клиентов

## Обзор

Этот документ описывает публичный API для получения информации об участниках и составе пар открытых рингов. API предназначен для сторонних клиентов, которые хотят интегрироваться с системой БРЭКринг.

## Базовый URL

```
https://your-domain.com/api/open-rings
```

## Доступные эндпоинты

### 1. Получение списка участников события

**GET** `/api/open-rings/{eventId}/participants`

Получение списка всех участников конкретного открытого ринга.

#### Параметры

| Параметр | Тип | Расположение | Обязательный | Описание |
|----------|-----|--------------|--------------|----------|
| eventId | string | path | да | ID события (например, `brekring-3-may-2026`) |

#### Ответ

**200 OK**

```json
{
  "success": true,
  "eventId": "brekring-3-may-2026",
  "participants": [
    {
      "id": "app-1234567890-abc123",
      "fullName": "Ivanov Ivan",
      "age": 25,
      "club": "Boxing Club Moscow",
      "weightKg": 75.5,
      "fightsTotal": 10,
      "winsTotal": 7,
      "experienceYears": 3,
      "experienceMonths": 6,
      "createdAt": "2026-05-10T10:30:00.000Z"
    },
    {
      "id": "app-1234567891-def456",
      "fullName": "Petrov Petr",
      "age": 22,
      "club": "Fight Club SPb",
      "weightKg": 72.0,
      "fightsTotal": 5,
      "winsTotal": 3,
      "experienceYears": 2,
      "experienceMonths": 0,
      "createdAt": "2026-05-11T14:20:00.000Z"
    }
  ],
  "count": 2
}
```

**Поля участника:**

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор заявки |
| fullName | string | ФИО участника |
| age | number | Возраст в годах |
| club | string | Название клуба |
| weightKg | number | Вес в килограммах |
| fightsTotal | number | Общее количество боёв |
| winsTotal | number | Количество побед |
| experienceYears | number | Лет опыта |
| experienceMonths | number | Дополнительных месяцев опыта (0-11) |
| createdAt | string | Дата и время регистрации (ISO 8601) |

---

### 2. Получение состава пар события

**GET** `/api/open-rings/{eventId}/matches`

Получение списка всех пар (боёв) конкретного открытого ринга.

#### Параметры

| Параметр | Тип | Расположение | Обязательный | Описание |
|----------|-----|--------------|--------------|----------|
| eventId | string | path | да | ID события (например, `brekring-3-may-2026`) |

#### Ответ

**200 OK**

```json
{
  "success": true,
  "eventId": "brekring-3-may-2026",
  "matches": [
    {
      "id": "match-1234567890-abc123",
      "order": 1,
      "red": {
        "fullName": "Ivanov Ivan",
        "club": "Boxing Club Moscow",
        "age": 25,
        "weightKg": 75.5,
        "fightsTotal": 10,
        "winsTotal": 7
      },
      "blue": {
        "fullName": "Petrov Petr",
        "club": "Fight Club SPb",
        "age": 22,
        "weightKg": 72.0,
        "fightsTotal": 5,
        "winsTotal": 3
      },
      "result": null
    },
    {
      "id": "match-1234567891-def456",
      "order": 2,
      "red": {
        "fullName": "Sidorov Sidor",
        "club": "Moscow Fighters",
        "age": 28,
        "weightKg": 80.0,
        "fightsTotal": 15,
        "winsTotal": 12
      },
      "blue": {
        "fullName": "Kuznetsov Kuzma",
        "club": "SPb Boxing",
        "age": 26,
        "weightKg": 79.5,
        "fightsTotal": 12,
        "winsTotal": 8
      },
      "result": "red"
    }
  ],
  "count": 2
}
```

**Поля пары (match):**

| Поле | Тип | Описание |
|------|-----|----------|
| id | string | Уникальный идентификатор боя |
| order | number | Порядковый номер боя в событии |
| red | object | Информация о бойце красного угла |
| red.fullName | string | ФИО бойца |
| red.club | string | Клуб бойца |
| red.age | number\|null | Возраст (может быть null) |
| red.weightKg | number\|null | Вес (может быть null) |
| red.fightsTotal | number\|null | Количество боёв (может быть null) |
| red.winsTotal | number\|null | Количество побед (может быть null) |
| blue | object | Информация о бойце синего угла |
| blue.fullName | string | ФИО бойца |
| blue.club | string | Клуб бойца |
| blue.age | number\|null | Возраст (может быть null) |
| blue.weightKg | number\|null | Вес (может быть null) |
| blue.fightsTotal | number\|null | Количество боёв (может быть null) |
| blue.winsTotal | number\|null | Количество побед (может быть null) |
| result | string\|null | Результат боя: `"red"`, `"blue"`, `"draw"` или `null` если бой не завершён |

---

## Коды ошибок

| Код | Описание |
|-----|----------|
| 200 | Успешный запрос |
| 400 | Неверные параметры запроса |
| 404 | Событие не найдено |
| 500 | Внутренняя ошибка сервера |

### Пример ответа с ошибкой

```json
{
  "success": false,
  "error": "Ошибка при загрузке участников"
}
```

---

## CORS (Cross-Origin Resource Sharing)

API поддерживает CORS и может быть вызван из любого домена. В ответах присутствуют следующие заголовки:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, OPTIONS
Access-Control-Allow-Headers: Content-Type
Access-Control-Max-Age: 86400
```

---

## Примеры использования

### JavaScript (Fetch API)

```javascript
// Получение участников
async function getParticipants(eventId) {
  const response = await fetch(`/api/open-rings/${eventId}/participants`);
  const data = await response.json();
  
  if (data.success) {
    return data.participants;
  }
  
  throw new Error(data.error);
}

// Получение состава пар
async function getMatches(eventId) {
  const response = await fetch(`/api/open-rings/${eventId}/matches`);
  const data = await response.json();
  
  if (data.success) {
    return data.matches;
  }
  
  throw new Error(data.error);
}

// Использование
const eventId = 'brekring-3-may-2026';

getParticipants(eventId)
  .then(participants => {
    console.log('Участники:', participants);
  })
  .catch(console.error);

getMatches(eventId)
  .then(matches => {
    console.log('Пары:', matches);
  })
  .catch(console.error);
```

### Python (requests)

```python
import requests

BASE_URL = "https://your-domain.com/api/open-rings"

def get_participants(event_id):
    """Получить список участников события"""
    response = requests.get(f"{BASE_URL}/{event_id}/participants")
    data = response.json()
    
    if data.get("success"):
        return data["participants"]
    
    raise Exception(data.get("error"))

def get_matches(event_id):
    """Получить состав пар события"""
    response = requests.get(f"{BASE_URL}/{event_id}/matches")
    data = response.json()
    
    if data.get("success"):
        return data["matches"]
    
    raise Exception(data.get("error"))

# Использование
event_id = "brekring-3-may-2026"

try:
    participants = get_participants(event_id)
    print(f"Участники ({len(participants)}):")
    for p in participants:
        print(f"  - {p['fullName']} ({p['club']})")
    
    matches = get_matches(event_id)
    print(f"\nПары ({len(matches)}):")
    for m in matches:
        print(f"  Бой {m['order']}: {m['red']['fullName']} vs {m['blue']['fullName']}")
        if m['result']:
            print(f"    Победитель: {m['result']}")
except Exception as e:
    print(f"Ошибка: {e}")
```

### cURL

```bash
# Получение участников
curl -X GET "https://your-domain.com/api/open-rings/brekring-3-may-2026/participants"

# Получение состава пар
curl -X GET "https://your-domain.com/api/open-rings/brekring-3-may-2026/matches"
```

---

## Доступные ID событий

Для получения списка доступных событий используйте эндпоинт:

**GET** `/api/open-rings` (в разработке)

Или обратитесь к странице `/open-rings` на сайте для получения списка актуальных событий.

Примеры ID событий:
- `brekring-3-may-2026`
- `brekring-4-may-2026`
- `brekring-5-june-2026`
- `brekring-6-june-2026`

---

## Ограничения

1. **Частота запросов**: В настоящее время ограничения на частоту запросов не применяются, но мы рекомендуем делать не более 60 запросов в минуту с одного IP-адреса.

2. **Данные**: API предоставляет только публичные данные. Контактная информация (телефон, email) участников не включается в ответы.

3. **Источники данных**: 
   - Если настроен Supabase, данные берутся из базы данных
   - Если Supabase не настроен, данные берутся из локального хранилища сервера (могут быть неполными)

---

## Поддержка

По вопросам интеграции и поддержки API обращайтесь:
- Email: support@brekring.ru
- GitHub: https://github.com/mmia93944-ai/brekring

---

## Версия API

Текущая версия: **1.0.0**

При внесении breaking changes версия API будет увеличена. Все изменения будут документированы в этом файле.