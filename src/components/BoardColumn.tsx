"use client";

import { RepoCard } from "@/components/RepoCard";
import { formatClock } from "@/lib/format";
import type { ColumnPayload, RepoCardData } from "@/lib/types";

export function BoardColumn({
  title,
  subtitle,
  payload,
  accent,
  language,
}: {
  title: string;
  subtitle: string;
  payload: ColumnPayload;
  accent: "ember" | "lava";
  language: string | null;
}) {
  const items = language
    ? payload.items.filter((item) => item.language === language)
    : payload.items;
  const maxHeat = Math.max(...items.map((item) => item.heat), 1);

  return (
    <section className={`board-col board-col--${accent}`}>
      <header className="board-col__head">
        <div>
          <p className="board-kicker">{subtitle}</p>
          <h2>{title}</h2>
        </div>
        <div className="board-meta">
          <span>{items.length} 个项目</span>
          <span>快照 {formatClock(payload.asOf ?? payload.generatedAt)}</span>
        </div>
      </header>

      {payload.error ? (
        <div className="board-empty">这一栏暂时拉不到数据：{payload.error}</div>
      ) : items.length === 0 ? (
        <div className="board-empty">当前语言筛选下没有项目，换一个试试。</div>
      ) : (
        <div className="board-list">
          {items.map((repo: RepoCardData, index) => (
            <RepoCard
              key={repo.id}
              repo={repo}
              index={index}
              maxHeat={maxHeat}
              accent={accent}
            />
          ))}
        </div>
      )}
    </section>
  );
}
