"use client";

import { motion } from "framer-motion";
import type { RingMatch } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type MatchCardProps = {
  match: RingMatch;
  index?: number;
};

function ResultBadge({ result }: { result: RingMatch["result"] }) {
  if (result === "red") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/15 px-3 py-1 text-sm font-semibold text-red-400 ring-1 ring-red-500/40">
        <span aria-hidden>🟥</span> Победа красного
      </span>
    );
  }
  if (result === "blue") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/15 px-3 py-1 text-sm font-semibold text-blue-300 ring-1 ring-blue-500/40">
        <span aria-hidden>🟦</span> Победа синего
      </span>
    );
  }
  if (result === "draw") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-sm font-semibold text-slate-300 ring-1 ring-white/15">
        <span aria-hidden>🤝</span> Ничья
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/10 px-3 py-1 text-sm font-medium text-gold ring-1 ring-gold/30">
      Ожидается бой
    </span>
  );
}

/**
 * Карточка пары: красный угол VS синий угол + результат (если есть).
 */
export function MatchCard({ match, index = 0 }: MatchCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.04 }}
    >
      <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-card to-primary/25">
        <CardContent className="grid gap-6 p-6 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <div
            className={cn(
              "rounded-xl border border-red-500/30 bg-red-950/20 p-4 text-center md:text-left",
              match.result === "red" && "shadow-[0_0_24px_-8px_rgba(239,68,68,0.55)]"
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-red-300/90">
              Красный угол
            </p>
            <p className="mt-2 font-display text-xl font-bold text-foreground">
              {match.red.fullName}
            </p>
            <p className="text-sm text-muted-foreground">{match.red.club}</p>
          </div>

          <div className="flex flex-col items-center justify-center gap-2">
            <span className="font-display text-3xl font-black text-gold">VS</span>
            <span className="text-xs text-muted-foreground">Бой №{match.order}</span>
          </div>

          <div
            className={cn(
              "rounded-xl border border-blue-500/30 bg-blue-950/20 p-4 text-center md:text-right",
              match.result === "blue" && "shadow-[0_0_24px_-8px_rgba(59,130,246,0.55)]"
            )}
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-blue-300/90">
              Синий угол
            </p>
            <p className="mt-2 font-display text-xl font-bold text-foreground">
              {match.blue.fullName}
            </p>
            <p className="text-sm text-muted-foreground">{match.blue.club}</p>
          </div>

          <div className="md:col-span-3 flex flex-wrap justify-center gap-2 pt-2">
            <ResultBadge result={match.result} />
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
