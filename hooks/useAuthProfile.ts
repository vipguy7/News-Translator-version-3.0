import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  reauthenticateWithPopup,
  linkWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  getRedirectResult,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  auth,
  getOrCreateUserProfile,
  updateUserApiKey,
  consumeSystemCredit,
  UserProfile,
  getLocalDateString,
} from '../services/firebaseService';
import { setCustomApiKeyForGemini } from '../services/geminiService';
import {
  GOOGLE_WORKSPACE_SCOPES,
  setGoogleWorkspaceAccessToken,
  clearGoogleWorkspaceAccessToken,
  getGoogleWorkspaceAccessToken,
} from '../services/googleSheetsService';

export interface ToastNotifier {
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

function classifyPopupAuthError(err: any) {
  const code = String(err?.code || '');
  const msg = String(err?.message || '');
  const isPopupClosed =
    code === 'auth/popup-closed-by-user' ||
    msg.includes('auth/popup-closed-by-user') ||
    msg.includes('popup-closed-by-user');
  const isPopupCancelled =
    code === 'auth/cancelled-popup-request' ||
    msg.includes('cancelled-popup-request') ||
    msg.includes('Pending promise');
  const isPopupBlocked =
    code === 'auth/popup-blocked' ||
    msg.includes('auth/popup-blocked') ||
    msg.toLowerCase().includes('popup blocked');

  return { code, msg, isPopupClosed, isPopupCancelled, isPopupBlocked };
}

export function useAuthProfile(notify: ToastNotifier['showToast'], onSignOutReset?: () => void) {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState<boolean>(false);
  const [isConnectingGoogleSheets, setIsConnectingGoogleSheets] = useState<boolean>(false);
  const [hasGoogleSheetsToken, setHasGoogleSheetsToken] = useState<boolean>(
    Boolean(getGoogleWorkspaceAccessToken())
  );
  const [isSubmittingAuth, setIsSubmittingAuth] = useState<boolean>(false);
  const [isSavingKey, setIsSavingKey] = useState<boolean>(false);

  const googleSignInLockRef = useRef<boolean>(false);
  const sheetsConnectLockRef = useRef<boolean>(false);

  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [isSignUpMode, setIsSignUpMode] = useState<boolean>(false);
  const [isForgotPasswordMode, setIsForgotPasswordMode] = useState<boolean>(false);
  const [resetEmailSent, setResetEmailSent] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [tempApiKey, setTempApiKey] = useState<string>('');
  const [isPolicyOpen, setIsPolicyOpen] = useState<boolean>(false);

  useEffect(() => {
    getRedirectResult(auth)
      .then((result) => {
        if (result) {
          const credential = GoogleAuthProvider.credentialFromResult(result);
          if (credential?.accessToken) {
            setGoogleWorkspaceAccessToken(credential.accessToken);
            setHasGoogleSheetsToken(true);
          }
        }
      })
      .catch((err) => {
        console.warn('Google Redirect Result:', err?.message || err);
      });

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthLoading(true);
      if (user) {
        setCurrentUser(user);
        setHasGoogleSheetsToken(Boolean(getGoogleWorkspaceAccessToken()));
        try {
          const profile = await getOrCreateUserProfile(user);
          setUserProfile(profile);
          setTempApiKey(profile.customApiKey || '');
          setCustomApiKeyForGemini(profile.customApiKey?.trim() || undefined);
        } catch (err) {
          console.error('Error creating/fetching user profile:', err);
          const fallbackProfile: UserProfile = {
            uid: user.uid,
            email: user.email || '',
            credits: 30,
            customApiKey: '',
            lastDailyReset: getLocalDateString(),
          };
          setUserProfile(fallbackProfile);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setCustomApiKeyForGemini(undefined);
        clearGoogleWorkspaceAccessToken();
        setHasGoogleSheetsToken(false);
      }
      setAuthLoading(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    setCustomApiKeyForGemini(userProfile?.customApiKey?.trim() || undefined);
  }, [userProfile]);

  useEffect(() => {
    if (currentUser) {
      const agreed = localStorage.getItem('mzm_ai_policy_agreed');
      if (agreed !== 'true') {
        setIsPolicyOpen(true);
      }
    }
  }, [currentUser]);

  const createBasicGoogleProvider = useCallback(() => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    return provider;
  }, []);

  const createWorkspaceGoogleProvider = useCallback(() => {
    const provider = new GoogleAuthProvider();
    GOOGLE_WORKSPACE_SCOPES.forEach((scope) => provider.addScope(scope));
    provider.setCustomParameters({ prompt: 'select_account' });
    return provider;
  }, []);

  const handleForgotPassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setResetEmailSent(false);
      if (!authEmail.trim()) {
        setAuthError('စကားဝှက်အသစ်သတ်မှတ်ရန် အီးမေးလ်လိပ်စာ ထည့်သွင်းပေးပါ။');
        return;
      }
      setIsSubmittingAuth(true);
      try {
        await sendPasswordResetEmail(auth, authEmail.trim());
        setResetEmailSent(true);
      } catch (err: any) {
        console.warn('Password reset warning:', err?.code || err?.message);
        if (err.code === 'auth/user-not-found') {
          setAuthError('ဤအီးမေးလ်ဖြင့် ဖွင့်ထားသောအကောင့်မရှိပါ။');
        } else if (err.code === 'auth/invalid-email') {
          setAuthError('အီးမေးလ်လိပ်စာ ပုံစံမမှန်ကန်ပါ။');
        } else {
          setAuthError(err.message || 'စကားဝှက်အသစ်သတ်မှတ်ရန် လင့်ခ်ပေးပို့ခြင်း မအောင်မြင်ပါ။');
        }
      } finally {
        setIsSubmittingAuth(false);
      }
    },
    [authEmail]
  );

