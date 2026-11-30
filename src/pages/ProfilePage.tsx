import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { useProgress } from '../context/ProgressContext';
import { VisualStyle, ExplanationLevel } from '../types/storyboard';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { DEFAULT_USER_PREFERENCES } from '../services/userPersistenceService';
import {
  User,
  ShieldCheck,
  CheckCircle2,
  Save,
  LogOut,
  Database,
  Phone,
  Camera,
  Trash2,
  AlertTriangle,
  Bot,
  Brain,
  Box,
  Bell,
} from 'lucide-react';

interface ProfilePageProps {
  onOpenAuth: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onOpenAuth }) => {
  const { user, isGuest, lastSavedAt, updateProfile, signOut, deleteAccount } = useAuth();
  const { visualStyle, setVisualStyle, explanationLevel, setExplanationLevel } = useLearning();
  const { analytics, twinSimulations, aiChatHistory } = useProgress();

  const [displayName, setDisplayName] = useState(user?.displayName || 'Explorer');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [preferences, setPreferences] = useState(
    user?.preferences || { ...DEFAULT_USER_PREFERENCES }
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync displayed form fields cleanly when user logs in, signs out, or refreshes
  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || 'Explorer');
      setPhone(user.phone || '');
      setAvatarUrl(user.avatarUrl || '');
      setPreferences(user.preferences || { ...DEFAULT_USER_PREFERENCES });
    }
  }, [user?.id, user?.email]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const nextAvatar = reader.result as string;
      setAvatarUrl(nextAvatar);
      void updateProfile({ avatarUrl: nextAvatar });
      setSavedNotice(true);
    };
    reader.readAsDataURL(file);
  };

  // Automatic save when name or phone changes cleanly
  const handleAutoSaveText = (nextName: string, nextPhone: string) => {
    setDisplayName(nextName);
    setPhone(nextPhone);
    void updateProfile({
      displayName: nextName,
      phone: nextPhone,
      preferredStyle: visualStyle,
      preferredLevel: explanationLevel,
      preferences,
    });
  };

  const handleTogglePref = (key: keyof typeof DEFAULT_USER_PREFERENCES) => {
    const updatedPrefs = { ...preferences, [key]: !preferences[key] };
    setPreferences(updatedPrefs);
    void updateProfile({ preferences: updatedPrefs });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName,
      phone,
      avatarUrl,
      preferredStyle: visualStyle,
      preferredLevel: explanationLevel,
      preferences,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleConfirmDeleteAccount = async () => {
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Please type DELETE in all caps to confirm permanent account removal.');
      return;
    }
    setDeleteError(null);
    const res = await deleteAccount();
    if (res.error) {
      setDeleteError(res.error);
      return;
    }
    setShowDeleteModal(false);
    setDeleteConfirmText('');
  };

  const styles: VisualStyle[] = ['cartoon', 'minimal', 'chalkboard', 'realistic'];
  const levels: ExplanationLevel[] = ['simple', 'detailed'];

  return (
    <div className="space-y-6 pb-12 max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="w-16 h-16 rounded-2xl object-cover border-2 border-conceptPrimary shadow-md"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-conceptPrimary/10 text-conceptPrimary flex items-center justify-center font-bold text-xl shadow-sm">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 p-1 rounded-full bg-conceptPrimary text-white shadow hover:bg-conceptPrimary-hover transition-colors"
                title="Change Profile Picture"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-extrabold text-conceptText">{displayName}</h1>
              <p className="text-xs text-conceptText-muted font-mono">{user?.email}</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                UID: {user?.id}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end space-y-1.5">
            <span
              className={`text-xs px-3 py-1 rounded-full font-bold inline-flex items-center space-x-1.5 ${
                isGuest
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-conceptSuccess-light text-conceptSuccess'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>
                {isGuest
                  ? 'Guest Session (Private Local Store)'
                  : isSupabaseConfigured
                  ? 'Supabase Cloud Authenticated'
                  : 'Authenticated User Account'}
              </span>
            </span>

            {lastSavedAt && (
              <span className="text-[10px] font-bold text-emerald-600">
                Auto-saved • {new Date(lastSavedAt).toLocaleTimeString()}
              </span>
            )}

            {isGuest && (
              <button
                type="button"
                onClick={onOpenAuth}
                className="text-xs font-bold text-conceptPrimary hover:underline"
              >
                Sign In / Create Account to Sync Privately
              </button>
            )}
          </div>
        </div>

        {/* Live Saved Records Snapshot */}
        <div className="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-100 text-center">
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <Brain className="w-4 h-4 text-blue-600 mx-auto mb-1" />
            <div className="text-lg font-black text-slate-900 font-mono">
              {analytics.totalCorrect} / {analytics.totalAttempted}
            </div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">Logic Arena Saved</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <Box className="w-4 h-4 text-indigo-600 mx-auto mb-1" />
            <div className="text-lg font-black text-slate-900 font-mono">{twinSimulations.length}</div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">3D Labs Sessions</div>
          </div>
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
            <Bot className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
            <div className="text-lg font-black text-slate-900 font-mono">{aiChatHistory.length}</div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">AI Chats Saved</div>
          </div>
        </div>
      </div>

      {/* Profile Form with Auto-Save */}
      <form onSubmit={handleSave} className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60 space-y-6">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h3 className="font-bold text-base text-conceptText">
            Personal Preferences &amp; Profile Configuration
          </h3>
          <span className="text-[11px] font-bold text-emerald-600">Auto-Save Active</span>
        </div>

        {savedNotice && (
          <div className="p-3 bg-conceptSuccess-light text-conceptSuccess text-xs rounded-xl flex items-center space-x-2 animate-fade-in font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile, settings, and preferences saved securely for {displayName}!</span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
              Display Name
            </label>
            <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-conceptBg rounded-xl border border-gray-200 focus-within:border-conceptPrimary">
              <User className="w-4 h-4 text-conceptText-muted" />
              <input
                type="text"
                value={displayName}
                onChange={(e) => handleAutoSaveText(e.target.value, phone)}
                className="w-full text-xs text-conceptText bg-transparent outline-none font-medium"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
              Phone Number
            </label>
            <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-conceptBg rounded-xl border border-gray-200 focus-within:border-conceptPrimary">
              <Phone className="w-4 h-4 text-conceptText-muted" />
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => handleAutoSaveText(displayName, e.target.value)}
                className="w-full text-xs text-conceptText bg-transparent outline-none font-mono"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
            Preferred 3D Visualization Style
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {styles.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setVisualStyle(s);
                  setSavedNotice(true);
                }}
                className={`p-3 rounded-2xl text-xs font-bold capitalize transition-all border ${
                  visualStyle === s
                    ? 'bg-conceptPrimary text-white border-conceptPrimary shadow-sm'
                    : 'bg-conceptBg text-conceptText border-gray-200 hover:border-gray-300'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
            Default Explanation Depth
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setExplanationLevel(lvl);
                  setSavedNotice(true);
                }}
                className={`p-3 rounded-2xl text-xs font-bold capitalize transition-all border ${
                  explanationLevel === lvl
                    ? 'bg-conceptSecondary text-conceptText border-conceptSecondary shadow-sm'
                    : 'bg-conceptBg text-conceptText border-gray-200 hover:border-gray-300'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        {/* Account Settings & Preferences */}
        <div className="space-y-2.5 pt-2">
          <label className="text-xs font-bold text-conceptText uppercase flex items-center gap-1.5">
            <Bell className="w-3.5 h-3.5 text-conceptPrimary" />
            Account Preferences
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {(
              [
                { key: 'notificationsEnabled', label: 'Progress & Streak Notifications' },
                { key: 'autoSaveEnabled', label: 'Automatic Progress Sync' },
                { key: 'soundEffects', label: 'Interactive Arena Sound Cues' },
                { key: 'reducedMotion', label: 'Reduced 3D Camera Motion' },
              ] as const
            ).map((pref) => (
              <button
                key={pref.key}
                type="button"
                onClick={() => handleTogglePref(pref.key)}
                className={`p-3 rounded-xl border flex items-center justify-between font-bold transition-colors ${
                  preferences[pref.key]
                    ? 'bg-blue-50 border-blue-300 text-blue-900'
                    : 'bg-slate-50 border-slate-200 text-slate-600'
                }`}
              >
                <span>{pref.label}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] ${preferences[pref.key] ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {preferences[pref.key] ? 'ON' : 'OFF'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={signOut}
              className="flex items-center space-x-1.5 text-xs text-blue-700 font-bold hover:underline"
              title="Sign out while keeping all saved information safe for your next login"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out (Keep Saved Info)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeleteConfirmText('');
                setDeleteError(null);
                setShowDeleteModal(true);
              }}
              className="flex items-center space-x-1.5 text-xs text-conceptDanger font-bold hover:underline"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account &amp; Data</span>
            </button>
          </div>

          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Supabase Database & Private Isolation Info */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-3">
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-conceptPrimary" />
          <h3 className="font-bold text-sm text-conceptText">Private User Data Persistence &amp; Security</h3>
        </div>
        <p className="text-xs text-conceptText-muted leading-relaxed">
          {isSupabaseConfigured
            ? 'Connected to Supabase PostgreSQL with Row Level Security (auth.uid() = user_id). Profile, Logic Arena scores, 3D Labs explorations, Progress Tracker records, AI Assistant chats, and settings sync privately per authenticated account.'
            : 'Per-user private persistence store active. Every user account has an isolated unique UID storing profile, Logic Arena scores/achievements, 3D Labs history, AI chat history, Progress records, and settings across refresh & logout/re-login. Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to mirror directly to Supabase Cloud.'}
        </p>
      </div>

      {/* Delete Account Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-6 border border-rose-200 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Delete Account &amp; Associated Data?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  This permanently erases your profile ({user?.email}), Logic Arena scores &amp; achievements, 3D Labs history, AI Assistant chats, and Progress records for UID <span className="font-mono">{user?.id}</span>. Other users remain untouched.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                Type DELETE to confirm
              </label>
              <input
                type="text"
                value={deleteConfirmText}
                onChange={(e) => setDeleteConfirmText(e.target.value)}
                placeholder="DELETE"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-xs font-mono font-bold outline-none focus:border-rose-500"
              />
            </div>

            {deleteError && (
              <p className="text-xs font-bold text-rose-600">{deleteError}</p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAccount}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold shadow-sm"
              >
                Permanently Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
