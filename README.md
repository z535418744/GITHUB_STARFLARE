# GITHUB_STARFLARE · STARFLARE 星火榜

全 GitHub **日维度**爆火双栏页：

- **今日增速榜** — [Warpchart](https://warpchart.dev/docs) `GET /api/v1/velocity`
- **全站 Trending** — [GitStock](https://gitstock.org/docs/trending) `GET /api/v1/github/trending?period=daily`
- **项目简介** — [ungh.cc](https://ungh.cc) 公开仓库元数据（无需个人 Token）
- **可选增强** — 配置 `GITHUB_TOKEN` 时，简介拉取失败会回退到 [GitHub REST API](https://docs.github.com/en/rest)

不爬网页、不落数据库；服务端内存缓存约 10 分钟。

## 本地运行

```bash
npm install
npm run dev
# 可选：cp .env.example .env.local 并填 GITHUB_TOKEN
```

打开 [http://localhost:3000](http://localhost:3000)。

## API

- `GET /api/feed` — 双栏聚合
- `GET /api/feed?refresh=1` — 绕过进程内缓存强制刷新
- `GET /api/velocity/today`
- `GET /api/trending/daily`

## 安全说明

服务端对仓库名、描述、topics 做启发式敏感词过滤，并丢弃 GitHub 标记为 `archived` / `disabled` / `private` 的仓库。这**不是**安全审计，请自行审查依赖与权限。
