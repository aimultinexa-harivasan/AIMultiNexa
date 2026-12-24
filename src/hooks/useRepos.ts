import { useQuery } from '@tanstack/react-query';
import { ApiErrorSchema, ReposResponseSchema, type ReposResponse } from '@shared/schema';

export interface ReposFilterParams {
  q?: string;
  language?: string;
  includeForks?: boolean;
}

async function fetchReposFromApi(params: ReposFilterParams): Promise<ReposResponse> {
  const search = new URLSearchParams();
  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.language && params.language !== 'All') search.set('language', params.language);
  if (params.includeForks === false) search.set('includeForks', 'false');

  const queryString = search.toString();
  const url = queryString ? `/api/repos?${queryString}` : '/api/repos';

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  const json: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const parsedError = ApiErrorSchema.safeParse(json);
    const message = parsedError.success
      ? parsedError.data.error.message
      : 'Unable to load GitHub repositories right now.';
    throw new Error(message);
  }

  return ReposResponseSchema.parse(json);
}

export function useRepos(params: ReposFilterParams = {}) {
  return useQuery({
    queryKey: ['github-repos', params.q ?? '', params.language ?? 'All', params.includeForks ?? true],
    queryFn: () => fetchReposFromApi(params),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
