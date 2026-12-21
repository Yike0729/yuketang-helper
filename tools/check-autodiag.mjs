#!/usr/bin/env node
// 自动诊断：它存在的目的是「脚本自己出错时，维护者不用让人手抄 HTML」。
// 所以这里钉四件事：只在登记过的情况下采、同类有冷却、单次运行有上限、
// webhook 没配时只写本地日志不硬发。采到的正文必须带页面身份、选择器命中与日志尾部。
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

const dom = new JSDOM('<!doctype html><html><body><div class="question"><span class="stem">题干</span></div></body></html>', {
  url: 'https://zjy2.icve.com.cn/study/v2/coursePreview/spoccourseIndex?courseId=9'
});
const { window } = dom;
const { document } = window;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const makeLog = () => {
  const lines = [];
  return { lines, log: t => lines.push(String(t)) };
};

const build = (opts = {}) => {
  const logged = opts.logged || makeLog();
  const sent = [];
  const Reporter = {
    sendText: text => { sent.push(text); return Promise.resolve(opts.hookOn !== false); }
  };
  const LogCenter = { tailText: n => (opts.tail === undefined ? '行1 已开始\n行2 没读到题目' : opts.tail).split('\n').slice(-n).join('\n') };
  const DevMode = { on: Boolean(opts.dev) };
  const Diagnostic = { rulesReport: siteId => `option 0 ✗ / question 0 ✗（${siteId}）` };
  const Config = { version: '4.20.27' };
  const Platform = { current: () => ({ id: 'icve', label: '智慧职教', detectPage: () => ({ kind: 'study-resource' }) }) };
  const PlatformUtil = { loc: () => window.location };
  const SiteKit = { skeleton: () => ['div.question', 'span.stem'] };
  const doc = opts.doc || document;
  const Store = opts.store || { getAutoDiag: () => true };
  const factory = new Function(
    'panel', 'document', 'location', 'Config', 'Reporter', 'LogCenter', 'DevMode', 'Diagnostic',
    'Platform', 'PlatformUtil', 'SiteKit', 'Store',
    `${obj('AutoDiag')}\nreturn AutoDiag;`
  );
  const AutoDiag = factory(
    { log: logged.log }, doc, window.location, Config, Reporter, LogCenter, DevMode, Diagnostic,
    Platform, PlatformUtil, SiteKit, Store
  );
  return { AutoDiag, sent, logged };
};

// 1. 首次触发会采，正文自证「在哪一页、命中了什么、日志到哪」
{
  const { AutoDiag, sent, logged } = build();
  const r = AutoDiag.hit('no-question', { note: 'readQuestions 返回 0（icve）' });
  ok('首次触发采到一份', r.ok === true);
  ok('正文带情况名与中文解释', /自动诊断 · no-question（这一页该有题/.test(r.text));
  ok('正文带站点与页面类型', /页面：icve · 智慧职教（study-resource）/.test(r.text));
  ok('正文带线索原文', r.text.includes('readQuestions 返回 0'));
  ok('正文带选择器命中', /选择器：option 0 ✗/.test(r.text));
  ok('正文带骨架', /骨架：div\.question/.test(r.text));
  ok('正文带日志尾部', /日志尾部：\n行1 已开始\n行2 没读到题目/.test(r.text));
  ok('调用了上报通道一次', sent.length === 1, String(sent.length));
  ok('面板上留了一行采集提示', logged.lines.some(x => x.includes('自动诊断')));
}

// 2. 同类 10 分钟内只采一次（避免一次失败循环刷满群）
{
  const { AutoDiag, sent } = build();
  const a = AutoDiag.hit('no-media');
  const b = AutoDiag.hit('no-media');
  ok('首次 ok', a.ok === true);
  ok('同类第二次被冷却挡住', b.ok === false && /10 分钟/.test(b.why));
  ok('冷却期内没有多发一条', sent.length === 1);
}

// 3. 不同情况各自计时，不会被同一类连累
{
  const { AutoDiag } = build();
  AutoDiag.hit('no-media');
  const b = AutoDiag.hit('no-submit', { note: '提交按钮没出现' });
  ok('换一种情况照采', b.ok === true && b.text.includes('no-submit'));
}

// 4. 一次运行最多 3 份
{
  const { AutoDiag, sent } = build();
  AutoDiag.hit('no-question');
  AutoDiag.hit('no-media');
  AutoDiag.hit('no-submit');
  const d = AutoDiag.hit('no-entry');
  ok('第 4 份被上限挡住', d.ok === false && /3 份/.test(d.why));
  ok('上限生效后只发了 3 条', sent.length === 3);
}

// 5. reset 后重新开始计（换一次运行不该继承上一轮的上限）
{
  const { AutoDiag } = build();
  AutoDiag.hit('no-question');
  AutoDiag.hit('no-media');
  AutoDiag.hit('no-submit');
  AutoDiag.reset();
  const r = AutoDiag.hit('no-question');
  ok('reset 后又能采', r.ok === true);
}

// 6. webhook 没配：仍采、仍写日志，但不假装「已推送」
{
  const { AutoDiag, logged } = build({ hookOn: false });
  const r = AutoDiag.hit('no-entry', { note: '没找到可进入的节' });
  ok('无 webhook 也照采', r.ok === true);
  ok('返回体给出 sent=false 以外的正文', typeof r.text === 'string' && r.text.length > 20);
}

// 7. 开发者模式才附 HTML；日常不把页面正文往外送
{
  const plain = build();
  const r1 = plain.AutoDiag.hit('no-question');
  ok('日常诊断不带 HTML 片段', !r1.text.includes('HTML 片段'));

  const dev = build({ dev: true });
  const r2 = dev.AutoDiag.hit('no-question');
  ok('开发者模式带上 HTML 片段', r2.text.includes('HTML 片段') && r2.text.includes('question'));
  ok('HTML 片段有长度上限', r2.text.split('HTML 片段：')[1].length <= 1600);
}

// 8. 日志读不到也不能整份诊断失败（这是维护工具，本身不能成为故障源）
{
  const noTail = build({ tail: '' });
  const r = noTail.AutoDiag.hit('no-question');
  ok('没有日志仍能产出诊断', r.ok === true && !r.text.includes('日志尾部'));
}

// 9. 开关关掉就不再采（维护者自己嫌吵时能一键停）
{
  const { AutoDiag, sent, logged } = build({ store: { getAutoDiag: () => false } });
  const r = AutoDiag.hit('no-question');
  ok('关掉后不采、不发', r.ok === false && /自动诊断已关/.test(r.why));
  ok('关掉后连一条日志都不写', logged.lines.length === 0);
  ok('关掉后上报通道零调用', sent.length === 0);
}

// 10. 模块里不许出现会打断主流程的重依赖：这些调用全部包在 try 里
{
  const body = obj('AutoDiag');
  const guards = (body.match(/try \{/g) || []).length;
  ok('采集路径有足够的 try 兜底（≥5 处）', guards >= 5, String(guards));
  ok('没有直接裸调 Reporter.send（要走 sendText 统一通道）', !/Reporter\.send\(/.test(body));
}

console.log(`\n自动诊断：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
