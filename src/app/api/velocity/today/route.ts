import { getFeed } from "@/lib/feed";
import { NextResponse } from "next/server";

export async function GET() {
  const feed = await getFeed();
  return NextResponse.json(feed.velocity);
}
