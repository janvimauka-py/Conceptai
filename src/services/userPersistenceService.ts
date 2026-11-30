import {
  AIChatHistoryEntry,
  DailyChallengeStatus,
  QuizHistoryRecord,
  TwinSimulationRecord,
  UserLearningGoal,
  UserPreferences,
  UserProfile,
} from '../types/progress';
import { PuzzleAttemptRecord } from '../types/puzzles';

const ACCOUNTS_REGISTRY_KEY = 'conceptai_accounts_registry_v1';
const ACTIVE_LOCAL_SESSION_KEY = 'conceptai_active_local_user_id_v1';
const RETURNING_USER_FLAG_KEY = 'conceptai_returning_user_v1';
const USER_KEY_PREFIX = 'conceptai_user_';

export function hasReturningUserHistory(): boolean {
  try {
    return localStorage.getItem(RETURNING_USER_FLAG_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markReturningUser(): void {
  try {
    localStorage.setItem(RETURNING_USER_FLAG_KEY, 'true');
  } catch {
    // Ignore storage unavailability
  }
}

export function clearReturningUserFlag(): void {
  try {
    localStorage.removeItem(RETURNING_USER_FLAG_KEY);
  } catch {
    // Ignore
  }
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  notificationsEnabled: true,
  soundEffects: true,
  autoSaveEnabled: true,
  reducedMotion: false,
};

export interface StoredLocalAccount {
  id: string;
  email: string;
  passwordHash: string;
  profile: UserProfile;
  createdAt: string;
  updatedAt: string;
}

function simpleHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage quota exceeded or unavailable
  }
}

function userKey(userId: string, suffix: string): string {
  const safeId = (userId || 'guest-student-01').replace(/[^a-zA-Z0-9_-]/g, '_');
  return `${USER_KEY_PREFIX}${safeId}_${suffix}`;
}

// ----------------------------------------------------------------------------
// Account Registry (Per-User Private Persistent Auth & Profile Store)
// ----------------------------------------------------------------------------
export function getLocalAccountsRegistry(): Record<string, StoredLocalAccount> {
  return readJson<Record<string, StoredLocalAccount>>(ACCOUNTS_REGISTRY_KEY, {});
}

export function saveLocalAccountProfile(profile: UserProfile): void {
  const reg = getLocalAccountsRegistry();
  const normalizedEmail = profile.email.trim().toLowerCase();
  const existing = reg[normalizedEmail];
  if (existing) {
    reg[normalizedEmail] = {
      ...existing,
      profile: { ...existing.profile, ...profile, isGuest: false },
      updatedAt: new Date().toISOString(),
    };
    writeJson(ACCOUNTS_REGISTRY_KEY, reg);
  }
  writeJson(userKey(profile.id, 'profile'), profile);
}

export function registerLocalAccount(params: {
  email: string;
  password?: string;
  displayName?: string;
  phone?: string;
  avatarUrl?: string;
}): { profile?: UserProfile; error?: string } {
  const normalizedEmail = params.email.trim().toLowerCase();
  if (!normalizedEmail) return { error: 'Email is required.' };
  const reg = getLocalAccountsRegistry();
  if (reg[normalizedEmail]) {
    return { error: 'An account with this email already exists. Please Sign In.' };
  }

  const uid = `user_${simpleHash(normalizedEmail)}_${Date.now().toString(36)}`;
  const profile: UserProfile = {
    id: uid,
    email: params.email.trim(),
    displayName: params.displayName?.trim() || params.email.split('@')[0] || 'Explorer',
    phone: params.phone || '',
    avatarUrl: params.avatarUrl || '',
    preferredStyle: 'cartoon',
    preferredLevel: 'simple',
    preferences: { ...DEFAULT_USER_PREFERENCES },
    isGuest: false,
  };

  reg[normalizedEmail] = {
    id: uid,
    email: normalizedEmail,
    passwordHash: simpleHash(params.password || 'conceptai-default'),
    profile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  writeJson(ACCOUNTS_REGISTRY_KEY, reg);
  writeJson(userKey(uid, 'profile'), profile);
  localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, normalizedEmail);
  markReturningUser();
  return { profile };
}

export function loginLocalAccount(
  email: string,
  password?: string
): { profile?: UserProfile; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) return { error: 'Email is required.' };
  if (!password) return { error: 'Password is required.' };
  const reg = getLocalAccountsRegistry();
  const existing = reg[normalizedEmail];

  if (!existing) {
    return { error: 'No account found for this email. Please create an account via Sign Up.' };
  }

  if (existing.passwordHash !== simpleHash(password)) {
    return { error: 'Incorrect password. Please try again.' };
  }

  // Restore saved profile details cleanly
  const savedProfile = readJson<UserProfile>(userKey(existing.id, 'profile'), existing.profile);
  const restored: UserProfile = {
    ...existing.profile,
    ...savedProfile,
    id: existing.id,
    isGuest: false,
  };
  localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, normalizedEmail);
  markReturningUser();
  return { profile: restored };
}

