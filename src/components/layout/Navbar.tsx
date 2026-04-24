"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Send } from "lucide-react";
import { motion } from "framer-motion";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

/** Только три пункта навигации по ТЗ: главная и соцсети. */
const externalLinkClass =
  "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/5";

/**
 * Липкая шапка: логотип, Главная, Telegram, VK. Без регистрации и личного кабинета.
 */
export function Navbar() {
  const pathname = usePathname();

  const linkMain = (
    <Link
      href="/"
      className={cn(
        "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-white/5 hover:text-cyan-300",
        pathname === "/" && "bg-white/5 text-cyan-200"
      )}
    >
      Главная
    </Link>
  );

  const linkTg = (
    <a
      href={siteConfig.telegramUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(externalLinkClass, "text-sky-300 hover:text-sky-200")}
    >
      <Send className="h-4 w-4" />
      Telegram
    </a>
  );

  const linkVk = (
    <a
      href={siteConfig.vkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(externalLinkClass, "text-[#6d8eb9] hover:text-[#8fb0d6]")}
    >
      VK
    </a>
  );

  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="sticky top-0 z-40 border-b border-white/10 bg-background/75 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo size="sm" />

        <nav className="hidden items-center gap-1 md:flex">
          {linkMain}
          {linkTg}
          {linkVk}
        </nav>

        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Меню">
                <Menu className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href="/">Главная</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a
                  href={siteConfig.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Telegram
                </a>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <a
                  href={siteConfig.vkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  VK
                </a>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.header>
  );
}
