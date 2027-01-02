# Changelog · 更新日志

本文件记录 **Meridian Showcase（子午展台）** Bubo CMS 主题的版本变更。
This file documents the version history of the **Meridian Showcase** Bubo CMS theme.

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [SemVer](https://semver.org/lang/zh-CN/)。
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [SemVer](https://semver.org/).

---

## [1.1.2] - 2027-01-01 · 首次公开发布 / First Public Release

**Meridian Showcase（子午展台）** 是面向独立开发者与多产品矩阵的旗舰级 [Bubo CMS](https://v5ai.xin) 个人官网主题，严格遵循 **《Bubo CMS 主题开发规范 v1》** 打造。本版本为**首次公开发布**。

**Meridian Showcase** is a flagship personal portal & multi-product showcase theme for [Bubo CMS](https://v5ai.xin), built strictly to the **Bubo CMS Theme Development Spec v1**. This is its **first public release**.

### ✨ 核心特性 / Key Features

- **首屏等宽全幅滚动 Banner** — 支持自动轮播、悬停暂停、左右切换、触屏滑动、键盘方向键与底部产品快捷 Dock；可通过媒体库替换图片，并在后台用自定义集合 `banners` 无限扩展。
- **Edge-to-edge hero banner carousel** — autoplay, pause-on-hover, prev/next arrows, touch swipe, keyboard navigation, and a bottom product dock; replace artwork via the Media Library or add unlimited slides via the `banners` collection.

- **开箱即用的 8 产品矩阵** — 内置 `baize.v5ai.xin`、`heron.v5ai.xin`、`kingfisher.v5ai.xin`、`nudge.v5ai.xin`、`v5ai-nb.v5ai.xin`、`v5md.v5ai.xin`、`v5notes.v5ai.xin`、`v5xs.v5ai.xin` 的完整默认配置与 WebP 视觉素材，支持与 CMS `projects` / `collections.products` 合并或替换展示。
- **8 pre-populated products** — ready-to-use defaults and built-in WebP artwork for the eight domains above, with flexible merge/override support for CMS `projects` and `collections.products`.

- **六大模块化首页板块** — 依次为 Banner → 我在做的事与愿景 → 产品封面矩阵 → 最新博客文章 → 当前专注与生态 → 友链与交流共创，全部支持后台自由拖拽排序与显隐切换。
- **Six modular homepage sections** — Banner → Mission & Vision → Product Matrix → Blog Articles → Now & Ecosystem → Friends & Connect, all reorderable and toggleable from the admin console.

- **高度可视化配置（9 组 · 97 项）** — 覆盖品牌 Logo 与域名、明暗双色主题、强调色、首页板块编排、Banner 排序与素材、个人愿景、文章流、Now 生态指标及多栏自定义页脚，全程后台可视化、无需改代码。
- **Rich visual configuration (9 groups · 97 fields)** — brand logo & domain, light/dark/auto mode, accent color, homepage section order, banner order & artwork, mission/vision manifesto, blog feed, Now metrics, and multi-column footer — all configurable visually, no code required.

- **原生联动 Bubo CMS 能力** — 集成 Uptime 在线状态绿点、动态导航、独立页面、分类/标签归档、文章目录大纲（TOC）、阅读进度条、`⌘K / Ctrl+K` 零后端全文搜索（`/search.json`）、图片全屏灯箱、RSS/Atom 订阅与页面隔离留言反馈组件。
- **Native Bubo CMS integration** — uptime status dots, dynamic navigation, standalone pages, category/tag archives, article TOC, reading progress bar, zero-backend `⌘K / Ctrl+K` instant search (`/search.json`), image lightbox, RSS/Atom feeds, and the path-isolated feedback widget.

- **中英双语 & 轻量本地工具链** — 内置 `zh-CN` / `en-US` 双语切换；仓库自带零外部运行时依赖的本地热重载预览服务器、静态构建脚本、`.zip` 打包校验与一键推送脚本。
- **Bilingual & lightweight tooling** — ships with `zh-CN` / `en-US` localization plus a zero-runtime-dependency live-reload preview server, static site builder, `.zip` packager, and one-command CMS push.

### 📦 开箱即用 / What's Included

- **8 款产品内置素材**：每款产品自带 Banner（`2.4:1`）与产品封面（`16:10`）WebP 视觉素材与默认文案。
- **8 built-in product assets**: each product ships with a hero banner (`2.4:1`) and product cover (`16:10`) WebP plus default copy.

- **免改代码扩展**：在 Bubo CMS 后台通过自定义集合 `banners` / `products` 或作品集 `projects` 动态追加任意数量的 Banner 与产品卡片，可控制合并顺序或仅展示自定义项。
- **No-code extension**: add unlimited banners and product cards via custom collections `banners` / `products` or `projects`, with control over merge order or custom-only display.

- **独立页自动接入**：页脚第三栏支持自动追加 CMS 已发布独立页面，并支持自定义版权文案、备案号与多栏链接。
- **Auto-wired standalone pages**: the footer's third column auto-appends published CMS pages, with custom copyright, ICP filing, and multi-column links.

- **完整静态路由**：首页、文章详情（TOC / 上下篇 / 留言）、独立页、文章归档分页、作品集页、分类/标签归档与自定义 404；Bubo 自动生成 `/search.json`、RSS/Atom、站点地图与 `robots.txt`。
- **Full static route set**: homepage, article detail (TOC / prev-next / feedback), standalone pages, paginated archives, projects page, category/tag archives, and a custom 404; Bubo auto-generates `/search.json`, RSS/Atom, sitemap, and `robots.txt`.

### 🚀 快速开始 / Getting Started

```bash
pnpm run pack   # 生成 dist/meridian-showcase-1.1.2.zip
```

登录 Bubo 管理后台（`https://bubo-admin.v5ai.xin/cms?tab=themes`），上传生成的压缩包；点击 **「配置」** 完成品牌、Banner 与愿景设置，**「预览」** 确认效果后执行 **「应用并发布」** 即可上线。

Open your Bubo Admin Console (`https://bubo-admin.v5ai.xin/cms?tab=themes`), upload the generated archive; click **Configure**, inspect with **Preview**, then **Apply & Publish** to go live.

---

<!-- 历史版本可在此基础上继续追加。Prior releases can be appended above this entry. -->
