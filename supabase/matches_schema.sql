-- Supabase Database Schema for Matches/Pairings
-- Run this SQL in your Supabase project's SQL Editor to add matches table

-- Create matches table for storing fight pairings
CREATE TABLE IF NOT EXISTS public.matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id TEXT NOT NULL,
    match_order INTEGER NOT NULL DEFAULT 0,
    
    -- Red corner fighter
    red_full_name TEXT NOT NULL,
    red_club TEXT NOT NULL,
    red_age INTEGER,
    red_weight_kg NUMERIC(5,1),
    red_fights_total INTEGER DEFAULT 0,
    red_wins_total INTEGER DEFAULT 0,
    red_application_id UUID,
    
    -- Blue corner fighter
    blue_full_name TEXT NOT NULL,
    blue_club TEXT NOT NULL,
    blue_age INTEGER,
    blue_weight_kg NUMERIC(5,1),
    blue_fights_total INTEGER DEFAULT 0,
    blue_wins_total INTEGER DEFAULT 0,
    blue_application_id UUID,
    
    -- Match result (nullable until fight is completed)
    result TEXT CHECK (result IN ('red', 'blue', 'draw')),
    
    -- Additional metadata
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index on event_id for faster queries
CREATE INDEX IF NOT EXISTS idx_matches_event_id 
ON public.matches(event_id);

-- Create index on match_order for sorting
CREATE INDEX IF NOT EXISTS idx_matches_order 
ON public.matches(event_id, match_order);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_matches_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update updated_at
CREATE TRIGGER update_matches_updated_at
    BEFORE UPDATE ON public.matches
    FOR EACH ROW
    EXECUTE FUNCTION public.update_matches_updated_at_column();

-- Enable Row Level Security (RLS)
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Create policies for matches
-- Allow anyone to view matches (for public listing and third-party clients)
CREATE POLICY "Allow public to view matches"
ON public.matches
FOR SELECT
USING (true);

-- Allow authenticated users to insert matches (admin functionality)
CREATE POLICY "Allow authenticated users to insert matches"
ON public.matches
FOR INSERT
WITH CHECK (auth.role() = 'authenticated');

-- Allow authenticated users to update matches
CREATE POLICY "Allow authenticated users to update matches"
ON public.matches
FOR UPDATE
USING (auth.role() = 'authenticated');

-- Allow authenticated users to delete matches
CREATE POLICY "Allow authenticated users to delete matches"
ON public.matches
FOR DELETE
USING (auth.role() = 'authenticated');

-- Grant permissions
GRANT ALL ON public.matches TO authenticated;
GRANT SELECT ON public.matches TO anon;
GRANT ALL ON FUNCTION public.update_matches_updated_at_column TO authenticated;

-- Comment on table
COMMENT ON TABLE public.matches IS 'Stores fight pairings for boxing events';
COMMENT ON COLUMN public.matches.event_id IS 'ID of the event the match is for';
COMMENT ON COLUMN public.matches.match_order IS 'Order of the match in the event';
COMMENT ON COLUMN public.matches.red_full_name IS 'Full name of the red corner fighter';
COMMENT ON COLUMN public.matches.red_club IS 'Club of the red corner fighter';
COMMENT ON COLUMN public.matches.blue_full_name IS 'Full name of the blue corner fighter';
COMMENT ON COLUMN public.matches.blue_club IS 'Club of the blue corner fighter';
COMMENT ON COLUMN public.matches.result IS 'Match result: red, blue, or draw';