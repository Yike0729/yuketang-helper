#!/usr/bin/env node
// 面板「版本与更新」端到端：在 jsdom 里点真实按钮，验证状态文案与「立即更新」的出现时机
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');
const version = (src.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1];

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://www.yuketang.cn/ai-workspace/lms-graph/32219006/exercise/90489333?node_id=1',
  runScripts: 'dangerously',
  pretendToBeVisual: true
});
const { window } = dom;
const origAttach = window.Element.prototype.attachShadow;
window.Element.prototype.attachShadow = function (init) { return origAttach.call(this, { ...init, mode: 'open' }); };

let pendingReq = null;
const opened = [];
window.GM_xmlhttpRequest = opts => { pendingReq = opts; };
window.GM_openInTab = url => { opened.push(url); };
window.html2canvas = async () => ({ width: 1, height: 1, toDataURL: () => 'data:image/png;base64,AA==' });
window.Tesseract = { createWorker: () => ({}), recognize: async () => ({ data: { text: '' } }) };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.confirm = () => true;
window.Element.prototype.scrollIntoView = function () {};

const errors = [];
window.addEventListener('error', e => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', e => errors.push(String(e.reason?.message || e.reason)));

window.eval(src);
const sleep = ms => new Promise(r => setTimeout(r, ms));
await sleep(2500);

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

const host = [...window.document.body.children].find(el => /^yt-/.test(el.tagName.toLowerCase()));
const root = host && host.shadowRoot;
const q = sel => (root ? root.querySelector(sel) : null);

check('面板已挂载', !!root);
check('显示当前版本', q('#update_current')?.textContent === version, q('#update_current')?.textContent);
check('默认勾选每天自动检查', q('#update_auto')?.checked === true);
check('更新源输入框存在且默认留空', q('#update_source') && q('#update_source').value === '');
check('「立即更新」初始隐藏', q('#btn-do-update')?.hidden === true);

// ---- 发现新版本 ----
q('#btn-check-update').click();
check('点击后发起请求', !!pendingReq, '未捕获到 GM 请求');
pendingReq.onload({
  status: 200,
  responseText: `// ==UserScript==\n// @version      4.21.0\n// ==/UserScript==\n    version: '4.21.0',  // 4.20.0 旧；4.21.0 面板更新端到端验证用的假版本`
});
await sleep(50);
const text1 = q('#update_status')?.textContent || '';
check('状态显示发现新版本', /发现 4\.21\.0/.test(text1), text1);
check('状态附带新版说明', /端到端验证/.test(text1), text1);
check('「立即更新」已出现', q('#btn-do-update')?.hidden === false);
check('检查按钮恢复可点', q('#btn-check-update')?.disabled === false);

// ---- 点立即更新 ----
q('#btn-do-update').click();
await sleep(30);
check('打开了下载地址', opened.length === 1 && /yuketang\.user\.js$/.test(opened[0]), JSON.stringify(opened));
check('提示会保留配置', /配置会保留/.test(q('#update_status')?.textContent || ''), q('#update_status')?.textContent);

// ---- 检查失败：三级依次回退 ----
pendingReq = null;
q('#btn-check-update').click();
const req1 = pendingReq;
check('首个请求是轻量清单', !!req1 && /version\.json/.test(req1.url), req1 && req1.url);
req1.onload({ status: 404, responseText: '' });
await sleep(30);
const req2 = pendingReq;
check('主源失败后回退到 Release 清单',
  !!req2 && req2 !== req1 && /releases\/latest\/download\/version\.json$/.test(req2.url.replace(/\?t=\d+$/, '')),
  req2 && req2.url);
if (req2) req2.onload({ status: 404, responseText: '' });
await sleep(30);
const req3 = pendingReq;
check('备源也失败才回退整包',
  !!req3 && req3 !== req2 && /releases\/latest\/download\/yuketang\.user\.js/.test(req3.url),
  req3 && req3.url);
check('整包兜底超时放宽到 20 秒', req3 && req3.timeout === 20000, req3 && String(req3.timeout));
if (req3) req3.onload({ status: 404, responseText: '' });
await sleep(60);
const text2 = q('#update_status')?.textContent || '';
check('404 显示检查失败', /检查失败/.test(text2) && /404/.test(text2), text2);
check('失败时列出多源原因', /主源/.test(text2) && /整包/.test(text2), text2);
check('失败时隐藏「立即更新」', q('#btn-do-update')?.hidden === true);

// ---- 改更新源，且该源失效 ----
const input = q('#update_source');
input.value = 'https://mirror.example.com/ykt.user.js';
input.dispatchEvent(new window.Event('change'));
pendingReq = null;
q('#btn-check-update').click();
check('改用自定义更新源', pendingReq && pendingReq.url.startsWith('https://mirror.example.com/ykt.user.js'), pendingReq && pendingReq.url);
pendingReq.onload({ status: 404, responseText: '' });
await sleep(30);
pendingReq.onload({ status: 200, responseText: '{"version":"4.24.0","notes":"假版本"}' });
await sleep(60);
check('自定义源失效时自动恢复默认', input.value === '', input.value);
check('状态说明已回退内置源', /已恢复默认/.test(q('#update_status')?.textContent || ''), q('#update_status')?.textContent);

check('无未捕获异常', errors.length === 0, errors.join(' | '));
console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
