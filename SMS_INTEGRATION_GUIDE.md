# 📲 ИНТЕГРАЦИЯ SMS В ФОРМУ РЕГИСТРАЦИИ

Пошаговая инструкция для вашего проекта

---

## Шаг 1: Установите Twilio (один раз)

```bash
npm install twilio
```

---

## Шаг 2: Создайте файл `.env.local`

В **корне проекта** создайте файл `.env.local` с содержимым:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+12345678900
```

**Откуда взять значения?**
1. Зайдите на https://www.twilio.com/console
2. Скопируйте **Account SID** и **Auth Token**
3. В левом меню "Phone Numbers" → скопируйте номер

---

## Шаг 3: Создайте API для отправки SMS

Сохраните как [src/app/api/send-sms/route.ts](src/app/api/send-sms/route.ts)

*(Этот файл уже создан в проекте)*

---

## Шаг 4: Используйте в компоненте регистрации

Найдите компонент регистрации (вероятно, в `src/components/events/ring-registration/`) и добавьте:

### Вариант А: Отправка SMS при успешной регистрации

```typescript
// В компоненте формы регистрации

async function onSubmitRegistration(formData: RegistrationData) {
  try {
    // 1. Сохраняем данные
    // ... ваш существующий код ...
    
    // 2. Отправляем SMS
    if (formData.phone) {
      await sendSMS({
        toNumber: formData.phone,
        message: `Привет, ${formData.name}! Ваша заявка принята. Спасибо за регистрацию в БРЭК Boxing Club! 🥊`,
      });
    }
    
    // 3. Показываем успешное сообщение
    toast.success('Заявка принята! SMS отправлена');
  } catch (error) {
    console.error('Ошибка:', error);
    toast.error('Ошибка при регистрации');
  }
}

// Функция отправки SMS
async function sendSMS(params: { toNumber: string; message: string }) {
  const response = await fetch('/api/send-sms', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });
  
  if (!response.ok) {
    throw new Error('Ошибка отправки SMS');
  }
  
  return response.json();
}
```

---

## Шаг 5: Форматирование номера телефона

Добавьте валидацию номера:

```typescript
// Функция для форматирования и валидации номера
function formatPhoneNumber(phone: string): string {
  // Удаляем все кроме цифр
  const digits = phone.replace(/\D/g, '');
  
  // Если начинается с 7, добавляем +
  if (digits.startsWith('7') && digits.length === 11) {
    return '+' + digits;
  }
  
  // Если начинается с 8, заменяем на 7
  if (digits.startsWith('8') && digits.length === 11) {
    return '+7' + digits.slice(1);
  }
  
  // Если уже есть +, оставляем как есть
  if (phone.startsWith('+')) {
    return phone;
  }
  
  throw new Error('Неверный формат номера. Используйте: +79999999999');
}

// Использование в форме
const phoneFormatted = formatPhoneNumber(formData.phone);
await sendSMS({
  toNumber: phoneFormatted,
  message: '...',
});
```

---

## Шаг 6: Обработка ошибок

```typescript
async function sendSMSWithErrorHandling(phone: string, name: string) {
  try {
    // Валидация номера
    if (!phone) {
      throw new Error('Номер телефона не введён');
    }

    const formattedPhone = formatPhoneNumber(phone);

    // Отправка SMS
    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toNumber: formattedPhone,
        message: `Привет, ${name}! Ваша заявка на БРЭК Boxing Club принята! 🥊`,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Ошибка отправки SMS');
    }

    // Успех!
    return { success: true };
  } catch (error) {
    console.error('SMS Error:', error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Неизвестная ошибка'
    };
  }
}
```

---

## Шаг 7: Тестирование локально

```bash
# 1. Запустите проект
npm run dev

# 2. Откройте http://localhost:3000/api/send-sms
# Вы увидите ошибку 405 (это нормально, т.к. это POST маршрут)

