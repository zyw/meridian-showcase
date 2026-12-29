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

// ============================================================================
// Bubo Template Engine (mirrors crates/bubo-cms/src/template_engine.rs)
// ============================================================================

function unquote(s) {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolvePath(ctx, dotPath) {
  const parts = dotPath.trim().split('.');
  let cur = ctx;
  for (const p of parts) {
    if (cur === null || cur === undefined || typeof cur !== 'object') return undefined;
    cur = cur[p];
  }
  return cur;
}

function isTruthy(v) {
  if (v === null || v === undefined || v === false) return false;
  if (typeof v === 'number') return v !== 0 && !Number.isNaN(v);
  if (typeof v === 'string') return v.length > 0;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return Boolean(v);
}

function valueToString(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(v);
}

function extractNamedArgRaw(inner, key) {
  const re = new RegExp(`(?:^|,)\\s*${key}\\s*=\\s*("(?:\\\\.|[^"])*"|'(?:\\\\.|[^'])*'|[^,]+)`);
  const m = inner.match(re);
  return m ? m[1].trim() : null;
}

function tokenizeExpr(input) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '(') { tokens.push({ type: 'lparen' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'rparen' }); i++; continue; }
    if (ch === '=' && input[i + 1] === '=') { tokens.push({ type: 'eq' }); i += 2; continue; }
    if (ch === '!' && input[i + 1] === '=') { tokens.push({ type: 'ne' }); i += 2; continue; }
    if (ch === '!') { tokens.push({ type: 'not' }); i++; continue; }
    if (ch === '<' && input[i + 1] === '=') { tokens.push({ type: 'le' }); i += 2; continue; }
    if (ch === '<') { tokens.push({ type: 'lt' }); i++; continue; }
    if (ch === '>' && input[i + 1] === '=') { tokens.push({ type: 'ge' }); i += 2; continue; }
    if (ch === '>') { tokens.push({ type: 'gt' }); i++; continue; }
    if (ch === "'" || ch === '"') {
      const q = ch;
      i++;
      let s = '';
      while (i < input.length && input[i] !== q) {
        if (input[i] === '\\' && i + 1 < input.length) { s += input[++i]; i++; continue; }
        s += input[i++];
      }
      i++;
      tokens.push({ type: 'str', val: s });
      continue;
    }
    if (/[0-9]/.test(ch) || (ch === '-' && /[0-9]/.test(input[i + 1] || ''))) {
      let start = i;
      if (ch === '-') i++;
      while (i < input.length && /[0-9.]/.test(input[i])) i++;
      tokens.push({ type: 'num', val: Number(input.slice(start, i)) });
      continue;
    }
    let start = i;
    while (i < input.length && !/[\s()=!<>]/.test(input[i])) i++;
    const word = input.slice(start, i);
    if (word === 'and') tokens.push({ type: 'and' });
    else if (word === 'or') tokens.push({ type: 'or' });
    else if (word === 'not') tokens.push({ type: 'not' });
    else if (word === 'true') tokens.push({ type: 'bool', val: true });
    else if (word === 'false') tokens.push({ type: 'bool', val: false });
    else tokens.push({ type: 'ident', val: word });
  }
  return tokens;
}

