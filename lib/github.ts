export interface RepoStatus {
  stars: number | null;
  latestRelease: string | null;
  releaseDate: string | null;
  updatedAt: string | null;
}

/** Build-time GitHub status. Falls back to nulls so the build never fails on API issues. */
export async function getRepoStatus(repo: string): Promise<RepoStatus> {
  const fallback: RepoStatus = { stars: null, latestRelease: null, releaseDate: null, updatedAt: null };
  try {
    const headers = { Accept: 'application/vnd.github+json' };
    const [repoRes, releaseRes] = await Promise.all([
      fetch(`https://api.github.com/repos/${repo}`, { headers }),
      fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers }),
    ]);
    const repoJson = repoRes.ok ? await repoRes.json() : null;
    const releaseJson = releaseRes.ok ? await releaseRes.json() : null;
    return {
      stars: typeof repoJson?.stargazers_count === 'number' ? repoJson.stargazers_count : null,
      latestRelease: releaseJson?.tag_name ?? null,
      releaseDate: releaseJson?.published_at ?? null,
      updatedAt: repoJson?.pushed_at ?? null,
    };
  } catch {
    return fallback;
  }
}

export interface CommitEntry {
  repo: string;
  message: string;
  date: string;
  url: string;
}

/** Recent commits for the two public products only. */
export async function getRecentCommits(repos: string[], perRepo = 3): Promise<CommitEntry[]> {
  const all: CommitEntry[] = [];
  await Promise.all(
    repos.map(async (repo) => {
      try {
        const res = await fetch(
          `https://api.github.com/repos/${repo}/commits?per_page=${perRepo}`,
          { headers: { Accept: 'application/vnd.github+json' } },
        );
        if (!res.ok) return;
        const json = await res.json();
        for (const c of json) {
          all.push({
            repo: repo.split('/')[1],
            message: String(c.commit?.message ?? '').split('\n')[0],
            date: c.commit?.author?.date ?? '',
            url: c.html_url ?? `https://github.com/${repo}`,
          });
        }
      } catch {
        /* activity section simply shows fewer entries */
      }
    }),
  );
  return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
}