export function getActiveLocalSessionProfile(): UserProfile | null {
  const email = localStorage.getItem(ACTIVE_LOCAL_SESSION_KEY);
  if (!email) return null;
  const reg = getLocalAccountsRegistry();
  const account = reg[email];
  if (!account) return null;
  const savedProfile = readJson<UserProfile>(userKey(account.id, 'profile'), account.profile);
  return { ...account.profile, ...savedProfile, id: account.id, isGuest: false };
}

export function clearActiveSessionOnly(): void {
  // Clears session pointer ONLY — preserves all user data in storage!
  localStorage.removeItem(ACTIVE_LOCAL_SESSION_KEY);
  localStorage.removeItem('conceptai_user_session');
}

// ----------------------------------------------------------------------------
// Per-User Scoped Learning, Logic Arena, 3D Labs & AI Chat Persistence
// ----------------------------------------------------------------------------
export function getUserAttempts(userId: string): PuzzleAttemptRecord[] {
  const list = readJson<PuzzleAttemptRecord[]>(userKey(userId, 'attempts'), []);
  // Backwards compatibility: migrate legacy guest attempts only into guest profile if empty
  if (list.length === 0 && userId === 'guest-student-01') {
    const legacy = readJson<PuzzleAttemptRecord[]>('conceptai_guest_attempts', []);
    if (legacy.length > 0) return legacy;
  }
  return list;
}

export function saveUserAttempt(userId: string, attempt: PuzzleAttemptRecord): void {
  const list = getUserAttempts(userId);
  list.unshift(attempt);
  writeJson(userKey(userId, 'attempts'), list);
}

export function setUserAttemptsCache(userId: string, attempts: PuzzleAttemptRecord[]): void {
  writeJson(userKey(userId, 'attempts'), attempts);
}

export function getUserCompletedQuestionIds(userId: string): string[] {
  return readJson<string[]>(userKey(userId, 'completed_qids'), []);
}

export function saveUserCompletedQuestionId(userId: string, qid: string): void {
  const ids = getUserCompletedQuestionIds(userId);
  if (!ids.includes(qid)) {
    ids.push(qid);
    writeJson(userKey(userId, 'completed_qids'), ids);
  }
}

export function getUserQuizHistory(userId: string): QuizHistoryRecord[] {
  return readJson<QuizHistoryRecord[]>(userKey(userId, 'quiz_history'), []);
}

export function saveUserQuizHistory(userId: string, record: QuizHistoryRecord): void {
  const list = getUserQuizHistory(userId);
  list.unshift(record);
  writeJson(userKey(userId, 'quiz_history'), list);
}

export function getUserTwinSimulations(userId: string): TwinSimulationRecord[] {
  return readJson<TwinSimulationRecord[]>(userKey(userId, 'twin_simulations'), []);
}

export function saveUserTwinSimulation(userId: string, record: TwinSimulationRecord): void {
  const list = getUserTwinSimulations(userId);
  list.unshift(record);
  writeJson(userKey(userId, 'twin_simulations'), list.slice(0, 80));
}

export function setUserTwinSimulationsCache(userId: string, sims: TwinSimulationRecord[]): void {
  writeJson(userKey(userId, 'twin_simulations'), sims.slice(0, 80));
}

export function getUserGoals(userId: string): UserLearningGoal {
  return readJson<UserLearningGoal>(userKey(userId, 'goals'), {
    logicalQuestionsTarget: 5,
    technicalConceptsTarget: 3,
    interactiveLessonsTarget: 1,
    reviewMistakesTarget: 1,
  });
}

export function saveUserGoals(userId: string, goals: UserLearningGoal): void {
  writeJson(userKey(userId, 'goals'), goals);
}

export function getUserDailyStatus(userId: string, dateStr: string): DailyChallengeStatus {
  return readJson<DailyChallengeStatus>(userKey(userId, `daily_${dateStr}`), {
    date: dateStr,
    logicalPuzzleCompleted: false,
    technicalConceptCompleted: false,
    mathChallengeCompleted: false,
  });
}

export function saveUserDailyStatus(userId: string, status: DailyChallengeStatus): void {
  writeJson(userKey(userId, `daily_${status.date}`), status);
}

export function getUserAIChatHistory(userId: string): AIChatHistoryEntry[] {
  return readJson<AIChatHistoryEntry[]>(userKey(userId, 'ai_chats'), []);
}

