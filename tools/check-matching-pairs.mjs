#!/usr/bin/env node
// 英语词汇/短语配对题的输出上限：旧公式 expectedRows*40+400 对 5 个编号只给 600 tokens，
// 模型光思考就要三百多（真机日志：14 字 / 出 359 tokens），一天 5 次里 4 次撞上限被截断。
// 这里固化「按行数留思考空间、下限 1600」「撞上限自动放宽一倍重试」「只把真截断当截断」三件事。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

const moduleOf = name => {
  const re = new RegExp('^([ \\t]*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = src.match(re);
  if (!m) throw new Error('未找到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const end = src.indexOf('\n' + indent + '})();', start);
  if (end < 0) throw new Error('模块 ' + name + ' 未正常闭合');
  return src.slice(start, end + ('\n' + indent + '})();').length);
};

const MP = new Function(moduleOf('MatchingPairs') + '\nreturn MatchingPairs;')();

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 输出预算 ----------
ok('5 个编号不再只给 600 tokens', MP.outputBudget(5) > 600, String(MP.outputBudget(5)));
ok('5 个编号给到 3200（下限）', MP.outputBudget(5) === 3200, String(MP.outputBudget(5)));
ok('8 个编号也按下限给足 3200', MP.outputBudget(8) === 3200, String(MP.outputBudget(8)));
ok('20 个编号 2800 → 抬到下限 3200', MP.outputBudget(20) === 3200, String(MP.outputBudget(20)));
ok('编号数未知时退回下限', MP.outputBudget(0) === 3200 && MP.outputBudget(undefined) === 3200);
ok('行数再多也封顶 8000', MP.outputBudget(200) === 8000, String(MP.outputBudget(200)));
ok('旧公式 5*40+400=600 已不再出现', !/expectedRows \* 40 \+ 400/.test(src));

// ---------- 截断判定 ----------
ok('认出「模型输出达到 max_tokens，被截断」', MP.isTruncation(new Error('响应解析失败: 模型输出达到 max_tokens，被截断')));
ok('认出 finish_reason=length', MP.isTruncation({ message: 'finish_reason: length' }));
ok('不把 undefined.length 当截断', MP.isTruncation(new Error("Cannot read properties of undefined (reading 'length')")) === false);
ok('普通网络错误不算截断', MP.isTruncation(new Error('Failed to fetch')) === false);

// ---------- 重试落地 ----------
ok('初答撞上限放宽一倍重试，最多放宽两轮', /配对作答达到输出上限（\$\{budget\} tokens）被截断，放宽到 \$\{next\} tokens 重试（\$\{attempt \+ 1\}\/2）/.test(src) && /attempt < 2 && budget < MatchingPairs\.CEIL/.test(src));
ok('复核撞上限也会放宽重试', /reviewBudget = Math\.min\(4000, reviewBudget \* 2\)/.test(src));
ok('复核预算复用初稿预算而不是另算一份更小的', /let reviewBudget = budget;/.test(src));

// ---------- 截断不让整题白跑 ----------
ok('两种 API 格式都把已生成的内容挂到错误上', (src.match(/err\.partial = answerText;/g) || []).length === 2,
  String((src.match(/err\.partial = answerText;/g) || []).length));
ok('错误包装会透出 partial', /if \(e\.partial\) wrapped\.partial = e\.partial;/.test(src));
ok('截断后先按已有内容解析', /const salvaged = truncated && err && err\.partial/.test(src));
ok('解析出的行够数就直接用，不再重试', /if \(salvaged\.length && \(!expectedRows \|\| salvaged\.length >= expectedRows\)\)/.test(src));
ok('抢救成功会写一行日志', /配对作答被截断，但截断前已写出/.test(src));
ok('抢救在放宽重试之前', src.indexOf('配对作答被截断，但截断前已写出') < src.indexOf('放宽到 ${next} tokens 重试'));

// ---------- 词库直接给文本、答案前置、截断留证 ----------
ok('把页面文本里的词库一起给模型', /const boardHint = boardText \?/.test(src) && /题目原文（从页面读到的文本，词库与编号以这份为准/.test(src));
ok('提示里要求第一行就是答案', /第一行就是第 1 个编号的两个字母/.test(src));
ok('提示里禁止前后文与重复输出', /不许重复输出同一组答案/.test(src));
ok('有极简版提示，第三次起使用', /const minimalPrompt =/.test(src) && /const useMinimal = attempt >= 2;/.test(src));
ok('极简那轮预算压到 4000', /Math\.min\(budget, 4000\)/.test(src));
ok('截断时打出已生成字数与开头', /截断在 \$\{budgetForCall\} tokens，已生成/.test(src) && /开头是「/.test(src));

console.log(`\n词汇配对上限：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
