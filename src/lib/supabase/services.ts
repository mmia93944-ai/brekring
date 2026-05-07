import { createClient } from './client';
import type { Database } from './database.types';
import type { RegistrationApplication, RingMatch } from '@/types';

type RegistrationApplicationInsert = Database['public']['Tables']['registration_applications']['Insert'];
type RegistrationApplicationRow = Database['public']['Tables']['registration_applications']['Row'];
type MatchInsert = Database['public']['Tables']['matches']['Insert'];
type MatchRow = Database['public']['Tables']['matches']['Row'];

/**
 * Convert from Supabase row to application type
 */
function rowToApplication(row: RegistrationApplicationRow): RegistrationApplication {
  return {
    id: row.id,
    eventId: row.event_id,
    contactChannel: row.contact_channel as 'phone' | 'email',
    contact: row.contact,
    fullName: row.full_name,
    age: row.age,
    club: row.club,
    trainerName: row.trainer_name ?? undefined,
    experienceYears: row.experience_years,
    experienceMonths: row.experience_months,
    fightsTotal: row.fights_total,
    winsTotal: row.wins_total,
    weightKg: row.weight_kg,
    createdAt: row.created_at,
  };
}

/**
 * Convert from application to Supabase insert format
 */
function applicationToInsert(
  app: Omit<RegistrationApplication, 'id' | 'createdAt'>
): RegistrationApplicationInsert {
  return {
    event_id: app.eventId,
    contact_channel: app.contactChannel,
    contact: app.contact,
    full_name: app.fullName,
    age: app.age,
    club: app.club,
    trainer_name: app.trainerName,
    experience_years: app.experienceYears,
    experience_months: app.experienceMonths,
    fights_total: app.fightsTotal,
    wins_total: app.winsTotal,
    weight_kg: app.weightKg,
  };
}

/**
 * Add a new registration application to Supabase
 */
export async function addApplicationToSupabase(
  app: Omit<RegistrationApplication, 'id' | 'createdAt'>
): Promise<RegistrationApplication | null> {
  try {
    const supabase = createClient();
    const insertData = applicationToInsert(app);

    const { data, error } = await supabase
      .from('registration_applications')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('Supabase insert error:', error);
      return null;
    }

    return rowToApplication(data);
  } catch (error) {
    console.error('Error adding application:', error);
    return null;
  }
}

/**
 * Get all applications for a specific event
 */
export async function getApplicationsForEvent(
  eventId: string
): Promise<RegistrationApplication[]> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('registration_applications')
      .select('*')
      .eq('event_id', eventId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return [];
    }

    return (data || []).map(rowToApplication);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return [];
  }
}

/**
 * Get all applications across all events
 */
export async function getAllApplications(): Promise<RegistrationApplication[]> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('registration_applications')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Supabase fetch error:', error);
      return [];
    }

    return (data || []).map(rowToApplication);
  } catch (error) {
    console.error('Error fetching applications:', error);
    return [];
  }
}

/**
 * Delete an application by ID
 */
export async function deleteApplication(applicationId: string): Promise<boolean> {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from('registration_applications')
      .delete()
      .eq('id', applicationId);

    if (error) {
      console.error('Supabase delete error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting application:', error);
    return false;
  }
}

/**
 * Convert from Supabase match row to RingMatch type
 */
function rowToMatch(row: MatchRow): RingMatch {
  return {
    id: row.id,
    eventId: row.event_id,
    order: row.match_order,
    red: {
      fullName: row.red_full_name,
      club: row.red_club,
      age: row.red_age ?? undefined,
      weightKg: row.red_weight_kg ?? undefined,
      fightsTotal: row.red_fights_total ?? undefined,
      winsTotal: row.red_wins_total ?? undefined,
    },
    blue: {
      fullName: row.blue_full_name,
      club: row.blue_club,
      age: row.blue_age ?? undefined,
      weightKg: row.blue_weight_kg ?? undefined,
      fightsTotal: row.blue_fights_total ?? undefined,
      winsTotal: row.blue_wins_total ?? undefined,
    },
    result: row.result as RingMatch['result'],
    redApplicationId: row.red_application_id ?? undefined,
    blueApplicationId: row.blue_application_id ?? undefined,
  };
}

/**
 * Convert from RingMatch to Supabase insert format
 */
