"use client";

import { useEffect, useCallback, useState } from 'react';
import { useClubStore } from '@/store/useClubStore';
import { 
  addApplicationToSupabase, 
  getApplicationsForEvent,
  getAllApplications 
} from '@/lib/supabase/services';
import type { RegistrationApplication } from '@/types';

/**
 * Hook for managing applications with Supabase sync
 * Provides both local state (fast UI) and database persistence
 */
export function useApplications() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSupabaseEnabled, setIsSupabaseEnabled] = useState(false);

  // Local state from Zustand store
  const applications = useClubStore((state) => state.applications);
  const addApplication = useClubStore((state) => state.addApplication);

  // Check if Supabase is configured
  useEffect(() => {
    const isConfigured = !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL && 
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    setIsSupabaseEnabled(isConfigured);
  }, []);

  /**
   * Add application with Supabase sync
   * Optimistic update: adds to local state immediately, then syncs to Supabase
   */
  const addApplicationWithSync = useCallback(async (
    payload: Omit<RegistrationApplication, 'id' | 'createdAt'>
  ) => {
    setError(null);
    
    // Always add to local state for immediate UI feedback
    addApplication(payload);

    // If Supabase is not configured, we're done
    if (!isSupabaseEnabled) {
      return;
    }

    // Sync to Supabase
    setIsLoading(true);
    try {
      const result = await addApplicationToSupabase(payload);
      if (!result) {
        console.warn('Failed to save to Supabase, data is only stored locally');
      }
    } catch (err) {
      console.error('Error syncing to Supabase:', err);
      setError('Failed to sync to database. Data saved locally.');
    } finally {
      setIsLoading(false);
    }
  }, [addApplication, isSupabaseEnabled]);

  /**
   * Load applications from Supabase for a specific event
   * This can be called to refresh data from the database
   */
  const loadApplicationsFromSupabase = useCallback(async (eventId: string) => {
    if (!isSupabaseEnabled) {
      return [];
    }

    setIsLoading(true);
    setError(null);
    try {
      const apps = await getApplicationsForEvent(eventId);
      return apps;
    } catch (err) {
      console.error('Error loading from Supabase:', err);
      setError('Failed to load from database');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isSupabaseEnabled]);

  /**
   * Load all applications from Supabase
   */
  const loadAllApplicationsFromSupabase = useCallback(async () => {
    if (!isSupabaseEnabled) {
      return [];
    }

    setIsLoading(true);
    setError(null);
    try {
      const apps = await getAllApplications();
      return apps;
    } catch (err) {
      console.error('Error loading from Supabase:', err);
      setError('Failed to load from database');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isSupabaseEnabled]);

  return {
    // State
    applications,
    isLoading,
    error,
    isSupabaseEnabled,

    // Actions
    addApplication: addApplicationWithSync,
    loadApplicationsForEvent: loadApplicationsFromSupabase,
    loadAllApplications: loadAllApplicationsFromSupabase,

    // Direct access to store actions (for backward compatibility)
    addApplicationLocal: addApplication,
  };
}

/**
 * Hook to get applications for a specific event with Supabase sync
 */
export function useEventApplications(eventId: string) {
  const { 
    applications, 
    isLoading, 
    error, 
    isSupabaseEnabled,
    addApplication,
    loadApplicationsForEvent 
  } = useApplications();

  const eventApplications = applications.filter(a => a.eventId === eventId);

  // Load from Supabase on mount if enabled
  useEffect(() => {
    if (isSupabaseEnabled && eventId) {
      loadApplicationsForEvent(eventId).then(apps => {
        // Apps are loaded but we're using local state for now
        // This could be enhanced to merge/sync state
      });
    }
  }, [eventId, isSupabaseEnabled, loadApplicationsForEvent]);

  return {
    applications: eventApplications,
    isLoading,
    error,
    isSupabaseEnabled,
    addApplication,
  };
}