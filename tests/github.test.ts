import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearGitHubRepoCache,
  fetchGitHubRepos,
  filterGitHubRepos,
  normalizeGitHubRepo,
  normalizeGitHubUsername,
} from '../server/github.ts';

describe('server GitHub integration', () => {
  beforeEach(() => {
    clearGitHubRepoCache();
  });

  it('normalizes raw repository fields and drops unsafe homepage URLs', () => {
    const repo = normalizeGitHubRepo({
      id: 1,
      name: 'demo-repo',
      full_name: 'harivasan1/demo-repo',
      description: '  Example description  ',
      language: 'TypeScript',
      html_url: 'https://github.com/harivasan1/demo-repo',
      homepage: 'javascript:alert(1)',
      topics: ['ai', 'web'],
      stargazers_count: 5,
      forks_count: 2,
      archived: false,
      fork: false,
      updated_at: '2026-01-01T00:00:00Z',
      pushed_at: '2026-01-02T00:00:00Z',
    });

    expect(repo.description).toBe('Example description');
    expect(repo.homepage).toBeNull();
    expect(repo.stargazersCount).toBe(5);
  });

  it('filters repositories by language, query, and fork status', () => {
    const repos = [
      normalizeGitHubRepo({
        id: 1,
        name: 'rag-engine',
        full_name: 'harivasan1/rag-engine',
        description: 'Retrieval pipeline',
        language: 'Python',
        html_url: 'https://github.com/harivasan1/rag-engine',
        fork: false,
        updated_at: '2026-01-02T00:00:00Z',
      }),
      normalizeGitHubRepo({
        id: 2,
        name: 'web-fork',
        full_name: 'harivasan1/web-fork',
        description: 'Forked starter',
        language: 'TypeScript',
        html_url: 'https://github.com/harivasan1/web-fork',
        fork: true,
        updated_at: '2026-01-01T00:00:00Z',
      }),
    ];

    expect(filterGitHubRepos(repos, { language: 'Python' })).toHaveLength(1);
    expect(filterGitHubRepos(repos, { q: 'retrieval' })).toHaveLength(1);
    expect(filterGitHubRepos(repos, { includeForks: 'false' })).toHaveLength(1);
  });

  it('caches successful responses and serves stale cache when upstream fails', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValueOnce(
      new Response(
        JSON.stringify([
          {
            id: 10,
            name: 'cached-repo',
            full_name: 'harivasan1/cached-repo',
            description: 'First fetch',
            language: 'TypeScript',
            html_url: 'https://github.com/harivasan1/cached-repo',
            updated_at: '2026-01-02T00:00:00Z',
            pushed_at: '2026-01-02T00:00:00Z',
          },
        ]),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const first = await fetchGitHubRepos('harivasan1', {
      cacheTtlMs: 60_000,
      fetchImpl: mockFetch,
    });
    expect(first.cached).toBe(false);
    expect(first.stale).toBe(false);
    expect(first.repos).toHaveLength(1);

    const second = await fetchGitHubRepos('harivasan1', {
      cacheTtlMs: 60_000,
      fetchImpl: mockFetch,
    });
    expect(second.cached).toBe(true);
    expect(mockFetch).toHaveBeenCalledTimes(1);

    // Force fresh check with tiny TTL that fails upstream -> should serve stale cache
    clearGitHubRepoCache();
    const shortFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([
            {
              id: 11,
              name: 'stale-repo',
              full_name: 'harivasan1/stale-repo',
              description: 'Snapshot',
              language: 'Python',
              html_url: 'https://github.com/harivasan1/stale-repo',
              updated_at: '2026-01-02T00:00:00Z',
              pushed_at: '2026-01-02T00:00:00Z',
            },
          ]),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(new Response('Rate limited', { status: 403 }));

    await fetchGitHubRepos('harivasan1', { cacheTtlMs: 1, fetchImpl: shortFetch });
    await new Promise((resolve) => setTimeout(resolve, 10));
    const staleResp = await fetchGitHubRepos('harivasan1', { cacheTtlMs: 1, fetchImpl: shortFetch });
    expect(staleResp.cached).toBe(true);
    expect(staleResp.stale).toBe(true);
    expect(staleResp.repos[0]?.name).toBe('stale-repo');
  });

  it('normalizes GitHub profile URLs and @handles to a plain username', () => {
    expect(normalizeGitHubUsername('harivasan1')).toBe('harivasan1');
    expect(normalizeGitHubUsername(' @harivasan1 ')).toBe('harivasan1');
    expect(normalizeGitHubUsername('https://github.com/harivasan1')).toBe('harivasan1');
    expect(normalizeGitHubUsername('https://github.com/harivasan1/')).toBe('harivasan1');
    expect(normalizeGitHubUsername('http://www.github.com/harivasan1?tab=repositories')).toBe(
      'harivasan1',
    );
  });

  it('rejects invalid GitHub usernames', async () => {
    await expect(fetchGitHubRepos('../bad')).rejects.toThrow();
    await expect(fetchGitHubRepos('https://evil.com/harivasan1')).rejects.toThrow();
    await expect(fetchGitHubRepos('https://github.com/harivasan1/repo')).rejects.toThrow();
  });
});
