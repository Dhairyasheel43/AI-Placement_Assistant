
# AI Placement Operating System — Production Build Plan

## Phase 1: Database Foundation & Dynamic Branch System
- **Migration**: Create tables for `branches`, `specializations`, `aptitude_tests`, `aptitude_results`, `technical_scores`, `interview_sessions`, `interview_feedback`, `readiness_scores`, `skill_gaps`, `job_listings`, `job_matches`, `daily_practice_plans`, `resume_scores`
- **Seed data**: Populate branches (Engineering, MBA, Commerce, Pharmacy, Arts, Science) with specializations and test configurations
- **Dynamic config**: All branch/specialization data is DB-driven — no hardcoding

## Phase 2: Design System Overhaul
- New professional Green + Blue theme with glassmorphism
- Soft shadows, smooth Framer Motion animations
- Radar charts, pie charts, bar charts via Recharts
- Premium SaaS look with clean typography

## Phase 3: Aptitude Screening Module (Separate from interviews)
- Quantitative, Logical, Verbal sections
- Timer-based adaptive tests
- Percentile calculation + cutoff filtering
- Result: Eligible/Not Eligible + Aptitude Score

## Phase 4: Technical Evaluation System
- Branch-specific test loading from DB
- MCQ + subjective + coding question types
- AI evaluation via Edge Function (Lovable AI)
- Output: Technical Score + topic-wise weakness report

## Phase 5: AI Interview Engine
- **Technical Interview**: Adaptive questioning with context-aware follow-ups via AI chat
- **HR Interview**: Behavioral + situational questions
- AI evaluation: Confidence, Communication, Technical Accuracy, Sentiment
- Interview replay with AI feedback on mistakes + improved answers

## Phase 6: Placement Readiness Engine
- Weighted final score: Aptitude (25%) + Technical (40%) + Tech Interview (20%) + HR Interview (15%)
- Placement Ready / Not Ready classification
- Placement Probability % + Skill Gap Report
- Skill radar chart visualization

## Phase 7: AI Career Copilot & Smart Features
- Chat-based AI mentor (streaming via Edge Function)
- Daily AI practice plan with streak system
- Skill Gap Analyzer comparing user vs industry requirements
- Competitive benchmarking with percentile rankings

## Phase 8: Resume Intelligence & Job Matching
- ATS-friendly resume builder with AI suggestions
- Resume scoring system
- Smart job matching based on skills, scores, resume
- Auto-shortlisting engine for companies

## Phase 9: Role-Specific Dashboards
- **Student**: Readiness score, aptitude status, technical performance, interview analytics, skill radar, streaks & badges
- **Admin**: Branch-wise analytics, performance insights, user management
- **Company**: Candidate filtering, ranking system, shortlisting pipeline

## Phase 10: Placement Simulation Mode
- Full mock hiring pipeline: Aptitude → Technical → Interview
- Final result: Selected/Rejected with comprehensive report
