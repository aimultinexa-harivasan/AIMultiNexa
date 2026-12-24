import { useMemo, useState } from 'react';
import { ExternalLink, RefreshCw, Search } from 'lucide-react';
import { BRAND } from '@shared/curriculum';
import { useRepos } from '@/src/hooks/useRepos';

interface GitHubReposSectionProps {
  limit?: number;
  showControls?: boolean;
  heading?: string;
}

export function GitHubReposSection({
  limit,
  showControls = false,
  heading = 'GitHub repositories',
}: GitHubReposSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const query = useRepos({
    q: showControls ? searchTerm : undefined,
    includeForks: true,
  });

  const visibleRepos = useMemo(() => {
    const items = query.data?.repos ?? [];
    return typeof limit === 'number' ? items.slice(0, limit) : items;
  }, [query.data?.repos, limit]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1437] sm:text-3xl dark:text-white">
            {heading}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#525B7A] dark:text-[#A3ABCC]">
            Project repository names loaded live from{' '}
            <a
              href={BRAND.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#2563EB] hover:underline dark:text-[#AA88FF]"
            >
              github.com/{BRAND.githubUsername}
            </a>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => query.refetch()}
          disabled={query.isFetching}
          className="inline-flex min-h-[40px] items-center gap-2 self-start rounded-lg border border-[#DDE1F0] bg-white px-4 text-sm font-medium text-[#0B1437] whitespace-nowrap shrink-0 transition-colors hover:border-[#2563EB]/60 disabled:opacity-60 dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:hover:border-[#AA88FF]/60 cursor-pointer"
        >
          <RefreshCw
            className={`h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          Refresh
        </button>
      </div>

      {showControls && (
        <div className="relative w-full sm:max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#525B7A] dark:text-[#A3ABCC]"
            aria-hidden="true"
          />
          <label htmlFor="repo-search" className="sr-only">
            Filter repository names
          </label>
          <input
            id="repo-search"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter repository names..."
            className="h-11 w-full rounded-lg border border-[#DDE1F0] bg-white pr-4 pl-10 text-sm text-[#0B1437] placeholder:text-[#525B7A]/70 focus:border-[#2563EB] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-white dark:placeholder:text-[#A3ABCC]/70 dark:focus:border-[#AA88FF]"
          />
        </div>
      )}

      {query.isLoading && (
        <div aria-live="polite" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((idx) => (
            <div
              key={idx}
              className="h-14 rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] animate-pulse dark:border-[#202A52] dark:bg-[#0B1437]"
            />
          ))}
        </div>
      )}

      {query.isError && !query.isLoading && (
        <div
          role="alert"
          className="rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-6 text-sm text-[#0B1437] dark:border-[#202A52] dark:bg-[#0B1437] dark:text-[#F4F6FC]"
        >
          <p className="font-display text-base font-semibold">Unable to load repositories</p>
          <p className="mt-1.5 text-[#525B7A] dark:text-[#A3ABCC]">
            {query.error instanceof Error
              ? query.error.message
              : 'The GitHub API did not respond.'}{' '}
            Visit{' '}
            <a
              href={BRAND.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#2563EB] underline dark:text-[#AA88FF]"
            >
              github.com/{BRAND.githubUsername}
            </a>{' '}
            directly.
          </p>
        </div>
      )}

      {!query.isLoading && !query.isError && visibleRepos.length === 0 && (
        <div className="rounded-xl border border-[#DDE1F0] bg-[#F7F8FC] p-8 text-center dark:border-[#202A52] dark:bg-[#0B1437]">
          <p className="font-display text-base font-semibold text-[#0B1437] dark:text-white">
            No matching repositories found
          </p>
          <p className="mt-1 text-sm text-[#525B7A] dark:text-[#A3ABCC]">
            {searchTerm
              ? 'Try clearing your search filter.'
              : `No public repositories were returned for ${BRAND.githubUsername} right now.`}
          </p>
        </div>
      )}

      {!query.isLoading && !query.isError && visibleRepos.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleRepos.map((repo) => (
            <li key={repo.id}>
              <a
                href={repo.htmlUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-[56px] items-center justify-between gap-3 rounded-xl border border-[#DDE1F0] bg-white px-5 py-3.5 transition-colors hover:border-[#2563EB]/60 dark:border-[#202A52] dark:bg-[#0B1437] dark:hover:border-[#AA88FF]/60"
              >
                <span className="font-display text-sm font-semibold tracking-tight text-[#0B1437] break-all group-hover:text-[#2563EB] sm:text-base dark:text-white dark:group-hover:text-[#AA88FF]">
                  {repo.name}
                </span>
                <ExternalLink
                  className="h-4 w-4 shrink-0 text-[#525B7A] transition-colors group-hover:text-[#2563EB] dark:text-[#A3ABCC] dark:group-hover:text-[#AA88FF]"
                  aria-hidden="true"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
