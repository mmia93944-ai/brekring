"use client";

import Link from "next/link";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useClubStore } from "@/store/useClubStore";
import { openRingEvents } from "@/data/events";
import { MatchCard } from "@/components/pairs/MatchCard";
import { Button } from "@/components/ui/button";

/**
 * Сводная страница пар по всем событиям (доступна по прямой ссылке; в шапке не показана).
 */
export default function PairsPage() {
  const matches = useClubStore((s) => s.matches);
  const resetDemo = useClubStore((s) => s.resetDemo);

  const eventsMap = useMemo(
    () => Object.fromEntries(openRingEvents.map((e) => [e.id, e.title])),
    []
  );

  const grouped = useMemo(() => {
    const byEvent: Record<string, typeof matches> = {};
    for (const m of matches) {
      if (!byEvent[m.eventId]) byEvent[m.eventId] = [];
      byEvent[m.eventId].push(m);
    }
    for (const k of Object.keys(byEvent)) {
      byEvent[k].sort((a, b) => a.order - b.order);
    }
    return byEvent;
  }, [matches]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            Состав пар
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Пары формируются автоподбором или вручную на странице администратора. На
            странице события блок «Состав пар» показывается, когда пары заданы.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" asChild>
            <Link href="/admin/pairs">Подбор пар (админ)</Link>
          </Button>
          <Button variant="outline" size="sm" onClick={() => resetDemo()}>
            Сбросить демо-данные
          </Button>
        </div>
      </motion.div>

      <div className="space-y-14">
        {Object.entries(grouped).map(([eventId, list]) => (
          <div key={eventId}>
            <h2 className="mb-6 font-display text-xl font-semibold text-gold">
              {eventsMap[eventId] ?? eventId}
            </h2>
            <div className="space-y-6">
              {list.map((m, i) => (
                <MatchCard key={m.id} match={m} index={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
