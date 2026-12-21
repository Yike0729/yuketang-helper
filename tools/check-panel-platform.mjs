#!/usr/bin/env node
// 面板在非雨课堂页面上的交互：标题、站点条、主按钮、队列按钮、设置页签是否跟着平台收。
// 用真脚本 + 真 Shadow DOM 跑，不另写一份复刻稿。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');

const boot = async () => {
  const dom = new JSDOM(`<!doctype html><html><body>
    <div class="el-collapse-item"><div class="el-collapse-item__header">模块三 WPS操作之WPS表格<span>已学: 24.08%</span></div></div>
  </body></html>`, {
    url: 'https://zjy2.icve.com.cn/study/v2/coursePreview/spoccourseIndex?courseId=1',
    runScripts: 'dangerously', pretendToBeVisual: true
  });
  const { window } = dom;
  const orig = window.Element.prototype.attachShadow;
  window.Element.prototype.attachShadow = function (init) { return orig.call(this, { ...init, mode: 'open' }); };
  window.GM_getValue = (k, d) => d;
  window.GM_setValue = () => {};
  window.GM_deleteValue = () => {};
  window.GM_info = { script: { version: '4.20.27', name: 'x' }, scriptHandler: 'Tampermonkey' };
  window.GM_xmlhttpRequest = () => {};
  window.GM_notification = () => {};
  window.GM_openInTab = () => {};
  window.GM_addStyle = () => {};
  window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
  window.Element.prototype.scrollIntoView = function () {};
  window.eval(src);
  await new Promise(r => setTimeout(r, 2500));
  const host = [...window.document.body.children].find(el => /^yt-/.test(el.tagName.toLowerCase()));
  return { window, root: host && host.shadowRoot };
};

let pass = 0, fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

const { window, root } = await boot();
if (!root) {
  console.error('❌ 面板没挂到职教云页面上');
  process.exit(1);
}
const q = sel => root.querySelector(sel);
const text = sel => String(q(sel)?.textContent || '').trim();

check('标题换成智慧职教助手', text('#brand-title') === '智慧职教助手', text('#brand-title'));
check('角标换成「职」', text('#brand-mark') === '职', text('#brand-mark'));
check('副标题带 ICVE 与版本', /^ICVE · v\d+\.\d+\.\d+$/.test(text('#brand-sub')), text('#brand-sub'));
check('站点条写明平台与页面', /智慧职教 · 课程首页（v2）/.test(text('#ss-text')), text('#ss-text'));
check('主按钮是「进入第一节」', /进入第一节/.test(text('#btn-start')), text('#btn-start'));
check('课程队列按钮收起', q('#btn-queue')?.hidden === true);
check('设置里收起雨课堂专用页签', ['stealth', 'queue'].every(t => root.querySelector(`.tab[data-tab="${t}"]`)?.hidden === true));
check('通用页签还在', ['ai', 'play', 'exam', 'data'].every(t => root.querySelector(`.tab[data-tab="${t}"]`)?.hidden !== true));
check('收起的理由写在设置副标题里', /雨课堂专用/.test(text('#settings-site-note')), text('#settings-site-note'));

// 答案库：设置里要能贴、能存、能回填
q('#btn-setting')?.click();
await new Promise(r => setTimeout(r, 200));
const bankBox = root.querySelector('#answer_bank');
const bankSave = root.querySelector('#btn-answer-bank-save');
const bankState = root.querySelector('#answer_bank_state');
check('设置里有答案库输入框', Boolean(bankBox) && bankBox.tagName === 'TEXTAREA');
check('答案库有保存与清空按钮', Boolean(bankSave) && Boolean(root.querySelector('#btn-answer-bank-clear')));
if (bankBox && bankSave) {
  bankBox.value = '1.A 2.B 3.C';
  bankSave.click();
  await new Promise(r => setTimeout(r, 120));
  check('保存后回显题数', /已存 3 题/.test(String(bankState?.textContent || '')), String(bankState?.textContent || ''));
  check('答案库落到本地存储', (window.localStorage.getItem('ykt_answer_bank_v1') || '').includes('"1":"A"'), String(window.localStorage.getItem('ykt_answer_bank_v1') || '').slice(0, 80));
}
q('#close_settings2')?.click();
await new Promise(r => setTimeout(r, 150));

