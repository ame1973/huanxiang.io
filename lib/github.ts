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