# 3. Тестируйте через Postman (скачайте на https://www.postman.com):
# - Метод: POST
# - URL: http://localhost:3000/api/send-sms
# - Body (JSON):
{
  "toNumber": "+79999999999",
  "message": "Привет! Это тест SMS"
}

# 4. Или используйте curl в PowerShell:
Invoke-WebRequest -Uri "http://localhost:3000/api/send-sms" -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"toNumber":"+79999999999","message":"Тест SMS"}'
```

---

## Шаг 8: Развёртывание на Vercel

```bash
# 1. Добавьте переменные в Vercel Dashboard:
# Settings → Environment Variables:
# - TWILIO_ACCOUNT_SID
# - TWILIO_AUTH_TOKEN
# - TWILIO_PHONE_NUMBER

# 2. Сделайте git push:
git add .
git commit -m "Add SMS integration"
git push origin main

# 3. Vercel автоматически переделает сайт!
```

---

## 💡 ПРИМЕРЫ СООБЩЕНИЙ

### Регистрация на событие
```
Привет, Иван! Вы зарегистрировались на "БРЕKF Cup 2026". 
Дата: 25.04.2026. Место: СВАО Москва. 
Спасибо за регистрацию в БРЭК Boxing Club! 🥊
```

### Подтверждение заявки в ринг
```
Привет, Иван! Ваша заявка в ринг принята! 
Ринг №3. Соперник: Алексей Петров. 
Удачи в бою! 💪
```

### Напоминание о событии
```
Иван, напоминаем! "БРЕK Cup 2026" завтра в 12:00 в СВАО.
Адрес: ул. Большая Сухаревская, 3. Не опаздывайте! 🥊
```

### Коды подтверждения
```
Код подтверждения: 123456
Действителен 10 минут.
```

---

## 🔒 БЕЗОПАСНОСТЬ

### Что НЕ делайте:
❌ Не коммитьте `.env.local` на GitHub
❌ Не делитесь Twilio ключами публично
❌ Не отправляйте SMS без согласия пользователя

### Что делайте:
✅ Используйте `.env.local` для локальных тестов
✅ Используйте Environment Variables в Vercel для продакшена
✅ Добавьте `.env.local` в `.gitignore`
✅ Проверяйте номер телефона перед отправкой
✅ Добавьте rate-limiting (не более N SMS в минуту)

---

## 📊 МОНИТОРИНГ

### В Twilio Console:
1. Откройте https://www.twilio.com/console
2. В левом меню "Logs" → "SMS"
3. Видите все отправленные смски с статусами:
   - ✅ Delivered (доставлена)
   - ⏳ Queued (в очереди)
   - ❌ Failed (ошибка)

### В Vercel Logs:
1. Откройте https://vercel.com
2. Выберите проект
3. "Deployments" → "View Logs"
4. Ищите логи API маршрута

---

## 🆘 РЕШЕНИЕ ПРОБЛЕМ

| Проблема | Решение |
|----------|---------|
| SMS не отправляется | Проверьте переменные в `.env.local` |
| "Cannot find module 'twilio'" | Запустите `npm install twilio` |
| SMS отправляется, но не приходит | Проверьте номер телефона (должен быть +7...) |
| "Ошибка 401 Unauthorized" | Проверьте Account SID и Auth Token |
| Баланс закончился | Пополните на https://www.twilio.com/console/billing |

---

## ✅ КОНТРОЛЬНЫЙ СПИСОК

- [ ] Twilio установлен: `npm install twilio`
- [ ] `.env.local` создан с переменными Twilio
- [ ] `.env.local` добавлен в `.gitignore`
- [ ] API маршрут создан: `src/app/api/send-sms/route.ts`
- [ ] Интегрирован в компонент регистрации
- [ ] Работает локально: `npm run dev`
- [ ] Протестирован через Postman
- [ ] Переменные добавлены в Vercel
- [ ] Развёрнуто на Vercel: `git push`
- [ ] SMS отправляется из продакшена ✓

---

**Готово к использованию! 🚀**
