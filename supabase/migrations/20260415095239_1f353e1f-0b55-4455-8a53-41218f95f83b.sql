
-- Fix: Remove xp_events from realtime (correct syntax)
ALTER PUBLICATION supabase_realtime DROP TABLE public.xp_events;

-- Secure job matches - remove client write policies
DROP POLICY IF EXISTS "matches_insert_own" ON public.job_matches;
DROP POLICY IF EXISTS "matches_update_own" ON public.job_matches;

-- Server-side function for job matching
CREATE OR REPLACE FUNCTION public.create_job_match(
  _user_id uuid,
  _job_id uuid,
  _match_score numeric,
  _match_reasons jsonb DEFAULT '[]'::jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _id uuid;
BEGIN
  INSERT INTO public.job_matches (user_id, job_id, match_score, match_reasons)
  VALUES (_user_id, _job_id, _match_score, _match_reasons)
  RETURNING id INTO _id;
  RETURN _id;
END;
$$;

-- Secure readiness scores - remove client write
DROP POLICY IF EXISTS "readiness_upsert_own" ON public.readiness_scores;
DROP POLICY IF EXISTS "readiness_update_own" ON public.readiness_scores;

CREATE OR REPLACE FUNCTION public.update_readiness_score(
  _user_id uuid,
  _aptitude_score numeric DEFAULT 0,
  _technical_score numeric DEFAULT 0,
  _tech_interview_score numeric DEFAULT 0,
  _hr_interview_score numeric DEFAULT 0,
  _branch_id uuid DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _final numeric;
  _probability numeric;
  _is_ready boolean;
BEGIN
  _final := (_aptitude_score * 0.25) + (_technical_score * 0.40) + (_tech_interview_score * 0.20) + (_hr_interview_score * 0.15);
  _probability := LEAST(99, _final * 1.1);
  _is_ready := _final >= 60;

  INSERT INTO public.readiness_scores (user_id, branch_id, aptitude_score, technical_score, tech_interview_score, hr_interview_score, final_score, placement_probability, is_ready)
  VALUES (_user_id, _branch_id, _aptitude_score, _technical_score, _tech_interview_score, _hr_interview_score, _final, _probability, _is_ready)
  ON CONFLICT (id) DO NOTHING;
END;
$$;
