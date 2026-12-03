-- Phase 2 Migration: Authentic AI Coach Sessions Table
-- Safe to run against existing live Supabase project (does not alter profiles columns).

CREATE TABLE IF NOT EXISTS public.interview_sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  target_role TEXT NOT NULL,
  focus_area TEXT DEFAULT 'balanced' NOT NULL,
  transcript JSONB DEFAULT '[]'::jsonb NOT NULL,
  pillar_scores JSONB DEFAULT '{}'::jsonb NOT NULL,
  overall_score INT DEFAULT 0 NOT NULL,
  strengths JSONB DEFAULT '[]'::jsonb NOT NULL,
  growth_plan JSONB DEFAULT '[]'::jsonb NOT NULL,
  question_notes JSONB DEFAULT '[]'::jsonb NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_sessions_user_id
  ON public.interview_sessions(user_id, created_at DESC);

ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'interview_sessions'
      AND policyname = 'Users can view their own coaching sessions'
  ) THEN
    CREATE POLICY "Users can view their own coaching sessions"
      ON public.interview_sessions FOR SELECT
      USING (auth.uid() = user_id);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'interview_sessions'
      AND policyname = 'Users can insert their own coaching sessions'
  ) THEN
    CREATE POLICY "Users can insert their own coaching sessions"
      ON public.interview_sessions FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;
