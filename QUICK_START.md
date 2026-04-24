# 🚀 БЫСТРЫЙ СТАРТ (Для нетерпеливых)

**Время: 20 минут до живого сайта**

---

## Шаг 1: Установите Git (если нет)

**Windows:**
- Скачайте: https://git-scm.com/download/win
- Установите (везде нажимайте "Next")

**Проверка:**
```bash
git --version
```

---

## Шаг 2: GitHub & Vercel (5 минут)

```bash
# 1. Войдите на https://github.com и заведите аккаунт (если нет)
# 2. Нажмите + → New repository
# 3. Назовите: brek-boxing-site
# 4. Выберите Public
# 5. Create repository (не нажимайте "Initialize with README")
```

**Скопируйте ссылку репозитория** (будет примерно так):
```
https://github.com/ВАШ_НИК/brek-boxing-site.git
```

---

## Шаг 3: Загрузите проект на GitHub

```bash
# Откройте PowerShell в папке проекта
# (Кликните ПКМ → Open PowerShell window here)

cd c:\Users\Mmia9\.cursor\projects\c-Users-Mmia9-Projects-brek-boxing-site

# Инициализируем Git
git init
git add .
git commit -m "Boxing site"

# Добавляем репозиторий (замените на вашу ссылку)
git remote add origin https://github.com/ВАШ_НИК/brek-boxing-site.git

# Загружаем
git branch -M main
git push -u origin main

# Введите логин GitHub и пароль (или PAT если требует)
```

✓ **Готово!** Проект на GitHub

---

## Шаг 4: Деплой на Vercel (3 минуты)

1. Откройте https://vercel.com
2. Нажмите "Sign Up" → выберите "Continue with GitHub"
3. Авторизуйте Vercel (нажмите "Authorize")
4. Нажмите "New Project"
5. Выберите репозиторий `brek-boxing-site`
6. Нажмите "Import"
7. Нажмите "Deploy"
8. **Ждите 1-2 минуты**... 🎉 **Готово!**

Vercel даст вам ссылку типа: `https://brek-boxing-site-abc123.vercel.app`

---

## Шаг 5: SMS (опционально - 5 минут)

**Если нужны смски при регистрации:**

```bash
# 1. Установите Twilio:
npm install twilio

# 2. Заведите аккаунт: https://www.twilio.com
# 3. Скопируйте Account SID, Auth Token, Phone Number

# 4. Создайте .env.local в корне проекта:
```

Содержимое `.env.local`:
```env
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...
```

```bash
# 5. Тестируйте локально:
npm run dev
# Откройте http://localhost:3000

# 6. Добавьте переменные в Vercel:
# - Vercel → Settings → Environment Variables
# - Добавьте 3 переменные (скопируйте из .env.local)

# 7. Сделайте push:
git add .
git commit -m "Add SMS"
git push
```

Vercel **автоматически** переделаёт и обновляет сайт! ✅

---

## Шаг 6: Собственный домен (опционально)

```bash
# 1. Купите домен на https://namecheap.com (~100 руб/год)
# 2. В Vercel → Settings → Domains
# 3. Добавьте домен
# 4. Обновите DNS (следуйте инструкциям)
# 5. Ждите 5-30 минут
```

---

## ✅ Готово!

| ✓ | Что | Ссылка |
|---|-----|--------|
| ✓ | Сайт в интернете | `https://brek-boxing-site.vercel.app` |
| ✓ | SMS при регистрации | (если настроили) |
| ✓ | Автоматическое обновление | При каждом push на GitHub |

---

## 🆘 Проблемы?

| Проблема | Решение |
|----------|---------|
| Git не найден | Установите с https://git-scm.com |
| "fatal: not a git repository" | Откройте PowerShell в папке проекта |
| Vercel не видит репо | Авторизуйте Vercel в GitHub Settings |
| SMS не работает | Проверьте .env.local и переменные в Vercel |
| "Cannot find module 'twilio'" | Запустите `npm install twilio` |

---

## 📞 Дальше?

- Полный гайд: [DEPLOYMENT_GUIDE_RU.md](DEPLOYMENT_GUIDE_RU.md)
- Примеры SMS: [SMS_USAGE_EXAMPLES.tsx](SMS_USAGE_EXAMPLES.tsx)
- Установка окружения: [ENV_SETUP.md](ENV_SETUP.md)

**Вопросы? Спросите!** 💪
