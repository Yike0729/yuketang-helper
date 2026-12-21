#!/usr/bin/env node
// 换页不丢东西：真机上最扎心的两类「面板被刷新」——
// ① 交卷后跳到 examination.xuetangx.com/result（跨域真实导航）②学习日志 → 学习空间论坛（站点换 body）。
// 这里钉四条：换页要认得清、面板要被补回来、录制被打断要救回来、本来没任务的页面不许说成故障。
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

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://www.yuketang.cn/v2/web/index' });
const { window } = dom;

const adaptersAt = src.indexOf('  const PlatformAdapters = [');
const adaptersSrc = src.slice(adaptersAt, src.indexOf('\n  ];', adaptersAt) + 5);
const build = new Function(
  'PlatformUtil', 'document', 'window', 'location', 'unsafeWindow',
  `${obj('SiteRules')}\n${adaptersSrc}\nreturn { PlatformAdapters };`
);
const param = (loc, key) => {
  try { return new URL(loc.href, 'https://www.yuketang.cn').searchParams.get(key) || ''; } catch (_) { return ''; }
};
const built = build(
  { loc: () => window.location, param },
  window.document, window, window.location, window
);
const Platform = {
  list: built.PlatformAdapters,
  current: loc => built.PlatformAdapters.find(a => a.match(loc.host, loc.href)) || null
};
const MultiTask = null;

const detect = href => {
  const u = new URL(href);
  const platform = Platform.list.find(p => p.match(u.hostname, href));
  return platform ? platform.detectPage({ host: u.hostname, href, path: u.pathname, search: u.search }) : null;
};

// ---------- 1. 交卷后的结果页要单独认出来 ----------
const result = detect('https://examination.xuetangx.com/result/4801201?isFrom=2');
ok('结果页认得出来', Boolean(result) && result.kind === 'exam-result', JSON.stringify(result));
ok('结果页不再被当成「考试须知」', !result || result.label !== '考试须知', JSON.stringify(result));
const cover = detect('https://examination.xuetangx.com/exam/123');
ok('考试须知仍然认成须知', Boolean(cover) && cover.kind === 'exam-cover', JSON.stringify(cover));
const paper = detect('https://examination.xuetangx.com/exam/123/paper');
ok('试卷页仍然认成试卷', Boolean(paper) && paper.kind === 'exam-paper', JSON.stringify(paper));

// ---------- 2. 首页不再被当成课程页 ----------
const home = detect('https://www.yuketang.cn/v2/web/index');
ok('雨课堂首页认成 home', Boolean(home) && home.kind === 'home', JSON.stringify(home));
const home2 = detect('https://www.yuketang.cn/v2/web/home/');
ok('首页带斜杠也认得出', Boolean(home2) && home2.kind === 'home', JSON.stringify(home2));
const course = detect('https://www.yuketang.cn/v2/web/studentLog/32219006');
ok('学习日志仍是 student-log', Boolean(course) && course.kind === 'student-log', JSON.stringify(course));
const forum = detect('https://www.yuketang.cn/ai-workspace/lms-graph/32219006/forum/90489124?is_chapter=1&node_id=17164586');
ok('论坛页认成学习空间', Boolean(forum) && forum.kind === 'workspace', JSON.stringify(forum));

