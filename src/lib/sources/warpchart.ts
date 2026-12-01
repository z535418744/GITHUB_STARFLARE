import type { RepoCardData } from "@/lib/types";

interface WarpchartRepo {
  repo: string;
  rank: number;
  stars: number;
  velocityPerDay: number;
  language: string | null;
}

interface WarpchartVelocityResponse {
  fastest: WarpchartRepo[];
  registry?: {
    asOf?: string;
    velocityAsOf?: string;
  };
}

export async function fetchVelocityLeaders(limit = 30): Promise<{
  items: RepoCardData[];
  asOf: string | null;
}> {
  const res = await fetch(
    `https://warpchart.dev/api/v1/velocity?limit=${limit}`,
    {
      headers: { Accept: "application/json" },
      next: { revalidate: 600 },
    },
  );

  if (!res.ok) {
    throw new Error(`Warpchart 请求失败: ${res.status}`);
  }

  const data = (await res.json()) as WarpchartVelocityResponse;
  const items: RepoCardData[] = (data.fastest ?? []).map((item, index) => {
    const [owner, name] = item.repo.split("/");
    return {
      id: `velocity:${item.repo}`,
      fullName: item.repo,
      owner: owner ?? item.repo,
      name: name ?? item.repo,
      url: `https://github.com/${item.repo}`,
      description: "加载简介中…",
      language: item.language,
      languageColor: null,
      stars: item.stars,
      forks: null,
      heat: Math.round(item.velocityPerDay),
      heatLabel: "约 +",
      rank: index + 1,
      source: "velocity",
      topics: [],
    };
  });

  return {
    items,
    asOf: data.registry?.velocityAsOf ?? data.registry?.asOf ?? null,
  };
}
