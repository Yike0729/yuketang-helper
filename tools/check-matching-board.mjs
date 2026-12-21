#!/usr/bin/env node
// 真机这道题的完整题面 + 同学交上去的答案，做成固定夹具，钉住三件事：
// ①题面能被数出 5 个编号；②「LH/CA/QK/JE/IF」这种每行两字母能被解析；③乱码中文不影响编号识别。
// 题面里的中文提示是站点加密字体解出来的乱码（原样照抄同学复制的内容），这正是真机上模型读不懂的部分。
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

const ET = new Function(moduleOf('ExamTools') + '\nreturn ExamTools;')();

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const BOARD = `1.主观题(10分)
Read the words and expressions about hobbies. Find the items equivalent to those given in Chinese in the box.

A-commute
B- road trip
C- arrival
D- departure
E- tour guide
F- customs officer
G- round trip
H- one-way ticket
l-baggage
J- check-in
K- transfer
L- platform
M- travel the world
N- wanderlust
O- package tour
P- tourist office
Q- destination
Examples: (D)启做(P) 升量疾化咨询甲

1.（）约花  （）别做验
2.（）身眼  （）气勤
3.（）乐共担  （）除乘
4.（） 登余甲 （）行量
5.（）收便  （）号剂剂折`;

const ANSWER = 'LH\nCA\nQK\nJE\nIF';

// ---------- 题面识别 ----------
ok('题面数出 5 个编号', ET.countMatchingRows(BOARD) === 5, String(ET.countMatchingRows(BOARD)));
ok('示例行不被算成编号', ET.countMatchingRows('Examples: (D)启做(P) 升量') === 0);
ok('单行只有编号没括号时不瞎算', ET.countMatchingRows('1. 这道题没有括号') === 0);

// ---------- 答案解析 ----------
const pairs = ET.normalizeMatchingPairs(ANSWER, { expectedRows: 5 });
ok('LH/CA/QK/JE/IF 解析成 5 行', pairs.length === 5, JSON.stringify(pairs));
ok('每行保留两个字母', pairs[0] === 'LH' || (Array.isArray(pairs[0]) && pairs[0].join('') === 'LH'), JSON.stringify(pairs[0]));
ok('行数不足 5 行被拒', ET.normalizeMatchingPairs('LH\nCA\nQK', { expectedRows: 5 }).length === 0);
ok('同一行两个字母相同时被拒', ET.normalizeMatchingPairs('LH\nCA\nQK\nJE\nII', { expectedRows: 5 }).length === 0);

// ---------- 一行一问的单行校验：字母必须落在词库 A–Q 内 ----------
const allowed = new Set();
BOARD.replace(/(^|\n)\s*([A-Za-z])\s*[-–—.、]\s*\S/g, (all, lead, cap) => { allowed.add(cap.toUpperCase()); return all; });
if (allowed.size >= 10) {
  const maxCode = Math.max(...[...allowed].map(c => c.charCodeAt(0)));
  for (let code = 65; code <= Math.min(maxCode, 90); code++) allowed.add(String.fromCharCode(code));
}
ok('词库字母取到 A–Q 共 17 个', allowed.size === 17, `${allowed.size}：${[...allowed].join('')}`);
ok('小写 l-baggage 被补成 I，答案里的 I 不会被打回', allowed.has('I') && allowed.has('Q'));
const inBank = (a, b) => a !== b && allowed.has(a) && allowed.has(b);
ok('LH 在词库内', inBank('L', 'H'));
ok('CA 在词库内', inBank('C', 'A'));
ok('XY 不在词库内，应被打回', !inBank('X', 'Y'));
ok('答案里每行都落在词库内', ANSWER.split('\n').every(line => inBank(line[0], line[1])));

// ---------- 提示词与兜底接线 ----------
ok('提示里点明中文是乱码、要去看图', /站点用随机加密字体换掉了中文/.test(src) && /中文一律只看截图/.test(src));
ok('提示里要求英文词库以文本为准', /英文词库 A–Q 以这份文本为准/.test(src));
ok('有一行一问的兜底', /const askRowsOneByOne = async \(\) => \{/.test(src));
ok('单行请求预算 1500，截断后放宽到 3000', /maxTokens: k \? 3000 : 1500,/.test(src));
ok('单行请求要求不要逐个分析选项', /不要逐个分析选项/.test(src));
ok('一行一问会校验字母落在词库内', /allowedLetters\.size \|\| \(allowedLetters\.has\(a\)/.test(src));
ok('整题请求失败后改一行一问', /改成一行一问：\$\{expectedRows\} 次小请求/.test(src));
ok('一行一问凑不齐就明确交人工', /一行一问也没凑齐/.test(src));

// ---------- 随机加密字体：中文每次复制都不一样 ----------
// 同一道题，两次从页面复制出来的中文提示完全不同（真机实测），英文词库不变。
const BOARD_AGAIN = BOARD
  .replace('（）约花  （）别做验', '（）执践  （）议例技')
  .replace('（）身眼  （）气勤', '（）本训  （）半勤')
  .replace('（）乐共担  （）除乘', '（）究标巴  （）约乘')
  .replace('（D)启做(P) 升量疾化咨询甲', '（D)启例(P) 蛋与毒五咨询志');

ok('两次复制的题面中文确实不同', BOARD !== BOARD_AGAIN);
ok('两次都还能数出 5 个编号', ET.countMatchingRows(BOARD_AGAIN) === 5, String(ET.countMatchingRows(BOARD_AGAIN)));

// 指纹用的稳定特征：编号数 + 英文词库。两次乱码不同，特征必须一致，否则预演答案回填永远作废。
const stableOf = text => {
  const words = (text.match(/[A-Za-z][A-Za-z'’\-]*(?:\s+[A-Za-z][A-Za-z'’\-]*){0,2}/g) || [])
    .join(' ').toLowerCase().slice(0, 600);
  return `matching|${ET.countMatchingRows(text)}|${words}`;
};
ok('两次乱码的稳定指纹一致', stableOf(BOARD) === stableOf(BOARD_AGAIN));
ok('英文词库确实进了指纹', /commute/.test(stableOf(BOARD)) && /destination/.test(stableOf(BOARD)));
ok('代码里配对题走稳定指纹', /if \(rows > 0\) \{/.test(src) && /return `matching\|\$\{rows\}\|\$\{words\}`;/.test(src));
ok('题面文本在没解出字体时剔掉中文乱码行', src.includes('.filter(line => line && (fontDecoded || !/[\\u3400-\\u9fff]/.test(line)))'));
ok('提示里明确别拿文本中文对截图', /凡是从页面复制出来的中文都是错的，不要拿它跟截图对/.test(src));

console.log(`\n词汇配对真机夹具：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
