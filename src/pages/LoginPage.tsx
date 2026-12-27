import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Database, LogOut, RefreshCw } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { useFirebase } from '@/src/context/FirebaseContext';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function LoginPage() {
  useDocumentMeta({
    title: `Sign in — ${BRAND.name}`,
    description: 'Sign in with Google to sync your learner profile and initialize AIMultiNexa Firestore collections.',
  });

  const {
    user,
    authReady,
    isAdmin,
    dbConnected,
    collectionsInitialized,
    syncingCollections,
    syncError,
    lastSeedSummary,
    signInWithGoogle,
    signOut,
    runCollectionSetup,
  } = useFirebase();

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const handleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to complete Google sign-in.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
      <div className="mx-auto max-w-xl rounded-xl border border-[#DDE1F0] bg-white p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
        <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
          Firebase Account & Database
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] dark:text-white">
          {user ? 'Account connected' : 'Sign in to AIMultiNexa'}
        </h1>

        {!authReady ? (
          <p className="mt-4 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            Checking authentication status...
          </p>
        ) : !user ? (
          <>
            <p className="mt-3 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
              Sign in with your Google account. When the admin account (
              <span className="font-medium text-[#0B1437] dark:text-white">aimultinexa@gmail.com</span>
              ) signs in for the first time, all Firestore curriculum collections are created and populated automatically.
            </p>

            {authError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="brand-gradient mt-6 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Opening Google Sign-In...' : 'Continue with Google'}
            </button>

            <p className="mt-5 text-xs text-[#525B7A] dark:text-[#A3ABCC]">
              Database connection: {dbConnected ? 'Ready' : 'Offline — check Firebase configuration'}.
              Collections initialized: {collectionsInitialized === null ? 'Checking...' : collectionsInitialized ? 'Yes' : 'Pending first admin sign-in'}.
            </p>
          </>
        ) : (
          <div className="mt-5 space-y-6">
            <div className="rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] p-4 dark:border-[#202A52] dark:bg-[#070C24]">
              <p className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                Signed in as {isAdmin ? 'Admin' : 'Learner'}
              </p>
              <p className="mt-1 font-display text-base font-semibold text-[#0B1437] dark:text-white">
                {user.displayName || user.email}
              </p>
              <p className="text-sm text-[#525B7A] dark:text-[#A3ABCC]">
                {user.email}
              </p>
            </div>

            <div className="rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] p-4 dark:border-[#202A52] dark:bg-[#070C24]">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1437] dark:text-white">
                <Database className="h-4 w-4 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
                Firestore collections
              </div>
              <p className="mt-1.5 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
                {syncingCollections
                  ? 'Creating and populating curriculum collections...'
                  : collectionsInitialized
                    ? 'Collections are initialized and ready in Firestore.'
                    : isAdmin
                      ? 'Ready to initialize collections now.'
                      : 'Curriculum collections are managed by the platform admin.'}
              </p>

              {lastSeedSummary && (
                <div className="mt-3 flex items-start gap-2 text-xs text-[#0B1437] tabular-nums dark:text-[#F4F6FC]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
                  <span>
                    {lastSeedSummary.alreadyInitialized
                      ? 'Verified existing collections: '
                      : 'Created collections: '}
                    {lastSeedSummary.modulesCount} modules · {lastSeedSummary.pathsCount} paths · {lastSeedSummary.coursesCount} courses · {lastSeedSummary.lessonsCount} lessons · {lastSeedSummary.projectsCount} projects
                  </span>
                </div>
              )}

              {syncError && (
                <p
                  role="alert"
                  className="mt-3 text-xs text-red-700 dark:text-red-300"
                >
                  {syncError}
                </p>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={runCollectionSetup}
                  disabled={syncingCollections}
                  className="mt-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DDE1F0] bg-white px-4 text-xs font-medium text-[#0B1437] hover:border-[#2563EB]/60 disabled:opacity-60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${syncingCollections ? 'animate-spin' : ''}`} aria-hidden="true" />
                  {collectionsInitialized ? 'Verify collections' : 'Initialize collections'}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="brand-gradient inline-flex min-h-[42px] items-center rounded-lg px-5 text-sm font-semibold text-white"
                  >
                    Admin enquiries
                  </Link>
                )}
                <Link
                  to="/paths"
                  className={`inline-flex min-h-[42px] items-center rounded-lg px-5 text-sm font-semibold ${
                    isAdmin
                      ? 'border border-[#DDE1F0] bg-white text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white'
                      : 'brand-gradient text-white'
                  }`}
                >
                  Explore roadmaps
                </Link>
              </div>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
