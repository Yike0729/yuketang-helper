#!/usr/bin/env node
// 4.20.20「整体逻辑」改造的守卫：
// ① 失败结局统一查 StepPolicy 表，不再各写一份 break / return；
// ② 作业里一道题卡住（提交没确认 / 提交成功但页面没切题）不再让整份作业剩下全不做；
// ③ 课件新标签没接管时先复查完成态，不再出现「记为需人工」下一行紧跟「已完成，跳过」。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 抽出 StepPolicy 模块 ----------
const m = src.match(/^([ \t]*)const StepPolicy = \(\(\) => \{/m);
if (!m) {
  console.error('❌ 没找到 StepPolicy 模块');
  process.exit(1);
}
const indent = m[1];
const start = src.indexOf(m[0]);
const end = src.indexOf('\n' + indent + '})();', start);
const code = src.slice(start, end + ('\n' + indent + '})();').length);
const StepPolicy = new Function(code.replace(/^[ \t]*const /, 'const ') + '\nreturn StepPolicy;')();

ok('模块导出 RULES 与 decide', Boolean(StepPolicy.RULES) && typeof StepPolicy.decide === 'function');

// ---------- 表本身 ----------
const actions = new Set(Object.values(StepPolicy.RULES).map(r => r.action));
ok('结局只允许 manual / stop / retry', [...actions].every(a => ['manual', 'stop', 'retry'].includes(a)), [...actions].join(','));
ok('每条规则都有中文说明', Object.values(StepPolicy.RULES).every(r => typeof r.note === 'string' && r.note.length >= 4));
ok('作业提交没确认是「记待办」而不是停工', StepPolicy.decide('exercise', 'submit-unconfirmed').action === 'manual');
ok('提交成功但没切题同样记待办', StepPolicy.decide('exercise', 'no-auto-switch').action === 'manual');
ok('找不到作业容器仍然停工', StepPolicy.decide('exercise', 'no-container').action === 'stop');
ok('配额/冷却仍然停工', StepPolicy.decide('exercise', 'quota').action === 'stop');
ok('课件没接管记待办', StepPolicy.decide('courseware', 'no-handoff').action === 'manual');
ok('未登记情况默认记待办，不整门课停死', StepPolicy.decide('video', 'unknown-reason').action === 'manual');
ok('返回值带上规则键，便于日志定位', StepPolicy.decide('exercise', 'quota').key === 'exercise/quota');

// ---------- 作业循环：卡题不再 break ----------
const loopStart = src.indexOf('async handleExerciseOnce(route) {');
const loopEnd = src.indexOf('async movePast', loopStart) > 0 ? src.indexOf('async movePast', loopStart) : src.indexOf('点击左侧“课件”项', loopStart);
const loop = src.slice(loopStart, loopEnd);
ok('提交没确认查表决定去留', /StepPolicy\.decide\('exercise', 'submit-unconfirmed'\)/.test(loop));
ok('提交成功未切题查表决定去留', /StepPolicy\.decide\('exercise', 'no-auto-switch'\)/.test(loop));
const noSwitchIdx = loop.indexOf("StepPolicy.decide('exercise', 'no-auto-switch')");
const noSwitchTail = loop.slice(noSwitchIdx, noSwitchIdx + 700);
ok('未切题后先换下一道未作答题', /openNextUnansweredTab\(baseline\)/.test(noSwitchTail));
ok('未切题后继续作答而不是结束整份作业', /continue;/.test(noSwitchTail));
const submitIdx = loop.indexOf("StepPolicy.decide('exercise', 'submit-unconfirmed')");
const submitTail = loop.slice(submitIdx, submitIdx + 700);
ok('提交没确认后同样换下一道未作答题', /openNextUnansweredTab\(baseline\)/.test(submitTail));
ok('提交没确认后继续作答', /continue;/.test(submitTail));
ok('卡住的题记进 stuckNotes', /stuckNotes\.push\(label\)/.test(loop) && /const stuckNotes = \[\];/.test(loop));
ok('结尾汇总卡住的题', /本次作业有 \$\{stuckNotes\.length\} 道题没能确认完成/.test(loop));
ok('卡住的题同时进 manualItems', /this\.manualItems\.push\(`\$\{label\}：\$\{policy\.note\}/.test(loop) || /this\.manualItems\.push\(`\$\{label\}：\$\{submitPolicy\.note\}/.test(loop));
ok('不再出现「已停止继续作答以避免重复切题」', !/提交后未检测到页面自动切题，已停止继续作答/.test(src));
ok('慢一拍时先多等 6 秒再判死', /waitNextQuestion\(baseline, 6000\)/.test(loop));

// ---------- 调用方：停在作业上，但说明其余题已处理 ----------
ok('调用方不再说「没有切换下一节」', !/没有切换下一节/.test(src));
ok('调用方说明其余题目已处理完', /本节有题目提交未确认：其余题目已处理完/.test(src));

// ---------- 课件：先复查完成态 ----------
const cwIdx = src.indexOf('两次尝试后仍未检测到新标签接管');
const cwBlock = src.slice(Math.max(0, cwIdx - 900), cwIdx);
ok('失败前先复查点击后的完成态', /getAiLeafState\(candidate\)/.test(cwBlock) && /afterClick\.completed/.test(cwBlock));
const checkIdx = src.indexOf('const afterClick = getAiLeafState(candidate);');
const manualIdx = src.indexOf('this.manualItems.push(`第 ${count + 1} 项「${itemTitle}」：课件新标签没有接管');
ok('复查在记待办之前', checkIdx > 0 && manualIdx > checkIdx, `check=${checkIdx} manual=${manualIdx}`);
ok('复查命中时直接当完成、不进待办', /点击后站点已标记完成，不必等新标签/.test(src));

console.log(`\n整体逻辑守卫：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