// 未保存改动：第一次关只是在拦，第二次才真关
q('#btn-setting')?.click();
await new Promise(r => setTimeout(r, 200));
const sheet = q('#settings');
const dirty = q('#settings-dirty');
const closeBtn = q('#close_settings2');
check('设置能打开', sheet?.classList.contains('open') === true);
dirty.hidden = false;
closeBtn.click();
await new Promise(r => setTimeout(r, 100));
check('有未保存改动时第一次关不掉', sheet.classList.contains('open') === true);
check('第一次关会说明再点一次丢弃', /再点一次丢弃/.test(closeBtn.textContent || ''), closeBtn.textContent);
closeBtn.click();
await new Promise(r => setTimeout(r, 100));
check('第二次点才真的关掉', sheet.classList.contains('open') === false);

// 运行中不许清进度 / 不许重载
q('#btn-more')?.click();
await new Promise(r => setTimeout(r, 100));
check('待机时清除进度可用', q('#btn-clear')?.disabled === false);
q('#btn-start')?.click();
await new Promise(r => setTimeout(r, 600));
check('点开始后进运行态，不是待机', q('#panel')?.dataset.phase === 'running', q('#panel')?.dataset.phase);
q('#btn-more')?.click();
await new Promise(r => setTimeout(r, 100));
check('运行中清除进度被按死', q('#btn-clear')?.disabled === true);
check('运行中重新加载被按死', q('#btn-reload')?.disabled === true);

// 取证入口默认藏起来：连点品牌角标 7 次才露出来（手机上开发者模式那套）
const devStrip = q('#dev-strip');
const probeBtn = q('#dv-probe');
const diagBtn = q('#dv-diag');
const pickBtn = q('#dv-pick');
const fixtureBtn = q('#dv-fixture');
check('开发栏默认藏着', devStrip?.hidden === true);
const autoBtn = q('#dv-auto');
check('四个入口都在（本人可见时）', Boolean(probeBtn && diagBtn && pickBtn && fixtureBtn));
check('自动诊断开关也在，默认显示为开', Boolean(autoBtn) && /自动诊断 开/.test(autoBtn.textContent || ''), String(autoBtn?.textContent || ''));
check('连点 6 次还不开', (() => { for (let i = 0; i < 6; i++) q('#brand-mark').click(); return devStrip.hidden === true; })());
q('#brand-mark').click();
await new Promise(r => setTimeout(r, 80));
check('第 7 次连点露出开发栏', devStrip.hidden === false, String(devStrip.hidden));
check('取证按钮说明录什么、打不打码', /token 打码/.test(String(probeBtn?.getAttribute('title') || '')) && /页面快照/.test(String(probeBtn?.getAttribute('title') || '')), String(probeBtn?.getAttribute('title') || ''));
check('拾取按钮说明点了干什么', /选择器/.test(String(pickBtn?.getAttribute('title') || '')), String(pickBtn?.getAttribute('title') || ''));
check('开关状态记在本地', window.localStorage.getItem('ykt_dev_mode_v1') === '1', String(window.localStorage.getItem('ykt_dev_mode_v1')));
diagBtn?.click();
await new Promise(r => setTimeout(r, 200));
const logText = String(q('#info')?.textContent || '');
check('点诊断会写结构', /本页结构/.test(logText), logText.slice(0, 120));
check('点诊断会报选择器命中', /选择器命中/.test(logText), logText.slice(0, 200));

// 自动诊断开关：点一下关、状态落本地、再点开回
autoBtn?.click();
await new Promise(r => setTimeout(r, 100));
check('点一下关掉自动诊断', /自动诊断 关/.test(autoBtn.textContent || '') && window.localStorage.getItem('ykt_autodiag_v1') === '0', String(autoBtn.textContent));
autoBtn?.click();
await new Promise(r => setTimeout(r, 100));
check('再点一下开回来', /自动诊断 开/.test(autoBtn.textContent || '') && window.localStorage.getItem('ykt_autodiag_v1') === '1');

console.log(`\n面板平台交互：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
