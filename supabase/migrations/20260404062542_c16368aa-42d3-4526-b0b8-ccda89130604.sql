
-- Drop old tables that will be replaced (streams was the old concept)
-- We keep existing tests/questions/test_attempts/answers tables for backward compat

-- 1. Branches (replaces hardcoded streams concept)
CREATE TABLE IF NOT EXISTS public.branches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  description text,
  icon text,
  color text DEFAULT '#3B82F6',
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "branches_select_all" ON public.branches FOR SELECT TO authenticated USING (true);

-- 2. Specializations
CREATE TABLE IF NOT EXISTS public.specializations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid REFERENCES public.branches(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(branch_id, name)
);
ALTER TABLE public.specializations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "specializations_select_all" ON public.specializations FOR SELECT TO authenticated USING (true);

-- 3. Branch test config (dynamic test type mapping)
CREATE TABLE IF NOT EXISTS public.branch_test_config (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  branch_id uuid REFERENCES public.branches(id) ON DELETE CASCADE NOT NULL,
  test_category text NOT NULL, -- 'aptitude', 'technical', 'interview_technical', 'interview_hr'
  subcategories jsonb DEFAULT '[]'::jsonb, -- e.g. ["DSA","DBMS","OS"] for technical
  question_count integer DEFAULT 10,
  duration_minutes integer DEFAULT 30,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.branch_test_config ENABLE ROW LEVEL SECURITY;
CREATE POLICY "branch_test_config_select" ON public.branch_test_config FOR SELECT TO authenticated USING (true);

-- 4. Aptitude Results
CREATE TABLE IF NOT EXISTS public.aptitude_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  quantitative_score integer DEFAULT 0,
  logical_score integer DEFAULT 0,
  verbal_score integer DEFAULT 0,
  total_score integer DEFAULT 0,
  max_score integer DEFAULT 100,
  percentile numeric(5,2) DEFAULT 0,
  is_eligible boolean DEFAULT false,
  cutoff_score integer DEFAULT 60,
  time_taken_seconds integer,
  attempt_number integer DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.aptitude_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "aptitude_select_own" ON public.aptitude_results FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "aptitude_insert_own" ON public.aptitude_results FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "aptitude_select_admin" ON public.aptitude_results FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "aptitude_select_company" ON public.aptitude_results FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'company'));

-- 5. Technical Scores
CREATE TABLE IF NOT EXISTS public.technical_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  specialization_id uuid REFERENCES public.specializations(id),
  total_score integer DEFAULT 0,
  max_score integer DEFAULT 100,
  percentile numeric(5,2) DEFAULT 0,
  topic_breakdown jsonb DEFAULT '{}'::jsonb, -- {"DSA": 80, "DBMS": 60}
  weaknesses jsonb DEFAULT '[]'::jsonb, -- ["Graphs", "Normalization"]
  strengths jsonb DEFAULT '[]'::jsonb,
  time_taken_seconds integer,
  attempt_number integer DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.technical_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tech_select_own" ON public.technical_scores FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "tech_insert_own" ON public.technical_scores FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "tech_select_admin" ON public.technical_scores FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "tech_select_company" ON public.technical_scores FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'company'));

-- 6. Interview Sessions
CREATE TABLE IF NOT EXISTS public.interview_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  interview_type text NOT NULL CHECK (interview_type IN ('technical', 'hr')),
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'abandoned')),
  transcript jsonb DEFAULT '[]'::jsonb, -- [{role, content, timestamp}]
  duration_seconds integer,
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);
ALTER TABLE public.interview_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "interview_select_own" ON public.interview_sessions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "interview_insert_own" ON public.interview_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "interview_update_own" ON public.interview_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "interview_select_admin" ON public.interview_sessions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 7. Interview Feedback
CREATE TABLE IF NOT EXISTS public.interview_feedback (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid REFERENCES public.interview_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  confidence_score integer DEFAULT 0 CHECK (confidence_score >= 0 AND confidence_score <= 100),
  communication_score integer DEFAULT 0 CHECK (communication_score >= 0 AND communication_score <= 100),
  technical_accuracy integer DEFAULT 0 CHECK (technical_accuracy >= 0 AND technical_accuracy <= 100),
  sentiment_score integer DEFAULT 0 CHECK (sentiment_score >= 0 AND sentiment_score <= 100),
  overall_score integer DEFAULT 0 CHECK (overall_score >= 0 AND overall_score <= 100),
  strengths jsonb DEFAULT '[]'::jsonb,
  improvements jsonb DEFAULT '[]'::jsonb,
  detailed_feedback text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.interview_feedback ENABLE ROW LEVEL SECURITY;
CREATE POLICY "feedback_select_own" ON public.interview_feedback FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "feedback_insert_own" ON public.interview_feedback FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "feedback_select_admin" ON public.interview_feedback FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 8. Readiness Scores
CREATE TABLE IF NOT EXISTS public.readiness_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  aptitude_score numeric(5,2) DEFAULT 0,
  technical_score numeric(5,2) DEFAULT 0,
  tech_interview_score numeric(5,2) DEFAULT 0,
  hr_interview_score numeric(5,2) DEFAULT 0,
  final_score numeric(5,2) DEFAULT 0, -- weighted: apt*0.25 + tech*0.40 + techInt*0.20 + hr*0.15
  placement_probability numeric(5,2) DEFAULT 0,
  is_ready boolean DEFAULT false,
  skill_gap_summary text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, branch_id)
);
ALTER TABLE public.readiness_scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "readiness_select_own" ON public.readiness_scores FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "readiness_upsert_own" ON public.readiness_scores FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "readiness_update_own" ON public.readiness_scores FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "readiness_select_admin" ON public.readiness_scores FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "readiness_select_company" ON public.readiness_scores FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'company'));

