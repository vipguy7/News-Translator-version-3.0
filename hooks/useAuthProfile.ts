import React, { useState, useEffect, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  reauthenticateWithPopup,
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
  checkSelectedEditorAccess,
  sendVerificationEmailToCurrentUser,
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

  const [isSelectedEditor, setIsSelectedEditor] = useState<boolean>(false);
  const [isManagingEditor, setIsManagingEditor] = useState<boolean>(false);
  const [needsEditorEmailVerification, setNeedsEditorEmailVerification] = useState<boolean>(false);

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
          const [profile, access] = await Promise.all([
            getOrCreateUserProfile(user),
            checkSelectedEditorAccess(user),
          ]);
          setUserProfile(profile);
          setTempApiKey(profile.customApiKey || '');
          setCustomApiKeyForGemini(profile.customApiKey?.trim() || undefined);
          setIsSelectedEditor(access.isAuthorized);
          setIsManagingEditor(access.isManagingEditor);
          setNeedsEditorEmailVerification(access.needsEmailVerification);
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
          const access = await checkSelectedEditorAccess(user);
          setIsSelectedEditor(access.isAuthorized);
          setIsManagingEditor(access.isManagingEditor);
          setNeedsEditorEmailVerification(access.needsEmailVerification);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
        setCustomApiKeyForGemini(undefined);
        clearGoogleWorkspaceAccessToken();
        setHasGoogleSheetsToken(false);
        setIsSelectedEditor(false);
        setIsManagingEditor(false);
        setNeedsEditorEmailVerification(false);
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
        console.error(err);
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
        console.error(err);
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
    if (isGoogleSigningIn) return;
    setAuthError(null);
    setIsGoogleSigningIn(true);
    const provider = createWorkspaceGoogleProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setGoogleWorkspaceAccessToken(credential.accessToken);
        setHasGoogleSheetsToken(true);
      }
    } catch (err: any) {
      console.error('Google Sign-In error:', err);
      const code = err?.code || '';
      const msg = err?.message || '';

      if (code === 'auth/popup-closed-by-user') {
        setAuthError('Google အကောင့်ရွေးချယ်မှု popup window ကို ပိတ်လိုက်သောကြောင့် အကောင့်မဝင်နိုင်သေးပါ။');
      } else if (
        code === 'auth/cancelled-popup-request' ||
        msg.includes('cancelled-popup-request') ||
        msg.includes('Pending promise')
      ) {
        setAuthError('ယခင် Google အကောင့်ဝင်ရောက်မှု လုပ်ဆောင်ချက်ကို ပယ်ဖျက်လိုက်ပါသည်။ ထပ်မံကြိုးစားကြည့်ပါ။');
      } else if (code === 'auth/popup-blocked' || msg.includes('popup')) {
        setAuthError('ဘရောက်ဇာမှ Google Login popup ကို ပိတ်ထားပါသည်။ အီးမေးလ်/စကားဝှက်ဖြင့် ဝင်ရောက်ပေးပါ။');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('ဤ Domain လိပ်စာအား Firebase Authentication တွင် ခွင့်မပြုထားသေးပါ။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပေးပါ။');
      } else if (code === 'auth/operation-not-allowed') {
        setAuthError('Firebase Console တွင် Google Sign-in provider အား ဖွင့်ထားခြင်း မရှိသေးပါ။ အီးမေးလ်နှင့် စကားဝှက်ဖြင့် ဝင်ရောက်ပေးပါ။');
      } else if (code === 'auth/account-exists-with-different-credential') {
        setAuthError('ဤအီးမေးလ်ဖြင့် စကားဝှက်အသုံးပြု၍ အကောင့်ဖွင့်ထားပြီး ဖြစ်သည်။ စကားဝှက်ဖြင့် ဝင်ရောက်ပါ။');
      } else {
        setAuthError(msg || 'Google ဖြင့် အကောင့်ဝင်ရောက်မှု မအောင်မြင်ပါ။');
      }
    } finally {
      setIsGoogleSigningIn(false);
    }
  }, [isGoogleSigningIn, createWorkspaceGoogleProvider]);

  const connectGoogleSheets = useCallback(async (): Promise<boolean> => {
    if (isConnectingGoogleSheets) return false;
    setIsConnectingGoogleSheets(true);
    const provider = createWorkspaceGoogleProvider();
    try {
      const result = auth.currentUser
        ? await reauthenticateWithPopup(auth.currentUser, provider)
        : await signInWithPopup(auth, provider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (!credential?.accessToken) {
        throw new Error('Google Sheets ချိတ်ဆက်ခွင့် Token မရရှိပါ။');
      }
      setGoogleWorkspaceAccessToken(credential.accessToken);
      setHasGoogleSheetsToken(true);
      notify('Google Sheets နှင့် Google Drive ကို ချိတ်ဆက်ပြီးပါပြီ။', 'success');
      return true;
    } catch (err: any) {
      console.error('Connect Google Sheets error:', err);
      notify(err?.message || 'Google Sheets ချိတ်ဆက်ခြင်း မအောင်မြင်ပါ။', 'error');
      return false;
    } finally {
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

  const handleSendVerificationEmail = useCallback(async () => {
    try {
      await sendVerificationEmailToCurrentUser();
      notify('အီးမေးလ်အတည်ပြုလင့်ခ် ပေးပို့ပြီးပါပြီ။ Inbox ကို စစ်ဆေးပါ။', 'success');
    } catch (err: any) {
      notify(err?.message || 'အတည်ပြုလင့်ခ် ပေးပို့ခြင်း မအောင်မြင်ပါ။', 'error');
    }
  }, [notify]);

  const executeWithCreditCheck = useCallback(
    async <T,>(actionFn: () => Promise<T>): Promise<T> => {
      if (!currentUser || !userProfile) {
        throw new Error('အကောင့်ဝင်ရန် လိုအပ်ပါသည်။');
      }

      const hasCustomKey = Boolean(userProfile.customApiKey && userProfile.customApiKey.trim().length > 0);
      if (!hasCustomKey) {
        if (userProfile.credits <= 0) {
          throw new Error(
            'ယနေ့အတွက် အခမဲ့အသုံးပြုနိုင်သော စနစ်ခရက်ဒစ် (၃၀) ကြိမ် ကုန်ဆုံးသွားပါပြီ။ Settings တွင် သင်၏ကိုယ်ပိုင် Gemini API Key ထည့်သွင်း၍ ဆက်လက်သုံးစွဲနိုင်ပါသည်။'
          );
        }
        const remainingCredits = await consumeSystemCredit(currentUser.uid, userProfile.credits);
        setUserProfile((prev) => (prev ? { ...prev, credits: remainingCredits } : prev));
      }

      return await actionFn();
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
    isSelectedEditor,
    isManagingEditor,
    needsEditorEmailVerification,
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
    handleSendVerificationEmail,
    executeWithCreditCheck,
  };
}
