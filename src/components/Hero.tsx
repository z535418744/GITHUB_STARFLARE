"use client";

import { formatClock } from "@/lib/format";
import { motion } from "framer-motion";

export function Hero({
  refreshedAt,
  refreshing,
  onRefresh,
}: {
  refreshedAt: string;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  return (
    <header className="hero">
      <div className="hero-glow" aria-hidden />
      <div className="hero-embers" aria-hidden />
      <div className="hero-inner">
        <motion.p
          className="hero-brand"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
        >
          STARFLARE
        </motion.p>
        <motion.p
          className="hero-zh"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.5 }}
        >
          星火榜
        </motion.p>
        <motion.p
          className="hero-copy"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.5 }}
        >
          盯着全 GitHub 今天蹿得最快的仓库——增速榜 + Daily Trending，双栏同屏烧起来。
        </motion.p>
        <motion.div
          className="hero-actions"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.28, duration: 0.45 }}
        >
          <a className="btn btn-primary" href="#boards">
            看今日爆火
          </a>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onRefresh}
            disabled={refreshing}
          >
            {refreshing ? "刷新中…" : "强制刷新"}
          </button>
          <span className="hero-stamp">数据刷新于 {formatClock(refreshedAt)}</span>
        </motion.div>
      </div>
    </header>
  );
}
