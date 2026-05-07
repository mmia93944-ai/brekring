/** Результат боя для отображения в «Составе пар» */
export type MatchResult = "red" | "blue" | "draw" | null;

export type Corner = {
  fullName: string;
  club: string;
  age?: number;
  weightKg?: number;
  fightsTotal?: number;
  winsTotal?: number;
};

/** Способ победы в боксе */
export type WayOfVictory = "knockout" | "technical-knockout" | "points" | "disqualification" | "draw";

/** Пара на ринге */
export type RingMatch = {
  id: string;
  eventId: string;
  /** Порядковый номер боя на вечере (для сортировки) */
  order: number;
  red: Corner;
  blue: Corner;
  result: MatchResult;
  /** Если пара собрана из заявок — для связи с админкой и автоподбором */
  redApplicationId?: string;
  blueApplicationId?: string;
  /** Подробная информация о результате боя (если боец заполнен) */
  resultDetails?: FightResultRecord;
};

/** Подробный результат боя */
export type FightResultRecord = {
  id: string;
  matchId: string;
  eventId: string;
  /** ID победителя (applicationId или fullName) */
  winnerId?: string;
  winnerName?: string;
  /** Способ победы */
  wayOfVictory?: WayOfVictory;
  /** Раунд, в котором произошла победа */
  round?: number;
  /** Время в раунде (в секундах) */
  secondsInRound?: number;
  /** Дополнительные заметки */
  notes?: string;
  /** Дата и время боя */
  foughtAt: string;
  /** Когда был записан результат */
  recordedAt: string;
};

/** История боёв между двумя бойцами */
export type FightHistory = {
  id: string;
  /** Первый боец (по ID или имени) */
  fighter1Id: string;
  fighter1Name: string;
  /** Второй боец */
  fighter2Id: string;
  fighter2Name: string;
  /** ID события, где проходил бой */
  eventId: string;
  /** ID боя в RingMatch */
  matchId: string;
  /** Результат боя */
  result: MatchResult;
  /** Дата боя */
  foughtAt: string;
  /** Дополнительная информация */
  resultDetails?: FightResultRecord;
};

/** Канал подтверждения контакта при регистрации */
export type ContactChannel = "phone" | "email";

/**
 * Заявка на участие в конкретном открытом ринге (после кода и анкеты).
 */
export type RegistrationApplication = {
  id: string;
  eventId: string;
  contactChannel: ContactChannel;
  contact: string;
  fullName: string;
  age: number;
  club: string;
  trainerName?: string;
  experienceYears: number;
  experienceMonths: number;
  fightsTotal: number;
  winsTotal: number;
  /** Вес спортсмена, кг */
  weightKg: number;
  createdAt: string;
};

// ========== УЧАСТНИКИ И ПАРЫ ==========

export type AgeCategory = '9-10' | '10-11' | '11-12' | '12-13' | '13-14' | '14-15' | '15-16' | '16-17' | '17-18' | '18+';

/** Участник турнира */
export type Participant = {
  id: string;
  full_name: string;
  age: number;
  weight_kg: number;
  fights_count: number;
  club_name: string;
  category: AgeCategory;
  event_id: string;
  created_at: string;
  updated_at?: string;
};

export type PairStatus = 'pending' | 'in_ring' | 'finished';

/** Пара участников */
export type Pair = {
  id: string;
  event_id: string;
  fighter1_id: string;
  fighter2_id: string;
  fighter1: Participant;
  fighter2: Participant;
  status: PairStatus;
  result?: 'fighter1' | 'fighter2' | 'draw' | null;
  result_notes?: string;
  created_at: string;
  updated_at?: string;
};

/** Результат боя */
export type FightResult = {
  id: string;
  pair_id: string;
  event_id: string;
  winner_id: string;
  way_of_victory: WayOfVictory;
  round?: number;
  time_in_round?: number;
  notes?: string;
  recorded_at: string;
};

// ========== СОБЫТИЕ ==========

/** Событие — только открытый ринг */
export type OpenRingEvent = {
  id: string;
  title: string;
  shortDescription: string;
  dateLabel: string;
  dateIso: string;
  time: string;
  venue: string;
  rules: string[];
  fee: string;
  bannerSrc: string;
  bannerAlt: string;
};
