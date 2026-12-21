#!/usr/bin/env node
// 学习通「对标雨课堂」这一批改动的契约测试。
// 夹具按社区实现在用的结构造（OCS cx.ts：题目 .TiMu、题干 .Zy_TItle .clearfix、
// 选项 ul li .after、题型 input[id^="answertype"] 的数字），钉住四件事：
//   ① 题型按数字判，多选不能只填一个字母；② 选项不会因内外层重复而错位；
//   ③ 填空框只认真表单元素，往 div/span 上写 value 不算填过；④ 自检要能说出「任务点都有什么」。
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

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://mooc1.chaoxing.com/mycourse/studentstudy?chapterId=1' });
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
  Config: { playbackRate: 2, pptInterval: 3000 },
  FontCrack: { decodeElement: () => ({ ok: false }) },
  Solver: { buildTextPrompt: t => t, askAI: async () => '1. 3306' },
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

// ---------- 题型：学习通写数字 ----------
ok('数字 0 = 单选', MultiTask.typeOfNum(0) === 'single');
ok('数字 1 = 多选', MultiTask.typeOfNum(1) === 'multiple');
ok('数字 3 = 判断', MultiTask.typeOfNum(3) === 'judgement');
ok('数字 2/4/5 都算填空', ['completion'].includes(MultiTask.typeOfNum(2)) && MultiTask.typeOfNum(5) === 'completion');
ok('数字 11 = 连线', MultiTask.typeOfNum(11) === 'line');
ok('数字 14 = 填空作答', MultiTask.typeOfNum(14) === 'fill');
ok('数字 15 = 阅读理解', MultiTask.typeOfNum(15) === 'reader');
ok('数字 20 = 共用选项', MultiTask.typeOfNum(20) === 'common-options');
ok('认不出的编号判 unknown，不瞎猜', MultiTask.typeOfNum(99) === 'unknown');
ok('职教云字符 multichoice 仍认多选', MultiTask.typeOfWord('multichoice') === 'multiple');
ok('职教云字符 bijudgement 认判断', MultiTask.typeOfWord('bijudgement') === 'judgement');
ok('空值不猜题型', MultiTask.typeOfWord('') === 'unknown');

// ---------- 选项：ul li .after 这套模板要读到，且不重复 ----------
document.body.innerHTML = `
  <div class="TiMu">
    <div class="Zy_TItle"><div class="clearfix">1、以下哪些是关系型数据库？（多选）</div></div>
    <input id="answertype101" value="1">
    <ul>
      <li><span class="after">A、MySQL</span></li>
      <li><span class="after">B、Nginx</span></li>
      <li><span class="after">C、Oracle</span></li>
    </ul>
  </div>`;
const multiQs = MultiTask.readQuestions(document, SiteRules.chaoxing);
ok('学习通题块读到 1 道题', multiQs.length === 1, String(multiQs.length));
ok('选项读到 3 个（不是 0）', multiQs[0].options.length === 3, String(multiQs[0].options.length));
ok('选项文字没被父节点重复计一遍', multiQs[0].options.map(o => o.text).join('|') === 'A、MySQL|B、Nginx|C、Oracle', JSON.stringify(multiQs[0].options.map(o => o.text)));
ok('题干取标题，不把选项混进去', multiQs[0].stem.includes('关系型数据库') && !multiQs[0].stem.includes('Nginx'), multiQs[0].stem);
ok('题型按数字判成多选', multiQs[0].type === 'multiple', String(multiQs[0].type));
ok('多选题标记为 multi（只填一个字母必错，所以必须认出来）', multiQs[0].multi === true);

// 同一个页面里混一个单选：不能让单选也被当多选
document.body.innerHTML = `
  <div class="TiMu">
    <div class="Zy_TItle"><div class="clearfix">2、MySQL 默认端口？</div></div>
    <input id="answertype102" value="0">
    <ul><li><span class="after">A、3306</span></li><li><span class="after">B、80</span></li></ul>
  </div>`;
const singleQs = MultiTask.readQuestions(document, SiteRules.chaoxing);
ok('数字 0 判成单选、不标 multi', singleQs.length === 1 && singleQs[0].multi === false, JSON.stringify(singleQs.map(q => [q.type, q.multi])));

// ---------- 填空：只认真表单元素 ----------
document.body.innerHTML = `
  <div class="TiMu">
    <div class="Zy_TItle"><div class="clearfix">3、MySQL 默认端口是 ____</div></div>
    <input id="answertype103" value="2">
    <ul class="blankItemDiv"><li><div class="InpDIV"><input type="text" value=""></div></li></ul>
  </div>`;
const blankQs = MultiTask.readQuestions(document, SiteRules.chaoxing);
ok('填空块读成 blank（没有选项）', blankQs.length === 1 && blankQs[0].kind === 'blank', JSON.stringify(blankQs.map(q => q.kind)));
const wrote = MultiTask.fillBlankField(blankQs[0].block, SiteRules.chaoxing, '3306');
const inputEl = document.querySelector('.InpDIV input');
ok('填空写进了真 input', wrote.ok === true && inputEl.value === '3306', JSON.stringify({ wrote, value: inputEl.value }));
ok('填空写入口径标成 field（不是富文本）', wrote.via === 'field', JSON.stringify(wrote));

document.body.innerHTML = `
  <div class="TiMu">
    <div class="Zy_TItle"><div class="clearfix">4、端口 ____</div></div>
    <span class="blankItemDiv"><span class="InpDIV">3306</span></span>
  </div>`;
const fakeBlank = MultiTask.readQuestions(document, SiteRules.chaoxing);
const fakeWrite = MultiTask.fillBlankField(fakeBlank[0].block, SiteRules.chaoxing, '3306');
ok('没有真输入框时明确失败，不挂在 span 上假装成功', fakeWrite.ok === false && /没找到填空框/.test(String(fakeWrite.error)), JSON.stringify(fakeWrite));

// ---------- 倍速上限 ----------
ok('学习通倍速上限 2 倍（社区口径 2 倍以内安全）', MultiTask.rateFor(SiteRules.chaoxing) === 2, String(MultiTask.rateFor(SiteRules.chaoxing)));
ok('设置里填 4 倍也压到 2 倍', (() => {
  stubs.Config.playbackRate = 4;
  const r = MultiTask.rateFor(SiteRules.chaoxing);
  stubs.Config.playbackRate = 2;
  return r === 2;
})());

// ---------- 自检：题目为 0 时要分层说清楚 ----------
document.body.innerHTML = '<div>这一页什么都没有</div>';
const layers = SiteKit.questionLayers(document, SiteRules.chaoxing);
ok('没有题时给出分层统计（顶层 / iframe）', /顶层 0/.test(layers) && /iframe 0/.test(layers), layers);

document.body.innerHTML = `
  <div class="TiMu"><div class="Zy_TItle"><div class="clearfix">顶层题</div></div>
    <ul><li><span class="after">A、甲</span></li><li><span class="after">B、乙</span></li></ul></div>
  <div id="imglook" class="imglook"></div>
  <video id="video_html5_api"></video>`;
const inspect = MultiTask.inspect('chaoxing', 'study-cards');
ok('自检报出题目数', /题目 1 道/.test(inspect), inspect);
ok('自检按类型报任务点', /任务点：/.test(inspect) && /视频 1/.test(inspect), inspect);
ok('自检不再只说「本页没有播放器」', !/本页没有播放器/.test(inspect), inspect);

console.log(`\n${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
