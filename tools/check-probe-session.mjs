#!/usr/bin/env node
// 取证会话：真机上取证最难受的三点——不知道录了多久、60 秒写死、录的时候看不见内容。
// 这里钉的就是这三点的行为合同：计时可问、停止由人点、每条请求当场回调给预览；上限只兜底，不替人做决定。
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

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://www.yuketang.cn/v2/web/studentLog/1' });
const { window } = dom;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

const build = new Function(
  'Utils', 'panel', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteRules')}\n${obj('Diagnostic')}\nreturn { SiteRules, Diagnostic };`
);
const { Diagnostic } = build(
  { sleep }, { log() {} }, dom.window.document, window, window.location,
  { current: () => ({ id: 'yuketang', detectPage: () => ({ kind: 'study-report', label: '学习报告' }) }) },
  { loc: () => window.location }
);

// 快照要读整页 DOM，这里换成空壳，只测会话本身
Diagnostic.snapshot = () => ({ html: '<html></html>', frames: [], rules: '规则：无' });

const recOf = (path, status = 200, pad = 0) => ({
  method: 'POST', path, url: 'https://www.yuketang.cn' + path, status,
  contentType: 'application/json', requestBody: 'x'.repeat(pad), body: ''
});

// ---------- 1. 开始就是「在录」，而不是先排一个定时器 ----------
const seen = [];
const s1 = Diagnostic.startCapture({ onRecord: rec => seen.push(rec.path) });
ok('开始后 active 为真', Diagnostic.active === true);
ok('开始后 capture 指向这次会话', Diagnostic.capture === s1);
ok('会话自己记开始时刻', typeof s1.at === 'number' && s1.at > 0);
ok('默认上限是兜底值而不是时长', s1.limit >= 300 && s1.maxBytes >= 1024 * 1024);

// ---------- 2. 没有 60 秒自动结束这回事 ----------
Diagnostic.__sink(recOf('/video-log/heartbeat/'));
await sleep(120);
Diagnostic.__sink(recOf('/c27/online_courseware/xty/instance/add_study_leaf/'));
ok('过了时间也不会自己停', Diagnostic.active === true && s1.records.length === 2);
ok('每条请求当场回调（预览的数据源）', seen.length === 2 && seen[1].includes('add_study_leaf'), JSON.stringify(seen));

// 同源去重：近 2 秒同 path+status 重复上报（XHR 与 jQuery 兜底层同源）只留一条
Diagnostic.__sink(recOf('/video-log/heartbeat/'));
Diagnostic.__sink(recOf('/video-log/heartbeat/'));
ok('近 2 秒同源重复请求去重', s1.records.length === 2 && s1.records.filter(r => r.path === '/video-log/heartbeat/').length === 1, String(s1.records.length));

// ---------- 3. 计时可以被问到 ----------
Diagnostic.captureSeconds(s1); // 立刻问一次，只要求不炸且是数
await sleep(1100);
const sec = Diagnostic.captureSeconds(s1);
ok('计时随时间走（秒）', Number.isFinite(sec) && sec >= 1, String(sec));
ok('体积也报得出来', Diagnostic.captureBytes(s1) === 0 || s1.bytes > 0);

// ---------- 4. 停止：人点才结束，返回可直接落盘的证据包 ----------
const bag1 = Diagnostic.stopCapture();
ok('停止后 active 为假', Diagnostic.active === false);
ok('停止后 capture 清空', Diagnostic.capture === null);
ok('停止后 sink 摘下（不再往旧会话塞）', Diagnostic.__sink === null);
ok('证据包带全部请求', bag1.records.length === 2, JSON.stringify(bag1.records.length));
ok('证据包带秒数且至少 1 秒', bag1.seconds >= 1, String(bag1.seconds));
ok('证据包带页面快照', Boolean(bag1.snapshot && bag1.snapshot.html));
ok('没到上限时 full 为空', bag1.full === '');
ok('录的每条都带时间戳', bag1.records.every(r => typeof r.t === 'number'));

// ---------- 5. 停止可以重复调用，不抛 ----------
let twice = 'ok';
try { twice = Diagnostic.stopCapture(); } catch (err) { twice = 'throw:' + err.message; }
ok('重复停止只返回 null，不抛错', twice === null, String(twice));

