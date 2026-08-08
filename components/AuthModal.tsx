import React, { useState } from 'react';
import { X, Mail, Lock, Loader2, AlertCircle, Sparkles } from 'lucide-react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { getAuth } from '../firebaseConfig';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDemoLogin: () => void;
  isFirebaseConfigured: boolean;
  demoBusy?: boolean;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onDemoLogin,
  isFirebaseConfigured,
  demoBusy = false,
}) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleDemoClick = () => {
    if (demoBusy || isLoading) return;
    setError(null);
    onDemoLogin();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      setError('Cloud login is not configured. Use Continue in Demo Mode.');
      return;
    }

    setIsLoading(true);
    setError(null);

    const auth = getAuth();
    if (!auth) {
      setError('Cloud login is not configured. Use Continue in Demo Mode.');
      setIsLoading(false);
      return;
    }

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: unknown) {
      console.error(err);
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      let msg = 'Authentication failed.';
      if (code === 'auth/invalid-credential') msg = 'Invalid email or password.';
      if (code === 'auth/email-already-in-use') msg = 'Email already in use.';
      if (code === 'auth/weak-password') msg = 'Password should be at least 6 characters.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl shadow-2xl p-8 overflow-hidden animate-fade-in-up">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-500 via-purple-500 to-cyan-500" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <h2 className="text-3xl font-cinzel font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 mb-2">
          {isLogin ? 'Welcome Back' : 'Join Aether'}
        </h2>
        <p className="text-slate-400 text-sm mb-6">
          {isLogin
            ? 'Access your personal universe archives.'
            : 'Begin your journey as a universe architect.'}
        </p>

        {error && (
          <div className="mb-6 p-3 bg-red-900/30 border border-red-500/30 rounded-lg flex items-center gap-2 text-red-200 text-xs">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleDemoClick}
          disabled={demoBusy || isLoading}
          data-testid="demo-mode-button"
          className="w-full mb-6 py-3 rounded-lg bg-white/5 border border-cyan-500/40 hover:bg-cyan-500/10 text-cyan-200 font-bold tracking-wider uppercase text-xs transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {demoBusy ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
          Continue in Demo Mode
        </button>

        {!isFirebaseConfigured && (
          <p className="mb-6 text-xs text-slate-500 leading-relaxed">
            Cloud login is not configured for this local build. Demo mode stores your session and
            archives in this browser only — no Firebase required.
          </p>
        )}

        {isFirebaseConfigured && (
          <>
            <div className="relative mb-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase tracking-widest">
                <span className="bg-slate-900 px-3 text-slate-500">or cloud account</span>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs uppercase tracking-widest text-slate-500 font-bold ml-1">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-cyan-500/50 focus:bg-slate-800 transition-all placeholder-slate-600 text-sm"
                    placeholder="architect@aether.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs uppercase tracking-widest text-slate-500 font-bold ml-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full bg-slate-800/50 border border-white/10 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-purple-500/50 focus:bg-slate-800 transition-all placeholder-slate-600 text-sm"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || demoBusy}
                className="w-full mt-6 py-3 rounded-lg bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold tracking-wider uppercase text-xs transition-all shadow-lg hover:shadow-cyan-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <Loader2 className="animate-spin" size={16} />
                ) : isLogin ? (
                  'Sign In'
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError(null);
                }}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
