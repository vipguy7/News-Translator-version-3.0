import React from 'react';
import { Mail, Lock, ArrowLeft, CheckCircle2, AlertTriangle } from 'lucide-react';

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
  if (isForgotPasswordMode) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center items-center py-10 px-4">
        <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2 border-b border-stone-100 pb-5">
            <p className="text-xs font-sans font-semibold tracking-wider uppercase text-blue-700">
              Mizzima Newsroom Desk
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif">
              စကားဝှက် ပြန်လည်သတ်မှတ်ရန်
            </h1>
            <p className="text-sm text-stone-600 font-sans">
              Password Reset
            </p>
          </div>

          {resetEmailSent ? (
            <div className="space-y-5">
              <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm rounded-xl font-sans leading-relaxed flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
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
                className="w-full min-h-[44px] flex justify-center items-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 font-sans cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>အကောင့်ဝင်ရန် မျက်နှာပြင်သို့ ပြန်သွားမည်</span>
              </button>
            </div>
          ) : (
            <form className="space-y-5" onSubmit={onForgotPassword}>
              <div>
                <label htmlFor="reset-email" className="block text-xs font-semibold text-stone-700 mb-1.5 font-sans">
                  အီးမေးလ်လိပ်စာ
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="reset-email"
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    className="w-full min-h-[44px] bg-white border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
                    placeholder="name@example.com"
                  />
                </div>
                <p className="mt-2 text-xs text-stone-500 font-sans leading-relaxed">
                  စကားဝှက်အသစ်သတ်မှတ်နိုင်မည့် လင့်ခ်ပေးပို့ရန် သင့်အကောင့်၏ အီးမေးလ်ကို ရိုက်ထည့်ပါ။
                </p>
              </div>

              {authError && (
                <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl font-sans flex items-start gap-2 leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="space-y-2.5">
                <button
                  type="submit"
                  disabled={isSubmittingAuth}
                  className="w-full min-h-[44px] flex justify-center items-center py-2.5 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 disabled:bg-stone-200 disabled:text-stone-500 font-sans cursor-pointer transition-colors"
                >
                  {isSubmittingAuth ? 'ပေးပို့နေပါသည်...' : 'လင့်ခ် ပေးပို့မည်'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPasswordMode(false);
                    setAuthError(null);
                  }}
                  className="w-full min-h-[44px] flex justify-center items-center py-2.5 px-4 border border-stone-300 text-sm font-semibold rounded-xl text-stone-700 bg-white hover:bg-stone-50 font-sans cursor-pointer transition-colors"
                >
                  မလုပ်တော့ပါ၊ ပြန်ထွက်မည်
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col justify-center items-center py-10 px-4">
      <div className="w-full max-w-md bg-white border border-stone-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2 border-b border-stone-100 pb-5">
          <p className="text-xs font-sans font-semibold tracking-wider uppercase text-blue-700">
            Mizzima Newsroom AI
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 font-serif">
            MZM News Writer V3
          </h1>
          <p className="text-sm text-stone-600 font-sans leading-relaxed">
            သတင်းရေးသားမှု၊ ဘာသာပြန်ဆိုမှုနှင့် မဇ္ဈိမစံနှုန်း သတ်ပုံစစ်ဆေးရေးစနစ်
          </p>
        </div>

        <form className="space-y-4" onSubmit={onAuthEmailPassword}>
          <div>
            <label htmlFor="auth-email" className="block text-xs font-semibold text-stone-700 mb-1.5 font-sans">
              အီးမေးလ်
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-email"
                type="email"
                required
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-password" className="block text-xs font-semibold text-stone-700 mb-1.5 font-sans">
              လျှို့ဝှက်နံပါတ် (စကားဝှက်)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="auth-password"
                type="password"
                required
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                className="w-full min-h-[44px] bg-white border border-stone-300 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-blue-500 font-sans"
                placeholder="••••••••"
              />
            </div>
          </div>

          {authError && (
            <div className="p-3.5 bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl font-sans flex items-start gap-2 leading-relaxed">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {!isSignUpMode && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setResetEmailSent(false);
                  setIsForgotPasswordMode(true);
                }}
                className="text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-medium cursor-pointer py-1"
              >
                စကားဝှက် မေ့နေပါသလား?
              </button>
            </div>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              disabled={isSubmittingAuth}
              className="w-full min-h-[44px] flex justify-center items-center py-2.5 px-4 text-sm font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-700 disabled:bg-stone-200 disabled:text-stone-500 font-sans cursor-pointer transition-colors"
            >
              {isSubmittingAuth
                ? 'လုပ်ဆောင်နေပါသည်...'
                : isSignUpMode
                  ? 'အကောင့်အသစ် ဖွင့်ရန်'
                  : 'App သို့ ဝင်ရောက်ရန်'}
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-stone-200"></div>
              <span className="flex-shrink mx-3 text-xs text-stone-400 font-sans">သို့မဟုတ်</span>
              <div className="flex-grow border-t border-stone-200"></div>
            </div>

            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={isGoogleSigningIn}
              className="w-full min-h-[44px] flex justify-center items-center py-2.5 px-4 border border-stone-300 text-sm font-semibold rounded-xl text-stone-800 bg-white hover:bg-stone-50 disabled:bg-stone-100 disabled:text-stone-400 font-sans cursor-pointer transition-colors gap-2.5"
            >
              {isGoogleSigningIn ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4 text-blue-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  <span>Google ချိတ်ဆက်နေပါသည်...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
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
                  <span>Google အကောင့်ဖြင့် ဝင်မည်</span>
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
              className="text-xs text-blue-700 hover:text-blue-800 hover:underline font-sans font-medium cursor-pointer py-1"
            >
              {isSignUpMode
                ? 'အကောင့်ရှိပြီးသားလား? အကောင့်ဝင်ရန် ဤနေရာကို နှိပ်ပါ'
                : 'အကောင့်အသစ် ဖွင့်ရန် ဤနေရာကို နှိပ်ပါ'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AuthView;
