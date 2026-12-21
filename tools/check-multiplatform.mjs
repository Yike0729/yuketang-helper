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
ok('答题过程留了日志', logs.some(line => /本页读到 2 道选择题/.test(line)));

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
let gateCalls = 0;
const noFontTask = (() => {
  const b = new Function(
    'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
    `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
  );
  return b(stubs.Utils, stubs.panel, stubs.Config,
    { decodeElement: () => ({ ok: false, why: '字形名被擦，解不出' }) },
    { buildTextPrompt: t => t, askAI: async () => { gateCalls++; return '1. A'; } },
    document, window, window.location).MultiTask;
})();
document.body.innerHTML = `
  <div class="TiMu"><div class="Zy_TItle"><span class="font-cxsecret">&#xe001;&#xe002;&#xe003;</span></div>
    <div class="answerBg"><span class="num_option">A. &#xe004;</span></div>
    <div class="answerBg"><span class="num_option">B. &#xe005;</span></div></div>`;
const noFont = await noFontTask.answerPage('chaoxing', document, {});
ok('加密字体解不开时整页拒绝作答', noFont.ok === false && /人工作答/.test(noFont.error), JSON.stringify(noFont));
ok('解不开就一次模型都不问，不白烧额度', gateCalls === 0, String(gateCalls));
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

// ---------- 学习通当前模板：答案要写进 #answer<qid> ----------
// 结构照真机：<div class="singleQuesId" data="123"><div class="TiMu">…<span class="num_option choice123" data="A">
// 提交与「还有未做完的」校验只读 #answer123.value，只点样式等于没答。
document.body.innerHTML = `
  <div class="singleQuesId" data="123"><div class="TiMu">
    <div class="Zy_TItle">1. 首都是哪座城市</div>
    <ul>
      <li><span class="num_option choice123" data="A">上海</span></li>
      <li><span class="num_option choice123" data="B">北京</span></li>
    </ul>
    <input type="hidden" id="answer123" value="">
    <input type="hidden" id="answertype123" value="0">
  </div></div>`;
const chaoxingRules = SiteRules.chaoxing;
const cq = navTask.readQuestions(document, chaoxingRules);
ok('学习通当前模板读到 1 道题 2 个选项', cq.length === 1 && cq[0].options.length === 2, JSON.stringify(cq.map(q => q.options.length)));
ok('题块里的隐藏答案域能定位到', Boolean(navTask.answerInput(cq[0].block)));
ok('不会把 answertype 当成答案域', navTask.answerInput(cq[0].block).id === 'answer123');
const pickB = navTask.fillChoice(cq[0], 'B');
ok('选 B 会把 B 写进隐藏域', pickB.ok === true && document.querySelector('#answer123').value === 'B', JSON.stringify(pickB));
ok('选中态落在 B 那一项上', /check_answer/.test(document.querySelectorAll('.num_option')[1].className)
  && !/check_answer/.test(document.querySelectorAll('.num_option')[0].className));
const pickAgain = navTask.fillChoice(cq[0], 'A');
ok('换选项时清掉旧的选中与旧值', document.querySelector('#answer123').value === 'A'
  && !/check_answer/.test(document.querySelectorAll('.num_option')[1].className), document.querySelector('#answer123').value);
ok('换选项算成功', pickAgain.ok === true);

// 写不进模型时必须如实失败，不能报「已填入」
const frozen = document.querySelector('#answer123');
Object.defineProperty(frozen, 'value', { get: () => '', set: () => {} });
const frozenRes = navTask.fillChoice(cq[0], 'B');
ok('隐藏域写不进去就报失败', frozenRes.ok === false && /隐藏域/.test(frozenRes.error), JSON.stringify(frozenRes));

// ---------- 学习通：UEditor 写入 ----------
document.body.innerHTML = '<textarea name="content"></textarea><iframe id="ueditor_0"></iframe>';
const ueCalls = [];
const ueWin = document.defaultView;
ueWin.UE = { getEditor: name => ({ setContent: html => { ueCalls.push([name, html]); }, getContent: () => '<p>' + '这是作答内容' + '</p>' }) };
const ueRes = navTask.fillRichText(document, SiteRules.chaoxing, '这是作答内容');
ok('有 UEditor 就走 UE 写，不硬改 iframe', ueRes.ok === true && ueRes.via === 'ueditor' && ueCalls.length === 1, JSON.stringify(ueRes));
ok('UE 收到的是 textarea 的 name', ueCalls[0] && ueCalls[0][0] === 'content');
delete ueWin.UE;

// ---------- 智慧职教：空课件与图文翻页 ----------
const jwWin = { jwplayer: () => ({
  getState: () => 'paused', getDuration: () => 0, setMute() {}, setPlaybackRate() {}, play() {}, on() {}
}) };
document.body.innerHTML = '<div class="jwplayer" id="p1"></div>';
const emptyJw = await navTask.playJwPlayer(jwWin, document, { rate: 2 });
ok('时长 0 的课件不等 90 分钟，直接说本节没视频', emptyJw.ok === false && /时长为 0/.test(emptyJw.error), JSON.stringify(emptyJw));

document.body.innerHTML = '<a class="MPreview-pageNext current">下一页</a>';
let pageClicks = 0;
document.querySelector('.MPreview-pageNext').addEventListener('click', ev => {
  pageClicks++;
  if (pageClicks >= 3) ev.target.className = 'MPreview-pageNext';
});
const docRes = await navTask.playDocPages(document, SiteRules.icve);
ok('图文课件一直翻到按钮掉 current', docRes.ok === true && docRes.pages === 3 && pageClicks === 3, JSON.stringify(docRes));
const noDoc = await navTask.playDocPages(document, SiteRules.icve);
ok('按钮已到末页时如实说不在可翻状态', noDoc.ok === false && /末页/.test(noDoc.error), JSON.stringify(noDoc));

// ---------- 提交闸门：有一题空着就不提交 ----------
document.body.innerHTML = `
  <div class="singleQuesId" data="1"><div class="TiMu">
    <div class="Zy_TItle">1. 第一题</div>
    <ul><li><span class="num_option choice1" data="A">甲</span></li>
        <li><span class="num_option choice1" data="B">乙</span></li></ul>
    <input type="hidden" id="answer1" value=""><input type="hidden" id="answertype1" value="0"></div></div>
  <div class="singleQuesId" data="2"><div class="TiMu">
    <div class="Zy_TItle">2. 第二题</div>
    <ul><li><span class="num_option choice2" data="A">丙</span></li>
        <li><span class="num_option choice2" data="B">丁</span></li></ul>
    <input type="hidden" id="answer2" value=""><input type="hidden" id="answertype2" value="0"></div></div>
  <a id="tempsave">暂时保存</a><div id="workpop"><a id="popok">提交</a></div>`;
// 第二题的隐藏域写不进去（真机上表现为「点了没反应」），闸门必须拦住提交
const blocked = document.querySelector('#answer2');
Object.defineProperty(blocked, 'value', { get: () => '', set: () => {} });
const gate = await navTask.answerPage('chaoxing', document, { submit: true });
ok('有题没填进模型时不提交', gate.ok === true && gate.submitted === false && gate.holes >= 1, JSON.stringify(gate));
ok('不提交时日志说清还有几题', logs.some(line => /没写进题目模型/.test(line)));

// 两题都写得进才提交
document.body.innerHTML = `
  <div class="singleQuesId" data="1"><div class="TiMu">
    <div class="Zy_TItle">1. 第一题</div>
    <ul><li><span class="num_option choice1" data="A">甲</span></li>
        <li><span class="num_option choice1" data="B">乙</span></li></ul>
    <input type="hidden" id="answer1" value=""><input type="hidden" id="answertype1" value="0"></div></div>
  <div class="singleQuesId" data="2"><div class="TiMu">
    <div class="Zy_TItle">2. 第二题</div>
    <ul><li><span class="num_option choice2" data="A">丙</span></li>
        <li><span class="num_option choice2" data="B">丁</span></li></ul>
    <input type="hidden" id="answer2" value=""><input type="hidden" id="answertype2" value="0"></div></div>
  <a id="tempsave">暂时保存</a><div id="workpop"><a id="popok">提交</a></div>`;
const gate2 = await navTask.answerPage('chaoxing', document, { submit: true });
ok('全填好后才真的点提交', gate2.submitted !== false && gate2.ok === true, JSON.stringify(gate2));

// ---------- 智慧职教考试页：另一套模板 + 多选题不猜 ----------
document.body.innerHTML = `
  <div class="q_content">
    <div class="divQuestionTitle">1、下列哪个是数据库（5 分）</div>
    <input type="hidden" name="quesId" value="q1">
    <input type="hidden" name="answertype" value="singlechoice">
    <div class="q_option"><input type="radio" value="A"><div class="_off">A．MySQL</div></div>
    <div class="q_option"><input type="radio" value="B"><div class="_off">B．Nginx</div></div>
  </div>
  <div class="q_content">
    <div class="divQuestionTitle">2、选出所有关系型数据库（5 分）</div>
    <input type="hidden" name="quesId" value="q2">
    <input type="hidden" name="answertype" value="multichoice">
    <div class="q_option"><input type="checkbox" value="A"><div class="_off">A．MySQL</div></div>
    <div class="q_option"><input type="checkbox" value="B"><div class="_off">B．Oracle</div></div>
  </div>
  <div class="q_content">
    <div class="divQuestionTitle">3、填空：MySQL 的端口是 ※~_~_~_~_※（5 分）</div>
    <input type="hidden" name="quesId" value="q3">
    <input type="hidden" name="answertype" value="fillblank">
    <span name="fillblankTitle">3、MySQL 的端口是 ※~_~_~_~_※</span>
  </div>`;
const examQs = navTask.readQuestions(document, SiteRules.icve);
ok('考试页模板读到 3 道题（含填空）', examQs.length === 3, JSON.stringify(examQs.map(q => q.stem.slice(0, 10))));
ok('单选题没被标成多选', examQs[0].multi === false);
ok('多选题被认出来', examQs[1].multi === true);
ok('填空空位换成下划线再交给模型', /____/.test(examQs[2].stem) && !/※/.test(examQs[2].stem), examQs[2].stem);
const examAns = await navTask.answerPage('icve', document, { submit: false });
ok('多选题不进模型、只答单选那一题', examAns.ok === true && examAns.filled === 1, JSON.stringify(examAns));
ok('日志里点名了多选题', logs.some(line => /多选题/.test(line)));
ok('填空/主观题也如实记一笔', logs.some(line => /填空/.test(line)));

// ---------- 学习通：以页面自己的 isUnFinishJob 为准 ----------
// 倍速上限按社区实测口径改过：学习通 2 倍及以下安全，>2 会被判「拖动进度」导致回退/清空
// （OCS cx.ts 在倍速设置处写着「2 倍速及以下安全」）；过去锁 1 倍是保守过头。
ok('学习通倍速上限是 2 倍', navTask.rateFor(SiteRules.chaoxing) === 2);
// 职教云相反：改 playbackRate 只改画面，站点按真实秒数记账（OCS zjy.ts：「职教云无法使用倍速」）
ok('智慧职教锁 1 倍速', navTask.rateFor(SiteRules.icve) === 1);
document.body.innerHTML = '<video></video>';
let jobCalls = 0;
window.isUnFinishJob = () => { jobCalls++; return jobCalls < 3; };
Object.defineProperty(document.querySelector('video'), 'paused', { get: () => false });
Object.defineProperty(document.querySelector('video'), 'currentTime', { get: () => 5 });
Object.defineProperty(document.querySelector('video'), 'duration', { get: () => 100 });
const jobRes = await navTask.playNativeVideo(window, document, { rate: 1 });
ok('页面说没完成就继续等，页面认账才算完', jobRes.ok === true && jobRes.byJobGate === true && jobCalls >= 3, JSON.stringify(jobRes));
delete window.isUnFinishJob;

// ---------- 智慧职教 v2 课程首页：模块折叠列表 ----------
const v2Loc = { href: 'https://zjy2.icve.com.cn/study/v2/coursePreview/spoccourseIndex?courseId=9', pathname: '/study/v2/coursePreview/spoccourseIndex', search: '?courseId=9' };
const v2Task = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, document, window, v2Loc).MultiTask;

document.body.innerHTML = `
  <div class="catalogList">
    <div class="el-collapse-item" id="m1">
      <div class="el-collapse-item__header">模块二 新技术新视野<span>已学: 100%</span></div>
    </div>
    <div class="el-collapse-item" id="m2">
      <div class="el-collapse-item__header">模块三 WPS操作之WPS表格<span>已学: 24.08%</span></div>
    </div>
    <div class="el-collapse-item" id="m3">
      <div class="el-collapse-item__header">模块三 WPS操作之WPS演示<span>已学: 25%</span></div>
    </div>
  </div>`;
const mods = v2Task.v2Modules(document);
ok('v2 首页认出 3 个模块', mods.length === 3, JSON.stringify(mods.map(m => m.title)));
ok('模块进度读得出来', mods[1].percent === 24.08 && mods[0].percent === 100, JSON.stringify(mods.map(m => m.percent)));
ok('标题不含「已学」尾巴', mods[1].title === '模块三 WPS操作之WPS表格', mods[1].title);

// 展开后渲染出课件链接（真机是展开才发请求再渲染）
document.querySelector('#m2 .el-collapse-item__header').addEventListener('click', ev => {
  const box = ev.target.closest('.el-collapse-item');
  box.className += ' is-active';
  box.innerHTML += '<div class="el-collapse-item__content"><ul>'
    + '<li><a href="/study/courseLearn/resourcesStudy.html?cellId=901">WPS 表格基础</a><span>已学: 100%</span></li>'
    + '<li><a href="/study/courseLearn/resourcesStudy.html?cellId=902">WPS 表格进阶</a><span>已学: 0%</span></li>'
    + '</ul></div>';
});
const entered = await v2Task.enterV2Course(document);
ok('先点没学完的模块再进去', entered.ok === true && entered.module === '模块三 WPS操作之WPS表格', JSON.stringify(entered));
ok('进的是该模块第一个没学完的节', /cellId=902/.test(v2Loc.href), v2Loc.href);
ok('跳转地址算成绝对地址', v2Loc.href.startsWith('https://zjy2.icve.com.cn/'), v2Loc.href);

// 展开后没有链接：报出来 + 带骨架，不盲点
document.body.innerHTML = `
  <div class="el-collapse-item is-active">
    <div class="el-collapse-item__header">模块四 OFFICE之电子表格<span>已学: 0%</span></div>
    <div class="el-collapse-item__content"><div class="cellRow">打开</div></div>
  </div>`;
const noLink = await v2Task.enterV2Course(document);
ok('展开后没链接就如实失败', noLink.ok === false && /没找到课件链接/.test(noLink.error), JSON.stringify(noLink));
ok('失败时带上页面骨架', /cellRow/.test(noLink.error), noLink.error);

document.body.innerHTML = '<div class="whatever">一片空白</div>';
const noMods = await v2Task.enterV2Course(document);
ok('连模块都没认出来也带上骨架', noMods.ok === false && /没认出模块列表/.test(noMods.error), JSON.stringify(noMods));

// 自检把模块数报出来
document.body.innerHTML = `
  <div class="el-collapse-item"><div class="el-collapse-item__header">模块五 WINDOWS<span>已学: 100%</span></div></div>
  <div class="el-collapse-item"><div class="el-collapse-item__header">模块六 网络<span>已学: 12%</span></div></div>`;
const insp = v2Task.inspect('icve');
ok('自检报模块数与未学完数', /模块 2 个，未学完 1 个/.test(insp), insp);
ok('自检点名下一个要学的模块', /下一个「模块六 网络」 12%/.test(insp), insp);

// ---------- 脚本侧接线 ----------
ok('两个平台都注册了答题钩子',
  /fillChoice\(question, letter\)/.test(src) && (src.match(/fillChoice\(question, letter\)/g) || []).length >= 2);
ok('新平台点开始按钮会跑任务引擎', /MultiTask\.run\(platform\.id/.test(src));
ok('跑完能复位，按钮点得动第二次', /finishRun\(\)/.test(src));
ok('学习通题干带 font-cxsecret 时会先解字体', /FontCrack\.decodeElement\(masked/.test(src));
ok('新平台的[停止]真的能停', /panel\.setStopHandler\(\(\) => \{\s*MultiTask\.stop\(\)/.test(src));
ok('新平台到页会自动接着上一节跑', /MultiTask\.readResume\(platform\.id\)/.test(src));
ok('面板一打开就自检一行（并说明这是哪类页面）',
  /panel\.log\(`🔎 自检：\$\{MultiTask\.inspect\(platform\.id,\s*info && info\.kind\)\}`\)/.test(src));

// ---------- 页面分派：作业页不戳播放器，v2 首页先展开 ----------
const platformStub = {
  current: () => ({ id: 'icve', label: '智慧职教', detectPage: () => ({ kind: pageKind, label: pageKind }) })
};
let pageKind = 'work-exam';
const platformUtilStub = { loc: () => ({ path: '/study/v2/coursePreview/spoccourseIndex' }) };
const dispatchTask = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, document, window, window.location, platformStub, platformUtilStub).MultiTask;

document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1. 运输方式？</div>
    <div class="e-choice-a"><span class="ErichText">A. 公路</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 快递</span></div>
  </div>`;
const examRun = await dispatchTask.run('icve', { submit: false });
ok('作业页直接作答，不去播视频', examRun.total === 1 && examRun.filled === 1, JSON.stringify(examRun));

pageKind = 'v2-course-home';
document.body.innerHTML = `
  <div class="el-collapse-item is-active"><div class="el-collapse-item__header">模块一 起步<span>已学: 0%</span></div>
    <div class="el-collapse-item__content"><ul><li><a href="/study/courseLearn/resourcesStudy.html?cellId=1">第一节</a></li></ul></div>
  </div>`;
const homeRun = await dispatchTask.run('icve', { submit: true });
ok('v2 首页先展开进节，不当成空页面', homeRun.entered === true && /进入「模块一 起步」/.test(homeRun.summary), JSON.stringify(homeRun));

// ---------- 目录跨 iframe ----------
pageKind = 'course-learn';
document.body.innerHTML = `
  <ul class="catalog_points">
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=11">第 1 节</a><span aria-label="已完成">✓</span></li>
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=12">第 2 节</a></li>
  </ul>
  <iframe></iframe>`;
const innerDoc = document.querySelector('iframe').contentDocument;
innerDoc.body.innerHTML = `
  <ul class="catalog_points">
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=11">第 1 节（重复）</a></li>
    <li><a href="/study/courseLearn/resourcesStudy.html?cellId=13">第 3 节</a></li>
  </ul>`;
const scanned = dispatchTask.scan(document, SiteRules.icve);
ok('目录跨 iframe 也能扫到', scanned.length === 3, JSON.stringify(scanned.map(x => x.name)));
ok('两层扫到同一个 href 只算一次', scanned.filter(x => /cellId=11/.test(x.href)).length === 1, JSON.stringify(scanned.map(x => x.href)));
ok('iframe 里的那节也被列出来', scanned.some(x => /cellId=13/.test(x.href)), JSON.stringify(scanned.map(x => x.href)));
ok('aria-label 写已完成就认完成', scanned.find(x => /cellId=11/.test(x.href)).done === true);
ok('没标的仍算未完成', scanned.find(x => /cellId=13/.test(x.href)).done === false);

// ---------- 视频在 iframe 里 ----------
document.body.innerHTML = '<div id="wrap"></div><iframe></iframe>';
const vDoc = document.querySelector('iframe').contentDocument;
vDoc.body.innerHTML = '<video id="video_html5_api"></video>';
const vEl = vDoc.querySelector('video');
let playedTimes = 0;
Object.defineProperty(vEl, 'play', { value: () => { playedTimes++; return Promise.resolve(); } });
Object.defineProperty(vEl, 'paused', { value: false, configurable: true });
Object.defineProperty(vEl, 'duration', { value: 1, configurable: true });
Object.defineProperty(vEl, 'currentTime', { value: 1, configurable: true });
Object.defineProperty(vEl, 'ended', { value: true, configurable: true });
const vRes = await dispatchTask.playNativeVideo(window, document, { rate: 2 });
ok('iframe 里的 <video> 也能接管', vRes.ok === true && playedTimes > 0, JSON.stringify(vRes));

// ---------- 每页该干什么 ----------
ok('v2 首页的按钮是「进入第一节」', dispatchTask.plan('icve', { kind: 'v2-course-home' }).action === '进入第一节');
ok('作业页的按钮是「开始作答」', dispatchTask.plan('icve', { kind: 'work-exam' }).action === '开始作答');
ok('考试页给提醒色', dispatchTask.plan('chaoxing', { kind: 'exam' }).tone === 'warn');
ok('认不出的页面不吹能刷', dispatchTask.plan('chaoxing', { kind: 'other' }).tone === 'warn');

// 视频在 iframe 里、完成判定挂在顶层 window：学习通就是这么写的
document.body.innerHTML = '<iframe></iframe>';
const gDoc = document.querySelector('iframe').contentDocument;
gDoc.body.innerHTML = '<video id="video_html5_api"></video>';
const gEl = gDoc.querySelector('video');
Object.defineProperty(gEl, 'play', { value: () => Promise.resolve() });
Object.defineProperty(gEl, 'paused', { value: false, configurable: true });
Object.defineProperty(gEl, 'duration', { value: 10, configurable: true });
Object.defineProperty(gEl, 'currentTime', { value: 1, configurable: true });
Object.defineProperty(gEl, 'ended', { value: false, configurable: true });
window.isUnFinishJob = () => false;
const gateRes = await dispatchTask.playNativeVideo(window, document, { rate: 1 });
delete window.isUnFinishJob;
ok('顶层 isUnFinishJob 也当成完成判定', gateRes.ok === true && gateRes.byJobGate === true, JSON.stringify(gateRes));

// 面板换肤：两个分支都要接上 setSite，否则在职教云页面还写着「雨课堂助手」
ok('两个平台分支都调了面板换肤', (src.match(/panel\.setSite\(/g) || []).length >= 2);
ok('换肤会连主按钮文案一起换', /idleStartLabel = `▶ \$\{action\}`/.test(src));

// ---------- 尊重设置里的「AI 自动作答」开关 ----------
let autoCalls = 0;
const gateBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location', 'Store',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => { autoCalls++; return '1. B'; } },
  document, window, window.location, { getFeatureConf: () => ({ autoAI: false }) }).MultiTask;

document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1. 运输方式？</div>
    <div class="e-choice-a"><span class="ErichText">A. 公路</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 快递</span></div>
  </div>`;
const offRes = await gateBuild.answerPage('icve', document, { submit: true });
ok('AI 关着就不代答', offRes.ok === false && /AI 自动作答没开/.test(offRes.error), JSON.stringify(offRes));
ok('AI 关着时一次请求都不发', autoCalls === 0, String(autoCalls));

const onBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location', 'Store',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => { autoCalls++; return '1. B'; } },
  document, window, window.location, { getFeatureConf: () => ({ autoAI: true }) }).MultiTask;
const onRes = await onBuild.answerPage('icve', document, { submit: false });
ok('AI 开着才发请求并填题', onRes.filled === 1 && autoCalls === 1, JSON.stringify({ onRes, autoCalls }));

// ---------- 填空 / 主观题：写进题块自己的编辑器 ----------
document.body.innerHTML = `
  <div class="e-q-body">
    <div class="e-q-title">1. 报关需要提交什么单据？</div>
    <iframe id="ueditor_0"></iframe>
  </div>
  <div class="e-q-body">
    <div class="e-q-title">2. 运输方式有哪几种？</div>
  </div>`;
const ueDoc = document.querySelector('iframe#ueditor_0').contentDocument;
ueDoc.body.setAttribute('contenteditable', 'true');
const subjBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => '1. 报关单、发票、装箱单' }, document, window, window.location).MultiTask;
const blanks = subjBuild.readQuestions(document, SiteRules.icve);
ok('填空/主观题被单独识别', blanks.length === 2 && blanks.every(q => q.kind === 'blank'), JSON.stringify(blanks.map(q => q.kind)));
const subjRes = await subjBuild.fillBlanks(blanks, SiteRules.icve, document);
ok('有编辑器的题写进去了', subjRes.filled === 1, JSON.stringify(subjRes));
ok('没编辑器的题算「留给人」而不是失败', subjRes.skipped === 1 && subjRes.failed === 0, JSON.stringify(subjRes));
ok('答案真的落进 iframe 里', /报关单/.test(ueDoc.body.textContent), ueDoc.body.textContent);

// 只填空、没有选择题的页面：不再一句「填不了」甩手
const onlyBlank = await subjBuild.answerPage('icve', document, { submit: true });
ok('只有主观题的页面也会去写，并拦下提交', onlyBlank.ok === true && onlyBlank.submitted === false && onlyBlank.subjOpen === 1, JSON.stringify(onlyBlank));

// ---------- 选择题答案缓存：问过的不再问 ----------
let cacheMap = {};
let modelCalls = 0;
const cacheBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location', 'Store',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => { modelCalls++; return '1. B'; } },
  document, window, window.location, {
    getFeatureConf: () => ({ autoAI: true }),
    hashAnswerKey: text => 'k' + String(text).length + ':' + String(text).slice(0, 12),
    getCachedAnswer: key => cacheMap[key] || '',
    setCachedAnswer: (key, value) => { cacheMap[key] = value; }
  }).MultiTask;

document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1. 运输方式？</div>
    <div class="e-choice-a"><span class="ErichText">A. 公路</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 快递</span></div>
  </div>`;
const firstPass = await cacheBuild.answerPage('icve', document, { submit: false });
ok('第一次问模型并写缓存', firstPass.filled === 1 && modelCalls === 1 && Object.keys(cacheMap).length === 1, JSON.stringify({ firstPass, modelCalls, cacheMap }));
document.body.innerHTML = `
  <div class="e-q-body"><div class="e-q-title">1. 运输方式？</div>
    <div class="e-choice-a"><span class="ErichText">A. 公路</span></div>
    <div class="e-choice-a"><span class="ErichText">B. 快递</span></div>
  </div>`;
const secondPass = await cacheBuild.answerPage('icve', document, { submit: false });
ok('同一页第二次不再问模型', secondPass.filled === 1 && modelCalls === 1, JSON.stringify({ secondPass, modelCalls }));

// ---------- 学习通那类「没有语义类」的图文翻页 ----------
const pageBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, document, window, window.location).MultiTask;

document.body.innerHTML = `
  <div class="viewer">第一页 AAA</div>
  <a class="nextPage" title="下一页">下一页</a>`;
let flips = 0;
document.querySelector('.nextPage').addEventListener('click', () => {
  flips++;
  if (flips <= 2) document.querySelector('.viewer').textContent = `第 ${flips + 1} 页 ${'BBB'.repeat(flips)}`;
});
const flipRes = await pageBuild.playDocPages(document, SiteRules.chaoxing);
ok('学习通式翻页：内容变了就继续，连着不变就停', flipRes.ok === true && flipRes.pages === 2, JSON.stringify({ flipRes, flips }));

document.body.innerHTML = `
  <div class="viewer">只有一页</div>
  <a class="nextPage" title="交卷">交卷</a>`;
const wrongBtn = await pageBuild.playDocPages(document, SiteRules.chaoxing);
ok('不像「下一页」的按钮不点', wrongBtn.ok === false && /不像/.test(String(wrongBtn.error || '')), JSON.stringify(wrongBtn));

// ---------- 多选题：给几个字母就勾几个 ----------
const multiBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => '1. A,C' }, document, window, window.location).MultiTask;

document.body.innerHTML = `
  <div class="q_content">
    <div class="divQuestionTitle">1、选出所有关系型数据库（5 分）</div>
    <input type="hidden" name="answertype" value="multichoice">
    <div class="q_option"><div class="_off">A．MySQL</div></div>
    <div class="q_option"><div class="_off">B．Nginx</div></div>
    <div class="q_option"><div class="_off">C．Oracle</div></div>
  </div>`;
[...document.querySelectorAll('.q_option')].forEach((opt, i) => {
  opt.addEventListener('click', () => opt.firstElementChild.classList.toggle('_on'));
});
// 站点用 _on 表示选中，这里让 fillMulti 认得出：把 _on 也算进选中态
const multiQs = multiBuild.readQuestions(document, SiteRules.icve);
ok('多选被认出来', multiQs.length === 1 && multiQs[0].multi === true, JSON.stringify(multiQs.map(q => q.multi)));
const multiFill = multiBuild.fillMulti(multiQs[0], 'A,C');
ok('勾上的项数对得上', multiFill.ok === true && multiFill.letters === 'A,C', JSON.stringify(multiFill));
const onCount = [...document.querySelectorAll('.q_option ._on')].length;
ok('真的勾了两项、且没多勾', onCount === 2, String(onCount));
const badLetter = multiBuild.fillMulti(multiQs[0], 'Z');
ok('越界字母直接拒绝', badLetter.ok === false && /不在选项范围/.test(String(badLetter.error || '')), JSON.stringify(badLetter));

// 填空题写不进去（这页没有作答框）：摘要要说「没提交」，不能报成已交
document.body.innerHTML = `
  <div class="q_content">
    <div class="divQuestionTitle">1、填空：MySQL 的端口是 ____（5 分）</div>
    <input type="hidden" name="answertype" value="fillblank">
    <span name="fillblankTitle">1、MySQL 的端口是 ____</span>
  </div>`;
const gapRun = await navTask.run('icve', { advance: false, submit: true });
ok('有题空着时摘要说清没提交', /空着没提交/.test(String(gapRun.summary || '')), JSON.stringify(gapRun));

// ---------- 考试页：填完也不自动交 ----------
const examLoc = { href: 'https://mooc.icve.com.cn/study/workExam/testWork/testWork.html?workId=7', pathname: '/study/workExam/testWork/testWork.html', search: '?workId=7' };
const examBuild = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteKit')}\n${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { MultiTask };`
);
const examLogs = [];
const examTask = examBuild(
  stubs.Utils, { log: line => examLogs.push(line), warn() {}, error() {} }, stubs.Config, stubs.FontCrack,
  { buildTextPrompt: t => t, askAI: async () => '1. A' }, document, window, examLoc,
  { current: () => ({ id: 'icve', detectPage: () => ({ kind: 'work-exam', label: '作业 / 考试作答页' }) }) },
  { loc: () => examLoc }
).MultiTask;
let submitClicked = 0;
document.body.innerHTML = `
  <div class="q_content">
    <div class="divQuestionTitle">1、下列哪个是数据库（5 分）</div>
    <input type="hidden" name="answertype" value="singlechoice">
    <div class="q_option"><input type="radio" value="A"><div class="_off">A．MySQL</div></div>
    <div class="q_option"><input type="radio" value="B"><div class="_off">B．Nginx</div></div>
  </div>
  <div class="btnArea"><a class="submit" id="submitHomeWork">交卷</a></div>`;
