import { Newspaper } from "lucide-react";
import { siteConfig } from "@/config/site";

export const metadata = {
  title: "Новости",
};

/**
 * Заготовка раздела новостей — замените на CMS или Markdown при необходимости.
 */
export default function NewsPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="glass-panel rounded-2xl p-8 sm:p-12">
        <div className="mb-6 inline-flex rounded-full bg-gold/15 p-3 text-gold ring-1 ring-gold/30">
          <Newspaper className="h-8 w-8" />
        </div>
        <h1 className="font-display text-3xl font-bold sm:text-4xl">Новости клуба</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Здесь появятся анонсы турниров, интервью с тренерами и отчёты с рингов.
          Пока подписывайтесь:{" "}
          <a
            href={siteConfig.telegramUrl}
            className="text-sky-300 underline-offset-4 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Telegram
          </a>
          ,{" "}
          <a
            href={siteConfig.vkUrl}
            className="text-[#8fb0d6] underline-offset-4 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            ВКонтакте
          </a>{" "}
          — там оперативные обновления.
        </p>
      </div>
    </section>
  );
}
