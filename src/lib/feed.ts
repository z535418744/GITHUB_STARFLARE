import { FEED_CACHE_KEY, FEED_TTL_MS, getCached, setCached } from "@/lib/cache";
import { filterSafeRepos } from "@/lib/safety/filter";
import { enrichRepos } from "@/lib/sources/github";
import { fetchDailyTrending } from "@/lib/sources/gitstock";
import { enrichReposViaUngh } from "@/lib/sources/ungh";
import { fetchVelocityLeaders } from "@/lib/sources/warpchart";
import type { ColumnPayload, FeedResponse, RepoCardData } from "@/lib/types";

function collectLanguages(...columns: RepoCardData[][]): string[] {
  const counts = new Map<string, number>();
  for (const items of columns) {
    for (const item of items) {
      if (!item.language) continue;
      counts.set(item.language, (counts.get(item.language) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([lang]) => lang)
    .slice(0, 12);
}

function emptyColumn(error: string | null = null): ColumnPayload {
  return {
    items: [],
    generatedAt: new Date().toISOString(),
    asOf: null,
    error,
  };
}

function hasGithubToken() {
  return Boolean(process.env.GITHUB_TOKEN);
}

async function enrichDescriptions(fullNames: string[]) {
  // Primary: ungh.cc public JSON (no personal token).
  const viaUngh = await enrichReposViaUngh(fullNames);
  const missing = fullNames.filter((name) => !viaUngh.has(name));

  // Optional fallback: official GitHub API when a token is configured.
  if (missing.length && hasGithubToken()) {
    const viaGithub = await enrichRepos(missing);
    for (const [key, value] of viaGithub) {
      viaUngh.set(key, value);
    }
  }

  return viaUngh;
}

async function buildVelocityColumn(): Promise<ColumnPayload> {
  try {
    const { items, asOf } = await fetchVelocityLeaders(30);
    const enrichment = await enrichDescriptions(
      items.map((item) => item.fullName),
    );
    const flagMap = new Map(
      [...enrichment.entries()].map(([key, value]) => [key, value.flags]),
    );

    const merged = items.map((item) => {
      const extra = enrichment.get(item.fullName);
      if (!extra) {
        return {
          ...item,
          description:
            item.description === "加载简介中…" ? "暂无简介" : item.description,
        };
      }
      return {
        ...item,
        description: extra.description?.trim() || "暂无描述",
        language: extra.language ?? item.language,
        forks: extra.forks,
        topics: extra.topics,
      };
    });

    return {
      items: filterSafeRepos(merged, flagMap).slice(0, 25),
      generatedAt: new Date().toISOString(),
      asOf,
      error: null,
    };
  } catch (error) {
    return emptyColumn(
      error instanceof Error ? error.message : "增速榜暂时不可用",
    );
  }
}

async function buildTrendingColumn(): Promise<ColumnPayload> {
  try {
    const { items, asOf } = await fetchDailyTrending();
    // Fill any blank GitStock descriptions via ungh.
    const blanks = items
      .filter((item) => !item.description || item.description === "暂无描述")
      .map((item) => item.fullName);
    const enrichment =
      blanks.length > 0 ? await enrichDescriptions(blanks) : new Map();
    const flagMap = new Map(
      [...enrichment.entries()].map(([key, value]) => [key, value.flags]),
    );

    const merged = items.map((item) => {
      const extra = enrichment.get(item.fullName);
      if (!extra) return item;
      return {
        ...item,
        description: item.description || extra.description?.trim() || "暂无描述",
        topics: extra.topics.length ? extra.topics : item.topics,
        forks: extra.forks ?? item.forks,
      };
    });

    return {
      items: filterSafeRepos(merged, flagMap).slice(0, 25),
      generatedAt: new Date().toISOString(),
      asOf,
      error: null,
    };
  } catch (error) {
    return emptyColumn(
      error instanceof Error ? error.message : "Trending 暂时不可用",
    );
  }
}

export async function getFeed(options?: {
  bypassCache?: boolean;
}): Promise<FeedResponse> {
  if (!options?.bypassCache) {
    const cached = getCached<FeedResponse>(FEED_CACHE_KEY);
    if (cached) return cached;
  }

  const [velocity, trending] = await Promise.all([
    buildVelocityColumn(),
    buildTrendingColumn(),
  ]);

  const feed: FeedResponse = {
    velocity,
    trending,
    languages: collectLanguages(velocity.items, trending.items),
    refreshedAt: new Date().toISOString(),
  };

  return setCached(FEED_CACHE_KEY, feed, FEED_TTL_MS);
}
