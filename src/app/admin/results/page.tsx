"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { openRingEvents } from "@/data/events";
import { selectMatchesForEvent, useClubStore } from "@/store/useClubStore";
import type { RingMatch, FightResultRecord, WayOfVictory, MatchResult } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { PinProtection } from "@/components/auth/PinProtection";

const PIN_SESSION_KEY = "brekring-admin-results-unlocked";
const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PAIR_PIN ?? "";

const WAY_OF_VICTORY_OPTIONS: { value: WayOfVictory; label: string }[] = [
  { value: "points", label: "По очкам" },
  { value: "knockout", label: "Нокаут" },
  { value: "technical-knockout", label: "Техническ. нокаут" },
  { value: "disqualification", label: "Дисквалификация" },
  { value: "draw", label: "Ничья" },
];

/**
 * Админка: ввод результатов боёв (победитель, способ победы, раунд, время)
 */
export default function AdminResultsPage() {
  const matches = useClubStore((s) => s.matches);
  const fightResults = useClubStore((s) => s.fightResults);
  const getFightHistoryForEvent = useClubStore((s) => s.getFightHistoryForEvent);
  const addFightResult = useClubStore((s) => s.addFightResult);
  const updateMatch = useClubStore((s) => s.updateMatch);

  const [eventId, setEventId] = useState(openRingEvents[0]?.id ?? "");

  const matchesForEvent = useMemo(
    () => selectMatchesForEvent(matches, eventId),
    [matches, eventId]
  );

  const historyForEvent = useMemo(
    () => getFightHistoryForEvent(eventId),
    [eventId, getFightHistoryForEvent]
  );

  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<FightResultRecord>>({});

  function startEditingMatch(match: RingMatch) {
    setEditingMatchId(match.id);
    const existingResult = fightResults.find((r) => r.matchId === match.id);
    if (existingResult) {
      setFormData(existingResult);
    } else {
      setFormData({
        matchId: match.id,
        eventId,
        foughtAt: new Date().toISOString(),
        recordedAt: new Date().toISOString(),
      });
    }
  }

  function saveResult() {
    if (!editingMatchId || !formData.matchId) return;

    const result: FightResultRecord = {
      id: `fr-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      matchId: formData.matchId,
      eventId,
      winnerId: formData.winnerId,
      winnerName: formData.winnerName,
      wayOfVictory: formData.wayOfVictory,
      round: formData.round,
      secondsInRound: formData.secondsInRound,
      notes: formData.notes,
      foughtAt: formData.foughtAt || new Date().toISOString(),
      recordedAt: new Date().toISOString(),
    };

    // Сохранить результат
    addFightResult(result);
    
    // Обновить матч: установить результат и детали боя
    const matchResult: MatchResult = 
      formData.winnerId === "red" ? "red" : 
      formData.winnerId === "blue" ? "blue" : 
      formData.winnerId === "draw" ? "draw" : null;
    
    updateMatch(editingMatchId, {
      result: matchResult,
      resultDetails: result,
    });

    setEditingMatchId(null);
    setFormData({});
    toast({ title: "Результат сохранён" });
  }

  function cancelEdit() {
    setEditingMatchId(null);
    setFormData({});
  }

  const content = (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Результаты боёв</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Введите результаты боёв: победителя, способ победы, раунд и время. История боёв
            автоматически обновляется.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/">На главную</Link>
        </Button>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto]">
        <div>
          <Label htmlFor="event">Событие</Label>
          <select
            id="event"
            className="mt-2 flex h-10 w-full rounded-md border border-white/15 bg-background px-3 text-sm"
            value={eventId}
            onChange={(e) => setEventId(e.target.value)}
          >
            {openRingEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} — {e.dateLabel}
              </option>
            ))}
          </select>
        </div>
      </div>

      {matchesForEvent.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-white/5 p-6 text-center">
          <p className="text-sm text-muted-foreground">
            На это событие нет сформированных пар. Перейдите в раздел «Подбор пар» и создайте пары.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {matchesForEvent.map((match) => {
            const result = fightResults.find((r) => r.matchId === match.id);
            const isEditing = editingMatchId === match.id;

            return (
              <div
                key={match.id}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex gap-4">
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground">КРАСНЫЙ</p>
                        <p className="mt-1 font-medium text-red-400">{match.red.fullName}</p>
                        <p className="text-xs text-muted-foreground">{match.red.club}</p>
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground">СИНИЙ</p>
                        <p className="mt-1 font-medium text-blue-400">{match.blue.fullName}</p>
                        <p className="text-xs text-muted-foreground">{match.blue.club}</p>
                      </div>
                    </div>

                    {result ? (
                      <div className="mt-3 rounded-lg border border-green-500/30 bg-green-500/10 p-3">
                        <p className="text-sm">
                          <span className="font-semibold">Результат:</span>{" "}
                          {result.winnerName || result.winnerId}
                          {result.wayOfVictory && ` — ${result.wayOfVictory}`}
                          {result.round && ` (R${result.round}`}
                          {result.secondsInRound && `, ${result.secondsInRound}с`}
                          {result.round && ")"}
                        </p>
                        {result.notes && <p className="mt-1 text-xs text-muted-foreground">{result.notes}</p>}
                      </div>
                    ) : null}
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant={isEditing ? "destructive" : "secondary"}
                      onClick={() => (isEditing ? cancelEdit() : startEditingMatch(match))}
                    >
                      {isEditing ? "Отмена" : "Редакт."}
                    </Button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="mt-4 space-y-3 rounded-lg border border-white/10 bg-black/20 p-4">
                    <div>
                      <Label htmlFor={`winner-${match.id}`} className="text-xs">
                        Победитель
                      </Label>
                      <select
                        id={`winner-${match.id}`}
                        className="mt-1 h-9 w-full rounded-md border border-white/15 bg-background px-2 text-sm"
                        value={formData.winnerId || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            winnerId: e.target.value || undefined,
                            winnerName:
                              e.target.value === "red"
                                ? match.red.fullName
                                : e.target.value === "blue"
                                  ? match.blue.fullName
                                  : undefined,
                          })
                        }
                      >
                        <option value="">Выберите</option>
                        <option value="red">{match.red.fullName} (красный)</option>
                        <option value="blue">{match.blue.fullName} (синий)</option>
                        <option value="draw">Ничья</option>
                      </select>
                    </div>

                    <div>
                      <Label htmlFor={`way-${match.id}`} className="text-xs">
                        Способ победы
                      </Label>
                      <select
                        id={`way-${match.id}`}
                        className="mt-1 h-9 w-full rounded-md border border-white/15 bg-background px-2 text-sm"
                        value={formData.wayOfVictory || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            wayOfVictory: (e.target.value as WayOfVictory) || undefined,
                          })
                        }
                      >
                        <option value="">Выберите</option>
                        {WAY_OF_VICTORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <Label htmlFor={`round-${match.id}`} className="text-xs">
                          Раунд (если применимо)
                        </Label>
                        <Input
                          id={`round-${match.id}`}
                          type="number"
                          min="1"
                          max="12"
                          placeholder="1"
                          className="mt-1 h-9"
                          value={formData.round || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              round: e.target.value ? parseInt(e.target.value, 10) : undefined,
                            })
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor={`seconds-${match.id}`} className="text-xs">
                          Время (сек)
                        </Label>
                        <Input
                          id={`seconds-${match.id}`}
                          type="number"
                          min="0"
                          max="300"
                          placeholder="0"
                          className="mt-1 h-9"
                          value={formData.secondsInRound || ""}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              secondsInRound: e.target.value ? parseInt(e.target.value, 10) : undefined,
                            })
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor={`notes-${match.id}`} className="text-xs">
                        Заметки (опционально)
                      </Label>
                      <Input
                        id={`notes-${match.id}`}
                        placeholder="Дополнительная информация"
                        className="mt-1 h-9"
                        value={formData.notes || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            notes: e.target.value || undefined,
                          })
                        }
                      />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <Button size="sm" variant="outline" onClick={cancelEdit}>
                        Отмена
                      </Button>
                      <Button size="sm" onClick={saveResult}>
                        Сохранить
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {historyForEvent.length > 0 ? (
        <div className="mt-10">
          <h2 className="font-display text-xl font-bold">История боёв на этом событии</h2>
          <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/5 p-4">
            {historyForEvent.map((fight) => (
              <div key={fight.id} className="text-sm text-muted-foreground">
                <span className="font-medium text-foreground">{fight.fighter1Name}</span>
                {" vs "}
                <span className="font-medium text-foreground">{fight.fighter2Name}</span>
                {" — "}
                <span className="text-cyan-400">
                  {fight.result === "red" || fight.result === "blue" ? `Победа` : "Ничья"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );

  return (
    <PinProtection sessionKey={PIN_SESSION_KEY} pin={ADMIN_PIN}>
      {content}
    </PinProtection>
  );
}
