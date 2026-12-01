import type { Metadata } from "next";
import { Bebas_Neue } from "next/font/google";
import "./globals.css";

const display = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "STARFLARE 星火榜 · GitHub 今日爆火",
  description:
    "全 GitHub 日维度增速榜 + Daily Trending 双栏聚合。公开 API，无爬虫，无数据库。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-CN" className={`${display.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
