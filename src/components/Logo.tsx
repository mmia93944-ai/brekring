import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

type LogoProps = {
  className?: string;
  /** Размер логотипа: компактный для шапки, крупный для hero */
  size?: "sm" | "md" | "lg" | "hero";
  withLink?: boolean;
};

const sizeMap = {
  sm: { w: 40, h: 40, className: "h-10 w-10 sm:h-11 sm:w-11" },
  md: { w: 48, h: 48, className: "h-12 w-12" },
  lg: { w: 56, h: 56, className: "h-14 w-14" },
  hero: { w: 220, h: 220, className: "h-28 w-28 sm:h-36 sm:w-36 md:h-44 md:w-44" },
};

/**
 * Фирменный логотип. Файл лежит в `public/` — замените `logo.svg` на свой макет.
 */
export function Logo({
  className,
  size = "md",
  withLink = true,
}: LogoProps) {
  const dim = sizeMap[size];
  const img = (
    <Image
      src={siteConfig.emblemPath}
      alt={`${siteConfig.name} — эмблема`}
      width={dim.w}
      height={dim.h}
      unoptimized
      priority={size === "hero"}
      className={cn(
        dim.className,
        "object-contain drop-shadow-[0_0_14px_rgba(0,229,255,0.28)] brightness-[1.06] contrast-[1.03] saturate-[0.92]",
        className
      )}
    />
  );

  if (!withLink) {
    return img;
  }

  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center outline-none ring-offset-background transition hover:opacity-95 focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 rounded-md"
      aria-label={`На главную — ${siteConfig.name}`}
    >
      {img}
    </Link>
  );
}
