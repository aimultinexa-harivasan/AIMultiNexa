import { useState } from 'react';
import { BRAND } from '@shared/curriculum';
import { FeaturedDocsSection } from '@/src/components/FeaturedDocsSection';
import { YouTubeShortsSection } from '@/src/components/YouTubeShortsSection';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

type LibraryFilter = 'All' | 'Documents' | 'Infographics' | 'Videos';

const FILTERS: LibraryFilter[] = ['All', 'Documents', 'Infographics', 'Videos'];

export function LibraryPage() {
  useDocumentMeta({
    title: `Library — ${BRAND.name}`,
    description:
      'Browse technical documentation PDFs, self-hosted architecture blueprints, and Google Cloud Series YouTube Shorts from AIMultiNexa.',
  });

  const [filter, setFilter] = useState<LibraryFilter>('All');

  const showDocs = filter === 'All' || filter === 'Documents';
  const showBlueprints = filter === 'All' || filter === 'Infographics';
  const showVideos = filter === 'All' || filter === 'Videos';

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-3xl">
          <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
            Learning Library
          </p>
          <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
            Guides, blueprints & video Shorts
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Original engineering documentation, the Raspberry Pi Personal Cloud Server blueprint, and the Google Cloud Series YouTube Shorts created by {BRAND.founder}.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter library items"
          className="inline-flex flex-wrap self-start rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] p-1 dark:border-[#202A52] dark:bg-[#0B1437]"
        >
          {FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`min-h-[36px] rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'brand-gradient text-white'
                    : 'text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-20">
        {(showDocs || showBlueprints) && (
          <FeaturedDocsSection
            showDocuments={showDocs}
            showBlueprints={showBlueprints}
            heading={
              filter === 'Documents'
                ? 'Technical documentation PDFs'
                : filter === 'Infographics'
                  ? 'Visual architecture blueprints'
                  : 'Technical documentation & architecture blueprints'
            }
          />
        )}

        {showVideos && (
          <section className={showDocs || showBlueprints ? 'border-t border-[#DDE1F0] pt-16 dark:border-[#202A52]' : ''}>
            <YouTubeShortsSection />
          </section>
        )}
      </div>
    </main>
  );
}
