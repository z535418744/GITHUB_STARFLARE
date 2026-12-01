"use client";

import { BoardColumn } from "@/components/BoardColumn";
import { Hero } from "@/components/Hero";
import type { FeedResponse } from "@/lib/types";
import { useEffect, useMemo, useState, useTransition } from "react";

function looksLikeMissingDescription(feed: FeedResponse) {
  const sample = feed.velocity.items.slice(0, 8);
  if (sample.length === 0) return false;
  return sample.every((item) => {
    const text = item.description ?? "";
    return (
      !text ||
      text === "暂无简介" ||
      text === "暂无描述" ||
      text === "加载简介中…" ||
      text.includes("GITHUB_TOKEN")
    );
  });
}

export function FeedBoard({ initialFeed }: { initialFeed: FeedResponse }) {
  const [feed, setFeed] = useState(initialFeed);
  const [language, setLanguage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const languages = useMemo(() => feed.languages, [feed.languages]);

  function refresh() {
    startTransition(async () => {
      try {
        setError(null);
        const res = await fetch("/api/feed?refresh=1", { cache: "no-store" });
        if (!res.ok) throw new Error(`刷新失败 (${res.status})`);
        const next = (await res.json()) as FeedResponse;
        setFeed(next);
      } catch (err) {
        setError(err instanceof Error ? err.message : "刷新失败");
      }
    });
  }

  useEffect(() => {
    if (looksLikeMissingDescription(feed)) {
      refresh();
    }
    // Only auto-heal once on mount for stale placeholder payloads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Hero
        refreshedAt={feed.refreshedAt}
        refreshing={isPending}
        onRefresh={refresh}
      />

      <div className="toolbar" id="boards">
        <div className="lang-row" role="list">
          <button
            type="button"
            className={`lang-btn ${language === null ? "is-active" : ""}`}
            onClick={() => setLanguage(null)}
          >
            全部语言
          </button>
          {languages.map((lang) => (
            <button
              key={lang}
              type="button"
              className={`lang-btn ${language === lang ? "is-active" : ""}`}
              onClick={() => setLanguage(lang)}
            >
              {lang}
            </button>
          ))}
        </div>
        {error ? <p className="toolbar-error">{error}</p> : null}
      </div>

      <div className="board-grid">
        <BoardColumn
          title="今日增速榜"
          subtitle="Warpchart · stars / day"
          payload={feed.velocity}
          accent="ember"
          language={language}
        />
        <BoardColumn
          title="全站 Trending"
          subtitle="GitStock · Daily"
          payload={feed.trending}
          accent="lava"
          language={language}
        />
      </div>

      <footer className="site-foot">
        <p>
          数据来源：
          <a href="https://warpchart.dev/docs" target="_blank" rel="noreferrer">
            Warpchart
          </a>
          、
          <a
            href="https://gitstock.org/docs/trending"
            target="_blank"
            rel="noreferrer"
          >
            GitStock
          </a>
          、
          <a href="https://ungh.cc" target="_blank" rel="noreferrer">
            ungh.cc
          </a>
          。本站只聚合公开 JSON，不爬网页、不落库。
        </p>
        <p>
          安全过滤为启发式规则，不构成安全背书；使用任何仓库前请自行审查权限与依赖。
        </p>
      </footer>
    </>
  );
}