document.querySelector('#submitHomeWork').addEventListener('click', () => { submitClicked++; });
const examSubmitRun = await examTask.run('icve', { submit: true });
ok('考试页填完也不点交卷', submitClicked === 0, `${submitClicked} 次, ${JSON.stringify(examSubmitRun)}`);
ok('日志说明交卷要自己点', examLogs.some(line => /只填不交/.test(line)), JSON.stringify(examLogs));

// 同一套模板的作业页：按钮写「提交作业」，该点就点
document.body.innerHTML = `
  <div class="q_content">
    <div class="divQuestionTitle">1、下列哪个是数据库（5 分）</div>
    <input type="hidden" name="answertype" value="singlechoice">
    <div class="q_option"><input type="radio" value="A"><div class="_off">A．MySQL</div></div>
    <div class="q_option"><input type="radio" value="B"><div class="_off">B．Nginx</div></div>
  </div>
  <div class="btnArea"><a class="submit" id="submitHomeWork">提交作业</a></div>`;
let hwClicked = 0;
document.querySelector('#submitHomeWork').addEventListener('click', () => { hwClicked++; });
const hwSubmitRun = await examTask.run('icve', { submit: true });
ok('作业页（按钮写「提交作业」）照常提交', hwClicked >= 1 && /已提交/.test(String(hwSubmitRun.summary || '')), `${hwClicked} 次, ${JSON.stringify(hwSubmitRun)}`);

console.log(`\n多平台引擎：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
