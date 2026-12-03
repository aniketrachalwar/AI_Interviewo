-- Phase 3 Migration: Merit-Gated Endorsements (Zero Vanity Metrics)
-- Enforces strictly: endorser.profile_strength_score > endorsee.profile_strength_score

CREATE TABLE IF NOT EXISTS public.endorsements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  endorser_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  endorsee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  skill TEXT NOT NULL,
  note TEXT DEFAULT '' NOT NULL,
  endorser_score_snapshot INT NOT NULL,
  endorser_name TEXT DEFAULT '' NOT NULL,
  endorser_username TEXT DEFAULT '' NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT endorsements_no_self CHECK (endorser_id <> endorsee_id),
  CONSTRAINT endorsements_unique_skill UNIQUE (endorser_id, endorsee_id, skill)
);

CREATE INDEX IF NOT EXISTS idx_endorsements_endorsee
  ON public.endorsements(endorsee_id, created_at DESC);

ALTER TABLE public.endorsements ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'endorsements'
      AND policyname = 'Endorsements are publicly viewable'
  ) THEN
    CREATE POLICY "Endorsements are publicly viewable"
      ON public.endorsements FOR SELECT
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'endorsements'
      AND policyname = 'Merit-only endorsements require strictly higher score'
  ) THEN
    CREATE POLICY "Merit-only endorsements require strictly higher score"
      ON public.endorsements FOR INSERT
      WITH CHECK (
        auth.uid() = endorser_id
        AND endorser_id <> endorsee_id
        AND (
          SELECT profile_strength_score FROM public.profiles WHERE id = auth.uid()
        ) > (
          SELECT profile_strength_score FROM public.profiles WHERE id = endorsee_id
        )
      );
  END IF;
END $$;
