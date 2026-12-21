#!/usr/bin/env node
// 多平台任务引擎：智慧职教 / 学习通的页面结构不可能在本机复现，
// 所以这里用 jsdom 按社区已在用的选择器造夹具，钉住「解析对、点中对、写进去、失败会说」。
// 真机走不走通另说，至少不能出现「解析错还报成功」这种假通过。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// 仓库里其它 jsdom 测试都走 CJS require + NODE_PATH，ESM 的 import 不认 NODE_PATH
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

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://mooc.icve.com.cn/study/index.html' });
const { window } = dom;
const { document } = window;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const logs = [];
const stubs = {
  Utils: { sleep: () => Promise.resolve() },
  panel: { log: m => logs.push(String(m)) },
  Config: { playbackRate: 2 },
  FontCrack: { decodeElement: () => ({ ok: false, why: '夹具里没有字体' }) },
  Solver: {
    buildTextPrompt: text => `PROMPT:${text}`,
    askAI: async () => '1. B\n2. A'
  },
  document,
  window,
  location: window.location
};

const build = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { SiteKit, SiteRules, MultiTask };`
);
const { SiteKit, SiteRules, MultiTask } = build(
  stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, document, window, window.location
);

// ---------- 智慧职教：作业页 ----------
document.body.innerHTML = `
  <div class="e-q-body">
    <div class="e-q-title">1. 下列哪个是运输方式？</div>
    <div class="e-choice-a"><span class="ErichText">A. 公路</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 快递</span></div>
    <div class="e-choice-a"><span class="ErichText">C. 仓储</span></div>
  </div>
  <div class="e-q-body">
    <div class="e-q-title">2. 报关需要什么？</div>
    <div class="e-choice-a"><span class="ErichText">A. 身份证</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 报关单</span></div>
  </div>
  <button id="submitHomeWork">提交</button>
  <div class="btnArea"><a class="ok">确定</a></div>
`;
const icveQs = MultiTask.readQuestions(document, SiteRules.icve);
ok('智慧职教读到 2 道题', icveQs.length === 2, String(icveQs.length));
ok('智慧职教题干取到标题而不是整块', icveQs[0].stem.includes('运输方式') && !icveQs[0].stem.includes('公路'), icveQs[0].stem);
ok('智慧职教读到 3 个选项', icveQs[0].options.length === 3, String(icveQs[0].options.length));
ok('智慧职教选项文本干净', icveQs[0].options[1].text === 'B. 快递', icveQs[0].options[1].text);

const fill = MultiTask.fillChoice(icveQs[0], 'B');
ok('选 B 点中的是第二个选项', fill.ok === true, JSON.stringify(fill));
ok('点错字母会被挡下', MultiTask.fillChoice(icveQs[0], 'F').ok === false);
ok('字母非法也挡下', MultiTask.fillChoice(icveQs[0], 'Z').ok === false);

// ---------- 智慧职教：目录 ----------
document.body.innerHTML = `
  <ul>
    <li class="finished"><a href="/study/courseLearn/resourcesStudy.html?cellId=1">第 1 节 视频</a></li>
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=2">第 2 节 视频</a></li>
    <li><a href="javascript:void(0)">展开</a></li>
  </ul>
`;
const icveItems = MultiTask.scan(document, SiteRules.icve);
ok('智慧职教目录只收真链接', icveItems.length === 2, String(icveItems.length));
ok('智慧职教认得出已完成的那一节', icveItems[0].done === true && icveItems[1].done === false);

// ---------- 学习通：作业页 ----------
document.body.innerHTML = `
  <div class="TiMu">
    <div class="Zy_TItle"><span class="font-cxsecret">悢悢悢悢</span> 这题问什么？</div>
    <ul>
      <li class="answerBg"><span>A. 甲</span></li>
      <li class="answerBg"><span>B. 乙</span></li>
    </ul>
  </div>
  <a id="tempsave">提交</a>
  <div class="layui-layer-btn0">确定</div>
`;
const cxQs = MultiTask.readQuestions(document, SiteRules.chaoxing);
ok('学习通读到 1 道题', cxQs.length === 1, String(cxQs.length));
ok('学习通读到 2 个选项', cxQs[0].options.length === 2);
ok('字体没解开时标 decoded=false', cxQs[0].decoded === false);
ok('字体没解开也不猜字，保留原文', cxQs[0].stem.includes('这题问什么'));
ok('学习通认得出完成态标记', SiteRules.chaoxing.taskDone.includes('finish'));

// ---------- 学习通：任务点完成态 ----------
document.body.innerHTML = `
  <div class="chapter_item">
    <a href="/knowledge/cards?chapterId=1"><span class="ans-job-icon finish"></span>1.1 视频</a>
  </div>
  <div class="chapter_item">
    <a href="/knowledge/cards?chapterId=2"><span class="ans-job-icon"></span>1.2 视频</a>
  </div>
