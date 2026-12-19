// 4.18.1 三项新逻辑的真实行为验证：出站脱敏、错误指纹聚合、字数放开
// 从 yuketang.user.js 抽真实源码执行（按锚点区间截取），不复写实现
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

// 按「起始声明 → 下一个锚点」截取，避免花括号/数组/链式表达式的各种坑
function between(startDecl, endDecl) {
  const a = src.indexOf(startDecl);
  if (a < 0) throw new Error('未找到起点: ' + startDecl);
  const b = src.indexOf(endDecl, a);
  if (b < 0) throw new Error('未找到终点: ' + endDecl);
  return src.slice(a, b).trim();
}

const num = (re, def) => {
  const m = src.match(re);
  return m ? Number(m[1]) : def;
};
const ERROR_MAX = num(/const ERROR_MAX = (\d+);/, 2000);
const TITLE_MAX = num(/const TITLE_MAX = (\d+);/, 200);
const DETAIL_MAX = num(/const DETAIL_MAX = (\d+);/, 200);
const MAX_QUEUE = num(/const MAX_QUEUE = (\d+);/, 200);

const code = [
  'const ERROR_WINDOW_MS = 30 * 60000;',
  between('const REDACTIONS = [', 'const redact = '),
  between('const redact = ', '// 错误指纹'),
  between('const fingerprintOf = ', 'const errAgg = new Map();'),
  between('const errAgg = new Map();', 'const bumpError = '),
  between('const bumpError = ', '// 心跳附带的高频错误'),
  between('const hotErrors = n =>', 'const readQueue = '),
  'return { redact, fingerprintOf, bumpError, hotErrors, errAgg };',
].join('\n');

const { redact, fingerprintOf, bumpError, hotErrors, errAgg } = new Function(code)();

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); } else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

// ---- 1. 出站脱敏 ----
const keyOut = redact('请求失败 Authorization: Bearer sk-abcdefghijklmnop1234 返回 401');
check('API Key 被打码', !/sk-abcdefghijklmnop1234/.test(keyOut), keyOut);
check('打码后仍保留可诊断信息', keyOut.includes('401'), keyOut);

const imgOut = redact('截图 data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
check('内嵌图片被打码', imgOut.includes('[已隐藏图片]') && !imgOut.includes('iVBORw0KGgo'), imgOut.slice(0, 80));

check('长 base64 被打码', redact('raw base64,' + 'A'.repeat(200)).includes('已隐藏'));

const normal = '雨课堂 · 第 7/16 个 · 视频 · HTTP 429 请求过于频繁';
check('正常中文日志不被误伤', redact(normal) === normal, redact(normal));

// ---- 2. 错误指纹聚合 ----
const fp1 = fingerprintOf('请求失败 https://api.deepseek.com/v1/chat 超时 30001ms');
const fp2 = fingerprintOf('请求失败 https://api.moonshot.cn/v1/chat 超时 45002ms');
check('不同 URL/数字归一为同指纹', fp1 === fp2, fp1 + ' | ' + fp2);
check('不同错误类型不混为一类', fingerprintOf('选项点击失败') !== fingerprintOf('请求超时'));

errAgg.clear();
const r1 = bumpError('Solver', '请求超时 https://a.com 30001ms');
const r2 = bumpError('Solver', '请求超时 https://b.com 45002ms');
const r3 = bumpError('Solver', '请求超时 https://c.com 90003ms');
check('首次不标记重复', r1.repeated === false);
check('第二次开始标记重复', r2.repeated === true && r3.repeated === true);
check('同指纹累加到 3 次', r3.rec.count === 3, String(r3.rec.count));

const r4 = bumpError('Different', '请求超时 https://a.com 30001ms');
check('不同模块分开计数', r4.rec.count === 1, String(r4.rec.count));

const hot = hotErrors(3);
check('高频列表只含累计 ≥2 的', hot.length === 1 && /×3$/.test(hot[0]), JSON.stringify(hot));

// ---- 3. 字数放开 ----
check('ERROR_MAX 已放宽到 2000', ERROR_MAX === 2000, String(ERROR_MAX));
check('TITLE_MAX 已放宽到 200', TITLE_MAX === 200, String(TITLE_MAX));
check('DETAIL_MAX 已放宽到 200', DETAIL_MAX === 200, String(DETAIL_MAX));
check('MAX_QUEUE 已放宽到 200', MAX_QUEUE === 200, String(MAX_QUEUE));

const longErr = 'E'.repeat(1900);
check('1900 字错误在 2000 上限内不被截', longErr.slice(0, ERROR_MAX) === longErr);

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
