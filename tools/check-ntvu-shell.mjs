#!/usr/bin/env node
// 4.20.36 的契约测试：润尼尔实训平台（sysx.ntvu.edu.cn/ept）适配壳。
// 这一版只接识别 + 挂面板 + 取证，自动播放 / 记账都还没实现。本测试钉住：
// ①域名匹配命中本机、不误伤其他站；②SiteRules 占位规则存在；③页面识别判对列表页并带上 traineeId；
// ④plan 引导文案指向取证；⑤run 对 ntvu 直接短路返回「先取证」，不空转缺省步骤。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ① @match 已覆盖该域名
ok('@match 覆盖 ntvu.edu.cn', /@match\s+\*:\/\/\*\.ntvu\.edu\.cn\//.test(src));

// ② SiteRules.ntvu 占位规则
const rulesStart = src.indexOf('    ntvu: {');
ok('SiteRules.ntvu 规则块存在', rulesStart >= 0);
const rulesSlice = src.slice(rulesStart, src.indexOf('\n    }\n  };', rulesStart));
ok('SiteRules.ntvu 带站点中文名', /label: '实验室安全实训（润尼尔）'/.test(rulesSlice));
ok('SiteRules.ntvu videoHost 覆盖 ckplayer 弹层与原生 video', /videoHost:\s*'#fancybox-content video, \.ckplayer, video'/.test(rulesSlice));
ok('SiteRules.ntvu 题块选择器留空待取证', /question: ''/.test(rulesSlice));
ok('SiteRules.ntvu 提交按钮指向确认已学完', /submit: '\.contentComplete'/.test(rulesSlice));

// ③ PlatformAdapters 数组整体切片，eval 出适配器列表
const arrStart = src.indexOf('const PlatformAdapters = [');
const arrEnd = src.indexOf('\n  ];', arrStart);
ok('PlatformAdapters 数组存在', arrStart >= 0 && arrEnd > arrStart);
const PlatformUtil = {
  param(loc, name) {
    const pick = text => {
      const hit = String(text || '').match(new RegExp('[?&#]' + name + '=([^&#]*)'));
      return hit ? decodeURIComponent(hit[1]) : '';
    };
    return pick(loc.search) || pick(loc.hash) || pick(loc.href);
  }
};
const adapters = new Function('PlatformUtil', `${src.slice(arrStart, arrEnd + 5)}; return PlatformAdapters;`)(PlatformUtil);
const ntvu = adapters.find(a => a.id === 'ntvu');
ok('适配器表里有 ntvu', Boolean(ntvu));

if (ntvu) {
  ok('match 命中 sysx.ntvu.edu.cn', ntvu.match('sysx.ntvu.edu.cn', ''));
  ok('match 命中 *.ntvu.edu.cn 子域', ntvu.match('a.ntvu.edu.cn', ''));
  ok('match 不误伤 yuketang.cn', !ntvu.match('www.yuketang.cn', ''));
  ok('match 不误伤 icve.com.cn', !ntvu.match('zjy2.icve.com.cn', ''));
  ok('match 不误伤 chaoxing.com', !ntvu.match('mooc1-1.chaoxing.com', ''));

  const loc = { host: 'sysx.ntvu.edu.cn', path: '/ept/manage/learn/', href: 'https://sysx.ntvu.edu.cn/ept/manage/learn/?traineeId=17197', search: '?traineeId=17197' };
  const page = ntvu.detectPage(loc);
  ok('learn 路径判成 learn-list', page.kind === 'learn-list', page.kind);
  ok('识别文案是课程学习列表 / 资源页', /课程学习列表/.test(page.label), page.label);
  ok('带上 traineeId=17197', page.ids && page.ids.traineeId === '17197', JSON.stringify(page.ids));

  const other = ntvu.detectPage({ host: 'sysx.ntvu.edu.cn', path: '/ept/manage/other', href: '', search: '' });
  ok('非 learn 路径落到 other', other.kind === 'other', other.kind);

  // 站点开考后不跳 URL：答题态仍停在 notes 页，按 DOM 内容复核（有题单/片段/提交按钮才算答题态）
  const notesLoc = { host: 'sysx.ntvu.edu.cn', path: '/ept/manage/examcenter/notes?examineeId=6300', href: 'https://sysx.ntvu.edu.cn/ept/manage/examcenter/notes?examineeId=6300', search: '?examineeId=6300' };
  delete globalThis.document;
  ok('notes 路径无答题控件判须知页', ntvu.detectPage(notesLoc).kind === 'exam-notes', ntvu.detectPage(notesLoc).kind);
  const examDom = new JSDOM('<div class="examitem-panel"><div class="btn-toolbar"><button rel="165500" itemtype="SingleSelection">1</button></div></div><div class="exam-item"><div class="div-item" type="SingleSelection"></div></div><button class="btn-submit">提交答卷</button>');
  globalThis.document = examDom.window.document;
  ok('notes 路径有答题控件判答题页', ntvu.detectPage(notesLoc).kind === 'exam-paper', ntvu.detectPage(notesLoc).kind);
  delete globalThis.document;
}

// ④ plan 引导指向取证
const planStart = src.indexOf('plan(siteId, page) {');
const planEnd = src.indexOf('const picked =', planStart);
const planSlice = src.slice(planStart, planEnd);
ok('plan 表有 ntvu 条目', /ntvu: \{/.test(planSlice));
ok('learn-list 引导文案指向开始刷课并说明按秒记账', /开始刷课/.test(planSlice) && /停留秒|倍速无效/.test(planSlice));

// ⑤ 抽取 SiteRules / SiteKit / MultiTask / Ntvu，跑 ntvu 专用流程
const obj = name => {
  const s = src.indexOf(`  const ${name} = {`);
  if (s < 0) throw new Error('未找到模块 ' + name);
  const e = src.indexOf('\n  };\n', s);
  return src.slice(s, e + 4);
};
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://sysx.ntvu.edu.cn/ept/manage/learn/?traineeId=17197' });
const stubs = {
  Utils: { sleep: () => Promise.resolve() },
  panel: { log: () => {} },
  Config: { playbackRate: 2 },
  FontCrack: { decodeElement: () => ({ ok: false }) },
  Solver: { buildTextPrompt: t => t, askAI: async () => '' },
  Diagnostic: { note: () => true },
  AnswerParser: {
    parse(raw) {
      const m = String(raw || '').match(/正确答案：\s*([A-F]|对|错)/);
      if (!m) return null;
      const v = m[1];
      if (v === '对') return { kind: 'judge', truthy: true };
      if (v === '错') return { kind: 'judge', truthy: false };
      return { kind: 'letters', raw: v };
    },
    resolveJudgeIndex(texts, truthy) {
      const yes = texts.findIndex(t => /正确|对/.test(t));
      const no = texts.findIndex(t => /错误|错/.test(t));
      if (yes >= 0 && no >= 0 && yes !== no) return truthy ? yes : no;
      return truthy ? 0 : 1;
    },
    matchOptionIndex: () => -1,
    extractPickText: () => ''
  },
  SiteKit: {
    click: () => true,
    text: el => el ? String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '',
    until: async () => true,
    visible: () => true
  },
  document: dom.window.document,
  window: dom.window,
  location: dom.window.location
};
const built = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'Diagnostic', 'SiteKit', 'AnswerParser', 'document', 'window', 'location',
  `${obj('SiteRules')}\n${obj('MultiTask')}\n${obj('Ntvu')}\nreturn { SiteRules, MultiTask, Ntvu };`
);
const { SiteRules, MultiTask, Ntvu } = built(
  stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, stubs.Diagnostic, stubs.SiteKit, stubs.AnswerParser,
  stubs.document, stubs.window, stubs.location
);

ok('SiteRules.ntvu 非空（run 不会报未知平台）', Boolean(SiteRules.ntvu));
ok('规则锁 1 倍速（rateCap=1）', SiteRules.ntvu.rateCap === 1, String(SiteRules.ntvu.rateCap));

// ⑥ 真机列表页夹具（2026-12-24 取证 snapshot.html）：24 行，9 个视频按钮 + 15 个文档下载，完成态看 data-passed
import { readFileSync as readFs } from 'node:fs';
const fixture = readFs(new URL('./fixtures/ntvu-learn.html', import.meta.url), 'utf8');
const fDom = new JSDOM(fixture, { url: 'https://sysx.ntvu.edu.cn/ept/manage/learn/?traineeId=17197' });
const fDoc = fDom.window.document;
const ntvuRows = Ntvu.rows(fDoc);
ok('夹具共 24 行资源', ntvuRows.length === 24, String(ntvuRows.length));
const videoRows = ntvuRows.filter(r => r.kind === 'video');
const docRows = ntvuRows.filter(r => r.kind === 'doc');
ok('视频行解析出 9 个', videoRows.length === 9, String(videoRows.length));
ok('文档行解析出 15 个', docRows.length === 15, String(docRows.length));
const passed = ntvuRows.filter(r => r.passed).length;
const todo = ntvuRows.filter(r => !Ntvu.isPassed(r));
ok('data-passed=1 的已完成 15 行', passed === 15, String(passed));
ok('未完成 9 行', todo.length === 9, String(todo.length));
// 进度解析：视频「x / 10 分」未完成；文档「已完成」判通过（DOM 属性 usedTime 不可靠，以进度文本为准）
const partialVideo = videoRows.find(r => /\/ 10 分/.test(r.progress || ''));
ok('未完成视频进度解析正确（x / 10 分）', partialVideo && !Ntvu.isPassed(partialVideo), partialVideo && partialVideo.progress);
const partialP = partialVideo && Ntvu.parseProgress(partialVideo.progress);
ok('parseProgress 解析视频进度', partialP && partialP.require === 10, partialVideo && partialVideo.progress);
const doneDoc = docRows.find(r => /已完成/.test(r.progress || ''));
ok('文档「已完成」判通过', Boolean(doneDoc) && Ntvu.isPassed(doneDoc), doneDoc && doneDoc.progress);
// data-passed=1 属性兜底：进度文本缺失时也认通过（不只依赖文本）
ok('data-passed=1 属性兜底判通过', Ntvu.isPassed({ passed: true, progress: '', el: null }));
ok('空行未通过', !Ntvu.isPassed({ passed: false, progress: '', el: null }));
// 弹窗试题检测：无答题框时为 false，插入 .pdialog 后为 true
ok('无答题框时 hasPraxis=false', Ntvu.hasPraxis(fDoc) === false);
const dlg = fDoc.createElement('div');
dlg.className = 'pdialog';
fDoc.body.appendChild(dlg);
ok('出现 .pdialog 时 hasPraxis=true', Ntvu.hasPraxis(fDoc) === true);
ok('closePopups 兜底关闭函数存在', typeof Ntvu.closePopups === 'function');
// 自检：ntvu 走专用解析，目录数对齐 Ntvu.rows（不被通用 a 链接 scan 漏扫）
const fBuilt = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'Diagnostic', 'SiteKit', 'AnswerParser', 'document', 'window', 'location',
  `${obj('SiteRules')}\n${obj('MultiTask')}\n${obj('Ntvu')}\nreturn { SiteRules, MultiTask, Ntvu };`
)(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, stubs.Diagnostic, stubs.SiteKit, stubs.AnswerParser, fDoc, fDom.window, fDom.window.location);
const inspectTxt = fBuilt.MultiTask.inspect('ntvu', 'learn-list');
ok('自检目录数对齐专用解析（24 节/未完成 9）', /目录 24 节/.test(inspectTxt) && /未完成 9 节/.test(inspectTxt), inspectTxt);
// 运行汇总与稳健性兜底（源码口径，不在测试里跑满真实等待）
ok('开跑前汇总视频预计时长', /视频合计需挂约/.test(src));
ok('进度有进展才续期超时', /deadline = Date.now\(\) \+ baseCap/.test(src));
ok('进度回退当场报出', /进度回退/.test(src));
ok('答题弹窗停下交人工', /出现答题弹窗，需人工作答/.test(src));
ok('零起步长时间无进展提前跳出', /零起步 \$\{noProgressCap\} 秒仍 0 分/.test(src) && /noProgressCap = row\.kind === 'video' \? 180/.test(src));
ok('失败返回对象带 error 兜底（停止最后一条不打 undefined）', /error: okAll \? undefined : summary\.join\('；'\)/.test(src));
ok('上层日志兜底 error 缺省时回退 summary', /result\.error \|\| result\.summary \|\| '未完成'/.test(src));
// traineeId hidden
ok('页面带 traineeId 隐藏域', fDoc.querySelector('input[name="traineeId"]')?.value === '17197');
// 确认已学完按钮
ok('找到「确认已学完」按钮', Boolean(fDoc.querySelector(SiteRules.ntvu.submit)));
// 提交确认框：站点 layer.confirm（确定/取消）需再点确定，脚本补 confirmSubmit
ok('confirmSubmit 函数存在', typeof Ntvu.confirmSubmit === 'function');
ok('closePopups 纳入 layer 弹层', /\.layui-layer/.test(src));
ok('提交确认框点确定按钮选择器', /layui-layer-btn0/.test(src));
{
  const layerBox = fDoc.createElement('div');
  layerBox.className = 'layui-layer';
  const yes = fDoc.createElement('a');
  yes.className = 'layui-layer-btn0';
  layerBox.appendChild(yes);
  fDoc.body.appendChild(layerBox);
  const btn = fDoc.querySelector(SiteRules.ntvu.submit);
  const submitted = await Ntvu.confirmSubmit(fDoc, btn);
  ok('提交确认框自动点到确定', submitted === true, String(submitted));
}

