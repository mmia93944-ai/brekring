# Supabase Integration Guide

This guide explains how to set up and use Supabase for storing participant registration data in your boxing event application.

## Overview

The application now uses Supabase as a database backend to persist participant registrations. The integration is designed to work seamlessly with the existing Zustand store, providing both local storage (for offline use) and cloud synchronization.

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [Supabase](https://supabase.com) and sign up/login
2. Create a new project
3. Wait for the project to be provisioned

### 4. Set Up the Database

1. Go to your project's SQL Editor
2. Copy the contents of `supabase/schema.sql`
3. Paste and run the SQL script

This will create:
- `registration_applications` table with all necessary fields
- Indexes for optimal query performance
- Row Level Security (RLS) policies
- Automatic timestamp updates

### 3. Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`:
```bash
cp .env.local.example .env.local
```

2. Get your project credentials from Supabase:
   - Go to Project Settings → API
   - Copy the **Project URL** and **anon/public key**

3. Update `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Test the Integration

1. Start your development server:
```bash
npm run dev
```

2. Navigate to an event page and submit a registration
3. Check your Supabase dashboard → Table Editor to see the data

## Architecture

### File Structure

```
src/
├── lib/
│   └── supabase/
│       ├── client.ts          # Browser client
│       ├── server.ts          # Server client (for Server Components)
│       ├── database.types.ts  # TypeScript types
│       └── services.ts        # Database operations
├── hooks/
│   └── useApplications.ts     # React hook for applications
└── store/
    └── useClubStore.ts        # Updated to support Supabase sync
```

### Data Flow

1. **User submits registration form**
2. **Optimistic update**: Data is immediately added to local Zustand store
3. **UI updates instantly** for better user experience
4. **Background sync**: Data is sent to Supabase database
5. **Error handling**: If Supabase fails, data remains in local storage

### Key Components

#### 1. Supabase Client (`src/lib/supabase/client.ts`)
Browser-side client for client components.

#### 2. Supabase Services (`src/lib/supabase/services.ts`)
Functions for database operations:
- `addApplicationToSupabase()` - Add new registration
- `getApplicationsForEvent()` - Fetch registrations for an event
- `getAllApplications()` - Fetch all registrations
- `deleteApplication()` - Remove a registration

#### 3. useApplications Hook (`src/hooks/useApplications.ts`)
React hook that provides:
- Local state management
- Supabase synchronization
- Loading states
- Error handling

#### 4. Updated Store (`src/store/useClubStore.ts`)
The Zustand store now imports Supabase services but maintains backward compatibility with local-only mode.

## Features

### Automatic Sync
- Data is saved to both localStorage and Supabase
- Works offline (data saved locally, syncs when online)
- Optimistic updates for instant UI feedback

### Type Safety
- Full TypeScript support
- Database types generated from schema
- Type-safe queries and mutations

### Security
- Row Level Security (RLS) enabled
- Public can insert and view applications
- Only authenticated users can update/delete

### Error Handling
- Graceful fallback to local storage
- User-friendly error messages
- Detailed console logging for debugging

## Usage Examples

### Adding a Registration

```tsx
import { useApplications } from '@/hooks/useApplications';

function RegistrationForm() {
  const { addApplication, isLoading, error } = useApplications();

  const handleSubmit = async (data) => {
    await addApplication({
      eventId: 'event-123',
      contactChannel: 'phone',
      contact: '+79991234567',
      fullName: 'Ivanov Ivan',
      age: 25,
      club: 'Boxing Club',
      weightKg: 75,
      experienceYears: 3,
      experienceMonths: 6,
      fightsTotal: 10,
      winsTotal: 7,
    });
  };
}
```

### Fetching Applications

```tsx
import { useEffect, useState } from 'react';
import { getApplicationsForEvent } from '@/lib/supabase/services';

function EventPage({ eventId }) {
  const [applications, setApplications] = useState([]);

  useEffect(() => {
    getApplicationsForEvent(eventId).then(setApplications);
  }, [eventId]);
}
```

## Troubleshooting

### Data Not Saving to Supabase

1. **Check environment variables**:
   - Ensure `.env.local` exists and has correct values
   - Restart dev server after adding variables

2. **Check browser console**:
   - Look for error messages
   - Check network tab for failed requests

3. **Verify database schema**:
   - Ensure SQL script was run successfully
   - Check that table exists in Supabase dashboard

### TypeScript Errors

1. **Clear Next.js cache**:
```bash
rm -rf .next
npm run dev
```

2. **Check types**:
   - Ensure `database.types.ts` matches your Supabase schema
   - Run `npm run lint` to catch type errors

### RLS Policy Issues

If you get permission errors:
1. Go to Supabase Dashboard → Authentication → Policies
2. Verify policies are correctly set
3. Check that `anon` and `authenticated` roles have proper access

## Migration from Local-Only Mode

The application works in two modes:

1. **Local-only mode** (when Supabase is not configured):
   - Data stored in browser's localStorage
   - No database synchronization
   - Works offline

2. **Supabase mode** (when configured):
   - Data stored in both localStorage and Supabase
   - Automatic cloud synchronization
   - Data persists across devices

The transition is seamless - just add the environment variables and the app will automatically start syncing to Supabase.

## Production Considerations

### 1. Environment Variables
In production, set environment variables in your hosting platform:
- Vercel: Project Settings → Environment Variables
- Netlify: Site Settings → Build & Deploy → Environment
- Other: Follow your platform's documentation

### 2. Database Backups
Set up automatic backups in Supabase:
- Go to Project Settings → Database
- Enable point-in-time recovery

### 3. Monitoring
Monitor your Supabase usage:
- Check Dashboard → Overview for usage stats
- Set up alerts for high usage

### 4. Security
Review and tighten RLS policies for production:
- Consider adding user-specific policies
- Implement admin roles for management

## Support

For issues:
1. Check Supabase documentation: https://supabase.com/docs
2. Review the code comments in `src/lib/supabase/`
3. Check browser console for error details

## Additional Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Supabase with Next.js](https://supabase.com/docs/guides/getting-started/quickstarts/nextjs)
- [Row Level Security Guide](https://supabase.com/docs/guides/auth/row-level-security)