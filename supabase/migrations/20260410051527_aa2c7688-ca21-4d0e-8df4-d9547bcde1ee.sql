
-- Internships table
CREATE TABLE public.internships (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  company_id UUID NOT NULL,
  company_name TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  internship_type TEXT NOT NULL DEFAULT 'unpaid',
  duration_weeks INTEGER DEFAULT 4,
  stipend TEXT,
  location TEXT,
  is_remote BOOLEAN DEFAULT true,
  required_skills JSONB DEFAULT '[]'::jsonb,
  required_branches JSONB DEFAULT '[]'::jsonb,
  certificate_provided BOOLEAN DEFAULT true,
  max_applicants INTEGER,
  application_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  deadline TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.internships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "internships_select_all" ON public.internships FOR SELECT TO authenticated USING (true);
CREATE POLICY "internships_insert_company" ON public.internships FOR INSERT TO authenticated WITH CHECK (company_id = auth.uid());
CREATE POLICY "internships_update_company" ON public.internships FOR UPDATE TO authenticated USING (company_id = auth.uid());

-- Job Applications table (for both jobs and internships)
CREATE TABLE public.job_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  job_id UUID REFERENCES public.job_listings(id),
  internship_id UUID REFERENCES public.internships(id),
  status TEXT NOT NULL DEFAULT 'applied',
  cover_note TEXT,
  match_score NUMERIC DEFAULT 0,
  applied_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT application_target CHECK (job_id IS NOT NULL OR internship_id IS NOT NULL)
);

ALTER TABLE public.job_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "applications_select_own" ON public.job_applications FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "applications_select_company" ON public.job_applications FOR SELECT TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.job_listings WHERE id = job_applications.job_id AND company_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.internships WHERE id = job_applications.internship_id AND company_id = auth.uid()
  )
);
CREATE POLICY "applications_insert_own" ON public.job_applications FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "applications_update_company" ON public.job_applications FOR UPDATE TO authenticated USING (
  EXISTS (
    SELECT 1 FROM public.job_listings WHERE id = job_applications.job_id AND company_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.internships WHERE id = job_applications.internship_id AND company_id = auth.uid()
  )
);
CREATE POLICY "applications_select_admin" ON public.job_applications FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- XP Events table
CREATE TABLE public.xp_events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  xp_amount INTEGER NOT NULL DEFAULT 10,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "xp_select_own" ON public.xp_events FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "xp_select_all" ON public.xp_events FOR SELECT TO authenticated USING (true);
CREATE POLICY "xp_insert_own" ON public.xp_events FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- User Badges table
CREATE TABLE public.user_badges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  badge_id UUID REFERENCES public.badges(id) NOT NULL,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, badge_id)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_badges_select_all" ON public.user_badges FOR SELECT TO authenticated USING (true);
CREATE POLICY "user_badges_insert_own" ON public.user_badges FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

-- Add total_xp column to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS total_xp INTEGER DEFAULT 0;

-- Create trigger for updated_at on job_applications
CREATE TRIGGER update_job_applications_updated_at
BEFORE UPDATE ON public.job_applications
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for leaderboard
ALTER PUBLICATION supabase_realtime ADD TABLE public.xp_events;
