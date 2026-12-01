import { initializeApp } from 'firebase/app';
import {
  getAuth,
  sendEmailVerification,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  collection,
  onSnapshot,
  writeBatch,
  serverTimestamp,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AuthorizedEditorRecord,
  BurmeseGlossaryEntry,
  EditorialGlossarySheet,
  GlossaryCategory,
  GlossaryRole,
} from '../types';
import {
  DEFAULT_GLOSSARY_SHEET_ID,
  MANAGING_EDITOR_EMAIL,
} from '../constants';

const app = initializeApp(firebaseConfig);
const firestoreDatabaseId =
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId ||
  'remixed-firestore-database-id';
export const db = getFirestore(app, firestoreDatabaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface UserProfile {
  uid: string;
  email: string;
  credits: number;
  customApiKey?: string;
  lastDailyReset: string;
}

export function getLocalDateString(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

async function validateFirebaseConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline. Please check network configuration.');
    }
  }
}
validateFirebaseConnection();

export async function getOrCreateUserProfile(user: FirebaseUser): Promise<UserProfile> {
  const userRef = doc(db, 'users', user.uid);
  const path = `users/${user.uid}`;
  const today = getLocalDateString();

  let docSnap;
  try {
    docSnap = await getDoc(userRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }

  if (docSnap.exists()) {
    const data = docSnap.data();
    const rawCredits = typeof data.credits === 'number' && Number.isFinite(data.credits) ? data.credits : 30;
    let credits = Math.max(0, Math.min(1000, Math.floor(rawCredits)));
    let lastDailyReset = String(data.lastDailyReset ?? today).slice(0, 20);

    if (lastDailyReset !== today) {
      credits = 30;
      lastDailyReset = today;
      try {
        await updateDoc(userRef, { credits, lastDailyReset });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
        throw error;
      }
    }

    return {
      uid: user.uid,
      email: user.email || data.email || '',
      credits,
      customApiKey: typeof data.customApiKey === 'string' ? data.customApiKey : '',
      lastDailyReset,
    };
  }

  const newProfile: UserProfile = {
    uid: user.uid,
    email: (user.email || '').slice(0, 254),
    credits: 30,
    customApiKey: '',
    lastDailyReset: today.slice(0, 20),
  };

  try {
    await setDoc(userRef, {
      email: newProfile.email,
      credits: newProfile.credits,
      customApiKey: newProfile.customApiKey,
      lastDailyReset: newProfile.lastDailyReset,
    });
    return newProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
}

export async function updateUserApiKey(uid: string, customApiKey: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  const cleanKey = customApiKey.slice(0, 256);
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      await updateDoc(userRef, { customApiKey: cleanKey });
    } else {
      await setDoc(userRef, {
        email: (auth.currentUser?.email || '').slice(0, 254),
        credits: 30,
        customApiKey: cleanKey,
        lastDailyReset: getLocalDateString().slice(0, 20),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function consumeSystemCredit(uid: string, currentCredits: number): Promise<number> {
  if (currentCredits <= 0) {
    throw new Error(
      'Your system credits of 30 limit have been exhausted. Please enter your personal custom Gemini API Key inside Settings or try again tomorrow.'
    );
  }
  const userRef = doc(db, 'users', uid);
  const path = `users/${uid}`;
  const newCredits = Math.max(0, Math.floor(currentCredits - 1));
  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      await updateDoc(userRef, { credits: newCredits });
    } else {
      await setDoc(userRef, {
        email: (auth.currentUser?.email || '').slice(0, 254),
        credits: newCredits,
        customApiKey: '',
        lastDailyReset: getLocalDateString().slice(0, 20),
      });
    }
    return newCredits;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
    throw error;
  }
}


