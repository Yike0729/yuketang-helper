#!/usr/bin/env node
// 面板静态自检：PANEL_HTML 里声明的 id 必须覆盖 createPanel 中所有 q('#id') / qa('...') 选择器。
// 用途：UI 改版后防止“元素缺失 → null.xxx 报错 → 面板整体失效”。
// 用法：node tools/check-panel.mjs [path-to-yuketang.user.js]
import { readFileSync } from 'node:fs';

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');

const htmlStart = src.indexOf('const PANEL_HTML = String.raw`');
const htmlEnd = src.indexOf('`;', htmlStart);
if (htmlStart < 0 || htmlEnd < 0) { console.error('未找到 PANEL_HTML'); process.exit(2); }
const html = src.slice(htmlStart, htmlEnd);

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const dupes = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1])
  .filter((v, i, a) => a.indexOf(v) !== i);

const panelStart = src.indexOf('function createPanel()');
const panelEnd = src.indexOf('\n  }\n', src.indexOf('return {\n      ...ui,', panelStart));
const body = src.slice(panelStart, panelEnd > 0 ? panelEnd : src.length);

// 运行时才加上的状态类（.open/.on/.invalid/.show…）不在静态 HTML 里，属正常情况。
const STATE_CLASSES = new Set(['open', 'on', 'invalid', 'show', 'mini-mode', 'active', 'selected', 'is-checked']);
const refs = [...body.matchAll(/\bq(?:a)?\('([^']+)'\)/g)].map(m => m[1]);
const missing = [];
for (const raw of new Set(refs)) {
  for (const sel of raw.split(',').map(x => x.trim()).filter(Boolean)) {
    const idMatch = sel.match(/^#([\w-]+)$/);
    if (idMatch) { if (!ids.has(idMatch[1])) missing.push(sel); continue; }
    if (!sel.startsWith('.')) continue;
    // 只校验选择器的第一个类（后续类多为状态类）
    const cls = sel.slice(1).split(/[.\[:\s>]/)[0];
    if (!cls || STATE_CLASSES.has(cls)) continue;
    if (!new RegExp(`class="[^"]*\\b${cls}\\b`).test(html)) missing.push(sel);
  }
}

const problems = [];
// 同页单例守卫：脚本升级过渡期新旧版本同时注入会出现两个面板
if (!/已有面板实例，本次注入跳过/.test(src)) problems.push('启动流程缺少同页单例守卫');
if (dupes.length) problems.push(`重复 id：${[...new Set(dupes)].join(', ')}`);
if (missing.length) problems.push(`选择器在 HTML 中不存在：${missing.join(', ')}`);

if (problems.length) {
  console.error('❌ 面板静态自检失败');
  for (const p of problems) console.error(' - ' + p);
  process.exit(1);
}
console.log(`✅ 面板静态自检通过：${ids.size} 个 id，${new Set(refs).size} 个选择器全部命中`);
