import type { FightHistory, RingMatch, MatchResult } from "@/types";

/**
 * Проверяет, встречались ли два бойца ранее
 */
export function haveFoughtBefore(
  fighter1Id: string,
  fighter2Id: string,
  history: FightHistory[]
): boolean {
  return history.some((h) =>
    (h.fighter1Id === fighter1Id && h.fighter2Id === fighter2Id) ||
    (h.fighter1Id === fighter2Id && h.fighter2Id === fighter1Id)
  );
}

/**
 * Получить историю боёв между двумя бойцами
 */
export function getFightsBetween(
  fighter1Id: string,
  fighter2Id: string,
  history: FightHistory[]
): FightHistory[] {
  return history.filter((h) =>
    (h.fighter1Id === fighter1Id && h.fighter2Id === fighter2Id) ||
    (h.fighter1Id === fighter2Id && h.fighter2Id === fighter1Id)
  );
}

/**
 * Создать запись в историю боёв из RingMatch
 */
export function createFightHistoryFromMatch(
  match: RingMatch,
  matchId: string
): FightHistory | null {
  if (!match.result) return null;

  return {
    id: `fh-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    fighter1Id: match.redApplicationId || match.red.fullName,
    fighter1Name: match.red.fullName,
    fighter2Id: match.blueApplicationId || match.blue.fullName,
    fighter2Name: match.blue.fullName,
    eventId: match.eventId,
    matchId: matchId,
    result: match.result,
    foughtAt: new Date().toISOString(),
    resultDetails: match.resultDetails,
  };
}

/**
 * Получить статистику конкретного бойца
 */
export function getFighterStats(
  fighterId: string,
  fighterName: string,
  history: FightHistory[]
) {
  const fights = history.filter(
    (h) => h.fighter1Id === fighterId || h.fighter2Id === fighterId
  );

  let wins = 0;
  let draws = 0;
  let losses = 0;

  fights.forEach((fight) => {
    if (fight.result === "draw") {
      draws++;
    } else if (fight.result === "red" || fight.result === "blue") {
      const isWin =
        (fight.result === "red" && fight.fighter1Id === fighterId) ||
        (fight.result === "blue" && fight.fighter2Id === fighterId);
      if (isWin) wins++;
      else losses++;
    }
  });

  return {
    totalFights: fights.length,
    wins,
    draws,
    losses,
    history: fights,
  };
}

/**
 * Получить противников бойца, с которыми он уже встречался
 */
export function getOpponentHistory(
  fighterId: string,
  history: FightHistory[]
): { opponentId: string; opponentName: string; fights: number }[] {
  const opponents: Map<
    string,
    { opponentId: string; opponentName: string; fights: number }
  > = new Map();

  history.forEach((fight) => {
    let opponentId: string;
    let opponentName: string;

    if (fight.fighter1Id === fighterId) {
      opponentId = fight.fighter2Id;
      opponentName = fight.fighter2Name;
    } else if (fight.fighter2Id === fighterId) {
      opponentId = fight.fighter1Id;
      opponentName = fight.fighter1Name;
    } else {
      return;
    }

    const key = opponentId;
    const existing = opponents.get(key);
    if (existing) {
      existing.fights++;
    } else {
      opponents.set(key, { opponentId, opponentName, fights: 1 });
    }
  });

  return Array.from(opponents.values());
}
