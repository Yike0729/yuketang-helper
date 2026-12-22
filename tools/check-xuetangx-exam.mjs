#!/usr/bin/env node
// 4.20.34 的契约测试：学堂在线真实考试页（examination.xuetangx.com/exam/<id>）两件事。
// 断言全部来自真机材料：
//   ① ykt-取证-2026-12-22T15-19-41.json 的 snapshot.html —— 23 题全渲染；
//      左侧题号导航 `.subject-list-item > .subject-item` 与题目区 `.exam-main--content > .subject-item`
//      同名，裸写 `.subject-item` 会数成 46 题；题干在 `.item-body > h4.exam-font`（单选再套一层 p）；
//      选项 `ul.list-unstyled-radio > li > label.el-radio`；交卷 `button.el-button.tosubmit`；
//      填空 `.blank-area > input.blank-input`；主观题 iframe#ueditor_0。
//   ② yuketang-helper-log-20261222-231901.jsonl 15:16:36 —— 一次 HTTP 550 就把风控顶到 L1，
//      之后每道题被 ×1.35 拖慢；这是上游服务异常，不是站点在限流。
//   ③ 同日志 15:16:54 —— 401 鉴权失败后又继续往下撞第 3 题，逐题重试同一堵墙。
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

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const EXAM_URL = 'https://examination.xuetangx.com/exam/4759216?isFrom=2';

// ---------- 真机 DOM（取自取证 snapshot.html，单选项原文照抄） ----------
const singleBlock = n => `
<div class="subject-item"><div class="exercise-item">
  <div class="item-type"> ${n}.单选题 <span>(1分)</span></div>
  <div class="item-body">
    <h4 class="clearfix exam-font"><p>在 MySQL 中,用于创建数据表的语句是( )</p></h4>
    <div><ul class="list-unstyled-radio">
      <li><label class="el-radio"><span class="el-radio__input"><input type="radio" class="el-radio__original" name="radio${n}" value="A"></span><span class="el-radio__label"><span class="radioInput"> A </span><span class="radioText"><p>CREATE DATABASE</p></span></span></label></li>
      <li><label class="el-radio"><span class="el-radio__input"><input type="radio" class="el-radio__original" name="radio${n}" value="B"></span><span class="el-radio__label"><span class="radioInput"> B </span><span class="radioText"><p>CREATE TABLE</p></span></span></label></li>
      <li><label class="el-radio"><span class="el-radio__input"><input type="radio" class="el-radio__original" name="radio${n}" value="C"></span><span class="el-radio__label"><span class="radioInput"> C </span><span class="radioText"><p>CREATE VIEW</p></span></span></label></li>
      <li><label class="el-radio"><span class="el-radio__input"><input type="radio" class="el-radio__original" name="radio${n}" value="D"></span><span class="el-radio__label"><span class="radioInput"> D </span><span class="radioText"><p>CREATE INDEX</p></span></span></label></li>
    </ul></div>
  </div>
</div></div>`;

const blankBlock = n => `
<div class="subject-item"><div class="exercise-item">
  <div class="item-type"> ${n}.填空题 <span>(1分)</span></div>
  <div class="item-body">
    <div class="exam-font"><div>在MySQL中,创建数据表使用的SQL语句是<span class="blank-area"><input type="text" class="blank-item-dynamic blank-input" data-blank-index="0" placeholder="输入答案"></span>。</div></div>
    <div class="exam-font"> </div>
  </div>
</div></div>`;

const essayBlock = n => `
<div class="subject-item"><div class="exercise-item">
  <div class="item-type"> ${n}.主观题 <span>(10分)</span></div>
  <div class="item-body">
    <h4 class="clearfix exam-font">简述MySQL中常见的数据类型,并说明选择数据类型时应考虑哪些因素。</h4>
    <div class="exam-font"> </div>
    <div><div class="ueditor-content"><div id="ueditor-${n}" class="edui-gray"><div id="edui1" class="edui-editor">
      <div id="edui1_iframeholder" class="edui-editor-iframeholder"><iframe id="ueditor_0" src="/resources/ueditor/iframe.html?uid=0"></iframe></div>
    </div></div></div></div>
  </div>
</div></div>`;

const N = 23; // 页面标称题数（真机：「页面标称共 23 题」）
const blocks = [];
for (let i = 1; i <= 15; i++) blocks.push(singleBlock(i));
for (let i = 16; i <= 21; i++) blocks.push(blankBlock(i));
blocks.push(essayBlock(22), essayBlock(23));

const navHtml = Array.from({ length: N }, (_, k) =>
  `<li class="subject-list-item"><div class="subject-item">${k + 1}</div></li>`).join('');

