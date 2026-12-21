#!/usr/bin/env node
// 进度上报观测：社区 #46「视频刷完进度仍然不动」的根因是平台没收到学习记录。
// 这里钉四件事：只认真正的上报接口、只认 2xx 回执、只观测不干扰请求、播完没回执要如实说。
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

const make = () => {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://zjy2.icve.com.cn/' });
  const win = dom.window;
  const factory = new Function('window', `${obj('ProgressProbe')}\nreturn ProgressProbe;`);
  const Probe = factory(win);
  return { win, Probe };
};

// 1. 只认真正的上报接口
{
  const { Probe } = make();
  ok('认 /spoc/studyRecord/update', Probe.pathOf('https://zjy2.icve.com.cn/prod-api/spoc/studyRecord/update') === 'https://zjy2.icve.com.cn/prod-api/spoc/studyRecord/update');
  ok('认 /course/studyRecord（MOOC）', Probe.pathOf('https://ai.icve.com.cn/course/studyRecord') !== '');
  ok('认 /multimedia/log（学习通）', Probe.pathOf('https://mooc1.chaoxing.com/multimedia/log/a/1?x=1') !== '');
  ok('query 被切掉，不把 token 留在路径里', !Probe.pathOf('https://x/spoc/studyRecord/update?token=abc').includes('abc'));
  ok('普通接口不记', Probe.pathOf('https://zjy2.icve.com.cn/prod-api/spoc/courseInfoStudent/myCourseList') === '');
  ok('空地址不记', Probe.pathOf('') === '');
}

// 2. note 只记进度接口，且带状态
{
  const { Probe } = make();
  ok('非进度接口 note 返回 false', Probe.note('https://x/a/b', 200) === false);
  ok('进度接口 note 返回 true', Probe.note('https://x/spoc/studyRecord/update', 200) === true);
  ok('记下了一条', Probe.hits.length === 1 && Probe.hits[0].status === 200);
}

// 3. 只有 2xx/3xx 算「平台收到了」
{
  const { Probe } = make();
  Probe.note('https://x/spoc/studyRecord/update', 500);
  ok('500 不算收到', Probe.okSince(0) === false);
  Probe.note('https://x/spoc/studyRecord/update', 403);
  ok('403 不算收到', Probe.okSince(0) === false);
  Probe.note('https://x/spoc/studyRecord/update', 200);
  ok('200 才算收到', Probe.okSince(0) === true);
  ok('since 能按时间切', Probe.since(Date.now() + 10000).length === 0);
}

// 4. 上限：长时间挂机不能把内存撑爆
{
  const { Probe } = make();
  for (let i = 0; i < 80; i++) Probe.note('https://x/course/studyRecord', 200);
  ok('最多留 30 条', Probe.hits.length === 30, String(Probe.hits.length));
  ok('留下的是最近的', Probe.hits[Probe.hits.length - 1].at >= Probe.hits[0].at);
  Probe.reset();
  ok('reset 清空', Probe.hits.length === 0);
}

// 5. 包 fetch：透传结果、不改参数、能记到回执
{
  const { win, Probe } = make();
  let seenUrl = '';
  win.fetch = (url) => { seenUrl = String(url); return Promise.resolve({ status: 200, ok: true, tag: 'raw' }); };
  Probe.install(win);
  const res = await win.fetch('https://zjy2.icve.com.cn/prod-api/spoc/studyRecord/update', { method: 'POST', body: 'x' });
  await new Promise(r => setTimeout(r, 20));
  ok('返回值原样透传', res && res.tag === 'raw', JSON.stringify(res));
  ok('原地址没被改写', seenUrl.includes('/spoc/studyRecord/update'));
  ok('fetch 回执被记下', Probe.okSince(0) === true);
}

// 6. fetch 抛错时不能把异常吞掉或变成成功
{
  const { win, Probe } = make();
  win.fetch = () => Promise.reject(new Error('boom'));
  Probe.install(win);
  let caught = '';
  // 记账是 POST；不带 method 的 fetch 按 HTTP 语义就是 GET，不该被当成回执
  await win.fetch('https://x/spoc/studyRecord/update', { method: 'POST' }).catch(e => { caught = e.message; });
  await new Promise(r => setTimeout(r, 20));
  ok('请求失败仍然抛出原错误', caught === 'boom', caught);
  ok('失败也记一条（状态 0）', Probe.hits.length === 1 && Probe.hits[0].status === 0);
  Probe.reset();
  await win.fetch('https://x/spoc/studyRecord/update').catch(() => {});
  await new Promise(r => setTimeout(r, 20));
  ok('同名路径的 GET 不算回执（那是查记录）', Probe.hits.length === 0, String(Probe.hits.length));
}

// 7. 只挂一次：重复 install 不会套两层
{
  const { win } = make();
  let calls = 0;
  win.fetch = () => { calls++; return Promise.resolve({ status: 200 }); };
  const factory = new Function('window', `${obj('ProgressProbe')}\nreturn ProgressProbe;`);
  const Probe = factory(win);
  ok('第一次挂上', Probe.install(win) === true);
  ok('第二次不再挂', Probe.install(win) === false && win.__yktProgressHooked === true);
  await win.fetch('https://x/course/studyRecord');
  ok('只调一次原 fetch', calls === 1, String(calls));
}

