"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  ScrollText,
  Swords,
  Users,
  Wallet,
} from "lucide-react";
import type { OpenRingEvent } from "@/types";
import { Button } from "@/components/ui/button";
import { RingApplicationModal } from "@/components/events/ring-registration/RingApplicationModal";
import { EventPairsStrip } from "@/components/events/EventPairsStrip";
import {
  selectApplicationsForEvent,
  selectMatchesForEvent,
  useClubStore,
} from "@/store/useClubStore";
import {
  formatContactForList,
  formatExperience,
  formatWinsFights,
} from "@/lib/format-application";

type EventDetailProps = {
  event: OpenRingEvent;
};

/** Общая высота «окон» со списками: удобная прокрутка на телефоне и ПК */
const PANEL_SCROLL =
  "max-h-[min(420px,50svh)] sm:max-h-[min(480px,52svh)] lg:max-h-[min(560px,58svh)]";

/**
 * Страница открытого ринга: описание → «Подать заявку» → два независимых блока
 * (участники и состав пар) с отдельной прокруткой внутри каждого.
 */
export function EventDetail({ event }: EventDetailProps) {
  const [open, setOpen] = useState(false);

  const allApplications = useClubStore((s) => s.applications);
  const allMatches = useClubStore((s) => s.matches);

  const applications = useMemo(
    () => selectApplicationsForEvent(allApplications, event.id),
    [allApplications, event.id]
  );
  const matches = useMemo(
    () => selectMatchesForEvent(allMatches, event.id),
    [allMatches, event.id]
  );

  return (
    <article className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xl"
      >
        <div className="relative aspect-[21/9] w-full">
          <Image
            src={event.bannerSrc}
            alt={event.bannerAlt}
            fill
            className="object-cover object-[50%_25%]"
            priority
            unoptimized
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent"
          />
          <div className="absolute bottom-6 left-6 right-6">
            <p className="text-sm font-semibold uppercase tracking-widest text-gold">
              Открытый ринг · {event.dateLabel}
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl md:text-5xl">
              {event.title}
            </h1>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-10">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <Calendar className="mt-0.5 h-5 w-5 text-gold" />
              <div>
                <p className="text-xs uppercase text-muted-foreground">Дата</p>
                <p className="font-medium">{event.dateLabel}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <Clock className="mt-0.5 h-5 w-5 text-gold" />
              <div>
                <p className="text-xs uppercase text-muted-foreground">Время</p>
                <p className="font-medium">{event.time}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 sm:col-span-2">
              <MapPin className="mt-0.5 h-5 w-5 text-gold" />
              <div>
                <p className="text-xs uppercase text-muted-foreground">Место</p>
                <p className="font-medium">{event.venue}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 sm:col-span-2">
              <Wallet className="mt-0.5 h-5 w-5 text-gold" />
              <div>
                <p className="text-xs uppercase text-muted-foreground">Взнос</p>
                <p className="font-medium">{event.fee}</p>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <ScrollText className="h-5 w-5 text-accent" />
              <h2 className="font-display text-2xl font-semibold">Описание</h2>
            </div>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {event.shortDescription}
            </p>
          </div>

          <div>
            <h2 className="font-display text-2xl font-semibold">Правила</h2>
            <ul className="mt-3 list-none space-y-4 pl-0 text-muted-foreground">
              {event.rules.map((r, i) => (
                <li key={`${i}-${r.slice(0, 24)}`} className="whitespace-pre-line">
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm text-muted-foreground">
            Нажмите на кнопку «Подать заявку» и покажите свой бокс!
          </p>

          <Button
            size="lg"
            className="w-full text-base sm:w-auto"
            onClick={() => setOpen(true)}
            type="button"
          >
            Подать заявку
          </Button>

          {open ? (
            <RingApplicationModal
              key={event.id}
              open
              onOpenChange={setOpen}
              eventId={event.id}
              eventTitle={event.title}
              eventDateLabel={event.dateLabel}
            />
          ) : null}

          {/* Два «окна»: слева/сверху участники, справа/снизу пары — каждое со своей прокруткой */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
            <div
              className={`flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 ${PANEL_SCROLL}`}
            >
              <div className="shrink-0 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-gold" />
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Список участников
                  </h2>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-3 sm:px-5 sm:py-4">
                {applications.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Пока никто не зарегистрирован. Нажмите «Подать заявку» выше.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {applications.map((a) => {
                      const contactLine = formatContactForList(a);
                      return (
                        <li
                          key={a.id}
                          className="rounded-xl border border-border/60 bg-primary/20 px-3 py-3 sm:px-4"
                        >
                          <p className="font-semibold text-foreground">{a.fullName}</p>
                          <p className="mt-0.5 text-sm font-medium text-foreground/90">
                            {a.club}
                          </p>
                          <p className="mt-1.5 text-sm text-muted-foreground">
                            Стаж: {formatExperience(a)} · Вес: {a.weightKg} кг ·{" "}
                            <span className="font-mono tabular-nums text-foreground/90">
                              {formatWinsFights(a)}
                            </span>{" "}
                            <span className="text-xs">побед/боёв</span>
                          </p>
                          {contactLine ? (
                            <p className="mt-1 text-xs text-muted-foreground">{contactLine}</p>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            <div
              className={`flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 ${PANEL_SCROLL}`}
            >
              <div className="shrink-0 border-b border-white/10 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <Swords className="h-5 w-5 text-gold" />
                  <h2 className="font-display text-lg font-semibold sm:text-xl">
                    Состав пар
                  </h2>
                </div>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-3 sm:px-5 sm:py-4">
                {matches.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Пары появятся после автоподбора или ручного назначения на странице
                    администратора подбора пар.
                  </p>
                ) : (
                  <EventPairsStrip matches={matches} />
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </article>
  );
}