function evalCondition(ctx, expr) {
  const tokens = tokenizeExpr(expr);
  let pos = 0;
  const peek = () => tokens[pos];

  function eqVal(a, b) {
    if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
    if (typeof a === typeof b) return a === b;
    if ((typeof a === 'string' && typeof b === 'number') || (typeof a === 'number' && typeof b === 'string')) {
      return Number(a) === Number(b);
    }
    if ((typeof a === 'boolean' && typeof b === 'string') || (typeof a === 'string' && typeof b === 'boolean')) {
      return String(a) === String(b);
    }
    return false;
  }

  function parseOr() {
    let lhs = parseAnd();
    while (peek()?.type === 'or') {
      pos++;
      const rhs = parseAnd();
      lhs = isTruthy(lhs) || isTruthy(rhs);
    }
    return lhs;
  }
  function parseAnd() {
    let lhs = parseNot();
    while (peek()?.type === 'and') {
      pos++;
      const rhs = parseNot();
      lhs = isTruthy(lhs) && isTruthy(rhs);
    }
    return lhs;
  }
  function parseNot() {
    if (peek()?.type === 'not') {
      pos++;
      return !isTruthy(parseNot());
    }
    return parseCmp();
  }
  function parseCmp() {
    const lhs = parsePrimary();
    const t = peek()?.type;
    if (t === 'eq') { pos++; return eqVal(lhs, parsePrimary()); }
    if (t === 'ne') { pos++; return !eqVal(lhs, parsePrimary()); }
    if (t === 'lt') { pos++; return Number(lhs) < Number(parsePrimary()); }
    if (t === 'le') { pos++; return Number(lhs) <= Number(parsePrimary()); }
    if (t === 'gt') { pos++; return Number(lhs) > Number(parsePrimary()); }
    if (t === 'ge') { pos++; return Number(lhs) >= Number(parsePrimary()); }
    return lhs;
  }
  function parsePrimary() {
    const tok = peek();
    if (!tok) return null;
    if (tok.type === 'lparen') {
      pos++;
      const v = parseOr();
      if (peek()?.type === 'rparen') pos++;
      return v;
    }
    pos++;
    if (tok.type === 'str' || tok.type === 'num' || tok.type === 'bool') return tok.val;
    if (tok.type === 'ident') return resolvePath(ctx, tok.val);
    return null;
  }

  return isTruthy(parseOr());
}

function collectTemplates(baseDir, dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectTemplates(baseDir, full, out);
    else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join('/');
      out[rel] = fs.readFileSync(full, 'utf8');
    }
  }
}

function flattenLocale(prefix, obj, out) {
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (typeof v === 'string') out[full] = v;
    else if (v && typeof v === 'object' && !Array.isArray(v)) flattenLocale(full, v, out);
  }
}

function extractBlocks(src) {
  const blocks = {};
  let cursor = 0;
  while (true) {
    const start = src.indexOf('{%', cursor);
    if (start === -1) break;
    const endRel = src.indexOf('%}', start + 2);
    if (endRel === -1) break;
    const tagEnd = endRel + 2;
    const tag = src.slice(start + 2, endRel).trim();
    if (tag.startsWith('block ')) {
      const bname = tag.slice(6).trim();
      const closeIdx = src.indexOf('{% endblock', tagEnd);
      if (closeIdx !== -1) {
        blocks[bname] = src.slice(tagEnd, closeIdx);
        const after = src.indexOf('%}', closeIdx);
        cursor = after !== -1 ? after + 2 : tagEnd;
        continue;
      }
    }
    cursor = tagEnd;
  }
  return blocks;
}

function replaceBlocks(parent, childBlocks) {
  let out = '';
  let cursor = 0;
  while (true) {
    const start = parent.indexOf('{%', cursor);
    if (start === -1) { out += parent.slice(cursor); break; }
    out += parent.slice(cursor, start);
    const endRel = parent.indexOf('%}', start + 2);
    if (endRel === -1) { out += parent.slice(start); break; }
    const tagEnd = endRel + 2;
    const tag = parent.slice(start + 2, endRel).trim();
    if (tag.startsWith('block ')) {
      const bname = tag.slice(6).trim();
      const closeIdx = parent.indexOf('{% endblock', tagEnd);
      if (closeIdx !== -1) {
        const defBody = parent.slice(tagEnd, closeIdx);
        out += bname in childBlocks ? childBlocks[bname] : defBody;
        const after = parent.indexOf('%}', closeIdx);
        cursor = after !== -1 ? after + 2 : tagEnd;
        continue;
      }
    }
    out += parent.slice(start, tagEnd);
    cursor = tagEnd;
  }
  return out;
}

