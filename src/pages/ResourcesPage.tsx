import { Download, ExternalLink, FileText, Image as ImageIcon, PlaySquare } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import {
  TECHNICAL_DOCUMENTS,
  VISUAL_BLUEPRINTS,
  YOUTUBE_CHANNEL_HANDLE,
  YOUTUBE_CHANNEL_URL,
  YOUTUBE_SHORTS,
} from '@shared/media';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

export function ResourcesPage() {
  useDocumentMeta({
    title: `Resources — ${BRAND.name}`,
    description:
      'Direct links to AIMultiNexa technical documentation PDFs, architecture diagrams, YouTube Shorts, and GitHub repositories.',
  });

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="mb-12 max-w-3xl">
        <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
          Direct Links
        </p>
        <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
          Learning resources
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
          Quick access to published PDF handbooks, infrastructure diagrams, YouTube Shorts, and the {BRAND.githubUsername} GitHub profile.
        </p>
      </div>

      <div className="space-y-14">
        <section aria-labelledby="resources-docs-heading">
          <div className="mb-5 flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
            <h2
              id="resources-docs-heading"
              className="font-display text-xl font-bold tracking-tight text-[#0B1437] dark:text-white"
            >
              Technical PDFs
            </h2>
          </div>

          <ul className="divide-y divide-[#DDE1F0] rounded-xl border border-[#DDE1F0] bg-white dark:divide-[#202A52] dark:border-[#202A52] dark:bg-[#0B1437]">
            {TECHNICAL_DOCUMENTS.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    {doc.title}
                  </p>
                  <p className="mt-1 text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                    {doc.category} · {doc.pages} pages · {doc.author}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2.5">
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-gradient inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white whitespace-nowrap hover:opacity-95"
                  >
                    Open
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={doc.fileUrl}
                    download={doc.fileName}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-xs font-medium text-[#0B1437] whitespace-nowrap hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="resources-blueprints-heading">
          <div className="mb-5 flex items-center gap-2.5">
            <ImageIcon className="h-5 w-5 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
            <h2
              id="resources-blueprints-heading"
              className="font-display text-xl font-bold tracking-tight text-[#0B1437] dark:text-white"
            >
              Architecture blueprints
            </h2>
          </div>

          <ul className="divide-y divide-[#DDE1F0] rounded-xl border border-[#DDE1F0] bg-white dark:divide-[#202A52] dark:border-[#202A52] dark:bg-[#0B1437]">
            {VISUAL_BLUEPRINTS.map((bp) => (
              <li
                key={bp.id}
                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div className="min-w-0">
                  <p className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    {bp.title} — {bp.subtitle}
                  </p>
                  <p className="mt-1 text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                    {bp.category} · {bp.creator} · {bp.budgetNote}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2.5">
                  <a
                    href={bp.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-gradient inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white whitespace-nowrap hover:opacity-95"
                  >
                    View PNG
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={bp.fileUrl}
                    download={bp.fileName}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-xs font-medium text-[#0B1437] whitespace-nowrap hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="resources-videos-heading">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <PlaySquare className="h-5 w-5 text-[#2563EB] dark:text-[#AA88FF]" aria-hidden="true" />
              <h2
                id="resources-videos-heading"
                className="font-display text-xl font-bold tracking-tight text-[#0B1437] dark:text-white"
              >
                YouTube Shorts
              </h2>
            </div>
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
            >
              {YOUTUBE_CHANNEL_HANDLE}
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <ul className="divide-y divide-[#DDE1F0] rounded-xl border border-[#DDE1F0] bg-white dark:divide-[#202A52] dark:border-[#202A52] dark:bg-[#0B1437]">
            {YOUTUBE_SHORTS.map((video) => (
              <li
                key={video.id}
                className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
              >
                <div>
                  <p className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
                    {video.title}
                  </p>
                  <p className="mt-1 text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                    {video.series} · {video.part}
                  </p>
                </div>
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 self-start rounded-lg border border-[#DDE1F0] bg-white px-3.5 text-xs font-medium text-[#0B1437] whitespace-nowrap hover:border-[#2563EB]/60 sm:self-center dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                >
                  Watch Short
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="resources-github-heading">
          <h2
            id="resources-github-heading"
            className="font-display text-xl font-bold tracking-tight text-[#0B1437] dark:text-white"
          >
            Source code
          </h2>
          <p className="mt-2 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            Explore all public repositories at{' '}
            <a
              href={BRAND.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
            >
              {BRAND.githubUrl}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
