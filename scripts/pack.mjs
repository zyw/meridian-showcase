#!/usr/bin/env node
/**
 * 校验并打包 Bubo CMS 主题为标准 .zip（输出至 dist/<id>-<version>.zip）
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const themeDir = path.resolve(process.argv[2] || path.join(ROOT_DIR, 'meridian-showcase'));

const manifest = JSON.parse(fs.readFileSync(path.join(themeDir, 'theme.json'), 'utf8'));
const { id, version, preview } = manifest;

if (!/^[a-z0-9-]{1,64}$/.test(id || '')) {
  throw new Error(`Invalid theme id: ${id}`);
}
if (!/^\d+\.\d+\.\d+$/.test(version || '')) {
  throw new Error(`Invalid semver version: ${version}`);
}
if (preview && !fs.existsSync(path.join(themeDir, preview))) {
  throw new Error(`Missing preview file: ${preview}`);
}
for (const req of ['index.html', 'post.html', 'page.html']) {
  if (!fs.existsSync(path.join(themeDir, 'templates', req))) {
    throw new Error(`Missing required template: templates/${req}`);
  }
}

const distDir = path.join(ROOT_DIR, 'dist');
fs.mkdirSync(distDir, { recursive: true });
const outZip = path.join(distDir, `${id}-${version}.zip`);
if (fs.existsSync(outZip)) fs.unlinkSync(outZip);

execFileSync(
  'python3',
  [
    '-c',
    `import zipfile, pathlib, sys
root = pathlib.Path(sys.argv[1])
out = pathlib.Path(sys.argv[2])
tid = sys.argv[3]
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as zf:
    for p in sorted(root.rglob('*')):
        if p.is_file() and not any(part.startswith('.') for part in p.parts):
            zf.write(p, f'{tid}/{p.relative_to(root).as_posix()}')`,
    themeDir,
    outZip,
    id,
  ],
  { stdio: 'inherit' }
);

const stat = fs.statSync(outZip);
console.log(`✓ 已打包主题：${outZip} (${stat.size} bytes)`);