-- 9. Skill Gaps
CREATE TABLE IF NOT EXISTS public.skill_gaps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  skill_name text NOT NULL,
  current_level integer DEFAULT 0 CHECK (current_level >= 0 AND current_level <= 100),
  required_level integer DEFAULT 70 CHECK (required_level >= 0 AND required_level <= 100),
  gap_severity text DEFAULT 'medium' CHECK (gap_severity IN ('low', 'medium', 'high', 'critical')),
  recommended_resources jsonb DEFAULT '[]'::jsonb,
  learning_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.skill_gaps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "skill_gaps_select_own" ON public.skill_gaps FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "skill_gaps_insert_own" ON public.skill_gaps FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "skill_gaps_update_own" ON public.skill_gaps FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "skill_gaps_select_admin" ON public.skill_gaps FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- 10. Job Listings
CREATE TABLE IF NOT EXISTS public.job_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  company_name text NOT NULL,
  location text,
  job_type text DEFAULT 'full_time' CHECK (job_type IN ('full_time', 'internship', 'contract', 'part_time')),
  required_branches jsonb DEFAULT '[]'::jsonb,
  min_readiness_score integer DEFAULT 0,
  min_aptitude_score integer DEFAULT 0,
  required_skills jsonb DEFAULT '[]'::jsonb,
  salary_range text,
  is_active boolean DEFAULT true,
  deadline timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.job_listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "jobs_select_all" ON public.job_listings FOR SELECT TO authenticated USING (true);
CREATE POLICY "jobs_insert_company" ON public.job_listings FOR INSERT TO authenticated WITH CHECK (company_id = auth.uid());
CREATE POLICY "jobs_update_company" ON public.job_listings FOR UPDATE TO authenticated USING (company_id = auth.uid());

-- 11. Job Matches
CREATE TABLE IF NOT EXISTS public.job_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  job_id uuid REFERENCES public.job_listings(id) ON DELETE CASCADE NOT NULL,
  match_score numeric(5,2) DEFAULT 0,
  match_reasons jsonb DEFAULT '[]'::jsonb,
  status text DEFAULT 'recommended' CHECK (status IN ('recommended', 'applied', 'shortlisted', 'rejected', 'selected')),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.job_matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "matches_select_own" ON public.job_matches FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "matches_insert_own" ON public.job_matches FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "matches_update_own" ON public.job_matches FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "matches_select_company" ON public.job_matches FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'company'));
CREATE POLICY "matches_update_company" ON public.job_matches FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'company'));

-- 12. Daily Practice Plans
CREATE TABLE IF NOT EXISTS public.daily_practice_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  branch_id uuid REFERENCES public.branches(id),
  plan_date date NOT NULL DEFAULT CURRENT_DATE,
  tasks jsonb DEFAULT '[]'::jsonb, -- [{title, type, duration_min, completed}]
  completed_count integer DEFAULT 0,
  total_count integer DEFAULT 0,
  streak_days integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(user_id, plan_date)
);
ALTER TABLE public.daily_practice_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "practice_select_own" ON public.daily_practice_plans FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "practice_insert_own" ON public.daily_practice_plans FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "practice_update_own" ON public.daily_practice_plans FOR UPDATE TO authenticated USING (user_id = auth.uid());

-- 13. Resume Data
CREATE TABLE IF NOT EXISTS public.resume_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  personal_info jsonb DEFAULT '{}'::jsonb,
  education jsonb DEFAULT '[]'::jsonb,
  experience jsonb DEFAULT '[]'::jsonb,
  skills jsonb DEFAULT '[]'::jsonb,
  projects jsonb DEFAULT '[]'::jsonb,
  certifications jsonb DEFAULT '[]'::jsonb,
  ats_score integer DEFAULT 0,
  ai_suggestions jsonb DEFAULT '[]'::jsonb,
  template text DEFAULT 'professional',
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.resume_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "resume_select_own" ON public.resume_data FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "resume_insert_own" ON public.resume_data FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "resume_update_own" ON public.resume_data FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "resume_select_company" ON public.resume_data FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'company'));

-- 14. Shortlists
CREATE TABLE IF NOT EXISTS public.shortlists (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL,
  user_id uuid NOT NULL,
  job_id uuid REFERENCES public.job_listings(id) ON DELETE CASCADE,
  status text DEFAULT 'shortlisted' CHECK (status IN ('shortlisted', 'interviewing', 'offered', 'rejected')),
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(company_id, user_id, job_id)
);
ALTER TABLE public.shortlists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "shortlists_select_own" ON public.shortlists FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "shortlists_select_company" ON public.shortlists FOR SELECT TO authenticated USING (company_id = auth.uid());
CREATE POLICY "shortlists_insert_company" ON public.shortlists FOR INSERT TO authenticated WITH CHECK (company_id = auth.uid());
CREATE POLICY "shortlists_update_company" ON public.shortlists FOR UPDATE TO authenticated USING (company_id = auth.uid());

-- Add branch_id and specialization_id to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS branch_id uuid REFERENCES public.branches(id);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS specialization_id uuid REFERENCES public.specializations(id);
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS bio text;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS skills jsonb DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS streak_count integer DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS last_active_date date;
