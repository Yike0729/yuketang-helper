#!/usr/bin/env node
// 待办按原因归组（ManualDigest）与「题块附近有没有编辑器」的线索描述（Nearby）。
// 这两个模块只做纯计算：一个把 {code,label} 归成「认不出作答区 3（第 2、5、9 题）、跨域 iframe 1（第 7 题）」，
// 一个把候选编辑器的几何关系说成一句话，方便下一次真机日志判断该不该加兜底。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// IIFE 版模块：const X = (() => { ... })();
const pickIife = name => {
  const head = new RegExp('^(\\s*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('模块未找到 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '})();';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

const Digest = pickIife('ManualDigest');
const Nearby = pickIife('Nearby');

// ---------- ManualDigest ----------
ok('空列表不出行', Digest.line([]) === '');
ok('同原因合并成一条', Digest.group([{ code: 'no-control', label: '第 2 题' }, { code: 'no-control', label: '第 5 题' }]).length === 1);
ok('合并后计数正确', Digest.group([{ code: 'no-control', label: '第 2 题' }, { code: 'no-control', label: '第 5 题' }])[0].count === 2);
ok('按首次出现排序，不按字母', Digest.group([
  { code: 'quota', label: '第 1 题' }, { code: 'no-control', label: '第 2 题' }, { code: 'quota', label: '第 3 题' }
]).map(g => g.code).join(',') === 'quota,no-control');
ok('原因说人话', Digest.group([{ code: 'audio-record', label: '第 9 题' }])[0].label === '口语/录音题');
ok('没登记的原因也不丢', Digest.group([{ code: 'something-new', label: '第 4 题' }])[0].label === '其它情况');
ok('一行里带原因、题数、题号', Digest.line([
  { code: 'no-control', label: '第 2 题' }, { code: 'no-control', label: '第 5 题' }, { code: 'cross-origin-frame', label: '第 7 题' }
]) === '认不出作答区 2（第 2 题、第 5 题）、跨域 iframe 1（第 7 题）', Digest.line([
  { code: 'no-control', label: '第 2 题' }, { code: 'no-control', label: '第 5 题' }, { code: 'cross-origin-frame', label: '第 7 题' }
]));
const many = Array.from({ length: 7 }, (_, i) => ({ code: 'no-control', label: `第 ${i + 1} 题` }));
ok('题号太多时只列 4 个并写「等」', /第 1 题、第 2 题、第 3 题、第 4 题 等/.test(Digest.line(many)), Digest.line(many));
ok('没有题号时退化成「N 题」', Digest.line([{ code: 'no-control', label: '' }, { code: 'no-control', label: '' }]) === '认不出作答区 2 题');
ok('同一个题号不会被吞掉', Digest.group([{ code: 'quota', label: '第 3 题' }, { code: 'quota', label: '第 3 题' }])[0].labels.length === 2);

// ---------- Nearby ----------
const block = { top: 1000, height: 400 }; // 题块 1000–1400
ok('题块内重叠的编辑器优先', Nearby.scan([{ top: 800, height: 100 }, { top: 1100, height: 120 }], block)[0].inBlock === true);
ok('都在题块外时取更近的', Nearby.scan([{ top: 2000, height: 100 }, { top: 1500, height: 100 }], block)[0].gap === 100);
ok('下方候选报「下方」与距离', Nearby.scan([{ top: 1500, height: 100 }], block)[0].side === '下方');
ok('上方候选报「上方」', Nearby.scan([{ top: 800, height: 100 }], block)[0].side === '上方');
ok('重叠候选距离算 0', Nearby.scan([{ top: 1200, height: 100 }], block)[0].gap === 0);
ok('没有候选时不写线索', Nearby.describe([], block) === '');
ok('线索里说清楚是哪儿、多远', Nearby.describe([{ top: 1480, height: 120 }], block).startsWith('题块下方 80px 有编辑器'));
ok('线索里带「未采用」的理由', /未采用/.test(Nearby.describe([{ top: 1480, height: 120 }], block)));
ok('多个候选时报总数', /共 2 个/.test(Nearby.describe([{ top: 1480, height: 100 }, { top: 1700, height: 100 }], block)));

// ---------- 接线 ----------
ok('题型跳过的八处原因都进 manualReasons', (src.match(/this\.manualReasons\.push\(\{ code: '/g) || []).length === 8,
  String((src.match(/this\.manualReasons\.push\(\{ code: '/g) || []).length));
ok('结尾两处都打印按原因归组', (src.match(/按原因：\$\{digest\}/g) || []).length === 2);
ok('归组为空时不打空行', /if \(digest\) panel\.log\(/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-manual-digest：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
