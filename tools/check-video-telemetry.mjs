#!/usr/bin/env node
// 录屏的替代品：不录视频，只记「第几秒、在不在播、有没有卡、倍速多少」，外加手动存一帧。
// 这里钉的是三件事：遥测不混进请求列表、跨域帧不许假装成功、包里能看见这两类数据。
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

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://www.yuketang.cn/v2/web/studentLog/32219006' });
const { window } = dom;
const { document } = window;

let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); } else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const build = new Function(
  'Utils', 'panel', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteRules')}\n${obj('Diagnostic')}\nreturn { Diagnostic };`
);
const { Diagnostic } = build(
  { sleep: ms => new Promise(r => setTimeout(r, ms)) }, { log() {} }, document, window, window.location,
  { current: () => ({ id: 'yuketang', detectPage: () => ({ kind: 'course', label: '课程页' }) }) },
  { loc: () => window.location }
);

// ---- 假视频：能报时间，但画布被抓就抛 SecurityError（真实跨域视频就是这样）----
const makeVideo = (opt = {}) => {
  const v = document.createElement('video');
  Object.defineProperty(v, 'currentTime', { value: opt.cur ?? 12.5, configurable: true });
  Object.defineProperty(v, 'duration', { value: opt.dur ?? 600, configurable: true });
  Object.defineProperty(v, 'paused', { value: opt.paused ?? false, configurable: true });
  Object.defineProperty(v, 'readyState', { value: opt.ready ?? 4, configurable: true });
  Object.defineProperty(v, 'playbackRate', { value: opt.rate ?? 2, configurable: true });
  Object.defineProperty(v, 'muted', { value: true, configurable: true });
  Object.defineProperty(v, 'videoWidth', { value: opt.w ?? 1280, configurable: true });
  Object.defineProperty(v, 'videoHeight', { value: opt.h ?? 720, configurable: true });
  Object.defineProperty(v, 'currentSrc', { value: 'https://vod.example/a.mp4', configurable: true });
  Object.defineProperty(v, 'buffered', { value: { length: 1, end: () => opt.buf ?? 40 }, configurable: true });
  Object.defineProperty(v, 'error', { value: opt.err ? { code: opt.err } : null, configurable: true });
  return v;
};
const clearVideos = () => document.querySelectorAll('video').forEach(v => v.remove());

// ---------- 1. videoState ----------
clearVideos();
ok('没有视频就报 null（不编造）', Diagnostic.videoState(document) === null);
const v1 = makeVideo();
document.body.appendChild(v1);
const st = Diagnostic.videoState(document);
ok('读得到播放位置', st && st.cur === 12.5, JSON.stringify(st));
ok('读得到总时长', st && st.dur === 600);
ok('读得到在不在播', st && st.paused === false);
ok('读得到倍速（倍速异常最常导致进度不记）', st && st.rate === 2);
ok('读得到缓冲到哪', st && st.buf === 40);
ok('没有错误码时 err 为 0', st && st.err === 0);
const vErr = makeVideo({ err: 2 });
v1.remove();
document.body.appendChild(vErr);
ok('有错误码时如实报', Diagnostic.videoState(document).err === 2);

// ---------- 2. 遥测与请求分开存 ----------
const ses = Diagnostic.startCapture({ limit: 20 });
ok('新会话有独立的遥测位', Array.isArray(ses.notes) && ses.notes.length === 0);
ok('新会话有独立的画面位', Array.isArray(ses.frames) && ses.frames.length === 0);
Diagnostic.emit({ method: 'GET', path: '/x', status: 200 });
Diagnostic.note('video', { cur: 30, paused: false });
ok('遥测不混进请求列表', ses.records.length === 1 && ses.notes.length === 1);
ok('遥测条数不吃请求配额', ses.records.length === 1 && ses.limit === 20);
for (let i = 0; i < 500; i++) Diagnostic.note('video', { cur: i });
ok('遥测有上限（不会录一节课存几万条）', ses.notes.length === 400, String(ses.notes.length));
const bag = Diagnostic.stopCapture();
ok('导出包带遥测', Array.isArray(bag.notes) && bag.notes.length === 400);
ok('导出包带画面位', Array.isArray(bag.frames));
ok('遥测是独立字段，不顶掉 records', bag.records.length === 1);

// ---------- 3. 存一帧：跨域不许假装成功 ----------
clearVideos();
ok('没有 video 时抓帧失败并说原因', (() => { const r = Diagnostic.grabFrame(document); return !r.ok && /没有正在出画面/.test(r.error); })());
const tainted = makeVideo();
tainted.getContext = undefined;
document.body.appendChild(tainted);
const origCreate = document.createElement.bind(document);
document.createElement = tag => {
  const el = origCreate(tag);
  if (String(tag).toLowerCase() === 'canvas') {
    el.getContext = () => ({ drawImage() { const e = new Error('tainted'); e.name = 'SecurityError'; throw e; } });
  }
  return el;
};
const shot = Diagnostic.grabFrame(document);
document.createElement = origCreate;
ok('跨域视频抓帧失败而不是给假图', shot.ok === false);
ok('失败原因讲清是跨域 CORS', /跨域/.test(shot.error || ''), shot.error);

// ---------- 4. 帧最多留 3 张 ----------
const ses2 = Diagnostic.startCapture({ limit: 20 });
const fakeFrame = n => ({ ok: true, dataUrl: 'data:image/jpeg;base64,AAA' + n, width: 960, height: 540, at: '2026-12-21T00:00:0' + n + 'Z', src: 's' });
[1, 2, 3, 4].forEach(n => Diagnostic.pushFrame(fakeFrame(n)));
ok('画面最多留 3 张（新的顶掉旧的）', ses2.frames.length === 3, String(ses2.frames.length));
ok('留下的是最近 3 张', /AAA4/.test(ses2.frames[2].dataUrl) && !/AAA1/.test(JSON.stringify(ses2.frames)));
ok('失败的帧不入包', Diagnostic.pushFrame({ ok: false, error: 'x' }) === false && ses2.frames.length === 3);
const bag2 = Diagnostic.stopCapture();
ok('停止后画面跟着包走', bag2.frames.length === 3);

console.log(`\n视频遥测：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
