#!/usr/bin/env node
// 面板冒烟测试：在 jsdom 里真实加载脚本，验证面板能挂载、首次引导会弹、自检能跑。
// 依赖：npm i jsdom（可用 NODE_PATH 指向已安装的 node_modules）。
// 用法：node tools/smoke-panel.mjs [path-to-yuketang.user.js]
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'https://www.yuketang.cn/ai-workspace/lms-graph/32219006/exercise/90489333?node_id=1',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;

// 测试专用：把 closed shadow 改成 open，否则外部无法断言面板内部结构。
const origAttach = window.Element.prototype.attachShadow;
window.Element.prototype.attachShadow = function (init) {
  return origAttach.call(this, { ...init, mode: 'open' });
};

// 页面依赖与油猴 API 桩
window.GM_xmlhttpRequest = () => {};
window.html2canvas = async () => ({ width: 1, height: 1, toDataURL: () => 'data:image/png;base64,AA==' });
window.Tesseract = { createWorker: () => ({}), recognize: async () => ({ data: { text: '' } }) };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.confirm = () => true;
// jsdom 没有 scrollIntoView，校验失败时会调用它
window.Element.prototype.scrollIntoView = function () {};

const errors = [];
window.addEventListener('error', e => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', e => errors.push(String(e.reason?.message || e.reason)));

window.eval(src);

const sleep = ms => new Promise(r => setTimeout(r, ms));
await sleep(2500);

const host = [...window.document.body.children].find(el => /^yt-/.test(el.tagName.toLowerCase()));
const fail = msg => { console.error('❌ ' + msg); process.exitCode = 1; };
if (!host) { fail('面板宿主未挂载'); }
else {
  const root = host.shadowRoot;
  if (!root) fail('shadowRoot 不可见（测试桩未生效）');
  else {
    const q = sel => root.querySelector(sel);
    const brand = q('#brand-sub');
    if (!brand || !/v\d+\.\d+\.\d+/.test(brand.textContent)) fail(`版本号未渲染：${brand?.textContent}`);
    else console.log('✅ 版本号渲染：' + brand.textContent);

    const guide = q('#guide');
    if (!guide || !guide.classList.contains('open')) fail('首次引导未自动弹出');
    else console.log('✅ 首次引导已弹出');

    q('#guide-close').click();
    if (guide.classList.contains('open')) fail('教程弹层无法关闭');
    else console.log('✅ 教程可关闭');

    q('#btn-doctor').click();
    const doctor = q('#doctor');
    const items = root.querySelectorAll('#doctor-list .check-item');
    if (!doctor.classList.contains('open')) fail('自检弹层未打开');
    else if (items.length < 8) fail(`自检项过少：${items.length}`);
    else console.log(`✅ 自检渲染 ${items.length} 项：${q('#doctor-summary').textContent}`);

    const bad = [...items].filter(li => li.classList.contains('bad')).map(li => li.querySelector('.t').textContent);
    if (!bad.includes('API Key')) fail('未配置 Key 时应报「API Key」为需修复');
    else console.log('✅ 未配置 Key 被正确判为需修复：' + bad.join(' / '));

    // 自检里的「打开设置」应能跳到 AI 页签
    q('#doctor-open-settings').click();
    const aiPane = q('#pane-ai');
    if (!q('#settings').classList.contains('open') || !aiPane.classList.contains('on')) fail('自检 → 打开设置 未跳到 AI 页签');
    else console.log('✅ 自检可一键跳到设置（AI 页签）');
    q('#close_settings').click();
    q('#doctor-close').click();

    // 分层模型：设置能落盘；没填强模型时保存必须被拦下
    const tiered = q('#exam_tiered');
    const strong = q('#exam_strong_model');
    if (!tiered || !strong) fail('设置里缺少分层模型控件');
    else {
      tiered.checked = true;
      strong.value = 'deepseek-reasoner';
      q('#save_settings').click();
      const saved = JSON.parse(window.localStorage.getItem('ykt_exam_conf') || '{}');
      if (saved.tieredModel !== true || saved.strongModel !== 'deepseek-reasoner') {
        fail('分层模型设置未保存：' + JSON.stringify(saved));
      } else console.log('✅ 分层模型设置已保存');

      strong.value = '';
      q('#save_settings').click();
      const after = JSON.parse(window.localStorage.getItem('ykt_exam_conf') || '{}');
      if (after.strongModel !== 'deepseek-reasoner') fail('未填强模型时不应覆盖已保存的配置');
      else console.log('✅ 未填强模型时保存被拦截');
      // 节奏档位：快速档必须落盘，重启后仍生效
      const pace = q('#stealth_pace');
      if (!pace) fail('设置里缺少节奏档位控件');
      else {
        // 上一段故意造了“分层开启但强模型为空”，校验会拦截保存；先关掉再测节奏档位
        tiered.checked = false;
        pace.value = 'fast';
        q('#save_settings').click();
        const stealth = JSON.parse(window.localStorage.getItem('ykt_stealth_conf') || '{}');
        if (stealth.pacePreset !== 'fast') fail('节奏档位未保存：' + JSON.stringify(stealth));
        else console.log('✅ 节奏档位 fast 已保存');
      }

      q('#close_settings').click();
    }
  }
}

if (errors.length) fail('运行期异常：\n' + errors.join('\n'));
else console.log('✅ 无运行期异常');
dom.window.close();

// ---------- 场景二：交卷后的结果页不应继续作答 ----------
const dom2 = new JSDOM(`<!doctype html><html><body>
  <div>大学英语课后作业2（Z2）</div>
  <div>已交卷</div>
  <div>试卷得分 76 / 100</div>
  <div>错题数 12 / 35　未作答 0 / 35</div>
  <div>32.单选题</div>
  <div>正确答案：A</div>
  <label><input type="radio" name="q32">acronyms</label>
</body></html>`, {
  url: 'https://examination.xuetangx.com/result/4800276?isFrom=2',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const w2 = dom2.window;
const orig2 = w2.Element.prototype.attachShadow;
w2.Element.prototype.attachShadow = function (init) { return orig2.call(this, { ...init, mode: 'open' }); };
let apiCalls = 0;
w2.GM_xmlhttpRequest = () => { apiCalls++; };
w2.html2canvas = async () => ({ width: 1, height: 1, toDataURL: () => 'data:image/png;base64,AA==' });
w2.Tesseract = { createWorker: () => ({}), recognize: async () => ({ data: { text: '' } }) };
w2.matchMedia = w2.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
w2.localStorage.setItem('ykt_feature_conf', JSON.stringify({ autoAI: true }));
w2.localStorage.setItem('ykt_ai_conf', JSON.stringify({ url: 'https://api.deepseek.com/chat/completions', key: 'sk-testtesttest', model: 'deepseek-flash' }));

const errors2 = [];
w2.addEventListener('error', e => errors2.push(String(e.message || e)));
w2.eval(src);
await sleep(2000);
const host2 = [...w2.document.body.children].find(el => /^yt-/.test(el.tagName.toLowerCase()));
if (!host2?.shadowRoot) fail('结果页场景：面板未挂载');
else {
  host2.shadowRoot.querySelector('#btn-start').click();
  await sleep(1200);
  const logText = host2.shadowRoot.querySelector('#info').textContent;
  if (!/结果\s*\/\s*阅卷页/.test(logText)) fail('结果页未给出停止说明，日志：' + logText.slice(-200));
  else console.log('✅ 结果页：已停止作答并说明原因');
  if (apiCalls > 0) fail(`结果页仍发起了 ${apiCalls} 次 API 请求`);
  else console.log('✅ 结果页：未发起任何 API 请求');
}
if (errors2.length) fail('结果页场景运行期异常：\n' + errors2.join('\n'));
dom2.window.close();
