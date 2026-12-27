import { useState, type FormEvent } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  createEnquiryId,
  ENQUIRY_LIMITS,
  EnquiryInputSchema,
  type EnquiryInput,
} from '@shared/enquiry';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';

type FieldErrors = Partial<Record<keyof EnquiryInput, string>>;

const INITIAL_VALUES: EnquiryInput = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function EnquiryForm() {
  const [values, setValues] = useState<EnquiryInput>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleChange = (field: keyof EnquiryInput, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const parsed = EnquiryInputSchema.safeParse(values);
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof EnquiryInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    const enquiryId = createEnquiryId();
    const path = `enquiries/${enquiryId}`;

    try {
      await setDoc(doc(db, 'enquiries', enquiryId), {
        id: enquiryId,
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject,
        message: parsed.data.message,
        status: 'New',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSubmittedRef(enquiryId);
      setValues(INITIAL_VALUES);
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged with full context by handleFirestoreError
      }
      setSubmitError(
        'We could not save your enquiry right now. Please check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedRef) {
    return (
      <div
        role="status"
        className="rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-7 dark:border-[#202A52] dark:bg-[#070C24]"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#AA88FF]"
            aria-hidden="true"
          />
          <div>
            <h3 className="font-display text-lg font-semibold text-[#0B1437] dark:text-white">
              Enquiry received
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
              Thank you for reaching out to AIMultiNexa. Your message has been saved securely and will be reviewed by the admin team.
            </p>
            <p className="mt-2 font-mono text-xs text-[#525B7A] dark:text-[#A3ABCC]">
              Reference: {submittedRef}
            </p>
            <button
              type="button"
              onClick={() => setSubmittedRef(null)}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
            >
              Send another enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="enquiry-name"
            className="block text-sm font-medium text-[#0B1437] dark:text-white"
          >
            Full name
          </label>
          <input
            id="enquiry-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={ENQUIRY_LIMITS.nameMax}
            value={values.name}
            onChange={(e) => handleChange('name', e.target.value)}
            aria-invalid={Boolean(fieldErrors.name)}
            aria-describedby={fieldErrors.name ? 'enquiry-name-error' : undefined}
            placeholder="Your name"
            className="mt-1.5 h-11 w-full rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-sm text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
          />
          {fieldErrors.name && (
            <p id="enquiry-name-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="enquiry-email"
            className="block text-sm font-medium text-[#0B1437] dark:text-white"
          >
            Email address
          </label>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={ENQUIRY_LIMITS.emailMax}
            value={values.email}
            onChange={(e) => handleChange('email', e.target.value)}
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'enquiry-email-error' : undefined}
            placeholder="you@example.com"
            className="mt-1.5 h-11 w-full rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-sm text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
          />
          {fieldErrors.email && (
            <p id="enquiry-email-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="enquiry-subject"
          className="block text-sm font-medium text-[#0B1437] dark:text-white"
        >
          Subject
        </label>
        <input
          id="enquiry-subject"
          name="subject"
          type="text"
          required
          maxLength={ENQUIRY_LIMITS.subjectMax}
          value={values.subject}
          onChange={(e) => handleChange('subject', e.target.value)}
          aria-invalid={Boolean(fieldErrors.subject)}
          aria-describedby={fieldErrors.subject ? 'enquiry-subject-error' : undefined}
          placeholder="Course question, collaboration, feedback..."
          className="mt-1.5 h-11 w-full rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-sm text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
        />
        {fieldErrors.subject && (
          <p id="enquiry-subject-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {fieldErrors.subject}
          </p>
        )}
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="enquiry-message"
            className="block text-sm font-medium text-[#0B1437] dark:text-white"
          >
            Message
          </label>
          <span className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
            {values.message.length}/{ENQUIRY_LIMITS.messageMax}
          </span>
        </div>
        <textarea
          id="enquiry-message"
          name="message"
          rows={5}
          required
          maxLength={ENQUIRY_LIMITS.messageMax}
          value={values.message}
          onChange={(e) => handleChange('message', e.target.value)}
          aria-invalid={Boolean(fieldErrors.message)}
          aria-describedby={fieldErrors.message ? 'enquiry-message-error' : undefined}
          placeholder="Share the details of your enquiry..."
          className="mt-1.5 w-full resize-y rounded-lg border border-[#DDE1F0] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#0B1437] placeholder:text-[#525B7A]/60 focus:border-[#2563EB] focus:outline-none dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:placeholder:text-[#A3ABCC]/60 dark:focus:border-[#AA88FF]"
        />
        {fieldErrors.message && (
          <p id="enquiry-message-error" role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
            {fieldErrors.message}
          </p>
        )}
      </div>

      {submitError && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          {submitError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <p className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
          Your details are stored privately and visible only to the platform admin.
        </p>
        <button
          type="submit"
          disabled={submitting}
          className="brand-gradient inline-flex min-h-[44px] items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-opacity hover:opacity-95 disabled:opacity-60 cursor-pointer"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          {submitting ? 'Sending...' : 'Send enquiry'}
        </button>
      </div>
    </form>
  );
}
