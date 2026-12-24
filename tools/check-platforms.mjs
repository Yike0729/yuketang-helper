#!/usr/bin/env node
// 平台适配层：一套内核跑多站，站点差异只在适配器里。
// 这里钉住能不能认对站、认对页面、参数从 ?query 和 #hash 都取得出来——
// 认错站的后果是脚本在别人的考试页上动手，所以这条必须硬。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

const slice = (from, to) => {
  const a = src.indexOf(from);
  if (a < 0) throw new Error('未找到 ' + from);
  const b = to ? src.indexOf(to, a) : -1;
  if (to && b < 0) throw new Error('未找到 ' + to);
  return src.slice(a, b < 0 ? undefined : b);
};

const rel = slice('const PlatformUtil = {', 'const PlatformAdapters = [');
const adv = slice('const PlatformAdapters = [', '\n  PlatformAdapters.forEach(adapter => Platform.define(adapter));\n')
  + '\n  PlatformAdapters.forEach(adapter => Platform.define(adapter));\n';
const { Platform, PlatformAdapters } = new Function(rel + adv + '\nreturn { Platform, PlatformAdapters };')();

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const at = (host, path, search = '', hash = '') => ({ host, path, search, hash, href: `https://${host}${path}${search}${hash}` });

// ---- 认站 ----
ok('四个平台都注册上了', PlatformAdapters.length === 4 && Platform.all().length === 4, String(Platform.all().length));
ok('雨课堂域名认雨课堂', Platform.current(at('www.yuketang.cn', '/v2/web/index'))?.id === 'yuketang');
ok('广外 MOOC 也归雨课堂', Platform.current(at('gdufemooc.cn', '/pro/lms/1'))?.id === 'yuketang');
ok('学堂在线考试归雨课堂', Platform.current(at('examination.xuetangx.com', '/exam/1'))?.id === 'yuketang');
ok('智慧职教 MOOC 认 icve', Platform.current(at('mooc.icve.com.cn', '/study/courseLearn/process.html'))?.id === 'icve');
ok('职教云认 icve', Platform.current(at('zjy2.icve.com.cn', '/study/index.html'))?.id === 'icve');
ok('学习通认 chaoxing', Platform.current(at('mooc1.chaoxing.com', '/mycourse/studentcourse'))?.id === 'chaoxing');
ok('润尼尔实训认 ntvu', Platform.current(at('sysx.ntvu.edu.cn', '/ept/manage/learn/', '?traineeId=17197'))?.id === 'ntvu');
ok('非目标站返回 null', Platform.current(at('www.bing.com', '/')) === null);
ok('长得像但不是的平台不会被误认', Platform.current(at('yuketang.cn.evil.com', '/')) === null);
ok('icve 之外的 icve 子域不误认', Platform.current(at('sso.icve.com.cn', '/sso/auth')) === null);

// ---- 认页面 ----
const icve = PlatformAdapters.find(a => a.id === 'icve');
const cx = PlatformAdapters.find(a => a.id === 'chaoxing');
const ykt = PlatformAdapters.find(a => a.id === 'yuketang');

ok('雨课堂认 AI 学习空间', ykt.detectPage(at('www.yuketang.cn', '/ai-workspace/lms-graph/32219006')).kind === 'workspace');
ok('雨课堂认课程页', ykt.detectPage(at('www.yuketang.cn', '/v2/web/studentCards')).kind === 'course');
// 真机取证（ykt-取证-2026-12-21）里，学习报告页被认成了「课程页（视频 / 课件）」，面板跟着报
// 「本页没有播放器/题目/目录」。这两页只有进度统计，认成刷课页等于让人以为脚本坏了。
ok('雨课堂认学习报告页', ykt.detectPage(at('www.yuketang.cn', '/v2/web/studentLog/32219142', '?university_id=2613&tab=student_school_report')).kind === 'student-log');
ok('学习报告页标签写的是报告', /学习报告/.test(ykt.detectPage(at('www.yuketang.cn', '/v2/web/studentLog/32219142', '?tab=student_school_report')).label));
ok('学习日志页也认得', /学习日志/.test(ykt.detectPage(at('www.yuketang.cn', '/v2/web/studentLog/32219142')).label));
ok('学习日志页不再被当成课程页', ykt.detectPage(at('www.yuketang.cn', '/v2/web/studentLog/32219142')).kind !== 'course');
ok('学堂在线认试卷页', ykt.detectPage(at('examination.xuetangx.com', '/exam/paper/1')).kind === 'exam-paper');
ok('学堂在线认须知页', ykt.detectPage(at('examination.xuetangx.com', '/exam/1')).kind === 'exam-cover');

