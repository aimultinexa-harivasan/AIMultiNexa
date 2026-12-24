import { z } from 'zod';
import type { GitHubRepo, ReposQuery, ReposResponse } from '../shared/schema.ts';
import { log } from './logger.ts';

const GITHUB_RAW_REPO_SCHEMA = z.object({
  id: z.number().int(),
  name: z.string(),
  full_name: z.string(),
  description: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  html_url: z.string().url(),
  homepage: z.string().nullable().optional(),
  topics: z.array(z.string()).optional(),
  stargazers_count: z.number().int().nonnegative().optional(),
  forks_count: z.number().int().nonnegative().optional(),
  archived: z.boolean().optional(),
  fork: z.boolean().optional(),
  updated_at: z.string(),
  pushed_at: z.string().nullable().optional(),
});

const GITHUB_REPOS_LIST_SCHEMA = z.array(GITHUB_RAW_REPO_SCHEMA);

interface RepoCacheEntry {
  repos: GitHubRepo[];
  fetchedAt: string;
  expiresAt: number;
}

const DEFAULT_CACHE_TTL_MS = 10 * 60 * 1000;
const ALLOWED_GITHUB_HOST = 'api.github.com';
const SAFE_USERNAME_PATTERN = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

const cache = new Map<string, RepoCacheEntry>();

export function normalizeGitHubRepo(raw: z.infer<typeof GITHUB_RAW_REPO_SCHEMA>): GitHubRepo {
  let safeHomepage: string | null = null;
  if (raw.homepage && raw.homepage.trim().length > 0) {
    try {
      const parsed = new URL(raw.homepage.trim());
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        safeHomepage = parsed.toString();
      }
    } catch {
      safeHomepage = null;
    }
  }

  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    description: raw.description?.trim() ? raw.description.trim() : null,
    language: raw.language?.trim() ? raw.language.trim() : null,
    htmlUrl: raw.html_url,
    homepage: safeHomepage,
    topics: Array.isArray(raw.topics) ? raw.topics : [],
    stargazersCount: raw.stargazers_count ?? 0,
    forksCount: raw.forks_count ?? 0,
    archived: Boolean(raw.archived),
    fork: Boolean(raw.fork),
    updatedAt: raw.updated_at,
    pushedAt: raw.pushed_at ?? raw.updated_at,
  };
}

export function filterGitHubRepos(repos: GitHubRepo[], query: ReposQuery): GitHubRepo[] {
  const includeForks = query.includeForks !== 'false';
  const languageFilter = query.language && query.language !== 'All' ? query.language.toLowerCase() : null;
  const searchTerm = query.q ? query.q.toLowerCase() : null;

  return repos.filter((repo) => {
    if (!includeForks && repo.fork) return false;
    if (languageFilter) {
      if (!repo.language || repo.language.toLowerCase() !== languageFilter) {
        return false;
      }
    }
    if (searchTerm) {
      const haystack = [
        repo.name,
        repo.description ?? '',
        repo.language ?? '',
        repo.topics.join(' '),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });
}

export function clearGitHubRepoCache(): void {
  cache.clear();
}

export function normalizeGitHubUsername(input: string): string {
  const trimmed = input.trim();
  let candidate = trimmed;

  if (/^https?:\/\//i.test(trimmed)) {
    let parsed: URL;
    try {
      parsed = new URL(trimmed);
    } catch {
      throw new Error('Invalid GitHub username configuration.');
    }
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') {
      throw new Error('Invalid GitHub username configuration.');
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length !== 1) {
      throw new Error('Invalid GitHub username configuration.');
    }
    candidate = segments[0] ?? '';
  } else if (candidate.startsWith('@')) {
    candidate = candidate.slice(1);
  }

  candidate = candidate.trim();
  if (!SAFE_USERNAME_PATTERN.test(candidate)) {
    throw new Error('Invalid GitHub username configuration.');
  }
  return candidate;
}

export async function fetchGitHubRepos(
  username: string,
  options?: {
    token?: string;
    cacheTtlMs?: number;
    fetchImpl?: typeof fetch;
  },
): Promise<ReposResponse> {
  const normalizedUser = normalizeGitHubUsername(username);

  const cacheTtlMs =
    options?.cacheTtlMs && Number.isFinite(options.cacheTtlMs) && options.cacheTtlMs > 0
      ? options.cacheTtlMs
      : DEFAULT_CACHE_TTL_MS;

  const existing = cache.get(normalizedUser);
  const now = Date.now();
  if (existing && existing.expiresAt > now) {
    return {
      username: normalizedUser,
      repos: existing.repos,
      cached: true,
      stale: false,
      fetchedAt: existing.fetchedAt,
    };
  }

  const endpoint = new URL(
    `https://${ALLOWED_GITHUB_HOST}/users/${encodeURIComponent(normalizedUser)}/repos`,
  );
  endpoint.searchParams.set('sort', 'updated');
  endpoint.searchParams.set('direction', 'desc');
  endpoint.searchParams.set('per_page', '100');

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'AIMultiNexa-Platform',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (options?.token && options.token.trim().length > 0) {
    headers.Authorization = `Bearer ${options.token.trim()}`;
  }

  const fetchFn = options?.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetchFn(endpoint.toString(), {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (existing) {
        log('warn', 'GitHub API request failed; serving stale cache', {
          status: response.status,
          username: normalizedUser,
        });
        return {
          username: normalizedUser,
          repos: existing.repos,
          cached: true,
          stale: true,
          fetchedAt: existing.fetchedAt,
        };
      }
      throw new Error(`GitHub API responded with status ${response.status}.`);
    }

    const payload: unknown = await response.json();
    const parsed = GITHUB_REPOS_LIST_SCHEMA.parse(payload);
    const repos = parsed
      .map(normalizeGitHubRepo)
      .sort((a, b) => new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime());
    const fetchedAt = new Date().toISOString();

    cache.set(normalizedUser, {
      repos,
      fetchedAt,
      expiresAt: now + cacheTtlMs,
    });

    return {
      username: normalizedUser,
      repos,
      cached: false,
      stale: false,
      fetchedAt,
    };
  } catch (err) {
    if (existing) {
      log('warn', 'GitHub fetch errored; serving stale cache', {
        username: normalizedUser,
        reason: err instanceof Error ? err.message : 'unknown error',
      });
      return {
        username: normalizedUser,
        repos: existing.repos,
        cached: true,
        stale: true,
        fetchedAt: existing.fetchedAt,
      };
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
