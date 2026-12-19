#!/usr/bin/env node
// 从 4.20.18 真机日志里翻出来的三个运行期问题：
// ①同一份作业被主循环和页面观察器并发跑两遍（12:12:56 与 12:12:59 各「开始处理作业 3.8.1」）；
// ②一次提交失败打 5 条日志、全被推到飞书群；③quiz 课件每节固定空等 15 秒 PhotoSwipe；
// ④结束自动上传没触发时群里没有任何线索。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
// 版本史那一行长注释里也提到这些词，统计日志点数前先剔掉
const body = src.replace(/^\s*version: '[^']*',.*$/m, '');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 作业互斥 ----------
ok('构造函数初始化 exerciseBusy', /this\.exerciseBusy = false;/.test(src));
ok('handleExercise 先判重再进主体', /if \(this\.exerciseBusy\) \{[\s\S]{0,200}?同一份作业已在处理中，跳过这次重复启动[\s\S]{0,200}?return true;/.test(src));
ok('主体被 try/finally 包住，异常也会解锁', /this\.exerciseBusy = true;\s*try \{\s*return await this\.handleExerciseOnce\(route\);\s*\} finally \{\s*this\.exerciseBusy = false;\s*\}/.test(src));
ok('原主体改名为 handleExerciseOnce', /async handleExerciseOnce\(route\) \{/.test(src));
ok('调用方仍只调 handleExercise', /await this\.handleExercise\(route\)/.test(src) && (src.match(/await this\.handleExerciseOnce\(route\)/g) || []).length === 1);

// ---------- 提交失败日志收敛 ----------
ok('不再单独打「已点击提交但未确认」', !/已点击「提交」，但未检测到成功提示\/确认弹窗/.test(src));
ok('不再单独打「本题未提交成功」', !/本题未提交成功，已停止继续作答/.test(src));
ok('保留一条可执行告警', /已点「提交」但没等到成功提示（诊断见上一行）/.test(src));
ok('仍保留提交诊断行', /🔍 提交诊断：弹窗/.test(src));
ok('仍保留「已停在未确认提交的题目上」', /⏸ 已停在未确认提交的题目上/.test(src));
const submitNoise = (body.match(/已停在当前题|提交诊断|已停在未确认提交的题目上/g) || []).length;
ok('提交失败链路日志点数收敛到 3 处', submitNoise === 3, `实际 ${submitNoise}`);

// ---------- PhotoSwipe 探测 ----------
ok('先探 6 秒而不是空等 15 秒', /Utils\.poll\(\(\) => this\.getPhotoSwipe\(\), \{ interval: 400, timeout: 6000 \}\)/.test(src));
ok('页面确有 .pswp 才续等 9 秒', /document\.querySelector\('\.pswp'\)[\s\S]{0,160}?timeout: 9000/.test(src));
ok('不再输出 15 秒文案', !/15秒内未检测到可用的 PhotoSwipe/.test(src));
ok('回退文案改成 6 秒', /6秒内未检测到可用的 PhotoSwipe/.test(src));

// ---------- 结束自动上传留原因 ----------
ok('未勾选时留原因', /「跑完后自动上传完整日志」没勾选/.test(src));
ok('没有可上传日志时留原因', /没有可上传的日志（上报未开启或日志为空）/.test(src));
ok('正常上传仍打「正在上传本次日志」', /📤 运行结束，正在上传本次日志/.test(src));

console.log(`\n运行期守卫：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
