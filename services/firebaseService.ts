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
  runTransaction,
  serverTimestamp,
  getDocFromServer,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import {
  AuthorizedEditorRecord,
  BurmeseGlossaryEntry,
  EditorialGlossarySheet,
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
  const today = getLocalDateString();

  try {
    const docSnap = await getDoc(userRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      let credits = Math.max(0, Math.min(1000, Math.floor(data.credits ?? 30)));
      let lastDailyReset = (data.lastDailyReset ?? today).slice(0, 20);

      if (lastDailyReset !== today) {
        credits = 30;
        lastDailyReset = today;
        await updateDoc(userRef, { credits, lastDailyReset });
      }

      return {
        uid: user.uid,
        email: user.email || '',
        credits,
        customApiKey: data.customApiKey || '',
        lastDailyReset,
      };
    } else {
      const newProfile: UserProfile = {
        uid: user.uid,
        email: (user.email || '').slice(0, 254),
        credits: 30,
        customApiKey: '',
        lastDailyReset: today.slice(0, 20),
      };
      await setDoc(userRef, {
        email: newProfile.email,
        credits: newProfile.credits,
        customApiKey: newProfile.customApiKey,
        lastDailyReset: newProfile.lastDailyReset,
      });
      return newProfile;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
    throw error;
  }
}

export async function updateUserApiKey(uid: string, customApiKey: string): Promise<void> {
  const userRef = doc(db, 'users', uid);
  try {
    await updateDoc(userRef, { customApiKey: customApiKey.slice(0, 256) });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function consumeSystemCredit(uid: string, currentCredits: number): Promise<number> {
  if (currentCredits <= 0) {
    throw new Error(
      'Your system credits of 30 limit have been exhausted. Please enter your personal custom Gemini API Key inside Settings or try again tomorrow.'
    );
  }
  const userRef = doc(db, 'users', uid);
  const newCredits = Math.max(0, Math.floor(currentCredits - 1));
  try {
    await updateDoc(userRef, { credits: newCredits });
    return newCredits;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
    throw error;
  }
}

// ============================================================================
// MIZZIMA MANAGING EDITOR GLOSSARY & SELECTED ACCOUNTS ACCESS CONTROL
// ============================================================================

export function isManagingEditorEmail(email?: string | null): boolean {
  return Boolean(email && email.trim().toLowerCase() === MANAGING_EDITOR_EMAIL.toLowerCase());
}

export async function checkSelectedEditorAccess(user: FirebaseUser | null): Promise<{
  isAuthorized: boolean;
  isManagingEditor: boolean;
  needsEmailVerification: boolean;
}> {
  if (!user || !user.email) {
    return { isAuthorized: false, isManagingEditor: false, needsEmailVerification: false };
  }

  const normalizedEmail = user.email.trim().toLowerCase();
  const isManagingEditor = isManagingEditorEmail(normalizedEmail);

  if (!user.emailVerified) {
    return {
      isAuthorized: false,
      isManagingEditor,
      needsEmailVerification: isManagingEditor,
    };
  }

  if (isManagingEditor) {
    return { isAuthorized: true, isManagingEditor: true, needsEmailVerification: false };
  }

  const editorPath = `authorized_editors/${normalizedEmail}`;
  try {
    const snap = await getDoc(doc(db, 'authorized_editors', normalizedEmail));
    return {
      isAuthorized: snap.exists(),
      isManagingEditor: false,
      needsEmailVerification: false,
    };
  } catch {
    // Non-selected users get permission-denied when reading authorized_editors/{other} — silently return false
    return { isAuthorized: false, isManagingEditor: false, needsEmailVerification: false };
  }
}

export async function sendVerificationEmailToCurrentUser(): Promise<void> {
  if (!auth.currentUser) {
    throw new Error('အကောင့်ဝင်ထားခြင်း မရှိပါ။');
  }
  await sendEmailVerification(auth.currentUser);
}

const DEFAULT_GLOSSARY_SHEET: EditorialGlossarySheet = {
  sheetTitle: 'Mizzima Managing Editor — Burmese Words & Phrases Master Sheet',
  linkedExcelUrl: '',
  linkedExcelName: 'Mizzima_Burmese_House_Style_Glossary.xlsx',
  entries: [],
  updatedByUid: '',
  updatedByEmail: '',
};

function sanitizeGlossaryEntry(entry: BurmeseGlossaryEntry): BurmeseGlossaryEntry {
  return {
    id: (entry.id || `term_${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 64),
    burmeseTerm: (entry.burmeseTerm || '').trim().slice(0, 300),
    preferredUsage: (entry.preferredUsage || '').trim().slice(0, 500),
    avoidUsage: (entry.avoidUsage || '').trim().slice(0, 300),
    category: entry.category || 'သတ်ပုံ/ဝေါဟာရ',
    notes: (entry.notes || '').trim().slice(0, 500),
    updatedAtIso: (entry.updatedAtIso || new Date().toISOString()).slice(0, 40),
    updatedByEmail: (entry.updatedByEmail || '').trim().slice(0, 254),
  };
}

export function subscribeGlossarySheet(
  onData: (sheet: EditorialGlossarySheet) => void,
  onError: (err: Error) => void
): () => void {
  const path = `editorial_glossary/${DEFAULT_GLOSSARY_SHEET_ID}`;
  const docRef = doc(db, 'editorial_glossary', DEFAULT_GLOSSARY_SHEET_ID);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(DEFAULT_GLOSSARY_SHEET);
        return;
      }
      const data = snapshot.data();
      onData({
        sheetTitle: data.sheetTitle || DEFAULT_GLOSSARY_SHEET.sheetTitle,
        linkedExcelUrl: data.linkedExcelUrl || '',
        linkedExcelName: data.linkedExcelName || DEFAULT_GLOSSARY_SHEET.linkedExcelName,
        entries: Array.isArray(data.entries) ? data.entries : [],
        updatedByUid: data.updatedByUid || '',
        updatedByEmail: data.updatedByEmail || '',
      });
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function saveGlossarySheetChanges(
  user: FirebaseUser,
  mutate: (current: EditorialGlossarySheet) => EditorialGlossarySheet
): Promise<EditorialGlossarySheet> {
  const path = `editorial_glossary/${DEFAULT_GLOSSARY_SHEET_ID}`;
  const docRef = doc(db, 'editorial_glossary', DEFAULT_GLOSSARY_SHEET_ID);
  const email = (user.email || '').trim().slice(0, 254);

  try {
    return await runTransaction(db, async (transaction) => {
      const snap = await transaction.get(docRef);
      const current: EditorialGlossarySheet = snap.exists()
        ? {
            sheetTitle: snap.data().sheetTitle || DEFAULT_GLOSSARY_SHEET.sheetTitle,
            linkedExcelUrl: snap.data().linkedExcelUrl || '',
            linkedExcelName: snap.data().linkedExcelName || DEFAULT_GLOSSARY_SHEET.linkedExcelName,
            entries: Array.isArray(snap.data().entries) ? snap.data().entries : [],
            updatedByUid: snap.data().updatedByUid || '',
            updatedByEmail: snap.data().updatedByEmail || '',
          }
        : DEFAULT_GLOSSARY_SHEET;

      const updated = mutate(current);
      const boundedEntries = updated.entries
        .map(sanitizeGlossaryEntry)
        .filter((e) => e.burmeseTerm.length > 0)
        .slice(0, 1000);

      const cleanSheetTitle = (updated.sheetTitle || DEFAULT_GLOSSARY_SHEET.sheetTitle).trim().slice(0, 160);
      const cleanExcelUrl = (updated.linkedExcelUrl || '').trim().slice(0, 1000);
      const cleanExcelName = (updated.linkedExcelName || DEFAULT_GLOSSARY_SHEET.linkedExcelName)
        .trim()
        .slice(0, 200);

      if (!snap.exists()) {
        transaction.set(docRef, {
          sheetTitle: cleanSheetTitle,
          linkedExcelUrl: cleanExcelUrl,
          linkedExcelName: cleanExcelName,
          entries: boundedEntries,
          updatedByUid: user.uid,
          updatedByEmail: email,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.update(docRef, {
          sheetTitle: cleanSheetTitle,
          linkedExcelUrl: cleanExcelUrl,
          linkedExcelName: cleanExcelName,
          entries: boundedEntries,
          updatedByUid: user.uid,
          updatedByEmail: email,
          updatedAt: serverTimestamp(),
        });
      }

      return {
        sheetTitle: cleanSheetTitle,
        linkedExcelUrl: cleanExcelUrl,
        linkedExcelName: cleanExcelName,
        entries: boundedEntries,
        updatedByUid: user.uid,
        updatedByEmail: email,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

export async function listAuthorizedEditors(): Promise<AuthorizedEditorRecord[]> {
  const path = 'authorized_editors';
  try {
    const snap = await getDocs(collection(db, path));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        email: data.email || d.id,
        role: data.role === 'managing_editor' ? 'managing_editor' : 'editor',
        displayName: data.displayName || '',
        addedByUid: data.addedByUid || '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
}

export async function addAuthorizedEditor(
  managingEditor: FirebaseUser,
  targetEmail: string,
  displayName?: string
): Promise<void> {
  const cleanEmail = targetEmail.trim().toLowerCase().slice(0, 254);
  if (!/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(cleanEmail)) {
    throw new Error('မှန်ကန်သော အီးမေးလ်လိပ်စာ ထည့်သွင်းပေးပါ။');
  }
  const path = `authorized_editors/${cleanEmail}`;
  try {
    await setDoc(doc(db, 'authorized_editors', cleanEmail), {
      email: cleanEmail,
      role: isManagingEditorEmail(cleanEmail) ? 'managing_editor' : 'editor',
      displayName: (displayName || '').trim().slice(0, 120),
      addedByUid: managingEditor.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeAuthorizedEditor(targetEmail: string): Promise<void> {
  const cleanEmail = targetEmail.trim().toLowerCase();
  if (isManagingEditorEmail(cleanEmail)) {
    throw new Error('Mizzima Managing Editor ပင်မအကောင့်ကို ဖျက်၍မရပါ။');
  }
  const path = `authorized_editors/${cleanEmail}`;
  try {
    await deleteDoc(doc(db, 'authorized_editors', cleanEmail));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