export function saveUserAIChatEntry(userId: string, entry: AIChatHistoryEntry): void {
  const list = getUserAIChatHistory(userId);
  list.unshift(entry);
  writeJson(userKey(userId, 'ai_chats'), list.slice(0, 100));
}

export function setUserAIChatHistoryCache(userId: string, chats: AIChatHistoryEntry[]): void {
  writeJson(userKey(userId, 'ai_chats'), chats.slice(0, 100));
}

export function getUserProfileCache(userId: string): Partial<UserProfile> | null {
  return readJson<Partial<UserProfile> | null>(userKey(userId, 'profile'), null);
}

export function setUserQuizHistoryCache(userId: string, quizzes: QuizHistoryRecord[]): void {
  writeJson(userKey(userId, 'quiz_history'), quizzes.slice(0, 100));
}

export function setUserCompletedQuestionIdsCache(userId: string, ids: string[]): void {
  writeJson(userKey(userId, 'completed_qids'), ids);
}

export function getUserUnlockedAchievements(userId: string): string[] {
  return readJson<string[]>(userKey(userId, 'achievements'), []);
}

export function saveUserUnlockedAchievements(userId: string, ids: string[]): void {
  writeJson(userKey(userId, 'achievements'), Array.from(new Set(ids)));
}

export function setActiveLocalSessionEmail(email: string, profile: UserProfile): void {
  const normalized = email.trim().toLowerCase();
  const reg = getLocalAccountsRegistry();
  reg[normalized] = {
    id: profile.id,
    email: normalized,
    passwordHash: reg[normalized]?.passwordHash || 'server-vault',
    profile: { ...profile, isGuest: false },
    createdAt: reg[normalized]?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  writeJson(ACCOUNTS_REGISTRY_KEY, reg);
  writeJson(userKey(profile.id, 'profile'), { ...profile, isGuest: false });
  localStorage.setItem(ACTIVE_LOCAL_SESSION_KEY, normalized);
  markReturningUser();
}

export async function pushUserSnapshotToVault(userId: string): Promise<void> {
  if (!userId || userId === 'guest-student-01') return;
  try {
    const payload = {
      attempts: getUserAttempts(userId),
      quizHistory: getUserQuizHistory(userId),
      twinSimulations: getUserTwinSimulations(userId),
      aiChatHistory: getUserAIChatHistory(userId),
      goals: getUserGoals(userId),
      completedQuestionIds: getUserCompletedQuestionIds(userId),
      achievements: getUserUnlockedAchievements(userId),
    };
    await fetch(`/api/user-vault/data/${encodeURIComponent(userId)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Offline or backend unavailable — localStorage user store already holds full copy
  }
}

export async function pullUserSnapshotFromVault(userId: string): Promise<boolean> {
  if (!userId || userId === 'guest-student-01') return false;
  try {
    const res = await fetch(`/api/user-vault/data/${encodeURIComponent(userId)}`);
    if (!res.ok) return false;
    const json = await res.json();
    const d = json?.data;
    if (!d) return false;
    if (Array.isArray(d.attempts)) setUserAttemptsCache(userId, d.attempts);
    if (Array.isArray(d.quizHistory)) setUserQuizHistoryCache(userId, d.quizHistory);
    if (Array.isArray(d.twinSimulations)) setUserTwinSimulationsCache(userId, d.twinSimulations);
    if (Array.isArray(d.aiChatHistory)) setUserAIChatHistoryCache(userId, d.aiChatHistory);
    if (d.goals) saveUserGoals(userId, d.goals);
    if (Array.isArray(d.completedQuestionIds)) setUserCompletedQuestionIdsCache(userId, d.completedQuestionIds);
    if (Array.isArray(d.achievements)) saveUserUnlockedAchievements(userId, d.achievements);
    if (json.profile) writeJson(userKey(userId, 'profile'), json.profile);
    return true;
  } catch {
    return false;
  }
}

// Delete ALL data belonging to a specific userId (leaving all other users intact)
export function deleteAllDataForUser(userId: string, email?: string): void {
  const prefix = `${USER_KEY_PREFIX}${(userId || '').replace(/[^a-zA-Z0-9_-]/g, '_')}_`;
  const keysToDelete: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(prefix)) keysToDelete.push(k);
  }
  keysToDelete.forEach((k) => localStorage.removeItem(k));

  if (email) {
    const normalized = email.trim().toLowerCase();
    const reg = getLocalAccountsRegistry();
    if (reg[normalized]) {
      delete reg[normalized];
      writeJson(ACCOUNTS_REGISTRY_KEY, reg);
    }
    if (localStorage.getItem(ACTIVE_LOCAL_SESSION_KEY) === normalized) {
      clearActiveSessionOnly();
    }
    if (Object.keys(reg).length === 0) {
      clearReturningUserFlag();
    }
  }
}
