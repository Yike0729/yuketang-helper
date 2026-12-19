#!/usr/bin/env node
// 配额是名额制：一道 1 分选择题和一道 10 分论述题花掉同一个名额。
// ScoreQuota 负责从题干读分值，并在名额不够做完剩下的题时，把低分题让出来。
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

const S = pickObject('ScoreQuota');

// ---------- parse ----------
ok('中文括号「（10 分）」', S.parse('请简述……（10 分）') === 10);
ok('英文括号「(5分)」', S.parse('Translation (5分)') === 5);
ok('方括号「【2分】」', S.parse('【2分】下列说法正确的是') === 2);
ok('小数分', S.parse('（2.5 分）讨论一下') === 2.5);
ok('「本题 8 分」这类写法', S.parse('本题 8 分，请作答') === 8);
ok('分钟不算分', S.parse('限时 10 分钟') === null);
ok('满分是整卷分，跳过', S.parse('满分 100 分，共 10 题') === null);
ok('没有分值返回 null', S.parse('下列说法正确的是') === null);
ok('空输入返回 null', S.parse('') === null);
ok('多个候选取最小值（题干里的小题分）', S.parse('（10 分）其中第一问（3 分）') === 3);
ok('超过 50 分当异常忽略', S.parse('（120 分）') === null);
ok('0 分不算有效分值', S.parse('（0 分）') === null);

// ---------- decide ----------
ok('分值读不到就照旧答', S.decide({ score: null, remaining: 0, left: 10 }) === 'answer');
ok('配额没上限时照旧答', S.decide({ score: 1, remaining: Infinity, left: 10 }) === 'answer');
ok('名额够做完剩下的题就照旧答', S.decide({ score: 1, remaining: 10, left: 10 }) === 'answer');
ok('名额不够 + 低分题 → 让位', S.decide({ score: 1, remaining: 3, left: 10 }) === 'skip');
ok('名额不够 + 高分题 → 照答', S.decide({ score: 10, remaining: 3, left: 10 }) === 'answer');
ok('正好等于阈值算高分', S.decide({ score: 3, remaining: 3, left: 10, floor: 3 }) === 'answer');
ok('阈值可调', S.decide({ score: 4, remaining: 3, left: 10, floor: 5 }) === 'skip');
ok('left 为 0 时不做判断', S.decide({ score: 1, remaining: 0, left: 0 }) === 'answer');

// ---------- 接入 ----------
ok('阈值常量存在', /const LOW_SCORE_FLOOR = (\d+);/.test(src));
ok('配额余量算得出小时/每日两支', /remainingQuota\(\) \{/.test(src));
ok('余量取两支更紧的那个', /remaining: Math\.min\(hourly, daily\)/.test(src));
ok('未启用反检测时不限制', /if \(!c\.enabled\) return \{ hourly: Infinity, daily: Infinity, remaining: Infinity \};/.test(src));
ok('主循环做题前先判分值', /ScoreQuota\.decide\(\{ score, remaining: quotaLeft, left: leftCount, floor: LOW_SCORE_FLOOR \}\)/.test(src));
ok('让位时进待办', /配额将尽，先让给高分题（可手动完成）/.test(src));
ok('让位时写清数字', /剩余名额 \$\{quotaLeft\} 不够后面 \$\{leftCount\} 题/.test(src));
ok('让位后换下一道未作答题，不停工', /if \(await this\.openNextUnansweredTab\(fingerprint\)\) \{/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-score-quota：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
