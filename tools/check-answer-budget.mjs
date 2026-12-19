#!/usr/bin/env node
// 主观题答案长度预算：10 分的简述题被写成 1500 字九段式、复核还继续加长（1297→1864 字），
// 这里固化「按分值与题型给字数区间」「复核最多长 5%」两件事。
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

const B = new Function(moduleOf('AnswerBudget') + '\nreturn AnswerBudget;')();

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 分值区间 ----------
const s10 = B.budget(10, '请简述在创建学生成绩管理数据库时，为什么先设计好 Schema。');
ok('10 分简述题上限压到 300 字内', s10.max <= 300, `${s10.min}–${s10.max}`);
ok('10 分简述题不再允许千字长文', s10.max < 1000, String(s10.max));
ok('简述题风格标记为 brief', s10.style === 'brief', s10.style);

const s20 = B.budget(20, '试论述数据库规范化理论的演进与工程取舍。');
ok('20 分论述题允许展开', s20.min >= 450 && s20.max >= 700, `${s20.min}–${s20.max}`);
ok('论述题风格标记为 essay', s20.style === 'essay', s20.style);

const s2 = B.budget(2, '名词解释：主键。');
ok('2 分小题区间很短', s2.max <= 180, `${s2.min}–${s2.max}`);

const sNo = B.budget(0, '请说明你的理解。');
ok('无分值时有兜底区间', sNo.min > 0 && sNo.max >= sNo.min, `${sNo.min}–${sNo.max}`);

const sEssay = B.budget(5, '请比较 3NF 与 BCNF 的区别。');
ok('比较题放宽到 essay', sEssay.style === 'essay', sEssay.style);

const sWrite = B.budget(15, 'Write an essay about your campus life.');
ok('写作题标记为 written', sWrite.style === 'written', sWrite.style);
ok('写作题至少给到 400 字', sWrite.max >= 400, String(sWrite.max));

// ---------- 区间自洽 ----------
const bad = B.budget(1, '简述并论述并分析');
ok('区间永不倒挂', bad.max >= bad.min, `${bad.min}–${bad.max}`);
ok('token 预算与字数匹配', s10.tokens < s20.tokens, `${s10.tokens} vs ${s20.tokens}`);
ok('token 预算有上限', B.budget(100, '论述').tokens <= 2600, String(B.budget(100, '论述').tokens));
ok('token 预算有下限', B.budget(0.5, '名词解释').tokens >= 900, String(B.budget(0.5, '名词解释').tokens));

// ---------- 复核长度闸 ----------
ok('复核上限是初稿的 105%', B.reviewCap(1297) === Math.ceil(1297 * 1.05), String(B.reviewCap(1297)));
ok('1297 字的初稿，1864 字的复核稿会被拦掉', 1864 > B.reviewCap(1297));
ok('小幅纠错（+3%）可以通过', Math.ceil(1297 * 1.03) <= B.reviewCap(1297));
ok('空初稿有最小闸值', B.reviewCap(0) >= 60, String(B.reviewCap(0)));

// ---------- 风格句 ----------
ok('简述题风格句要求不写结论段', /不写结论段/.test(B.styleLine('brief')));
ok('默认风格句反对套模板', /模板/.test(B.styleLine('plain')));
ok('论述题风格句限定点数', /3–5 点/.test(B.styleLine('essay')));

console.log(`\n${fail ? '❌' : '✅'} 主观题长度预算回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
