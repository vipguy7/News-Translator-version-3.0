import React from 'react';
import { Mail, Lock, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';
import { IosSpinner } from './IosSpinner';

interface AuthViewProps {
  authEmail: string;
  setAuthEmail: (email: string) => void;
  authPassword: string;
  setAuthPassword: (password: string) => void;
  isSignUpMode: boolean;
  setIsSignUpMode: (val: boolean) => void;
  isForgotPasswordMode: boolean;
  setIsForgotPasswordMode: (val: boolean) => void;
  resetEmailSent: boolean;
  setResetEmailSent: (val: boolean) => void;
  authError: string | null;
  setAuthError: (val: string | null) => void;
  isGoogleSigningIn: boolean;
  isSubmittingAuth: boolean;
  onAuthEmailPassword: (e: React.FormEvent) => void;
  onForgotPassword: (e: React.FormEvent) => void;
  onGoogleSignIn: () => void;
}

const BrandPanel: React.FC = () => (
  <aside className="relative bg-[#111111] text-white px-6 py-10 sm:px-10 sm:py-12 lg:p-16 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden">
    <div aria-hidden="true" className="editorial-dot-grid absolute inset-0 pointer-events-none" />
    <div className="relative z-10 space-y-6 lg:space-y-8">
      <span className="block font-mono text-[11px] tracking-[0.2em] uppercase text-white/50">
        Mizzima Newsroom AI
      </span>
      <h1 className="font-serif text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[0.92] font-bold tracking-tight text-white">
        MZM News Writer
      </h1>
      <p className="font-serif text-lg sm:text-xl leading-relaxed max-w-md text-white/80">
        သတင်းရေးသားမှု၊ ဘာသာပြန်ဆိုမှုနှင့် မဇ္ဈိမစံနှုန်း သတ်ပုံစစ်ဆေးရေးစနစ်
      </p>
    </div>

    <div className="relative z-10 pt-8 lg:pt-12 font-mono text-[11px] tracking-[0.12em] uppercase text-white/40">
      MIZZIMA MEDIA · EDITORIAL SUITE 3.0
    </div>
  </aside>
);

const AuthView: React.FC<AuthViewProps> = ({
  authEmail,
  setAuthEmail,
  authPassword,
  setAuthPassword,
  isSignUpMode,
  setIsSignUpMode,
  isForgotPasswordMode,
  setIsForgotPasswordMode,
  resetEmailSent,
  setResetEmailSent,
  authError,
  setAuthError,
  isGoogleSigningIn,
  isSubmittingAuth,
  onAuthEmailPassword,
  onForgotPassword,
  onGoogleSignIn,
}) => {
  return (
    <div className="min-h-screen bg-[#fdfcfb] text-[#1a1a1a] grid grid-cols-1 lg:grid-cols-[1fr_480px] xl:grid-cols-[1fr_520px]">
      <BrandPanel />

      <main className="bg-[#fdfcfb] px-6 py-10 sm:px-12 sm:py-14 lg:px-14 lg:py-16 flex flex-col justify-center">
        <div className="w-full max-w-sm mx-auto">
          {isForgotPasswordMode ? (
            <div className="space-y-8">
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#1a1a1a]/60">
                  Account Recovery
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1a1a1a]">
                  Reset Password
                </h2>
                <p className="text-xs sm:text-sm text-[#1a1a1a]/65 font-sans">
                  စကားဝှက် ပြန်လည်သတ်မှတ်ရန်
                </p>
              </div>

              {resetEmailSent ? (
                <div className="space-y-6">
                  <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs sm:text-sm rounded-[2px] font-sans leading-relaxed flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>
                      စကားဝှက်အသစ်သတ်မှတ်ရန် လင့်ခ်ကို <strong>{authEmail}</strong> သို့ ပေးပို့ပြီးပါပြီ။ Inbox သို့မဟုတ် Spam folder ကို စစ်ဆေးပေးပါ။
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setResetEmailSent(false);
                      setIsForgotPasswordMode(false);
                      setAuthError(null);
                    }}
                    className="md2-btn md2-btn-contained w-full min-h-[44px] bg-[#1a1a1a] hover:bg-[#b41e1e] text-white px-5 py-2.5 text-sm font-semibold rounded-[4px] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer font-sans shadow-xs"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Sign In</span>
                  </button>
                </div>
              ) : (
                <form className="space-y-6" onSubmit={onForgotPassword}>
                  <div>
                    <label
                      htmlFor="reset-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#1a1a1a]/60 mb-2"
                    >
                      အီးမေးလ်လိပ်စာ
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#1a1a1a]/40 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full min-h-[44px] bg-transparent border-0 border-b-[1.5px] border-[#1a1a1a]/15 focus:border-[#b41e1e] pl-7 pr-2 py-2.5 text-sm text-[#1a1a1a] placeholder-[#1a1a1a]/35 focus:outline-none transition-colors font-sans"
                        placeholder="name@example.com"
                      />
                    </div>
                    <p className="mt-2.5 text-xs text-[#1a1a1a]/60 font-sans leading-relaxed">
                      စကားဝှက်အသစ်သတ်မှတ်နိုင်မည့် လင့်ခ်ပေးပို့ရန် သင့်အကောင့်၏ အီးမေးလ်ကို ရိုက်ထည့်ပါ။
                    </p>
                  </div>

                  {authError && (
                    <div className="p-3.5 bg-red-50 border border-[#b41e1e]/30 text-[#8f1616] text-xs rounded-[2px] font-sans flex items-start gap-2 leading-relaxed">
                      <AlertTriangle className="w-4 h-4 text-[#b41e1e] shrink-0 mt-0.5" />
                      <span>{authError}</span>
                    </div>
                  )}

                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmittingAuth}
                      className="md2-btn md2-btn-contained w-full min-h-[46px] bg-[#1a1a1a] hover:bg-[#b41e1e] disabled:bg-stone-300 disabled:text-stone-500 text-white px-5 py-2.5 text-sm font-semibold rounded-[4px] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer font-sans shadow-xs"
                    >
                      {isSubmittingAuth && <IosSpinner size={15} className="text-white" label="Sending" />}
                      <span>{isSubmittingAuth ? 'Sending...' : 'Send Link'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPasswordMode(false);
                        setAuthError(null);
                      }}
                      className="md2-btn md2-btn-outlined w-full min-h-[42px] bg-transparent border border-[#1a1a1a]/15 hover:bg-[#1a1a1a]/5 text-[#1a1a1a] px-4 py-2 text-sm font-medium rounded-[4px] transition-colors cursor-pointer font-sans"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-1.5">
                <span className="block font-mono text-[11px] uppercase tracking-[0.12em] text-[#1a1a1a]/60">
                  {isSignUpMode ? 'Registration' : 'Authentication'}
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1a1a1a]">
                  {isSignUpMode ? 'Create Account' : 'Welcome Back'}
                </h2>
              </div>

              <form className="space-y-6" onSubmit={onAuthEmailPassword}>
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#1a1a1a]/60 mb-2"
                  >
                    အီးမေးလ်
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#1a1a1a]/40 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-email"
                      type="email"
                      required
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full min-h-[44px] bg-transparent border-0 border-b-[1.5px] border-[#1a1a1a]/15 focus:border-[#b41e1e] pl-7 pr-2 py-2.5 text-sm text-[#1a1a1a] placeholder-[#1a1a1a]/35 focus:outline-none transition-colors font-sans"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block font-mono text-[11px] uppercase tracking-[0.1em] text-[#1a1a1a]/60 mb-2"
                  >
                    လျှို့ဝှက်နံပါတ် (စကားဝှက်)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#1a1a1a]/40 absolute left-0 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="auth-password"
                      type="password"
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full min-h-[44px] bg-transparent border-0 border-b-[1.5px] border-[#1a1a1a]/15 focus:border-[#b41e1e] pl-7 pr-2 py-2.5 text-sm text-[#1a1a1a] placeholder-[#1a1a1a]/35 focus:outline-none transition-colors font-sans"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {authError && (
                  <div className="p-3.5 bg-red-50 border border-[#b41e1e]/30 text-[#8f1616] text-xs rounded-[2px] font-sans flex items-start gap-2 leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-[#b41e1e] shrink-0 mt-0.5" />
                    <span>{authError}</span>
                  </div>
                )}

                {!isSignUpMode && (
                  <div>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthError(null);
                        setResetEmailSent(false);
                        setIsForgotPasswordMode(true);
                      }}
                      className="text-xs text-[#1a1a1a]/60 hover:text-[#b41e1e] underline underline-offset-4 cursor-pointer py-1 font-sans transition-colors"
                    >
                      စကားဝှက် မေ့နေပါသလား?
                    </button>
                  </div>
                )}

                <div className="pt-2 space-y-6">
                  <button
                    type="submit"
                    disabled={isSubmittingAuth}
                    className="md2-btn md2-btn-contained w-full min-h-[48px] bg-[#1a1a1a] hover:bg-[#b41e1e] disabled:bg-stone-300 disabled:text-stone-500 text-white px-5 py-3 text-sm font-semibold rounded-[4px] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer font-sans shadow-xs"
                  >
                    {isSubmittingAuth && <IosSpinner size={15} className="text-white" label="Signing in" />}
                    <span>
                      {isSubmittingAuth
                        ? isSignUpMode
                          ? 'Creating account...'
                          : 'Signing in...'
                        : isSignUpMode
                          ? 'Sign Up'
                          : 'Sign In'}
                    </span>
                  </button>

                  <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a]/50">
                    <span className="h-px flex-1 bg-[#1a1a1a]/10" />
                    <span>OR CONTINUE WITH</span>
                    <span className="h-px flex-1 bg-[#1a1a1a]/10" />
                  </div>

                  <button
                    type="button"
                    onClick={onGoogleSignIn}
                    disabled={isGoogleSigningIn}
                    className="md2-btn md2-btn-outlined w-full min-h-[46px] bg-transparent border border-[#1a1a1a]/15 hover:bg-[#1a1a1a]/5 disabled:opacity-50 text-[#1a1a1a] px-4 py-2.5 text-sm font-medium rounded-[4px] transition-colors inline-flex items-center justify-center gap-3 cursor-pointer font-sans"
                  >
                    {isGoogleSigningIn ? (
                      <>
                        <IosSpinner size={16} className="text-[#b41e1e]" label="Google Sign-In" />
                        <span>Connecting Google...</span>
                      </>
                    ) : (
                      <>
                        <svg className="w-[18px] h-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-2.87-4.53-6.19-4.53z"
                          />
                          <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                          />
                        </svg>
                        <span>Sign in with Google</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="text-center pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setIsSignUpMode(!isSignUpMode);
                    }}
                    className="text-xs text-[#1a1a1a]/65 hover:text-[#b41e1e] underline underline-offset-4 cursor-pointer py-1 font-sans transition-colors"
                  >
                    {isSignUpMode
                      ? 'Already have an account? Sign In'
                      : "Don't have an account? Sign Up"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AuthView;
