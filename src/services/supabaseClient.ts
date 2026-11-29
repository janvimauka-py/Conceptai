import { createClient } from '@supabase/supabase-js';
import { UserProfile } from '../types/progress';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-supabase-url')
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Local storage fallback handlers for full guest functionality
const GUEST_PROFILE_KEY = 'conceptai_guest_profile';
const GUEST_ATTEMPTS_KEY = 'conceptai_guest_attempts';
const GUEST_SAVED_STORYBOARDS_KEY = 'conceptai_guest_saved_storyboards';
const GUEST_DAILY_CHALLENGES_KEY = 'conceptai_guest_daily_challenges';
const GUEST_GOALS_KEY = 'conceptai_guest_goals';
const GUEST_COMPLETED_QUESTIONS_KEY = 'conceptai_guest_completed_qids';
const GUEST_QUIZ_HISTORY_KEY = 'conceptai_guest_quiz_history';

export function getLocalCompletedQuestionIds(): string[] {
  const saved = localStorage.getItem(GUEST_COMPLETED_QUESTIONS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveLocalCompletedQuestionId(id: string) {
  const ids = getLocalCompletedQuestionIds();
  if (!ids.includes(id)) {
    ids.push(id);
    localStorage.setItem(GUEST_COMPLETED_QUESTIONS_KEY, JSON.stringify(ids));
  }
}

export function getLocalQuizHistory(): any[] {
  const saved = localStorage.getItem(GUEST_QUIZ_HISTORY_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveLocalQuizHistory(record: any) {
  const history = getLocalQuizHistory();
  history.unshift(record);
  localStorage.setItem(GUEST_QUIZ_HISTORY_KEY, JSON.stringify(history));
}

export function getLocalGuestProfile(): UserProfile {
  const saved = localStorage.getItem(GUEST_PROFILE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      // ignore
    }
  }
  const defaultProfile: UserProfile = {
    id: 'guest-student-01',
    email: 'learner@conceptai.app',
    displayName: 'Concept Explorer',
    preferredStyle: 'cartoon',
    preferredLevel: 'simple',
    isGuest: true,
  };
  localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(defaultProfile));
  return defaultProfile;
}

export function saveLocalGuestProfile(profile: Partial<UserProfile>): UserProfile {
  const current = getLocalGuestProfile();
  const updated = { ...current, ...profile };
  localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(updated));
  return updated;
}

export function getLocalGuestAttempts() {
  const saved = localStorage.getItem(GUEST_ATTEMPTS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveLocalGuestAttempt(attempt: any) {
  const attempts = getLocalGuestAttempts();
  attempts.unshift(attempt);
  localStorage.setItem(GUEST_ATTEMPTS_KEY, JSON.stringify(attempts));
}

export function getLocalGuestGoals() {
  const saved = localStorage.getItem(GUEST_GOALS_KEY);
  return saved ? JSON.parse(saved) : {
    logicalQuestionsTarget: 5,
    technicalConceptsTarget: 3,
    interactiveLessonsTarget: 1,
    reviewMistakesTarget: 1,
  };
}

export function saveLocalGuestGoals(goals: any) {
  localStorage.setItem(GUEST_GOALS_KEY, JSON.stringify(goals));
}

const GUEST_TWIN_SIMS_KEY = 'conceptai_guest_twin_simulations';

export function getLocalTwinSimulations(): any[] {
  const saved = localStorage.getItem(GUEST_TWIN_SIMS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function saveLocalTwinSimulation(record: any) {
  const list = getLocalTwinSimulations();
  list.unshift(record);
  localStorage.setItem(GUEST_TWIN_SIMS_KEY, JSON.stringify(list.slice(0, 50)));
}