  const handleAuthEmailPassword = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      if (!authEmail.trim() || !authPassword) {
        setAuthError('အီးမေးလ်နှင့် စကားဝှက်ကို ဖြည့်စွက်ပါ။');
        return;
      }
      setIsSubmittingAuth(true);
      try {
        if (isSignUpMode) {
          await createUserWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        } else {
          await signInWithEmailAndPassword(auth, authEmail.trim(), authPassword);
        }
      } catch (err: any) {
        console.warn('Email/Password auth warning:', err?.code || err?.message);
        if (err.code === 'auth/weak-password') {
          setAuthError('စကားဝှက်သည် အနည်းဆုံး စာလုံး ၆ လုံး ရှိရမည်။');
        } else if (err.code === 'auth/email-already-in-use') {
          setAuthError('ဤအီးမေးလ်ဖြင့် အကောင့်ဖွင့်ထားပြီး ဖြစ်သည်။');
        } else if (err.code === 'auth/invalid-credential') {
          setAuthError('အီးမေးလ် သို့မဟုတ် စကားဝှက် လွဲမှားနေပါသည်။');
        } else {
          setAuthError(err.message || 'အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ။ ပြန်လည်ကြိုးစားပါ။');
        }
      } finally {
        setIsSubmittingAuth(false);
      }
    },
    [authEmail, authPassword, isSignUpMode]
  );

  const handleGoogleSignIn = useCallback(async () => {
    if (googleSignInLockRef.current || isGoogleSigningIn) return;
    googleSignInLockRef.current = true;
    setAuthError(null);
    setIsGoogleSigningIn(true);
    const provider = createBasicGoogleProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      const { code, msg, isPopupClosed, isPopupCancelled, isPopupBlocked } =
        classifyPopupAuthError(err);

      if (isPopupClosed) {
        console.info('Google Sign-In popup closed before completion.');
        setAuthError(
          'Google အကောင့်ရွေးချယ်မှု popup ကို ပိတ်လိုက်ပါသည်။ ထပ်မံကြိုးစားနိုင်ပါသည် သို့မဟုတ် အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပါ။'
        );
      } else if (isPopupCancelled) {
        console.info('Google Sign-In popup request superseded.');
        setAuthError(
          'ယခင် Google အကောင့်ဝင်ရောက်မှု လုပ်ဆောင်ချက်ကို ပယ်ဖျက်လိုက်ပါသည်။ ထပ်မံနှိပ်၍ ဝင်ရောက်ပါ။'
        );
      } else if (isPopupBlocked) {
        console.warn('Google Sign-In popup blocked by browser.');
        setAuthError(
          'ဘရောက်ဇာမှ Google Login popup ကို ပိတ်ထားပါသည်။ Popup ခွင့်ပြုပေးပါ သို့မဟုတ် အီးမေးလ်/စကားဝှက်ဖြင့် ဝင်ရောက်ပါ။'
        );
      } else if (code === 'auth/unauthorized-domain') {
        console.warn('Google Sign-In unauthorized domain:', window.location.hostname);
        setAuthError(
          'ဤ Domain လိပ်စာအား Firebase Authentication တွင် ခွင့်မပြုထားသေးပါ။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပေးပါ။'
        );
      } else if (code === 'auth/operation-not-allowed') {
        console.warn('Google Sign-In provider disabled.');
        setAuthError(
          'Firebase Console တွင် Google Sign-in provider အား ဖွင့်ထားခြင်း မရှိသေးပါ။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပေးပါ။'
        );
      } else if (code === 'auth/account-exists-with-different-credential') {
        console.warn('Account exists with different credential.');
        setAuthError(
          'ဤအီးမေးလ်ဖြင့် စကားဝှက်အသုံးပြု၍ အကောင့်ဖွင့်ထားပြီး ဖြစ်သည်။ စကားဝှက်ဖြင့် ဝင်ရောက်ပါ။'
        );
      } else {
        console.warn('Google Sign-In warning:', code || msg);
        setAuthError(msg || 'Google ဖြင့် အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ။');
      }
    } finally {
      googleSignInLockRef.current = false;
      setIsGoogleSigningIn(false);
    }
  }, [isGoogleSigningIn, createBasicGoogleProvider]);

  const connectGoogleSheets = useCallback(async (): Promise<boolean> => {
    if (sheetsConnectLockRef.current || isConnectingGoogleSheets) return false;
    sheetsConnectLockRef.current = true;
    setIsConnectingGoogleSheets(true);
    const provider = createWorkspaceGoogleProvider();
    try {
      const user = auth.currentUser;
      let result;

      if (!user) {
        result = await signInWithPopup(auth, provider);
      } else {
        const hasGoogleProvider = user.providerData.some((p) => p.providerId === 'google.com');
        if (hasGoogleProvider) {
          result = await reauthenticateWithPopup(user, provider);
        } else {
          try {
            result = await linkWithPopup(user, provider);
          } catch (linkErr: any) {
            if (
              linkErr?.code === 'auth/credential-already-in-use' ||
              linkErr?.code === 'auth/provider-already-linked'
            ) {
              result = await signInWithPopup(auth, provider);
            } else {
              throw linkErr;
            }
          }
        }
      }

      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Google Sheets ချိတ်ဆက်ခွင့် Token မရရှိပါ။');
      }
      setGoogleWorkspaceAccessToken(credential.accessToken);
      setHasGoogleSheetsToken(true);
      notify('Google Sheets နှင့် Google Drive ကို ချိတ်ဆက်ပြီးပါပြီ။', 'success');
      return true;
    } catch (err: any) {
      const { code, msg, isPopupClosed, isPopupCancelled, isPopupBlocked } =
        classifyPopupAuthError(err);

      if (isPopupClosed || isPopupCancelled) {
        console.info('Google Sheets connection popup closed before completion.');
        notify('Google Sheets ခွင့်ပြုချက် popup ကို ပိတ်လိုက်ပါသည်။ လိုအပ်ပါက ထပ်မံချိတ်ဆက်နိုင်ပါသည်။', 'info');
      } else if (isPopupBlocked) {
        console.warn('Google Sheets popup blocked by browser.');
        notify('ဘရောက်ဇာမှ Google Popup ကို ပိတ်ထားပါသည်။ Popup ခွင့်ပြုပြီး ထပ်မံကြိုးစားပါ။', 'error');
      } else {
        console.warn('Connect Google Sheets warning:', code || msg);
        notify(msg || 'Google Sheets ချိတ်ဆက်ခြင်း မအောင်မြင်ပါ။', 'error');
      }
      return false;
    } finally {
      sheetsConnectLockRef.current = false;
      setIsConnectingGoogleSheets(false);
    }
  }, [isConnectingGoogleSheets, createWorkspaceGoogleProvider, notify]);

  const refreshTokenStatus = useCallback(() => {
    setHasGoogleSheetsToken(Boolean(getGoogleWorkspaceAccessToken()));
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      clearGoogleWorkspaceAccessToken();
      setHasGoogleSheetsToken(false);
      await signOut(auth);
      onSignOutReset?.();
    } catch (err) {
      console.error('Signout error:', err);
      notify('အကောင့်မှ ထွက်ရာတွင် အမှားအယွင်းရှိပါသည်။', 'error');
    }
  }, [onSignOutReset, notify]);

  const handleSaveApiKey = useCallback(async (): Promise<boolean> => {
    if (!currentUser) return false;
    setIsSavingKey(true);
    const trimmed = tempApiKey.trim();
    try {
      await updateUserApiKey(currentUser.uid, trimmed);
      if (userProfile) {
        setUserProfile({ ...userProfile, customApiKey: trimmed });
      }
      setCustomApiKeyForGemini(trimmed || undefined);
      notify(
        trimmed
          ? 'ကိုယ်ပိုင် Gemini API Key ကို သိမ်းဆည်းပြီးပါပြီ။'
          : 'ကိုယ်ပိုင် API Key ကို ဖယ်ရှားပြီး စနစ်အခမဲ့အကြိမ်ရေသို့ ပြန်ပြောင်းပြီးပါပြီ။',
        'success'
      );
      return true;
    } catch (err) {
      console.error(err);
      notify('ဆက်တင် သိမ်းဆည်းခြင်း မအောင်မြင်ပါ။ ထပ်မံကြိုးစားပါ။', 'error');
      return false;
    } finally {
      setIsSavingKey(false);
    }
  }, [currentUser, tempApiKey, userProfile, notify]);

  const handleAgreePolicy = useCallback(() => {
    localStorage.setItem('mzm_ai_policy_agreed', 'true');
    setIsPolicyOpen(false);
  }, []);

  const executeWithCreditCheck = useCallback(
    async <T,>(actionFn: () => Promise<T>): Promise<T> => {
      if (!currentUser || !userProfile) {
        throw new Error('အကောင့်ဝင်ရန် လိုအပ်ပါသည်။');
      }

      const hasCustomKey = Boolean(userProfile.customApiKey && userProfile.customApiKey.trim().length > 0);
      if (!hasCustomKey && userProfile.credits <= 0) {
        throw new Error(
          'ယနေ့အတွက် အခမဲ့အသုံးပြုနိုင်သော စနစ်ခရက်ဒစ် (၃၀) ကြိမ် ကုန်ဆုံးသွားပါပြီ။ Settings တွင် သင်၏ကိုယ်ပိုင် Gemini API Key ထည့်သွင်း၍ ဆက်လက်သုံးစွဲနိုင်ပါသည်။'
        );
      }

      const result = await actionFn();

      if (!hasCustomKey) {
        try {
          const remainingCredits = await consumeSystemCredit(currentUser.uid, userProfile.credits);
          setUserProfile((prev) => (prev ? { ...prev, credits: remainingCredits } : prev));
        } catch (creditErr) {
          console.warn('Credit sync warning after generation:', creditErr);
        }
      }

      return result;
    },
    [currentUser, userProfile]
  );

  return {
    currentUser,
    userProfile,
    authLoading,
    isGoogleSigningIn,
    isConnectingGoogleSheets,
    hasGoogleSheetsToken,
    isSubmittingAuth,
    isSavingKey,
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
    tempApiKey,
    setTempApiKey,
    isPolicyOpen,
    setIsPolicyOpen,
    handleForgotPassword,
    handleAuthEmailPassword,
    handleGoogleSignIn,
    connectGoogleSheets,
    refreshTokenStatus,
    handleSignOut,
    handleSaveApiKey,
    handleAgreePolicy,
    executeWithCreditCheck,
  };
}