const html = `<!doctype html><html><body>
<div class="exam-header"><ul class="list-inline head-time">
  <li>答题计时: <span class="time">00:03:23</span></li>
  <li><button type="button" class="el-button tosubmit el-button--primary el-button--small is-round"><span>交卷</span></button></li>
</ul></div>
<div class="exam-body"><ul class="subject-list">${navHtml}</ul>
<div class="exam-main--content">${blocks.join('\n')}</div></div>
</body></html>`;

const dom = new JSDOM(html, { url: EXAM_URL });
const { window } = dom;
const { document } = window;

const build = new Function(`${obj('SiteRules')}\nreturn SiteRules;`);
const SiteRules = build();
const rules = SiteRules.yuketang;

const q = document.querySelectorAll(rules.question);
const count = sel => document.querySelectorAll(sel).length;

// ---------- ① 题数：导航不重复计 ----------
ok('question 选择器数出 23 个题块（不是导航 + 正文的 46）', q.length === N, `实际 ${q.length}`);
ok('裸 `.subject-item` 在这份真机 DOM 上确实是 46（证明这个坑真实存在）', count('.subject-item') === 2 * N, `实际 ${count('.subject-item')}`);
ok('导航项仍然能被单独认出（23 个）', count('.subject-list-item > .subject-item') === N);

// ---------- ② 题干 ----------
const stemOf = el => (el.querySelector(rules.stem)?.textContent || '').replace(/\s+/g, ' ').trim();
ok('单选题干读得出（h4 > p）', stemOf(q[0]).includes('创建数据表的语句'), stemOf(q[0]));
ok('主观题题干读得出（h4 纯文本，无 p）', stemOf(q[21]).startsWith('简述MySQL中常见的数据类型'), stemOf(q[21]));
ok('填空题题干读得出（.exam-font 内联空位）', stemOf(q[15]).includes('创建数据表使用的SQL语句'), stemOf(q[15]));

// ---------- ③ 选项 ----------
const optsOf = el => [...el.querySelectorAll(rules.option)];
ok('单选题选项 4 个', optsOf(q[0]).length === 4, `实际 ${optsOf(q[0]).length}`);
ok('选项字母能取到（.radioInput）', (optsOf(q[0])[1].querySelector('.radioInput')?.textContent || '').trim() === 'B');
ok('选项正文能取到（.radioText p）', (optsOf(q[0])[1].textContent || '').includes('CREATE TABLE'));
ok('填空题不会被当成 4 个选项（0 个）', optsOf(q[15]).length === 0, `实际 ${optsOf(q[15]).length}`);

// ---------- ④ 填空 / 主观 / 交卷 ----------
ok('填空题空位命中 1 个 input', count(rules.blankInput) === 6, `实际 ${count(rules.blankInput)}`);
ok('空位带 data-blank-index（可定位第几个空）', document.querySelector(rules.blankInput).getAttribute('data-blank-index') === '0');
ok('主观题编辑器命中（2 个 iframe#ueditor_0）', count('iframe[id^="ueditor_"]') === 2);
ok('richText 规则能命中 ueditor 容器', count(rules.richText) >= 2, `实际 ${count(rules.richText)}`);
ok('交卷按钮命中（button.tosubmit）', count(rules.submit) === 1);
ok('交卷按钮文案是「交卷」', (document.querySelector(rules.submit).textContent || '').trim() === '交卷');
ok('不会把「继续作答」当成交卷入口', !/继续作答/.test(document.querySelector(rules.submit).textContent || ''));

// ---------- ⑤ 550 不算风控 / 401 停工 ----------
const fakeStore = new Map();
const localStorage = {
  getItem: k => (fakeStore.has(k) ? fakeStore.get(k) : null),
  setItem: (k, v) => fakeStore.set(k, String(v)),
  removeItem: k => fakeStore.delete(k),
};
const logs = [];
const panel = { log: m => logs.push(m), event: () => {} };
const Utils = { safeJSONParse: (s, d) => { try { return JSON.parse(s); } catch { return d; } }, sleep: async () => {} };

const buildStealth = new Function(
  'Utils', 'panel', 'localStorage',
  `${obj('Stealth')}\nreturn Stealth;`
);
const Stealth = buildStealth(Utils, panel, localStorage);

const calls = [];
Stealth.cooldown = (ms, reason) => calls.push(['cooldown', ms, reason]);
Stealth.recordRisk = kind => calls.push(['risk', kind]);

// 550：上游服务异常 → 冷却，但不记风控分
calls.length = 0;
Stealth.noteApiFailure(550);
ok('HTTP 550 会冷却（12 秒）', calls.some(c => c[0] === 'cooldown' && c[1] === 12000), JSON.stringify(calls));
ok('HTTP 550 不再计风控分（真机那次被顶到 L1）', !calls.some(c => c[0] === 'risk'), JSON.stringify(calls));

