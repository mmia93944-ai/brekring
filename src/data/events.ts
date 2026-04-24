import type { OpenRingEvent } from "@/types";
import { sharedOpenRingRules } from "@/data/open-ring-rules";

/**
 *
 */
export const openRingEvents: OpenRingEvent[] = [
  {
    id: "brekring-3-may-2026",
    title: "Открытый ринг - «БРЭКринг 3»",
    shortDescription:
      "БРЭКринг приглашает всех желающих от 9 лет принять участие в любительских боксерских поединках. Покажи свои навыки, наберись опыта и сразись с равными соперниками!",
    dateLabel: "17 мая 2026",
    dateIso: "2026-05-17",
    time: "11:00",
    venue:
      "г. Москва, улица Летчика Бабушкина, 26, 3 этаж, ТЦ «Орион» (место встречи). Метро: Бабушкинская.",
    rules: [...sharedOpenRingRules],
    fee: "Взнос участника: 1000 рублей",
    bannerSrc: "/banners/brekring-fight.png",
    bannerAlt: "Открытые ринги БРЭКринг 3",
  },
  {
    id: "brekring-4-may-2026",
    title: "Открытый ринг - «БРЭКринг 4»",
    shortDescription:
      "БРЭКринг приглашает всех желающих от 9 лет принять участие в любительских боксерских поединках. Покажи свои навыки, наберись опыта и сразись с равными соперниками!",
    dateLabel: "31 мая 2026",
    dateIso: "2026-05-31",
    time: "11:00",
    venue:
      "г. Москва, улица Летчика Бабушкина, 26, 3 этаж, ТЦ «Орион» (место встречи). Метро: Бабушкинская.",
    rules: [...sharedOpenRingRules],
    fee: "Взнос участника: 1000 рублей",
    bannerSrc: "/banners/brekring-fight.png",
    bannerAlt: "Открытые ринги БРЭКринг 4",
  },
  {
    id: "brekring-5-june-2026",
    title: "Открытый ринг - «БРЭКринг 5»",
    shortDescription:
      "БРЭКринг приглашает всех желающих от 9 лет принять участие в любительских боксерских поединках. Покажи свои навыки, наберись опыта и сразись с равными соперниками!",
    dateLabel: "14 июня 2026",
    dateIso: "2026-06-14",
    time: "11:00",
    venue:
      "г. Москва, улица Летчика Бабушкина, 26, 3 этаж, ТЦ «Орион» (место встречи). Метро: Бабушкинская.",
    rules: [...sharedOpenRingRules],
    fee: "Взнос участника: 1000 рублей",
    bannerSrc: "/banners/brekring-fight.png",
    bannerAlt: "Открытые ринги БРЭКринг 5",
  },
  {
    id: "brekring-6-june-2026",
    title: "Открытый ринг - «БРЭКринг 6»",
    shortDescription:
      "БРЭКринг приглашает всех желающих от 9 лет принять участие в любительских боксерских поединках. Покажи свои навыки, наберись опыта и сразись с равными соперниками!",
    dateLabel: "28 июня 2026",
    dateIso: "2026-06-28",
    time: "11:00",
    venue:
      "г. Москва, улица Летчика Бабушкина, 26, 3 этаж, ТЦ «Орион» (место встречи). Метро: Бабушкинская.",
    rules: [...sharedOpenRingRules],
    fee: "Взнос участника: 1000 рублей",
    bannerSrc: "/banners/brekring-fight.png",
    bannerAlt: "Открытые ринги БРЭКринг 6",
  },
];

export function getEventById(id: string): OpenRingEvent | undefined {
  return openRingEvents.find((e) => e.id === id);
}
