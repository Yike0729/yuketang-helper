#!/usr/bin/env node
// 同一个错误在一份作业里连撞 7 次（真机群里那份「响应解析失败：达到 max_tokens」），
// 说明旧的重试只是把参数一个字不改地重做一遍。ErrorLadder 把「错什么」映射到「下次改什么」。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const pickObject = name => {
  const head = new RegExp('^([ \\t]*)const ' + name + ' = \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '};';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

const L = pickObject('ErrorLadder');

// ---------- classify ----------
ok('截断认得出（openai）', L.classify(new Error('模型输出达到 max_tokens，被截断')) === 'truncation');
ok('截断认得出（finish_reason=length）', L.classify('响应解析失败: finish_reason=length') === 'truncation');
ok('截断认得出（anthropic stop_reason）', L.classify('输出达到上限') === 'truncation');
ok('鉴权失败不重试', L.classify('鉴权失败（HTTP 401）：API Key 无效') === 'auth');
ok('地址错误也算鉴权类', L.classify('HTTP 403 无权访问') === 'auth');
ok('超时单独一类', L.classify('请求 75s 无响应（deepseek-flash），已放弃本题并继续下一题') === 'timeout');
ok('网络错误算超时类', L.classify('网络错误') === 'timeout');
ok('解析失败', L.classify('响应解析失败: 返回不是 JSON') === 'parse');
ok('认不出的一律 other', L.classify('Unknown weird thing') === 'other');

// ---------- plan：截断 ----------
const t1 = L.plan('truncation', { attempt: 0, tokens: 600, strong: 'deepseek-v4-pro', usedStrong: false });
ok('截断第一次是放宽预算，不是原样重试', t1.action === 'retry-budget', t1.action);
ok('预算翻倍', t1.tokens === 1200, String(t1.tokens));
ok('说明里带新预算', /1200 tokens/.test(t1.note), t1.note);

const t0 = L.plan('truncation', { attempt: 0, tokens: 0, strong: '', usedStrong: false });
ok('没给预算时抬到 3000', t0.tokens === 3000, String(t0.tokens));

const t2 = L.plan('truncation', { attempt: 1, tokens: 6400, strong: '', usedStrong: false });
ok('上限封顶 8000', t2.tokens === 8000, String(t2.tokens));

const t3 = L.plan('truncation', { attempt: 2, tokens: 8000, strong: 'deepseek-v4-pro', usedStrong: false });
ok('两轮放宽仍截断就换强模型', t3.action === 'strong', t3.action);

const t4 = L.plan('truncation', { attempt: 2, tokens: 8000, strong: 'deepseek-v4-pro', usedStrong: true });
ok('强模型也救不了就认输', t4.action === 'give-up', t4.action);

const t5 = L.plan('truncation', { attempt: 2, tokens: 8000, strong: '', usedStrong: false });
ok('没配强模型直接认输，不空转', t5.action === 'give-up', t5.action);

// ---------- plan：解析 ----------
const p1 = L.plan('parse', { attempt: 0, strong: '', usedStrong: false });
ok('解析失败第一次加硬约束', p1.action === 'retry-strict', p1.action);
const p2 = L.plan('parse', { attempt: 1, strong: 'deepseek-v4-pro', usedStrong: false });
ok('解析失败第二次换强模型', p2.action === 'strong', p2.action);
const p3 = L.plan('parse', { attempt: 1, strong: '', usedStrong: false });
ok('没有强模型就收手', p3.action === 'give-up', p3.action);

// ---------- plan：其它 ----------
ok('鉴权失败一次都不重试', L.plan('auth', { attempt: 0 }).action === 'give-up');
ok('超时允许原样再试一次', L.plan('timeout', { attempt: 0 }).action === 'retry-plain');
ok('超时第二次收手', L.plan('timeout', { attempt: 1 }).action === 'give-up');
ok('未知错误不放大', L.plan('other', { attempt: 1 }).action === 'give-up');

// ---------- 接入 ----------
ok('存在阶梯作答方法', /async askAIWithLadder\(question, optionCount, overrides = \{\}\) \{/.test(src));
ok('阶梯最多四轮', /while \(attempt < 4\) \{/.test(src));
ok('重试一律绕过缓存', /if \(attempt > 0\) pass\.skipCache = true;/.test(src));
ok('stricter 提示带上「只输出最终答案」', /这一遍只输出最终答案本身，不要解释、不要分点、不要 Markdown、不要代码块/.test(src));
ok('认输时把最后的错误抛出去', /throw lastErr \|\| new Error\('AI 作答失败'\);/.test(src));
ok('作业主链走阶梯', /const aiText = await Solver\.askAIWithLadder\(questionInput, optionCount\);/.test(src));
ok('单题作答链走阶梯', /aiText = await Solver\.askAIWithLadder\(questionInput, options\.length\);/.test(src));
ok('每次调整都写一行日志，便于事后核对', (src.match(/🪜/g) || []).length >= 3);

console.log(`\n${fail ? '❌' : '✅'} check-error-ladder：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