function splitIfBranches(src, start, initialCond) {
  let depth = 1;
  let cursor = start;
  const branches = [];
  let curCond = initialCond;
  let segStart = start;
  let elseStart = null;
  while (true) {
    const pos = src.indexOf('{%', cursor);
    if (pos === -1) break;
    const endRel = src.indexOf('%}', pos + 2);
    if (endRel === -1) break;
    const tagEnd = endRel + 2;
    const tag = src.slice(pos + 2, endRel).trim();
    if (tag.startsWith('if ')) {
      depth++;
    } else if (depth === 1 && tag.startsWith('elif ')) {
      if (curCond !== null) branches.push([curCond, src.slice(segStart, pos)]);
      curCond = tag.slice(5).trim();
      segStart = tagEnd;
    } else if (depth === 1 && tag === 'else') {
      if (curCond !== null) branches.push([curCond, src.slice(segStart, pos)]);
      curCond = null;
      elseStart = tagEnd;
    } else if (tag === 'endif') {
      depth--;
      if (depth === 0) {
        if (curCond !== null) branches.push([curCond, src.slice(segStart, pos)]);
        const elsePart = elseStart !== null ? src.slice(elseStart, pos) : null;
        return { branches, elsePart, afterEndif: tagEnd };
      }
    }
    cursor = tagEnd;
  }
  return { branches, elsePart: null, afterEndif: src.length };
}

function splitForBlock(src, start) {
  let depth = 1;
  let cursor = start;
  while (true) {
    const pos = src.indexOf('{%', cursor);
    if (pos === -1) break;
    const endRel = src.indexOf('%}', pos + 2);
    if (endRel === -1) break;
    const tagEnd = endRel + 2;
    const tag = src.slice(pos + 2, endRel).trim();
    if (tag.startsWith('for ')) depth++;
    else if (tag === 'endfor') {
      depth--;
      if (depth === 0) return { body: src.slice(start, pos), afterEndfor: tagEnd };
    }
    cursor = tagEnd;
  }
  return { body: src.slice(start), afterEndfor: src.length };
}

function formatDate(raw, fmt) {
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const pad = (n) => String(n).padStart(2, '0');
  return fmt
    .replace(/%Y/g, String(d.getFullYear()))
    .replace(/%m/g, pad(d.getMonth() + 1))
    .replace(/%d/g, pad(d.getDate()))
    .replace(/%H/g, pad(d.getHours()))
    .replace(/%M/g, pad(d.getMinutes()));
}

