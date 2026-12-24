import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { BRAND, CORE_MODULES, LEARNING_PATHS } from '@shared/curriculum';
import type { DifficultyLevel } from '@shared/schema';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

const LEVEL_OPTIONS: Array<'All' | DifficultyLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export function PathsPage() {
  useDocumentMeta({
    title: `Learning Roadmaps — ${BRAND.name}`,
    description: 'Explore Beginner, Intermediate, and Advanced roadmaps across all 10 core AI and software engineering modules.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const initialModule = searchParams.get('module') ?? 'all';
  const [selectedModule, setSelectedModule] = useState(initialModule);
  const [selectedLevel, setSelectedLevel] = useState<'All' | DifficultyLevel>('All');
  const [query, setQuery] = useState('');

  const handleModuleChange = (slug: string) => {
    setSelectedModule(slug);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('module');
    } else {
      next.set('module', slug);
    }
    setSearchParams(next, { replace: true });
  };

  const filteredPaths = useMemo(() => {
    const term = query.trim().toLowerCase();
    return LEARNING_PATHS.filter((path) => {
      if (selectedModule !== 'all' && path.moduleSlug !== selectedModule) return false;
      if (selectedLevel !== 'All' && path.level !== selectedLevel) return false;
      if (term) {
        const hay = `${path.title} ${path.summary} ${path.moduleTitle} ${path.project.title}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }, [selectedModule, selectedLevel, query]);

  return (
    <main className="mx-auto max-w-[1440px] px-6 pt-28 pb-20 sm:px-10">
      <div className="max-w-3xl">
        <p className="text-xs font-medium tracking-[0.12em] text-[#2563EB] dark:text-[#AA88FF]">
          Structured Roadmaps
        </p>
        <h1 className="hero-headline-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#0B1437] sm:text-5xl dark:text-white">
          Choose your learning path
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
          Ten core disciplines split into Beginner, Intermediate, and Advanced tracks. Lesson content is marked honestly as <span className="font-medium text-[#0B1437] dark:text-white">In progress</span> while Phase 2 database storage and authoring tools are built.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-10 space-y-4 border-y border-[#DDE1F0] py-6 dark:border-[#202A52]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#525B7A] dark:text-[#A3ABCC]"
              aria-hidden="true"
            />
            <label htmlFor="path-search" className="sr-only">
              Search roadmaps
            </label>
            <input
              id="path-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tracks or projects..."
              className="h-11 w-full rounded-lg border border-[#DDE1F0] bg-white pr-4 pl-10 text-sm text-[#0B1437] placeholder:text-[#525B7A]/70 focus:border-[#2563EB] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:placeholder:text-[#A3ABCC]/70 dark:focus:border-[#AA88FF]"
            />
          </div>

          <div
            role="group"
            aria-label="Filter by difficulty level"
            className="inline-flex self-start rounded-lg border border-[#DDE1F0] bg-[#F7F8FC] p-1 dark:border-[#202A52] dark:bg-[#0B1437]"
          >
            {LEVEL_OPTIONS.map((level) => {
              const active = selectedLevel === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setSelectedLevel(level)}
                  className={`min-h-[36px] rounded-md px-3.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'brand-gradient text-white'
                      : 'text-[#525B7A] hover:text-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </div>

        <div role="group" aria-label="Filter by module" className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => handleModuleChange('all')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              selectedModule === 'all'
                ? 'brand-gradient border-transparent text-white'
                : 'border-[#DDE1F0] bg-white text-[#525B7A] hover:text-[#0B1437] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
            }`}
          >
            All Modules
          </button>
          {CORE_MODULES.map((mod) => {
            const active = selectedModule === mod.slug;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => handleModuleChange(mod.slug)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'brand-gradient border-transparent text-white'
                    : 'border-[#DDE1F0] bg-white text-[#525B7A] hover:text-[#0B1437] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-[#A3ABCC] dark:hover:text-white'
                }`}
              >
                {String(mod.number).padStart(2, '0')}. {mod.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      <p className="mt-6 text-sm text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
        Showing {filteredPaths.length} of {LEARNING_PATHS.length} roadmaps
      </p>

      {filteredPaths.length === 0 ? (
        <div className="mt-6 rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-10 text-center dark:border-[#202A52] dark:bg-[#0B1437]">
          <p className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
            No roadmaps match your current filters
          </p>
          <button
            type="button"
            onClick={() => {
              handleModuleChange('all');
              setSelectedLevel('All');
              setQuery('');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] dark:border-[#202A52] dark:bg-[#070C24] dark:text-white cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPaths.map((path) => (
            <Link
              key={path.id}
              to={`/paths/${path.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-[#DDE1F0] bg-white p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:hover:border-[#AA88FF]/60"
            >
              <div>
                <p className="text-xs text-[#525B7A] tabular-nums dark:text-[#A3ABCC]">
                  <span>{String(path.moduleNumber).padStart(2, '0')}. {path.moduleTitle}</span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{path.level}</span>
                </p>
                <h2 className="mt-2 font-display text-lg font-semibold tracking-tight text-[#0B1437] group-hover:text-[#2563EB] dark:text-white dark:group-hover:text-[#AA88FF]">
                  {path.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
                  {path.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-[#DDE1F0]/80 pt-3.5 text-xs text-[#525B7A] tabular-nums dark:border-[#202A52] dark:text-[#A3ABCC]">
                <span>{path.lessons.length} lessons · {path.status}</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#2563EB] dark:text-[#AA88FF]">
                  Details
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
