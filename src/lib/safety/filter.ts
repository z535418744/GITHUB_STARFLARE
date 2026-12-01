import type { RepoCardData } from "@/lib/types";

/** Heuristic blocklist for names, descriptions, and topics. Not a security guarantee. */
const BLOCK_PATTERNS: RegExp[] = [
  /\b(malware|ransomware|spyware|trojan|keylogger|botnet|rootkit)\b/i,
  /\b(crack|warez|piracy|nulled|keygen)\b/i,
  /\b(phishing|credential\s*stuff|stealer|infostealer)\b/i,
  /\b(ddos|dos\s*tool|stress\s*er)\b/i,
  /\b(onlyfans\s*leak|porn|xxx|nsfw|hentai|rape)\b/i,
  /\b(csam|child\s*porn|underage)\b/i,
  /\b(carding|cvv\s*shop|fullz)\b/i,
  /破解版|盗版|色情|黄色网站|木马|窃取密码|钓鱼网站|刷单诈骗/,
];

export interface EnrichmentFlags {
  archived?: boolean;
  disabled?: boolean;
  private?: boolean;
}

export function isBlockedText(...parts: Array<string | null | undefined>): boolean {
  const haystack = parts.filter(Boolean).join(" ");
  if (!haystack.trim()) return false;
  return BLOCK_PATTERNS.some((re) => re.test(haystack));
}

export function passesSafety(
  repo: Pick<RepoCardData, "fullName" | "description" | "topics">,
  flags?: EnrichmentFlags,
): boolean {
  if (flags?.archived || flags?.disabled || flags?.private) return false;
  if (
    isBlockedText(
      repo.fullName,
      repo.description,
      ...(repo.topics ?? []),
    )
  ) {
    return false;
  }
  return true;
}

export function filterSafeRepos(
  items: RepoCardData[],
  flagMap?: Map<string, EnrichmentFlags>,
): RepoCardData[] {
  return items
    .filter((item) => passesSafety(item, flagMap?.get(item.fullName)))
    .map((item, index) => ({ ...item, rank: index + 1 }));
}