`;
const cxItems = MultiTask.scan(document, SiteRules.chaoxing);
ok('学习通目录读到 2 节', cxItems.length === 2, String(cxItems.length));
ok('学习通第一节认成已完成', cxItems[0].done === true, JSON.stringify(cxItems.map(i => i.done)));
ok('学习通第二节认成未完成', cxItems[1].done === false);

// ---------- 富文本（UEditor 在 iframe 里） ----------
document.body.innerHTML = '<iframe id="ueditor_0"></iframe>';
const frame = document.getElementById('ueditor_0');
frame.contentDocument.body.innerHTML = '<body class="view"></body>';
const rich = MultiTask.fillRichText(document, SiteRules.icve, '这是一段简答题答案');
ok('富文本写进 iframe 并回读成功', rich.ok === true, JSON.stringify(rich));
ok('写进去的内容确实在 iframe 里', frame.contentDocument.body.innerText.includes('简答题'));

// ---------- 提交 ----------
document.body.innerHTML = '<div id="nothing"></div>';
ok('没有提交按钮时明说没找到', (await MultiTask.submit(document, SiteRules.icve)).ok === false);
document.body.innerHTML = '<button id="submitHomeWork">提交</button><div class="btnArea"><a class="ok">确定</a></div>';
const submitted = await MultiTask.submit(document, SiteRules.icve);
ok('有按钮+确认框时提交并确认', submitted.ok === true && submitted.confirmed === true, JSON.stringify(submitted));

// ---------- 整页答题 ----------
document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1. 第一题</div>
    <div class="e-choice-a"><span class="ErichText">A. 甲</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 乙</span></div></div>
  <div class="e-q-body"><div class="e-q-title">2. 第二题</div>
    <div class="e-choice-a"><span class="ErichText">A. 甲</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 乙</span></div></div>
`;
const answered = await MultiTask.answerPage('icve', document, {});
ok('整页答题按模型给的字母填了 2 题', answered.ok === true && answered.filled === 2, JSON.stringify(answered));
ok('答题过程留了日志', logs.some(line => /本页读到 2 道题/.test(line)));

const buildBad = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
);
const bad = buildBad(
  stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => '我觉得选B吧' },
  document, window, window.location
).MultiTask;
const badResult = await bad.answerPage('icve', document, {});
ok('模型回复不合格式时明确失败，不假装填过', badResult.ok === false && /格式/.test(badResult.error), JSON.stringify(badResult));