// Flash 占位兜底换原生 H5 video：老 ckplayer 退化到 swf，无 Flash 插件显示「不支持此插件」
{
  const h5 = fDoc.createElement('div');
  h5.className = 'x-video';
  h5.innerHTML = '<embed type="application/x-shockwave-flash" flashvars="variable=player&volume=0.5&video=%2Ffile%2Fresource%2Fe25b4206e89833c6e294bc8904770aea.MP4&playbackrate=1" src="/ept/s/js/index/ckplayer.swf">';
  fDoc.body.appendChild(h5);
  const replaced = Ntvu.replaceFlashPlayer(fDoc);
  const v = h5.querySelector('video');
  ok('Flash 占位替换为原生 video', replaced === true && Boolean(v), h5.innerHTML.slice(0, 90));
  ok('video 直链解出 file/resource 绝对地址', Boolean(v) && /\/file\/resource\/e25b.*\.MP4$/.test(v.src), v && v.src);
  ok('原生 video 静音自动播放内联', Boolean(v) && v.muted && v.autoplay && v.playsInline);
  ok('video 挂暂停自动恢复监听', /addEventListener\('pause'/.test(src));
  ok('play() Promise 拒绝被兜底吞掉', /p\.catch\(\(\) => \{\}\)/.test(src));
}

// 记账状态内省：读站点全局 learningProgress / timerRest，裁决定时器是否在走秒
{
  ok('inspectAccounting 函数存在', typeof Ntvu.inspectAccounting === 'function');
  const before = Ntvu.inspectAccounting(fDoc, '164');
  ok('无站点记账对象时 visible=false', before.visible === false);
  stubs.window.learningProgress = {
    failed: false,
    course: { completed: false, submitting: false, rest: 230, learnTime: 240, usedTime: 240,
      active: { resourceId: '164' },
      table: { length: 1, 0: dom.window.document.body },
      page: { length: 1, 0: dom.window.document.body, is: () => true },
      resources: { '164': { video: true, learnTime: 10, usedTime: 0, passed: false, pending: 0, seconds: 42 } } }
  };
  stubs.window.jQuery = { _data: () => ({ click: [{}] }) };
  stubs.window.timerRest = 1;
  const fakeRow = { id: '164', el: dom.window.document.body, videoBtn: dom.window.document.body, docLink: null };
  const acc = Ntvu.inspectAccounting(fDoc, '164', fakeRow);
  ok('内省摘出活动资源 id', acc.visible === true && acc.activeId === '164', JSON.stringify(acc));
  ok('内省读到定时器在跑', acc.timerRunning === true);
  ok('内省摘出目标资源秒表与已记分钟', acc.target && acc.target.seconds === 42 && acc.target.usedTime === 0, JSON.stringify(acc.target));
  ok('内省读出完成/提交标记与课程余秒', acc.completed === false && acc.submitting === false && acc.rest === 230 && acc.sameCourse === true, JSON.stringify(acc));
  ok('内省对照 DOM 视频按钮与站点注册 video 标记', acc.target.video === true && acc.domVideoBtn === 1, JSON.stringify(acc));
  ok('内省采到课程表格在页与页面可见', acc.tableCount === 1 && acc.tableInDoc === true && acc.pageInDoc === true && acc.pageVisible === true, JSON.stringify(acc));
  ok('内省读到课程总时长与累计分钟', acc.courseLearnTime === 240 && acc.courseUsedTime === 240, JSON.stringify(acc));
  ok('内省采到行 active/在页/按钮监听/资源数', acc.rowActive === false && acc.rowInDoc !== null && acc.btnClickBound === 1 && acc.resourcesCount === 1, JSON.stringify(acc));
  ok('内省采到弹窗标记与定时器类型', acc.popupOpen !== null && acc.timerRestType === 'number', JSON.stringify(acc));
  ok('内省采到缓存行/按钮在文档状态', acc.cachedRowInDoc === true && acc.cachedBtnInDoc === true, JSON.stringify(acc));
  ok('fireClick 重取按钮方法存在', typeof Ntvu.fireClick === 'function' && typeof Ntvu.locateBtn === 'function');
  const clickDiag = Ntvu.fireClick(fakeRow, fDoc);
  ok('fireClick 返回点击诊断并读到绑定监听数', clickDiag && clickDiag.btnFound === true && clickDiag.handlerCount === 1, JSON.stringify(clickDiag));
  const acc2 = Ntvu.inspectAccounting(fDoc, '164', fakeRow);
  ok('内省带出最近点击诊断字段', acc2.clickHandlerCount === 1 && acc2.clickDirectInvoked === false, JSON.stringify(acc2));
  ok('ensureTimer 兜底方法存在且调用不炸', typeof Ntvu.ensureTimer === 'function' && (Ntvu.ensureTimer(fakeRow, fDoc) || true));
  const acc3 = Ntvu.inspectAccounting(fDoc, '164', fakeRow);
  ok('内省带出兜底直调 timer 诊断字段', acc3.directTimerCalled === false, JSON.stringify(acc3));
  const notFound = Ntvu.inspectAccounting(fDoc, '168');
  ok('未登记资源 target 为 null', notFound.target === null);
  ok('未登记行仍能数到 DOM 视频按钮', notFound.domVideoBtn === 1, String(notFound.domVideoBtn));
}

// rows 单行结构异常不炸整表解析（源码口径：forEach 内 try/catch 包裹）
ok('rows 单行异常容错不炸整表', /单行结构异常跳过，不炸整表解析/.test(src));

// ⑦ 取证通道：域名白名单、script 清单、WebSocket 钩子
ok('取证域名白名单含 ntvu.edu.cn', /'ntvu\.edu\.cn'/.test(src));
ok('快照保留外部 script src 清单', /out\.scripts\.push/.test(src));
ok('取证包有 scripts 字段', /scripts: \[\]/.test(src));
ok('快照保留内联脚本文本（跳过带 src 的外部脚本）', /out\.inlineScripts\.push/.test(src) && /if \(s\.src\) return;/.test(src));
ok('取证包有 inlineScripts 字段', /inlineScripts: \[\]/.test(src));
ok('WebSocket 采集钩子已接', /win\.WebSocket = function/.test(src) && /wsDirection/.test(src));

// ⑧ 考试答题页夹具（2026-12-25 取证 view 包：单选 156400 + 判断 156460）
{
  const examHtml = readFs(new URL('./fixtures/ntvu-exam.html', import.meta.url), 'utf8');
  const eDom = new JSDOM(examHtml, { url: 'https://sysx.ntvu.edu.cn/ept/manage/examcenter/content?examineeId=6300&examineeDetailId=1583' });
  const eDoc = eDom.window.document;
  const eBuilt = new Function(
    'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'Diagnostic', 'SiteKit', 'AnswerParser', 'document', 'window', 'location',
    `${obj('SiteRules')}\n${obj('MultiTask')}\n${obj('Ntvu')}\nreturn { SiteRules, MultiTask, Ntvu };`
  )(stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver, stubs.Diagnostic, stubs.SiteKit, stubs.AnswerParser, eDoc, eDom.window, eDom.window.location);
  const EN = eBuilt.Ntvu;

  const menu = EN.examMenu(eDoc);
  ok('考试题单读出 2 题', menu.length === 2, String(menu.length));
  ok('题单题型识别为单选/判断', menu[0].type === 'SingleSelection' && menu[1].type === 'Judgement', menu.map(m => m.type).join(','));
  ok('题单序号与 rel 对齐', menu[0].id === '156400' && menu[1].id === '156460' && menu[0].index === 1 && menu[1].index === 2);

  const q = EN.readExamItem(eDoc);
  ok('读出道单选题干', q && /进入实验室开始实验/.test(q.stem), q && q.stem);
  ok('单选 4 个选项字母 A-D', q && q.options.length === 4 && q.options.map(o => o.letter).join('') === 'ABCD', q && q.options.map(o => o.letter).join(','));
  ok('单选题型判定为非判断', q.judgement === false);

  // 判断片段：替换 exam-item 内容
  eDoc.querySelector('.exam-item').innerHTML = `
    <div class="media div-item" rel="156460" type="Judgement">
      <input type="hidden" class="item-id" value="156460" />
      <div class="media-body">
        <div class="media-heading item-title"><p>配制硫酸水溶液时，应将浓硫酸徐徐倒入水中，并不断搅拌。</p><span class="item-type">判断</span></div>
        <div class="item-content">
          <label class="item-selection"><span class="media-left item-input"><input type="radio" value="A" name="selection_7322"></span><span class="media-left item-option">A</span><div class="media-body">正确</div></label>
          <label class="item-selection"><span class="media-left item-input"><input type="radio" value="B" name="selection_7322"></span><span class="media-left item-option">B</span><div class="media-body">错误</div></label>
        </div>
      </div>
    </div>`;
  const jq = EN.readExamItem(eDoc);
  ok('读出判断题干与 2 选项', jq && jq.judgement === true && jq.options.length === 2, jq && jq.options.map(o => o.text).join(','));
  ok('判断题选项为纯文本节点（无 p 标签）也能抽到文字', jq && jq.options[0].text === '正确' && jq.options[1].text === '错误', jq && jq.options.map(o => o.text).join(','));

  // 答案解析：letters → 字母下标；judge → 按选项文字映射对/错
  ok('单选答案 C 映射到下标 2', EN.resolveExamAnswer({ kind: 'letters', raw: 'C' }, q.options) === 2);
  ok('判断「对」映射到「正确」项', EN.resolveExamAnswer({ kind: 'judge', truthy: true }, jq.options) === 0);
  ok('判断「错」映射到「错误」项', EN.resolveExamAnswer({ kind: 'judge', truthy: false }, jq.options) === 1);
  ok('解析失败返回 -1 留人工', EN.resolveExamAnswer(null, q.options) === -1);

  // 点选：回读勾选态
  eDoc.querySelector('.exam-item').innerHTML = `
    <div class="media div-item" rel="156400" type="SingleSelection">
      <div class="media-body"><div class="item-title"><p>x</p></div>
      <div class="item-content">
        <label class="item-selection"><span class="media-left item-input"><input type="radio" value="A" name="selection_7031"></span><span class="media-left item-option">A</span><div class="media-body"><p>甲</p></div></label>
        <label class="item-selection"><span class="media-left item-input"><input type="radio" value="B" name="selection_7031"></span><span class="media-left item-option">B</span><div class="media-body"><p>乙</p></div></label>
      </div></div>
    </div>`;
  const cq = EN.readExamItem(eDoc);
  const click = EN.clickExamOption(eDoc, cq, 1);
  ok('点选第二项后回读勾选', click.ok === true && click.checked === true, JSON.stringify(click));
  ok('被勾选项 input.checked 为真', cq.options[1].input.checked === true);

  const ex = EN.inspectExam(eDoc);
  ok('自检统计题数与题型', ex.total === 2 && ex.byType.SingleSelection === 1 && ex.byType.Judgement === 1, JSON.stringify(ex));
  ok('考试规则选择器就位', Boolean(SiteRules.ntvu.examMenu && SiteRules.ntvu.examItem && SiteRules.ntvu.examOption));
  ok('考试循环不自动碰提交按钮（只填不交）', !/btn-submit/.test(EN.runExam.toString()));
}

console.log(`\n文件 check-ntvu-shell：通过 ${pass} / 失败 ${fail}`);
process.exit(fail ? 1 : 0);
