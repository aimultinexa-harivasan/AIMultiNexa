import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Inbox,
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
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';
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

type StatusFilter = 'All' | EnquiryStatus;

export function AdminPage() {
  useDocumentMeta({
    title: `Admin Enquiries — ${BRAND.name}`,
    description: 'Private admin console to review and manage visitor enquiries submitted on AIMultiNexa.',
  });

  const { user, authReady, isAdmin, signInWithGoogle } = useFirebase();

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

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

  const handleSignIn = async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete Google sign-in.');
    } finally {
      setSigningIn(false);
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
        <p className="text-sm text-[#525B7A] dark:text-[#A3ABCC]">Checking admin access...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-[1440px] px-6 pt-32 pb-24 sm:px-10">
        <div className="mx-auto max-w-lg rounded-xl border border-[#DDE1F0] bg-white p-8 sm:p-10 dark:border-[#202A52] dark:bg-[#0B1437]">
          <ShieldCheck className="h-6 w-6 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
          <h1 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
            Admin sign-in required
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Sign in with the verified admin Google account to view and manage enquiries submitted on the About page.
          </p>
          {error && (
            <p role="alert" className="mt-4 text-sm text-red-600 dark:text-red-400">
              {error}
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
            Admin access only
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            You are signed in as <span className="font-medium text-[#0B1437] dark:text-white">{user.email}</span>. Only the authorized administrator account can read submitted enquiries.
          </p>
          <Link
            to="/about#enquiry"
            className="mt-6 inline-flex min-h-[42px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
          >
            Back to About page
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            Admin Console
          </p>
          <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-4xl dark:text-white">
            Enquiries inbox
          </h1>
          <p className="mt-2 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            Showing up to 100 latest submissions from the About page enquiry form.
          </p>
        </div>

        <button
          type="button"
          onClick={loadEnquiries}
          disabled={loading}
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 disabled:opacity-60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          Refresh
        </button>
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