// 8. 接到播放判定上：有回执就不再干等页面标记，没回执要采诊断
{
  ok('播放循环里读 okSince', /if \(nearEnd && typeof ProgressProbe !== 'undefined' && ProgressProbe\.okSince\(started\)\)/.test(src));
  ok('中途心跳回执不能当完成（必须临近片尾）', /const nearEnd = video\.ended \|\| \(video\.duration > 0 && video\.currentTime >= video\.duration - 1\.5\)/.test(src));
  ok('判定顺序：先看回执、再看 90 分钟超时', src.indexOf("ProgressProbe.okSince(started)) {") < src.indexOf('1000 * 60 * 90) {\n            // 播了 90 分钟'));
  ok('90 分钟无回执时采诊断', /AutoDiag\.hit\('no-record'/.test(src));
  ok('播完没回执会提示取证', /视频播完了，但没看到平台的学习记录回执/.test(src));
  ok('no-record 在自动诊断的情况表里', /'no-record': '视频播完了，平台没收到本节学习记录'/.test(src));
  ok('脚本一加载就挂上（document-start）', /try \{ ProgressProbe\.install\(\); \}/.test(src));
}

// 9. 未知平台（雨课堂）的上报接口：只收 POST，且不当判据
{
  const { Probe } = make();
  ok('GET 的 /logs/ 不收（那是查日志）', Probe.note('https://www.yuketang.cn/v2/api/web/logs/learn/32219006?page=0', 200, 'GET') === false);
  ok('POST 到未知 logs 接口会被收下', Probe.note('https://www.yuketang.cn/v2/api/web/logs/play/1', 200, 'POST') === true);
  ok('标记成猜测', Probe.hits[0].guess === true);
  ok('猜测命中不能当「平台已收到」', Probe.okSince(0) === false);
  ok('但能单独取出来给日志用', Probe.guessSince(0).length === 1);
  Probe.note('https://x/spoc/studyRecord/update', 200, 'POST');
  ok('已知接口仍然算收到', Probe.okSince(0) === true);
  ok('已知接口不标猜测', Probe.hits[Probe.hits.length - 1].guess === false);
}
{
  const { Probe } = make();
  ok('路径不像上报的 POST 也不收', Probe.note('https://x/train_platform/v1/classroom/train_classes/', 200, 'POST') === false);
}

// 10. XHR 也要带上方法（雨课堂不少上报走 XHR）
{
  const { win, Probe } = make();
  Probe.install(win);
  const xhr = new win.XMLHttpRequest();
  xhr.open('POST', 'https://www.yuketang.cn/v2/api/web/logs/progress');
  ok('XHR open 记下了方法与地址', xhr.__yktProgressMethod === 'POST');
}

// 11. 雨课堂：心跳只算「在记账」，add_study_leaf 才算「学完」（2026-12-21 取证实录）
{
  const { Probe } = make();
  ok('认雨课堂视频心跳', Probe.kindOf('https://www.yuketang.cn/video-log/heartbeat/') === 'beat');
  ok('认雨课堂 add_study_leaf', Probe.kindOf('https://www.yuketang.cn/c27/online_courseware/xty/instance/add_study_leaf/') === 'leaf');
  ok('认职教云记录接口', Probe.kindOf('https://zjy2.icve.com.cn/prod-api/spoc/studyRecord/update') === 'record');
  ok('认不出来就返回空', Probe.kindOf('https://x/train_platform/v1/classroom/train_classes/') === '');
  Probe.note('https://www.yuketang.cn/video-log/heartbeat/', 200, 'POST');
  ok('只有心跳时不算完成', Probe.okSince(0) === false);
  ok('心跳单独可查', Probe.beatSince(0).length === 1);
  Probe.note('https://www.yuketang.cn/c27/online_courseware/xty/instance/add_study_leaf/', 200, 'POST');
  ok('add_study_leaf 200 才算完成', Probe.okSince(0) === true);
  ok('叶子单条也查得到', Probe.leafSince(0).length === 1);
  Probe.note('https://www.yuketang.cn/c27/online_courseware/xty/instance/add_study_leaf/', 500, 'POST');
  ok('500 的叶子不算（但仍算见过）', Probe.leafSince(0).length === 1 && Probe.since(0).filter(h => h.kind === 'leaf').length === 2);
}

// 12. 接到雨课堂播放流程上：平台记了就收工，心跳没记完要说清
{
  ok('播放等待里有 leaf 判据', /ProgressProbe\.leafSince\(start\)\.length/.test(src));
  ok('leaf 命中就直接判完成', /平台已把本节记为已学（add_study_leaf 回执正常），不再等进度条刷新/.test(src));
  ok('只剩心跳时说清「在记账但没记完」', /平台收到 \$\{beats\} 次播放心跳，但还没把本节记为已学/.test(src));
  ok('心跳数量取自 beatSince', /ProgressProbe\.beatSince\(start\)\.length/.test(src));
}

console.log(`\n进度上报观测：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
