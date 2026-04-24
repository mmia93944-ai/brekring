"use client";

import { motion } from "framer-motion";
import type { RingMatch } from "@/types";
import { cn } from "@/lib/utils";

type EventPairsStripProps = {
  matches: RingMatch[];
};

/** Результат боя (текст для страницы события). */
function PairResult({ result }: { result: RingMatch["result"] }) {
  if (result === "red") {
    return (
      <span className="text-xs font-semibold text-red-400 sm:text-sm">
        Победа красного
      </span>
    );
  }
  if (result === "blue") {
    return (
      <span className="text-xs font-semibold text-blue-300 sm:text-sm">
        Победа синего
      </span>
    );
  }
  if (result === "draw") {
    return (
      <span className="text-xs font-semibold text-slate-300 sm:text-sm">
        Ничья
      </span>
    );
  }
  return <span className="text-xs text-gold/90 sm:text-sm">Ожидается бой</span>;
}

/**
 * Вертикальный список пар — удобно крутить внутри отдельного «окна» на странице события.
 */
export function EventPairsStrip({ matches }: EventPairsStripProps) {
  return (
    <div className="flex flex-col gap-3">
      {matches.map((m, i) => (
        <motion.div
          key={m.id}
          initial={{ opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04, duration: 0.3 }}
          className={cn(
            "rounded-xl border border-border/70 bg-gradient-to-r from-card to-primary/25 p-4 shadow-sm"
          )}
        >
          <p className="mb-3 text-center font-display text-xs font-bold uppercase tracking-wider text-gold">
            Пара №{m.order}
          </p>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
            <div className="rounded-lg border border-red-500/25 bg-red-950/20 px-3 py-2 text-center sm:text-left">
              <p className="text-[10px] font-semibold uppercase text-red-300/90">
                Красный угол
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {m.red.fullName}
              </p>
            </div>
            <div className="flex justify-center font-display text-lg font-black text-muted-foreground">
              VS
            </div>
            <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 px-3 py-2 text-center sm:text-right">
              <p className="text-[10px] font-semibold uppercase text-blue-300/90">
                Синий угол
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">
                {m.blue.fullName}
              </p>
            </div>
          </div>
          <div className="mt-3 border-t border-border/40 pt-2 text-center">
            <PairResult result={m.result} />
          </div>
        </motion.div>
      ))}
    </div>
  );
}
