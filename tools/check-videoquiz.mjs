#!/usr/bin/env node
// 视频弹题（社区 #39）：只认弹窗形状的容器，读不到题就只告警不点，同一个弹题只答一次。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

// 方法级切片：从签名开始按大括号配平，抽出真实源码，避免测试另写一份实现
const methodOf = name => {
  const head = `    ${name}(`;
  const start = src.indexOf(head);
  if (start < 0) throw new Error('未找到方法 ' + name);
  let i = src.indexOf('{', start);
  let depth = 0;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') depth++;
    else if (ch === '}') { depth--; if (depth === 0) break; }
  }
  // 返回 "handleVideoQuiz(doc, win) {...}" 这一段
  return src.slice(start + 4, i + 1);
};

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const make = (deps = {}) => {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://zjy2.icve.com.cn/' });
  const doc = dom.window.document;
  const logs = [];
  const diag = [];
  const seeded = [];
  const MultiTask = {
    __quizSeen: [],
    readQuestions: deps.readQuestions || (() => [{}, {}]),
    answerPage: deps.answerPage || (async () => ({ ok: true })),
  };
  const fn = new Function('MultiTask', 'Platform', 'SiteRules', 'panel', 'AutoDiag',
    `MultiTask.handleVideoQuiz = function ${methodOf('handleVideoQuiz')}; return MultiTask;`);
  fn(
    MultiTask,
    { current: () => ({ id: deps.site || 'icve' }) },
    deps.rules || { icve: { videoQuiz: '.e-quiz', question: '.e-q-body' }, chaoxing: { videoQuiz: '.videoquiz', question: '.TiMu' } },
    { log: m => logs.push(m) },
    { hit: (k, o) => diag.push({ k, o }) }
  );
  return { dom, doc, MultiTask, logs, diag, seeded };
};

// 1. 没有弹题规则 / 容器不在：什么都不做
{
  const { doc, MultiTask, logs } = make({ rules: { icve: {} } });
  ok('站点没配 videoQuiz 就不动手', MultiTask.handleVideoQuiz(doc, null) === 0);
  ok('也没写日志', logs.length === 0);
}
{
  const { doc, MultiTask, logs } = make();
  ok('页面上没有弹题容器时返回 0', MultiTask.handleVideoQuiz(doc, null) === 0);
  ok('没有弹题不打扰用户', logs.length === 0);
}

// 2. 容器在、读不到题：只告警 + 采诊断，不调 answerPage
{
  let answered = 0;
  const { doc, MultiTask, logs, diag } = make({
    readQuestions: () => [],
    answerPage: async () => { answered++; return { ok: true }; }
  });
  doc.body.innerHTML = '<div class="e-quiz"></div>';
  ok('读不到题返回 0', MultiTask.handleVideoQuiz(doc, null) === 0);
  await new Promise(r => setTimeout(r, 10));
  ok('不会硬答', answered === 0);
  ok('告诉用户这一屏要取证', logs.some(l => /读不到题干/.test(l)));
  ok('顺带采 no-question 诊断', diag.some(d => d.k === 'no-question'));
}

// 3. 容器在、有题：答它，而且不带「提交」
{
  let calls = [];
  const { doc, MultiTask, logs } = make({
    answerPage: async (site, box, opts) => { calls.push({ site, same: box === doc.querySelector('.e-quiz'), opts }); return { ok: true }; }
  });
  doc.body.innerHTML = '<div class="e-quiz"><div class="e-q-body">1+1=?</div></div>';
  ok('返回题数 2', MultiTask.handleVideoQuiz(doc, null) === 2);
  await new Promise(r => setTimeout(r, 10));
  ok('调用的是弹题容器自身', calls.length === 1 && calls[0].same === true);
  ok('弹题只填不交', calls[0] && !calls[0].opts.submit);
  ok('平台 id 传对了', calls[0] && calls[0].site === 'icve');
  ok('日志说清弹了几道', logs.some(l => /弹出 2 道题/.test(l)));
}