function createEngine(themeDir) {
  const files = {};
  collectTemplates(path.join(themeDir, 'templates'), path.join(themeDir, 'templates'), files);

  const locales = {};
  const locDir = path.join(themeDir, 'locales');
  if (fs.existsSync(locDir)) {
    for (const f of fs.readdirSync(locDir)) {
      if (f.endsWith('.json')) {
        const stem = f.slice(0, -5);
        const flat = {};
        flattenLocale('', JSON.parse(fs.readFileSync(path.join(locDir, f), 'utf8')), flat);
        locales[stem] = flat;
      }
    }
  }

  function translate(ctx, key) {
    const lang = resolvePath(ctx, 'site.lang') || 'zh-CN';
    return locales[lang]?.[key] ?? locales['en-US']?.[key] ?? locales['zh-CN']?.[key] ?? key;
  }

  function resolveExtends(src, depth = 0) {
    if (depth > 6) throw new Error('extends depth exceeded');
    const trimmed = src.trimStart();
    if (trimmed.startsWith('{%')) {
      const end = trimmed.indexOf('%}');
      if (end !== -1) {
        const tag = trimmed.slice(2, end).trim();
        if (tag.startsWith('extends ')) {
          const parentName = unquote(tag.slice(8));
          const parentSrc = files[parentName];
          if (!parentSrc) throw new Error(`Missing parent template: ${parentName}`);
          const childBlocks = extractBlocks(trimmed.slice(end + 2));
          const parentResolved = resolveExtends(parentSrc, depth + 1);
          return replaceBlocks(parentResolved, childBlocks);
        }
      }
    }
    return src;
  }

  function resolveIncludes(src, depth = 0) {
    if (depth > 8) throw new Error('include depth exceeded');
    let out = '';
    let cursor = 0;
    while (true) {
      const start = src.indexOf('{%', cursor);
      if (start === -1) { out += src.slice(cursor); break; }
      out += src.slice(cursor, start);
      const endRel = src.indexOf('%}', start + 2);
      if (endRel === -1) { out += src.slice(start); break; }
      const end = endRel + 2;
      const tag = src.slice(start + 2, endRel).trim();
      if (tag.startsWith('include ')) {
        const incName = unquote(tag.slice(8));
        if (files[incName]) out += resolveIncludes(files[incName], depth + 1);
      } else {
        out += src.slice(start, end);
      }
      cursor = end;
    }
    return out;
  }

  function evalExpr(expr, ctx) {
    if (expr.startsWith('asset(') && expr.endsWith(')')) {
      const inner = expr.slice(6, -1);
      const raw = extractNamedArgRaw(inner, 'path') || inner.trim();
      const p = unquote(raw).replace(/^\/+/, '');
      return `/assets/${p}`;
    }
    if (expr.startsWith('t(') && expr.endsWith(')')) {
      const inner = expr.slice(2, -1);
      const raw = extractNamedArgRaw(inner, 'key') || inner.trim();
      return translate(ctx, unquote(raw));
    }

    const parts = expr.split('|').map((s) => s.trim());
    let rawVal = valueToString(resolvePath(ctx, parts[0]));
    let isSafe = false;

    for (const f of parts.slice(1)) {
      if (f === 'safe') {
        isSafe = true;
      } else if (f.startsWith('default(') && f.endsWith(')')) {
        if (!rawVal) {
          const defRaw = extractNamedArgRaw(f.slice(8, -1), 'value');
          if (defRaw !== null) {
            if ((defRaw.startsWith('"') && defRaw.endsWith('"')) || (defRaw.startsWith("'") && defRaw.endsWith("'"))) {
              rawVal = unquote(defRaw);
            } else {
              const resolved = resolvePath(ctx, defRaw);
              rawVal = resolved !== undefined ? valueToString(resolved) : defRaw;
            }
          }
        }
      } else if (f.startsWith('date(') && f.endsWith(')')) {
        const fmtRaw = extractNamedArgRaw(f.slice(5, -1), 'format');
        if (fmtRaw) rawVal = formatDate(rawVal, unquote(fmtRaw));
      }
    }
    return isSafe ? rawVal : escapeHtml(rawVal);
  }

  function evalBlock(src, ctx) {
    let out = '';
    let cursor = 0;
    while (cursor < src.length) {
      const nt = src.indexOf('{%', cursor);
      const nv = src.indexOf('{{', cursor);
      if (nt === -1 && nv === -1) { out += src.slice(cursor); break; }
      const isTag = nt !== -1 && (nv === -1 || nt < nv);

      if (isTag) {
        out += src.slice(cursor, nt);
        const endRel = src.indexOf('%}', nt + 2);
        if (endRel === -1) { out += src.slice(nt); break; }
        const tagEnd = endRel + 2;
        const tag = src.slice(nt + 2, endRel).trim();

        if (tag.startsWith('if ')) {
          const { branches, elsePart, afterEndif } = splitIfBranches(src, tagEnd, tag.slice(3).trim());
          let matched = false;
          for (const [cond, body] of branches) {
            if (evalCondition(ctx, cond)) {
              out += evalBlock(body, ctx);
              matched = true;
              break;
            }
          }
          if (!matched && elsePart !== null) out += evalBlock(elsePart, ctx);
          cursor = afterEndif;
        } else if (tag.startsWith('for ')) {
          const { body, afterEndfor } = splitForBlock(src, tagEnd);
          const idxIn = tag.indexOf(' in ');
          if (idxIn !== -1) {
            const varName = tag.slice(4, idxIn).trim();
            const iterPath = tag.slice(idxIn + 4).trim();
            const arr = resolvePath(ctx, iterPath);
            if (Array.isArray(arr)) {
              const total = arr.length;
              for (let i = 0; i < total; i++) {
                const childCtx = {
                  ...ctx,
                  [varName]: arr[i],
                  loop: {
                    index: i + 1,
                    index0: i,
                    first: i === 0,
                    last: i + 1 === total,
                    length: total,
                  },
                };
                out += evalBlock(body, childCtx);
              }
            }
          }
          cursor = afterEndfor;
        } else {
          cursor = tagEnd;
        }
      } else {
        out += src.slice(cursor, nv);
        const endRel = src.indexOf('}}', nv + 2);
        if (endRel === -1) { out += src.slice(nv); break; }
        const expr = src.slice(nv + 2, endRel).trim();
        out += evalExpr(expr, ctx);
        cursor = endRel + 2;
      }
    }
    return out;
  }

  return {
    hasTemplate: (name) => Boolean(files[name]),
    render: (name, ctx) => {
      if (!files[name]) throw new Error(`Template not found: ${name}`);
      const expanded = resolveExtends(files[name]);
      const withIncludes = resolveIncludes(expanded);
      return evalBlock(withIncludes, ctx);
    },
  };
}

