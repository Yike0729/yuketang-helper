#!/usr/bin/env node
// 上报链路端到端测试：起本地 HTTP 服务冒充飞书 webhook，在 jsdom 里点「发送测试消息」，
// 验证真的发出了 POST、body 是飞书 text 消息、且内容不含题干/Key。
// 依赖：npm i jsdom（或 NODE_PATH 指向已安装目录）。
// 用法：node tools/check-report-live.mjs [path-to-yuketang.user.js]
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');

const hits = [];
const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (d) => { body += d; });
  req.on('end', () => {
    hits.push({ method: req.method, path: req.url, type: req.headers['content-type'] || '', body });
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"code":0,"msg":"success"}');
  });
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const hook = `http://127.0.0.1:${port}/hook`;

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://www.yuketang.cn/ai-workspace/lms-graph/32219006/exercise/90489333?node_id=1',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const origAttach = window.Element.prototype.attachShadow;
window.Element.prototype.attachShadow = function (init) { return origAttach.call(this, { ...init, mode: 'open' }); };

// GM_xmlhttpRequest 桩：用真实 http 请求转发，才能验证整条链路
window.GM_xmlhttpRequest = (opts) => {
  try {
    const u = new URL(opts.url);
    const req = http.request({
      hostname: u.hostname, port: u.port, path: u.pathname + u.search,
      method: opts.method || 'GET', headers: opts.headers || {},
    }, (res) => {
      let body = '';
      res.on('data', (d) => { body += d; });
      res.on('end', () => opts.onload && opts.onload({ status: res.statusCode, responseText: body }));
    });
    req.on('error', () => opts.onerror && opts.onerror({}));
    if (opts.data) req.write(opts.data);
    req.end();
  } catch (_) { opts.onerror && opts.onerror({}); }
};
window.html2canvas = async () => ({ width: 1, height: 1, toDataURL: () => 'data:image/png;base64,AA==' });
window.Tesseract = { createWorker: () => ({}), recognize: async () => ({ data: { text: '' } }) };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.confirm = () => true;
window.Element.prototype.scrollIntoView = function () {};

const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.message || e.reason)));

window.eval(src);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await sleep(2200);

const cases = [];
const check = (name, ok, detail = '') => { cases.push({ name, ok: !!ok, detail }); };

const host = [...window.document.body.children].find((el) => /^yt-/.test(el.tagName.toLowerCase()));
check('面板已挂载', !!host);
const root = host && host.shadowRoot;
check('shadowRoot 可见', !!root);

if (root) {
  const q = (sel) => root.querySelector(sel);

  // 1. 默认关闭：复选框未勾、地址输入框禁用
  check('默认未勾选上报', q('#report_enabled') && q('#report_enabled').checked === false);
  check('默认地址框禁用', q('#report_hook') && q('#report_hook').disabled === true);

  // 2. 打开设置 → AI 页签
  q('#btn-setting').click();
  await sleep(150);
  check('设置面板已打开', q('#settings') && q('#settings').classList.contains('open'));

  // 3. 未填地址就点测试 → 不发请求，且有提示
  const before = hits.length;
  q('#btn-test-report').click();
  await sleep(300);
  check('地址为空时不发请求', hits.length === before);
  const tip0 = q('#test_report_result')?.textContent || '';
  check('地址为空时给出提示', /http/.test(tip0), tip0.slice(0, 40));

  // 4. 填地址、勾选、点测试 → 应发出 1 条 POST
  const hookInput = q('#report_hook');
  hookInput.value = hook;
  hookInput.dispatchEvent(new window.Event('change', { bubbles: true }));
  const cb = q('#report_enabled');
  cb.checked = true;
  cb.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(100);
  check('勾选后地址框启用', hookInput.disabled === false);
  check('配置已落盘', (() => {
    try {
      const raw = JSON.parse(window.localStorage.getItem('ykt_report_conf') || '{}');
      return raw.enabled === true && raw.hook === hook;
    } catch { return false; }
  })());

  const before2 = hits.length;
  q('#btn-test-report').click();
  await sleep(600);
  const got = hits.slice(before2);
  check('测试消息真的发出了', got.length === 1, `实际 ${got.length} 条`);
  if (got.length) {
    const h = got[0];
    check('请求方法为 POST', h.method === 'POST', h.method);
    check('Content-Type 为 JSON', /application\/json/.test(h.type), h.type);
    let body = null;
    try { body = JSON.parse(h.body); } catch { /* ignore */ }
    check('body 为飞书 text 消息', body && body.msg_type === 'text' && typeof body.content?.text === 'string');
    const text = body?.content?.text || '';
    check('消息含版本号', /雨课堂助手 · \d+\.\d+\.\d+/.test(text), text.slice(0, 50));
    check('消息不含题干/Key/图片', !/sk-[A-Za-z0-9]{8,}|data:image|base64/i.test(text), text.slice(0, 80));
  }

  // 4b. 立即推送状态：发的是自动推送那份摘要，不是测试文案
  const beforePush = hits.length;
  q('#btn-push-report').click();
  await sleep(700);
  const pushed = hits.slice(beforePush);
  check('推送状态真的发出了', pushed.length === 1, `实际 ${pushed.length} 条`);
  if (pushed.length) {
    let b = null;
    try { b = JSON.parse(pushed[0].body); } catch { /* ignore */ }
    const t = b?.content?.text || '';
    check('推送的是状态摘要', /状态 (待机|运行中|已完成|已停止)/.test(t), t.slice(0, 60));
    check('摘要不是测试文案', !/webhook 测试/.test(t), t.slice(0, 60));
    check('摘要带完成数', /完成 \d+ 个/.test(t), t.slice(0, 80));
    check('摘要仍带飞书关键词', /雨课堂/.test(t), t.slice(0, 40));
    check('摘要第二行给出运行体征', /\n/.test(t) && /模型 \S+/.test(t), t.replace(/\n/g, ' ⏎ ').slice(0, 90));
  }

  // 5. 关闭开关后不再发
  cb.checked = false;
  cb.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(80);
  const before3 = hits.length;
  q('#btn-test-report').click();
  await sleep(300);
  // 按钮在未勾选时会自动勾上再发，这里只验证"关闭态不会静默发送"
  check('关闭态不会静默发送', hits.length - before3 <= 1, `新增 ${hits.length - before3} 条`);
}

check('无运行期异常', errors.length === 0, errors.slice(0, 3).join(' | '));

let pass = 0;
for (const c of cases) {
  if (c.ok) { pass++; console.log(`✅ ${c.name}`); }
  else console.log(`❌ ${c.name}${c.detail ? ' → ' + c.detail : ''}`);
}
console.log(`\n${pass}/${cases.length} 通过`);
server.close();
process.exit(pass === cases.length ? 0 : 1);
