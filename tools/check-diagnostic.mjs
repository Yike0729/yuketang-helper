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
  'Utils', 'panel', 'document', 'window', 'location',
  `${obj('SiteRules')}\n${obj('Diagnostic')}\nreturn { SiteRules, Diagnostic };`
);
const { Diagnostic } = build(
  { sleep: ms => new Promise(r => setTimeout(r, ms)) }, { log() {} }, document, window, window.location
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

console.log(`\n诊断探针：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
