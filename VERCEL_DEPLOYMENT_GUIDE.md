# Vercel Deployment Guide with Supabase

## Важно: Настройка переменных окружения на Vercel

Чтобы ваш сайт работал на Vercel с базой данных Supabase, нужно добавить переменные окружения в настройках Vercel.

### Шаг 1: Добавьте переменные окружения в Vercel

1. Зайдите в ваш проект на [Vercel Dashboard](https://vercel.com/dashboard)
2. Выберите ваш проект `brekring`
3. Перейдите в **Settings** → **Environment Variables**
4. Нажмите **Add New** и добавьте две переменные:

#### Переменная 1:
- **Key**: `NEXT_PUBLIC_SUPABASE_URL`
- **Value**: `https://udlqhkjfhwsnczpsqkhv.supabase.co`
- **Environments**: Выберите все (Production, Preview, Development)

#### Переменная 2:
- **Key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **Value**: `sb_publishable_eg4gAjdWMa5Pt1bdyiLiNA_KKczTKUo`
- **Environments**: Выберите все (Production, Preview, Development)

### Шаг 2: Перезадеплойте проект

После добавления переменных окружения:

1. Перейдите в **Deployments** в вашем проекте Vercel
2. Найдите последний деплой
3. Нажмите на три точки (**...**) → **Redeploy**
4. Подтвердите перезаплой

ИЛИ сделайте новый пуш в репозиторий:
```bash
git add .
git commit -m "Update Supabase configuration"
git push origin main
```

### Шаг 3: Проверьте базу данных Supabase

Убедитесь, что вы выполнили SQL скрипт для создания таблицы:

1. Зайдите в [Supabase Dashboard](https://supabase.com/dashboard)
2. Выберите ваш проект `udlqhkjfhwsnczpsqkhv`
3. Перейдите在 **SQL Editor**
4. Выполните содержимое файла `supabase/schema.sql`

Этот скрипт создаст таблицу `registration_applications` для хранения заявок участников.

### Шаг 4: Протестируйте

1. Откройте ваш сайт на Vercel (например, `https://brekring.vercel.app`)
2. Перейдите на страницу события
3. Попробуйте зарегистрировать участника
4. Проверьте Supabase Dashboard → **Table Editor** → `registration_applications`

Если данные появились в таблице, значит всё работает!

## Решение проблем

### Данные не сохраняются в Supabase

1. **Проверьте переменные окружения на Vercel**:
   - Убедитесь, что обе переменные добавлены correctly
   - Проверьте, что выбраны все окружения (Production, Preview, Development)

2. **Проверьте консоль браузера**:
   - Откройте DevTools (F12) → Console
   - Ищите ошибки связанные с Supabase

3. **Проверьте Supabase Dashboard**:
   - Убедитесь, что таблица `registration_applications` существует
   - Проверьте **Logs** в Supabase для ошибок

### Ошибки RLS (Row Level Security)

Если видите ошибки разрешений:
1. В Supabase Dashboard перейдите в **Authentication** → **Policies**
2. Убедитесь, что политики для `registration_applications` настроены правильно
3. Должны быть политики для `INSERT` и `SELECT` для `anon` и `authenticated` ролей

## Альтернативный вариант (без Supabase)

Если вы хотите, чтобы сайт работал без базы данных (данные будут храниться только в браузере пользователя), просто не добавляйте переменные окружения в Vercel. Сайт будет работать в локальном режиме.

## Контакты

Если возникнут проблемы, проверьте:
- [Supabase Documentation](https://supabase.com/docs)
- [Vercel Environment Variables](https://vercel.com/docs/environment-variables)