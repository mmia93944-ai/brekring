# ✅ ЧЕКЛИСТ ПЕРВОГО РАЗВЁРТЫВАНИЯ

Используйте этот чеклист чтобы ничего не пропустить!

---

## ФАЗА 1: ЛОКАЛЬНАЯ ПОДГОТОВКА

- [ ] **Git установлен?**
  ```bash
  git --version
  ```
  Если ошибка → скачайте https://git-scm.com/download/win

- [ ] **Node.js установлен?**
  ```bash
  node --version
  npm --version
  ```
  Если ошибка → скачайте https://nodejs.org (LTS версию)

- [ ] **Проект работает локально?**
  ```bash
  cd c:\Users\Mmia9\.cursor\projects\c-Users-Mmia9-Projects-brek-boxing-site
  npm install
  npm run dev
  ```
  Откройте http://localhost:3000 ✓

- [ ] **.env.local создан?** (если нужны смски)
  ```
  TWILIO_ACCOUNT_SID=...
  TWILIO_AUTH_TOKEN=...
  TWILIO_PHONE_NUMBER=...
  ```

- [ ] **.gitignore обновлён?**
  - [ ] `.env.local` в .gitignore ✓
  - [ ] `node_modules/` в .gitignore ✓

---

## ФАЗА 2: GITHUB (Хранилище кода)

- [ ] **GitHub аккаунт создан?**
  https://github.com/signup

- [ ] **Репозиторий создан?**
  - Названи: `brek-boxing-site`
  - Тип: Public
  - **Без** "Initialize with README"

- [ ] **Код загружен на GitHub?**
  ```bash
  git init
  git add .
  git commit -m "Boxing site"
  git remote add origin https://github.com/ВАШ_НИК/brek-boxing-site.git
  git branch -M main
  git push -u origin main
  ```
  ✓ Проверьте https://github.com/ВАШ_НИК/brek-boxing-site

---

## ФАЗА 3: VERCEL (Облачный хостинг)

- [ ] **Vercel аккаунт создан?**
  https://vercel.com/signup
  (Выберите "Continue with GitHub")

- [ ] **Проект импортирован?**
  - Нажмите "New Project"
  - Выберите `brek-boxing-site`
  - Нажмите "Import"

- [ ] **Переменные окружения добавлены?** (если используете SMS)
  - Settings → Environment Variables
  - [ ] `TWILIO_ACCOUNT_SID`
  - [ ] `TWILIO_AUTH_TOKEN`
  - [ ] `TWILIO_PHONE_NUMBER`

- [ ] **Нажали Deploy?**
  - Нажмите "Deploy"
  - Ждите зелёного статуса ✓

- [ ] **Получили ссылку?**
  Сайт доступен по: https://brek-boxing-site-ххххх.vercel.app

---

## ФАЗА 4: ТЕСТИРОВАНИЕ

- [ ] **Сайт открывается?** ✓
- [ ] **Кнопки работают?** ✓
- [ ] **Форма работает?** ✓
- [ ] **SMS отправляется?** (если настроили) ✓

---

## ФАЗА 5: СОБСТВЕННЫЙ ДОМЕН (опционально)

- [ ] **Домен куплен?**
  https://namecheap.com или https://reg.ru

- [ ] **Домен подключен в Vercel?**
  - Settings → Domains
  - Добавьте домен
  - Обновите DNS

- [ ] **Домен работает?**
  https://brek-boxing.ru (ваш домен)

---

## ФАЗА 6: АВТОМАТИЗАЦИЯ (Будущее)

Теперь при каждом обновлении кода:

```bash
git add .
git commit -m "Новые изменения"
git push
```

→ **Vercel автоматически** переделает и обновит сайт! 🤖

---

## 🎯 ФИНАЛЬНАЯ ПРОВЕРКА

| Компонент | Статус | Примечание |
|-----------|--------|-----------|
| Локальный запуск | [ ] ✓ | `npm run dev` работает |
| GitHub | [ ] ✓ | Код на https://github.com |
| Vercel | [ ] ✓ | Сайт в интернете |
| SMS | [ ] ✓ | (опционально) |
| Домен | [ ] ✓ | (опционально) |

---

## 🆘 ЕСЛИ ЧТО-ТО НЕ РАБОТАЕТ

**Проблема:** Git не найден
- **Решение:** Установите https://git-scm.com/download/win

**Проблема:** "fatal: not a git repository"
- **Решение:** Откройте PowerShell в папке проекта

**Проблема:** "Cannot push to GitHub"
- **Решение:** 
  - Введите username@github.com
  - Пароль замените на Personal Access Token
  - Создайте на https://github.com/settings/tokens

**Проблема:** Vercel не видит репозиторий
- **Решение:** 
  - Выйдите из Vercel
  - Заново авторизуйтесь через GitHub
  - Settings → Connected to GitHub → Reauthorize

**Проблема:** SMS не отправляется
- **Решение:**
  - Проверьте `.env.local` локально
  - Проверьте Environment Variables в Vercel
  - Проверьте баланс на https://www.twilio.com/console

---

## 📞 КОГДА ПОЛУЧИЛОСЬ!

Отправьте сообщение с вашей ссылкой друзьям! 🎉

```
Привет! Вот мой боксёрский сайт: https://brek-boxing.vercel.app
Это Next.js + Vercel + SMS интеграция!
```

---

**Удачи! Вы круты! 💪**
