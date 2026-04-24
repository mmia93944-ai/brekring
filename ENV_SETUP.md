# Пример: .env.local

Создайте этот файл в корне проекта и заполните своими значениями.
**ВАЖНО:** Этот файл не должен коммиться на GitHub!

```env
# Twilio SMS
TWILIO_ACCOUNT_SID=your_twilio_account_sid_here
TWILIO_AUTH_TOKEN=your_twilio_auth_token_here
TWILIO_PHONE_NUMBER=+your_twilio_phone_number
```

## Откуда взять эти значения?

1. Зайдите на https://www.twilio.com/console
2. Вход в аккаунт
3. В левом меню найдите "Account Info"
4. Скопируйте:
   - **Account SID** → `TWILIO_ACCOUNT_SID`
   - **Auth Token** → `TWILIO_AUTH_TOKEN`
5. В левом меню найдите "Phone Numbers" → "Manage Phone Numbers"
6. Скопируйте номер телефона (например, +1234567890) → `TWILIO_PHONE_NUMBER`

## Локальное тестирование

После добавления переменных:

```bash
npm run dev
```

Откройте [http://localhost:3000/api/send-sms](http://localhost:3000/api/send-sms)
(При GET запросе вернёт 405, но это нормально)

Для отправки используйте POST запрос (например, через Postman или curl):

```bash
curl -X POST http://localhost:3000/api/send-sms \
  -H "Content-Type: application/json" \
  -d '{"toNumber":"+79999999999","message":"Привет! Это тест SMS"}'
```

## Для продакшена (Vercel)

Добавьте те же переменные в Vercel Dashboard:
- Settings → Environment Variables
