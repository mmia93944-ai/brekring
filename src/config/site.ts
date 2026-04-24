/**
 * Контент и внешние ссылки — правьте здесь без поиска по компонентам.
 */
export const siteConfig = {
  name: "БРЭКринг",
  shortName: "БРЭКринг",
  description:
    "Сайт для записи на открытые ринги в Москве. Выберите дату и зарегистрируйтесь на странице события.",
  telegramUrl: "https://t.me/brek_boxing_club",
  vkUrl: "https://vk.com/brek_boxing_club",
  phone: "+7 915 252 80 85",
  email: "brekring@mail.ru",
  address: "Москва",
  /** Эмблема с главной (PNG с прозрачным фоном) — шапка, подвал, hero */
  emblemPath: "/hero/brek-emblem-hero.png",
  /** @deprecated используйте emblemPath; оставлено для совместимости */
  logoPath: "/hero/brek-emblem-hero.png",
} as const;
