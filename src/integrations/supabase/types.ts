export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      answers: {
        Row: {
          ai_feedback: string | null
          attempt_id: string
          created_at: string
          id: string
          is_correct: boolean | null
          question_id: string
          student_answer: string | null
        }
        Insert: {
          ai_feedback?: string | null
          attempt_id: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          question_id: string
          student_answer?: string | null
        }
        Update: {
          ai_feedback?: string | null
          attempt_id?: string
          created_at?: string
          id?: string
          is_correct?: boolean | null
          question_id?: string
          student_answer?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "answers_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "test_attempts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "questions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "safe_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      aptitude_results: {
        Row: {
          attempt_number: number | null
          branch_id: string | null
          created_at: string
          cutoff_score: number | null
          id: string
          is_eligible: boolean | null
          logical_score: number | null
          max_score: number | null
          percentile: number | null
          quantitative_score: number | null
          time_taken_seconds: number | null
          total_score: number | null
          user_id: string
          verbal_score: number | null
        }
        Insert: {
          attempt_number?: number | null
          branch_id?: string | null
          created_at?: string
          cutoff_score?: number | null
          id?: string
          is_eligible?: boolean | null
          logical_score?: number | null
          max_score?: number | null
          percentile?: number | null
          quantitative_score?: number | null
          time_taken_seconds?: number | null
          total_score?: number | null
          user_id: string
          verbal_score?: number | null
        }
        Update: {
          attempt_number?: number | null
          branch_id?: string | null
          created_at?: string
          cutoff_score?: number | null
          id?: string
          is_eligible?: boolean | null
          logical_score?: number | null
          max_score?: number | null
          percentile?: number | null
          quantitative_score?: number | null
          time_taken_seconds?: number | null
          total_score?: number | null
          user_id?: string
          verbal_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "aptitude_results_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      badges: {
        Row: {
          criteria: Json | null
          description: string | null
          icon: string | null
          id: string
          name: string
        }
        Insert: {
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          name: string
        }
        Update: {
          criteria?: Json | null
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      branch_test_config: {
        Row: {
          branch_id: string
          created_at: string
          duration_minutes: number | null
          id: string
          question_count: number | null
          subcategories: Json | null
          test_category: string
        }
        Insert: {
          branch_id: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          question_count?: number | null
          subcategories?: Json | null
          test_category: string
        }
        Update: {
          branch_id?: string
          created_at?: string
          duration_minutes?: number | null
          id?: string
          question_count?: number | null
          subcategories?: Json | null
          test_category?: string
        }
        Relationships: [
          {
            foreignKeyName: "branch_test_config_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      branches: {
        Row: {
          color: string | null
          created_at: string
          description: string | null
          icon: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          color?: string | null
          created_at?: string
          description?: string | null
          icon?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: []
      }
      daily_practice_plans: {
        Row: {
          branch_id: string | null
          completed_count: number | null
          created_at: string
          id: string
          plan_date: string
          streak_days: number | null
          tasks: Json | null
          total_count: number | null
          user_id: string
        }
        Insert: {
          branch_id?: string | null
          completed_count?: number | null
          created_at?: string
          id?: string
          plan_date?: string
          streak_days?: number | null
          tasks?: Json | null
          total_count?: number | null
          user_id: string
        }
        Update: {
          branch_id?: string | null
          completed_count?: number | null
          created_at?: string
          id?: string
          plan_date?: string
          streak_days?: number | null
          tasks?: Json | null
          total_count?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_practice_plans_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      exam_violations: {
        Row: {
          created_at: string
          description: string | null
          id: string
          screenshot_url: string | null
          session_id: string
          severity: string
          user_id: string
          violation_type: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          screenshot_url?: string | null
          session_id: string
          severity?: string
          user_id: string
          violation_type: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          screenshot_url?: string | null
          session_id?: string
          severity?: string
          user_id?: string
          violation_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "exam_violations_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "proctoring_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      internships: {
        Row: {
          application_count: number | null
          certificate_provided: boolean | null
          company_id: string
          company_name: string
          created_at: string
          deadline: string | null
          description: string | null
          duration_weeks: number | null
          id: string
          internship_type: string
          is_active: boolean | null
          is_remote: boolean | null
          location: string | null
          max_applicants: number | null
          required_branches: Json | null
          required_skills: Json | null
          stipend: string | null
          title: string
        }
        Insert: {
          application_count?: number | null
          certificate_provided?: boolean | null
          company_id: string
          company_name: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          duration_weeks?: number | null
          id?: string
          internship_type?: string
          is_active?: boolean | null
          is_remote?: boolean | null
          location?: string | null
          max_applicants?: number | null
          required_branches?: Json | null
          required_skills?: Json | null
          stipend?: string | null
          title: string
        }
        Update: {
          application_count?: number | null
          certificate_provided?: boolean | null
          company_id?: string
          company_name?: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          duration_weeks?: number | null
          id?: string
          internship_type?: string
          is_active?: boolean | null
          is_remote?: boolean | null
          location?: string | null
          max_applicants?: number | null
          required_branches?: Json | null
          required_skills?: Json | null
          stipend?: string | null
          title?: string
        }
        Relationships: []
      }
      interview_feedback: {
        Row: {
          communication_score: number | null
          confidence_score: number | null
          created_at: string
          detailed_feedback: string | null
          id: string
          improvements: Json | null
          overall_score: number | null
          sentiment_score: number | null
          session_id: string
          strengths: Json | null
          technical_accuracy: number | null
          user_id: string
        }
        Insert: {
          communication_score?: number | null
          confidence_score?: number | null
          created_at?: string
          detailed_feedback?: string | null
          id?: string
          improvements?: Json | null
          overall_score?: number | null
          sentiment_score?: number | null
          session_id: string
          strengths?: Json | null
          technical_accuracy?: number | null
          user_id: string
        }
        Update: {
          communication_score?: number | null
          confidence_score?: number | null
          created_at?: string
          detailed_feedback?: string | null
          id?: string
          improvements?: Json | null
          overall_score?: number | null
          sentiment_score?: number | null
          session_id?: string
          strengths?: Json | null
          technical_accuracy?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_feedback_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "interview_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      interview_sessions: {
        Row: {
          branch_id: string | null
          completed_at: string | null
          duration_seconds: number | null
          id: string
          interview_type: string
          started_at: string
          status: string | null
          transcript: Json | null
          user_id: string
        }
        Insert: {
          branch_id?: string | null
          completed_at?: string | null
          duration_seconds?: number | null
          id?: string
          interview_type: string
          started_at?: string
          status?: string | null
          transcript?: Json | null
          user_id: string
        }
        Update: {
          branch_id?: string | null
          completed_at?: string | null
          duration_seconds?: number | null
          id?: string
          interview_type?: string
          started_at?: string
          status?: string | null
          transcript?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "interview_sessions_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      job_applications: {
        Row: {
          applied_at: string
          cover_note: string | null
          id: string
          internship_id: string | null
          job_id: string | null
          match_score: number | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          applied_at?: string
          cover_note?: string | null
          id?: string
          internship_id?: string | null
          job_id?: string | null
          match_score?: number | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          applied_at?: string
          cover_note?: string | null
          id?: string
          internship_id?: string | null
          job_id?: string | null
          match_score?: number | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_applications_internship_id_fkey"
            columns: ["internship_id"]
            isOneToOne: false
            referencedRelation: "internships"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "job_applications_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      job_listings: {
        Row: {
          company_id: string
          company_name: string
          created_at: string
          deadline: string | null
          description: string | null
          id: string
          is_active: boolean | null
          job_type: string | null
          location: string | null
          min_aptitude_score: number | null
          min_readiness_score: number | null
          required_branches: Json | null
          required_skills: Json | null
          salary_range: string | null
          title: string
        }
        Insert: {
          company_id: string
          company_name: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string | null
          location?: string | null
          min_aptitude_score?: number | null
          min_readiness_score?: number | null
          required_branches?: Json | null
          required_skills?: Json | null
          salary_range?: string | null
          title: string
        }
        Update: {
          company_id?: string
          company_name?: string
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          is_active?: boolean | null
          job_type?: string | null
          location?: string | null
          min_aptitude_score?: number | null
          min_readiness_score?: number | null
          required_branches?: Json | null
          required_skills?: Json | null
          salary_range?: string | null
          title?: string
        }
        Relationships: []
      }
      job_matches: {
        Row: {
          created_at: string
          id: string
          job_id: string
          match_reasons: Json | null
          match_score: number | null
          status: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          job_id: string
          match_reasons?: Json | null
          match_score?: number | null
          status?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          job_id?: string
          match_reasons?: Json | null
          match_score?: number | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "job_matches_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      proctoring_sessions: {
        Row: {
          browser_info: Json | null
          ended_at: string | null
          exam_id: string | null
          exam_type: string
          face_detected: boolean | null
          id: string
          is_terminated: boolean | null
          max_violations: number | null
          started_at: string
          termination_reason: string | null
          user_id: string
          violation_count: number | null
          webcam_enabled: boolean | null
        }
        Insert: {
          browser_info?: Json | null
          ended_at?: string | null
          exam_id?: string | null
          exam_type: string
          face_detected?: boolean | null
          id?: string
          is_terminated?: boolean | null
          max_violations?: number | null
          started_at?: string
          termination_reason?: string | null
          user_id: string
          violation_count?: number | null
          webcam_enabled?: boolean | null
        }
        Update: {
          browser_info?: Json | null
          ended_at?: string | null
          exam_id?: string | null
          exam_type?: string
          face_detected?: boolean | null
          id?: string
          is_terminated?: boolean | null
          max_violations?: number | null
          started_at?: string
          termination_reason?: string | null
          user_id?: string
          violation_count?: number | null
          webcam_enabled?: boolean | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          branch_id: string | null
          created_at: string
          full_name: string | null
          id: string
          last_active_date: string | null
          skills: Json | null
          specialization_id: string | null
          streak_count: number | null
          stream: string | null
          total_xp: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          branch_id?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          last_active_date?: string | null
          skills?: Json | null
          specialization_id?: string | null
          streak_count?: number | null
          stream?: string | null
          total_xp?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          branch_id?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          last_active_date?: string | null
          skills?: Json | null
          specialization_id?: string | null
          streak_count?: number | null
          stream?: string | null
          total_xp?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "profiles_specialization_id_fkey"
            columns: ["specialization_id"]
            isOneToOne: false
            referencedRelation: "specializations"
            referencedColumns: ["id"]
          },
        ]
      }
      questions: {
        Row: {
          correct_answer: string | null
          id: string
          options: Json | null
          points: number
          question_text: string
          test_id: string
          type: string
        }
        Insert: {
          correct_answer?: string | null
          id?: string
          options?: Json | null
          points?: number
          question_text: string
          test_id: string
          type: string
        }
        Update: {
          correct_answer?: string | null
          id?: string
          options?: Json | null
          points?: number
          question_text?: string
          test_id?: string
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      readiness_scores: {
        Row: {
          aptitude_score: number | null
          branch_id: string | null
          created_at: string
          final_score: number | null
          hr_interview_score: number | null
          id: string
          is_ready: boolean | null
          placement_probability: number | null
          skill_gap_summary: string | null
          tech_interview_score: number | null
          technical_score: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          aptitude_score?: number | null
          branch_id?: string | null
          created_at?: string
          final_score?: number | null
          hr_interview_score?: number | null
          id?: string
          is_ready?: boolean | null
          placement_probability?: number | null
          skill_gap_summary?: string | null
          tech_interview_score?: number | null
          technical_score?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          aptitude_score?: number | null
          branch_id?: string | null
          created_at?: string
          final_score?: number | null
          hr_interview_score?: number | null
          id?: string
          is_ready?: boolean | null
          placement_probability?: number | null
          skill_gap_summary?: string | null
          tech_interview_score?: number | null
          technical_score?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "readiness_scores_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      resume_data: {
        Row: {
          ai_suggestions: Json | null
          ats_score: number | null
          certifications: Json | null
          created_at: string
          education: Json | null
          experience: Json | null
          id: string
          personal_info: Json | null
          projects: Json | null
          skills: Json | null
          template: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          ai_suggestions?: Json | null
          ats_score?: number | null
          certifications?: Json | null
          created_at?: string
          education?: Json | null
          experience?: Json | null
          id?: string
          personal_info?: Json | null
          projects?: Json | null
          skills?: Json | null
          template?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_suggestions?: Json | null
          ats_score?: number | null
          certifications?: Json | null
          created_at?: string
          education?: Json | null
          experience?: Json | null
          id?: string
          personal_info?: Json | null
          projects?: Json | null
          skills?: Json | null
          template?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      shortlists: {
        Row: {
          company_id: string
          created_at: string
          id: string
          job_id: string | null
          notes: string | null
          status: string | null
          user_id: string
        }
        Insert: {
          company_id: string
          created_at?: string
          id?: string
          job_id?: string | null
          notes?: string | null
          status?: string | null
          user_id: string
        }
        Update: {
          company_id?: string
          created_at?: string
          id?: string
          job_id?: string | null
          notes?: string | null
          status?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "shortlists_job_id_fkey"
            columns: ["job_id"]
            isOneToOne: false
            referencedRelation: "job_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      skill_gaps: {
        Row: {
          branch_id: string | null
          created_at: string
          current_level: number | null
          gap_severity: string | null
          id: string
          learning_path: string | null
          recommended_resources: Json | null
          required_level: number | null
          skill_name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          branch_id?: string | null
          created_at?: string
          current_level?: number | null
          gap_severity?: string | null
          id?: string
          learning_path?: string | null
          recommended_resources?: Json | null
          required_level?: number | null
          skill_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          branch_id?: string | null
          created_at?: string
          current_level?: number | null
          gap_severity?: string | null
          id?: string
          learning_path?: string | null
          recommended_resources?: Json | null
          required_level?: number | null
          skill_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_gaps_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      specializations: {
        Row: {
          branch_id: string
          created_at: string
          description: string | null
          id: string
          is_active: boolean | null
          name: string
        }
        Insert: {
          branch_id: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name: string
        }
        Update: {
          branch_id?: string
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
        }
        Relationships: [
          {
            foreignKeyName: "specializations_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      streams: {
        Row: {
          description: string | null
          icon: string | null
          id: string
          name: string
        }
        Insert: {
          description?: string | null
          icon?: string | null
          id?: string
          name: string
        }
        Update: {
          description?: string | null
          icon?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      technical_scores: {
        Row: {
          attempt_number: number | null
          branch_id: string | null
          created_at: string
          id: string
          max_score: number | null
          percentile: number | null
          specialization_id: string | null
          strengths: Json | null
          time_taken_seconds: number | null
          topic_breakdown: Json | null
          total_score: number | null
          user_id: string
          weaknesses: Json | null
        }
        Insert: {
          attempt_number?: number | null
          branch_id?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          percentile?: number | null
          specialization_id?: string | null
          strengths?: Json | null
          time_taken_seconds?: number | null
          topic_breakdown?: Json | null
          total_score?: number | null
          user_id: string
          weaknesses?: Json | null
        }
        Update: {
          attempt_number?: number | null
          branch_id?: string | null
          created_at?: string
          id?: string
          max_score?: number | null
          percentile?: number | null
          specialization_id?: string | null
          strengths?: Json | null
          time_taken_seconds?: number | null
          topic_breakdown?: Json | null
          total_score?: number | null
          user_id?: string
          weaknesses?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "technical_scores_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "technical_scores_specialization_id_fkey"
            columns: ["specialization_id"]
            isOneToOne: false
            referencedRelation: "specializations"
            referencedColumns: ["id"]
          },
        ]
      }
      test_attempts: {
        Row: {
          completed_at: string | null
          difficulty_used: number | null
          id: string
          score: number | null
          started_at: string
          student_id: string
          test_id: string | null
          total_points: number | null
        }
        Insert: {
          completed_at?: string | null
          difficulty_used?: number | null
          id?: string
          score?: number | null
          started_at?: string
          student_id: string
          test_id?: string | null
          total_points?: number | null
        }
        Update: {
          completed_at?: string | null
          difficulty_used?: number | null
          id?: string
          score?: number | null
          started_at?: string
          student_id?: string
          test_id?: string | null
          total_points?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "test_attempts_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
      tests: {
        Row: {
          category: string
          created_at: string
          difficulty_level: number
          duration_minutes: number
          id: string
          stream_id: string | null
          title: string
        }
        Insert: {
          category: string
          created_at?: string
          difficulty_level?: number
          duration_minutes?: number
          id?: string
          stream_id?: string | null
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          difficulty_level?: number
          duration_minutes?: number
          id?: string
          stream_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tests_stream_id_fkey"
            columns: ["stream_id"]
            isOneToOne: false
            referencedRelation: "streams"
            referencedColumns: ["id"]
          },
        ]
      }
      user_badges: {
        Row: {
          badge_id: string
          earned_at: string
          id: string
          user_id: string
        }
        Insert: {
          badge_id: string
          earned_at?: string
          id?: string
          user_id: string
        }
        Update: {
          badge_id?: string
          earned_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_badges_badge_id_fkey"
            columns: ["badge_id"]
            isOneToOne: false
            referencedRelation: "badges"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      xp_events: {
        Row: {
          created_at: string
          description: string | null
          event_type: string
          id: string
          user_id: string
          xp_amount: number
        }
        Insert: {
          created_at?: string
          description?: string | null
          event_type: string
          id?: string
          user_id: string
          xp_amount?: number
        }
        Update: {
          created_at?: string
          description?: string | null
          event_type?: string
          id?: string
          user_id?: string
          xp_amount?: number
        }
        Relationships: []
      }
    }
    Views: {
      leaderboard_view: {
        Row: {
          avatar_url: string | null
          branch_id: string | null
          branch_name: string | null
          full_name: string | null
          streak_count: number | null
          total_xp: number | null
          user_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "profiles_branch_id_fkey"
            columns: ["branch_id"]
            isOneToOne: false
            referencedRelation: "branches"
            referencedColumns: ["id"]
          },
        ]
      }
      safe_questions: {
        Row: {
          id: string | null
          options: Json | null
          points: number | null
          question_text: string | null
          test_id: string | null
          type: string | null
        }
        Insert: {
          id?: string | null
          options?: Json | null
          points?: number | null
          question_text?: string | null
          test_id?: string | null
          type?: string | null
        }
        Update: {
          id?: string | null
          options?: Json | null
          points?: number | null
          question_text?: string | null
          test_id?: string | null
          type?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "questions_test_id_fkey"
            columns: ["test_id"]
            isOneToOne: false
            referencedRelation: "tests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      check_answer: {
        Args: { _question_id: string; _student_answer: string }
        Returns: boolean
      }
      grant_xp: {
        Args: {
          _description?: string
          _event_type: string
          _user_id: string
          _xp_amount: number
        }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "student" | "admin" | "company"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "admin", "company"],
    },
  },
} as const