// 4. 同一个弹题只答一次（轮询 2.5 秒一次不能反复答题烧额度）
{
  let answered = 0;
  const { doc, MultiTask } = make({ answerPage: async () => { answered++; return { ok: true }; } });
  doc.body.innerHTML = '<div class="e-quiz"><div class="e-q-body">x</div></div>';
  MultiTask.handleVideoQuiz(doc, null);
  MultiTask.handleVideoQuiz(doc, null);
  MultiTask.handleVideoQuiz(doc, null);
  await new Promise(r => setTimeout(r, 10));
  ok('三轮轮询只答一次', answered === 1, String(answered));
}

// 5. 换一道新弹题要照答（不能因为答过就永久哑掉）
{
  let answered = 0;
  const { doc, MultiTask } = make({ answerPage: async () => { answered++; return { ok: true }; } });
  doc.body.innerHTML = '<div class="e-quiz q1"><div class="e-q-body">a</div></div>';
  MultiTask.handleVideoQuiz(doc, null);
  doc.body.innerHTML = '<div class="e-quiz q2"><div class="e-q-body">b</div></div>';
  MultiTask.handleVideoQuiz(doc, null);
  await new Promise(r => setTimeout(r, 10));
  ok('第二道弹题也会答', answered === 2, String(answered));
  ok('记忆只留 20 个，不会无限涨', (() => {
    for (let i = 0; i < 40; i++) { doc.body.innerHTML = `<div class="e-quiz n${i}"></div>`; MultiTask.handleVideoQuiz(doc, null); }
    return MultiTask.__quizSeen.length <= 20;
  })());
}

// 6. 弹题时把视频按停：题没答就播过去等于白答
{
  const pause = [];
  const { doc, MultiTask } = make();
  doc.body.innerHTML = '<div class="e-quiz"><div class="e-q-body">x</div></div><video></video>';
  const v = doc.querySelector('video');
  Object.defineProperty(v, 'paused', { value: false });
  Object.defineProperty(v, 'ended', { value: false });
  v.pause = () => pause.push(1);
  MultiTask.handleVideoQuiz(doc, null);
  ok('弹题出现时暂停视频', pause.length === 1);
}

// 7. answerPage 抛错也不能把播放循环带崩
{
  const { doc, MultiTask, logs } = make({ answerPage: async () => { throw new Error('模型 502'); } });
  doc.body.innerHTML = '<div class="e-quiz"><div class="e-q-body">x</div></div>';
  MultiTask.handleVideoQuiz(doc, null);
  await new Promise(r => setTimeout(r, 20));
  ok('答失败只写日志', logs.some(l => /没答成/.test(l) && /模型 502/.test(l)));
}

// 8. 接到播放链路上：两条播放路径都要开盯，且定时器能停
{
  ok('icve 配了弹题选择器', /videoQuiz: '\.e-quiz/.test(src));
  ok('学习通配了弹题选择器', /videoQuiz: '\.popup-quiz, \.ans-videoquiz/.test(src));
  ok('官网播放器路径开盯', /startQuizWatch\(ownerDoc \|\| doc \|\| document, ownerWin\)/.test(src));
  ok('jwplayer 路径也开盯', /jwplayer 那条路不走 playNativeVideo 的轮询，弹题得在这里单独盯/.test(src));
  ok('重复启动会先停掉旧的', /startQuizWatch\(doc, win\) \{\n      MultiTask\.stopQuizWatch\(\);/.test(src));
  ok('视频播完且没弹题就自己停', /if \(!hit && video && \(video\.ended \|\|/.test(src));
  ok('停止任务时不再查询页面', /if \(MultiTask\.aborted \|\| !d \|\| !d\.documentElement\)/.test(src));
  ok('最多盯 3 小时', /1000 \* 60 \* 180/.test(src));
}

console.log(`\n视频弹题：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
