-- Supabase Database Schema for Boxing Registration System
-- Run this SQL in your Supabase project's SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create registration_applications table
CREATE TABLE IF NOT EXISTS public.registration_applications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id TEXT NOT NULL,
    contact_channel TEXT NOT NULL CHECK (contact_channel IN ('phone', 'email')),
    contact TEXT NOT NULL,
    full_name TEXT NOT NULL,
    age INTEGER NOT NULL CHECK (age >= 5 AND age <= 99),
    club TEXT NOT NULL,
    trainer_name TEXT,
    experience_years INTEGER NOT NULL DEFAULT 0 CHECK (experience_years >= 0),
    experience_months INTEGER NOT NULL DEFAULT 0 CHECK (experience_months >= 0 AND experience_months <= 11),
    fights_total INTEGER NOT NULL DEFAULT 0 CHECK (fights_total >= 0),
    wins_total INTEGER NOT NULL DEFAULT 0 CHECK (wins_total >= 0),
    weight_kg NUMERIC(5,1) NOT NULL CHECK (weight_kg >= 25 AND weight_kg <= 200),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on event_id for faster queries
CREATE INDEX IF NOT EXISTS idx_registration_applications_event_id 
ON public.registration_applications(event_id);

-- Create index on created_at for sorting
CREATE INDEX IF NOT EXISTS idx_registration_applications_created_at 
ON public.registration_applications(created_at DESC);

-- Create index on contact for lookups
CREATE INDEX IF NOT EXISTS idx_registration_applications_contact 
ON public.registration_applications(contact);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_registration_applications_updated_at
    BEFORE UPDATE ON public.registration_applications
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE public.registration_applications ENABLE ROW LEVEL SECURITY;

-- Create policies for registration_applications
-- Allow anyone to insert (for public registration)
CREATE POLICY "Allow public to insert applications"
ON public.registration_applications
FOR INSERT
WITH CHECK (true);

-- Allow anyone to view applications (for public listing)
CREATE POLICY "Allow public to view applications"
ON public.registration_applications
FOR SELECT
USING (true);

-- Allow delete for authenticated users (admin functionality)
-- Note: You may want to restrict this to specific roles
CREATE POLICY "Allow authenticated users to delete applications"
ON public.registration_applications
FOR DELETE
USING (auth.role() = 'authenticated');

-- Allow update for authenticated users
CREATE POLICY "Allow authenticated users to update applications"
ON public.registration_applications
FOR UPDATE
USING (auth.role() = 'authenticated');

-- Optional: Create a function to get application count per event
CREATE OR REPLACE FUNCTION public.get_event_application_count(event_id_param TEXT)
RETURNS INTEGER AS $$
BEGIN
    RETURN (
        SELECT COUNT(*)
        FROM public.registration_applications
        WHERE event_id = event_id_param
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- Grant permissions
GRANT ALL ON public.registration_applications TO authenticated;
GRANT ALL ON public.registration_applications TO anon;
GRANT EXECUTE ON FUNCTION public.get_event_application_count TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_event_application_count TO anon;

-- Comment on table
COMMENT ON TABLE public.registration_applications IS 'Stores boxing event registration applications from participants';
COMMENT ON COLUMN public.registration_applications.event_id IS 'ID of the event the application is for';
COMMENT ON COLUMN public.registration_applications.contact_channel IS 'Communication channel: phone or email';
COMMENT ON COLUMN public.registration_applications.contact IS 'Phone number or email address';
COMMENT ON COLUMN public.registration_applications.full_name IS 'Full name of the participant';
COMMENT ON COLUMN public.registration_applications.age IS 'Age of the participant in years';
COMMENT ON COLUMN public.registration_applications.club IS 'Name of the boxing club';
COMMENT ON COLUMN public.registration_applications.trainer_name IS 'Name of the trainer (optional)';
COMMENT ON COLUMN public.registration_applications.experience_years IS 'Years of boxing experience';
COMMENT ON COLUMN public.registration_applications.experience_months IS 'Additional months of experience (0-11)';
COMMENT ON COLUMN public.registration_applications.fights_total IS 'Total number of fights';
COMMENT ON COLUMN public.registration_applications.wins_total IS 'Total number of wins';
COMMENT ON COLUMN public.registration_applications.weight_kg IS 'Weight in kilograms';