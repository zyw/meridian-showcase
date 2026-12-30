#!/usr/bin/env node
/**
 * 静态站点构建脚本：基于 Bubo 主题模板与 site-data.json 生成可独立部署的静态站点（默认输出至 dist/site）
 * 注意：默认禁止使用带 _is_preview 标记的 preview-data.json，避免测试文章误发至正式环境。
 * 用法：
 *   pnpm run build
 *   node scripts/build.mjs --out ./dist/site --theme ./meridian-showcase --data ./site-data.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEngine, loadBaseContext, buildSearchIndex, buildRssXml } from './template-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function loadDotEnvLocal() {
  const envPath = path.join(ROOT_DIR, '.env.local');
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    if (!key || process.env[key] !== undefined) continue;
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    process.env[key] = val;
  }
}

loadDotEnvLocal();

function parseArgs(argv) {
  const out = {
    theme: path.join(ROOT_DIR, 'meridian-showcase'),
    data: process.env.SITE_DATA
      ? path.resolve(ROOT_DIR, process.env.SITE_DATA)
      : path.join(ROOT_DIR, 'site-data.json'),
    out: path.join(ROOT_DIR, 'dist', 'site'),
    siteUrl: process.env.SITE_URL || '',
    icpNumber: process.env.ICP_NUMBER || '',
    allowPreviewData: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--theme' && argv[i + 1]) out.theme = path.resolve(argv[++i]);
    else if (a === '--data' && argv[i + 1]) out.data = path.resolve(argv[++i]);
    else if (a === '--out' && argv[i + 1]) out.out = path.resolve(argv[++i]);
    else if (a === '--site-url' && argv[i + 1]) out.siteUrl = argv[++i];
    else if (a === '--icp' && argv[i + 1]) out.icpNumber = argv[++i];
    else if (a === '--allow-preview-data') out.allowPreviewData = true;
  }
  return out;
}

function writeOut(baseDir, relPath, content) {
  const abs = path.join(baseDir, relPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, 'utf8');
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return 0;
  let count = 0;
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      count += copyDir(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.mkdirSync(path.dirname(destPath), { recursive: true });
      fs.copyFileSync(srcPath, destPath);
      count++;
    }
  }
  return count;
}

const OPTS = parseArgs(process.argv.slice(2));
if (fs.existsSync(OPTS.data)) {
  const rawData = JSON.parse(fs.readFileSync(OPTS.data, 'utf8'));
  if (rawData && rawData._is_preview === true && !OPTS.allowPreviewData) {
    console.error(`✗ 拒绝构建：${OPTS.data} 包含本地预览测试数据（_is_preview: true），请使用 site-data.json 或显式传入 --allow-preview-data。`);
    process.exit(1);
  }
}
const engine = createEngine(OPTS.theme);
const { baseCtx, catMap, tagMap } = loadBaseContext({
  themeDir: OPTS.theme,
  dataPath: OPTS.data,
  isPreview: false,
  siteUrl: OPTS.siteUrl,
  icpNumber: OPTS.icpNumber,
});

// Clean previous static site output (without touching dist/*.zip)
fs.rmSync(OPTS.out, { recursive: true, force: true });
fs.mkdirSync(OPTS.out, { recursive: true });

let pageCount = 0;
const emitPage = (relPath, html) => {
  writeOut(OPTS.out, relPath, html);
  pageCount++;
};

// Core pages
emitPage('index.html', engine.render('index.html', baseCtx));
if (engine.hasTemplate('posts.html')) {
  emitPage('posts/index.html', engine.render('posts.html', baseCtx));
}
if (engine.hasTemplate('projects.html')) {
  emitPage('projects/index.html', engine.render('projects.html', baseCtx));
}
if (engine.hasTemplate('404.html')) {
  emitPage('404.html', engine.render('404.html', baseCtx));
}

// Individual posts
baseCtx.posts.forEach((p, idx) => {
  const post = {
    ...p,
    prev_post: idx > 0 ? baseCtx.posts[idx - 1] : null,
    next_post: idx + 1 < baseCtx.posts.length ? baseCtx.posts[idx + 1] : null,
  };
  emitPage(path.join('posts', p.slug, 'index.html'), engine.render('post.html', { ...baseCtx, post }));
});

// Standalone pages
for (const page of baseCtx.pages) {
  emitPage(path.join('pages', page.slug, 'index.html'), engine.render('page.html', { ...baseCtx, page }));
}

// Categories & tags
if (engine.hasTemplate('category.html')) {
  for (const [name, cat] of catMap.entries()) {
    emitPage(
      path.join('categories', name, 'index.html'),
      engine.render('category.html', { ...baseCtx, category: cat, posts: cat.posts })
    );
  }
}
if (engine.hasTemplate('tag.html')) {
  for (const [name, tag] of tagMap.entries()) {
    emitPage(
      path.join('tags', name, 'index.html'),
      engine.render('tag.html', { ...baseCtx, tag, posts: tag.posts })
    );
  }
}

// Search index & feeds
writeOut(OPTS.out, 'search.json', JSON.stringify(buildSearchIndex(baseCtx)));
const rss = buildRssXml(baseCtx);
writeOut(OPTS.out, 'rss.xml', rss);
writeOut(OPTS.out, 'atom.xml', rss);

// Static assets
let assetCount = 0;
assetCount += copyDir(path.join(OPTS.theme, 'assets'), path.join(OPTS.out, 'assets'));
assetCount += copyDir(path.join(ROOT_DIR, 'preview-assets'), path.join(OPTS.out, 'preview-assets'));

console.log(`✓ 已构建静态站点：${OPTS.out}`);
console.log(`  - 页面：${pageCount} 个 HTML + search.json / rss.xml / atom.xml`);
console.log(`  - 资源：${assetCount} 个静态文件`);
