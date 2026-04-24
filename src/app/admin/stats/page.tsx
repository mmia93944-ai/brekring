"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { openRingEvents } from "@/data/events";
import { selectApplicationsForEvent, useClubStore } from "@/store/useClubStore";
import {
  getFighterStats,
  getOpponentHistory,
} from "@/lib/fight-history";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { PinProtection } from "@/components/auth/PinProtection";
import type { RegistrationApplication } from "@/types";

const PIN_SESSION_KEY = "brekring-admin-stats-unlocked";
const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PAIR_PIN ?? "";

/**
 * Админка: просмотр статистики бойца и истории его боёв
 */
export default function FighterStatsPage() {
  const applications = useClubStore((s) => s.applications);
  const fightHistory = useClubStore((s) => s.fightHistory);

  const [eventId, setEventId] = useState(openRingEvents[0]?.id ?? "");
  const [selectedFighterId, setSelectedFighterId] = useState<string | null>(null);

  const appsForEvent = useMemo(
    () => selectApplicationsForEvent(applications, eventId),
    [applications, eventId]
  );

  const selectedFighter = useMemo(
    () => appsForEvent.find((a) => a.id === selectedFighterId),
    [appsForEvent, selectedFighterId]
  );

  const stats = useMemo(() => {
    if (!selectedFighter) return null;
    return getFighterStats(selectedFighter.id, selectedFighter.fullName, fightHistory);
  }, [selectedFighter, fightHistory]);

  const opponents = useMemo(() => {
    if (!selectedFighter) return [];
    return getOpponentHistory(selectedFighter.id, fightHistory);
  }, [selectedFighter, fightHistory]);

  const content = (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Статистика бойцов</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Просмотрите статистику боёв каждого участника: побед, поражений, ничьих и историю
            противников.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/pairs" className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-background px-4 text-sm hover:bg-white/5">
            Подбор пар
          </Link>
          <Link href="/admin/results" className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-background px-4 text-sm hover:bg-white/5">
            Результаты
          </Link>
          <Link href="/" className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 bg-background px-4 text-sm hover:bg-white/5">
            На главную
          </Link>
        </div>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <label htmlFor="event" className="block text-sm font-medium">
            Событие
          </label>
          <select
            id="event"
            className="mt-2 flex h-10 w-full rounded-md border border-white/15 bg-background px-3 text-sm"
            value={eventId}
            onChange={(e) => {
              setEventId(e.target.value);
              setSelectedFighterId(null);
            }}
          >
            {openRingEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} — {e.dateLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Список участников */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 lg:col-span-1">
          <p className="font-display text-sm font-semibold text-cyan-300">
            Участники ({appsForEvent.length})
          </p>
          <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
            {appsForEvent.length === 0 ? (
              <p className="text-sm text-muted-foreground">Нет участников на это событие.</p>
            ) : (
              appsForEvent.map((app) => (
                <button
                  key={app.id}
                  className={`w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                    selectedFighterId === app.id
                      ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-100"
                      : "border-white/10 bg-black/20 text-foreground hover:bg-white/5"
                  }`}
                  onClick={() => setSelectedFighterId(app.id)}
                >
                  <p className="font-medium">{app.fullName}</p>
                  <p className="text-xs text-muted-foreground">{app.club}</p>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Статистика бойца */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 lg:col-span-2">
          {selectedFighter && stats ? (
            <div>
              <div className="mb-4 pb-4 border-b border-white/10">
                <h2 className="font-display text-xl font-bold">{selectedFighter.fullName}</h2>
                <p className="text-sm text-muted-foreground">{selectedFighter.club}</p>
                <div className="mt-3 grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">ВОЗРАСТ</p>
                    <p className="mt-1 font-mono text-lg font-semibold">{selectedFighter.age}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">ВЕС</p>
                    <p className="mt-1 font-mono text-lg font-semibold">{selectedFighter.weightKg} кг</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground">СТАЖ</p>
                    <p className="mt-1 text-sm">
                      {selectedFighter.experienceYears}л {selectedFighter.experienceMonths}м
                    </p>
                  </div>
                </div>
              </div>

              {/* История боёв на текущем событии */}
              <div>
                <p className="font-display text-sm font-semibold text-cyan-300 mb-3">
                  Статистика на этом событии
                </p>
                <div className="grid grid-cols-4 gap-3 mb-6">
                  <div className="rounded-lg border border-white/10 bg-black/20 p-3 text-center">
                    <p className="text-xs font-semibold text-muted-foreground">ВСЕГО БОЁВ</p>
                    <p className="mt-1 font-mono text-2xl font-bold">{stats.totalFights}</p>
                  </div>
                  <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-center">
                    <p className="text-xs font-semibold text-muted-foreground">ПОБЕДЫ</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-green-400">{stats.wins}</p>
                  </div>
                  <div className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-3 text-center">
                    <p className="text-xs font-semibold text-muted-foreground">НИЧЬИ</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-yellow-400">{stats.draws}</p>
                  </div>
                  <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-center">
                    <p className="text-xs font-semibold text-muted-foreground">ПОРАЖЕНИЯ</p>
                    <p className="mt-1 font-mono text-2xl font-bold text-red-400">{stats.losses}</p>
                  </div>
                </div>

                {/* Противники */}
                {opponents.length > 0 ? (
                  <div>
                    <p className="font-display text-sm font-semibold text-cyan-300 mb-2">
                      Противники ({opponents.length})
                    </p>
                    <div className="space-y-2">
                      {opponents.map((opp) => (
                        <div
                          key={opp.opponentId}
                          className="rounded-lg border border-white/10 bg-black/20 p-3 text-sm"
                        >
                          <p className="font-medium">{opp.opponentName}</p>
                          <p className="text-xs text-muted-foreground">
                            Встреч: {opp.fights}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Нет истории боёв на этом событии.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center py-12">
              <p className="text-sm text-muted-foreground">
                Выберите бойца из списка слева, чтобы просмотреть статистику.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );

  return (
    <PinProtection sessionKey={PIN_SESSION_KEY} pin={ADMIN_PIN}>
      {content}
    </PinProtection>
  );
}
