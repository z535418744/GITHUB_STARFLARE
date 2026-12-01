import { FeedBoard } from "@/components/FeedBoard";
import { getFeed } from "@/lib/feed";
import { connection } from "next/server";
import { Suspense } from "react";

async function LiveFeed() {
  await connection();
  const feed = await getFeed();
  return <FeedBoard initialFeed={feed} />;
}

function FeedFallback() {
  return (
    <div className="hero">
      <div className="hero-inner">
        <p className="hero-brand">STARFLARE</p>
        <p className="hero-zh">星火榜</p>
        <p className="hero-copy">正在点燃今日榜单…</p>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="page-shell flex-1">
      <Suspense fallback={<FeedFallback />}>
        <LiveFeed />
      </Suspense>
    </main>
  );
}
