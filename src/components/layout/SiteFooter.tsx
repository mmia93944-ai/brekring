import Link from "next/link";
import { Send } from "lucide-react";
import { Logo } from "@/components/Logo";
import { siteConfig } from "@/config/site";

/**
 * Подвал: без ссылок на регистрацию; главная + соцсети и контакты.
 */
export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-white/10 bg-[linear-gradient(180deg,hsl(var(--primary)/0.5)_0%,hsl(var(--background))_100%)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        <div className="space-y-4">
          <Logo size="md" />
          <p className="max-w-xs text-sm text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <div>
          <p className="font-display text-lg font-semibold text-cyan-300">Сайт</p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link
                href="/"
                className="text-muted-foreground transition hover:text-foreground"
              >
                Главная
              </Link>
            </li>
            <li>
              <a
                href={siteConfig.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition hover:text-sky-300"
              >
                Telegram
              </a>
            </li>
            <li>
              <a
                href={siteConfig.vkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground transition hover:text-[#8fb0d6]"
              >
                ВКонтакте
              </a>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display text-lg font-semibold text-cyan-300">Контакты</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>{siteConfig.address}</li>
            <li>
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                className="hover:text-foreground"
              >
                {siteConfig.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.email}`}
                className="hover:text-foreground"
              >
                {siteConfig.email}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sky-300 hover:text-sky-200"
              >
                <Send className="h-4 w-4" />
                Telegram-канал
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-muted-foreground">
        © {year} {siteConfig.name}. Все права защищены.
      </div>
    </footer>
  );
}
