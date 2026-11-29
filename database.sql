-- =========================================================================
-- ConceptAI — Supabase Database Migration & Row Level Security (RLS) Schema
-- =========================================================================

-- 1. Profiles Table linked to Supabase auth.users
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  preferred_style TEXT DEFAULT 'cartoon',
  preferred_level TEXT DEFAULT 'simple',
  streak_count INTEGER DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Saved Explanations & 3D Storyboards
CREATE TABLE IF NOT EXISTS public.saved_explanations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  topic_title TEXT NOT NULL,
  category TEXT NOT NULL,
  question_prompt TEXT NOT NULL,
  storyboard_data JSONB NOT NULL,
  style TEXT NOT NULL,
  level TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Logic Arena Puzzle Attempts & Reasoning Logs
CREATE TABLE IF NOT EXISTS public.puzzle_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  puzzle_id TEXT NOT NULL,
  puzzle_category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  solving_time_seconds INTEGER NOT NULL,
  moves_count INTEGER DEFAULT 0,
  hints_used INTEGER DEFAULT 0,
  mistake_details JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Daily Challenge Records
CREATE TABLE IF NOT EXISTS public.daily_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  challenge_date DATE NOT NULL,
  logical_puzzle_completed BOOLEAN DEFAULT FALSE,
  technical_concept_completed BOOLEAN DEFAULT FALSE,
  math_challenge_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, challenge_date)
);

-- 5. Personalized Learning Goals
CREATE TABLE IF NOT EXISTS public.user_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  logical_target INTEGER DEFAULT 5,
  technical_target INTEGER DEFAULT 3,
  lessons_target INTEGER DEFAULT 1,
  review_mistakes_target INTEGER DEFAULT 1,
  active_date DATE NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, active_date)
);

-- =========================================================================
-- Enable Row Level Security (RLS) on all tables
-- =========================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_explanations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.puzzle_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_goals ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- Row Level Security (RLS) Policies: Users access only their own data
-- =========================================================================
CREATE POLICY "Users can view and manage their own profile" 
ON public.profiles FOR ALL USING (auth.uid() = id);

CREATE POLICY "Users can manage their saved explanations" 
ON public.saved_explanations FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage puzzle attempts" 
ON public.puzzle_attempts FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage daily challenges" 
ON public.daily_challenges FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage user goals" 
ON public.user_goals FOR ALL USING (auth.uid() = user_id);

-- 6. Digital Twin Simulation Experiments & Engineering Solution Records
CREATE TABLE IF NOT EXISTS public.twin_simulations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL,
  environment_id TEXT NOT NULL,
  environment_name TEXT NOT NULL,
  event_id TEXT NOT NULL,
  solutions_applied JSONB DEFAULT '[]'::jsonb,
  severity TEXT NOT NULL,
  summary_note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.twin_simulations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their twin simulations"
ON public.twin_simulations FOR ALL USING (auth.uid() = user_id);
