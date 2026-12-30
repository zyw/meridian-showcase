/**
 * Bubo CMS 模板引擎与上下文构建器（零依赖，兼容 Bubo template_engine.rs 语法）
 * 供 scripts/preview-server.mjs 与 scripts/build.mjs 共同复用。
 */

import fs from 'node:fs';
import path from 'node:path';

export function unquote(s) {
  const t = s.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1);
  }
  return t;
}

export function escapeHtml(s) {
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

export function createEngine(themeDir) {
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

export function loadBaseContext({ themeDir, dataPath, isPreview = false, siteUrl = '', icpNumber = '' }) {
  const manifest = JSON.parse(fs.readFileSync(path.join(themeDir, 'theme.json'), 'utf8'));
  const mock = dataPath && fs.existsSync(dataPath)
    ? JSON.parse(fs.readFileSync(dataPath, 'utf8'))
    : {};

  // Merge settings_schema defaults + data theme_overrides
  const config = {};
  for (const group of manifest.settings_schema || []) {
    for (const field of group.fields || []) {
      if (field.key && field.default !== undefined) {
        config[field.key] = field.default;
      }
    }
  }
  Object.assign(config, mock.theme_overrides || {});
  if (typeof icpNumber === 'string' && icpNumber.trim()) {
    config.icp_number = icpNumber.trim();
  }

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

  const site = {
    ...(mock.site || { name: '平常心', lang: 'zh-CN', navigation: [], feedback_enabled: true }),
  };
  if (siteUrl) {
    site.primary_url = siteUrl.replace(/\/+$/, '');
  }

  return {
    baseCtx: {
      site,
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
        feedback_widget: isPreview
          ? '<div style="padding:18px 20px;border:1px dashed var(--line-strong);border-radius:12px;color:var(--ink-3);font-size:13.5px;">[本地预览占位] 发布到 Bubo CMS 后此处将自动挂载当前页面的留言与反馈组件。</div>'
          : '',
      },
    },
    catMap,
    tagMap,
  };
}

export function buildSearchIndex(baseCtx) {
  return [
    ...baseCtx.posts.map((p) => ({
      type: 'post',
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      category: p.category,
      tags: p.tags,
      url: p.url,
      published_at: p.published_at,
    })),
    ...baseCtx.pages.map((p) => ({
      type: 'page',
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      category: '',
      tags: [],
      url: p.url,
    })),
  ];
}

export function buildRssXml(baseCtx) {
  const baseUrl = (baseCtx.site.primary_url || '').replace(/\/+$/, '');
  const items = (baseCtx.posts || [])
    .map((p) => {
      const link = baseUrl ? `${baseUrl}${p.url}` : p.url;
      const pubDate = p.published_at ? new Date(p.published_at).toUTCString() : '';
      return [
        '    <item>',
        `      <title>${escapeHtml(p.title || '')}</title>`,
        `      <link>${escapeHtml(link)}</link>`,
        `      <guid>${escapeHtml(link)}</guid>`,
        `      <description>${escapeHtml(p.summary || '')}</description>`,
        pubDate && pubDate !== 'Invalid Date' ? `      <pubDate>${escapeHtml(pubDate)}</pubDate>` : '',
        '    </item>',
      ].filter(Boolean).join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '  <channel>',
    `    <title>${escapeHtml(baseCtx.site.name || '')}</title>`,
    baseUrl ? `    <link>${escapeHtml(baseUrl)}</link>` : '',
    `    <description>${escapeHtml(baseCtx.site.description || '')}</description>`,
    items,
    '  </channel>',
    '</rss>',
    '',
  ].filter(Boolean).join('\n');
}
