# БРЭК Boxing Club — сайт на Next.js

Премиальный лендинг боксёрского клуба (СВАО, Москва): открытые ринги, регистрация на события, демо-сетка пар и личный кабинет (локально в браузере).

## Запуск

```bash
npm install
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

Сборка продакшена:

```bash
npm run build
npm start
```

## Стек

- **Next.js 14** (App Router), **TypeScript**, **Tailwind CSS**
- **shadcn/ui** + **Radix UI** (кнопки, диалоги, дропдаун, тосты)
- **framer-motion** — анимации появления
- **lucide-react** — иконки
- **Zustand** + `persist` — заявки, пары и профиль (демо в `localStorage`)

## Как менять дизайн и палитру

1. **Глобальные цвета (рекомендуется)** — файл `src/app/globals.css`, блок `:root` с CSS-переменными (`--background`, `--accent`, `--gold` и т.д.). Меняйте HSL — компоненты, использующие `bg-primary`, `text-gold`, `border-border`, подхватят изменения.
2. **Привязка к Tailwind** — `tailwind.config.ts` читает те же токены через `hsl(var(--...))`. Дополнительные алиасы: `brand`, `ringAccent`, `gold`.
3. **Шрифты** — в `src/app/layout.tsx` подключены **Inter** (текст) и **Russo One** (заголовки, `font-display`). Замените импорты из `next/font/google` при необходимости.
4. **Логотип** — положите свой файл в `public/` (например `logo.png`) и обновите путь в `src/config/site.ts` → `logoPath`. Сейчас используется `public/logo.svg` (заглушка под фирменный стиль). Тот же путь задаёт **favicon** в `metadata.icons` в `layout.tsx`.

## Как добавить новое событие «Открытый ринг»

1. Откройте `src/data/events.ts`.
2. Скопируйте один из объектов в массиве `openRingEvents`.
3. Задайте уникальный **`id`** (латиница, kebab-case) — по нему строится URL `/events/[id]`.
4. Укажите **`bannerSrc`** — путь относительно `public/` (например `/banners/my-poster.svg`) или внешний URL (тогда настройте `images` в `next.config.mjs`).
5. Заполните дату, время, место, правила и взнос.

Главная и страница `/open-rings` автоматически подхватят новое событие.

## Как править форму регистрации

- Компонент: `src/components/events/RegistrationForm.tsx`.
- Поля формируются обычными `<Input>` / `<Label>` и нативным `<select>` для клуба.
- При отправке вызывается `addApplication` из `src/store/useClubStore.ts` — заявка попадает в список и участвует в **демо-сборке пар** (первый заявитель — «ожидает», второй на то же событие закрывает пару).

Чтобы подключить бэкенд: замените вызов `addApplication` на `fetch('/api/...')` и уберите или дополните `persist` в сторе.

## Состав пар и демо-логика

- Начальные бои: `src/data/initial-matches.ts`.
- Текущее состояние: Zustand (`matches`, `pendingCornerByEvent`). Кнопка «Сбросить демо-данные» на `/pairs` возвращает начальные значения.

## Полезные пути

| Путь | Назначение |
|------|------------|
| `/` | Hero + превью открытых рингов |
| `/open-rings` | Полный список событий |
| `/events/[id]` | Карточка события и регистрация |
| `/pairs` | Состав пар по событиям |
| `/news` | Заглушка новостей |

## Контакты и Telegram

Ссылки и текст: `src/config/site.ts` (`telegramUrl`, телефон, email).

---

Проект готов к правкам: держите контент в `src/data/` и `src/config/`, визуал — в `globals.css` и компонентах в `src/components/`.
# breksite
