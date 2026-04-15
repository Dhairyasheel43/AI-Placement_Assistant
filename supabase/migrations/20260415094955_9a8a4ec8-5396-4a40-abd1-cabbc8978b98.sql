
-- Fix views to use SECURITY INVOKER instead of SECURITY DEFINER
ALTER VIEW public.safe_questions SET (security_invoker = on);
ALTER VIEW public.leaderboard_view SET (security_invoker = on);

-- safe_questions needs a policy allowing students to read questions (without correct_answer via view)
-- Re-add a read policy for authenticated users on questions table 
-- but they'll access through the view which strips correct_answer
CREATE POLICY "questions_select_authenticated" ON public.questions
FOR SELECT TO authenticated
USING (true);