// ---------- 加密字体没解开：不猜 ----------
let aiCalls = 0;
const noFontTask = (() => {
  const b = new Function(
    'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
    `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
  );
  return b(stubs.Utils, stubs.panel, stubs.Config,
    { decodeElement: () => ({ ok: false, why: '字形名被擦，解不出' }) },
    { buildTextPrompt: t => t, askAI: async () => { aiCalls++; return '1. A'; } },
    document, window, window.location).MultiTask;
})();
document.body.innerHTML = `
  <div class="TiMu"><div class="Zy_TItle"><span class="font-cxsecret">&#xe001;&#xe002;&#xe003;</span></div>
    <div class="answerBg"><span class="num_option">A. &#xe004;</span></div>
    <div class="answerBg"><span class="num_option">B. &#xe005;</span></div></div>`;
const noFont = await noFontTask.answerPage('chaoxing', document, {});
ok('加密字体解不开时整页拒绝作答', noFont.ok === false && /人工作答/.test(noFont.error), JSON.stringify(noFont));
ok('解不开就一次模型都不问，不白烧额度', aiCalls === 0, String(aiCalls));
ok('日志里说清是字体没解开', logs.some(line => /加密字体没解开/.test(line)));

// ---------- 停止 ----------
// 用户在等视频时点[停止]，必须当场退出，不能把按钮卡在「运行中」等到 90 分钟。
MultiTask.stop();
const stoppedRun = await MultiTask.run('icve', {});
ok('点了停止后不会再开始跑', stoppedRun.ok === false && /已停止/.test(stoppedRun.error), JSON.stringify(stoppedRun));
document.body.innerHTML = '<video></video>';
const stoppedVideo = await MultiTask.playNativeVideo(window, document, { rate: 2 });
ok('等视频时点停止，2 秒内退出', stoppedVideo.ok === false && /已停止/.test(stoppedVideo.error), JSON.stringify(stoppedVideo));
MultiTask.reset();
ok('复位后可以再跑一次', MultiTask.aborted === false);

// ---------- 目录推进：跳到下一节 ----------
// 用可写 location 再造一份，钉住「跳对地址、记住意图、同一节不原地打转」。
const navLoc = { href: 'https://mooc.icve.com.cn/study/courseLearn/resourcesStudy.html?cellId=1', pathname: '/study/courseLearn/resourcesStudy.html', search: '?cellId=1' };
const navBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
);
const navTask = navBuild(
  stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, document, window, navLoc
).MultiTask;

document.body.innerHTML = `
  <ul>
    <li><a href="https://mooc.icve.com.cn/study/courseLearn/resourcesStudy.html?cellId=1">第一节</a><i class="finished"></i></li>
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=2">第二节</a><i></i></li>
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=3">第三节<span class="pct">100%</span></a><i></i></li>
  </ul>`;
const items = navTask.scan(document, SiteRules.icve);
ok('目录里挑下一节时跳过已完成的', navTask.pickNext(items).href === '/study/courseLearn/resourcesStudy.html?cellId=2', JSON.stringify(items.map(i => [i.href, i.done])));
const navRun = await navTask.run('icve', { advance: true, submit: false });
ok('还有没做完的节就跳过去', /跳到下一节/.test(navRun.summary), navRun.summary);
ok('相对地址算成绝对地址再跳', navLoc.href === 'https://mooc.icve.com.cn/study/courseLearn/resourcesStudy.html?cellId=2', navLoc.href);
ok('跳之前先把「接着跑」记下来', Boolean(navTask.readResume('icve')), '没有记录');
ok('别的平台不会误吃这条记录', navTask.readResume('chaoxing') === null);

document.body.innerHTML = `
  <ul><li><a href="https://mooc.icve.com.cn/study/courseLearn/resourcesStudy.html?cellId=2">第二节</a><i></i></li></ul>`;
navLoc.href = 'https://mooc.icve.com.cn/study/courseLearn/resourcesStudy.html?cellId=2';
const spin = await navTask.run('icve', { advance: true, submit: false });
ok('下一节就是本页时不跳，避免原地打转', /原地打转/.test(spin.summary), spin.summary);
ok('不跳就把记录清掉', navTask.readResume('icve') === null);

// ---------- 自检：只说看到了什么 ----------
document.body.innerHTML = `
  <div class="jwplayer" id="player1"></div>
  <ul><li><a href="/study/courseLearn/resourcesStudy.html?cellId=1">第一节</a><i class="finished"></i></li>
      <li><a href="/study/courseLearn/resourcesStudy.html?cellId=2">第二节</a><i></i></li></ul>`;
const noApi = navTask.inspect('icve');
ok('自检看得出播放器是 jwplayer', /播放器 jwplayer/.test(noApi), noApi);
ok('jwplayer 实例没起来时如实说', /实例还没就绪/.test(noApi), noApi);
ok('自检报目录节数与未完成数', /目录 2 节，未完成 1 节/.test(noApi), noApi);
document.body.innerHTML = '<div>空白页</div>';
const empty = navTask.inspect('icve');
ok('空白页三个环节都说没有，而不是硬报成功',
  /本页没有播放器/.test(empty) && /本页没有题目/.test(empty) && /本页没有目录/.test(empty), empty);
ok('自检不认识的平台直接说不知道', /未知平台/.test(navTask.inspect('nope')));

// ---------- 脚本侧接线 ----------
ok('两个平台都注册了答题钩子',
  /fillChoice\(question, letter\)/.test(src) && (src.match(/fillChoice\(question, letter\)/g) || []).length >= 2);
ok('新平台点开始按钮会跑任务引擎', /MultiTask\.run\(platform\.id/.test(src));
ok('跑完能复位，按钮点得动第二次', /finishRun\(\)/.test(src));
ok('学习通题干带 font-cxsecret 时会先解字体', /FontCrack\.decodeElement\(masked/.test(src));
ok('新平台的[停止]真的能停', /panel\.setStopHandler\(\(\) => \{\s*MultiTask\.stop\(\)/.test(src));
ok('新平台到页会自动接着上一节跑', /MultiTask\.readResume\(platform\.id\)/.test(src));
ok('面板一打开就自检一行', /panel\.log\(`🔎 自检：\$\{MultiTask\.inspect\(platform\.id\)\}`\)/.test(src));

console.log(`\n多平台引擎：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