// 500 / 502 / 503 同属上游故障
for (const code of [500, 502, 503]) {
  calls.length = 0;
  Stealth.noteApiFailure(code);
  ok(`HTTP ${code} 冷却但不升风控`, calls.some(c => c[0] === 'cooldown') && !calls.some(c => c[0] === 'risk'), JSON.stringify(calls));
}

// 401：鉴权 → 不冷却（等也没用，交给整卷停工）
calls.length = 0;
Stealth.noteApiFailure(401);
ok('HTTP 401 不冷却、不计分', calls.length === 0, JSON.stringify(calls));

// 429 / 403：真的风控信号，照旧冷却 + 计分
calls.length = 0;
Stealth.noteApiFailure(429, 30);
ok('HTTP 429 冷却 30 秒并计分', calls.some(c => c[0] === 'cooldown' && c[1] === 30000) && calls.some(c => c[0] === 'risk' && c[1] === '429'), JSON.stringify(calls));
calls.length = 0;
Stealth.noteApiFailure(403);
ok('HTTP 403 冷却并计分（403 分支过去永远走不到）', calls.some(c => c[0] === 'risk' && c[1] === '403'), JSON.stringify(calls));

// 400 / 404：配置问题，不冷却
calls.length = 0;
Stealth.noteApiFailure(400);
Stealth.noteApiFailure(404);
ok('HTTP 400 / 404 不冷却不计分', calls.length === 0, JSON.stringify(calls));

// ---------- ⑥ 401 归类为 auth，整卷停工 ----------
const ladder = obj('ErrorLadder');
const pickLadder = new Function(`const ErrorLadder = {${ladder.slice(ladder.indexOf('{') + 1, ladder.lastIndexOf('}'))}};\nreturn ErrorLadder;`);
const ErrorLadder = pickLadder();
ok('401 鉴权失败被归类为 auth', ErrorLadder.classify(new Error('鉴权失败（HTTP 401）：API Key 无效、已过期或被吊销')) === 'auth');
ok('auth 的策略是“重试无用、认输”（不再逐题撞同一堵墙）', ErrorLadder.plan('auth', {}).action === 'give-up');
ok('整卷停工后日志写明换 Key 的路径与从第几题继续', /ErrorLadder\.classify\(err\) === 'auth'/.test(src)
  && /设置 → AI 与答题/.test(src) && /重新点\[开始刷课\]从第 \$\{questionNo\} 题继续/.test(src));

// ---------- ⑦ 页面识别：/exam/<id> 有题块就是试卷，没题块才是须知 ----------
{
  const start = src.indexOf('  const PlatformAdapters = [');
  const end = src.indexOf('\n  ];\n', start);
  const adapters = new Function('PlatformUtil', 'document',
    `${src.slice(start, end + 6)}\nreturn PlatformAdapters;`)({ param: () => '' }, document);
  const ykt = adapters.find(a => a.id === 'yuketang');
  const loc = { host: 'examination.xuetangx.com', path: '/exam/4759216', href: EXAM_URL, search: '?isFrom=2' };
  ok('渲染出题块的 /exam/<id> 认成试卷页（真机 23 题首页）', ykt.detectPage(loc).kind === 'exam-paper', ykt.detectPage(loc).kind);

  const emptyDom = new JSDOM('<!doctype html><html><body><div class="exam__cover">考试未开始</div></body></html>', { url: EXAM_URL });
  const adapters2 = new Function('PlatformUtil', 'document',
    `${src.slice(start, end + 6)}\nreturn PlatformAdapters;`)({ param: () => '' }, emptyDom.window.document);
  const ykt2 = adapters2.find(a => a.id === 'yuketang');
  ok('没有题块的 /exam/<id> 仍认成须知（未开考不误报试卷）', ykt2.detectPage(loc).kind === 'exam-cover', ykt2.detectPage(loc).kind);
  ok('结果 / 阅卷页不受影响', ykt.detectPage({ ...loc, path: '/result/4759216' }).kind === 'exam-result');
}

// ---------- ⑧ 版本与文档口径 ----------
ok('错误分类先于 5xx 判定（401 不会被当服务异常冷却）',
  src.indexOf("if (code === 401) return;") > src.indexOf('noteApiFailure(status, retryAfterSec = 0)')
  && src.indexOf("if (code === 401) return;") < src.indexOf('this.cooldown(Math.min(120000'));

console.log(`\n${pass}/${pass + fail} 通过`);
if (fail) process.exit(1);
