export type HeatSource = "velocity" | "trending";

export interface RepoCardData {
  id: string;
  fullName: string;
  owner: string;
  name: string;
  url: string;
  description: string;
  language: string | null;
  languageColor: string | null;
  stars: number;
  forks: number | null;
  heat: number;
  heatLabel: string;
  rank: number;
  source: HeatSource;
  topics: string[];
}

export interface ColumnPayload {
  items: RepoCardData[];
  generatedAt: string;
  asOf: string | null;
  error: string | null;
}

export interface FeedResponse {
  velocity: ColumnPayload;
  trending: ColumnPayload;
  languages: string[];
  refreshedAt: string;
}
