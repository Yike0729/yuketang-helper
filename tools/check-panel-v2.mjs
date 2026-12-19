#!/usr/bin/env node
// 第二版面板：真实 Shadow DOM 中的视图、焦点、菜单、搜索和日志交互回归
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
  runScripts: 'dangerously', pretendToBeVisual: true
});
const { window } = dom;
const origAttach = window.Element.prototype.attachShadow;
window.Element.prototype.attachShadow = function (init) { return origAttach.call(this, { ...init, mode: 'open' }); };
window.GM_xmlhttpRequest = () => {};
window.GM_openInTab = () => {};
window.html2canvas = async () => ({ width: 1, height: 1, toDataURL: () => 'data:image/png;base64,AA==' });
window.Tesseract = { createWorker: () => ({}), recognize: async () => ({ data: { text: '' } }) };
window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
window.confirm = () => true;
window.Element.prototype.scrollIntoView = function () {};
const errors = [];
window.addEventListener('error', e => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', e => errors.push(String(e.reason?.message || e.reason)));
window.eval(src);
await new Promise(resolve => setTimeout(resolve, 2500));

let pass = 0, fail = 0;
const inView = el => { let n = el; while (n) { if (n.hidden) return false; n = n.parentElement; } return true; };
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};
const host = [...window.document.body.children].find(el => /^yt-/.test(el.tagName.toLowerCase()));
const root = host?.shadowRoot;
const q = selector => root?.querySelector(selector);
const tick = (ms = 20) => new Promise(r => setTimeout(r, ms));
const key = (el, value) => el.dispatchEvent(new window.KeyboardEvent('keydown', { key: value, bubbles: true, cancelable: true, composed: true }));

check('面板挂载', !!root);
const headerVer = (src.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1] || '';
const configVer = (src.match(/^\s*version:\s*'([^']+)'/m) || [])[1] || '';
check('版本是 4.20 正式版', /^4\.20\.\d+$/.test(headerVer) && !/-/.test(headerVer));
check('头部版本与 Config 一致', headerVer !== '' && headerVer === configVer);
check('主视图使用 tablist 语义', q('.view-switch')?.getAttribute('role') === 'tablist');
check('初始显示运行视图', q('#view-run-panel')?.hidden === false && q('#view-log-panel')?.hidden === true);

q('#view-logs')?.click();
check('日志面板真的可见（不嵌在被隐藏的父面板里）', inView(q('#view-log-panel')) && !inView(q('#view-run-panel')), `log=${inView(q('#view-log-panel'))} run=${inView(q('#view-run-panel'))}`);
check('点击切到日志视图', q('#view-log-panel')?.hidden === false && q('#view-run-panel')?.hidden === true);
check('标签 aria-selected 同步', q('#view-logs')?.getAttribute('aria-selected') === 'true' && q('#view-run')?.getAttribute('aria-selected') === 'false');
key(q('#view-logs'), 'ArrowLeft');
check('方向键切回运行且移动焦点', q('#view-run-panel')?.hidden === false && root.activeElement === q('#view-run'));
key(q('#view-run'), 'End');
check('End 到最后一个主标签', q('#view-log-panel')?.hidden === false && root.activeElement === q('#view-logs'));
q('#view-run')?.click();

q('#btn-setting').focus(); q('#btn-setting').click();
check('设置是对话框并管理焦点', q('#settings')?.classList.contains('open') && q('#settings')?.contains(root.activeElement));
const tabs = [...root.querySelectorAll('.tab')].map(t => t.dataset.tab);
check('设置七页签：上报独立成页、条款独占一页', tabs.join(',') === 'ai,play,exam,stealth,queue,data,legal', tabs.join(','));
check('条款页渲染三份文书', (() => {
  root.querySelector('.tab[data-tab="legal"]')?.click();
  const body = q('#legal-body');
  const text = body?.innerText || body?.textContent || '';
  return ['用户守则', '隐私协议', '免责协议'].every(name => text.includes(name)) && body.querySelectorAll('details.legal-doc').length === 3;
})());
check('条款页写清会外发的三类请求', (() => {
  const text = q('#legal-body')?.innerText || q('#legal-body')?.textContent || '';
  return text.includes('GitHub') && text.includes('AI 接口') && text.includes('飞书');
})());
check('打开条款页即写阅读回执', (() => {
  try { return localStorage.getItem('ykt_legal_ack_v1') !== null; } catch (_) { return true; }
})());
check('模型页不再混入上报与更新',
  !q('#pane-ai')?.contains(q('#report_hook')) && !q('#pane-ai')?.contains(q('#update_source')) && !q('#pane-ai')?.contains(q('#btn-check-update')));
