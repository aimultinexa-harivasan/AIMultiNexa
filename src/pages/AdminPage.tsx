import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Eye,
  EyeOff,
  Inbox,
  LogOut,
  Mail,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import {
  ENQUIRY_STATUSES,
  type EnquiryRecord,
  type EnquiryStatus,
} from '@shared/enquiry';
import { useFirebase } from '@/src/context/FirebaseContext';
import { ADMIN_EMAIL, db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

function toDateOrNull(value: unknown): Date | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate();
  }
  return null;
}

function formatDateTime(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return 'Just now';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return typeof value === 'string' && (ENQUIRY_STATUSES as readonly string[]).includes(value);
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    err && typeof err === 'object' && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet. Turn it on in Firebase Console → Authentication → Sign-in method.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please wait a few minutes and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    default:
      return err instanceof Error ? err.message : 'Unable to sign in right now.';
  }
}

type StatusFilter = 'All' | EnquiryStatus;

export function AdminPage() {
  useDocumentMeta({
    title: `Admin — ${BRAND.name}`,
    description: 'Private administrator console.',
    robots: 'noindex, nofollow',
  });

  const {
    user,
    authReady,
    isAdmin,
    signInWithEmail,
    sendPasswordReset,
    sendVerificationEmail,
    refreshUser,
    signOut,
  } = useFirebase();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);
  const [verifyingAction, setVerifyingAction] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isUnverifiedAdminEmail = Boolean(
    user && !user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL,
  );

  const loadEnquiries = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const enquiriesQuery = query(
        collection(db, 'enquiries'),
        orderBy('createdAt', 'desc'),
        limit(100),
      );
      const snapshot = await getDocs(enquiriesQuery);
      const rows: EnquiryRecord[] = snapshot.docs.map((snap) => {
        const data = snap.data();
        return {
          id: typeof data.id === 'string' ? data.id : snap.id,
          name: typeof data.name === 'string' ? data.name : '',
          email: typeof data.email === 'string' ? data.email : '',
          subject: typeof data.subject === 'string' ? data.subject : '',
          message: typeof data.message === 'string' ? data.message : '',
          status: isEnquiryStatus(data.status) ? data.status : 'New',
          createdAt: toDateOrNull(data.createdAt),
          updatedAt: toDateOrNull(data.updatedAt),
        };
      });
      setEnquiries(rows);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.LIST, 'enquiries');
      } catch {
        // Logged with full context by handleFirestoreError
      }
      setError('Unable to load enquiries from Firestore. Please try refreshing.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      loadEnquiries();
    }
  }, [authReady, isAdmin, loadEnquiries]);

  const handleEmailSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResetMessage(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSigningIn(true);
    try {
      await signInWithEmail(email, password);
      setPassword('');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    setError(null);
    setResetMessage(null);

    if (!email.trim()) {
      setError('Enter your admin email address first, then click Forgot password.');
      return;
    }

    setResettingPassword(true);
    try {
      await sendPasswordReset(email);
      setResetMessage('If an account exists for that email, a password reset link has been sent.');
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setResettingPassword(false);
    }
  };

  const handleSendVerification = async () => {
    setVerifyingAction(true);
    setError(null);
    try {
      await sendVerificationEmail();
      setVerificationSent(true);
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setVerifyingAction(false);
    }
  };

  const handleRefreshVerification = async () => {
    setVerifyingAction(true);
    setError(null);
    try {
      await refreshUser();
    } catch (err) {
      setError(mapFirebaseAuthError(err));
    } finally {
      setVerifyingAction(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    setUpdatingId(id);
    setError(null);
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      setEnquiries((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, status: nextStatus, updatedAt: new Date() } : item,
        ),
      );
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `enquiries/${id}`);
      } catch {
        // Logged with full context
      }
      setError('Unable to update enquiry status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setUpdatingId(id);
    setError(null);
    try {
      await deleteDoc(doc(db, 'enquiries', id));
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
      setConfirmDeleteId(null);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.DELETE, `enquiries/${id}`);
      } catch {
        // Logged with full context
      }
      setError('Unable to delete enquiry.');
    } finally {
      setUpdatingId(null);
    }
  };

  const counts = useMemo(() => {
    const result: Record<StatusFilter, number> = {
      All: enquiries.length,
      New: 0,
      'In review': 0,
      Replied: 0,
    };
    for (const item of enquiries) {
      result[item.status] += 1;
    }
    return result;
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (statusFilter !== 'All' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, searchTerm, statusFilter]);

  if (!authReady) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <p className="text-sm text-[#525B7A] dark:text-[#A3ABCC]">Checking session...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <div className="mx-auto max-w-md rounded-xl border border-[#DDE1F0] bg-white p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
          <ShieldCheck className="h-6 w-6 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
            Admin sign in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Private area. Sign in with your administrator credentials.
          </p>

          <form onSubmit={handleEmailSignIn} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-[#0B1437] dark:text-white"
              >
                Email
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="mt-1.5 h-11 w-full rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-sm text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-medium text-[#0B1437] dark:text-white"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  disabled={signingIn || resettingPassword}
                  className="text-xs font-medium text-[#2563EB] hover:underline disabled:opacity-60 dark:text-[#AA88FF] cursor-pointer"
                >
                  {resettingPassword ? 'Sending...' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-lg border border-[#DDE1F0] bg-white pr-11 pl-3.5 text-sm text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {resetMessage && (
              <p
                role="status"
                className="rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] px-3.5 py-2.5 text-xs text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white"
              >
                {resetMessage}
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn || resettingPassword}
              className="brand-gradient inline-flex min-h-[44px] w-full items-center justify-center rounded-lg px-5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {signingIn ? 'Signing in...' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  if (isUnverifiedAdminEmail) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <div className="mx-auto max-w-lg rounded-xl border border-[#DDE1F0] bg-white p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
          <ShieldCheck className="h-6 w-6 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
            Verify your admin email
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            For security, Firestore rules require a verified email address before reading enquiries.
          </p>

          {verificationSent && (
            <p
              role="status"
              className="mt-4 rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] px-4 py-3 text-sm text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white"
            >
              Verification email sent. Open the link in your inbox, then click Refresh status.
            </p>
          )}

          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={verifyingAction}
              onClick={handleSendVerification}
              className="brand-gradient inline-flex min-h-[42px] items-center rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-60 cursor-pointer"
            >
              Send verification email
            </button>
            <button
              type="button"
              disabled={verifyingAction}
              onClick={handleRefreshVerification}
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white cursor-pointer"
            >
              Refresh status
            </button>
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
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <div className="mx-auto max-w-lg rounded-xl border border-[#DDE1F0] bg-white p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
          <ShieldCheck className="h-6 w-6 text-[#525B7A] dark:text-[#A3ABCC]" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            This account does not have administrator permissions to view enquiries.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={signOut}
              className="brand-gradient inline-flex min-h-[42px] items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
            <Link
              to="/"
              className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white"
            >
              Go home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            Private Admin Console
          </p>
          <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-4xl dark:text-white">
            Enquiries inbox
          </h1>
          <p className="mt-2 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            Showing up to 100 latest submissions from the About page enquiry form.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start">
          <button
            type="button"
            onClick={loadEnquiries}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 disabled:opacity-60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            Refresh
          </button>
          <button
            type="button"
            onClick={signOut}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {(['All', ...ENQUIRY_STATUSES] as StatusFilter[]).map((key) => {
          const active = statusFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                active
                  ? 'border-[#2563EB] bg-[#F7F8FC] dark:border-[#AA88FF] dark:bg-[#0B1437]'
                  : 'border-[#DDE1F0] bg-white hover:border-[#2563EB]/50 dark:border-[#202A52] dark:bg-[#0B1437]/60 dark:hover:border-[#AA88FF]/50'
              }`}
            >
              <p className="text-xs font-medium text-[#525B7A] dark:text-[#A3ABCC]">{key}</p>
              <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#0B1437] tabular-nums dark:text-white">
                {counts[key]}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#525B7A] dark:text-[#A3ABCC]"
            aria-hidden="true"
          />
          <label htmlFor="admin-enquiry-search" className="sr-only">
            Search enquiries
          </label>
          <input
            id="admin-enquiry-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name, email, or subject..."
            className="h-11 w-full rounded-lg border border-[#DDE1F0] bg-white pr-4 pl-10 text-sm text-[#0B1437] placeholder:text-[#525B7A]/70 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:placeholder:text-[#A3ABCC]/70 dark:focus:border-[#AA88FF]"
          />
        </div>

        <Link
          to="/about#enquiry"
          className="text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
        >
          View public enquiry form
        </Link>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          {error}
        </p>
      )}

      {loading && enquiries.length === 0 ? (
        <div className="mt-8 space-y-4">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-32 rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] animate-pulse dark:border-[#202A52] dark:bg-[#0B1437]"
            />
          ))}
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-12 text-center dark:border-[#202A52] dark:bg-[#0B1437]">
          <Inbox className="mx-auto h-6 w-6 text-[#525B7A] dark:text-[#A3ABCC]" aria-hidden="true" />
          <p className="mt-3 font-display text-base font-semibold text-[#0B1437] dark:text-white">
            No enquiries found
          </p>
          <p className="mt-1 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            {searchTerm || statusFilter !== 'All'
              ? 'Try clearing your search or selecting another status.'
              : 'Submitted enquiries from the About page will appear here.'}
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {filteredEnquiries.map((item) => {
            const isBusy = updatingId === item.id;
            const isConfirming = confirmDeleteId === item.id;
            const mailtoHref = `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(
              `Re: ${item.subject}`,
            )}`;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-[#DDE1F0] bg-white p-6 dark:border-[#202A52] dark:bg-[#0B1437]"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                      <span>{item.name}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{item.email}</span>
                      <span aria-hidden="true" className="mx-1.5">·</span>
                      <span>{formatDateTime(item.createdAt)}</span>
                    </p>
                    <h2 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[#0B1437] dark:text-white">
                      {item.subject}
                    </h2>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                    <label htmlFor={`status-${item.id}`} className="sr-only">
                      Status for {item.subject}
                    </label>
                    <select
                      id={`status-${item.id}`}
                      value={item.status}
                      disabled={isBusy}
                      onChange={(e) =>
                        handleStatusChange(item.id, e.target.value as EnquiryStatus)
                      }
                      className="h-9 rounded-lg border border-[#DDE1F0] bg-white px-3 text-xs font-medium text-[#0B1437] focus:border-[#2563EB] focus:outline-none disabled:opacity-60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:focus:border-[#AA88FF] cursor-pointer"
                    >
                      {ENQUIRY_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>

                    <a
                      href={mailtoHref}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-3 text-xs font-medium text-[#0B1437] hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      Reply
                    </a>

                    {isConfirming ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex h-9 items-center rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60 cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => setConfirmDeleteId(null)}
                          className="inline-flex h-9 items-center rounded-lg border border-[#DDE1F0] bg-white px-3 text-xs font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteId(item.id)}
                        aria-label={`Delete enquiry from ${item.name}`}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE1F0] bg-white text-[#525B7A] hover:border-red-400 hover:text-red-600 disabled:opacity-60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-[#A3ABCC] dark:hover:border-red-500/70 dark:hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <p className="mt-4 whitespace-pre-wrap text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                  {item.message}
                </p>

                <p className="mt-4 border-t border-[#DDE1F0]/80 pt-3 font-mono text-[11px] text-[#525B7A] dark:border-[#202A52] dark:text-[#A3ABCC]">
                  ID: {item.id}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
