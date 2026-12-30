#!/usr/bin/env node
/**
 * 打包并推送 Bubo CMS 主题至后台（不会覆盖线上 CMS 站点内容）
 * 用法：
 *   pnpm run deploy
 *   node scripts/deploy-theme.mjs [--endpoint https://...] [--token <ADMIN_JWT>]
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const THEME_DIR = path.join(ROOT_DIR, 'meridian-showcase');

// 1. 校验并打包主题为 dist/<id>-<version>.zip
execFileSync(process.execPath, [path.join(__dirname, 'pack.mjs'), THEME_DIR], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
});

const manifest = JSON.parse(fs.readFileSync(path.join(THEME_DIR, 'theme.json'), 'utf8'));
const zipPath = path.join(ROOT_DIR, 'dist', `${manifest.id}-${manifest.version}.zip`);

if (!fs.existsSync(zipPath)) {
  console.error(`✗ 未找到打包后的主题文件：${zipPath}`);
  process.exit(1);
}

// 2. 通过 bubo-deploy theme push 推送至 Bubo CMS 主题工作台
const cliBin = path.join(ROOT_DIR, 'node_modules', '@v5ai', 'bubo-deploy', 'bin', 'bubo-deploy.mjs');
const extraArgs = process.argv.slice(2);

if (process.argv.includes('--dry-run')) {
  console.log(`[dry-run] 将执行: bubo-deploy theme push ${path.relative(ROOT_DIR, zipPath)}`);
  process.exit(0);
}

execFileSync(process.execPath, [cliBin, 'theme', 'push', zipPath, ...extraArgs], {
  cwd: ROOT_DIR,
  stdio: 'inherit',
});

console.log('ℹ️  主题已推送至 Bubo CMS 后台，请在「CMS 内容工作台」点击右上角「生成并发布 (SSG)」使最新主题与 CMS 文章同步上线。');
