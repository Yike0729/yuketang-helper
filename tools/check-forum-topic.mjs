#!/usr/bin/env node
// 讨论区题目识别：站点把「考核截止时间」和真题目排在一行，题目还更短。
// 这里固化 ForumText 的剥离 / 元信息判定 / 候选挑选 / 跑题判定四件事。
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

const F = new Function(moduleOf('ForumText') + '\nreturn ForumText;')();

let pass = 0;
let fail = 0;
const eq = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name} — 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`); }
};
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- clean：从混合文本里剥出题目 ----------
eq('剥掉尾部的截止时间与已发言',
  F.clean('讨论  谈一谈你对气韵的理解  考核截止时间：2027-01-31/23:59/星期日 已发言'),
  '谈一谈你对气韵的理解');
eq('无空格拼接时也能剥', F.clean('讨论谈一谈你对气韵的理解考核截止时间：2027-01-31/23:59/星期日'), '谈一谈你对气韵的理解');
eq('只有截止时间时剥成空串', F.clean('考核截止时间：2027-01-31/23:59/星期日'), '');
eq('正常题目原样返回', F.clean('谈一谈你对气韵的理解'), '谈一谈你对气韵的理解');
eq('去掉开头的「主题：」标签', F.clean('主题：谈谈你对儒家美育精神的理解'), '谈谈你对儒家美育精神的理解');

// ---------- isMeta：什么不是题目 ----------
ok('截止时间是元信息', F.isMeta('考核截止时间：2027-01-31/23:59/星期日'));
ok('「讨论区(113)」是标签不是题目', F.isMeta('讨论区(113)'));
ok('「正文」被排除', F.isMeta('正文'));
ok('纯日期被排除', F.isMeta('2027-01-31'));
ok('过短被排除', F.isMeta('讨论'));
ok('11 字的短题目不再被误杀', !F.isMeta('谈一谈你对气韵的理解'));
ok('13 字的短题目不再被误杀', !F.isMeta('谈谈你对儒家美育精神的理解'));
ok('含「成绩」的 meta 被排除', F.isMeta('成绩已发布，可查看'));

// ---------- pick：候选中挑题目 ----------
eq('跳过截止时间选到真题目',
  F.pick([{ text: '考核截止时间：2027-01-31/23:59/星期日' }, { text: '谈一谈你对气韵的理解' }]),
  '谈一谈你对气韵的理解');
eq('含问号的候选优先',
  F.pick([{ text: '谈一谈你对气韵的理解' }, { text: '你认为气韵在作品中如何体现？' }]),
  '你认为气韵在作品中如何体现？');
eq('全是元信息时返回空串', F.pick([{ text: '考核截止时间：2027-01-31/23:59' }, { text: '正文' }]), '');
eq('空候选返回空串', F.pick([]), '');
eq('纯字符串候选也支持', F.pick(['考核截止时间：2027-01-31', '气韵是什么']), '气韵是什么');

// ---------- offTopic：生成内容是否跑题 ----------
ok('谈发帖安排算跑题',
  F.offTopic('看到截止时间是1月31号，我打算提前几天就把讨论区的帖子发完，免得最后一天赶着交再碰上系统卡顿。', '谈一谈你对气韵的理解'));
ok('正常谈题目不算跑题', !F.offTopic('气韵是作品内在流动的神采，重在生机与格调，不执着于外形。', '谈一谈你对气韵的理解'));
ok('题目本身就在问截止时间时不误判', !F.offTopic('关于截止时间的安排，我建议提前一周交。', '截止时间怎么安排'));
ok('空回答不算跑题', !F.offTopic('', '谈一谈你对气韵的理解'));

console.log(`\n${fail ? '❌' : '✅'} 讨论区题目识别回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