function matchToInsert(match: Omit<RingMatch, 'id'>): MatchInsert {
  return {
    event_id: match.eventId,
    match_order: match.order,
    red_full_name: match.red.fullName,
    red_club: match.red.club,
    red_age: (match.red as any).age ?? null,
    red_weight_kg: (match.red as any).weightKg ?? null,
    red_fights_total: (match.red as any).fightsTotal ?? null,
    red_wins_total: (match.red as any).winsTotal ?? null,
    red_application_id: match.redApplicationId ?? null,
    blue_full_name: match.blue.fullName,
    blue_club: match.blue.club,
    blue_age: (match.blue as any).age ?? null,
    blue_weight_kg: (match.blue as any).weightKg ?? null,
    blue_fights_total: (match.blue as any).fightsTotal ?? null,
    blue_wins_total: (match.blue as any).winsTotal ?? null,
    blue_application_id: match.blueApplicationId ?? null,
    result: match.result ?? null,
  };
}

/**
 * Get all matches for a specific event (public access)
 */
export async function getMatchesForEvent(eventId: string): Promise<RingMatch[]> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .eq('event_id', eventId)
      .order('match_order', { ascending: true });

    if (error) {
      console.error('Supabase fetch matches error:', error);
      return [];
    }

    return (data || []).map(rowToMatch);
  } catch (error) {
    console.error('Error fetching matches:', error);
    return [];
  }
}

/**
 * Get all matches across all events (public access)
 */
export async function getAllMatches(): Promise<RingMatch[]> {
  try {
    const supabase = createClient();

    const { data, error } = await supabase
      .from('matches')
      .select('*')
      .order('event_id')
      .order('match_order', { ascending: true });

    if (error) {
      console.error('Supabase fetch all matches error:', error);
      return [];
    }

    return (data || []).map(rowToMatch);
  } catch (error) {
    console.error('Error fetching all matches:', error);
    return [];
  }
}

/**
 * Add a new match to Supabase (requires authentication)
 */
export async function addMatchToSupabase(
  match: Omit<RingMatch, 'id'>
): Promise<RingMatch | null> {
  try {
    const supabase = createClient();
    const insertData = matchToInsert(match);

    const { data, error } = await supabase
      .from('matches')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('Supabase insert match error:', error);
      return null;
    }

    return rowToMatch(data);
  } catch (error) {
    console.error('Error adding match:', error);
    return null;
  }
}

/**
 * Add multiple matches to Supabase (requires authentication)
 */
export async function addMatchesToSupabase(
  matches: Omit<RingMatch, 'id'>[]
): Promise<RingMatch[]> {
  try {
    const supabase = createClient();
    const insertData = matches.map(matchToInsert);

    const { data, error } = await supabase
      .from('matches')
      .insert(insertData)
      .select();

    if (error) {
      console.error('Supabase insert matches error:', error);
      return [];
    }

    return (data || []).map(rowToMatch);
  } catch (error) {
    console.error('Error adding matches:', error);
    return [];
  }
}

/**
 * Update a match in Supabase (requires authentication)
 */
export async function updateMatchInSupabase(
  matchId: string,
  updates: Partial<RingMatch>
): Promise<RingMatch | null> {
  try {
    const supabase = createClient();
    
    const updateData: any = {};
    if (updates.order !== undefined) updateData.match_order = updates.order;
    if (updates.eventId !== undefined) updateData.event_id = updates.eventId;
    if (updates.result !== undefined) updateData.result = updates.result;
    
    if ((updates.red as any) && (updates.red as any).fullName) {
      updateData.red_full_name = (updates.red as any).fullName;
    }
    if ((updates.red as any) && (updates.red as any).club) {
      updateData.red_club = (updates.red as any).club;
    }
    if ((updates.blue as any) && (updates.blue as any).fullName) {
      updateData.blue_full_name = (updates.blue as any).fullName;
    }
    if ((updates.blue as any) && (updates.blue as any).club) {
      updateData.blue_club = (updates.blue as any).club;
    }

    const { data, error } = await supabase
      .from('matches')
      .update(updateData)
      .eq('id', matchId)
      .select()
      .single();

    if (error) {
      console.error('Supabase update match error:', error);
      return null;
    }

    return rowToMatch(data);
  } catch (error) {
    console.error('Error updating match:', error);
    return null;
  }
}

/**
 * Delete a match from Supabase (requires authentication)
 */
export async function deleteMatch(matchId: string): Promise<boolean> {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from('matches')
      .delete()
      .eq('id', matchId);

    if (error) {
      console.error('Supabase delete match error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting match:', error);
    return false;
  }
}

/**
 * Delete all matches for an event (requires authentication)
 */
export async function deleteMatchesForEvent(eventId: string): Promise<boolean> {
  try {
    const supabase = createClient();

    const { error } = await supabase
      .from('matches')
      .delete()
      .eq('event_id', eventId);

    if (error) {
      console.error('Supabase delete matches error:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting matches:', error);
    return false;
  }
}
