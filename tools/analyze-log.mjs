// 日志诊断器：把一份 .jsonl 变成 30 行可读结论
// 用法：node tools/analyze-log.mjs <日志文件> [--md]
// 目的：不再靠人工逐行翻 1000 条，先由它给出「版本 / 卡点 / 错误聚类 / 失败项」，
//       再决定改哪段代码。
import fs from 'node:fs';

const file = process.argv[2];
if (!file) { console.error('用法: node tools/analyze-log.mjs <日志.jsonl>'); process.exit(1); }

const rows = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => {
  try { return JSON.parse(l); } catch { return null; }
}).filter(Boolean);
if (!rows.length) { console.error('没有解析到有效日志行'); process.exit(1); }

const msg = r => String(r.message ?? '');
const t = r => new Date(r.ts || r.timestamp).getTime();
const fmt = ms => new Date(ms).toLocaleString('zh-CN', { hour12: false });
const dur = ms => {
  const m = Math.round(ms / 60000);
  return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m` : `${m}m`;
};

// ── 版本 ────────────────────────────────────────────────
const verLine = rows.map(msg).find(m => /已加载|loaded/i.test(m) && /v\d+\.\d+\.\d+/.test(m)) || '';
const version = (verLine.match(/v(\d+\.\d+\.\d+)/) || [])[1] || '未知';
const versions = [...new Set(rows.map(msg).map(m => (m.match(/v(\d+\.\d+\.\d+)/) || [])[1]).filter(Boolean))];

// ── 时间轴 ──────────────────────────────────────────────
const t0 = t(rows[0]), t1 = t(rows[rows.length - 1]);
const gaps = [];
for (let i = 1; i < rows.length; i++) {
  const d = t(rows[i]) - t(rows[i - 1]);
  if (d >= 300000) gaps.push({ ms: d, at: fmt(t(rows[i - 1])), next: fmt(t(rows[i])), last: msg(rows[i - 1]).slice(0, 60) });
}
gaps.sort((a, b) => b.ms - a.ms);

// ── 错误聚类 ────────────────────────────────────────────
const norm = s => s
  .replace(/v?\d+\.\d+\.\d+/g, '<v>')
  .replace(/\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2})?/g, '<ts>')
  .replace(/\d+(\.\d+)?\s*(秒|s|ms|分钟|分|KB|MB|%|次|条|个|项|字)/g, '<n>$2')
  .replace(/\b\d+\b/g, '<n>')
  .slice(0, 110);

const errs = rows.filter(r => ['error', 'warn'].includes(r.level));
const buckets = new Map();
for (const r of errs) {
  const k = norm(msg(r));
  const b = buckets.get(k) || { k, n: 0, level: r.level, first: r.timestamp, sample: msg(r) };
  b.n++; buckets.set(k, b);
}
const topErr = [...buckets.values()].sort((a, b) => b.n - a.n);

// ── 关键事件计数 ────────────────────────────────────────
const count = kw => rows.filter(r => msg(r).includes(kw)).length;
const counters = {
  '目录小节完成': count('已完成，跳过'),
  '本题未提交成功': count('本题未提交成功'),
  '课件接管失败': count('未检测到新标签接管'),
  '作答失败(主观题)': count('主观题作答失败'),
  'max_tokens 截断': count('max_tokens'),
  '提交按钮未找到': count('未找到可用的提交按钮'),
  '提交后无成功提示': count('未检测到成功提示'),
  '被外部停止': count('已停止刷课'),
};

// ── 目录规模 ────────────────────────────────────────────
const total = (rows.map(msg).join('\n').match(/第 \d+\/(\d+) 节/) || [])[1] || '';

// ── 输出 ────────────────────────────────────────────────
const L = [];
L.push(`# 日志诊断：${file.split('/').pop()}`);
L.push('');
L.push(`- 版本：**v${version}**${versions.length > 1 ? `（同份日志出现多个版本：${versions.join(' / ')} —— 说明中途重装或装了别的版本）` : ''}`);
L.push(`- 时间：${fmt(t0)} → ${fmt(t1)}，共 **${dur(t1 - t0)}**`);
L.push(`- 规模：${rows.length} 条日志${total ? `，目录 **${total}** 节` : ''}`);
L.push(`- 级别：error ${rows.filter(r => r.level === 'error').length} / warn ${errs.filter(r => r.level === 'warn').length}`);
L.push('');
if (gaps.length) {
  L.push('## 卡点（相邻日志间隔 ≥5 分钟）');
  for (const g of gaps.slice(0, 5)) L.push(`- **${dur(g.ms)}** 静止：${g.at} → ${g.next}，停在「${g.last}」`);
  L.push('');
}
L.push('## 错误聚类（按出现次数）');
for (const b of topErr.slice(0, 8)) {
  L.push(`- ${b.n}× ${b.level}：${b.sample.slice(0, 120)}`);
}
L.push('');
L.push('## 关键事件');
for (const [k, v] of Object.entries(counters)) if (v) L.push(`- ${k}：${v}`);
console.log(L.join('\n'));
