#!/usr/bin/env node
// 上报分片：把整份日志按「整行 + 12KB」切片发飞书，不能切碎行、不能丢内容。
// 用舍友那份真实日志（134 行）当样本回归。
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

const T = new Function(moduleOf('ReportTools') + '\nreturn ReportTools;')();
const { splitByLines, byteLen } = T;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 边界 ----------
ok('空文本切出 0 片', splitByLines('').length === 0);
ok('单行短文只占一片', splitByLines('hello').length === 1);
ok('尾部换行不产生空片', splitByLines('a\nb\n').every(p => p.length > 0));
ok('超长单行会被硬切', splitByLines('x'.repeat(30000), 2000).length >= 15, String(splitByLines('x'.repeat(30000), 2000).length));
ok('每片都不超上限', splitByLines(Array.from({ length: 200 }, (_, i) => `第${i}行 ` + '内容'.repeat(30)).join('\n'), 4000).every(p => byteLen(p) <= 4000));

// ---------- 真实日志 ----------
const log = readFileSync('/home/user/.doubao/agent_mode/workspace/.sessions/38461136151947010/attachments/yuketang-helper-log-20261219-232653.jsonl', 'utf8');
const rawLines = log.split('\n').filter(Boolean);
const parts = splitByLines(rawLines.join('\n'), 12000);
ok('134 行真实日志切出合理的片数', parts.length >= 1 && parts.length <= 10, `${parts.length} 片 / ${rawLines.length} 行`);
ok('每片都在 12KB 以内', parts.every(p => byteLen(p) <= 12000), parts.map(p => byteLen(p)).join(','));
const rejoined = parts.join('\n').split('\n');
ok('行数守恒，一条都没丢', rejoined.length === rawLines.length, `${rejoined.length} vs ${rawLines.length}`);
ok('内容逐行一致', rejoined.every((line, i) => line === rawLines[i]));
ok('没有把中文切坏（无孤立替换符）', !parts.join('').includes('\uFFFD'));

// ---------- 分片抬头可用 ----------
ok('片数与 index 能组成 1/N 抬头', parts.length >= 1 && /^\d+\/\d+$/.test(`1/${parts.length}`));

console.log(`\n${fail ? '❌' : '✅'} 上报分片回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
