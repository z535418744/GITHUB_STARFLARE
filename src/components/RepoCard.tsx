"use client";

import { HeatBar } from "@/components/HeatBar";
import { formatHeat, formatStars } from "@/lib/format";
import type { RepoCardData } from "@/lib/types";
import { motion } from "framer-motion";

export function RepoCard({
  repo,
  index,
  maxHeat,
  accent,
}: {
  repo: RepoCardData;
  index: number;
  maxHeat: number;
  accent: "ember" | "lava";
}) {
  const top = repo.rank <= 3;

  return (
    <motion.a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`repo-row ${top ? "repo-row--hot" : ""}`}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 12) * 0.045, duration: 0.45 }}
    >
      <div className={`rank rank--${accent}`}>#{repo.rank}</div>
      <div className="repo-main">
        <div className="repo-topline">
          <h3 className="repo-name">{repo.fullName}</h3>
          {repo.language ? (
            <span className="lang-chip">
              <i
                style={{
                  background: repo.languageColor || "var(--ember)",
                }}
              />
              {repo.language}
            </span>
          ) : null}
        </div>
        <p className="repo-desc">{repo.description}</p>
        <HeatBar value={repo.heat} max={maxHeat} accent={accent} />
      </div>
      <div className="repo-metrics">
        <div className={`heat-num heat-num--${accent}`}>
          <span className="heat-prefix">{repo.heatLabel}</span>
          <motion.span
            key={repo.heat}
            initial={{ opacity: 0.3, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {formatHeat(repo.heat)}
          </motion.span>
        </div>
        <div className="star-total">★ {formatStars(repo.stars)}</div>
      </div>
    </motion.a>
  );
}
