import type { EnrichmentFlags } from "@/lib/safety/filter";
import type { GithubEnrichment } from "@/lib/sources/github";

interface UnghRepoResponse {
  repo?: {
    description: string | null;
    forks: number;
    stars: number;
  };
}

export async function enrichFromUngh(
  fullName: string,
): Promise<GithubEnrichment | null> {
  try {
    const res = await fetch(`https://ungh.cc/repos/${fullName}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "starflare-feed",
      },
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as UnghRepoResponse;
    if (!data.repo) return null;

    return {
      description: data.repo.description,
      language: null,
      forks: data.repo.forks,
      topics: [],
      flags: {} satisfies EnrichmentFlags,
    };
  } catch {
    return null;
  }
}

export async function enrichReposViaUngh(
  fullNames: string[],
  concurrency = 8,
): Promise<Map<string, GithubEnrichment>> {
  const result = new Map<string, GithubEnrichment>();
  const queue = [...fullNames];

  async function worker() {
    while (queue.length) {
      const name = queue.shift();
      if (!name) break;
      const enrichment = await enrichFromUngh(name);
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
