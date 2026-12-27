import { ExternalLink } from 'lucide-react';
import { BRAND, BUILD_PHASES } from '@shared/curriculum';
import { EnquiryForm } from '@/src/components/EnquiryForm';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function AboutPage() {
  useDocumentMeta({
    title: `About — ${BRAND.name}`,
    description: `About ${BRAND.name}, founded by ${BRAND.founder}. Mission, engineering standards, and phased development plan.`,
  });

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
          {BRAND.tagline}
        </p>
        <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
          About {BRAND.name}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
          {BRAND.mission}
        </p>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-[#DDE1F0] bg-white shadow-sm dark:border-[#202A52]">
        <img
          src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.09.44_1cc298ed.jpeg"
          alt="AIMultiNexa — AI • Tech • Future banner"
          className="block h-auto w-full object-contain"
          loading="lazy"
        />
      </div>

      <div className="mt-14 grid gap-8 lg:grid-cols-2">
        <section className="rounded-xl border border-[#DDE1F0] bg-white p-7 dark:border-[#202A52] dark:bg-[#0B1437]">
          <h2 className="font-display text-xl font-bold text-[#0B1437] dark:text-white">
            Founder
          </h2>
          <p className="mt-3 font-display text-lg font-semibold text-[#0B1437] dark:text-white">
            {BRAND.founder}
          </p>
          <p className="mt-1 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            {BRAND.founderRole}
          </p>
          <a
            href={BRAND.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
          >
            github.com/{BRAND.githubUsername}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </section>

        <section className="rounded-xl border border-[#DDE1F0] bg-white p-7 dark:border-[#202A52] dark:bg-[#0B1437]">
          <h2 className="font-display text-xl font-bold text-[#0B1437] dark:text-white">
            Content integrity commitments
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            <li>No fabricated courses, certifications, metrics, repositories, or testimonials.</li>
            <li>Honest empty states and explicit <span className="font-medium text-[#0B1437] dark:text-white">In progress</span> labels while content is authored.</li>
            <li>Runnable code examples and primary-source documentation references.</li>
            <li>Server-side secret handling, input validation, and accessible design by default.</li>
          </ul>
        </section>
      </div>

      <section
        id="enquiry"
        aria-labelledby="enquiry-heading"
        className="mt-16 grid gap-8 rounded-xl border border-[#DDE1F0] bg-white p-7 sm:p-10 lg:grid-cols-[0.85fr_1.15fr] dark:border-[#202A52] dark:bg-[#0B1437]"
      >
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            Contact & Enquiries
          </p>
          <h2
            id="enquiry-heading"
            className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white"
          >
            Send an enquiry
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Have a question about a learning path, want to collaborate on technical content, or need help with a resource? Submit your enquiry here and it will be delivered directly to the admin inbox.
          </p>
        </div>

        <EnquiryForm />
      </section>

      <section aria-labelledby="roadmap-heading" className="mt-16">
        <h2
          id="roadmap-heading"
          className="font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white"
        >
          Platform build phases
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {BUILD_PHASES.map((item) => (
            <article
              key={item.phase}
              className="rounded-xl border border-[#DDE1F0] bg-white p-6 dark:border-[#202A52] dark:bg-[#0B1437]"
            >
              <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                Phase {item.phase} · {item.status}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-[#0B1437] dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                {item.summary}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
