# Meridian Showcase · 子午展台（Bubo CMS 主题）

**简体中文** | [English](./README.en.md)

**Meridian Showcase（子午展台）** 是一套严格遵循 **《Bubo CMS 主题开发规范 v1》** 打造的旗舰级个人官网与多产品矩阵主题。它专为同时维护多款产品与技术博客的独立开发者设计：首屏以 **100% 视口等宽的全幅滚动 Banner** 展示产品矩阵，向下依次衔接「我在做的事与愿景」「产品封面矩阵」「最新博客文章」「此刻专注与生态概览」以及「友链与交流共创」。

---

## 目录

- [核心特性](#核心特性)
- [目录结构](#目录结构)
- [站长快速使用指南](#站长快速使用指南)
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
│   └── meridian-showcase-1.0.2.zip    # 可直接上传到 Bubo 后台的标准主题压缩包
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
2. 点击 **上传主题**，选择 [dist/meridian-showcase-1.0.2.zip](./dist/meridian-showcase-1.0.2.zip)。
3. 上传时 Bubo 会自动校验 `theme.json`、SemVer 版本号及全部模板语法。

### 2. 上传各产品官网 Banner 图并调整顺序

1. 在主题卡片上点击 **配置**。
2. **调整 Banner 顺序与显隐**：展开 **「首屏滚动 Banner 排序」**，通过 `banner_slides` 拖拽手柄或 `↑ / ↓` 按钮调整 8 个产品的展示顺序，关闭开关即可隐藏某一项。
3. **上传 Banner 图与修改文案**：展开 **「Banner 素材（1-4）」** 与 **「Banner 素材（5-8）」**，点击对应产品的 **选择图片** 直接从 CMS 媒体库上传或挑选宽屏图（建议 `1920×800` 及以上），并可修改标题、标签、简介与官网 URL。

### 3. 修改个人愿景、链接与板块顺序

- **我在做的事与愿景**：在对应配置分组中修改主标题、导语、详细阐述、愿景宣言、GitHub 地址、个人官网地址及 3 条核心工程理念。
- **首页板块排序**：在 **「首页板块与外观 → 首页板块顺序与显隐」** 中拖拽调整 `banner` / `vision` / `projects` / `posts` / `now` / `connect` 的顺序或单独隐藏。
- **预览与发布**：保存配置后先点击 **预览** 查看草稿效果，确认无误点击 **应用并发布** 触发 SSG 构建。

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
| **Banner 排序** | `banner_slides` | `sections` | 8 个产品 ID：`baize`, `heron`, `kingfisher`, `nudge`, `ai`, `v5md`, `v5notes`, `v5xs` |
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
| | `show_default_projects_fallback` | `boolean` | CMS 无项目时自动展示默认 8 产品 |
| | `posts_eyebrow` / `posts_title` / `posts_subtitle` | `text` | 文章区标题组 |
| | `posts_home_limit` | `number` | 首页展示文章数（默认 `6`） |
| **扩展板块与页脚** | `now_eyebrow` / `now_title` / `now_status` | `text` / `textarea` | Now 板块内容 |
| | `now_metrics` | `list` | 生态指标卡片列表 |
| | `cta_title` / `cta_subtitle` / `contact_email` | `text` / `textarea` | 底部交流区文案与联系邮箱 |
| | `footer_tagline` / `icp_number` | `text` | 页脚签名与备案号 |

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
