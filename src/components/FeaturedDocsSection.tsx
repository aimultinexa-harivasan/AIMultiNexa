import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  Maximize2,
  X,
} from 'lucide-react';
import {
  TECHNICAL_DOCUMENTS,
  VISUAL_BLUEPRINTS,
  type VisualBlueprintItem,
} from '@shared/media';

interface FeaturedDocsSectionProps {
  showDocuments?: boolean;
  showBlueprints?: boolean;
  heading?: string;
}

export function FeaturedDocsSection({
  showDocuments = true,
  showBlueprints = true,
  heading = 'Technical documentation & architecture blueprints',
}: FeaturedDocsSectionProps) {
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [lightboxBlueprint, setLightboxBlueprint] = useState<VisualBlueprintItem | null>(
    null,
  );

  useEffect(() => {
    if (!lightboxBlueprint) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxBlueprint(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxBlueprint]);

  return (
    <div className="space-y-12">
      <div>
        <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
          Authored References
        </p>
        <h2 className="hero-headline-balance mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white">
          {heading}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
          Engineering documentation and visual architecture guides created by Harivasan K, available to read directly in your browser or download.
        </p>
      </div>

      {showDocuments && (
        <div className="grid gap-6 lg:grid-cols-2">
          {TECHNICAL_DOCUMENTS.map((doc) => {
            const isExpanded = expandedDocId === doc.id;
            return (
              <article
                key={doc.id}
                className="flex flex-col justify-between rounded-xl border border-[#DDE1F0] bg-white p-6 sm:p-7 dark:border-[#202A52] dark:bg-[#0B1437]"
              >
                <div>
                  <div className="flex items-start gap-3">
                    <FileText
                      className="mt-1 h-5 w-5 shrink-0 text-[#2563EB] dark:text-[#AA88FF]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                        <span>{doc.category}</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{doc.pages} pages</span>
                        <span aria-hidden="true" className="mx-1.5">·</span>
                        <span>{doc.author}</span>
                      </p>
                      <h3 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[#0B1437] dark:text-white">
                        {doc.shortTitle}
                      </h3>
                      <p className="mt-0.5 text-xs font-medium text-[#525B7A] dark:text-[#A3ABCC]">
                        {doc.subtitle}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                    {doc.summary}
                  </p>

                  <p className="mt-4 text-xs leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                    {doc.stack.join(' · ')}
                  </p>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() => setExpandedDocId(isExpanded ? null : doc.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF] cursor-pointer"
                    >
                      {doc.highlightsLabel}
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <ul className="mt-3 grid gap-1.5 border-t border-[#DDE1F0]/80 pt-3 text-xs text-[#525B7A] sm:grid-cols-2 dark:border-[#202A52] dark:text-[#A3ABCC]">
                        {doc.highlights.map((item) => (
                          <li key={item} className="truncate font-mono">
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3 border-t border-[#DDE1F0]/80 pt-5 dark:border-[#202A52]">
                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="brand-gradient inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-95"
                  >
                    Open PDF
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <a
                    href={doc.fileUrl}
                    download={doc.fileName}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    Download
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {showBlueprints &&
        VISUAL_BLUEPRINTS.map((bp) => (
          <article
            key={bp.id}
            className="grid gap-8 rounded-xl border border-[#DDE1F0] bg-white p-6 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center dark:border-[#202A52] dark:bg-[#0B1437]"
          >
            <button
              type="button"
              onClick={() => setLightboxBlueprint(bp)}
              aria-label={`Enlarge ${bp.title} diagram`}
              className="group relative block overflow-hidden rounded-lg border border-[#DDE1F0] bg-[#070C24] text-left dark:border-[#202A52] cursor-pointer"
            >
              <img
                src={bp.fileUrl}
                alt={bp.alt}
                loading="lazy"
                className="h-auto w-full object-contain transition-transform duration-200 group-hover:scale-[1.015]"
              />
              <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-lg bg-[#070C24]/85 px-3 py-1.5 text-xs font-medium text-white">
                <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                View full size
              </span>
            </button>

            <div>
              <p className="text-xs text-[#525B7A] dark:text-[#A3ABCC]">
                <span>{bp.category}</span>
                <span aria-hidden="true" className="mx-1.5">·</span>
                <span>{bp.creator}</span>
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0B1437] dark:text-white">
                {bp.title}
              </h3>
              <p className="mt-1 text-sm font-medium text-[#2563EB] dark:text-[#AA88FF]">
                {bp.subtitle}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                {bp.summary}
              </p>
              <p className="mt-3 text-xs font-medium text-[#525B7A] dark:text-[#A3ABCC]">
                {bp.budgetNote}
              </p>

              <ul className="mt-5 grid gap-1.5 border-t border-[#DDE1F0]/80 pt-4 text-xs text-[#525B7A] sm:grid-cols-2 dark:border-[#202A52] dark:text-[#A3ABCC]">
                {bp.sections.slice(0, 8).map((section) => (
                  <li key={section} className="truncate">
                    {section}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={bp.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="brand-gradient inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 hover:opacity-95"
                >
                  Open full image
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={bp.fileUrl}
                  download={bp.fileName}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#070C24] dark:text-white dark:hover:border-[#AA88FF]/60"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download PNG
                </a>
              </div>
            </div>
          </article>
        ))}

      {lightboxBlueprint && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxBlueprint.title}
          onClick={() => setLightboxBlueprint(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#070C24]/92 p-4 sm:p-8"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-5xl overflow-auto rounded-xl border border-[#202A52] bg-[#0B1437] p-3 sm:p-4"
          >
            <div className="mb-3 flex items-center justify-between gap-4 px-1">
              <p className="font-display text-sm font-semibold text-white sm:text-base">
                {lightboxBlueprint.title} — {lightboxBlueprint.subtitle}
              </p>
              <button
                type="button"
                onClick={() => setLightboxBlueprint(null)}
                aria-label="Close diagram preview"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#202A52] bg-[#070C24] text-white transition-colors hover:border-[#AA88FF] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <img
              src={lightboxBlueprint.fileUrl}
              alt={lightboxBlueprint.alt}
              className="mx-auto h-auto w-full rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