root.querySelector('.tab[data-tab="data"]')?.click();
check('上报与更新页可切换且内容齐全',
  q('#pane-data')?.classList.contains('on') && !q('#pane-ai')?.classList.contains('on') &&
  q('#pane-data')?.contains(q('#report_hook')) && q('#pane-data')?.contains(q('#update_source')) && q('#pane-data')?.contains(q('#btn-check-update')));
root.querySelector('.tab[data-tab="ai"]')?.click();
const search = q('#settings-search');
search.value = '绝对不存在的设置项-xyz';
search.dispatchEvent(new window.Event('input', { bubbles: true }));
check('无匹配设置显示内联空态', q('#settings-empty')?.hidden === false);
q('#settings-clear-search')?.click();
check('空态按钮清空搜索', search.value === '' && q('#settings-empty')?.hidden === true);

search.value = 'webhook';
search.dispatchEvent(new window.Event('input', { bubbles: true }));
check('跨页签搜索能命中上报项',
  q('#pane-data')?.classList.contains('on') && q('#report_hook')?.closest('.item')?.hidden === false && q('#settings-empty')?.hidden === true);
q('#settings-clear-search')?.click();
check('清空后回到原页签', q('#pane-ai')?.classList.contains('on') && q('#pane-data')?.classList.contains('on') === false);
root.querySelector('.tab[data-tab="ai"]')?.click();

const aiUrl = q('#ai_url');
aiUrl.value = 'https://example.com/v1/chat/completions';
aiUrl.dispatchEvent(new window.Event('input', { bubbles: true }));
const aiKey = q('#ai_key');
aiKey.value = 'sk-1234567890abcdef';
aiKey.dispatchEvent(new window.Event('input', { bubbles: true }));
check('修改设置显示未保存状态', /未保存/.test(q('#settings-dirty')?.textContent || ''));
q('#save_settings')?.click();
await tick();
check('保存后清除未保存状态并关闭',
  !q('#settings')?.classList.contains('open') && q('#settings-dirty')?.hidden === true,
  `open=${q('#settings')?.classList.contains('open')} dirtyHidden=${q('#settings-dirty')?.hidden}`);

// 首次进入会弹操作指南并占据栈顶；按真实用户操作先关它，后面的 Esc 才落到设置层
if (q('#guide')?.classList.contains('open')) q('#guide-close')?.click();
await tick();
check('操作指南可关闭', q('#guide')?.classList.contains('open') === false, `guide=${q('#guide')?.classList.contains('open')}`);

q('#btn-setting').focus(); q('#btn-setting').click();
q('#question').focus(); q('#question').click();
check('可从设置上再打开关于弹层', q('#about')?.classList.contains('open') && q('#settings')?.classList.contains('open'));
key(root.activeElement, 'Escape');
check('第一次 Esc 只关闭最上层', !q('#about')?.classList.contains('open') && q('#settings')?.classList.contains('open'));
key(root.activeElement, 'Escape');
await tick();
check('第二次 Esc 关闭设置并恢复焦点',
  !q('#settings')?.classList.contains('open') && root.activeElement === q('#btn-setting'),
  `open=${q('#settings')?.classList.contains('open')} about=${q('#about')?.classList.contains('open')} focus=${root.activeElement?.id || root.activeElement?.tagName}`);

q('#btn-more').focus(); q('#btn-more').click();
check('更多菜单展开并聚焦首项', q('#menu')?.hidden === false && q('#menu')?.contains(root.activeElement));
check('更多菜单按用途分组', root.querySelectorAll('#menu .menu-label').length === 2 && /进度与数据/.test(q('#menu')?.textContent || '') && /排查与帮助/.test(q('#menu')?.textContent || ''));
key(q('#menu'), 'ArrowDown');
check('菜单方向键循环移动', root.activeElement?.id === 'btn-clear-answers');
key(root.activeElement, 'Escape');
await tick();
check('菜单 Esc 关闭并还原焦点',
  q('#menu')?.hidden === true && root.activeElement === q('#btn-more'),
  `hidden=${q('#menu')?.hidden} focus=${root.activeElement?.id || root.activeElement?.tagName}`);

