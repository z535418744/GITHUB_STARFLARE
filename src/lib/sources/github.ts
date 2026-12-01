import type { EnrichmentFlags } from "@/lib/safety/filter";

export interface GithubEnrichment {
  description: string | null;
  language: string | null;
  forks: number;
  topics: string[];
  flags: EnrichmentFlags;
}

interface GithubRepoResponse {
  description: string | null;
  language: string | null;
  forks_count: number;
  archived: boolean;
  disabled: boolean;
  private: boolean;
  topics?: string[];
}

function authHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "starflare-feed",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export async function enrichRepo(
  fullName: string,
): Promise<GithubEnrichment | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${fullName}`, {
      headers: authHeaders(),
      next: { revalidate: 600 },
    });

    if (!res.ok) return null;

    const data = (await res.json()) as GithubRepoResponse;
    return {
      description: data.description,
      language: data.language,
      forks: data.forks_count,
      topics: data.topics ?? [],
      flags: {
        archived: data.archived,
        disabled: data.disabled,
        private: data.private,
      },
    };
  } catch {
    return null;
  }
}

export async function enrichRepos(
  fullNames: string[],
  concurrency = 6,
): Promise<Map<string, GithubEnrichment>> {
  const result = new Map<string, GithubEnrichment>();
  const queue = [...fullNames];

  async function worker() {
    while (queue.length) {
      const name = queue.shift();
      if (!name) break;
      const enrichment = await enrichRepo(name);
      if (enrichment) result.set(name, enrichment);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(concurrency, fullNames.length) }, () =>
      worker(),
    ),
  );

  return result;
}
