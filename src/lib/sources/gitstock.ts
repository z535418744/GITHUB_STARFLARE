import type { RepoCardData } from "@/lib/types";

interface GitStockItem {
  rank: number;
  owner: string;
  repo: string;
  description: string | null;
  language: string | null;
  language_color: string | null;
  stars: number;
  forks: number;
  stars_gained: number;
  github_url: string;
}

interface GitStockResponse {
  date: string;
  period: string;
  items: GitStockItem[];
}

export async function fetchDailyTrending(): Promise<{
  items: RepoCardData[];
  asOf: string;
}> {
  const res = await fetch(
    "https://gitstock.org/api/v1/github/trending?period=daily&description_lang=zh",
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    },
  );

  if (!res.ok) {
    throw new Error(`GitStock 请求失败: ${res.status}`);
  }

  const data = (await res.json()) as GitStockResponse;
  const items: RepoCardData[] = (data.items ?? []).map((item) => ({
    id: `trending:${item.owner}/${item.repo}`,
    fullName: `${item.owner}/${item.repo}`,
    owner: item.owner,
    name: item.repo,
    url: item.github_url || `https://github.com/${item.owner}/${item.repo}`,
    description: item.description?.trim() || "暂无描述",
    language: item.language,
    languageColor: item.language_color,
    stars: item.stars,
    forks: item.forks,
    heat: item.stars_gained,
    heatLabel: "今日 +",
    rank: item.rank,
    source: "trending",
    topics: [],
  }));

  return { items, asOf: data.date };
}
