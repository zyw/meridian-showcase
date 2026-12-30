# Meridian Showcase · Bubo CMS Theme

[简体中文](./README.md) | **English**

**Meridian Showcase** (`meridian-showcase`) is a flagship personal portal and multi-product showcase theme built strictly to **Bubo CMS Theme Development Spec v1**. Designed for indie developers maintaining multiple products alongside a technical blog, it leads with a **100% full-viewport-width product carousel banner**, followed by *What I'm Building & Vision*, *Product Matrix*, *Blog Articles*, *Now & Ecosystem*, and *Friends & Connect*.

---

## Table of Contents

- [Key Features](#key-features)
- [Directory Structure](#directory-structure)
- [Quick Start (Site Owners)](#quick-start-site-owners)
- [Visual Assets & Image Guidelines](#visual-assets--image-guidelines)
- [Local Development & Live Preview](#local-development--live-preview)
- [Developer API & Template Contract](#developer-api--template-contract)
  - [1. `theme.json` & `settings_schema` Field Types](#1-themejson--settings_schema-field-types)
  - [2. `theme.config` Reference](#2-themeconfig-reference)
  - [3. Template Context Variables](#3-template-context-variables)
  - [4. Template Engine Syntax, Functions & Filters](#4-template-engine-syntax-functions--filters)
  - [5. Routes & Generated Static Files](#5-routes--generated-static-files)
  - [6. CSS Custom Properties & Frontend Hooks](#6-css-custom-properties--frontend-hooks)
- [Customization & Extension Guide](#customization--extension-guide)
- [Pre-Release Checklist](#pre-release-checklist)

---

## Key Features

- **Edge-to-Edge Full-Width Hero Banner Carousel**: Spans 100% of the viewport width with autoplay, pause-on-hover, prev/next arrows, touch swipe, keyboard navigation, and a bottom product dock. Upload custom banner artwork per product via Bubo's Media Library and drag-and-drop to reorder or toggle slides in the admin panel.
- **8 Flagship Products Pre-Populated**: Ships with ready-to-use default metadata and curated product-themed visual backdrops for `baize.v5ai.xin`, `heron.v5ai.xin`, `kingfisher.v5ai.xin`, `nudge.v5ai.xin`, `ai.v5ai.xin`, `v5md.v5ai.xin`, `v5notes.v5ai.xin`, and `v5xs.v5ai.xin`.
- **Modular Homepage Layout**: All 6 homepage sections (`banner`, `vision`, `projects`, `posts`, `now`, `connect`) can be reordered or toggled via Bubo's visual `sections` editor.
- **Native Bubo CMS Integration**: Supports Uptime online status dots, dynamic navigation menus, standalone pages, category/tag archives, article TOC, reading progress bar, zero-backend `⌘K / Ctrl+K` instant search (`/search.json`), RSS/Atom feeds, and Bubo's path-isolated feedback widget.
- **Zero-Dependency Local Preview & Bundler**: Includes a standalone Node.js preview server and zip packager for instant local iteration without running a Bubo backend.

---

## Directory Structure

```text
bubo-theme/
├── README.md                          # Chinese documentation
├── README.en.md                       # English documentation (this file)
├── package.json                       # npm run preview / npm run pack scripts
├── preview-data.json                  # Mock CMS data & local theme_overrides
├── scripts/
│   ├── preview-server.mjs             # Zero-dependency local preview server
│   └── pack.mjs                       # Manifest validator & .zip packager
├── dist/
│   └── meridian-showcase-1.1.1.zip    # Upload-ready Bubo CMS theme package
└── meridian-showcase/                 # Standard Bubo CMS theme root
    ├── theme.json                     # Theme manifest & 81-field settings_schema
    ├── preview.svg                    # Theme cover preview (1200×750)
    ├── README.md                      # Bundled package readme
    ├── locales/
    │   ├── zh-CN.json                 # Simplified Chinese strings
    │   └── en-US.json                 # English strings
    ├── assets/
    │   ├── css/style.css              # Light/dark design system & responsive layout
    │   └── js/main.js                 # Full-width carousel, ⌘K search, lightbox, theme toggle
    └── templates/
        ├── layouts/base.html          # Base HTML shell (embeds bubo.head_inject / body_inject)
        ├── partials/
        │   ├── header.html            # Sticky frosted header & mobile nav drawer
        │   ├── footer.html            # Multi-column footer with product links & RSS
        │   ├── banner.html            # 100% viewport-width product carousel banner
        │   ├── search_modal.html      # Static search dialog (/search.json)
        │   ├── home_vision.html       # Section 2: Mission, Vision, GitHub & Personal Site
        │   ├── home_projects.html     # Section 3: Project cards (CMS projects + 8-product fallback)
        │   ├── home_posts.html        # Section 4: Latest blog posts
        │   ├── home_now.html          # Section 5: Current focus & ecosystem metrics
        │   └── home_connect.html      # Section 6: Friends collection & Contact CTA
        ├── index.html                 # Modular homepage
        ├── post.html                  # Article detail (TOC / prev-next / feedback widget)
        ├── page.html                  # Standalone page (/pages/:slug/)
        ├── posts.html                 # Paginated blog archive
        ├── projects.html              # Dedicated projects showcase page
        ├── category.html              # Category archive
        ├── tag.html                   # Tag archive
        └── 404.html                   # Custom 404 page
```

---

## Quick Start (Site Owners)

### 1. Install in Bubo CMS

1. Open your Bubo Admin Console: `https://bubo-admin.v5ai.xin/cms?tab=themes`.
2. Click **Upload Theme** and select [dist/meridian-showcase-1.1.1.zip](./dist/meridian-showcase-1.1.1.zip).
3. Bubo automatically validates `theme.json`, SemVer versioning, and all template syntax.

### 2. Upload Product Banners & Reorder Slides

1. Click **Configure** on **Meridian Showcase**.
2. Open **Hero Banner Order (`banner_slides`)** to drag-and-drop (or click `↑ / ↓`) to reorder the 8 product websites or toggle visibility per slide.
3. Open **Banner Assets (1–4)** and **Banner Assets (5–8)** to upload/pick widescreen banner images (`1920×800+` recommended) directly from the CMS Media Library and edit titles, badges, descriptions, or URLs.

### 3. Customize Vision, Links & Sections

- Edit your mission statement, vision quote, GitHub URL, personal website URL, and core principles under the **Mission & Vision** group.
- Reorder or hide any homepage section under **Homepage Layout & Appearance → `home_sections`**.
- Click **Preview** to inspect the draft build, then **Apply & Publish** to deploy via atomic symlink swap.

---

## Visual Assets & Image Guidelines

To keep both the full-width hero carousel and product matrix cards sharp across standard desktops, Retina displays, and mobile viewports, follow these sizing and composition rules when creating or generating artwork:

### 1. Dimensions & Aspect Ratios

| Asset Type | Container Rules & Rendered Size | Recommended Dimensions | Cropping |
| :--- | :--- | :--- | :--- |
| **Hero Banner**<br>`.banner-slide__bg` | `100%` viewport width × `620px` default height (`420–860px` configurable; `500px` on mobile)<br>Typical ratio `~2.32:1` (`1440×620`) to `3.1:1` (`1920×620`) | **Standard: `1920 × 800 px`** (`2.4:1`)<br>**HiDPI: `2560 × 1080 px`** | `object-fit: cover`<br>centered |
| **Product Matrix Cover**<br>`.project-card__media` | Fixed **`16 : 10`** (`1.6:1`) aspect ratio<br>• 3 cols (default): `~375 × 234 px`<br>• 2 cols (large): `~574 × 359 px`<br>• 4 cols (compact): `~275 × 172 px` | **Standard: `1280 × 800 px`** (`16:10`)<br>**Lightweight: `960 × 600 px`**<br>(Minimum `800 × 500 px`) | `object-fit: cover`<br>centered |

### 2. Composition & Safe-Area Rules

- **Hero Banner (`1920 × 800 px`)**:
  - **Left 45% atmospheric space**: The theme overlays a dark gradient scrim (`.banner-slide__scrim`) with white badge, headline, summary, and CTA buttons on the left. Keep the left side dark, atmospheric, and low-contrast.
  - **Right 55% focal visual**: Place the product's signature UI preview, architecture diagram, or device mockup on the right half, accented with each official site's brand glow.
  - **Bottom `58px` clearance**: Reserve the bottom `58px` for the product dock bar (`.banner-dock`); position the main artwork slightly above vertical center (`~translateY(-54%)`).
- **Product Matrix Cover (`1280 × 800 px`, `16:10`)**:
  - **Centered showcase**: Faithfully reflect each product website's actual light/dark theme and brand palette with the key UI card centered and balanced margins.
  - **Top-right safe zone**: The live uptime pill (`.status-chip`, e.g. `Online`) floats `12px` from the top-right edge. Place domain pills or logos on the top-left or center and keep the top-right corner clear.
  - **Lightbox zoom quality**: Matrix covers support click-to-zoom lightbox preview (`data-zoomable`); `1280 × 800 px` optimized PNG or WebP ensures crisp full-screen inspection.
- **Fallback reuse**: When CMS `projects` is empty and `show_default_projects_fallback` is enabled, cards automatically reuse the corresponding Banner image cropped to `16:10` (`object-fit: cover`).

### 3. Local Preview Directory Convention

Local preview assets live under `preview-assets/` at the repo root (served automatically at `/preview-assets/*` by `preview-server.mjs`):

```text
preview-assets/
├── banners/                 # Hero banner images (1920×800)
│   ├── baize-banner.png
│   ├── heron-banner.png
│   └── ...
└── covers/                  # Product matrix cover images (1280×800, 16:10)
    ├── baize-cover.png
    ├── heron-cover.png
    └── ...
```

---

## Local Development & Live Preview

No external npm dependencies are required — only **Node.js ≥ 18** and **Python 3** (for zip creation).

### Start the Local Preview Server

```bash
npm run preview
```

By default, it serves at `http://127.0.0.1:4173/`. Custom flags are supported:

```bash
node scripts/preview-server.mjs \
  --port 4173 \
  --host 127.0.0.1 \
  --theme ./meridian-showcase \
  --data ./preview-data.json
```

Templates, stylesheets, `theme.json`, and `preview-data.json` are reloaded on every HTTP request — simply refresh your browser after saving any edit.

### Testing Local Banner Images & Config Overrides

1. Create a `preview-assets/` folder at the repository root and drop in test images (e.g. `preview-assets/baize-banner.jpg`).
2. Override any `theme.json` setting inside `theme_overrides` in [preview-data.json](./preview-data.json):

```json
{
  "theme_overrides": {
    "accent_color": "#0EA5E9",
    "banner_baize_image": "/preview-assets/baize-banner.jpg",
    "banner_slides": [
      { "id": "heron", "label": "Heron", "enabled": true },
      { "id": "baize", "label": "Baize", "enabled": true }
    ]
  }
}
```

### Validate & Package `.zip`

```bash
npm run pack
```

Outputs `dist/meridian-showcase-<version>.zip`. You can also use `@v5ai/bubo-deploy`:

```bash
npx @v5ai/bubo-deploy theme pack ./meridian-showcase
npx @v5ai/bubo-deploy theme push ./meridian-showcase.zip
```

---

## Developer API & Template Contract

### 1. `theme.json` & `settings_schema` Field Types

Bubo Admin dynamically renders settings forms from `settings_schema`. During SSG builds, Bubo merges all `default` values with saved per-site `config_values` into `theme.config`.

| `type` | Admin UI Control | Value Type in `theme.config` | Extra Properties |
| :--- | :--- | :--- | :--- |
| `text` | Single-line input | `String` | `help` |
| `textarea` | Multi-line textarea | `String` | `help` |
| `number` | Number input (range slider when `min` & `max` are set) | `Number` | `min`, `max` |
| `boolean` | Toggle switch | `Boolean` | — |
| `color` | Color picker + HEX input | `String` (e.g. `"#2563EB"`) | — |
| `select` | Dropdown select | `String` | Required `options: [{label, value}]` |
| `image` | CMS Media Library picker/uploader | `String` (image URL) | `help` |
| `list` | Draggable key/value list | `Array<{label, value}>` | — |
| `sections` | Draggable + ↑/↓ + visibility toggle list | `Array<{id, label, enabled}>` | — |
| `code` | CSS editor (`custom_css` auto-injected into `<head>`) | `String` | — |

### 2. `theme.config` Reference

| Group | Key | Type | Default / Purpose |
| :--- | :--- | :--- | :--- |
| **Brand Identity** | `brand_logo` | `image` | Header logo image (falls back to site icon, avatar, or text mark) |
| | `brand_logo_text` | `text` | `M` (fallback monogram when no logo image is set) |
| | `logo_size` / `logo_radius` | `number` | `28` / `8` (px) |
| | `brand_name` | `text` | Brand / site name (falls back to `site.name` when empty) |
| | `brand_domain` | `text` | `v5ai.xin` (domain pill beside brand name; leave empty to hide) |
| **Layout & Appearance** | `home_sections` | `sections` | `banner` → `vision` → `projects` → `posts` → `now` → `connect` |
| | `color_mode` | `select` | `light` / `dark` / `auto` |
| | `accent_color` | `color` | `#2563EB` (maps to `--accent`) |
| | `banner_height` | `number` | `620` (420–860 px, maps to `--banner-height`) |
| | `banner_autoplay` | `boolean` | `true` |
| | `banner_interval` | `number` | `5500` (2500–15000 ms) |
| | `show_uptime_dot` | `boolean` | `true` (toggles live uptime dot on project cards) |
| | `custom_css` | `code` | Custom CSS overrides |
| **Banner Order** | `banner_slides` | `sections` | 8 IDs: `baize`, `heron`, `kingfisher`, `nudge`, `ai`, `v5md`, `v5notes`, `v5xs` |
| **Banner Assets (×8)** | `banner_<id>_image` | `image` | Full-bleed banner image (falls back to curated gradient canvas) |
| | `banner_<id>_title` | `text` | Product display title |
| | `banner_<id>_badge` | `text` | Product category badge |
| | `banner_<id>_subtitle` | `textarea` | Short product summary |
| | `banner_<id>_url` | `text` | Official product URL |
| **Mission & Vision** | `about_eyebrow` / `about_title` | `text` | Section eyebrow & heading |
| | `about_lead` / `about_body` | `textarea` | Lead paragraph & supporting copy |
| | `vision_title` / `vision_statement` | `text` / `textarea` | Vision card title & manifesto |
| | `github_url` / `github_label` | `text` | GitHub link & button text |
| | `website_url` / `website_label` | `text` | Personal site link & button text |
| | `about_pillars` | `list` | Engineering principles / roadmap pillars |
| **Projects & Blog** | `projects_eyebrow` / `projects_title` / `projects_subtitle` | `text` | Projects section header |
| | `project_columns` | `select` | `2` / `3` / `4` columns |
| | `show_default_projects_fallback` | `boolean` | Render default 8 products when CMS `projects` is empty |
| | `posts_eyebrow` / `posts_title` / `posts_subtitle` | `text` | Blog section header |
| | `posts_home_limit` | `number` | Max posts shown on homepage (default `6`) |
| **Extra Sections (Now & CTA)** | `now_eyebrow` / `now_title` / `now_status` | `text` / `textarea` | Current focus block |
| | `now_metrics` | `list` | Ecosystem metric cards |
| | `cta_title` / `cta_subtitle` / `contact_email` | `text` / `textarea` | Bottom contact CTA band |
| **Footer Settings** | `footer_tagline` | `text` | Footer brand tagline (empty to hide) |
| | `footer_brand_links` | `list` | Brand quick links row (e.g. GitHub / Website / RSS / Atom) |
| | `footer_col1_title` / `footer_col1_links` | `text` / `list` | Column 1 title & links (default: Products; empty list hides column) |
| | `footer_col2_title` / `footer_col2_links` | `text` / `list` | Column 2 title & links (default: Open Source & Tools) |
| | `footer_col3_title` / `footer_col3_links` | `text` / `list` | Column 3 title & links (default: Navigation) |
| | `footer_append_pages` | `boolean` | Auto-append published CMS pages to Column 3 (default `true`) |
| | `footer_copyright` | `text` | Custom footer copyright text (optional) |
| | `icp_number` / `icp_url` | `text` | Optional ICP record number and link |

### 3. Template Context Variables

Injected by Bubo's SSG context builder (`crates/bubo-cms/src/ssg/context.rs`):

| Variable | Scope | Shape |
| :--- | :--- | :--- |
| `site` | Global | `site_key`, `name`, `description`, `icon_url`, `primary_url`, `lang`, `navigation: [{label, url, href}]`, `feedback_enabled`, `analytics_enabled` |
| `profile` | Global | `display_name`, `avatar_url`, `title`, `bio`, `socials: [{name, label, url, icon}]` |
| `theme` | Global | `id`, `config` (merged schema defaults + saved site overrides) |
| `posts` | Global (paginated on `posts.html`) | `[{title, slug, url, summary, content_html, toc, cover_url, category, tags, reading_minutes, published_at}]` |
| `post` | `post.html` | Current post object + `prev_post`, `next_post`, `toc: [{id, text, level}]` |
| `pages` | Global | `[{title, slug, url, summary, cover_url, category, tags, in_nav}]` |
| `page` | `page.html` | `{title, slug, content_html, toc, seo_meta}` |
| `projects` | Global | `[{name, slug, icon_url, cover_url, logo_url, secondary_image, description, url, repo_url, status, stack, interface_note, category, tags, online, extra_data}]` |
| `categories` / `tags` | Global | Taxonomy arrays; `category.html` / `tag.html` also inject current `category` / `tag` |
| `collections` | Global | Custom collections map, e.g. `collections.friends` (`title`, `summary`, `cover_url`, `extra_data`) |
| `pagination` | Archive pages | `{current_page, total_pages, prev_url, next_url}` |
| `bubo` | Global (**required**) | `head_inject` (SEO/OG/probe/custom CSS), `body_inject`, `feedback_widget` |

### 4. Template Engine Syntax, Functions & Filters

Bubo uses a pure-Rust sandboxed Tera/Jinja2-compatible engine (`template_engine.rs`). Supported constructs:

- **Inheritance & Partials**: `{% extends "layouts/base.html" %}` (first line), `{% block name %}...{% endblock %}`, `{% include "partials/..." %}`
- **Conditionals**: `{% if expr %}...{% elif expr2 %}...{% else %}...{% endif %}` with `and`, `or`, `not`, `==`, `!=`, `<`, `<=`, `>`, `>=`, and parentheses
- **Loops**: `{% for item in arr %}...{% endfor %}` exposing `loop.index` (1-based), `loop.index0`, `loop.first`, `loop.last`, `loop.length`
- **Functions**:
  - `{{ asset(path='css/style.css') }}` — resolves to content-hashed static asset path
  - `{{ t(key='nav.posts') }}` — looks up localized strings from `locales/<lang>.json`
- **Filters**:
  - `| safe` — output raw HTML without escaping
  - `| default(value='...')` or `| default(value=other.path)` — fallback when empty
  - `| date(format="%Y-%m-%d")` — formats RFC3339 timestamps

> **Important**: `{% set %}`, `{% macro %}`, and extra filters such as `| length`, `| slice`, `| join`, or `| truncate` are **not** supported by Bubo's sandboxed engine. To cap loop iterations, use `{% if loop.index <= theme.config.posts_home_limit %}`.

### 5. Routes & Generated Static Files

| Template | Output Path | Required |
| :--- | :--- | :--- |
| `templates/index.html` | `/index.html` | Required |
| `templates/post.html` | `/posts/{slug}/index.html` | Required |
| `templates/page.html` | `/pages/{slug}/index.html` | Required |
| `templates/posts.html` | `/posts/index.html` & `/posts/page/{n}/index.html` | Optional |
| `templates/projects.html` | `/projects/index.html` | Optional |
| `templates/category.html` | `/categories/{slug}/index.html` | Optional |
| `templates/tag.html` | `/tags/{slug}/index.html` | Optional |
| `templates/404.html` | `/404.html` | Optional |
| *(Auto-generated by Bubo)* | `/search.json`, `/rss.xml`, `/atom.xml`, `/sitemap.xml`, `/robots.txt` | Auto |

### 6. CSS Custom Properties & Frontend Hooks

- **Dynamic CSS Variables** injected on `:root` in `layouts/base.html`: `--accent`, `--banner-height`, `--brand-logo-size`, `--brand-logo-radius`.
- **Theme Mode**: Controlled via `<html data-theme="light | dark | auto">` and persisted in `localStorage['ms-theme']`.
- **Frontend JS Hooks**:
  - `[data-carousel]` / `[data-autoplay]` / `[data-interval]`: Initializes the full-width carousel with touch swipe, keyboard controls, and isolated horizontal dock scrolling (never scrolls the page vertically).
  - `[data-zoomable]` / `[data-caption]`: Enables click-to-zoom lightbox preview on any image.
  - `#ms-search-open` / `⌘K` / `Ctrl+K`: Lazy-loads `/search.json` for instant client-side search.

---

## Customization & Extension Guide

### Adding a 9th Product Banner

1. Add `{ "id": "bubo", "label": "Bubo · bubo.v5ai.xin", "enabled": true }` to `banner_slides.default` in `meridian-showcase/theme.json`, and define `banner_bubo_image/title/badge/subtitle/url`.
2. Add an `{% elif slide.id == 'bubo' %}` branch in both `templates/partials/banner.html` and `templates/partials/home_projects.html`.
3. Optionally add `.banner-slide--bubo` and `.project-card__placeholder--bubo` palette rules in `assets/css/style.css`.
4. Verify with `npm run preview`, bump `version` in `theme.json`, and run `npm run pack`.

### Adding a Custom Homepage Section

1. Register `{ "id": "my_section", "label": "My Section", "enabled": true }` in `home_sections.default` inside `theme.json`.
2. Create `templates/partials/home_my_section.html` and wire `{% elif sec.id == 'my_section' %}{% include "partials/home_my_section.html" %}` inside `templates/index.html`.

---

## Pre-Release Checklist

- [ ] `theme.json` `id` uses only lowercase letters, digits, and hyphens; `version` is bumped using SemVer.
- [ ] `layouts/base.html` includes `{{ bubo.head_inject | safe }}` and `{{ bubo.body_inject | safe }}`.
- [ ] `post.html` and `page.html` include `{{ bubo.feedback_widget | safe }}`.
- [ ] All static assets use `{{ asset(path='...') }}` with no hardcoded domains.
- [ ] Verified desktop (`1440px`), tablet (`768px`), and mobile (`375px`) via `npm run preview` with zero horizontal overflow.
- [ ] Packaged via `npm run pack` and tested via Bubo CMS Draft Preview before publishing.
