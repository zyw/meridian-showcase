# Meridian Showcase · 子午展台（Bubo CMS 主题）

**简体中文** | [English](./README.en.md)

**Meridian Showcase（子午展台）** 是一套严格遵循 **《Bubo CMS 主题开发规范 v1》** 打造的旗舰级个人官网与多产品矩阵主题。它专为同时维护多款产品与技术博客的独立开发者设计：首屏以 **100% 视口等宽的全幅滚动 Banner** 展示产品矩阵，向下依次衔接「我在做的事与愿景」「产品封面矩阵」「最新博客文章」「此刻专注与生态概览」以及「友链与交流共创」。

---

## 目录

- [核心特性](#核心特性)
- [目录结构](#目录结构)
- [站长快速使用指南](#站长快速使用指南)
- [视觉素材与制图规范（Banner 图 & 产品矩阵封面图）](#视觉素材与制图规范banner-图--产品矩阵封面图)
- [本地开发与实时预览](#本地开发与实时预览)
- [主题开发接口与数据契约](#主题开发接口与数据契约)
  - [1. `theme.json` 与 `settings_schema` 控件规范](#1-themejson-与-settings_schema-控件规范)
  - [2. `theme.config` 完整配置项参考](#2-themeconfig-完整配置项参考)
  - [3. 模板全局上下文（Template Context）](#3-模板全局上下文template-context)
  - [4. 模板引擎语法与内置函数/过滤器](#4-模板引擎语法与内置函数过滤器)
  - [5. 路由与静态产物映射](#5-路由与静态产物映射)
  - [6. CSS 变量与前端交互 Hook](#6-css-变量与前端交互-hook)
- [二次开发指南](#二次开发指南)
- [上线前验收清单](#上线前验收清单)

---

## 核心特性

- **首屏与屏幕等宽的全幅滚动 Banner**：支持自动轮播、悬停暂停、左右切换、触屏滑动、键盘方向键、底部产品快捷 Dock 切换；后台支持通过媒体库为每个产品官网上传专属 Banner 图，并支持拖拽或 `↑ / ↓` 实时调整顺序与显隐。
- **预置 8 大产品默认数据**：开箱即用覆盖 `baize.v5ai.xin`、`heron.v5ai.xin`、`kingfisher.v5ai.xin`、`nudge.v5ai.xin`、`ai.v5ai.xin`、`v5md.v5ai.xin`、`v5notes.v5ai.xin`、`v5xs.v5ai.xin`，未上传图片时自动呈现各产品专属渐变艺术画布。
- **模块化首页编排**：全部 6 个首页板块（Banner、愿景、项目矩阵、博客文章、Now 生态、友链与交流）均支持后台拖拽排序与一键隐藏。
- **自动联动 Bubo CMS 能力**：无缝集成 Uptime 在线状态绿点、站点导航、独立页、分类/标签归档、目录大纲（TOC）、阅读进度条、`⌘K / Ctrl+K` 零后端全文搜索（`/search.json`）、RSS/Atom 订阅与 Bubo 留言反馈组件。
- **零依赖本地预览与一键打包**：仓库自带 Node.js 本地预览服务器与打包脚本，无需启动 Bubo 服务端即可实时开发调试。

---

## 目录结构

```text
bubo-theme/
├── README.md                          # 中文使用与开发文档（本文件）
├── README.en.md                       # English documentation
├── package.json                       # npm run preview / npm run pack 脚本入口
├── preview-data.json                  # 本地预览用的模拟 CMS 数据与主题配置覆盖
├── scripts/
│   ├── preview-server.mjs             # 零依赖本地实时预览服务器（复刻 Bubo 模板引擎）
│   └── pack.mjs                       # 主题校验与 .zip 打包脚本
├── dist/
│   └── meridian-showcase-1.0.3.zip    # 可直接上传到 Bubo 后台的标准主题压缩包
└── meridian-showcase/                 # 标准 Bubo 主题包源码目录
    ├── theme.json                     # 主题元数据与可视化配置 Schema（81 项配置）
    ├── preview.svg                    # 主题封面预览图（1200×750）
    ├── README.md                      # 随主题包分发的精简说明
    ├── locales/
    │   ├── zh-CN.json                 # 中文国际化词条
    │   └── en-US.json                 # 英文国际化词条
    ├── assets/
    │   ├── css/style.css              # 明暗双色设计系统与全响应式样式
    │   └── js/main.js                 # 全幅轮播、⌘K 搜索、灯箱、明暗切换、阅读进度
    └── templates/
        ├── layouts/base.html          # 基础 HTML 骨架（注入 bubo.head_inject / body_inject）
        ├── partials/
        │   ├── header.html            # 粘性毛玻璃导航栏与移动端抽屉
        │   ├── footer.html            # 多栏页脚（产品矩阵 / 开源工具 / 站内导航 / 备案）
        │   ├── banner.html            # 首屏等宽全幅产品滚动 Banner
        │   ├── search_modal.html      # 零后端搜索弹窗（读取 /search.json）
        │   ├── home_vision.html       # 板块 2：我在做的事、愿景、GitHub 与个人官网
        │   ├── home_projects.html     # 板块 3：项目封面矩阵（支持 CMS 联动 + 默认回退）
        │   ├── home_posts.html        # 板块 4：最新博客文章流
        │   ├── home_now.html          # 板块 5：此刻专注与生态指标
        │   └── home_connect.html      # 板块 6：友链与交流共创行动条
        ├── index.html                 # 首页入口（按 home_sections 动态编排）
        ├── post.html                  # 文章详情页（TOC / 上下篇 / 留言反馈）
        ├── page.html                  # 独立页面（如 /pages/about/）
        ├── posts.html                 # 文章归档与分页列表页
        ├── projects.html              # 作品集独立展示页
        ├── category.html              # 分类归档页
        ├── tag.html                   # 标签归档页
        └── 404.html                   # 自定义 404 页面
```

---

## 站长快速使用指南

### 1. 上传并安装主题

1. 登录 Bubo 管理后台：`https://bubo-admin.v5ai.xin/cms?tab=themes`。
2. 点击 **上传主题**，选择 [dist/meridian-showcase-1.1.1.zip](./dist/meridian-showcase-1.1.1.zip)。
3. 上传时 Bubo 会自动校验 `theme.json`、SemVer 版本号及全部模板语法。

### 2. 上传 / 新增 Banner 与产品矩阵项

1. **新增自定义 Banner**：进入 Bubo 后台 **「自定义集合 → `banners`」**，点击新建条目即可无限添加 Banner（默认与预置 8 项合并展示，可在主题配置「新增 Banner 展示位置」中切换追加在后、置顶在前或仅展示新增项）：
   - `title`：Banner 主标题
   - `summary`：Banner 简介
   - `cover_url`：Banner 宽屏图（媒体库直传，建议 `1920×800` 以上；留空展示内置渐变艺术画布）
   - `extra_data`：`{ "url": "https://...", "badge": "定位标签", "domain": "example.v5ai.xin", "cta_label": "访问官网", "enabled": true }`
2. **新增产品矩阵卡片**：进入 Bubo 后台 **「作品集（`projects`）」** 或 **「自定义集合 → `products`」** 新增产品条目，默认与预置 8 个产品合并展示（可在主题配置中通过 `projects_merge_defaults` 与 `projects_custom_position` 调整合并方式和排列位置）：
   - 若使用 `collections.products`：`title`（产品名）、`summary`（简介）、`cover_url`（`16:10` 封面图）、`extra_data`（`url` / `domain` / `repo_url` / `tags` / `badge` / `stack` / `status` / `online` / `enabled`）
3. **调整预置 8 项 Banner 顺序与素材**：在主题卡片点击 **配置**，展开 **「首屏滚动 Banner 排序」** 拖拽排序或隐藏某一项；展开 **「Banner 素材（1-4 / 5-8）」** 替换图片与文案。

### 3. 修改个人愿景、链接与板块顺序

- **我在做的事与愿景**：在对应配置分组中修改主标题、导语、详细阐述、愿景宣言、GitHub 地址、个人官网地址及 3 条核心工程理念。
- **首页板块排序**：在 **「首页板块与外观 → 首页板块顺序与显隐」** 中拖拽调整 `banner` / `vision` / `projects` / `posts` / `now` / `connect` 的顺序或单独隐藏。
- **预览与发布**：保存配置后先点击 **预览** 查看草稿效果，确认无误点击 **应用并发布** 触发 SSG 构建。

---

## 视觉素材与制图规范（Banner 图 & 产品矩阵封面图）

为确保全幅滚动 Banner 与产品矩阵卡片在桌面端、Retina 高分屏及移动端均有最佳观感，制作或生成素材时请遵循以下尺寸与构图规则：

### 1. 尺寸与比例规格

| 素材类型 | CSS 容器规则与实际渲染尺寸 | 推荐制图 / 上传尺寸 | 裁切方式 |
| :--- | :--- | :--- | :--- |
| **首屏 Banner 图**<br>`.banner-slide__bg` | 宽 `100%` 视口 × 高默认 `620px`（后台可调 `420–860px`，移动端 `500px`）<br>常见视口比例约 `2.32:1`（1440×620）~ `3.1:1`（1920×620） | **标准：`1920 × 800 px`**（2.4:1）<br>**高清：`2560 × 1080 px`** | `object-fit: cover`<br>居中裁切 |
| **产品矩阵封面图**<br>`.project-card__media` | 固定比例 **`16 : 10`**（`1.6:1`）<br>• 默认 3 列：约 `375 × 234 px`<br>• 2 列大图：约 `574 × 359 px`<br>• 4 列紧凑：约 `275 × 172 px` | **标准：`1280 × 800 px`**（16:10）<br>**轻量：`960 × 600 px`**<br>（最低建议不低于 `800 × 500 px`） | `object-fit: cover`<br>居中裁切 |

### 2. 构图与安全区规则

- **首屏 Banner 图（`1920 × 800 px`）**：
  - **左侧 45% 氛围留白**：主题会在左侧叠加深色渐变遮罩（`.banner-slide__scrim`）并呈现白色产品标签、主标题、简介与双 CTA 按钮，左侧背景宜保持深色、柔和渐变与低对比网格/大号水印，避免堆叠高亮度细节。
  - **右侧 55% 视觉主体**：将产品官网的核心界面卡片、架构图或设备展示放置于画面中右侧，并结合对应产品官网的品牌强调色营造光晕层次。
  - **底部 `58px` 避让**：底部存在产品切换 Dock 栏（`.banner-dock`），视觉主体垂直方向建议略偏上（约 `translateY(-54%)`），避免被底栏遮挡。
- **产品矩阵封面图（`1280 × 800 px`，`16:10`）**：
  - **居中主体构图**：忠实还原各产品官网的明暗主题与品牌配色，将核心产品 UI 卡片居中展示，四周保留均匀留白与微弱网格/光晕质感。
  - **右上角安全区**：卡片右上角距边缘 `12px` 处会悬浮在线状态角标（`.status-chip`，如「运行正常」），重要文案、域名徽标或图标请放在左上角或居中区域，避开右上角。
  - **灯箱放大清晰度**：产品矩阵封面支持点击全屏灯箱预览（`data-zoomable`），推荐输出 `1280 × 800 px` 无损优化 PNG 或高质量 WebP，兼顾清晰度与加载速度。
- **默认回退复用说明**：若 Bubo CMS 后台未单独录入 `projects` 作品集封面而启用了 `show_default_projects_fallback`，产品矩阵会自动复用对应的 Banner 图并按 `16:10` 居中裁切。

### 3. 本地素材目录与命名规范

本地预览素材统一存放在仓库根目录的 `preview-assets/` 下（由 `preview-server.mjs` 自动映射到 `/preview-assets/*`）：

```text
preview-assets/
├── banners/                 # 首屏 Banner 图（1920×800）
│   ├── baize-banner.png
│   ├── heron-banner.png
│   └── ...
└── covers/                  # 产品矩阵封面图（1280×800，16:10）
    ├── baize-cover.png
    ├── heron-cover.png
    └── ...
```

---

## 本地开发与实时预览

本仓库不依赖任何第三方 npm 包，只需 **Node.js ≥ 18** 与 **Python 3**（用于打包 `.zip`）。

### 启动本地预览

```bash
npm run preview
```

默认监听 `http://127.0.0.1:4173/`，支持以下 CLI 参数：

```bash
node scripts/preview-server.mjs \
  --port 4173 \
  --host 127.0.0.1 \
  --theme ./meridian-showcase \
  --data ./preview-data.json
```

预览服务器在每次请求时实时重新读取模板、样式、`theme.json` 与 `preview-data.json`，修改任意文件后**直接刷新浏览器即可看到最新效果**。

### 本地测试自定义 Banner 图与配置覆盖

1. 在仓库根目录新建 `preview-assets/` 目录，将测试图片放入其中（例如 `preview-assets/baize-banner.jpg`）。
2. 在 [preview-data.json](./preview-data.json) 的 `theme_overrides` 中覆盖任意 `theme.json` 配置项：

```json
{
  "theme_overrides": {
    "accent_color": "#0EA5E9",
    "banner_baize_image": "/preview-assets/baize-banner.jpg",
    "banner_slides": [
      { "id": "heron", "label": "苍鹭 Heron", "enabled": true },
      { "id": "baize", "label": "白泽 Baize", "enabled": true }
    ]
  }
}
```

### 校验并打包 `.zip`

修改完成后执行一键打包，产物输出至 `dist/meridian-showcase-<version>.zip`：

```bash
npm run pack
```

### 主题一键推送与静态构建

本仓库为 **Bubo CMS 主题**，文章、作品集与自定义集合均由 Bubo CMS 后台管理：

1. 参考 [.env.local.example](./.env.local.example) 在仓库根目录创建 `.env.local` 并配置管理员 JWT（`BUBO_TOKEN`，`.env.local` 已被 `.gitignore` 忽略）：

```bash
cp .env.local.example .env.local
```

2. 一键打包并推送主题到 Bubo CMS 后台（执行 `pack` + `bubo-deploy theme push`，**不会覆盖线上 CMS 站点内容**）：

```bash
pnpm run deploy
```

推送完成后，在 Bubo CMS 后台「CMS 内容工作台」点击右上角 **「生成并发布 (SSG)」**，即可用最新主题渲染后台真实文章并上线。

3. 如仅需本地离线构建纯静态产物（输出至 `dist/site/`，基于 [site-data.json](./site-data.json)，默认拦截含 `_is_preview: true` 的 [preview-data.json](./preview-data.json)）：

```bash
pnpm run build
```

若使用 Bubo 官方部署工具，也可配合 `@v5ai/bubo-deploy`：

```bash
npx @v5ai/bubo-deploy theme pack ./meridian-showcase
npx @v5ai/bubo-deploy theme push ./meridian-showcase.zip
```

---

## 主题开发接口与数据契约

### 1. `theme.json` 与 `settings_schema` 控件规范

Bubo 后台会根据 `theme.json` 中的 `settings_schema` 自动渲染分组配置表单，并在 SSG 构建时自动将 `default` 值与站点已保存的 `config_values` 合并后注入 `theme.config`。

| `type` | Bubo 后台渲染控件 | 模板中 `theme.config.<key>` 值类型 | 额外属性 |
| :--- | :--- | :--- | :--- |
| `text` | 单行文本输入框 | `String` | `help` |
| `textarea` | 多行文本框 | `String` | `help` |
| `number` | 数字输入（同时提供 `min`/`max` 时渲染滑块） | `Number` | `min`, `max` |
| `boolean` | 开关 Toggle | `Boolean` | — |
| `color` | 调色板 + HEX 输入框 | `String`（如 `"#2563EB"`） | — |
| `select` | 下拉选择框 | `String` | 必填 `options: [{label, value}]` |
| `image` | 媒体库图片选择器（支持直传/挑选） | `String`（图片 URL） | `help` |
| `list` | 可拖拽排序的键值对列表 | `Array<{label, value}>` | — |
| `sections` | 可拖拽排序 + 上下移 + 显隐开关列表 | `Array<{id, label, enabled}>` | — |
| `code` | CSS 代码编辑器（`custom_css` 自动安全注入 `<head>`） | `String` | — |

### 2. `theme.config` 完整配置项参考

| 分组 | Key | 类型 | 默认值 / 说明 |
| :--- | :--- | :--- | :--- |
| **品牌标识（Logo / 名称 / 域名）** | `brand_logo` | `image` | 顶部 Logo 图片（留空回退至站点图标/头像或文字徽标） |
| | `brand_logo_text` | `text` | `M`（无 Logo 图片时展示的默认文字徽标） |
| | `logo_size` / `logo_radius` | `number` | `28` / `8`（px） |
| | `brand_name` | `text` | 品牌/站点名称（留空自动回退至 `site.name`） |
| | `brand_domain` | `text` | `v5ai.xin`（显示在名称右侧，留空则隐藏） |
| **首页板块与外观** | `home_sections` | `sections` | `banner` → `vision` → `projects` → `posts` → `now` → `connect` |
| | `color_mode` | `select` | `light` / `dark` / `auto` |
| | `accent_color` | `color` | `#2563EB`（注入 `--accent`） |
| | `banner_height` | `number` | `620`（420–860 px，注入 `--banner-height`） |
| | `banner_autoplay` | `boolean` | `true` |
| | `banner_interval` | `number` | `5500`（2500–15000 ms） |
| | `show_uptime_dot` | `boolean` | `true`（控制项目卡片在线状态绿点） |
| | `custom_css` | `code` | 自定义覆盖 CSS |
| **Banner 排序** | `banner_slides` | `sections` | 预置 8 个产品 ID：`baize`, `heron`, `kingfisher`, `nudge`, `ai`, `v5md`, `v5notes`, `v5xs` |
| | `banner_custom_position` | `select` | `after` / `before` / `only_custom`（控制 `collections.banners` 合并方式） |
| **Banner 素材（×8）** | `banner_<id>_image` | `image` | 对应产品全幅 Banner 图（留空显示艺术画布） |
| | `banner_<id>_title` | `text` | 产品主标题 |
| | `banner_<id>_badge` | `text` | 产品定位标签 |
| | `banner_<id>_subtitle` | `textarea` | 产品简介 |
| | `banner_<id>_url` | `text` | 产品官网地址 |
| **我在做的事与愿景** | `about_eyebrow` / `about_title` | `text` | 眉标与主标题 |
| | `about_lead` / `about_body` | `textarea` | 核心导语与详细阐述 |
| | `vision_title` / `vision_statement` | `text` / `textarea` | 愿景卡片标题与宣言 |
| | `github_url` / `github_label` | `text` | GitHub 链接与展示文本 |
| | `website_url` / `website_label` | `text` | 个人官网链接与展示文本 |
| | `about_pillars` | `list` | 工程理念与路线图支柱数组 |
| **项目与文章区** | `projects_eyebrow` / `projects_title` / `projects_subtitle` | `text` | 项目区标题组 |
| | `project_columns` | `select` | `2` / `3` / `4` 列 |
| | `projects_merge_defaults` | `boolean` | 开启后，CMS `projects` / `collections.products` 与预置 8 产品合并展示（默认 `true`） |
| | `projects_custom_position` | `select` | `after` / `before`（合并时新增产品的排列位置） |
| | `show_default_projects_fallback` | `boolean` | CMS 无项目时自动展示预置 8 产品 |
| | `posts_eyebrow` / `posts_title` / `posts_subtitle` | `text` | 文章区标题组 |
| | `posts_home_limit` | `number` | 首页展示文章数（默认 `6`） |
| **扩展板块（Now 与交流区）** | `now_eyebrow` / `now_title` / `now_status` | `text` / `textarea` | Now 板块内容 |
| | `now_metrics` | `list` | 生态指标卡片列表 |
| | `cta_title` / `cta_subtitle` / `contact_email` | `text` / `textarea` | 底部交流区文案与联系邮箱 |
| **页脚配置** | `footer_tagline` | `text` | 页脚左侧品牌签名（留空隐藏） |
| | `footer_brand_links` | `list` | 页脚品牌区横向快捷链接（如 GitHub / 官网 / RSS / Atom，清空隐藏） |
| | `footer_col1_title` / `footer_col1_links` | `text` / `list` | 页脚第 1 栏标题与链接列表（默认「产品矩阵」，清空列表隐藏该栏） |
| | `footer_col2_title` / `footer_col2_links` | `text` / `list` | 页脚第 2 栏标题与链接列表（默认「开源与工具」，清空列表隐藏该栏） |
| | `footer_col3_title` / `footer_col3_links` | `text` / `list` | 页脚第 3 栏标题与链接列表（默认「站内导航」） |
| | `footer_append_pages` | `boolean` | 是否在第 3 栏末尾自动追加 CMS 独立页面（默认 `true`） |
| | `footer_copyright` | `text` | 页脚自定义版权文案（留空使用默认格式） |
| | `icp_number` / `icp_url` | `text` | 页脚备案号与备案跳转链接（默认 `https://beian.miit.gov.cn/`） |

### 3. 模板全局上下文（Template Context）

SSG 渲染时由 Bubo 服务端（`crates/bubo-cms/src/ssg/context.rs`）统一注入以下变量：

| 变量 | 可用模板 | 字段结构说明 |
| :--- | :--- | :--- |
| `site` | 全局 | `site_key`, `name`, `description`, `icon_url`, `primary_url`, `lang`, `navigation: [{label, url, href}]`, `feedback_enabled`, `analytics_enabled` |
| `profile` | 全局 | `display_name`, `avatar_url`, `title`, `bio`, `socials: [{name, label, url, icon}]` |
| `theme` | 全局 | `id`, `config`（合并后的可视化配置字典） |
| `posts` | 全局（归档页为当前分页切片） | `[{title, slug, url, summary, content_html, toc, cover_url, category, tags, reading_minutes, published_at}]` |
| `post` | `post.html` | 当前文章对象，额外包含 `prev_post`, `next_post`, `toc: [{id, text, level}]` |
| `pages` | 全局 | `[{title, slug, url, summary, cover_url, category, tags, in_nav}]` |
| `page` | `page.html` | `{title, slug, content_html, toc, seo_meta}` |
| `projects` | 全局 | `[{name, slug, icon_url, cover_url, logo_url, secondary_image, description, url, repo_url, status, stack, interface_note, category, tags, online, extra_data}]` |
| `categories` / `tags` | 全局 | 分类与标签列表；`category.html` / `tag.html` 额外注入当前 `category` / `tag` 对象 |
| `collections` | 全局 | 自定义集合字典，如 `collections.friends`（每项含 `title`, `summary`, `cover_url`, `extra_data`） |
| `pagination` | 列表页 | `{current_page, total_pages, prev_url, next_url}` |
| `bubo` | 全局（**必须按规范嵌入**） | `head_inject`（SEO/OG/探针/自定义 CSS）、`body_inject`、`feedback_widget`（页面隔离留言组件） |

### 4. 模板引擎语法与内置函数/过滤器

Bubo 底层采用纯 Rust 轻量级 Tera/Jinja2 兼容沙箱引擎（`template_engine.rs`），开发模板时请严格使用以下受支持语法：

- **模板继承与复用**：`{% extends "layouts/base.html" %}`（必须在首行）、`{% block name %}...{% endblock %}`、`{% include "partials/..." %}`
- **条件分支**：`{% if expr %}...{% elif expr2 %}...{% else %}...{% endif %}`，支持运算符 `and` / `or` / `not` / `==` / `!=` / `<` / `<=` / `>` / `>=` 与括号分组
- **循环迭代**：`{% for item in arr %}...{% endfor %}`，内置 `loop.index`（从 1 开始）、`loop.index0`、`loop.first`、`loop.last`、`loop.length`
- **内置函数**：
  - `{{ asset(path='css/style.css') }}`：解析为带内容 Hash 指纹的静态资源路径
  - `{{ t(key='nav.posts') }}`：读取 `locales/<lang>.json` 国际化词条
- **内置过滤器**：
  - `| safe`：关闭 HTML 转义（用于 `content_html`、`bubo.*_inject`）
  - `| default(value='...')` 或 `| default(value=profile.bio)`：空值回退
  - `| date(format="%Y-%m-%d")`：RFC3339 时间格式化

> **注意事项**：Bubo 轻量沙箱引擎**不支持** `{% set %}`、`{% macro %}` 以及 `| length` / `| slice` / `| join` / `| truncate` 等高级过滤器；如需截断列表长度，请使用 `{% if loop.index <= theme.config.posts_home_limit %}`。

### 5. 路由与静态产物映射

| 模板文件 | 生成的静态路径 | 是否必选 |
| :--- | :--- | :--- |
| `templates/index.html` | `/index.html` | 必选 |
| `templates/post.html` | `/posts/{slug}/index.html` | 必选 |
| `templates/page.html` | `/pages/{slug}/index.html` | 必选 |
| `templates/posts.html` | `/posts/index.html` 与 `/posts/page/{n}/index.html` | 可选 |
| `templates/projects.html` | `/projects/index.html` | 可选 |
| `templates/category.html` | `/categories/{slug}/index.html` | 可选 |
| `templates/tag.html` | `/tags/{slug}/index.html` | 可选 |
| `templates/404.html` | `/404.html` | 可选 |
| （Bubo 自动生成） | `/search.json`, `/rss.xml`, `/atom.xml`, `/sitemap.xml`, `/robots.txt` | 自动 |

### 6. CSS 变量与前端交互 Hook

- **动态 CSS 变量**（由 `layouts/base.html` 注入 `:root`）：`--accent`、`--banner-height`、`--brand-logo-size`、`--brand-logo-radius`。
- **明暗主题切换**：通过 `<html data-theme="light | dark | auto">` 控制，用户点击切换后持久化至 `localStorage['ms-theme']`。
- **前端 JS Hook**：
  - `[data-carousel]` / `[data-autoplay]` / `[data-interval]`：初始化全幅轮播，支持触屏、键盘与底部 Dock 横向居中滚动（不干扰页面纵向滚动）。
  - `[data-zoomable]` / `[data-caption]`：任意图片添加该属性即可自动支持点击全屏灯箱预览。
  - `#ms-search-open` / `⌘K` / `Ctrl+K`：懒加载 `/search.json` 提供实时标题/摘要/标签检索。

---

## 二次开发指南

### 新增第 9 个产品 Banner

1. 在 `meridian-showcase/theme.json` 的 `banner_slides.default` 中追加 `{ "id": "bubo", "label": "雕鸮 Bubo · bubo.v5ai.xin", "enabled": true }`，并在 Banner 素材分组中新增 `banner_bubo_image/title/badge/subtitle/url`。
2. 在 `templates/partials/banner.html` 与 `templates/partials/home_projects.html` 的 `{% if slide.id == ... %}` 分支中追加 `{% elif slide.id == 'bubo' %}` 渲染块。
3. 在 `assets/css/style.css` 中按需补充 `.banner-slide--bubo` 与 `.project-card__placeholder--bubo` 配色变量。
4. 运行 `npm run preview` 核对效果，再运行 `npm run pack` 打包升级版本（记得递增 `theme.json` 中的 `version`）。

### 新增首页自定义板块

1. 在 `theme.json` 的 `home_sections.default` 中加入新的 `{ "id": "my_section", "label": "我的板块", "enabled": true }`。
2. 新建 `templates/partials/home_my_section.html`，并在 `templates/index.html` 的 `home_sections` 循环中添加 `{% elif sec.id == 'my_section' %}{% include "partials/home_my_section.html" %}`。

---

## 上线前验收清单

- [ ] `theme.json` 的 `id` 仅含小写字母/数字/连字符，升级时 `version` 高于线上版本（遵循 SemVer）。
- [ ] `layouts/base.html` 正确包含 `{{ bubo.head_inject | safe }}` 与 `{{ bubo.body_inject | safe }}`。
- [ ] `post.html` / `page.html` 保留 `{{ bubo.feedback_widget | safe }}`。
- [ ] 所有静态资源均通过 `{{ asset(path='...') }}` 引用，无硬编码绝对域名。
- [ ] 通过 `npm run preview` 检查桌面端（1440px）、平板端（768px）与移动端（375px）无横向溢出与元素遮挡。
- [ ] 运行 `npm run pack` 生成最新 `.zip` 并上传至 Bubo 后台预览确认。
