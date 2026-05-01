import { createClient } from './client';
import type { Database } from './database.types';
import type { RegistrationApplication } from '@/types';

type RegistrationApplicationInsert = Database['public']['Tables']['registration_applications']['Insert'];
type RegistrationApplicationRow = Database['public']['Tables']['registration_applications']['Row'];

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