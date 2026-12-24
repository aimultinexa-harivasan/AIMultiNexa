import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, FileText } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { TECHNICAL_DOCUMENTS, YOUTUBE_CHANNEL_HANDLE, YOUTUBE_CHANNEL_URL } from '@shared/media';
import { YouTubeShortsSection } from '@/src/components/YouTubeShortsSection';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function BlogPage() {
  useDocumentMeta({
    title: `Blog & Videos — ${BRAND.name}`,
    description:
      'Watch Google Cloud Series YouTube Shorts right on AIMultiNexa and read technical documentation PDFs created by Harivasan K.',
  });

  return (
    <main className="mx-auto max-w-[1440px] space-y-20 px-6 pt-28 pb-20 sm:px-10">
      <section aria-labelledby="blog-heading">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
              Blog & Videos
            </p>
            <h1
              id="blog-heading"
              className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white"
            >
              Watch videos & read engineering notes
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
              Stream the Google Cloud Series YouTube Shorts directly here on {BRAND.name}, or explore the published technical documentation by {BRAND.founder}.
            </p>
          </div>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="brand-gradient inline-flex min-h-[42px] items-center gap-2 self-start rounded-lg px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-95"
          >
            Subscribe {YOUTUBE_CHANNEL_HANDLE}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <YouTubeShortsSection
          heading="Google Cloud Series — Watch in Browser"
          description="Embedded vertical walkthroughs covering Cloud Logging (Part 11), Cloud DNS (Part 12), and Cloud Functions (Part 14)."
        />
      </section>

      <section
        aria-labelledby="blog-docs-heading"
        className="border-t border-[#DDE1F0] pt-16 dark:border-[#202A52]"
      >
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
              Written Notes
            </p>
            <h2
              id="blog-docs-heading"
              className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white"
            >
              Featured technical guides
            </h2>
          </div>

          <Link
            to="/library"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
          >
            Browse full library
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {TECHNICAL_DOCUMENTS.map((doc) => (
            <article
              key={doc.id}
              className="flex flex-col justify-between rounded-xl border border-[#DDE1F0] bg-white p-6 dark:border-[#202A52] dark:bg-[#0B1437]"
            >
              <div>
                <div className="flex items-start gap-3">
                  <FileText
                    className="mt-1 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#AA88FF]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                      {doc.category} · {doc.pages} pages · {doc.author}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg font-semibold tracking-tight text-[#0B1437] dark:text-white">
                      {doc.shortTitle}
                    </h3>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                  {doc.summary}
                </p>
              </div>

              <div className="mt-5 border-t border-[#DDE1F0]/80 pt-4 dark:border-[#202A52]">
                <a
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
                >
                  Open PDF
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
