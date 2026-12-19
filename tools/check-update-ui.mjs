#!/usr/bin/env node
// 面板「版本与更新」端到端：在 jsdom 里点真实按钮，验证并发检查、状态文案与「立即更新 / 手动下载」的时机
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

// 并发检查：一次点击会同时打出多条请求，全部收下来按顺序驱动
let reqs = [];
const aborted = [];
window.GM_xmlhttpRequest = opts => { reqs.push(opts); return { abort: () => aborted.push(opts.url) }; };
window.GM_openInTab = url => { window.__opened = (window.__opened || []).concat(url); };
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

// ---- 发现新版本（四条通道并发，第一个返回就算）----
reqs = [];
q('#btn-check-update').click();
check('点击后第一轮三条一起发出', reqs.length === 3, String(reqs.length));
check('三条都指向 version.json', reqs.every(r => /version\.json/.test(r.url)), reqs.map(r => r.url).join(' | '));
check('第一轮里带一条镜像', reqs.filter(r => r.url.startsWith('https://gh-proxy.com/')).length === 1);
check('检查中按钮置灰', q('#btn-check-update')?.disabled === true);
reqs[0].onload({
  status: 200,
  responseText: `// ==UserScript==\n// @version      4.21.0\n// ==/UserScript==\n    version: '4.21.0',  // 4.20.0 旧；4.21.0 面板更新端到端验证用的假版本`
});
await sleep(50);
const text1 = q('#update_status')?.textContent || '';
check('状态显示发现新版本', /发现 4\.21\.0/.test(text1), text1);
check('状态附带新版说明', /端到端验证/.test(text1), text1);
check('状态标出走的通道', /经 主源/.test(text1), text1);
check('「立即更新」已出现', q('#btn-do-update')?.hidden === false);
check('按钮文案是「立即更新」', q('#btn-do-update')?.textContent === '立即更新', q('#btn-do-update')?.textContent);
check('检查按钮恢复可点', q('#btn-check-update')?.disabled === false);
check('其余通道被掐断', aborted.length === 2, String(aborted.length));

// ---- 点立即更新：走镜像，管理器仍能识别 .user.js ----
window.__opened = [];
q('#btn-do-update').click();
await sleep(30);
const opened = window.__opened || [];
check('打开的是镜像地址', opened.length === 1 && opened[0].startsWith('https://gh-proxy.com/https://'), JSON.stringify(opened));
check('地址尾部仍是 .user.js', /yuketang\.user\.js$/.test(opened[0] || ''), opened[0]);
check('提示走加速镜像', /加速镜像/.test(q('#update_status')?.textContent || ''), q('#update_status')?.textContent);

// ---- 检查失败：四条通道都没有结果 ----
reqs = [];
aborted.length = 0;
q('#btn-check-update').click();
check('失败场景第一轮也是三条并发', reqs.length === 3, String(reqs.length));
reqs[0].onload({ status: 404, responseText: '' });
reqs[1].onerror();
reqs[2].ontimeout();
await sleep(40);
check('第一轮全灭后换下一批镜像', reqs.length === 5, String(reqs.length));
reqs[3].ontimeout();
reqs[4].onload({ status: 503, responseText: '' });
await sleep(40);
check('镜像全灭后落到 CDN 兜底', reqs.length === 7 && /jsdelivr/.test(reqs[5].url), String(reqs.length));
reqs[5].ontimeout();
reqs[6].ontimeout();
await sleep(60);
const text2 = q('#update_status')?.textContent || '';
check('显示检查失败', /检查失败/.test(text2), text2);
check('原因按通道分别列出', /主源 HTTP 404/.test(text2) && /备源 网络不可达/.test(text2), text2);
check('镜像通道的失败也列出', /镜像/.test(text2), text2);
check('提示可以换镜像', /更新源/.test(text2), text2);
check('失败时仍给手动下载入口', q('#btn-do-update')?.hidden === false, String(q('#btn-do-update')?.hidden));
check('手动下载按钮改名', q('#btn-do-update')?.textContent === '手动下载', q('#btn-do-update')?.textContent);

// ---- 改更新源，且该源失效 ----
const input = q('#update_source');
input.value = 'https://mirror.example.com/ykt.user.js';
input.dispatchEvent(new window.Event('change'));
reqs = [];
q('#btn-check-update').click();
check('自定义源打第一条', reqs.length === 4 && reqs[0].url.startsWith('https://mirror.example.com/ykt.user.js'), reqs[0] && reqs[0].url);
check('自定义源超时放宽到 20 秒', reqs[0] && reqs[0].timeout === 20000, reqs[0] && String(reqs[0].timeout));
reqs[0].onload({ status: 404, responseText: '' });
reqs[1].onload({ status: 200, responseText: '{"version":"4.24.0","notes":"假版本"}' });
await sleep(60);
check('自定义源失效时自动恢复默认', input.value === '', input.value);
check('状态记录成功版本', /4\.24\.0/.test(q('#update_status')?.textContent || ''), q('#update_status')?.textContent);
check('状态说明已回退内置源', /已恢复默认/.test(q('#update_status')?.textContent || ''), q('#update_status')?.textContent);

check('无未捕获异常', errors.length === 0, errors.join(' | '));
console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
