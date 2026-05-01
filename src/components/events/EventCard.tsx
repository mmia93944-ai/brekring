"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { OpenRingEvent } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAuth } from "@/store/auth-store";

type EventCardProps = {
  event: OpenRingEvent;
  index?: number;
  className?: string;
  onRequestAuth?: (type: "login" | "register") => void;
};

/**
 * Карточка события для сетки «Открытые ринги»: дата, баннер, краткий текст.
 */
export function EventCard({ event, index = 0, className, onRequestAuth }: EventCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  function handleParticipateClick(e: React.MouseEvent) {
    e.stopPropagation();
    if (!isAuthenticated) {
      // Открываем модалку регистрации/входа
      onRequestAuth?.("register");
      return;
    }
    // Переходим на страницу события
    router.push(`/events/${event.id}`);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={cn("h-full", className)}
    >
      <Card
        role="link"
        tabIndex={0}
        onClick={() => router.push(`/events/${event.id}`)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            router.push(`/events/${event.id}`);
          }
        }}
        className="group flex h-full cursor-pointer flex-col overflow-hidden border-border/60 bg-gradient-to-b from-card to-primary/30 transition-shadow hover:border-gold/30 hover:shadow-glow"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden">
          <Image
            src={event.bannerSrc}
            alt={event.bannerAlt}
            fill
            className="object-cover object-[50%_25%] transition duration-500 group-hover:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 33vw"
            unoptimized
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent"
          />
          <div className="absolute bottom-3 left-3 rounded-lg bg-background/80 px-3 py-1 text-sm font-semibold text-gold backdrop-blur">
            {event.dateLabel}
          </div>
        </div>
        <CardHeader className="gap-2 pb-2">
          <CardTitle className="text-xl leading-snug sm:text-2xl">
            {event.title}
          </CardTitle>
          <CardDescription className="line-clamp-3 text-base">
            {event.shortDescription}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 pb-4 pt-0 text-sm text-muted-foreground">
          <p>
            {event.time} · {event.venue}
          </p>
        </CardContent>
        <CardFooter className="pt-0">
          <Button
            asChild
            variant="secondary"
            className="w-full sm:w-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <Link href={`/events/${event.id}`}>Подробнее</Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
