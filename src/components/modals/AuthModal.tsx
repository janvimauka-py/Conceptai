import React, { useState, useEffect } from 'react';
import { X, User, Mail, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { user, isGuest, signIn, signUp, signOut, continueAsGuest } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    if (isSignUp) {
      const res = await signUp(email, password, displayName);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg('Account created successfully! Welcome to ConceptAI.');
        setTimeout(() => onClose(), 1500);
      }
    } else {
      const res = await signIn(email, password);
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg('Signed in successfully!');
        setTimeout(() => onClose(), 1500);
      }
    }
    setLoading(false);
  };

  const handleGuest = () => {
    continueAsGuest();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-conceptText/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-card-lg shadow-xl w-full max-w-md overflow-hidden border border-white/60">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-conceptPrimary/10 text-conceptPrimary flex items-center justify-center">
              <User className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-conceptText">
                {user && !isGuest ? 'Your Account Profile' : isSignUp ? 'Join ConceptAI' : 'Sign In'}
              </h3>
              <p className="text-[11px] text-conceptText-muted">
                {user && !isGuest ? user.email : 'Save streaks, progress records, and custom goals.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-conceptBg text-conceptText-muted hover:text-conceptText transition-all"
            title="Close (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {user && !isGuest ? (
          <div className="p-5 space-y-4">
            <div className="p-4 bg-conceptBg rounded-card">
              <p className="text-xs text-conceptText-muted uppercase font-semibold">Logged in as</p>
              <h4 className="text-sm font-bold text-conceptText">{user.displayName}</h4>
              <p className="text-xs text-conceptText-muted font-mono">{user.email}</p>
            </div>
            <button
              onClick={() => {
                signOut();
                onClose();
              }}
              className="w-full py-2.5 rounded-full bg-conceptDanger/10 hover:bg-conceptDanger/20 text-conceptDanger text-xs font-bold transition-all"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
            {errorMsg && (
              <div className="p-2.5 bg-conceptDanger-light text-conceptDanger text-xs rounded-xl font-medium">
                {errorMsg}
              </div>
            )}
            {successMsg && (
              <div className="p-2.5 bg-conceptSuccess-light text-conceptSuccess text-xs rounded-xl font-medium flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{successMsg}</span>
              </div>
            )}

            {isSignUp && (
              <div>
                <label className="text-[11px] font-bold text-conceptText uppercase block mb-1">
                  Display Name
                </label>
                <div className="flex items-center space-x-2 px-3 py-2 bg-conceptBg rounded-xl border border-gray-200">
                  <User className="w-4 h-4 text-conceptText-muted" />
                  <input
                    type="text"
                    required
                    placeholder="Ada Lovelace"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="flex-1 text-xs bg-transparent outline-none text-conceptText"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-[11px] font-bold text-conceptText uppercase block mb-1">
                Email Address
              </label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-conceptBg rounded-xl border border-gray-200">
                <Mail className="w-4 h-4 text-conceptText-muted" />
                <input
                  type="email"
                  required
                  placeholder="student@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 text-xs bg-transparent outline-none text-conceptText"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-bold text-conceptText uppercase block mb-1">
                Password
              </label>
              <div className="flex items-center space-x-2 px-3 py-2 bg-conceptBg rounded-xl border border-gray-200">
                <Lock className="w-4 h-4 text-conceptText-muted" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex-1 text-xs bg-transparent outline-none text-conceptText"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-conceptPrimary hover:bg-conceptPrimary-hover text-white text-xs font-bold shadow-md transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Processing...' : isSignUp ? 'Create ConceptAI Account' : 'Sign In'}
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-xs text-conceptPrimary hover:underline font-medium"
              >
                {isSignUp ? 'Already have an account? Sign In' : 'Need an account? Sign Up'}
              </button>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-gray-200"></div>
              <span className="flex-shrink mx-2 text-[10px] text-conceptText-muted uppercase">Or</span>
              <div className="flex-grow border-t border-gray-200"></div>
            </div>

            <button
              type="button"
              onClick={handleGuest}
              className="w-full py-2 rounded-full bg-conceptBg hover:bg-gray-200 text-conceptText text-xs font-semibold transition-all flex items-center justify-center space-x-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-conceptSecondary-dark" />
              <span>Continue in Guest Mode (Local Storage)</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
