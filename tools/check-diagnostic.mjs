#!/usr/bin/env node
// 诊断探针：它存在的唯一目的是「以后修版本时有据可查」。
// 所以这里钉的不是功能多，而是三条边界：只收站内课程接口、只留字段名不留值、出错不碰页面请求。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const obj = name => {
  const start = src.indexOf(`  const ${name} = {`);
  if (start < 0) throw new Error('未找到模块 ' + name);
  const end = src.indexOf('\n  };\n', start);
  if (end < 0) throw new Error('模块 ' + name + ' 未闭合');
  return src.slice(start, end + 4);
};

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://zjy2.icve.com.cn/study/v2/coursePreview/spoccourseIndex?courseId=9' });
const { window } = dom;
const { document } = window;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const build = new Function(
  'Utils', 'panel', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteRules')}\n${obj('Diagnostic')}\nreturn { SiteRules, Diagnostic };`
);
const { Diagnostic } = build(
  { sleep: ms => new Promise(r => setTimeout(r, ms)) }, { log() {} }, document, window, window.location,
  { current: () => ({ id: 'icve', detectPage: () => ({ kind: 'study-resource', label: '课件学习页' }) }) },
  { loc: () => window.location }
);

// ---------- 只收站内课程接口 ----------
ok('站内课程接口会收', Boolean(Diagnostic.urlOf('/api/study/coursePreview/list?courseId=9&cellId=1')), debug(Diagnostic.urlOf('/api/study/coursePreview/list?courseId=9')));
ok('埋点/心跳不收', Diagnostic.urlOf('/api/track/report?event=click') === null && Diagnostic.urlOf('/log/collect') === null);
ok('外站不收', Diagnostic.urlOf('https://www.google-analytics.com/collect?v=1') === null);
ok('query 只留参数名，不留值', JSON.stringify(Diagnostic.urlOf('/api/study/list?courseId=998877&token=abc') || {}) === JSON.stringify({ path: '/api/study/list', params: ['courseId', 'token'] }), JSON.stringify(Diagnostic.urlOf('/api/study/list?courseId=998877&token=abc')));

function debug(v) { return JSON.stringify(v || null); }

