# 📚 СПРАВОЧНИК И РЕСУРСЫ

Полезные ссылки и материалы для изучения

---

## 🎥 ВИДЕОУРОКИ (На русском)

### Git & GitHub

| Тема | Ссылка | Длина |
|------|--------|--------|
| Git для начинающих | https://www.youtube.com/watch?v=jHZL64l-qvY | 30 мин |
| GitHub за 10 минут | https://www.youtube.com/watch?v=Yq_8z5nNWUg | 10 мин |
| Первый проект на GitHub | https://www.youtube.com/watch?v=EGovF9-AICE | 20 мин |

### Next.js

| Тема | Ссылка | Длина |
|------|--------|--------|
| Next.js для новичков | https://www.youtube.com/watch?v=EgUXS19JWFE | 45 мин |
| Next.js + API Routes | https://www.youtube.com/watch?v=0WiaSz6Gp0I | 30 мин |
| Деплой на Vercel | https://www.youtube.com/watch?v=fHjNqvvHpAc | 15 мин |

### SMS & Twilio

| Тема | Ссылка | Длена |
|------|--------|--------|
| Twilio для новичков | https://www.youtube.com/watch?v=PiVkXGXn7I4 | 20 мин |
| SMS через API | https://www.youtube.com/watch?v=37k6L96YqbA | 25 мин |

---

## 📖 ОФИЦИАЛЬНАЯ ДОКУМЕНТАЦИЯ

### Next.js
- **Главная:** https://nextjs.org
- **Документация:** https://nextjs.org/docs
- **API Routes:** https://nextjs.org/docs/pages/building-your-application/routing/api-routes
- **Деплой:** https://nextjs.org/docs/deployment

### Vercel
- **Главная:** https://vercel.com
- **Документация:** https://vercel.com/docs
- **Настройка домена:** https://vercel.com/docs/concepts/projects/domains

### GitHub
- **Главная:** https://github.com
- **Документация:** https://docs.github.com
- **Git Handbook:** https://guides.github.com/introduction/git-handbook/

### Twilio
- **Главная:** https://www.twilio.com
- **Node.js SDK:** https://github.com/twilio/twilio-node
- **REST API:** https://www.twilio.com/docs/sms/api

---

## 🛠️ ИНСТРУМЕНТЫ

| Инструмент | Назначение | Ссылка |
|-----------|-----------|--------|
| Git | Версионирование кода | https://git-scm.com |
| Node.js | Среда выполнения JavaScript | https://nodejs.org |
| Visual Studio Code | Редактор кода | https://code.visualstudio.com |
| Cursor IDE | Продвинутый редактор с AI | https://cursor.com |
| Postman | Тестирование API | https://www.postman.com |
| Thunder Client | Альтернатива Postman | https://www.thunderclient.com |

---

## 💰 УСЛУГИ И СЕРВИСЫ

| Сервис | Использование | Стоимость |
|--------|----------------|-----------|
| Vercel | Хостинг сайта | Бесплатно - $20+/мес |
| GitHub | Git хранилище | Бесплатно |
| Twilio | SMS отправка | Бесплатно - по использованию |
| Namecheap | Домен | $8-15/год |
| Reg.ru | Домен (РФ) | 100-300 руб/год |

---

## 🔧 КОМАНДЫ GIT (Шпаргалка)

```bash
# Инициализация
git init                              # Создать репозиторий
git clone <url>                       # Клонировать репозиторий

# Работа с изменениями
git status                            # Посмотреть изменения
git add .                             # Добавить все файлы
git add <file>                        # Добавить конкретный файл
git commit -m "Сообщение"             # Сохранить изменения
git push                              # Загрузить на GitHub
git pull                              # Скачать обновления с GitHub

# Ветки
git branch                            # Посмотреть ветки
git checkout -b <имя>                # Создать новую ветку
git switch main                       # Переключиться на main

# История
git log                               # Посмотреть историю
git diff                              # Посмотреть различия

# Отмена
git restore <file>                    # Отменить изменения в файле
git reset HEAD~1                      # Отменить последний коммит
```

