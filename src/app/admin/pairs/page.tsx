"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { openRingEvents } from "@/data/events";
import {
  formatExperience,
  formatWinsFights,
} from "@/lib/format-application";
import {
  autoPairApplications,
  getAgeCategory,
  diagnosePairing,
} from "@/lib/pairing";
import {
  selectApplicationsForEvent,
  selectMatchesForEvent,
  useClubStore,
} from "@/store/useClubStore";
import type { RingMatch } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { PinProtection } from "@/components/auth/PinProtection";

const PIN_SESSION_KEY = "brekring-admin-pairs-unlocked";
const ADMIN_PIN = process.env.NEXT_PUBLIC_ADMIN_PAIR_PIN ?? "";

function newMatchId() {
  return `m-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Админка: автоподбор пар по заявкам и ручное редактирование.
 * Опционально защитите страницу: NEXT_PUBLIC_ADMIN_PAIR_PIN в .env.local
 */
export default function AdminPairsPage() {
  const applications = useClubStore((s) => s.applications);
  const matches = useClubStore((s) => s.matches);
  const replaceMatchesForEvent = useClubStore((s) => s.replaceMatchesForEvent);

  const [eventId, setEventId] = useState(openRingEvents[0]?.id ?? "");

  const appsForEvent = useMemo(
    () => selectApplicationsForEvent(applications, eventId),
    [applications, eventId]
  );

  const matchesForEvent = useMemo(
    () => selectMatchesForEvent(matches, eventId),
    [matches, eventId]
  );

  const [draft, setDraft] = useState<RingMatch[]>([]);

  useEffect(() => {
    setDraft(matchesForEvent.map((m) => ({ ...m })));
  }, [eventId, matchesForEvent]);



  function handleAutoPair() {
    // Диагностика: проверка заявок перед подбором
    const validApps = appsForEvent.filter(a => getAgeCategory(a.age));
    const invalidAgeApps = appsForEvent.filter(a => !getAgeCategory(a.age));
    
    if (appsForEvent.length === 0) {
      toast({
        title: "Нет заявок",
        description: "На это событие нет ни одной заявки. Добавьте заявки перед автоподбором.",
        variant: "destructive",
      });
      return;
    }

    if (validApps.length < 2) {
      toast({
        title: "Недостаточно заявок",
        description: `Всего заявок: ${appsForEvent.length}, из них с корректным возрастом: ${validApps.length}. Нужно минимум 2. ${invalidAgeApps.length > 0 ? `Исключено из подбора (возраст вне диапазонов): ${invalidAgeApps.length}` : ""}`,
        variant: "destructive",
      });
      return;
    }

    const generated = autoPairApplications(appsForEvent, eventId);
    
    if (generated.length === 0) {
      // Детальная диагностика
      const diag = diagnosePairing(appsForEvent, eventId);
      const reasons = [];
      if (diag.sameClubes > 0) reasons.push(`от одного клуба: ${diag.sameClubes}`);
      if (diag.weightDiffTooLarge > 0) reasons.push(`большая разница в весе: ${diag.weightDiffTooLarge}`);
      if (diag.fightsDiffTooLarge > 0) reasons.push(`большая разница в боях: ${diag.fightsDiffTooLarge}`);
      
      const reasonsText = reasons.length > 0 ? `\n\nПроблемы:\n• ${reasons.join('\n• ')}` : "";
      
      toast({
        title: "Не удалось подобрать пары",
        description: `Заявок с корректным возрастом: ${validApps.length}. Проверьте условия подбора (вес ≤3кг, бои ≤5, разные клубы).${reasonsText}`,
        variant: "destructive",
      });
      return;
    }
    
    setDraft(generated);
    toast({
      title: "Автоподбор выполнен",
      description: `Сформировано пар: ${generated.length}. Нажмите «Сохранить пары».`,
    });
  }

  function saveDraft() {
    const sorted = [...draft].sort((a, b) => a.order - b.order);
    replaceMatchesForEvent(eventId, sorted);
    toast({ title: "Пары сохранены" });
  }

  function addEmptyPair() {
    const nextOrder =
      draft.length === 0 ? 1 : Math.max(...draft.map((d) => d.order), 0) + 1;
    setDraft([
      ...draft,
      {
        id: newMatchId(),
        eventId,
        order: nextOrder,
        red: { fullName: "", club: "" },
        blue: { fullName: "", club: "" },
        result: null,
      },
    ]);
  }

  function removeRow(id: string) {
    setDraft(draft.filter((d) => d.id !== id));
  }

  function updateCorner(
    id: string,
    corner: "red" | "blue",
    field: "fullName" | "club",
    value: string
  ) {
    setDraft(
      draft.map((m) =>
        m.id === id
          ? {
              ...m,
              [corner]: { ...m[corner], [field]: value },
              ...(corner === "red" ? { redApplicationId: undefined } : { blueApplicationId: undefined }),
            }
          : m
      )
    );
  }

  function updateOrder(id: string, orderStr: string) {
    const n = parseInt(orderStr, 10);
    if (Number.isNaN(n) || n < 1) return;
    setDraft(draft.map((m) => (m.id === id ? { ...m, order: n } : m)));
  }

  function applyApplicant(
    id: string,
    corner: "red" | "blue",
    applicationId: string
  ) {
    if (!applicationId) return;
    const app = appsForEvent.find((a) => a.id === applicationId);
    if (!app) return;
    setDraft(
      draft.map((m) =>
        m.id === id
          ? {
              ...m,
              [corner]: { fullName: app.fullName, club: app.club },
              ...(corner === "red"
                ? { redApplicationId: app.id }
                : { blueApplicationId: app.id }),
            }
          : m
      )
    );
  }

  const content = (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Подбор пар</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Автоподбор: для возрастов 9–17 лет — пары только с разницей не более 1 года;
            для 18+ — любые комбинации в диапазоне 17–45 лет. Также: разные названия клубов,
            разница в весе до 3 кг, в количестве боёв — до 5. Ниже можно вручную править
            пары и углы или подставить участников из заявок.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/">На главную</Link>
          </Button>
        </div>
      </div>

      {!ADMIN_PIN ? (
        <p className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          PIN не задан — страница открыта для разработки. В продакшене задайте{" "}
          <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_ADMIN_PAIR_PIN</code>.
        </p>
      ) : null}

      <div className="mb-8 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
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
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" onClick={handleAutoPair}>
            Автоподбор пар
          </Button>
          <Button type="button" variant="outline" onClick={addEmptyPair}>
            Добавить пару вручную
          </Button>
          <Button type="button" onClick={saveDraft}>
            Сохранить пары
          </Button>
        </div>
      </div>

      <div className="mb-10 rounded-xl border border-white/10 bg-white/5 p-4">
        <p className="font-display text-sm font-semibold text-cyan-300">
          Заявки на это событие ({appsForEvent.length})
        </p>
        {appsForEvent.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Пока нет заявок.</p>
        ) : (
          <ul className="mt-3 max-h-56 space-y-3 overflow-y-auto text-sm text-muted-foreground">
            {appsForEvent.map((a) => (
              <li key={a.id} className="rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span className="font-medium text-foreground">{a.fullName}</span>
                <span className="mt-0.5 block text-foreground/90">{a.club}</span>
                <span className="mt-1 block">
                  Стаж: {formatExperience(a)} · Вес: {a.weightKg} кг ·{" "}
                  <span className="font-mono tabular-nums text-foreground/90">
                    {formatWinsFights(a)}
                  </span>{" "}
                  побед/боёв · {a.age} лет
                  {getAgeCategory(a.age)
                    ? ` · кат. ${getAgeCategory(a.age)}`
                    : " · вне категорий подбора"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-border/60">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-primary/20 text-left">
              <th className="p-3 font-semibold">№</th>
              <th className="p-3 font-semibold">Красный — из заявки</th>
              <th className="p-3 font-semibold">ФИО / клуб (красный)</th>
              <th className="p-3 font-semibold">Синий — из заявки</th>
              <th className="p-3 font-semibold">ФИО / клуб (синий)</th>
              <th className="p-3 font-semibold" />
            </tr>
          </thead>
          <tbody>
            {draft.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted-foreground">
                  Нет пар. Нажмите «Автоподбор пар» или «Добавить пару вручную».
                </td>
              </tr>
            ) : (
              draft
                .sort((a, b) => a.order - b.order)
                .map((m) => (
                  <tr key={m.id} className="border-b border-white/5 align-top">
                    <td className="p-2">
                      <Input
                        className="h-9 w-14"
                        value={m.order}
                        onChange={(e) => updateOrder(m.id, e.target.value)}
                      />
                    </td>
                    <td className="p-2">
                      <select
                        className="h-9 w-full max-w-[200px] rounded-md border border-white/15 bg-background px-2 text-xs"
                        value={m.redApplicationId ?? ""}
                        onChange={(e) => applyApplicant(m.id, "red", e.target.value)}
                      >
                        <option value="">—</option>
                        {appsForEvent.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.fullName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <Input
                        placeholder="ФИО"
                        value={m.red.fullName}
                        onChange={(e) =>
                          updateCorner(m.id, "red", "fullName", e.target.value)
                        }
                      />
                      <Input
                        className="mt-1"
                        placeholder="Клуб"
                        value={m.red.club}
                        onChange={(e) =>
                          updateCorner(m.id, "red", "club", e.target.value)
                        }
                      />
                    </td>
                    <td className="p-2">
                      <select
                        className="h-9 w-full max-w-[200px] rounded-md border border-white/15 bg-background px-2 text-xs"
                        value={m.blueApplicationId ?? ""}
                        onChange={(e) => applyApplicant(m.id, "blue", e.target.value)}
                      >
                        <option value="">—</option>
                        {appsForEvent.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.fullName}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="p-2">
                      <Input
                        placeholder="ФИО"
                        value={m.blue.fullName}
                        onChange={(e) =>
                          updateCorner(m.id, "blue", "fullName", e.target.value)
                        }
                      />
                      <Input
                        className="mt-1"
                        placeholder="Клуб"
                        value={m.blue.club}
                        onChange={(e) =>
                          updateCorner(m.id, "blue", "club", e.target.value)
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeRow(m.id)}
                      >
                        Удалить
                      </Button>
                    </td>
                  </tr>
                ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );

  return (
    <PinProtection sessionKey={PIN_SESSION_KEY} pin={ADMIN_PIN}>
      {content}
    </PinProtection>
  );
}