// ---------- 字段骨架：只报类型 ----------
const body = { code: 0, data: { total: 165, items: [{ cellId: '902', name: '第一节 WPS', progress: 24.08, done: false }] } };
const shape = JSON.stringify(Diagnostic.shape(body, 0));
ok('骨架里留着字段名', /cellId/.test(shape) && /progress/.test(shape), shape);
ok('骨架里一个值都不留', !/902|WPS|24\.08/.test(shape), shape);
ok('类型说得清', /"cellId":"string"/.test(shape) && /"progress":"number"/.test(shape) && /"done":"boolean"/.test(shape), shape);
ok('数组只报第一项的键', /"items":\[\{/.test(shape), shape);

// ---------- 收一条：去重、限量、字段骨架 ----------
const records = [];
const take = Diagnostic.sink(records, new Set());
Diagnostic.active = true;
take({ path: '/api/study/list', params: ['courseId'], status: 200, body: JSON.stringify(body) });
take({ path: '/api/study/list', params: ['courseId'], status: 200, body: JSON.stringify(body) });
ok('同路径同状态只留一条', records.length === 1, JSON.stringify(records));
ok('落库的是骨架不是原文', records[0].shape.includes('cellId') && !records[0].shape.includes('902'), records[0].shape);
take({ path: '/api/study/list', params: [], status: 500 });
ok('同一个路径换个状态码算另一条', records.length === 2 && records[1].shape === '', JSON.stringify(records[1]));
for (let i = 0; i < 60; i++) take({ path: `/api/study/p${i}`, params: [], status: 200 });
ok('最多 40 条，不会把日志撑爆', records.length === 40, String(records.length));
Diagnostic.active = false;
take({ path: '/api/study/off', params: [], status: 200 });
ok('停录后不再收', records.length === 40, String(records.length));

// ---------- 包 fetch：原样透传，出错不碰原请求 ----------
const fetched = [];
window.fetch = async url => {
  fetched.push(String(url));
  return {
    status: 200,
    headers: { get: () => 'application/json;charset=utf-8' },
    clone() { return { text: async () => JSON.stringify({ code: 0, data: { cellId: '902' } }) }; }
  };
};
const sink2 = [];
Diagnostic.__sink = rec => sink2.push(rec);
Diagnostic.active = true;
Diagnostic.install(window);
const res = await window.fetch('/api/study/coursePreview?courseId=9');
ok('包了之后页面照样拿到响应', res.status === 200 && fetched.length === 1, `${res.status} / ${fetched.length}`);
await new Promise(r => setTimeout(r, 30));
ok('顺手抄了一条思路', sink2.length === 1 && /coursePreview/.test(sink2[0].path), JSON.stringify(sink2));
ok('响应体没被改动（页面读的还是原文）', JSON.stringify(await res.clone().text()).includes('902'));

// 非 JSON 的请求只留状态码，内容一个字都不抓
const htmlWin = { fetch: async () => ({ status: 204, headers: { get: () => 'text/html' }, clone() { return { text: async () => '<html>页面原文</html>' }; } }) };
const sink3 = [];
Diagnostic.__sink = rec => sink3.push(rec);
Diagnostic.active = true;
Diagnostic.install(htmlWin);
await htmlWin.fetch('/api/study/page?courseId=9');
await new Promise(r => setTimeout(r, 20));
ok('非 JSON 只留状态码', sink3.length === 1 && sink3[0].status === 204 && !sink3[0].body, JSON.stringify(sink3));

// ---------- 包 XHR ----------
Diagnostic.active = true;
class FakeXHR {
  constructor() { this.listeners = {}; this.status = 200; this.responseText = JSON.stringify({ data: [{ cellId: '902' }] }); }
  addEventListener(type, fn) { (this.listeners[type] = this.listeners[type] || []).push(fn); }
  getResponseHeader() { return 'application/json'; }
  open(method, url) { this.url = url; }
  send() { (this.listeners.load || []).forEach(fn => fn()); }
}
const fakeWin = { fetch: window.fetch, XMLHttpRequest: FakeXHR };
const sink4 = [];
Diagnostic.__sink = rec => sink4.push(rec);
Diagnostic.active = true;
Diagnostic.install(fakeWin);
const xhr = new fakeWin.XMLHttpRequest();
xhr.open('GET', '/api/knowledge/cards?courseId=9');
xhr.send();
ok('XHR 也抄得到，且原调用照旧', sink4.length === 1 && /knowledge\/cards/.test(sink4[0].path), JSON.stringify(sink4));
ok('XHR 的响应体只落骨架', !String(sink4[0].shape || '').includes('902'), String(sink4[0].shape));

// ---------- probe 端到端：录完自己停，第二次还能再开 ----------
window.fetch = async () => ({
  status: 200,
  headers: { get: () => 'application/json' },
  clone() { return { text: async () => JSON.stringify({ code: 0, data: [{ cellId: '902' }] }) }; }
});
Diagnostic.active = false;
const probeWin = { fetch: window.fetch };
globalThis.unsafeWindow = undefined;
const firstProbe = Diagnostic.probe({ seconds: 1, win: probeWin });
setTimeout(() => { void probeWin.fetch('/api/study/probeOne?courseId=9'); }, 80);
const probed = await firstProbe;
ok('probe 录完自己停', probed.length >= 1 && Diagnostic.active === false && Diagnostic.__sink === null, JSON.stringify(probed));

// ---------- 选择器命中报告：哪条已经 0 命中 ----------
document.body.innerHTML = '<div class="jwplayer" id="p1"></div><div class="e-q-body"></div>';
const icveReport = Diagnostic.rulesReport('icve');
ok('报出还活着的选择器', /videoHost 1(?!\d)/.test(icveReport) && /question 1(?!\d)/.test(icveReport), icveReport);
ok('0 命中的选择器标 ✗', /submit 0 ✗/.test(icveReport), icveReport);
ok('不把 rateCap / 文案当成选择器数', !/rateCap/.test(Diagnostic.rulesReport('chaoxing')) && !/label /.test(Diagnostic.rulesReport('chaoxing')), Diagnostic.rulesReport('chaoxing'));
ok('未知平台直接说不知道', /未知平台/.test(Diagnostic.rulesReport('nope')));
// 真机取证实录：雨课堂页面上诊断只报「🧩 未知平台 yuketang」。雨课堂是主平台，不该被当陌生站。
ok('雨课堂不再被当成未知平台', !/未知平台/.test(Diagnostic.rulesReport('yuketang')), Diagnostic.rulesReport('yuketang'));
ok('雨课堂也报选择器命中数', /question \d/.test(Diagnostic.rulesReport('yuketang')), Diagnostic.rulesReport('yuketang'));

// ---------- 全量取证：同站全收、值保留、凭据打码 ----------
const deep = Diagnostic.deepOf('/api/user/profile?token=SECRET123&tab=1', 'post');
ok('取证口径不按课程接口筛', deep !== null && deep.path === '/api/user/profile', JSON.stringify(deep));
ok('URL 里 token 打码、其他参数照留', deep && !/SECRET123/.test(deep.url) && /tab=1/.test(deep.url) && /\*\*\*/.test(deep.url), deep && deep.url);
ok('方法记成大写', deep && deep.method === 'POST', deep && deep.method);
const heads = Diagnostic.headersOf({ Cookie: 'sid=abc', Authorization: 'Bearer zzz', Accept: 'application/json' });
ok('请求头里 cookie / authorization 打码', heads.Cookie === '***' && heads.Authorization === '***', JSON.stringify(heads));
ok('其余请求头照抄', heads.Accept === 'application/json', JSON.stringify(heads));

// 全量模式：请求体、响应体（含 HTML）、响应头都收
const fullSink = [];
const fullWin = {
  fetch: async (url, init) => ({
    status: 200,
    headers: { get: () => 'text/html', forEach(fn) { fn('x-frame-options', 'SAMEORIGIN'); } },
    clone() { return { text: async () => '<html><body class="MPreview-page">第 1 页</body></html>' }; }
  })
};
Diagnostic.__sink = rec => fullSink.push(rec);
Diagnostic.active = true;
Diagnostic.install(fullWin, true);
await fullWin.fetch('/study/cellId=902&page=1', { method: 'POST', body: JSON.stringify({ cellId: '902' }), headers: { 'X-Token': 'SECRET' } });
await new Promise(r => setTimeout(r, 30));
ok('全量模式连 HTML 响应也收', fullSink.length === 1 && /MPreview-page/.test(String(fullSink[0].body || '')), JSON.stringify(fullSink).slice(0, 160));
ok('请求体也留一份', /cellId/.test(String(fullSink[0].requestBody || '')), String(fullSink[0].requestBody || ''));
ok('请求头照留但 token 打码', fullSink[0].requestHeaders && fullSink[0].requestHeaders['X-Token'] === '***', JSON.stringify(fullSink[0].requestHeaders));

// 页面快照：认页 + 选择器 + HTML + iframe
document.body.innerHTML = '<div class="jwplayer" id="p1"></div><div class="e-q-body"></div><iframe></iframe>';
const snap = Diagnostic.snapshot(window);
ok('快照里有 HTML', /jwplayer/.test(String(snap.html || '')), String(snap.html || '').slice(0, 60));
ok('快照里有选择器命中', /选择器命中/.test(String(snap.rules || '')), String(snap.rules || ''));
ok('快照结构齐全', typeof snap.at === 'string' && typeof snap.ua === 'string' && Array.isArray(snap.frames), JSON.stringify(Object.keys(snap)));
ok('导不出文件也不抛错', typeof Diagnostic.download({ a: 1 }).ok === 'boolean', JSON.stringify(Diagnostic.download({ a: 1 })));

// probeAll 端到端：录完停、带回快照
const bagWin = {
  fetch: async () => ({ status: 200, headers: { get: () => 'application/json' }, clone() { return { text: async () => JSON.stringify({ cellId: '902', token: 'SECRET' }) }; } })
};
const bagPromise = Diagnostic.probeAll({ seconds: 1, win: bagWin });
setTimeout(() => { void bagWin.fetch('/api/study/anything?token=SECRET'); }, 80);
const bag = await bagPromise;
ok('probeAll 录到请求并带回快照', bag.records.length >= 1 && Boolean(bag.snapshot.html), JSON.stringify({ n: bag.records.length, keys: Object.keys(bag.snapshot) }));
ok('probeAll 录完自己停', Diagnostic.active === false && Diagnostic.__sink === null);

// ---------- 开发者模式：连点 7 次才翻 ----------
const store = { on: false };
const buildDev = new Function('Store', `${obj('DevMode')}\nreturn DevMode;`);
const DevMode = buildDev({
  getDevMode: () => store.on,
  setDevMode: v => { store.on = v; return v; }
});
let flipped = null;
for (let i = 0; i < 6; i++) flipped = DevMode.tap(5000);
ok('连点 6 次不翻转', flipped === null && store.on === false, String(flipped));
flipped = DevMode.tap(5000);
ok('第 7 次打开', flipped === true && store.on === true, String(flipped));
for (let i = 0; i < 7; i++) flipped = DevMode.tap(5000);
ok('再连点 7 次关掉', flipped === false && store.on === false, String(flipped));

// ---------- 拾取器：路径、像哪条规则、点一次就退 ----------
document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1、题</div>
    <div class="e-choice-a"><span class="ErichText">A．MySQL</span></div>
  </div>`;
const optionEl = document.querySelector('.e-choice-a .ErichText');
const path = Diagnostic.pathOf(optionEl);
ok('路径能写进 SiteRules 试', /div\.e-choice-a > span\.ErichText$/.test(path), path);
const desc = Diagnostic.describe(optionEl);
ok('拾取说出它像哪条规则', Array.isArray(desc.rules) && desc.rules.includes('option'), JSON.stringify(desc.rules));
ok('拾取带文本与标签', desc.text.includes('MySQL') && desc.tag === 'span', JSON.stringify({ t: desc.text, tag: desc.tag }));

let picked = null;
const picker = Diagnostic.pick(info => { picked = info; });
optionEl.dispatchEvent(new window.MouseEvent('mousemove', { bubbles: true }));
ok('划过会描边', /solid/.test(String(optionEl.style.outline || '')), optionEl.style.outline);
optionEl.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
ok('点一下交出信息', picked && picked.rules.includes('option'), JSON.stringify(picked && picked.rules));
ok('描边会清掉', !/solid/.test(String(optionEl.style.outline || '')), optionEl.style.outline);
picked = null;
picker.stop();
optionEl.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }));
ok('停掉之后不再拦点击', picked === null);

// ---------- 结构指纹：只报「掉到 0」和「0 变成有」 ----------
const prevFp = { question: 3, option: 12, submit: 1, docNext: 1, kind: 'study-resource', htmlBytes: 5000 };
const nextFp = { question: 0, option: 14, submit: 0, docNext: 1, kind: 'study-resource', htmlBytes: 4900 };
const diff = Diagnostic.diffFingerprint(prevFp, nextFp);
ok('选择器掉到 0 会被点名', diff.some(line => /question 从 3 掉到 0/.test(line)), JSON.stringify(diff));
ok('正常条数波动不报警', !diff.some(line => /option/.test(line)), JSON.stringify(diff));
ok('页面类型变了也报', Diagnostic.diffFingerprint({ kind: 'homework' }, { kind: 'exam' }).some(line => /认页/.test(line)));
ok('第一次没有旧指纹时不报', Diagnostic.diffFingerprint(null, nextFp).length === 0);

// 指纹读写：按站点|页面类型分开存
document.body.innerHTML = '<div class="jwplayer"></div><div class="e-q-body"></div><div class="e-q-title">题</div>';
const fp = Diagnostic.fingerprint('icve');
ok('指纹里带认页类型与选择器计数', fp.kind === 'study-resource' && Number(fp.videoHost) === 1, JSON.stringify(fp));
Diagnostic.saveFingerprint('icve', 'study-resource', fp);
const back = Diagnostic.readFingerprint('icve', 'study-resource');
ok('存进去能读回来', back && Number(back.videoHost) === 1, JSON.stringify(back));
ok('别的页面类型不串', Diagnostic.readFingerprint('icve', 'homework') === null);

// ---------- 夹具：去脚本去面板、留结构 ----------
document.body.innerHTML = `
  <script>window.secret = 1;</script>
  <div id="app" onclick="evil()" style="color:red"><div class="TiMu"><span class="Zy_TItle">1、题干</span></div></div>
  <yt-panel id="yt-abc"></yt-panel>`;
const fx = Diagnostic.fixture();
ok('夹具成功且有元信息', fx.ok === true && /icve · study-resource/.test(String(fx.meta.page || '')), JSON.stringify(fx.meta));
ok('夹具里没有 script', !/<script/i.test(fx.html), fx.html.slice(0, 80));
ok('夹具里没有面板自己', !/yt-panel/i.test(fx.html), fx.html.slice(0, 120));
ok('夹具里没有内联事件与样式', !/onclick=/i.test(fx.html) && !/style=/i.test(fx.html), fx.html.slice(0, 200));
ok('夹具留住了真实结构', /TiMu/.test(fx.html) && /Zy_TItle/.test(fx.html), fx.html.slice(0, 200));

console.log(`\n诊断探针：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