---

## 📱 КОМАНДЫ NPM (Шпаргалка)

```bash
# Установка
npm install                           # Установить зависимости
npm install <package>                 # Установить пакет
npm install -g <package>              # Установить глобально

# Запуск
npm run dev                           # Разработка (localhost:3000)
npm run build                         # Сборка для продакшена
npm run start                         # Запуск продакшена
npm run lint                          # Проверка кода

# Обновление
npm update                            # Обновить зависимости
npm outdated                          # Посмотреть устаревшие пакеты

# Очистка
npm cache clean --force               # Очистить кэш
rm -r node_modules package-lock.json  # Переустановить
```

---

## 🐛 ОТЛАДКА И ЛОГИРОВАНИЕ

### Логирование в браузере

```typescript
// Открыть консоль: F12 → Console

console.log('Информация');           // Обычное сообщение
console.error('Ошибка!');            // Ошибка (красное)
console.warn('Предупреждение');      // Предупреждение (жёлтое)
console.table(data);                 // Таблица
```

### Логирование в Vercel

1. Откройте https://vercel.com
2. Выберите проект
3. Нажмите "Deployments" → последний деплой → "View Logs"
4. Увидите все логи, включая ошибки

---

## ❓ ЧАСТЫЕ ВОПРОСЫ

### Q: Где хранятся мои данные?
**A:** По умолчанию в `localStorage` браузера. Для продакшена нужна БД (например, Firebase, Supabase).

### Q: Как обновить сайт?
**A:** Сделайте `git push` → Vercel автоматически переделает сайт!

### Q: Где найти логи ошибок?
**A:** 
- Локально: F12 в браузере (Console)
- На Vercel: Dashboard → Deployments → View Logs

### Q: Можно ли сделать сайт приватным?
**A:** Да! В Vercel → Settings → Environment Variables добавьте пароль.

### Q: Сколько стоит хостинг?
**A:** Vercel бесплатна для небольших проектов, потом $20+/месяц.

### Q: Как добавить БД?
**A:** Используйте Firebase (бесплатно) или Supabase (PostgreSQL).

---

## 🎓 ПУТЬ ОБУЧЕНИЯ

### Неделя 1: Основы
- [ ] Git и GitHub
- [ ] Первый проект на GitHub
- [ ] Деплой на Vercel

### Неделя 2: Next.js
- [ ] API Routes
- [ ] Переменные окружения
- [ ] Интеграция с внешними сервисами

### Неделя 3: Интеграции
- [ ] Twilio SMS
- [ ] Firebase для базы данных
- [ ] Email отправка

### Неделя 4: Оптимизация
- [ ] Производительность
- [ ] SEO
- [ ] Analytics

---

## 💼 ЧТО ИЗУЧИТЬ ДАЛЬШЕ

1. **Базы данных**
   - PostgreSQL
   - MongoDB
   - Firebase

2. **Аутентификация**
   - NextAuth.js
   - Auth0
   - JWT

3. **Платежи**
   - Stripe
   - Yandex.Kassa (ЮMoney)

4. **Email**
   - SendGrid
   - Mailgun
   - Resend

---

## 🤝 ГДЕ НАЙТИ ПОМОЩЬ

| Ресурс | Описание |
|--------|----------|
| Stack Overflow | https://stackoverflow.com (англ) |
| Хабр | https://habr.com (рус) |
| Reddit r/webdev | https://reddit.com/r/webdev |
| Discord сообщества | Поиск по "Next.js Discord" |
| GitHub Issues | Официальные проблемы проектов |

---

## 📞 КОНТАКТЫ ПОДДЕРЖКИ

**Vercel Support:** https://vercel.com/support
**Twilio Support:** https://support.twilio.com
**GitHub Support:** https://support.github.com

---

**Удачи в изучении! 🚀**
