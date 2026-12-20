#!/usr/bin/env node
// 「已完成，跳过」一秒刷十几条（真机 00:51:15 一口气 17 条），一屏全是跳过，
// 观感等于脚本整晚什么都没干。LogFold 负责把连续的同类跳过折成一行。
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
  const code = src.slice(start, end + tail.length);
  return new Function(code + '\nreturn ' + name + ';')();
};

const LogFold = pickObject('LogFold');

// ---------- describe ----------
ok('空输入返回 null', LogFold.describe([]) === null);
ok('脏数据不会被算进去', LogFold.describe([{ index: 'x' }, null]) === null);

const one = LogFold.describe([{ index: 7, total: 20, title: '视频：函数极限', unit: '项' }]);
ok('单条保留原来的说法', one.text === '第 7/20 项「视频：函数极限」已完成，跳过', one.text);
ok('单条 count 为 1', one.count === 1);

const burst = LogFold.describe([99, 100, 101, 102].map(i => ({ index: i, total: 165, unit: '项' })));
ok('连续区间写成 第 X–Y 项共 N 个', burst.text === '第 99–102/165 项共 4 个已完成，跳过', burst.text);
ok('区间起止取到极值', burst.from === 99 && burst.to === 102);
ok('count 等于条数', burst.count === 4);

// 真机那一秒：第 99–115 项连着 17 条
const real = LogFold.describe(Array.from({ length: 17 }, (_, k) => ({ index: 99 + k, total: 165, unit: '项' })));
ok('真机 17 条压成一行', real.text === '第 99–115/165 项共 17 个已完成，跳过', real.text);

const gap = LogFold.describe([
  { index: 3, total: 10, unit: '题' }, { index: 5, total: 10, unit: '题' }
]);
ok('中间夹了别的项时说「其中 N 个」', gap.text === '第 3–5/10 题里 2 个已完成，跳过', gap.text);

const quiz = LogFold.describe([{ index: 1, total: 0, unit: '题' }, { index: 2, total: 0, unit: '题' }]);
ok('没有总数时不写 /0', !/\/0/.test(quiz.text), quiz.text);
ok('单位跟着调用方走', quiz.unit === '题' && /题共 2 个/.test(quiz.text));

// ---------- bucket ----------
const seen = [];
const bucket = LogFold.bucket({ windowMs: 0 }).onEmit(desc => seen.push(desc.text));
bucket.offer({ index: 1, total: 5, unit: '项' });
ok('窗口为 0 时立即吐（一次 offer 一次决定）', seen.length === 1, String(seen.length));
bucket.offer({ index: 2, total: 5, unit: '项' });
ok('第二次单独成行', seen.length === 2 && seen[1].startsWith('第 2/5'), seen[1]);

const seen2 = [];
const b2 = LogFold.bucket({ windowMs: 5000, max: 3 }).onEmit(desc => seen2.push(desc.text));
b2.offer({ index: 1, total: 9, unit: '项' });
b2.offer({ index: 2, total: 9, unit: '项' });
ok('窗口未到时不吐', seen2.length === 0);
ok('缓冲里有两条', b2.size() === 2);
b2.flush();
ok('flush 后吐一行', seen2.length === 1 && /第 1–2\/9 项共 2 个/.test(seen2[0]), seen2[0]);
ok('flush 后缓冲清空', b2.size() === 0);
b2.flush();
ok('空缓冲再 flush 不吐东西', seen2.length === 1);

const seen3 = [];
const b3 = LogFold.bucket({ windowMs: 9000, max: 2 }).onEmit(desc => seen3.push(desc.text));
b3.offer({ index: 1, total: 9, unit: '项' });
b3.offer({ index: 2, total: 9, unit: '项' });
ok('攒满 max 立即吐，不等窗口', seen3.length === 1);

// ---------- 接入点 ----------
ok('正常日志进门前先 flush，保证顺序', /const log = \(message, options\) => \{\n\s*SkipFold\.flush\(\);/.test(src));
ok('折叠器挂在 log 上', /SkipFold\.bucket = LogFold\.bucket\(\{ windowMs: 900 \}\)\.onEmit/.test(src));
ok('折叠器放模块级，运行器不再引用面板内的变量', /const SkipFold = \{/.test(src) && !/\bskipLog\s*[=.]/.test(src));
ok('课程队列的跳过走折叠', /SkipFold\.offer\(\{ index: count \+ 1, total: this\.source\.length, title, unit: '项' \}\);/.test(src));
ok('quiz 的跳过走折叠', /SkipFold\.offer\(\{ index: i \+ 1, total: items\.length, unit: '题' \}\);/.test(src));
ok('视频的跳过走折叠', /SkipFold\.offer\(\{ index: i \+ 1, total: videoBoxes\.length, unit: '个视频' \}\);/.test(src));
ok('折叠后的行按 item 的 mark 出前缀', /`\$\{desc\.mark \|\| '✅ '\}\$\{desc\.text\}`/.test(src));
ok('折叠掉的行数进统计', /RunStats\.logFolded \+= Math\.max\(0, Number\(desc\.count\) - 1\);/.test(src));

// ---------- 动词可换 ----------
const verb = LogFold.describe([{ index: 5, total: 40, unit: '项', verb: '按你的设置跳过', mark: '⏭️ ' }]);
ok('动词跟着 item 走', verb.text === '第 5/40 项按你的设置跳过', verb.text);
ok('mark 传得出来', verb.mark === '⏭️ ');
const verbRange = LogFold.describe([5, 6].map(i => ({ index: i, total: 40, unit: '项', verb: '按你的设置跳过', mark: '⏭️ ' })));
ok('批量时动词也在', verbRange.text === '第 5–6/40 项共 2 个按你的设置跳过', verbRange.text);
ok('默认动词仍是「已完成，跳过」', LogFold.describe([{ index: 1, total: 2, unit: '项' }]).verb === '已完成，跳过');
ok('默认 mark 是 ✅', LogFold.describe([{ index: 1, total: 2, unit: '项' }]).mark === '✅ ');

console.log(`\n${fail ? '❌' : '✅'} check-log-fold：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
