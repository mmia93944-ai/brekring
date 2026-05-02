"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { initialMatches } from "@/data/initial-matches";
import type { RegistrationApplication, RingMatch, FightHistory, FightResultRecord } from "@/types";
import { createFightHistoryFromMatch } from "@/lib/fight-history";
import { 
  addApplicationToSupabase, 
  getApplicationsForEvent, 
  getAllApplications 
} from "@/lib/supabase/services";

/**
 * Состояние клуба: заявки по событиям, пары (задаёт администратор / демо-данные),
 * история боёв и результаты.
 * Регистрация только в контексте eventId; авто-сборка пар с заявок.
 */
type ClubState = {
  applications: RegistrationApplication[];
  matches: RingMatch[];
  fightHistory: FightHistory[];
  fightResults: FightResultRecord[];

  addApplication: (
    payload: Omit<RegistrationApplication, "id" | "createdAt">
  ) => void;
  /** Установить все заявки (для синхронизации с базой данных) */
  setApplications: (applications: RegistrationApplication[]) => void;
  /** Заменить все пары по событию (авто- и ручной подбор) */
  replaceMatchesForEvent: (eventId: string, matches: RingMatch[]) => void;
  /** Обновить матч (например, результат после записи боя) */
  updateMatch: (matchId: string, updates: Partial<RingMatch>) => void;
  
  // Управление результатами боёв
  addFightResult: (result: FightResultRecord) => void;
  updateFightResult: (id: string, updates: Partial<FightResultRecord>) => void;
  removeFightResult: (id: string) => void;
  
  // Управление историей боёв
  addToFightHistory: (history: FightHistory) => void;
  recordFightAsHistory: (match: RingMatch) => void;
  getFightHistoryForEvent: (eventId: string) => FightHistory[];
  
  // Утилиты
  resetDemo: () => void;
};

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useClubStore = create<ClubState>()(
  persist(
    (set, get) => ({
      applications: [],
      matches: initialMatches,
      fightHistory: [],
      fightResults: [],

      addApplication: (payload) => {
        const app: RegistrationApplication = {
          ...payload,
          id: newId("app"),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          applications: [app, ...state.applications],
        }));
      },

      setApplications: (newApplications) =>
        set({ applications: newApplications }),

      replaceMatchesForEvent: (eventId, matches) =>
        set((state) => ({
          matches: [
            ...state.matches.filter((m) => m.eventId !== eventId),
            ...matches,
          ],
        })),

      updateMatch: (matchId, updates) =>
        set((state) => ({
          matches: state.matches.map((m) =>
            m.id === matchId ? { ...m, ...updates } : m
          ),
        })),

      addFightResult: (result) =>
        set((state) => ({
          fightResults: [result, ...state.fightResults],
        })),

      updateFightResult: (id, updates) =>
        set((state) => ({
          fightResults: state.fightResults.map((r) =>
            r.id === id ? { ...r, ...updates } : r
          ),
        })),

      removeFightResult: (id) =>
        set((state) => ({
          fightResults: state.fightResults.filter((r) => r.id !== id),
        })),

      addToFightHistory: (history) =>
        set((state) => ({
          fightHistory: [history, ...state.fightHistory],
        })),

      recordFightAsHistory: (match) => {
        const history = createFightHistoryFromMatch(match, match.id);
        if (history) {
          set((state) => ({
            fightHistory: [history, ...state.fightHistory],
          }));
        }
      },

      getFightHistoryForEvent: (eventId) => {
        const state = get();
        return state.fightHistory.filter((h) => h.eventId === eventId);
      },

      resetDemo: () =>
        set({
          applications: [],
          matches: initialMatches,
          fightHistory: [],
          fightResults: [],
        }),
    }),
    {
      name: "brek-boxing-club-storage-v6",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        applications: s.applications,
        matches: s.matches,
        fightHistory: s.fightHistory,
        fightResults: s.fightResults,
      }),
    }
  )
);

/** Заявки на конкретное событие (новые сверху). */
export function selectApplicationsForEvent(
  applications: RegistrationApplication[],
  eventId: string
): RegistrationApplication[] {
  return applications.filter((a) => a.eventId === eventId);
}

/** Пары по событию по номеру боя */
export function selectMatchesForEvent(
  matches: RingMatch[],
  eventId: string
): RingMatch[] {
  return matches
    .filter((m) => m.eventId === eventId)
    .sort((a, b) => a.order - b.order);
}
