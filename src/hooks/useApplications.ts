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
  const [isInitialized, setIsInitialized] = useState(false);

  // Local state from Zustand store
  const applications = useClubStore((state) => state.applications);
  const setApplications = useClubStore((state) => state.setApplications);
  const addApplication = useClubStore((state) => state.addApplication);
  const storeSet = useClubStore((state) => state.setApplications);

  /**
   * Load all applications from Supabase and update local state
   */
  const loadAllApplicationsFromSupabase = useCallback(async () => {
    if (!isSupabaseEnabled) {
      return [];
    }

    setIsLoading(true);
    setError(null);
    try {
      const apps = await getAllApplications();
      // Update the store with data from Supabase
      setApplications(apps);
      return apps;
    } catch (err) {
      console.error('Error loading from Supabase:', err);
      setError('Failed to load from database');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isSupabaseEnabled, setApplications]);

  /**
   * Load applications from Supabase for a specific event and update local state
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
      // Update store with loaded applications (merge with existing)
      if (apps.length > 0) {
        const otherApps = applications.filter(a => a.eventId !== eventId);
        storeSet([...otherApps, ...apps]);
      }
      return apps;
    } catch (err) {
      console.error('Error loading from Supabase:', err);
      setError('Failed to load from database');
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [isSupabaseEnabled, applications, storeSet]);

  // Check if Supabase is configured and load data on mount
  useEffect(() => {
    const isConfigured = !!(
      process.env.NEXT_PUBLIC_SUPABASE_URL && 
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
    setIsSupabaseEnabled(isConfigured);
    
    // Load applications from Supabase on mount if enabled
    if (isConfigured && !isInitialized) {
      loadAllApplicationsFromSupabase().then(() => {
        setIsInitialized(true);
      });
    }
  }, [isInitialized, loadAllApplicationsFromSupabase]);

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