// ============================================================================
// Context Builder & HTTP Server
// ============================================================================

function loadBaseContext() {
  const manifest = JSON.parse(fs.readFileSync(path.join(OPTS.theme, 'theme.json'), 'utf8'));
  const mock = fs.existsSync(OPTS.data)
    ? JSON.parse(fs.readFileSync(OPTS.data, 'utf8'))
    : {};

  // Merge settings_schema defaults + preview-data.json theme_overrides
  const config = {};
  for (const group of manifest.settings_schema || []) {
    for (const field of group.fields || []) {
      if (field.key && field.default !== undefined) {
        config[field.key] = field.default;
      }
    }
  }
  Object.assign(config, mock.theme_overrides || {});

  const posts = (mock.posts || []).map((p) => ({
    ...p,
    url: `/posts/${p.slug}/`,
  }));

  const navUrls = new Set(
    ((mock.site && mock.site.navigation) || []).map((n) => (n.url || n.href || '').replace(/\/+$/, ''))
  );
  const pages = (mock.pages || []).map((p) => {
    const url = `/pages/${p.slug}/`;
    return { ...p, url, in_nav: navUrls.has(url.replace(/\/+$/, '')) };
  });

  // Build categories & tags from posts
  const catMap = new Map();
  const tagMap = new Map();
  for (const p of posts) {
    if (p.category) {
      const slug = encodeURIComponent(p.category);
      if (!catMap.has(p.category)) {
        catMap.set(p.category, { name: p.category, slug, url: `/categories/${slug}/`, description: '', posts: [] });
      }
      catMap.get(p.category).posts.push(p);
    }
    for (const t of p.tags || []) {
      const slug = encodeURIComponent(t);
      if (!tagMap.has(t)) {
        tagMap.set(t, { name: t, slug, url: `/tags/${slug}/`, description: '', posts: [] });
      }
      tagMap.get(t).posts.push(p);
    }
  }

  const customCssTag = config.custom_css
    ? `<style id="bubo-theme-custom-css">\n${config.custom_css}\n</style>`
    : '';

  return {
    baseCtx: {
      site: mock.site || { name: '平常心', lang: 'zh-CN', navigation: [], feedback_enabled: true },
      profile: mock.profile || { display_name: '平常心', socials: [] },
      theme: { id: manifest.id, config },
      posts,
      pages,
      projects: mock.projects || [],
      categories: Array.from(catMap.values()),
      tags: Array.from(tagMap.values()),
      collections: mock.collections || {},
      pagination: { current_page: 1, total_pages: 1, prev_url: '', next_url: '' },
      bubo: {
        head_inject: customCssTag,
        body_inject: '',
        feedback_widget: '<div style="padding:18px 20px;border:1px dashed var(--line-strong);border-radius:12px;color:var(--ink-3);font-size:13.5px;">[本地预览占位] 发布到 Bubo CMS 后此处将自动挂载当前页面的留言与反馈组件。</div>',
      },
    },
    catMap,
    tagMap,
  };
}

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
    const { baseCtx, catMap, tagMap } = loadBaseContext();

    // /search.json
    if (pathname === '/search.json') {
      const docs = [
        ...baseCtx.posts.map((p) => ({
          type: 'post', title: p.title, slug: p.slug, summary: p.summary,
          category: p.category, tags: p.tags, url: p.url, published_at: p.published_at,
        })),
        ...baseCtx.pages.map((p) => ({
          type: 'page', title: p.title, slug: p.slug, summary: p.summary,
          category: '', tags: [], url: p.url,
        })),
      ];
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(JSON.stringify(docs));
      return;
    }

    // /rss.xml & /atom.xml
    if (pathname === '/rss.xml' || pathname === '/atom.xml') {
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      res.end(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${escapeHtml(baseCtx.site.name)}</title><description>Local Preview Feed</description></channel></rss>`);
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
