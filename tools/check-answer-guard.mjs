#!/usr/bin/env node
// 送达前体检：模型没答题而是回「无法确定」/反问时不能写进作业；英文题答中文要提示。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const pickIIFE = name => {
  const head = new RegExp('^(\\s*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '})();';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

const G = pickIIFE('AnswerGuard');
const v = (answer, question = '请简述数据库设计的三范式并说明各自作用') => G.verdict({ question, answer });

// ---------- 语言判定 ----------
ok('中文题干判为 zh', G.langOf('请简述数据库设计的三范式') === 'zh');
ok('英文题干判为 en', G.langOf('Write a short essay about your campus life.') === 'en');
ok('中英混排判为 mix', G.langOf('数据库SQL') === 'mix', G.langOf('数据库SQL'));
ok('空串判为 none', G.langOf('') === 'none');

// ---------- 正常答案要放行 ----------
{
  const r = v('三范式指 1NF 原子性、2NF 消除部分依赖、3NF 消除传递依赖，用于减少冗余与更新异常。');
  ok('正常中文答案放行', r.ok === true && r.code === 'ok', JSON.stringify(r));
  const r2 = v('First normal form removes repeating groups; second removes partial dependencies; third removes transitive ones.', 'Explain the three normal forms.');
  ok('正常英文答案放行', r2.ok === true && r2.code === 'ok', JSON.stringify(r2));
}

// ---------- 回避语 ----------
{
  const r = v('抱歉，我无法确定这道题的答案，建议你查看教材。');
  ok('「无法确定」被拦', r.ok === false && r.code === 'refusal', JSON.stringify(r));
  const r2 = v('需要更多信息才能作答，请提供课程上下文的完整内容。');
  ok('「需要更多信息」被拦', r2.ok === false && r2.code === 'refusal', JSON.stringify(r2));
  const r3 = v('题干不完整，无法识别具体问的是什么。');
  ok('「题干不完整」被拦', r3.ok === false && r3.code === 'refusal', JSON.stringify(r3));
  const r4 = v('建议人工核对本题参考答案后再填写。');
  ok('「建议人工」被拦', r4.ok === false && r4.code === 'refusal', JSON.stringify(r4));
}

// ---------- 反问 / 空白 ----------
{
  const r = v('你指的是哪个数据库产品的三范式？');
  ok('短反问被拦', r.ok === false && r.code === 'askback', JSON.stringify(r));
  const long = '第一范式要求字段原子化，这是所有关系库的基础要求。' + '需要结合具体表结构逐条核对。'.repeat(8) + '你希望我从哪张表开始？';
  const r2 = v(long);
  ok('长答案末尾带问号不算反问', r2.ok === true, JSON.stringify(r2));
  const r3 = v('……');
  ok('只有标点算空白', r3.ok === false && r3.code === 'empty', JSON.stringify(r3));
  const r4 = v('  \n ');
  ok('只有空白算空白', r4.ok === false && r4.code === 'empty', JSON.stringify(r4));
}

// ---------- 语言不匹配 ----------
{
  const r = v('三范式分别是第一范式、第二范式和第三范式，它们逐级消除冗余。', 'Write 100 words about the three normal forms in database design.');
  ok('英文题答中文标为 lang', r.ok === true && r.code === 'lang', JSON.stringify(r));
  ok('lang 只是提示，不拦写入', r.ok === true);
  const r2 = v('Normalization reduces redundancy step by step across three forms.', '请用英文简述三范式。');
  ok('中文题答英文不报警（可能是术语题）', r2.code === 'ok', JSON.stringify(r2));
}

// ---------- 接线 ----------
{
  ok('主观题写入前过体检', /const gate = AnswerGuard\.verdict\(\{ question: questionInput, answer: text \}\)/.test(src));
  ok('被拦时把模型原话留给人工', /主观题答案没写入：\$\{gate\.why\}。模型原话（\$\{text\.length\} 字，可直接改）：\$\{text\.slice\(0, 200\)\}/.test(src));
  ok('复核稿也要过体检', /AnswerGuard\.verdict\(\{ question: questionInput, answer: revised \}\)\.ok/.test(src));
  ok('填空逐空也过体检', /answers\.findIndex\(ans => !AnswerGuard\.verdict\(\{ question: '', answer: ans, minChars: 1 \}\)\.ok\)/.test(src));
  ok('单空被拦时说清是第几空', /第 \$\{vetoed \+ 1\} 空答的是/.test(src));
  ok('单个词不会被误判为空白', G.verdict({ question: '', answer: 'A', minChars: 1 }).ok === true);
  ok('填空里回「无法确定」会被拦', G.verdict({ question: '', answer: '无法确定', minChars: 1 }).ok === false);
  const gateAt = src.indexOf('const gate = AnswerGuard.verdict');
  const dryAt = src.lastIndexOf('if (opts.dryRun) return { dry: true, text };');
  ok('预演也走体检（体检在 dryRun 之前）', gateAt > 0 && dryAt > gateAt, `${gateAt} < ${dryAt}`);
}

console.log(`\n${pass} 通过 / ${fail} 失败`);
if (fail) process.exit(1);
