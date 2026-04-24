# 📱 ПОЛНЫЙ ПЛАН РАЗВЁРТЫВАНИЯ САЙТА БОКСЁРСКОГО КЛУБА

*Для новичков - пошаговая инструкция*

---

## 🎯 ЧТО МЫ БУДЕМ ДЕЛАТЬ

1. **Подготовка проекта** — проверка локально
2. **Выбор хостинга** — где разместить сайт
3. **Загрузка на интернет** — деплой на сервер
4. **Подключение SMS** — отправка смс при регистрации
5. **Настройка домена** — ваш собственный адрес сайта

---

## ✅ ЭТАП 1: ЛОКАЛЬНАЯ ПРОВЕРКА (5 минут)

Сначала убедимся, что всё работает на вашем компьютере:

```bash
# Перейдите в папку проекта
cd c:\Users\Mmia9\.cursor\projects\c-Users-Mmia9-Projects-brek-boxing-site

# Установите зависимости (один раз)
npm install

# Запустите локально
npm run dev
```

**Что должно произойти:**
- Откроется [http://localhost:3000](http://localhost:3000)
- Вы увидите сайт боксёрского клуба
- Нажмите Ctrl+C чтобы остановить

✓ Если всё работает — переходим к этапу 2

---

## 🚀 ЭТАП 2: ВЫБОР ХОСТИНГА (Рекомендация для Next.js)

### **ВАРИАНТ 1: VERCEL ⭐ (Рекомендуется для Next.js)**

**Почему:** Создатели Next.js, самый простой способ

**Стоимость:** Бесплатно (с ограничениями) или от $20/месяц

**Как:**

1. Заведите аккаунт: https://vercel.com (войдите через GitHub)
2. Нажмите "New Project"
3. Выберите свой репозиторий GitHub с проектом
4. Нажмите "Deploy" — готово! 🎉

**Плюсы:**
- Деплой одной кнопкой
- Автоматическое обновление с GitHub
- Бесплатный SSL (HTTPS)

---

### **ВАРИАНТ 2: NETLIFY**

**Стоимость:** Бесплатно (с ограничениями) или от $19/месяц

**Как:**

1. Заведите аккаунт: https://netlify.com
2. Подключите GitHub репозиторий
3. Выберите ветку (main)
4. Нажмите "Deploy"

---

### **ВАРИАНТ 3: HEROKU / RENDER (Если нужен собственный сервер)**

**Стоимость:** От $7/месяц (более сложно для новичка)

---

## 📤 ЭТАП 3: ЗАГРУЗКА НА GITHUB (Обязательно для Vercel/Netlify)

Хостинги нужен доступ к вашему коду. Используем GitHub:

### **Шаг 1: Заведите GitHub аккаунт**

1. Откройте https://github.com
2. Нажмите "Sign up"
3. Подтвердите почту

### **Шаг 2: Создайте репозиторий**

1. Нажмите "+" → "New repository"
2. Назовите: `brek-boxing-site`
3. Выберите "Public"
4. Нажмите "Create repository"

### **Шаг 3: Загрузите проект на GitHub**

```bash
# Перейдите в папку проекта
cd c:\Users\Mmia9\.cursor\projects\c-Users-Mmia9-Projects-brek-boxing-site

# Инициализируем Git
git init
git add .
git commit -m "Initial commit - boxing site"

# Добавляем удалённый репозиторий (замените USERNAME на ваш ник GitHub)
git remote add origin https://github.com/USERNAME/brek-boxing-site.git

# Загружаем на GitHub
git branch -M main
git push -u origin main
```

✓ Теперь ваш проект на GitHub!

---

## 📱 ЭТАП 4: ПОДКЛЮЧЕНИЕ SMS (Для регистрации)

### **Используем TWILIO (самый простой вариант)**

**Стоимость:** Бесплатно первые $10, потом платные

#### **Шаг 1: Заведите аккаунт Twilio**

1. Откройте https://www.twilio.com
2. Нажмите "Sign up" или "Try for free"
3. Подтвердите почту
4. После регистрации получите:
   - `Account SID`
   - `Auth Token`
   - Номер телефона (например, +1234567890)

#### **Шаг 2: Установите библиотеку**

```bash
npm install twilio
```

#### **Шаг 3: Создайте API маршрут для отправки SMS**

Создайте файл: `src/app/api/send-sms/route.ts`

```typescript
import { NextRequest, NextResponse } from 'next/server';

const twilio = require('twilio');

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromNumber = process.env.TWILIO_PHONE_NUMBER;

const client = twilio(accountSid, authToken);

export async function POST(request: NextRequest) {
  try {
    const { toNumber, message } = await request.json();

    // Проверка номера (должен быть в формате +7...)
    if (!toNumber || !message) {
      return NextResponse.json(
        { error: 'Номер телефона и сообщение обязательны' },
        { status: 400 }
      );
    }

    // Отправляем SMS
    const sms = await client.messages.create({
      body: message,
      from: fromNumber,
      to: toNumber,
    });

    return NextResponse.json({
      success: true,
      messageId: sms.sid,
    });
  } catch (error) {
    console.error('Ошибка SMS:', error);
    return NextResponse.json(
      { error: 'Ошибка отправки SMS' },
      { status: 500 }
    );
  }
}
```

#### **Шаг 4: Добавьте переменные окружения**

Создайте файл `.env.local` в корне проекта:

```env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

#### **Шаг 5: Используйте в форме регистрации**

Найдите компонент регистрации и добавьте:

```typescript
// В компоненте регистрации
const handleRegistration = async (phoneNumber: string, name: string) => {
  try {
    // Отправляем SMS
    const response = await fetch('/api/send-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        toNumber: phoneNumber,
        message: `Привет, ${name}! Вы зарегистрировались на БРЭК Boxing Club. Спасибо!`,
      }),
    });

    if (response.ok) {
      console.log('SMS отправлена!');
      // Ваша логика после успешной отправки
    }
  } catch (error) {
    console.error('Ошибка:', error);
  }
};
```

---

## 🌐 ЭТАП 5: ДЕПЛОЙ НА VERCEL (Пошагово)

### **Шаг 1: Подготовьте переменные для продакшена**

В `.env.local` у вас есть тестовые значения. Для продакшена нужны реальные.

**Важно:** Никогда не коммитьте `.env.local` на GitHub! Добавьте в `.gitignore`:

```
.env.local
.env*.local
```

### **Шаг 2: Загрузите переменные в Vercel**

1. Откройте https://vercel.com → ваш проект
2. Нажмите "Settings" → "Environment Variables"
3. Добавьте:
   - `TWILIO_ACCOUNT_SID` = ваше значение
   - `TWILIO_AUTH_TOKEN` = ваше значение
   - `TWILIO_PHONE_NUMBER` = ваше значение

### **Шаг 3: Деплой**

1. Сделайте коммит с кодом:

```bash
git add .
git commit -m "Add SMS integration"
git push origin main
```

2. Vercel **автоматически** заметит изменения на GitHub и разместит новую версию!

3. Откройте ссылку, которую дал Vercel (например: `https://brek-boxing-site.vercel.app`)