// ---------- 6. 上限只兜底：到条数、到体积都要明说原因 ----------
const s2 = Diagnostic.startCapture({ limit: 10 });
for (let i = 0; i < 15; i++) Diagnostic.__sink(recOf('/api/x' + i));
ok('条数上限生效', s2.records.length === 10, String(s2.records.length));
ok('上限原因记成 count', s2.full === 'count', s2.full);
const bag2 = Diagnostic.stopCapture();
ok('到上限的证据包带原因', bag2.full === 'count');

const s3 = Diagnostic.startCapture({ maxBytes: 256 * 1024 });
Diagnostic.__sink(recOf('/api/big', 200, 300 * 1024));
ok('体积上限生效', s3.records.length === 0 && s3.full === 'bytes', `${s3.records.length}/${s3.full}`);
Diagnostic.stopCapture();

// ---------- 7. 预览回调抛错不能带崩录制 ----------
const s4 = Diagnostic.startCapture({ onRecord: () => { throw new Error('预览坏了'); } });
Diagnostic.__sink(recOf('/api/ok'));
ok('回调抛错仍然记账', s4.records.length === 1);
Diagnostic.stopCapture();

// ---------- 8. 旧口径 probeAll 还能用（脚本内其它地方可能还在调） ----------
const p = await Diagnostic.probeAll({ seconds: 1 });
ok('probeAll 仍然按时收尾', Array.isArray(p.records) && p.seconds === 1 && Boolean(p.snapshot), JSON.stringify({ n: p.records.length, s: p.seconds }));
ok('probeAll 收尾后没有残留会话', Diagnostic.active === false && Diagnostic.capture === null);

// ---------- 9. 面板接线：计时、停止、实时列表、再导一次 ----------
const html = (src.match(/const PANEL_HTML = String\.raw`([\s\S]*?)`;/) || [])[1] || '';
const css = (src.match(/const PANEL_CSS = String\.raw`([\s\S]*?)`;/) || [])[1] || '';
const handler = src.slice(src.indexOf('if (ui.dvProbe) {'), src.indexOf('// 拾取：点页面上任意元素'));
ok('面板有取证浮层', /id="probe-sheet"/.test(html));
ok('浮层里有计时位', /id="ps-(time|count|size)"/.test(html) && /id="ps-count"/.test(html) && /id="ps-size"/.test(html));
ok('浮层里有停止与再导一次', /id="ps-stop"/.test(html) && /id="ps-again"/.test(html) && /id="ps-close"/.test(html));
ok('浮层里有实时列表', /id="ps-list"/.test(html) && /ps-empty/.test(html));
ok('浮层默认收起', /id="probe-sheet" hidden/.test(html));
ok('浮层样式跟着面板变量走', /\.probe-sheet\s*\{/.test(css) && /\.probe-sheet\.is-stopped/.test(css) && /\.probe-sheet \.ps-row/.test(css));
ok('开始取证走会话而不是定时', /Diagnostic\.startCapture\(/.test(handler) && !/probeAll\(\{\s*seconds/.test(handler));
ok('停止取证走 stopCapture', /Diagnostic\.stopCapture\(/.test(handler));
ok('每秒刷一次计时', /setInterval\([\s\S]{0,1200}?\}, 1000\)/.test(handler) && /captureSeconds\(/.test(handler));
ok('每条请求立刻进列表', /onRecord:\s*rec\s*=>/.test(handler));
ok('停止之后才导出', /stopProbe[\s\S]{0,1200}?exportBag|exportBag\(probeBag\)/.test(handler));
ok('到上限自动收尾并说明原因', /probeSession\.full/.test(handler) && /条数已到上限|体积已到上限/.test(handler));
ok('不再有「等它自己停」这种说法', !/等它自己停/.test(src) && !/录完自动导出/.test(src));
ok('按钮提示讲清可自己停', /什么时候停由你点/.test(html));
ok('jQuery $.ajax 兜底拦截', /__yktAjaxWrapped/.test(src));
ok('sink 同源去重标记', /__dupMap/.test(src));

console.log(`\n取证会话：${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
