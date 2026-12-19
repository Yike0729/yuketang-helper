import fs from 'node:fs';
const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const start = src.indexOf('  const ExamTools = (() => {');
const end = src.indexOf('  })();', start);
if (end < 0) throw new Error('ExamTools 结束未找到');
const body = src.slice(start, end) + '  })();';
const ExamTools = new Function(`${body}\n return ExamTools;`)();

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { if (cond) { pass++; console.log('✅', name); } else { fail++; console.log('❌', name, extra); } };

// 须知“每空一词”识别（C3 现场写法：“2. 每个空填空一个完整的单词！”）
const noticeRe = src.match(/let oneWord = (\/[^\n]+?\/i)\.test\(text\);/);
check('须知正则已抽取', Boolean(noticeRe));
const re = new Function(`return ${noticeRe[1]};`)();
const cases = [
  ['2. 每个空填空一个完整的单词！', true],
  ['每个空格填一个完整的单词', true],
  ['每空一词', true],
  ['one word per blank', true],
  ['Please fill in one word only.', true],
  ['Each blank: fill in one word.', true],
  ['可以填多个词', false],
  ['', false],
];
for (const [text, want] of cases) {
  const got = re.test(text);
  check(`须知识别「${text.slice(0, 24)}」→ ${want}`, got === want, String(got));
}

// 单词化映射
const mapCases = [
  ['take measures', 'measures'],
  ['a piece of advice', 'advice'],
  ['give priority to', 'prioritize'],
  ['make a contribution to', 'contribute'],
  ['carry forward', 'promote'],
  ['take advantage of', 'utilize'],
  ['pay attention to', 'attend'],
];
for (const [input, want] of mapCases) {
  const got = ExamTools.toSingleWord(input);
  check(`toSingleWord(${input}) → ${want}`, got === want, String(got));
}
check('单词本身就是单词时不变', ExamTools.toSingleWord('virtues') === 'virtues');
check('空输入返回空', ExamTools.toSingleWord('') === '');

console.log(`\n${fail === 0 ? '✅' : '❌'} 须知/单词化回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