✓ Ваш сайт в интернете! 🎉

---

## 🌍 ЭТАП 6: ПОДКЛЮЧЕНИЕ СОБСТВЕННОГО ДОМЕНА

Если хотите вместо `brek-boxing-site.vercel.app` иметь `brek-boxing.ru`:

1. **Купите домен**:
   - На https://namecheap.com или https://reg.ru
   - Стоимость: ~100-200 руб/год

2. **Подключите к Vercel**:
   - Vercel → Settings → Domains
   - Нажмите "Add Domain"
   - Введите `brek-boxing.ru`
   - Следуйте инструкциям (обновите DNS)

3. **Ждите** (5-30 минут) пока DNS обновится

---

## 🔒 БЕЗОПАСНОСТЬ: ЧТО НЕЛЬЗЯ ДЕЛАТЬ

❌ **Никогда не коммитьте:**
- `.env.local` файлы с ключами
- Пароли, токены, API ключи
- Секретные данные

✓ **Всегда используйте:**
- Environment variables в Vercel
- `.gitignore` для чувствительных файлов

---

## 📊 ПРОВЕРОЧНЫЙ СПИСОК

- [ ] Проект работает локально (`npm run dev`)
- [ ] GitHub аккаунт создан
- [ ] Проект загружен на GitHub
- [ ] Vercel аккаунт создан
- [ ] Проект подключен к Vercel
- [ ] Twilio аккаунт создан (опционально)
- [ ] API маршрут для SMS создан
- [ ] Переменные окружения добавлены в Vercel
- [ ] Сайт доступен в интернете
- [ ] SMS отправляется при регистрации

---

## 🆘 ЧАСТЫЕ ОШИБКИ

### **Ошибка: "Cannot find module 'next'"**
```bash
npm install
```

### **Ошибка: "TWILIO_ACCOUNT_SID is undefined"**
- Проверьте `.env.local` файл
- Перезагрузите сервер: Ctrl+C и `npm run dev`
- В Vercel проверьте Environment Variables

### **Ошибка: "SMS не отправляется в продакшене"**
- Убедитесь, что переменные в Vercel установлены
- Номер телефона должен быть в формате: `+7XXXXXXXXXX`
- Проверьте баланс на Twilio (нужно минимум $1)

---

## 📞 ПОДДЕРЖКА

Если что-то не работает:

1. **Откройте консоль браузера** (F12) → Console — ищите красные ошибки
2. **Проверьте логи** в Vercel → Deployments → View logs
3. **Прочитайте документацию:**
   - Next.js: https://nextjs.org/docs
   - Vercel: https://vercel.com/docs
   - Twilio: https://www.twilio.com/docs

---

## 🎓 ДОПОЛНИТЕЛЬНОЕ ОБУЧЕНИЕ

**Если хотите глубже разобраться:**

1. **Git/GitHub:** https://git-scm.com/book/ru (бесплатная книга)
2. **Next.js:** https://nextjs.org/learn
3. **REST API:** https://restfulapi.net
4. **TypeScript:** https://www.typescriptlang.org/docs

---

**Успехов в развёртывании! 💪**

Если нужна помощь на каком-то этапе — спросите конкретный вопрос!
