
-- Remove the open policy we just re-added (mistake)
DROP POLICY IF EXISTS "questions_select_authenticated" ON public.questions;

-- Drop the views — we'll use functions instead
DROP VIEW IF EXISTS public.safe_questions;
DROP VIEW IF EXISTS public.leaderboard_view;

-- Create a SECURITY DEFINER function to get questions WITHOUT correct answers
CREATE OR REPLACE FUNCTION public.get_exam_questions(_test_id uuid)
RETURNS TABLE(
  id uuid,
  test_id uuid,
  question_text text,
  type text,
  options jsonb,
  points integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT q.id, q.test_id, q.question_text, q.type, q.options, q.points
  FROM public.questions q
  WHERE q.test_id = _test_id;
$$;

-- Create a safe leaderboard function
CREATE OR REPLACE FUNCTION public.get_leaderboard(_limit integer DEFAULT 50)
RETURNS TABLE(
  user_id uuid,
  full_name text,
  avatar_url text,
  total_xp integer,
  streak_count integer,
  branch_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.user_id, p.full_name, p.avatar_url, p.total_xp, p.streak_count, p.branch_id
  FROM public.profiles p
  ORDER BY p.total_xp DESC NULLS LAST
  LIMIT _limit;
$$;
