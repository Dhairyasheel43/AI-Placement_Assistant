
-- Proctoring sessions table
CREATE TABLE public.proctoring_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  exam_type TEXT NOT NULL,
  exam_id TEXT,
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  webcam_enabled BOOLEAN DEFAULT false,
  face_detected BOOLEAN DEFAULT false,
  violation_count INTEGER DEFAULT 0,
  max_violations INTEGER DEFAULT 3,
  is_terminated BOOLEAN DEFAULT false,
  termination_reason TEXT,
  browser_info JSONB DEFAULT '{}'::jsonb
);

ALTER TABLE public.proctoring_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "proctoring_insert_own" ON public.proctoring_sessions FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "proctoring_select_own" ON public.proctoring_sessions FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "proctoring_update_own" ON public.proctoring_sessions FOR UPDATE TO authenticated USING (user_id = auth.uid());
CREATE POLICY "proctoring_select_admin" ON public.proctoring_sessions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Exam violations table
CREATE TABLE public.exam_violations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.proctoring_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  violation_type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'warning',
  description TEXT,
  screenshot_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.exam_violations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "violations_insert_own" ON public.exam_violations FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "violations_select_own" ON public.exam_violations FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "violations_select_admin" ON public.exam_violations FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
