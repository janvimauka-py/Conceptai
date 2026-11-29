import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { VisualStyle, ExplanationLevel } from '../types/storyboard';
import { isSupabaseConfigured } from '../services/supabaseClient';
import {
  User,
  Mail,
  Palette,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Save,
  LogOut,
  Database,
  Phone,
  Camera,
  Upload,
} from 'lucide-react';

interface ProfilePageProps {
  onOpenAuth: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ onOpenAuth }) => {
  const { user, isGuest, updateProfile, signOut } = useAuth();
  const { visualStyle, setVisualStyle, explanationLevel, setExplanationLevel } = useLearning();

  const [displayName, setDisplayName] = useState(user?.displayName || 'Explorer');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setAvatarUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      displayName,
      phone,
      avatarUrl,
      preferredStyle: visualStyle,
      preferredLevel: explanationLevel,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const styles: VisualStyle[] = ['cartoon', 'minimal', 'chalkboard', 'realistic'];
  const levels: ExplanationLevel[] = ['simple', 'detailed'];

  return (
    <div className="space-y-8 pb-12 max-w-3xl mx-auto animate-fade-in">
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
              {phone && <p className="text-[11px] text-slate-500 font-mono mt-0.5">{phone}</p>}
            </div>
          </div>

          <div className="flex flex-col sm:items-end space-y-1">
            <span
              className={`text-xs px-3 py-1 rounded-full font-bold inline-flex items-center space-x-1.5 ${
                isGuest
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-conceptSuccess-light text-conceptSuccess'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{isGuest ? 'Guest Session (Local Storage)' : 'Supabase Authenticated'}</span>
            </span>

            {isGuest && (
              <button
                onClick={onOpenAuth}
                className="text-xs font-bold text-conceptPrimary hover:underline"
              >
                Sign In to Sync Across Devices
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <form onSubmit={handleSave} className="bg-white rounded-card-lg p-6 md:p-8 shadow-soft border border-white/60 space-y-6">
        <h3 className="font-bold text-base text-conceptText pb-3 border-b border-gray-100">
          Personal Preferences & Profile Configuration
        </h3>

        {savedNotice && (
          <div className="p-3 bg-conceptSuccess-light text-conceptSuccess text-xs rounded-xl flex items-center space-x-2 animate-fade-in font-medium">
            <CheckCircle2 className="w-4 h-4" />
            <span>Profile and contact information updated successfully!</span>
          </div>
        )}

        {/* Display Name */}
        <div>
          <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
            Display Name
          </label>
          <div className="flex items-center space-x-2 px-3.5 py-2.5 bg-conceptBg rounded-xl border border-gray-200 focus-within:border-conceptPrimary">
            <User className="w-4 h-4 text-conceptText-muted" />
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full text-xs text-conceptText bg-transparent outline-none font-medium"
            />
          </div>
        </div>

        {/* Phone Number */}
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
              onChange={(e) => setPhone(e.target.value)}
              className="w-full text-xs text-conceptText bg-transparent outline-none font-mono"
            />
          </div>
        </div>

        {/* 3D Visualization Style */}
        <div>
          <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
            Preferred 3D Visualization Style
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {styles.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setVisualStyle(s)}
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

        {/* Explanation Depth */}
        <div>
          <label className="text-xs font-bold text-conceptText uppercase block mb-1.5">
            Default Explanation Depth
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            {levels.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setExplanationLevel(lvl)}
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

        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={signOut}
            className="flex items-center space-x-1.5 text-xs text-conceptDanger font-bold hover:underline"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>

          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Profile</span>
          </button>
        </div>
      </form>

      {/* Supabase Database Connection Details */}
      <div className="bg-white rounded-card-lg p-6 shadow-soft border border-white/60 space-y-3">
        <div className="flex items-center space-x-2">
          <Database className="w-4 h-4 text-conceptPrimary" />
          <h3 className="font-bold text-sm text-conceptText">Backend & Database Infrastructure</h3>
        </div>
        <p className="text-xs text-conceptText-muted leading-relaxed">
          {isSupabaseConfigured
            ? 'Connected to configured Supabase project. Row Level Security (RLS) is active for user records.'
            : 'Running in Local Storage Guest Mode. To connect a remote PostgreSQL Supabase instance, supply VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'}
        </p>
      </div>
    </div>
  );
};