ok('icve 认作业作答页', icve.detectPage(at('mooc.icve.com.cn', '/study/workExam/testWork/testWork.html', '?workExamType=1&courseOpenId=abc')).kind === 'work-exam');
ok('icve 认课件学习页', icve.detectPage(at('mooc.icve.com.cn', '/study/courseLearn/resourcesStudy.html', '?courseOpenId=abc&cellId=def')).kind === 'study-resource');
ok('icve 认课程学习页', icve.detectPage(at('mooc.icve.com.cn', '/study/courseLearn/process.html', '?courseOpenId=abc')).kind === 'course-learn');
ok('icve 从 query 取 courseOpenId', icve.detectPage(at('mooc.icve.com.cn', '/study/courseLearn/process.html', '?courseOpenId=abc')).ids.courseOpenId === 'abc');
ok('icve 从 #hash 取 cellId', icve.detectPage(at('mooc.icve.com.cn', '/study/courseLearn/resourcesStudy.html', '?courseOpenId=abc', '#cellIdHash=xyz')).ids.cellId === 'xyz');
ok('icve 参数缺失时给空串而不是 undefined',
  icve.detectPage(at('mooc.icve.com.cn', '/study/index.html')).ids.courseOpenId === '');

ok('学习通认作业页', cx.detectPage(at('mooc1.chaoxing.com', '/work/doHomeWorkNew', '?courseId=1&workId=2')).kind === 'homework');
ok('学习通认章节任务点页', cx.detectPage(at('mooc1.chaoxing.com', '/knowledge/cards', '?courseId=1')).kind === 'study-cards');
ok('学习通考试页标成不建议自动作答', /不建议/.test(cx.detectPage(at('mooc1.chaoxing.com', '/exam/test/reVersionTestStartNew', '?courseId=1')).label));

// ---- 缺钩子的降级 ----
ok('没实现的钩子不抛异常，只返回 ok:false（雨课堂的播放钩子仍归原流程）', await (async () => {
  const r = await Platform.current(at('www.yuketang.cn', '/v2/web/index')).playMedia();
  return r && r.ok === false && /播放/.test(r.error);
})());
ok('已实现 detectPage 的适配器不带默认空壳', typeof icve.detectPage === 'function' && icve.detectPage(at('mooc.icve.com.cn', '/study/index.html')).kind !== 'other');

// ---- 脚本侧接线 ----
ok('@match 覆盖各平台',
  /@match\s+\*:\/\/mooc\.icve\.com\.cn\/\*/.test(src)
  && /@match\s+\*:\/\/zjy2\.icve\.com\.cn\/\*/.test(src)
  && /@match\s+\*:\/\/\*\.chaoxing\.com\/\*/.test(src)
  && /@match\s+\*:\/\/\*\.ntvu\.edu\.cn\//.test(src));
ok('boot 里先认平台再挂面板', /const platform = Platform\.current\(\);/.test(src));
ok('不在支持站点时不注入', /当前站点不在支持范围/.test(src));
// 启动提示跟着页面走（雨课堂是刷课、职教云 v2 首页是进第一节），断言「接到了任务引擎」而不是某句固定文案
ok('新平台按钮接到任务引擎，不是假按钮', /MultiTask\.run\(platform\.id/.test(src) && /点「\$\{plan\.action\}」/.test(src));

console.log(`\n平台适配：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