check('未读角标初始隐藏', q('#log-unread')?.hidden === true);
check('错误写入时累加未读', /entry\.level === 'error'[\s\S]{0,160}ViewSwitch\.bump\(\)/.test(src));
check('日志视图内不再累加未读', /const bump = \(\) => \{\s*if \(state\.view === 'log'\) return;/.test(src));
q('#view-logs')?.click();
check('进入日志保持无未读', q('#log-unread')?.hidden === true);
const logSearch = q('#log-search');
logSearch.value = '绝对不存在的日志-xyz';
logSearch.dispatchEvent(new window.Event('input', { bubbles: true }));
check('日志无结果显示空态', q('#log-empty')?.hidden === false && q('#log-empty-title')?.textContent === '没有匹配的日志');
q('#log-clear')?.click();
await tick();
check('空态按钮清掉筛选并恢复列表',
  logSearch.value === '' && q('#log-empty')?.hidden === true && (q('#info')?.querySelectorAll('li:not(.empty)').length || 0) > 0,
  `q="${logSearch.value}" emptyHidden=${q('#log-empty')?.hidden} li=${q('#info')?.querySelectorAll('li:not(.empty)').length}`);
q('#btn-clear-logs')?.click();
await tick();
check('清空日志把计数归零',
  (q('#log-count')?.textContent || '').trim() === '0 条' && q('#log-empty')?.hidden === false,
  `count="${q('#log-count')?.textContent}" emptyHidden=${q('#log-empty')?.hidden}`);

check('开关有 switch 语义', q('#feature_auto_ai')?.getAttribute('role') === 'switch');
check('提供减少动态效果样式', /prefers-reduced-motion:\s*reduce/.test(src));
check('提供可见焦点样式', /:focus-visible/.test(src));
check('设置与关于有可访问名称', q('#settings')?.getAttribute('aria-modal') === 'true' && q('#about')?.getAttribute('aria-modal') === 'true');
q('#view-run')?.click();
if (q('#doctor')?.classList.contains('open')) q('#doctor-close')?.click();
q('#btn-guide-doctor')?.click();
check('待机指引可一键进环境自检', q('#doctor')?.classList.contains('open'));
q('#doctor-close')?.click();
await tick();
check('关于弹层不再声称「重构版」', !/重构版/.test(q('#about')?.textContent || ''));
check('更新说明与轻量清单一致', /version\.json/.test(src) && !/失败自动换 GitHub API/.test(src) && !/读远端脚本头部的 @version，不下载脚本/.test(src));

// macOS 窗口化：三枚控制点必须各自有真实动作，不能只是装饰
const traffic = q('.traffic');
check('顶栏有三枚窗口控制点', !!traffic && traffic.querySelectorAll('.tl').length === 3);
check('三点对应收起/折叠/加宽', q('.tl-close')?.id === 'minimality' && !!q('#btn-fold') && !!q('#btn-zoom'));
check('控制点带可访问名称', [...(traffic?.querySelectorAll('.tl') || [])].every(el => (el.getAttribute('aria-label') || '').length > 0));
q('#btn-fold')?.click();
await tick();
check('黄点折叠到标题栏', q('.dock')?.classList.contains('folded') && host.style.height === '58px');
q('#btn-fold')?.click();
await tick();
check('再点黄点还原高度', !q('.dock')?.classList.contains('folded') && host.style.height === '620px');
q('#btn-zoom')?.click();
await tick();
check('绿点把面板加宽', host.style.width === '600px');
q('#btn-zoom')?.click();
await tick();
check('绿点还原原宽度', host.style.width === '424px');
check('面板使用毛玻璃材质', /backdrop-filter:\s*blur/.test(src) && /@supports not \(\(backdrop-filter/.test(src));
check('强模型默认按纯文本处理', q('#exam_strong_vision') !== null && q('#exam_strong_vision').checked === false);
check('多模态负载会绕开纯文本强模型', /if \(overrides\.model && \(isImage \|\| audioAssets\.length > 0\)\)/.test(src) && /allowStrongVision = Store\.getExamConf\(\)\.strongVision === true/.test(src) && /overrides = \{ \.\.\.overrides, model: '' \}/.test(src));
check('图片能力只按 v4-pro 拦，flash 与 chat/reasoner 别名都放行', /strongTextOnly = \/v4-pro\/i\.test\(strongName\)/.test(src) && !/strongTextOnly = \/v4-pro\|deepseek-chat/.test(src) && /const imageBlocked = isImage && strongTextOnly/.test(src) && /const audioBlocked = audioAssets\.length > 0/.test(src));
check('音频按 wav/mp3 白名单过滤', /const audioCandidates = API_FORMAT === 'openai'/.test(src) && /const audioAssets = audioCandidates\.filter\(asset => \/\^\(wav\|mp3\)\$\/i\.test\(String\(asset\.format\)\)\)/.test(src));
check('纯文本模型关闭 OCR 时自动回落 OCR', /const model = String\(Store\.getAIConf\(\)\.model \|\| ''\)/.test(src) && /if \(\/v4-pro\/i\.test\(model\)\) \{/.test(src) && /return 'ocr';/.test(src));
check('chat/reasoner 不再被当纯文本拦住', !/if \(\/v4-pro\|deepseek-chat\|deepseek-reasoner\/i\.test\(model\)\)/.test(src));
check('带图被 400 拒绝时给出换模型 / 开 OCR 的指引', /visionHint/.test(src) && /不接受图片输入/.test(src));
check('推理档模型给足输出预算且不收紧普通模型', /const slowMaxTokens = 3072;/.test(src) && /\(slowModel \? \{ max_tokens: slowMaxTokens \} : \{\}\)/.test(src));
// 文案一致性：页面改了名，所有指向它的文字都得跟着改
check('设置页签为「AI 与答题」', [...(q('.tabs')?.querySelectorAll('.tab') || [])].some(t => t.textContent.trim() === 'AI 与答题'));
check('不再引用已废弃的「AI 与功能」页签名', !/AI 与功能/.test(src.split('\n').filter(l => !/^\s*version: '4\./.test(l)).join('\n')));
check('教程步骤指向正确的页签', /设置 → AI 与答题/.test(q('#guide')?.textContent || ''));
check('教程里举的纯文本模型是现行名', !/deepseek-chat/.test(q('#guide')?.textContent || '') && /deepseek-v4-pro/.test(q('#guide')?.textContent || ''));
check('关于页副标题由版本驱动', /aboutVer\.textContent = `Aurora Dock/.test(src) && !!q('#about-ver'));
check('更新说明写明分三轮与 8 秒', /三轮，单条最多等 8 秒/.test(src) && /CDN 兜底的结果会标注可能滞后一版/.test(src));
check('更新失败时也留手动下载入口', /\(r\.checked && r\.newer\) \|\| r\.fail/.test(src) && /手动下载/.test(src));
check('自动更新地址走镜像', /@updateURL\s+https:\/\/gh-proxy\.com\//.test(src));
check('讨论题目优先从页面标题取，并剥掉截止时间这类元信息', /getForumTopic\(composer\)/.test(src) && /h1, h2, h3, h4, \[role="heading"\]/.test(src) && /ForumText\.isMeta\(text\)/.test(src));
check('发言跑题时重新生成一次，仍跑题就不发', /ForumText\.offTopic\(answer, topic\)/.test(src) && /两次都没能对准题目/.test(src));
check('讨论区发帖默认先确认再发，不直接自动提交', /forumConfirm: saved\.forumConfirm \?\? true/.test(src) && /if \(Store\.getFeatureConf\(\)\.forumConfirm !== false\) \{/.test(src) && /await panel\.confirmForum\(topic, answer\)/.test(src));
check('确认条有发送与放弃两个出口，并有倒计时兜底', /id="forum_confirm_send"/.test(src) && /id="forum_confirm_drop"/.test(src) && /后自动放弃/.test(src));
check('确认超时按放弃处理并记入待办，不卡住整门课', /if \(!approved\) \{/.test(src) && /讨论发言未确认未发送/.test(src) && /return true;/.test(src));
check('无未捕获异常', errors.length === 0, errors.join(' | '));
console.log(`\n${pass}/${pass + fail} 通过`);
process.exit(fail ? 1 : 0);
