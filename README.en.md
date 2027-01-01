<div align="center">

# Meridian Showcase · Bubo CMS Theme

**A flagship personal portal & multi-product showcase theme for [Bubo CMS](https://v5ai.xin)**

[![Version](https://img.shields.io/badge/version-1.1.2-2563EB?style=flat-square)](./meridian-showcase/theme.json)
[![Bubo Spec](https://img.shields.io/badge/Bubo%20CMS%20Spec-v1-0EA5E9?style=flat-square)](./meridian-showcase/theme.json)
[![Settings](https://img.shields.io/badge/settings-97%20fields-6366F1?style=flat-square)](#2-themeconfig-reference)
[![i18n](https://img.shields.io/badge/i18n-zh--CN%20%7C%20en--US-10B981?style=flat-square)](./meridian-showcase/locales)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18-339933?style=flat-square&logo=node.js&logoColor=white)](./package.json)

[简体中文](./README.md) · **English**

[Features](#-key-features) · [Quick Start](#-quick-start) · [Local Dev & Deploy](#-local-development--deployment) · [Visual Guidelines](#-visual-assets--image-guidelines) · [Developer Contract](#-developer-api--template-contract) · [Customization](#-customization--extension-guide)

<br />

<img src="./meridian-showcase/preview.svg" alt="Meridian Showcase Theme Preview" width="820" />

</div>

---

## Overview

**Meridian Showcase** (`meridian-showcase`) is built strictly to **Bubo CMS Theme Development Spec v1** for indie developers maintaining multiple products alongside a technical blog.

It leads with a **100% full-viewport-width product carousel banner**, followed by six modular, reorderable sections: **Mission & Vision**, **Product Matrix**, **Blog Articles**, **Now & Ecosystem**, and **Friends & Connect** — all configurable directly from the Bubo Admin Console.

---

## ✨ Key Features

- **Edge-to-Edge Hero Banner Carousel**: Full-viewport-width showcase with autoplay, pause-on-hover, prev/next arrows, touch swipe, keyboard navigation, and a bottom product dock. Replace artwork via Bubo's Media Library or add unlimited slides via the `banners` custom collection.
- **8 Pre-Populated Flagship Products**: Ready-to-use metadata and built-in WebP banners/covers for `baize.v5ai.xin`, `heron.v5ai.xin`, `kingfisher.v5ai.xin`, `nudge.v5ai.xin`, `v5ai-nb.v5ai.xin`, `v5md.v5ai.xin`, `v5notes.v5ai.xin`, and `v5xs.v5ai.xin`, with flexible merge/override support for CMS `projects` and `collections.products`.
- **Rich Visual Configuration (9 Groups · 97 Fields)**: Customize brand logo & domain pill, light/dark/auto mode, accent color, homepage section order, banner order & artwork, mission/vision manifesto, blog feed, Now metrics, and multi-column footer links.
- **Native Bubo CMS Integration**: Supports Uptime status dots, dynamic navigation, standalone pages, category/tag archives, article TOC, reading progress bar, zero-backend `⌘K / Ctrl+K` instant search (`/search.json`), image lightbox, RSS/Atom feeds, and Bubo's path-isolated feedback widget.
- **Bilingual & Lightweight Tooling**: Ships with `zh-CN` / `en-US` localization plus a zero-runtime-dependency Node.js preview server, static site builder, `.zip` packager, and one-command CMS theme push.

---

## 🚀 Quick Start

### Option 1: Install in Bubo CMS Admin

1. Package the theme locally:
   ```bash
   pnpm run pack
   # Outputs dist/meridian-showcase-1.1.2.zip
   ```
2. Open your Bubo Admin Console (`https://bubo-admin.v5ai.xin/cms?tab=themes`), click **Upload Theme**, and select `dist/meridian-showcase-1.1.2.zip`.
3. Bubo automatically validates `theme.json`, SemVer versioning, and all template syntax.
4. Click **Configure** to customize branding, banners, and vision copy, inspect with **Preview**, then click **Apply & Publish** to trigger an SSG build.

### Option 2: Extend Banners & Products (No Code Required)

> [!TIP]
> Beyond the 8 built-in products, you can dynamically add unlimited banners and product cards directly in Bubo CMS without editing any template files.

- **Add Custom Banners**: Go to **Custom Collections → `banners`** and create new entries (use `banner_custom_position` in theme settings to append `after`, prepend `before`, or show `only_custom`):
  - `title`: Slide headline
  - `summary`: Short description
  - `cover_url`: Widescreen banner image (`1920 × 800 px`+ recommended; falls back to curated gradient canvas when empty)
  - `extra_data`: `{ "url": "https://...", "badge": "Category", "domain": "example.v5ai.xin", "cta_label": "Visit Site", "enabled": true }`
- **Add Product Matrix Cards**: Add entries under **Projects (`projects`)** or **Custom Collections → `products`**, and control merging with built-in products via `projects_merge_defaults` and `projects_custom_position`:
  - For `collections.products`: set `title`, `summary`, `cover_url` (`16:10`), and `extra_data` (`url` / `domain` / `repo_url` / `tags` / `badge` / `stack` / `status` / `online` / `enabled`).

---

## 💻 Local Development & Deployment

### Prerequisites

- **Node.js** `>= 18`
- **Python 3** (used by `pack.mjs` to create `.zip` archives)
- **pnpm** (recommended; `npm` also works; `@v5ai/bubo-deploy` is only needed for `deploy`)

### Available Scripts

| Command | Description |
| :--- | :--- |
| `pnpm run preview` | Start the live-reloading local preview server (`http://127.0.0.1:4173/`) |
| `pnpm run pack` | Validate `theme.json` & templates and package into `dist/meridian-showcase-<version>.zip` |
| `pnpm run build` | Build a standalone static site to `dist/site/` from [site-data.json](./site-data.json) |
| `pnpm run deploy` | Run `pack` and push the theme package to Bubo CMS via `bubo-deploy theme push` |

### 1. Local Live Preview

```bash
pnpm run preview
```

Custom CLI flags are supported:

```bash
node scripts/preview-server.mjs \
  --port 4173 \
  --host 127.0.0.1 \
  --theme ./meridian-showcase \
  --data ./preview-data.json
```

Templates, styles, scripts, `theme.json`, and `preview-data.json` are reloaded on every HTTP request — simply refresh your browser after saving changes.

To test local images or config overrides, drop assets into `preview-assets/` (served at `/preview-assets/*`) and edit `theme_overrides` in [preview-data.json](./preview-data.json):

```json
{
  "theme_overrides": {
    "accent_color": "#0EA5E9",
    "banner_baize_image": "/preview-assets/banners/baize-banner.png",
    "banner_slides": [
      { "id": "heron", "label": "Heron", "enabled": true },
      { "id": "baize", "label": "Baize", "enabled": true }
    ]
  }
}
```

### 2. Offline Build & One-Command Push to Bubo CMS

> [!IMPORTANT]
> `pnpm run build` reads [site-data.json](./site-data.json) by default and blocks any data file marked with `_is_preview: true` (such as [preview-data.json](./preview-data.json)) to prevent mock preview posts from being published to production.

Push the theme directly to Bubo CMS (**updates the theme package only; never overwrites live CMS content**):

1. Copy the environment template and set your Bubo admin JWT (`.env.local` is gitignored):
   ```bash
   cp .env.local.example .env.local
   ```
2. Pack and push:
   ```bash
   pnpm run deploy
   ```
3. In Bubo CMS Admin → **CMS Workbench**, click **Generate & Publish (SSG)** to rebuild the live site with the updated theme.

---

## 🎨 Visual Assets & Image Guidelines

Follow these sizing and safe-area guidelines to keep banners and product cards sharp across desktop, Retina, and mobile viewports:

### Dimensions & Aspect Ratios

| Asset Type | Container Rules & Rendered Size | Recommended Dimensions | Cropping |
| :--- | :--- | :--- | :--- |
| **Hero Banner**<br>`.banner-slide__bg` | `100%` viewport width × `620px` default height (`420–860px` configurable; `500px` on mobile)<br>Typical ratio `~2.32:1` to `3.1:1` | **Standard: `1920 × 800 px`** (`2.4:1`)<br>**HiDPI: `2560 × 1080 px`** | `object-fit: cover`<br>centered |
| **Product Matrix Cover**<br>`.project-card__media` | Fixed **`16 : 10`** (`1.6:1`) aspect ratio<br>3 cols `~375×234` / 2 cols `~574×359` / 4 cols `~275×172` | **Standard: `1280 × 800 px`** (`16:10`)<br>**Lightweight: `960 × 600 px`** (min `800 × 500 px`) | `object-fit: cover`<br>centered |

### Composition & Safe-Area Rules

- **Hero Banner (`1920 × 800 px`)**:
  - **Left 45% atmospheric space**: Overlaid with a dark gradient scrim (`.banner-slide__scrim`) holding white badge, headline, summary, and CTA buttons. Keep the left side dark and low-contrast.
  - **Right 55% focal visual**: Place the signature UI preview, architecture diagram, or device mockup on the right half with subtle brand accent glow.
  - **Bottom `58px` clearance**: Reserved for the product dock (`.banner-dock`); position focal visuals slightly above vertical center (`~translateY(-54%)`).
- **Product Matrix Cover (`1280 × 800 px`)**:
  - **Centered showcase**: Reflect each product's actual light/dark theme and brand palette with balanced margins.
  - **Top-right safe zone**: The live uptime pill (`.status-chip`) floats `12px` from the top-right corner; keep key logos and text away from that corner.
  - **Lightbox quality**: Covers support click-to-zoom (`data-zoomable`); use optimized PNG or high-quality WebP.

---

## 📁 Directory Structure

<details>
<summary>Expand full repository and theme directory tree</summary>

```text
meridian-showcase/
├── README.md                              # Chinese documentation
├── README.en.md                           # English documentation (this file)
├── package.json                           # preview / pack / build / deploy scripts
├── .env.local.example                     # Example credentials & build env vars
├── preview-data.json                      # Mock CMS data (_is_preview: true guarded)
├── site-data.json                         # Production static-build data
├── preview-assets/                        # Local preview assets (/preview-assets/*)
│   ├── banners/                           # Local preview hero banners
│   └── covers/                            # Local preview product covers (16:10)
├── scripts/
│   ├── template-engine.mjs                # Sandboxed Bubo-compatible template renderer
│   ├── preview-server.mjs                 # Zero-dependency live preview server
│   ├── pack.mjs                           # Manifest validator & .zip packager
│   ├── build.mjs                          # Offline static site builder (dist/site/)
│   └── deploy-theme.mjs                   # Pack & push to Bubo CMS Admin
└── meridian-showcase/                     # Standard Bubo CMS theme package source
    ├── theme.json                         # Manifest & 97-field settings_schema (9 groups)
    ├── preview.svg                        # Theme cover preview (1200×750)
    ├── README.md                          # Concise bundled theme readme
    ├── locales/
    │   ├── zh-CN.json                     # Simplified Chinese strings
    │   └── en-US.json                     # English strings
    ├── assets/
    │   ├── css/style.css                  # Light/dark design system & responsive styles
    │   ├── js/main.js                     # Carousel, ⌘K search, lightbox, theme/i18n toggle
    │   └── images/
    │       ├── banners/*.webp             # Built-in WebP hero banners (×8)
    │       └── covers/*.webp              # Built-in WebP product covers (×8)
    └── templates/
        ├── layouts/base.html              # Base HTML shell (bubo.head_inject / body_inject)
        ├── partials/
        │   ├── header.html                # Sticky frosted header & mobile drawer
        │   ├── footer.html                # Configurable multi-column footer
        │   ├── banner.html                # Full-width carousel container & dock
        │   ├── banner_builtin_slides.html # Built-in 8-product banner slides
        │   ├── banner_custom_slides.html  # Custom collections.banners slides
        │   ├── search_modal.html          # Zero-backend search dialog (/search.json)
        │   ├── home_vision.html           # Section 2: Mission, Vision & Principles
        │   ├── home_projects.html         # Section 3: Product matrix orchestrator
        │   ├── project_builtin_cards.html # Built-in 8-product cards
        │   ├── project_cms_cards.html     # CMS projects cards
        │   ├── project_collection_cards.html # Custom collections.products cards
        │   ├── home_posts.html            # Section 4: Latest blog posts
        │   ├── home_now.html              # Section 5: Current focus & metrics
        │   └── home_connect.html          # Section 6: Friends & Contact CTA
        ├── index.html                     # Modular homepage
        ├── post.html                      # Article detail (TOC / prev-next / feedback)
        ├── page.html                      # Standalone page (/pages/{slug}/)
        ├── posts.html                     # Paginated blog archive
        ├── projects.html                  # Dedicated projects showcase page
        ├── category.html                  # Category archive
        ├── tag.html                       # Tag archive
        └── 404.html                       # Custom 404 page
```

</details>

---

## 🧩 Developer API & Template Contract

### 1. `settings_schema` Field Types

Bubo Admin dynamically renders settings forms from `settings_schema` and merges defaults with saved site overrides into `theme.config`:

| `type` | Admin UI Control | Value Type in `theme.config` | Extra Properties |
| :--- | :--- | :--- | :--- |
| `text` / `textarea` | Single-line / multi-line input | `String` | `help` |
| `number` | Number input (slider when `min` & `max` are set) | `Number` | `min`, `max` |
| `boolean` | Toggle switch | `Boolean` | — |
| `color` | Color picker + HEX input | `String` (e.g. `"#2563EB"`) | — |
| `select` | Dropdown select | `String` | Required `options: [{label, value}]` |
| `image` | Media Library picker/uploader | `String` (image URL) | `help` |
| `list` | Draggable key/value list | `Array<{label, value}>` | — |
| `sections` | Draggable + `↑/↓` + visibility toggle list | `Array<{id, label, enabled}>` | — |
| `code` | CSS editor (`custom_css` auto-injected into `<head>`) | `String` | — |

### 2. `theme.config` Reference

<details>
<summary>Expand all 9 groups · 97 configuration fields</summary>

| Group | Key | Type | Default / Purpose |
| :--- | :--- | :--- | :--- |
| **Brand Identity (6)** | `brand_logo` | `image` | Header logo image (falls back to site icon, avatar, or text mark) |
| | `brand_logo_text` | `text` | `M` (fallback monogram when no logo image is set) |
| | `logo_size` / `logo_radius` | `number` | `28` / `8` (px) |
| | `brand_name` / `brand_domain` | `text` | Brand name (falls back to `site.name`) / domain pill (`v5ai.xin`) |
| **Layout & Appearance (8)** | `home_sections` | `sections` | `banner` → `vision` → `projects` → `posts` → `now` → `connect` |
| | `color_mode` | `select` | `light` / `dark` / `auto` |
| | `accent_color` | `color` | `#2563EB` (maps to `--accent`) |
| | `banner_height` | `number` | `620` (`420–860 px`, maps to `--banner-height`) |
| | `banner_autoplay` / `banner_interval` | `boolean` / `number` | `true` / `5500` (`2500–15000 ms`) |
| | `show_uptime_dot` | `boolean` | `true` (toggles live uptime dot on project cards) |
| | `custom_css` | `code` | Custom CSS overrides |
| **Banner Order (2)** | `banner_slides` | `sections` | 8 IDs: `baize`, `heron`, `kingfisher`, `nudge`, `ai`, `v5md`, `v5notes`, `v5xs` |
| | `banner_custom_position` | `select` | `after` / `before` / `only_custom` (for `collections.banners`) |
| **Banner Assets (40)** | `banner_<id>_image` / `title` / `badge` / `subtitle` / `url` | `image` / `text` / `textarea` | 5 asset & copy fields per built-in product (×8) |
| **Mission & Vision (11)** | `about_eyebrow` / `about_title` / `about_lead` / `about_body` | `text` / `textarea` | Eyebrow, heading, lead paragraph, and supporting copy |
| | `vision_title` / `vision_statement` | `text` / `textarea` | Vision card title and manifesto |
| | `github_url` / `github_label` / `website_url` / `website_label` | `text` | GitHub & personal website links and button labels |
| | `about_pillars` | `list` | Core engineering principles / roadmap pillars |
| **Projects & Blog (11)** | `projects_eyebrow` / `projects_title` / `projects_subtitle` | `text` | Projects section header |
| | `project_columns` | `select` | `2` / `3` / `4` columns |
| | `projects_merge_defaults` / `projects_custom_position` | `boolean` / `select` | Merge built-in 8 products (default `true`) & custom placement (`after` / `before`) |
| | `show_default_projects_fallback` | `boolean` | Show built-in 8 products when CMS `projects` is empty |
| | `posts_eyebrow` / `posts_title` / `posts_subtitle` / `posts_home_limit` | `text` / `number` | Blog section header & homepage post limit (default `6`) |
| **Extra Sections (7)** | `now_eyebrow` / `now_title` / `now_status` / `now_metrics` | `text` / `textarea` / `list` | Current focus block & ecosystem metric cards |
| | `cta_title` / `cta_subtitle` / `contact_email` | `text` / `textarea` | Bottom contact CTA band |
| **Footer Settings (12)** | `footer_tagline` / `footer_brand_links` | `text` / `list` | Footer tagline & brand quick links |
| | `footer_col1_title` / `footer_col1_links` | `text` / `list` | Column 1 title & links (default: Products; empty hides column) |
| | `footer_col2_title` / `footer_col2_links` | `text` / `list` | Column 2 title & links (default: Open Source & Tools) |
| | `footer_col3_title` / `footer_col3_links` | `text` / `list` | Column 3 title & links (default: Navigation) |
| | `footer_append_pages` | `boolean` | Auto-append published CMS pages to Column 3 (default `true`) |
| | `footer_copyright` / `icp_number` / `icp_url` | `text` | Custom copyright notice & optional ICP filing info |

</details>

### 3. Template Context, Engine Syntax & Static Routes

<details>
<summary>Expand Template Context, sandboxed engine rules, routes & frontend hooks</summary>

#### Template Context Variables

| Variable | Scope | Shape |
| :--- | :--- | :--- |
| `site` | Global | `site_key`, `name`, `description`, `icon_url`, `primary_url`, `lang`, `navigation: [{label, url, href}]`, `feedback_enabled`, `analytics_enabled` |
| `profile` | Global | `display_name`, `avatar_url`, `title`, `bio`, `socials: [{name, label, url, icon}]` |
| `theme` | Global | `id`, `config` (merged defaults + saved site overrides) |
| `posts` | Global (paginated on `posts.html`) | `[{title, slug, url, summary, content_html, toc, cover_url, category, tags, reading_minutes, published_at}]` |
| `post` | `post.html` | Current post + `prev_post`, `next_post`, `toc: [{id, text, level}]` |
| `pages` / `page` | Global / `page.html` | Standalone pages list & current page (`content_html`, `toc`, `seo_meta`) |
| `projects` | Global | `[{name, slug, icon_url, cover_url, logo_url, secondary_image, description, url, repo_url, status, stack, interface_note, category, tags, online, extra_data}]` |
| `categories` / `tags` | Global | Taxonomy arrays (`category.html` / `tag.html` also inject current `category` / `tag`) |
| `collections` | Global | Custom collections map: `banners`, `products`, `friends`, `faq` (`title`, `summary`, `cover_url`, `extra_data`) |
| `pagination` | Archive pages | `{current_page, total_pages, prev_url, next_url}` |
| `bubo` | Global (**required**) | `head_inject` (SEO/OG/probe/custom CSS), `body_inject`, `feedback_widget` |

#### Sandboxed Template Engine Syntax

Bubo uses a pure-Rust Tera/Jinja2-compatible sandboxed engine (`template_engine.rs`):

- **Inheritance & Partials**: `{% extends "layouts/base.html" %}` (first line), `{% block name %}...{% endblock %}`, `{% include "partials/..." %}`
- **Control Flow**: `{% if / elif / else / endif %}` (with `and`/`or`/`not`, comparisons, parentheses), `{% for item in arr %}` (`loop.index`, `loop.index0`, `loop.first`, `loop.last`, `loop.length`)
- **Functions**: `{{ asset(path='css/style.css') }}` (content-hashed asset path), `{{ t(key='nav.posts') }}` (from `locales/<lang>.json`)
- **Filters**: `| safe`, `| default(value='...')`, `| date(format="%Y-%m-%d")`

> [!NOTE]
> `{% set %}`, `{% macro %}`, and filters such as `| length`, `| slice`, `| join`, or `| truncate` are **not** supported. To cap loop iterations, use `{% if loop.index <= theme.config.posts_home_limit %}`.

#### Routes & Generated Static Files

| Template | Output Path | Required |
| :--- | :--- | :--- |
| `templates/index.html` | `/index.html` | Required |
| `templates/post.html` | `/posts/{slug}/index.html` | Required |
| `templates/page.html` | `/pages/{slug}/index.html` | Required |
| `templates/posts.html` | `/posts/index.html` & `/posts/page/{n}/index.html` | Optional |
| `templates/projects.html` | `/projects/index.html` | Optional |
| `templates/category.html` / `tag.html` | `/categories/{slug}/index.html` / `/tags/{slug}/index.html` | Optional |
| `templates/404.html` | `/404.html` | Optional |
| *(Auto-generated by Bubo)* | `/search.json`, `/rss.xml`, `/atom.xml`, `/sitemap.xml`, `/robots.txt` | Auto |

#### CSS Custom Properties & Frontend Hooks

- **Dynamic CSS Variables** (`layouts/base.html` `:root`): `--accent`, `--banner-height`, `--brand-logo-size`, `--brand-logo-radius`.
- **Theme Mode**: Controlled via `<html data-theme="light | dark | auto">`, persisted in `localStorage['ms-theme']`.
- **JS Hooks**: `[data-carousel]` / `[data-autoplay]` / `[data-interval]` (carousel + isolated horizontal dock scrolling), `[data-zoomable]` / `[data-caption]` (lightbox zoom), `#ms-search-open` / `⌘K` / `Ctrl+K` (lazy-loaded `/search.json` search).

</details>

---

## 🔧 Customization & Extension Guide

### Adding a 9th Built-In Product

> For dynamic additions without editing templates, prefer **Custom Collections → `banners` / `products`** in Bubo Admin. To bake a new product into the theme defaults:

1. Add `{ "id": "bubo", "label": "Bubo · bubo.v5ai.xin", "enabled": true }` to `banner_slides.default` in [meridian-showcase/theme.json](./meridian-showcase/theme.json) and define `banner_bubo_image/title/badge/subtitle/url`.
2. Add the corresponding `{% elif slide.id == 'bubo' %}` branch in [banner_builtin_slides.html](./meridian-showcase/templates/partials/banner_builtin_slides.html) and [project_builtin_cards.html](./meridian-showcase/templates/partials/project_builtin_cards.html), and place default WebP artwork under `meridian-showcase/assets/images/{banners,covers}/`.
3. Optionally add custom palette classes in [style.css](./meridian-showcase/assets/css/style.css).
4. Bump `version` in `theme.json` & `package.json`, verify with `pnpm run preview`, then run `pnpm run pack` or `pnpm run deploy`.

### Adding a Custom Homepage Section

1. Register `{ "id": "my_section", "label": "My Section", "enabled": true }` in `home_sections.default` inside [meridian-showcase/theme.json](./meridian-showcase/theme.json).
2. Create `meridian-showcase/templates/partials/home_my_section.html` and wire `{% elif sec.id == 'my_section' %}{% include "partials/home_my_section.html" %}` inside [index.html](./meridian-showcase/templates/index.html).

---

## ✅ Pre-Release Checklist

- [ ] `theme.json` `id` uses only lowercase letters, digits, and hyphens; `version` is bumped following SemVer.
- [ ] `layouts/base.html` includes `{{ bubo.head_inject | safe }}` and `{{ bubo.body_inject | safe }}`.
- [ ] `post.html` and `page.html` include `{{ bubo.feedback_widget | safe }}`.
- [ ] All static assets use `{{ asset(path='...') }}` with no hardcoded domains.
- [ ] Verified desktop (`1440px`), tablet (`768px`), and mobile (`375px`) via `pnpm run preview` with zero horizontal overflow.
- [ ] Packaged via `pnpm run pack` (or pushed via `pnpm run deploy`) and verified via Bubo CMS Draft Preview before publishing.
