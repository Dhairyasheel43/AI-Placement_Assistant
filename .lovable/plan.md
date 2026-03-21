
# AI Placement Assistant — Phase 1 Plan

## Overview
Build a bold, vibrant SaaS platform starting with multi-stream AI mock tests, authentication with 3 roles (Student, Admin, Company), and role-specific dashboards — all backed by Lovable Cloud (Supabase).

## Pages & Navigation

### 1. Landing Page
- Hero section with gradient background, animated elements, bold CTA
- Feature highlights (mock tests, AI evaluation, career guidance)
- Stream showcase (Engineering, Commerce, MCA, BCA, BBA)
- Testimonials section, pricing tiers, footer

### 2. Auth (Login / Signup)
- Role selection during signup (Student, Admin, Company)
- Email-based auth with Lovable Cloud
- Redirect to role-specific dashboard after login

### 3. Student Dashboard
- Welcome banner with progress summary
- Stream selection (Engineering, Commerce, MCA, BCA, BBA)
- Recent test scores, performance chart (line/bar), ranking position
- Quick actions: Start Test, View Results, Resume Builder
- Badges & streak counter (gamification)

### 4. Mock Test Module
- Stream & category selection (Technical, Aptitude, HR)
- Timed test interface with question navigation sidebar
- Multiple question types (MCQ, short answer)
- AI evaluation via Lovable AI edge function — scores answers, provides feedback
- Adaptive difficulty: next test adjusts based on past performance scores
- Results page with detailed breakdown per question

### 5. Admin/College Dashboard
- Batch/stream analytics: average scores, pass rates, charts
- Student list with search/filter by stream
- Candidate readiness overview (top performers, at-risk students)
- Exportable reports

### 6. Company/MNC Dashboard  
- Browse candidate pool filtered by stream, score range, skills
- Candidate readiness cards with key metrics
- Shortlist and hiring pipeline view

## Database Schema (Supabase)
- **profiles** — linked to auth.users, stores name, role reference, stream, avatar
- **user_roles** — role enum (student, admin, company) per security guidelines
- **streams** — id, name, description
- **tests** — id, stream_id, category (technical/aptitude/hr), difficulty_level
- **questions** — id, test_id, question_text, type, options, correct_answer, points
- **test_attempts** — id, student_id, test_id, score, started_at, completed_at, difficulty_used
- **answers** — id, attempt_id, question_id, student_answer, is_correct, ai_feedback
- **badges** — id, name, description, icon, criteria

## AI Integration (Lovable AI via Edge Functions)
- **evaluate-answer**: Edge function that sends student answers to Lovable AI for scoring and feedback
- **adaptive-difficulty**: Logic that queries past attempt scores to select appropriate difficulty for next test

## Design System
- Bold gradients (purple → blue → teal)
- Vibrant accent colors for CTAs and badges
- Rounded cards with subtle shadows and hover animations
- Charts using recharts with colorful, branded palettes
- Mobile-responsive with bottom nav on small screens

## What's Deferred (Phase 2+)
- AI Voice Assistant (ElevenLabs integration)
- Resume Builder & ATS optimization
- Career path recommendations
- Peer learning forums
- LinkedIn/job portal integration
- Gamified competitions between colleges
