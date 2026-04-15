
-- 1. CRITICAL: Remove privilege escalation - users can self-assign admin role
DROP POLICY IF EXISTS "roles_insert_own" ON public.user_roles;

-- 2. Protect exam correct answers from students
-- Create a secure view that strips correct_answer
CREATE OR REPLACE VIEW public.safe_questions AS
SELECT id, test_id, question_text, type, options, points
FROM public.questions;

-- Grant access to the view
GRANT SELECT ON public.safe_questions TO authenticated;

-- Drop overly open question policies
DROP POLICY IF EXISTS "Questions viewable by authenticated" ON public.questions;
DROP POLICY IF EXISTS "questions_select" ON public.questions;

-- Only admins can read full questions (with correct answers)
CREATE POLICY "questions_select_admin" ON public.questions
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Create a secure function to check answers server-side
CREATE OR REPLACE FUNCTION public.check_answer(_question_id uuid, _student_answer text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT correct_answer = _student_answer
  FROM public.questions
  WHERE id = _question_id
$$;

-- 3. Fix profile exposure - remove open SELECT policy
DROP POLICY IF EXISTS "Profiles viewable by authenticated users" ON public.profiles;

-- 4. Fix XP events exposure - remove open SELECT
DROP POLICY IF EXISTS "xp_select_all" ON public.xp_events;

-- 5. Fix user badges exposure - restrict to own + admin
DROP POLICY IF EXISTS "user_badges_select_all" ON public.user_badges;

CREATE POLICY "user_badges_select_own" ON public.user_badges
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "user_badges_select_admin" ON public.user_badges
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- 6. Secure XP insertion - only via server function
DROP POLICY IF EXISTS "xp_insert_own" ON public.xp_events;

CREATE OR REPLACE FUNCTION public.grant_xp(
  _user_id uuid,
  _event_type text,
  _xp_amount integer,
  _description text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.xp_events (user_id, event_type, xp_amount, description)
  VALUES (_user_id, _event_type, _xp_amount, _description);
  
  UPDATE public.profiles
  SET total_xp = COALESCE(total_xp, 0) + _xp_amount
  WHERE user_id = _user_id;
END;
$$;

-- 7. Add leaderboard view that only exposes safe profile data
CREATE OR REPLACE VIEW public.leaderboard_view AS
SELECT 
  p.user_id,
  p.full_name,
  p.avatar_url,
  p.total_xp,
  p.streak_count,
  p.branch_id,
  b.name as branch_name
FROM public.profiles p
LEFT JOIN public.branches b ON p.branch_id = b.id
ORDER BY p.total_xp DESC NULLS LAST;

GRANT SELECT ON public.leaderboard_view TO authenticated;
