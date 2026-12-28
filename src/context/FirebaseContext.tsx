import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testFirestoreConnection,
} from '@/src/lib/firebase';
import {
  checkCurriculumInitialized,
  initializeFirestoreCollections,
  type SeedSummary,
} from '@/src/lib/firestoreSeed';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  dbConnected: boolean;
  collectionsInitialized: boolean | null;
  syncingCollections: boolean;
  syncError: string | null;
  lastSeedSummary: SeedSummary | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  refreshUser: () => Promise<void>;
  signOut: () => Promise<void>;
  runCollectionSetup: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const profileRef = doc(db, 'profiles', user.uid);
  const path = `profiles/${user.uid}`;
  try {
    const snap = await getDoc(profileRef);
    if (!snap.exists()) {
      await setDoc(profileRef, {
        uid: user.uid,
        displayName: (user.displayName || user.email.split('@')[0] || 'Learner').slice(0, 120),
        email: user.email.slice(0, 200),
        ...(user.photoURL ? { photoUrl: user.photoURL.slice(0, 500) } : {}),
        role: 'learner',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [collectionsInitialized, setCollectionsInitialized] = useState<boolean | null>(null);
  const [syncingCollections, setSyncingCollections] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastSeedSummary, setLastSeedSummary] = useState<SeedSummary | null>(null);

  const isAdmin = Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL,
  );

  // Startup connectivity probe + sentinel check
  useEffect(() => {
    let active = true;
    testFirestoreConnection().then(async (ok) => {
      if (!active) return;
      setDbConnected(ok);
      if (ok) {
        try {
          const initialized = await checkCurriculumInitialized();
          if (active) setCollectionsInitialized(initialized);
        } catch {
          if (active) setCollectionsInitialized(false);
        }
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const runCollectionSetup = useCallback(async () => {
    if (!user || !user.emailVerified || !user.email || !isAdmin) return;
    setSyncingCollections(true);
    setSyncError(null);
    try {
      const summary = await initializeFirestoreCollections(user.uid, user.email);
      setLastSeedSummary(summary);
      setCollectionsInitialized(true);
    } catch (error) {
      setSyncError(
        error instanceof Error ? error.message : 'Unable to initialize Firestore collections.',
      );
    } finally {
      setSyncingCollections(false);
    }
  }, [user, isAdmin]);

  // Automatically create profile and auto-seed collections once when verified admin signs in
  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    ensureUserProfile(user).catch(() => {
      // Logged by handleFirestoreError
    });

    if (isAdmin && collectionsInitialized === false && !syncingCollections) {
      setSyncingCollections(true);
      setSyncError(null);
      initializeFirestoreCollections(user.uid, user.email!)
        .then((summary) => {
          if (!active) return;
          setLastSeedSummary(summary);
          setCollectionsInitialized(true);
        })
        .catch((error) => {
          if (!active) return;
          setSyncError(
            error instanceof Error ? error.message : 'Unable to initialize Firestore collections.',
          );
        })
        .finally(() => {
          if (active) setSyncingCollections(false);
        });
    }

    return () => {
      active = false;
    };
  }, [authReady, user, isAdmin, collectionsInitialized, syncingCollections]);

  const signInWithGoogle = useCallback(async () => {
    setSyncError(null);
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    setSyncError(null);
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const sendVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) return;
    await sendEmailVerification(auth.currentUser);
  }, []);

  const refreshUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    // Refresh token so Firestore security rules see updated email_verified claim
    await auth.currentUser.getIdToken(true);
    setUser(auth.currentUser);
  }, []);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  const value = useMemo<FirebaseContextValue>(
    () => ({
      user,
      authReady,
      isAdmin,
      dbConnected,
      collectionsInitialized,
      syncingCollections,
      syncError,
      lastSeedSummary,
      signInWithGoogle,
      signInWithEmail,
      sendPasswordReset,
      sendVerificationEmail,
      refreshUser,
      signOut,
      runCollectionSetup,
    }),
    [
      user,
      authReady,
      isAdmin,
      dbConnected,
      collectionsInitialized,
      syncingCollections,
      syncError,
      lastSeedSummary,
      signInWithGoogle,
      signInWithEmail,
      sendPasswordReset,
      sendVerificationEmail,
      refreshUser,
      signOut,
      runCollectionSetup,
    ],
  );

  return <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>;
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within FirebaseProvider');
  }
  return ctx;
}
