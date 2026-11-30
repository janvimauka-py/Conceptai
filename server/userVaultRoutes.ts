import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import type { Express } from 'express';

interface VaultAccount {
  id: string;
  email: string;
  salt: string;
  passwordHash: string;
  profile: Record<string, any>;
  data: {
    attempts: any[];
    quizHistory: any[];
    twinSimulations: any[];
    aiChatHistory: any[];
    goals: Record<string, any>;
    dailyChallenges: Record<string, any>;
    completedQuestionIds: string[];
    achievements: string[];
  };
  createdAt: string;
  updatedAt: string;
}

interface VaultStore {
  accountsByEmail: Record<string, VaultAccount>;
}

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const VAULT_FILE = path.join(DATA_DIR, 'user_vault.json');

function loadVault(): VaultStore {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(VAULT_FILE)) return { accountsByEmail: {} };
    const raw = fs.readFileSync(VAULT_FILE, 'utf-8');
    return JSON.parse(raw) as VaultStore;
  } catch {
    return { accountsByEmail: {} };
  }
}

function saveVault(vault: VaultStore): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(VAULT_FILE, JSON.stringify(vault, null, 2), 'utf-8');
  } catch (err) {
    console.warn('[UserVault] Failed saving disk vault:', err);
  }
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function findAccountByUid(vault: VaultStore, uid: string): VaultAccount | undefined {
  return Object.values(vault.accountsByEmail).find((a) => a.id === uid);
}

export function registerUserVaultRoutes(app: Express): void {
  app.post('/api/user-vault/register', (req, res) => {
    const { email, password = '', displayName, phone = '', avatarUrl = '' } = req.body || {};
    const normEmail = String(email || '').trim().toLowerCase();
    if (!normEmail || !normEmail.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }

    const vault = loadVault();
    if (vault.accountsByEmail[normEmail]) {
      return res.status(409).json({ error: 'An account with this email already exists. Please Sign In.' });
    }

    const uid = `u_${crypto.randomUUID()}`;
    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(String(password || 'conceptai-default'), salt);
    const profile = {
      id: uid,
      email: String(email).trim(),
      displayName: String(displayName || '').trim() || normEmail.split('@')[0] || 'Explorer',
      phone: String(phone || ''),
      avatarUrl: String(avatarUrl || ''),
      preferredStyle: 'cartoon',
      preferredLevel: 'simple',
      preferences: {
        notificationsEnabled: true,
        soundEffects: true,
        autoSaveEnabled: true,
        reducedMotion: false,
      },
      isGuest: false,
    };

    vault.accountsByEmail[normEmail] = {
      id: uid,
      email: normEmail,
      salt,
      passwordHash,
      profile,
      data: {
        attempts: [],
        quizHistory: [],
        twinSimulations: [],
        aiChatHistory: [],
        goals: {
          logicalQuestionsTarget: 5,
          technicalConceptsTarget: 3,
          interactiveLessonsTarget: 1,
          reviewMistakesTarget: 1,
        },
        dailyChallenges: {},
        completedQuestionIds: [],
        achievements: [],
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveVault(vault);
    return res.json({ profile });
  });

  app.post('/api/user-vault/login', (req, res) => {
    const { email, password = '' } = req.body || {};
    const normEmail = String(email || '').trim().toLowerCase();
    if (!normEmail || !String(password).trim()) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    const vault = loadVault();
    const acc = vault.accountsByEmail[normEmail];
    if (!acc) {
      return res.status(404).json({ error: 'No account found for this email. Please Sign Up first.' });
    }
    const candidate = hashPassword(String(password), acc.salt);
    if (candidate !== acc.passwordHash) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    return res.json({ profile: acc.profile, data: acc.data });
  });

  app.put('/api/user-vault/profile/:uid', (req, res) => {
    const { uid } = req.params;
    const vault = loadVault();
    const acc = findAccountByUid(vault, uid);
    if (!acc) {
      return res.status(404).json({ error: 'Account not found' });
    }
    acc.profile = { ...acc.profile, ...(req.body || {}), id: acc.id, isGuest: false };
    acc.updatedAt = new Date().toISOString();
    saveVault(vault);
    return res.json({ profile: acc.profile });
  });

  app.get('/api/user-vault/data/:uid', (req, res) => {
    const { uid } = req.params;
    const vault = loadVault();
    const acc = findAccountByUid(vault, uid);
    if (!acc) {
      return res.status(404).json({ error: 'Account not found' });
    }
    return res.json({ profile: acc.profile, data: acc.data });
  });

  app.post('/api/user-vault/data/:uid', (req, res) => {
    const { uid } = req.params;
    const payload = req.body || {};
    const vault = loadVault();
    const acc = findAccountByUid(vault, uid);
    if (!acc) {
      return res.status(404).json({ error: 'Account not found' });
    }
    acc.data = {
      attempts: Array.isArray(payload.attempts) ? payload.attempts : acc.data.attempts,
      quizHistory: Array.isArray(payload.quizHistory) ? payload.quizHistory : acc.data.quizHistory,
      twinSimulations: Array.isArray(payload.twinSimulations) ? payload.twinSimulations : acc.data.twinSimulations,
      aiChatHistory: Array.isArray(payload.aiChatHistory) ? payload.aiChatHistory : acc.data.aiChatHistory,
      goals: payload.goals || acc.data.goals,
      dailyChallenges: payload.dailyChallenges || acc.data.dailyChallenges,
      completedQuestionIds: Array.isArray(payload.completedQuestionIds)
        ? payload.completedQuestionIds
        : acc.data.completedQuestionIds,
      achievements: Array.isArray(payload.achievements) ? payload.achievements : acc.data.achievements,
    };
    acc.updatedAt = new Date().toISOString();
    saveVault(vault);
    return res.json({ saved: true, updatedAt: acc.updatedAt });
  });

  app.delete('/api/user-vault/account/:uid', (req, res) => {
    const { uid } = req.params;
    const vault = loadVault();
    const acc = findAccountByUid(vault, uid);
    if (!acc) {
      return res.json({ deleted: true });
    }
    delete vault.accountsByEmail[acc.email];
    saveVault(vault);
    return res.json({ deleted: true });
  });
}
