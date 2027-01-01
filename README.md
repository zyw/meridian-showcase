<div align="center">

# Meridian Showcase · 子午展台

**面向独立开发者与多产品矩阵的旗舰级 [Bubo CMS](https://v5ai.xin) 个人官网主题**

[![Version](https://img.shields.io/badge/version-1.1.2-2563EB?style=flat-square)](./meridian-showcase/theme.json)
[![Bubo Spec](https://img.shields.io/badge/Bubo%20CMS%20Spec-v1-0EA5E9?style=flat-square)](./meridian-showcase/theme.json)
[![Settings](https://img.shields.io/badge/settings-97%20fields-6366F1?style=flat-square)](#2-themeconfig-配置项参考)
[![i18n](https://img.shields.io/badge/i18n-zh--CN%20%7C%20en--US-10B981?style=flat-square)](./meridian-showcase/locales)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white)](./package.json)

**简体中文** · [English](./README.en.md)

[核心特性](#-核心特性) · [快速开始](#-快速开始) · [本地开发与部署](#-本地开发与部署) · [视觉素材规范](#-视觉素材规范) · [开发契约](#-主题开发契约) · [二次开发](#-二次开发指南)

<br />

<img src="./meridian-showcase/preview.svg" alt="Meridian Showcase 主题预览图" width="820" />

</div>

---

## 简介

**Meridian Showcase（子午展台）** 严格遵循 **《Bubo CMS 主题开发规范 v1》** 打造，专为同时维护多款产品与技术博客的独立开发者设计。

首屏采用 **100% 视口等宽的全幅产品滚动 Banner** 展示产品矩阵，向下依次衔接 **「我在做的事与愿景」「产品封面矩阵」「最新博客文章」「当前专注与生态概览」** 以及 **「友链与交流共创」** 六大模块化板块——所有板块均支持在后台自由拖拽排序与显隐切换。

---

## ✨ 核心特性

- **首屏等宽全幅滚动 Banner**：支持自动轮播、悬停暂停、左右切换、触屏滑动、键盘方向键与底部产品快捷 Dock；支持通过媒体库替换图片，并在后台通过自定义集合 `banners` 无限扩展。
- **开箱即用的 8 产品矩阵**：内置 `baize.v5ai.xin`、`heron.v5ai.xin`、`kingfisher.v5ai.xin`、`nudge.v5ai.xin`、`v5ai-nb.v5ai.xin`、`v5md.v5ai.xin`、`v5notes.v5ai.xin`、`v5xs.v5ai.xin` 完整默认配置与 WebP 视觉素材，支持与 CMS `projects` / `collections.products` 合并或替换展示。
- **高度可视化配置（9 组 · 97 项）**：覆盖品牌 Logo 与域名、明暗双色主题、强调色、首页 6 大板块编排、Banner 排序与素材、个人愿景、文章流、Now 生态指标及多栏自定义页脚。
- **原生联动 Bubo CMS 能力**：集成 Uptime 在线状态绿点、动态导航、独立页面、分类/标签归档、文章目录大纲（TOC）、阅读进度条、`⌘K / Ctrl+K` 零后端全文搜索（`/search.json`）、图片全屏灯箱、RSS/Atom 订阅与页面隔离留言反馈组件。
- **中英双语 & 轻量本地工具链**：内置 `zh-CN` / `en-US` 双语切换；仓库自带零外部运行时依赖的本地热重载预览服务器、静态构建脚本、`.zip` 打包校验与一键推送脚本。

---

## 🚀 快速开始

### 方式一：站长在 Bubo CMS 后台安装

1. 本地打包主题（或使用已构建的压缩包）：
   ```bash
   pnpm run pack
   # 生成 dist/meridian-showcase-1.1.2.zip
   ```
2. 登录 Bubo 管理后台（`https://bubo-admin.v5ai.xin/cms?tab=themes`），点击 **「上传主题」** 并选择生成的 `dist/meridian-showcase-1.1.2.zip`。
3. 上传时 Bubo 会自动校验 `theme.json`、SemVer 版本号与全部模板语法。
4. 点击主题卡片的 **「配置」** 完成品牌、Banner 与愿景设置，点击 **「预览」** 确认效果后，执行 **「应用并发布」** 触发 SSG 构建上线。

### 方式二：扩展 Banner 与产品矩阵（免改代码）

> [!TIP]
> 除了后台可视化编辑内置 8 项产品外，你可以直接在 Bubo CMS 中动态追加任意数量的新 Banner 和产品卡片，无需修改模板代码。

- **新增自定义 Banner**：进入后台 **「自定义集合 → `banners`」** 新建条目（可在主题配置 `banner_custom_position` 中控制追加在后、置顶在前或仅展示自定义项）：
  - `title`：Banner 主标题
  - `summary`：Banner 简介
  - `cover_url`：宽屏 Banner 图（建议 `1920 × 800 px` 以上；留空展示内置艺术画布）
  - `extra_data`：`{ "url": "https://...", "badge": "定位标签", "domain": "example.v5ai.xin", "cta_label": "访问官网", "enabled": true }`
- **新增产品矩阵卡片**：进入后台 **「作品集（`projects`）」** 或 **「自定义集合 → `products`」** 新建条目，通过 `projects_merge_defaults` 与 `projects_custom_position` 控制与内置 8 产品的合并顺序：
  - 使用 `collections.products` 时可填写 `title`、`summary`、`cover_url`（`16:10`）及 `extra_data`（`url` / `domain` / `repo_url` / `tags` / `badge` / `stack` / `status` / `online` / `enabled`）。

---

## 💻 本地开发与部署

### 环境要求

- **Node.js** `>= 18`
- **Python 3**（用于 `pack.mjs` 生成 `.zip` 主题包）
- **pnpm**（推荐，也兼容 `npm`；仅一键推送功能依赖 devDependency `@v5ai/bubo-deploy`）

### 常用命令

| 命令 | 说明 |
| :--- | :--- |
| `pnpm run preview` | 启动本地热重载预览服务器（默认 `http://127.0.0.1:4173/`） |
| `pnpm run pack` | 校验 `theme.json` 与模板完整性并打包至 `dist/meridian-showcase-<version>.zip` |
| `pnpm run build` | 基于 [site-data.json](./site-data.json) 离线构建纯静态站点至 `dist/site/` |
| `pnpm run deploy` | 一键执行 `pack` 并通过 `bubo-deploy theme push` 推送主题到 Bubo CMS 后台 |

### 1. 本地实时预览

```bash
pnpm run preview
```

支持自定义端口、主题目录与模拟数据文件：

```bash
node scripts/preview-server.mjs \
  --port 4173 \
  --host 127.0.0.1 \
  --theme ./meridian-showcase \
  --data ./preview-data.json
```

预览服务器在每次 HTTP 请求时实时重读模板、CSS/JS、`theme.json` 与 `preview-data.json`，修改后**直接刷新浏览器即可生效**。

如需本地测试自定义图片或配置项，可将图片放入 `preview-assets/`（自动映射为 `/preview-assets/*`），并在 [preview-data.json](./preview-data.json) 的 `theme_overrides` 中覆盖任意配置：

```json
{
  "theme_overrides": {
    "accent_color": "#0EA5E9",
    "banner_baize_image": "/preview-assets/banners/baize-banner.png",
    "banner_slides": [
      { "id": "heron", "label": "苍鹭 Heron", "enabled": true },
      { "id": "baize", "label": "白泽 Baize", "enabled": true }
    ]
  }
}
```

### 2. 离线构建与一键推送至 Bubo CMS

> [!IMPORTANT]
> `pnpm run build` 默认读取 [site-data.json](./site-data.json)，并会主动拦截带有 `_is_preview: true` 标记的 [preview-data.json](./preview-data.json)，防止本地测试数据误发至线上。

推送主题到 Bubo CMS 后台（**仅更新主题包，不会覆盖线上 CMS 文章与站点数据**）：

1. 复制环境变量模板并填入 Bubo 管理员 JWT（`.env.local` 已被 `.gitignore` 忽略）：
   ```bash
   cp .env.local.example .env.local
   ```
2. 执行打包并推送：
   ```bash
   pnpm run deploy
   ```
3. 推送完成后，前往 Bubo CMS 后台「CMS 内容工作台」点击右上角 **「生成并发布 (SSG)」** 生效。

---

## 🎨 视觉素材规范

为保证首屏 Banner 与产品矩阵卡片在桌面端、Retina 屏与移动端均有清晰无遮挡的呈现效果，建议遵循以下规格：

### 尺寸与比例

| 素材类型 | CSS 容器与渲染尺寸 | 推荐尺寸 | 裁切方式 |
| :--- | :--- | :--- | :--- |
| **首屏 Banner 图**<br>`.banner-slide__bg` | `100%` 视口宽 × 默认 `620px` 高（后台可调 `420–860px`，移动端 `500px`）<br>常见比例 `2.32:1` ~ `3.1:1` | **标准：`1920 × 800 px`**（2.4:1）<br>**高清：`2560 × 1080 px`** | `object-fit: cover`<br>居中裁切 |
| **产品矩阵封面图**<br>`.project-card__media` | 固定 **`16 : 10`**（`1.6:1`）<br>3 列约 `375×234` / 2 列约 `574×359` / 4 列约 `275×172` | **标准：`1280 × 800 px`**（16:10）<br>**轻量：`960 × 600 px`**（最低 `800 × 500 px`） | `object-fit: cover`<br>居中裁切 |

### 构图与安全区建议

- **首屏 Banner（`1920 × 800 px`）**：
  - **左侧 45% 留白**：左侧会叠加深色渐变遮罩（`.banner-slide__scrim`）并展示白色标签、主标题、简介与双 CTA 按钮，背景宜保持深色柔和渐变。
  - **右侧 55% 主体**：将核心 UI 卡片、架构图或设备展示放在中右侧，结合品牌强调色营造层次。
  - **底部 `58px` 避让**：底部为产品切换 Dock 栏（`.banner-dock`），主体建议垂直略偏上（约 `translateY(-54%)`）。
- **产品矩阵封面（`1280 × 800 px`）**：
  - **居中主体构图**：忠实呈现产品官网的明暗主题与品牌配色，四周保留均衡边距。
  - **右上角安全区**：距右上边缘 `12px` 处会悬浮在线状态角标（`.status-chip`），关键标识建议避开右上角。
  - **灯箱清晰度**：封面支持点击放大（`data-zoomable`），推荐输出优化后的 PNG 或高质量 WebP。

---

## 📁 目录结构

<details>
<summary>点击展开完整仓库与主题目录结构</summary>

```text
meridian-showcase/
├── README.md                              # 中文文档（本文件）
├── README.en.md                           # English documentation
├── package.json                           # preview / pack / build / deploy 脚本入口
├── .env.local.example                     # Bubo 推送凭证与构建变量示例
├── preview-data.json                      # 本地预览模拟数据（带 _is_preview: true 防误发）
├── site-data.json                         # 离线静态构建数据
├── preview-assets/                        # 本地预览素材（映射至 /preview-assets/*）
│   ├── banners/                           # 预览用首屏 Banner 图
│   └── covers/                            # 预览用产品封面图（16:10）
├── scripts/
│   ├── template-engine.mjs                # 复刻 Bubo Rust 沙箱语法的模板渲染引擎
│   ├── preview-server.mjs                 # 零依赖本地实时预览服务器
│   ├── pack.mjs                           # 主题清单校验与 .zip 打包脚本
│   ├── build.mjs                          # 离线静态站点构建脚本（输出至 dist/site/）
│   └── deploy-theme.mjs                   # 打包并推送至 Bubo CMS 后台脚本
└── meridian-showcase/                     # 标准 Bubo CMS 主题源码包
    ├── theme.json                         # 主题元数据与可视化 Schema（9 组 · 97 项配置）
    ├── preview.svg                        # 主题封面预览图（1200×750）
    ├── README.md                          # 随主题包分发的精简说明
    ├── locales/
    │   ├── zh-CN.json                     # 简体中文词条
    │   └── en-US.json                     # 英文词条
    ├── assets/
    │   ├── css/style.css                  # 明暗双色设计系统与全响应式样式
    │   ├── js/main.js                     # 轮播、⌘K 搜索、灯箱、明暗/语言切换、阅读进度
    │   └── images/
    │       ├── banners/*.webp             # 内置 8 款产品 Banner 图
    │       └── covers/*.webp              # 内置 8 款产品封面图
    └── templates/
        ├── layouts/base.html              # 基础 HTML 骨架（嵌入 bubo.head_inject / body_inject）
        ├── partials/
        │   ├── header.html                # 粘性毛玻璃导航栏与移动端抽屉
        │   ├── footer.html                # 多栏可配置页脚（自动追加独立页 + 备案）
        │   ├── banner.html                # 首屏等宽轮播容器与 Dock 控制条
        │   ├── banner_builtin_slides.html # 内置 8 产品 Banner 幻灯片
        │   ├── banner_custom_slides.html  # 自定义集合 collections.banners 幻灯片
        │   ├── search_modal.html          # 零后端即时搜索弹窗（/search.json）
        │   ├── home_vision.html           # 板块 2：我在做的事、愿景与工程理念
        │   ├── home_projects.html         # 板块 3：产品矩阵编排入口
        │   ├── project_builtin_cards.html # 内置 8 产品卡片
        │   ├── project_cms_cards.html     # Bubo CMS 作品集（projects）卡片
        │   ├── project_collection_cards.html # 自定义集合 collections.products 卡片
        │   ├── home_posts.html            # 板块 4：最新博客文章流
        │   ├── home_now.html              # 板块 5：此刻专注与生态指标
        │   └── home_connect.html          # 板块 6：友链与交流共创行动条
        ├── index.html                     # 首页入口（按 home_sections 动态编排）
        ├── post.html                      # 文章详情页（TOC / 上下篇 / 留言反馈）
        ├── page.html                      # 独立页面（/pages/{slug}/）
        ├── posts.html                     # 文章归档与分页列表
        ├── projects.html                  # 作品集独立展示页
        ├── category.html                  # 分类归档页
        ├── tag.html                       # 标签归档页
        └── 404.html                       # 自定义 404 页面
```

</details>

---

## 🧩 主题开发契约

### 1. `settings_schema` 控件类型

Bubo 后台依据 `theme.json` 中的 `settings_schema` 自动渲染配置表单，并在 SSG 构建时将默认值与站点保存值合并为 `theme.config`：

| `type` | 后台控件 | 模板中值类型 | 额外属性 |
| :--- | :--- | :--- | :--- |
| `text` / `textarea` | 单行 / 多行输入框 | `String` | `help` |
| `number` | 数字输入（设 `min`/`max` 时为滑块） | `Number` | `min`, `max` |
| `boolean` | 开关 Toggle | `Boolean` | — |
| `color` | 调色板 + HEX 输入 | `String`（如 `"#2563EB"`） | — |
| `select` | 下拉选择框 | `String` | 必填 `options: [{label, value}]` |
| `image` | 媒体库图片选择器 | `String`（图片 URL） | `help` |
| `list` | 可拖拽排序键值对列表 | `Array<{label, value}>` | — |
| `sections` | 可拖拽 + `↑/↓` + 显隐开关列表 | `Array<{id, label, enabled}>` | — |
| `code` | CSS 代码编辑器（`custom_css` 自动注入 `<head>`） | `String` | — |

### 2. `theme.config` 配置项参考

<details>
<summary>点击展开 9 大分组 · 97 项完整配置表</summary>

| 分组 | Key | 类型 | 默认值 / 说明 |
| :--- | :--- | :--- | :--- |
| **品牌标识（6）** | `brand_logo` | `image` | 顶部 Logo 图片（留空依次回退至站点图标、头像或文字徽标） |
| | `brand_logo_text` | `text` | `M`（无图片时的默认文字徽标） |
| | `logo_size` / `logo_radius` | `number` | `28` / `8`（px） |
| | `brand_name` / `brand_domain` | `text` | 品牌名称（留空回退 `site.name`）/ 域名标识（默认 `v5ai.xin`） |
| **首页板块与外观（8）** | `home_sections` | `sections` | `banner` → `vision` → `projects` → `posts` → `now` → `connect` |
| | `color_mode` | `select` | `light` / `dark` / `auto` |
| | `accent_color` | `color` | `#2563EB`（注入 `--accent`） |
| | `banner_height` | `number` | `620`（`420–860 px`，注入 `--banner-height`） |
| | `banner_autoplay` / `banner_interval` | `boolean` / `number` | `true` / `5500`（`2500–15000 ms`） |
| | `show_uptime_dot` | `boolean` | `true`（控制项目卡片在线状态绿点） |
| | `custom_css` | `code` | 自定义覆盖 CSS |
| **Banner 排序（2）** | `banner_slides` | `sections` | 预置 8 产品：`baize`, `heron`, `kingfisher`, `nudge`, `ai`, `v5md`, `v5notes`, `v5xs` |
| | `banner_custom_position` | `select` | `after` / `before` / `only_custom`（控制 `collections.banners` 合并方式） |
| **Banner 素材（40）** | `banner_<id>_image` / `title` / `badge` / `subtitle` / `url` | `image` / `text` / `textarea` | 8 款预置产品各 5 项素材与文案配置 |
| **我在做的事与愿景（11）** | `about_eyebrow` / `about_title` / `about_lead` / `about_body` | `text` / `textarea` | 眉标、主标题、核心导语与详细阐述 |
| | `vision_title` / `vision_statement` | `text` / `textarea` | 愿景卡片标题与宣言 |
| | `github_url` / `github_label` / `website_url` / `website_label` | `text` | GitHub 与个人官网链接及按钮文本 |
| | `about_pillars` | `list` | 核心工程理念支柱列表 |
| **项目与文章区（11）** | `projects_eyebrow` / `projects_title` / `projects_subtitle` | `text` | 项目区标题组 |
| | `project_columns` | `select` | `2` / `3` / `4` 列 |
| | `projects_merge_defaults` / `projects_custom_position` | `boolean` / `select` | 是否合并预置 8 产品（默认 `true`）及自定义项目位置（`after` / `before`） |
| | `show_default_projects_fallback` | `boolean` | CMS 无项目时自动展示预置 8 产品 |
| | `posts_eyebrow` / `posts_title` / `posts_subtitle` / `posts_home_limit` | `text` / `number` | 文章区标题组与首页展示条数（默认 `6`） |
| **扩展板块 Now 与交流（7）** | `now_eyebrow` / `now_title` / `now_status` / `now_metrics` | `text` / `textarea` / `list` | Now 板块文案与生态指标卡片 |
| | `cta_title` / `cta_subtitle` / `contact_email` | `text` / `textarea` | 底部交流区文案与联系邮箱 |
| **页脚配置（12）** | `footer_tagline` / `footer_brand_links` | `text` / `list` | 页脚品牌签名与横向快捷链接 |
| | `footer_col1_title` / `footer_col1_links` | `text` / `list` | 第 1 栏标题与链接（默认「产品矩阵」，清空隐藏） |
| | `footer_col2_title` / `footer_col2_links` | `text` / `list` | 第 2 栏标题与链接（默认「开源与工具」，清空隐藏） |
| | `footer_col3_title` / `footer_col3_links` | `text` / `list` | 第 3 栏标题与链接（默认「站内导航」） |
| | `footer_append_pages` | `boolean` | 是否在第 3 栏末尾自动追加 CMS 独立页面（默认 `true`） |
| | `footer_copyright` / `icp_number` / `icp_url` | `text` | 自定义版权文案、备案号与跳转链接 |

</details>

### 3. 模板上下文、引擎语法与静态路由

<details>
<summary>点击展开 Template Context、沙箱引擎语法、路由映射与前端 Hook 说明</summary>

#### 全局上下文（Template Context）

| 变量 | 可用范围 | 字段结构 |
| :--- | :--- | :--- |
| `site` | 全局 | `site_key`, `name`, `description`, `icon_url`, `primary_url`, `lang`, `navigation: [{label, url, href}]`, `feedback_enabled`, `analytics_enabled` |
| `profile` | 全局 | `display_name`, `avatar_url`, `title`, `bio`, `socials: [{name, label, url, icon}]` |
| `theme` | 全局 | `id`, `config`（合并后的可视化配置字典） |
| `posts` | 全局（归档页为分页切片） | `[{title, slug, url, summary, content_html, toc, cover_url, category, tags, reading_minutes, published_at}]` |
| `post` | `post.html` | 当前文章 + `prev_post`, `next_post`, `toc: [{id, text, level}]` |
| `pages` / `page` | 全局 / `page.html` | 独立页面列表与当前页面对象（含 `content_html`, `toc`, `seo_meta`） |
| `projects` | 全局 | `[{name, slug, icon_url, cover_url, logo_url, secondary_image, description, url, repo_url, status, stack, interface_note, category, tags, online, extra_data}]` |
| `categories` / `tags` | 全局 | 分类与标签列表（对应归档页额外注入当前 `category` / `tag`） |
| `collections` | 全局 | 自定义集合字典，支持 `banners` / `products` / `friends` / `faq`（每项含 `title`, `summary`, `cover_url`, `extra_data`） |
| `pagination` | 列表页 | `{current_page, total_pages, prev_url, next_url}` |
| `bubo` | 全局（**必须嵌入**） | `head_inject`（SEO/OG/探针/自定义 CSS）、`body_inject`、`feedback_widget` |

#### 沙箱模板引擎语法

Bubo 使用纯 Rust 轻量级 Tera/Jinja2 兼容沙箱引擎（`template_engine.rs`）：

- **继承与复用**：`{% extends "layouts/base.html" %}`（首行）、`{% block name %}...{% endblock %}`、`{% include "partials/..." %}`
- **控制流**：`{% if / elif / else / endif %}`（支持 `and`/`or`/`not` 与比较运算及括号）、`{% for item in arr %}`（支持 `loop.index`、`loop.index0`、`loop.first`、`loop.last`、`loop.length`）
- **内置函数**：`{{ asset(path='css/style.css') }}`（带内容 Hash 的静态资源路径）、`{{ t(key='nav.posts') }}`（读取 `locales/<lang>.json`）
- **内置过滤器**：`| safe`、`| default(value='...')`、`| date(format="%Y-%m-%d")`

> [!NOTE]
> 沙箱引擎**不支持** `{% set %}`、`{% macro %}` 以及 `| length` / `| slice` / `| join` / `| truncate`。如需截断循环长度，请使用 `{% if loop.index <= theme.config.posts_home_limit %}`。

#### 路由与静态产物映射

| 模板文件 | 生成的静态路径 | 要求 |
| :--- | :--- | :--- |
| `templates/index.html` | `/index.html` | 必选 |
| `templates/post.html` | `/posts/{slug}/index.html` | 必选 |
| `templates/page.html` | `/pages/{slug}/index.html` | 必选 |
| `templates/posts.html` | `/posts/index.html` 与 `/posts/page/{n}/index.html` | 可选 |
| `templates/projects.html` | `/projects/index.html` | 可选 |
| `templates/category.html` / `tag.html` | `/categories/{slug}/index.html` / `/tags/{slug}/index.html` | 可选 |
| `templates/404.html` | `/404.html` | 可选 |
| *（Bubo 自动生成）* | `/search.json`, `/rss.xml`, `/atom.xml`, `/sitemap.xml`, `/robots.txt` | 自动 |

#### CSS 变量与前端 JS Hook

- **动态 CSS 变量**（由 `layouts/base.html` 注入 `:root`）：`--accent`、`--banner-height`、`--brand-logo-size`、`--brand-logo-radius`。
- **明暗模式**：通过 `<html data-theme="light | dark | auto">` 控制，持久化至 `localStorage['ms-theme']`。
- **交互 Hook**：`[data-carousel]` / `[data-autoplay]` / `[data-interval]`（全幅轮播与底部 Dock 横向居中滚动）、`[data-zoomable]` / `[data-caption]`（点击灯箱放大）、`#ms-search-open` / `⌘K` / `Ctrl+K`（懒加载 `/search.json`）。

</details>

---

## 🔧 二次开发指南

### 新增内置产品（第 9 个预置项）

> 如只需临时追加产品，优先使用后台 **「自定义集合 → `banners` / `products`」**，无需改代码。若希望固化为主题内置产品：

1. 在 [meridian-showcase/theme.json](./meridian-showcase/theme.json) 的 `banner_slides.default` 中追加产品项（如 `{ "id": "bubo", "label": "雕鸮 Bubo · bubo.v5ai.xin", "enabled": true }`），并在 Banner 素材分组补充对应的 `banner_<id>_*` 字段。
2. 在 [banner_builtin_slides.html](./meridian-showcase/templates/partials/banner_builtin_slides.html) 与 [project_builtin_cards.html](./meridian-showcase/templates/partials/project_builtin_cards.html) 中追加对应的 `{% elif slide.id == 'bubo' %}` 分支，并将默认 WebP 图放入 `meridian-showcase/assets/images/{banners,covers}/`。
3. 如需定制专属渐变配色，在 [style.css](./meridian-showcase/assets/css/style.css) 中补充对应样式类。
4. 递增 `theme.json` 与 `package.json` 的 SemVer 版本号，运行 `pnpm run preview` 检查后执行 `pnpm run pack` 或 `pnpm run deploy`。

### 新增首页自定义板块

1. 在 [meridian-showcase/theme.json](./meridian-showcase/theme.json) 的 `home_sections.default` 中注册新板块（如 `{ "id": "my_section", "label": "我的板块", "enabled": true }`）。
2. 新建 `meridian-showcase/templates/partials/home_my_section.html`，并在 [index.html](./meridian-showcase/templates/index.html) 的 `home_sections` 循环中添加 `{% elif sec.id == 'my_section' %}{% include "partials/home_my_section.html" %}`。

---

## ✅ 上线前验收清单

- [ ] `theme.json` 的 `id` 仅包含小写字母、数字与连字符，升级时 `version` 严格高于线上版本（SemVer）。
- [ ] `layouts/base.html` 完整保留 `{{ bubo.head_inject | safe }}` 与 `{{ bubo.body_inject | safe }}`。
- [ ] `post.html` 与 `page.html` 保留 `{{ bubo.feedback_widget | safe }}`。
- [ ] 所有静态资源均通过 `{{ asset(path='...') }}` 引用，无硬编码绝对域名。
- [ ] 通过 `pnpm run preview` 验证桌面端（`1440px`）、平板端（`768px`）与移动端（`375px`）无横向溢出与元素遮挡。
- [ ] 运行 `pnpm run pack` 或 `pnpm run deploy` 推送后，在 Bubo 后台草稿预览确认无误再发布上线。