// ---------- 3. 每类页面都要有「该干什么」，不许落到兜底警告 ----------
const planSrc = src.slice(src.indexOf('    plan(siteId, page) {'), src.indexOf('    // 主循环：当前页把能做的做完'));
ok('首页给了明确指引', /home:\s*\{\s*action:\s*'去课程页'/.test(planSrc));
ok('结果页没让人再去题里折腾', /'exam-result':\s*\{\s*action:\s*'看结果',\s*tone:\s*'done'/.test(planSrc));
ok('学习空间有专属指引', /workspace:\s*\{\s*action:\s*'开始作答'/.test(planSrc));

// ---------- 4. 自检不把「本来没有」说成毛病 ----------
const inspectSrc = src.slice(src.indexOf('    inspect(siteId, kind)'), src.indexOf('    inspect(siteId, kind)') + 900);
ok('自检接收页面类型', /inspect\(siteId,\s*kind\)/.test(src));
ok('自检先声明这是哪类页面', /这一页是\$\{NOT_TASK_PAGE/.test(inspectSrc), inspectSrc.slice(0, 120));
ok('首页在免报清单里', /home:\s*'首页'/.test(inspectSrc));
ok('结果页在免报清单里', /'exam-result':\s*'结果页'/.test(inspectSrc));
ok('boot 把页面类型传进自检', /MultiTask\.inspect\(platform\.id,\s*info && info\.kind\)/.test(src));

// ---------- 5. 面板被站点摘掉后要立刻补回，而不是等 3 秒 ----------
ok('监听 documentElement 变动', /docObserver\.observe\(document\.documentElement,\s*\{\s*childList:\s*true\s*\}\)/.test(src));
ok('监听 body 变动', /bodyObserver\.observe\(document\.body,\s*\{\s*childList:\s*true\s*\}\)/.test(src));
ok('body 换了会重新盯新 body', /bodyTarget\s*===\s*document\.body/.test(src) && /bodyObserver\.disconnect\(\)/.test(src));
ok('兜底轮询压到 1 秒', /setInterval\(keepMounted, 1000\)/.test(src) && !/setInterval\(keepMounted, 3000\)/.test(src));

// ---------- 6. 录制被打断要救回来 ----------
const probeBlock = src.slice(src.indexOf('if (ui.dvProbe) {'), src.indexOf('// 拾取：点页面上任意元素'));
ok('录制中允许落盘（pagehide）', /addEventListener\('pagehide'/.test(probeBlock));
ok('落盘前先结束会话（不留悬挂的 active）',
  (/pagehide'[\s\S]{0,200}?Diagnostic\.stopCapture\(\)/.test(probeBlock))
  || (/pagehide'[\s\S]{0,200}?stopProbe\('pagehide'/.test(probeBlock) && /const stopProbe[\s\S]{0,300}?Diagnostic\.stopCapture\(\)/.test(probeBlock)));
ok('落盘有键名', /PROBE_CARRY_KEY = 'ykt_probe_carry_v1'/.test(probeBlock));
ok('落盘前有体积闸（3 MB）', /3 \* 1024 \* 1024/.test(probeBlock));
ok('只留请求不留整页 HTML', /records: bag\.records\.slice\(0, 260\)/.test(probeBlock) && !/html: bag\.snapshot\.html/.test(probeBlock));
ok('回来时读回并提示', /localStorage\.getItem\(PROBE_CARRY_KEY\)/.test(probeBlock) && /已救回/.test(probeBlock));
ok('读回后清键，不会反复弹', /localStorage\.removeItem\(PROBE_CARRY_KEY\)/.test(probeBlock));
ok('超过 30 分钟的不算', /30 \* 60 \* 1000/.test(probeBlock));
ok('救回的包能直接导出', /probeBag = \{ records: saved\.records/.test(probeBlock));
ok('浮层标明被打断而不是正常停止', /已停止（上一页导航打断）/.test(probeBlock));

// ---------- 7. bfcache：页面被切走再回来，界面不能还挂着「取证中」 ----------
ok('离开时界面同步成已停止', /STOP_LABEL\s*=\s*\{[^}]*pagehide:\s*'已停止（页面已离开）'/.test(probeBlock));
ok('离开时走同一套收尾（不另写一份）', /pagehide'[\s\S]{0,300}?stopProbe\('pagehide',\s*\{\s*silent:\s*true\s*\}\)/.test(probeBlock));
ok('离开时不弹下载（会被浏览器拦）', /silent:\s*true/.test(probeBlock) && /if \(!o\.silent\) exportBag/.test(probeBlock));
ok('从 bfcache 回来要重新对齐', /addEventListener\('pageshow'/.test(probeBlock) && /ev\.persisted/.test(probeBlock));
ok('采集已断而界面还在录 → 当场收尾', /probeSession && !Diagnostic\.capture\) stopProbe\('bfcache'/.test(probeBlock));
ok('回退后把救回的包留在浮层可导出', /页面被切走时已收尾，录到/.test(probeBlock));

// ---------- 8. 真机取证纠正的两处认页 ----------
{
  const icveSnip = src.slice(src.indexOf("id: 'icve'"), src.indexOf("id: 'chaoxing'"));
  ok('职教云 v2 课件页单独认（不再当课程首页）', /courseware/.test(icveSnip) && /spoccourseIndex/.test(icveSnip) && /'v2-courseware'/.test(icveSnip));
  ok('课件页标签带文件类型', /课件页（v2 · \$\{fileType\}）/.test(icveSnip));
  ok('课件页排在「课程首页」判断之前', icveSnip.indexOf("kind: 'v2-courseware'") < icveSnip.indexOf("kind: 'v2-course-home'"));
  ok('课件页有可执行动作（不是「去看列表」）', /'v2-courseware': \{ action: '开始刷课'/.test(src));
  ok('课件页也不该被当成没有任务点', !/NOT_TASK_PAGE[^;]{0,300}'v2-courseware'/.test(src));
  const cx = src.slice(src.indexOf("id: 'chaoxing'"), src.indexOf('PlatformAdapters.forEach'));
  ok('学习通 studentstudy 认成章节学习页', /studentstudy/i.test(cx) && /章节学习页（任务点）/.test(cx));
  ok('章节页排在「课程首页」之前', cx.indexOf('studentstudy') < cx.indexOf("kind: 'course-home'"));
}

console.log(`\n换页与会话续接：${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
