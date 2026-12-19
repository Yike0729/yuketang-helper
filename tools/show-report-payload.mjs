// 用真实源码生成上报报文样例，直观对比 4.17.1（严）与 4.18.1（放开）
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const between = (a, b) => {
  const i = src.indexOf(a);
  if (i < 0) throw new Error('缺少锚点: ' + a);
  const j = src.indexOf(b, i);
  return src.slice(i, j < 0 ? i + 4000 : j).trim();
};
const num = (re, def) => Number((src.match(re) || [])[1] || def);

const version = (src.match(/version: '(\d+\.\d+\.\d+)'/) || [])[1] || '?';
const MAX_BYTES = num(/const MAX_BYTES = (\d+)/, 15000);
const TITLE_MAX = num(/const TITLE_MAX = (\d+)/, 200);
const DETAIL_MAX = num(/const DETAIL_MAX = (\d+)/, 200);
const ERROR_MAX = num(/const ERROR_MAX = (\d+)/, 400);

const code = [
  'let lastActivityAt = Date.now() - 185000;',
  'let lastErrorText = "HTTP 429 请求过于频繁";',
  `const Config = { version: "${version}" };`,
  'const KEYWORD = "雨课堂";',
  `const MAX_BYTES = ${MAX_BYTES};`,
  `const TITLE_MAX = ${TITLE_MAX};`,
  `const DETAIL_MAX = ${DETAIL_MAX};`,
  `const ERROR_MAX = ${ERROR_MAX};`,
  'const ERROR_WINDOW_MS = 30 * 60000;',
  'const errAgg = new Map();',
  between('const clampBytes = ', 'const atPeak = '),
  between('const REDACTIONS = [', 'const redact = '),
  between('const redact = ', '// 错误指纹'),
  between('const fingerprintOf = ', 'const errAgg = new Map();'),
  between('const bumpError = ', '// 心跳附带的高频错误'),
  between('const hotErrors = n =>', 'const readQueue = '),
  between('const fmtSpan = ', 'const check = () =>'),
  'return { buildStatus, withKeyword, clampBytes, hotErrors, bumpError, MAX_BYTES };',
].join('\n');

const { buildStatus, withKeyword, clampBytes, hotErrors, bumpError } = new Function(code)();

const bytes = s => new TextEncoder().encode(s).length;

// 模拟连续 3 次同类超时，看高频汇总
bumpError('Solver', '请求超时 https://api.deepseek.com/v1/chat 30001ms');
bumpError('Solver', '请求超时 https://api.deepseek.com/v1/chat 45002ms');
bumpError('Solver', '请求超时 https://api.deepseek.com/v1/chat 90003ms');

const state = {
  phase: 'running',
  task: '第3章 导数与微分 3.2 复合函数求导（含隐函数求导与对数求导法练习）',
  progress: 42,
  done: 7,
  errors: 4,
  detail: '第 7/16 个 · 视频 · 已重试 2 次 · 当前题「设 y=ln(x+√(1+x²))，求 dy/dx」',
};

const raw = buildStatus(state);
const final = clampBytes(withKeyword(raw), MAX_BYTES);

console.log('=== 心跳/状态上报（真实 buildStatus 输出）===');
console.log(final);
console.log(`\n${raw.length} 字符 / ${bytes(raw)} 字节（上限 ${MAX_BYTES} 字节，余量 ${MAX_BYTES - bytes(final)}）`);

console.log('\n=== 错误即时上报（onEntry 模板）===');
const errLine = `⚠️ 雨课堂助手 · ${version} · 第 7/16 个 · 视频\n[Solver] TypeError: Cannot read properties of null (reading "querySelector") @ https://www.yuketang.cn/v2/web/studentQuiz/90489661`;
console.log(errLine);
console.log(`\n${bytes(errLine)} 字节`);

console.log('\n=== 单条能装多少汉字（UTF-8 3 字节/字）===');
console.log(`约 ${Math.floor((MAX_BYTES - 20) / 3)} 个汉字，即一整段完整报错栈`);
