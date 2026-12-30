#!/usr/bin/env node
/**
 * Bubo CMS 主题本地实时预览服务器（零依赖，100% 兼容 Bubo template_engine.rs 语法）
 * 用法：
 *   npm run preview
 *   node scripts/preview-server.mjs --port 4173 --theme ./meridian-showcase --data ./preview-data.json
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createEngine, loadBaseContext, buildSearchIndex, buildRssXml } from './template-engine.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const out = {
    port: 4173,
    host: '127.0.0.1',
    theme: path.join(ROOT_DIR, 'meridian-showcase'),
    data: path.join(ROOT_DIR, 'preview-data.json'),
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--port' && argv[i + 1]) out.port = Number(argv[++i]) || 4173;
    else if (a === '--host' && argv[i + 1]) out.host = argv[++i];
    else if (a === '--theme' && argv[i + 1]) out.theme = path.resolve(argv[++i]);
    else if (a === '--data' && argv[i + 1]) out.data = path.resolve(argv[++i]);
  }
  return out;
}

const OPTS = parseArgs(process.argv.slice(2));

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function serveStatic(res, filePath) {
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) return false;
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

const server = http.createServer((req, res) => {
  try {
    const reqUrl = new URL(req.url || '/', `http://${OPTS.host}:${OPTS.port}`);
    const pathname = decodeURIComponent(reqUrl.pathname);

    // Static theme assets (/assets/*)
    if (pathname.startsWith('/assets/')) {
      const rel = pathname.slice('/assets/'.length).replace(/^\/+/, '');
      const abs = path.resolve(OPTS.theme, 'assets', rel);
      if (abs.startsWith(path.resolve(OPTS.theme, 'assets')) && serveStatic(res, abs)) return;
      res.writeHead(404);
      res.end('Asset not found');
      return;
    }

    // Optional local preview images (/preview-assets/*)
    if (pathname.startsWith('/preview-assets/')) {
      const rel = pathname.slice('/preview-assets/'.length).replace(/^\/+/, '');
      const base = path.resolve(ROOT_DIR, 'preview-assets');
      const abs = path.resolve(base, rel);
      if (abs.startsWith(base) && serveStatic(res, abs)) return;
      res.writeHead(404);
      res.end('Preview asset not found');
      return;
    }

    const engine = createEngine(OPTS.theme);
    const { baseCtx, catMap, tagMap } = loadBaseContext({
      themeDir: OPTS.theme,
      dataPath: OPTS.data,
      isPreview: true,
    });

    // /search.json
    if (pathname === '/search.json') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(JSON.stringify(buildSearchIndex(baseCtx)));
      return;
    }

    // /rss.xml & /atom.xml
    if (pathname === '/rss.xml' || pathname === '/atom.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(buildRssXml(baseCtx));
      return;
    }

    let html = null;
    let status = 200;

    if (pathname === '/' || pathname === '/index.html') {
      html = engine.render('index.html', baseCtx);
    } else if (pathname === '/posts' || pathname === '/posts/') {
      html = engine.render('posts.html', baseCtx);
    } else if (pathname === '/projects' || pathname === '/projects/') {
      html = engine.render('projects.html', baseCtx);
    } else if (pathname.startsWith('/posts/')) {
      const slug = pathname.replace(/^\/posts\/|\/+$/g, '');
      const idx = baseCtx.posts.findIndex((p) => p.slug === slug);
      if (idx !== -1) {
        const post = {
          ...baseCtx.posts[idx],
          prev_post: idx > 0 ? baseCtx.posts[idx - 1] : null,
          next_post: idx + 1 < baseCtx.posts.length ? baseCtx.posts[idx + 1] : null,
        };
        html = engine.render('post.html', { ...baseCtx, post });
      }
    } else if (pathname.startsWith('/pages/')) {
      const slug = pathname.replace(/^\/pages\/|\/+$/g, '');
      const page = baseCtx.pages.find((p) => p.slug === slug);
      if (page) {
        html = engine.render('page.html', { ...baseCtx, page });
      }
    } else if (pathname.startsWith('/categories/')) {
      const key = pathname.replace(/^\/categories\/|\/+$/g, '');
      const cat = catMap.get(key);
      if (cat) {
        html = engine.render('category.html', { ...baseCtx, category: cat, posts: cat.posts });
      }
    } else if (pathname.startsWith('/tags/')) {
      const key = pathname.replace(/^\/tags\/|\/+$/g, '');
      const tag = tagMap.get(key);
      if (tag) {
        html = engine.render('tag.html', { ...baseCtx, tag, posts: tag.posts });
      }
    }

    if (html === null) {
      status = 404;
      html = engine.hasTemplate('404.html')
        ? engine.render('404.html', baseCtx)
        : '<h1>404 Not Found</h1>';
    }

    res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
    res.end(html);
  } catch (err) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Preview render error:\n${err.stack || err.message}`);
  }
});

server.listen(OPTS.port, OPTS.host, () => {
  console.log(`\n  Meridian Showcase · Bubo CMS 本地预览已启动`);
  console.log(`  ─────────────────────────────────────────────`);
  console.log(`  ➜  首页预览:   http://${OPTS.host}:${OPTS.port}/`);
  console.log(`  ➜  项目矩阵:   http://${OPTS.host}:${OPTS.port}/projects/`);
  console.log(`  ➜  博客文章:   http://${OPTS.host}:${OPTS.port}/posts/`);
  console.log(`  ➜  主题目录:   ${OPTS.theme}`);
  console.log(`  ➜  模拟数据:   ${OPTS.data}`);
  console.log(`  提示：修改模板、样式、theme.json 或 preview-data.json 后刷新浏览器即生效。\n`);
});
