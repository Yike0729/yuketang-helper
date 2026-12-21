#!/usr/bin/env node
// 答案库：社区里最常被提的诉求是「我手里有答案，别让模型猜」（上游 issue #45）。
// 这里钉三件事：能认几种常见写法、认不出来不瞎猜、命中后不会把单选喂成多选。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const obj = name => {
  const start = src.indexOf(`  const ${name} = {`);
  if (start < 0) throw new Error('未找到模块 ' + name);
  const end = src.indexOf('\n  };\n', start);
  if (end < 0) throw new Error('模块 ' + name + ' 未闭合');
  return src.slice(start, end + 4);
};

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://zjy2.icve.com.cn/' });
const { window } = dom;
const storage = window.localStorage;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const build = () => {
  const Config = { storageKeys: { answerBank: 'ykt_answer_bank_v1' } };
  const Utils = { safeJSONParse: (raw, fallback) => { try { return JSON.parse(raw); } catch (_) { return fallback; } } };
  const factory = new Function('Config', 'Utils', 'localStorage', `${obj('AnswerBank')}\nreturn AnswerBank;`);
  storage.clear();
  return factory(Config, Utils, storage);
};

// 1. 三种常见写法都要认
{
  const Bank = build();
  const one = Bank.parse('1.A 2.B 3.C');
  ok('一行多题「1.A 2.B 3.C」', one.count === 3 && one.map['3'] === 'C' && one.skipped === 0, JSON.stringify(one.map));

  const lines = Bank.parse('1、A\n2: B\n3）C\n第4题 D');
  ok('逐行「1、A / 2: B / 3）C / 第4题 D」', lines.count === 4 && lines.map['4'] === 'D', JSON.stringify(lines.map));

  const range = Bank.parse('1-5 ABCDA');
  ok('区间「1-5 ABCDA」', range.count === 5 && range.map['1'] === 'A' && range.map['5'] === 'A', JSON.stringify(range.map));

  const range2 = Bank.parse('6~8 C,B,A');
  ok('区间带逗号「6~8 C,B,A」', range2.count === 3 && range2.map['7'] === 'B', JSON.stringify(range2.map));
}

// 2. 多选写法归一
{
  const Bank = build();
  ok('「7. A,C」归一为 A,C', Bank.parse('7. A,C').map['7'] === 'A,C');
  ok('「7. AC」也归一为 A,C', Bank.parse('7. AC').map['7'] === 'A,C');
  ok('字母小写、乱序、重复都归一', Bank.shape('c,a,a') === 'A,C', Bank.shape('c,a,a'));
  ok('超出 H 的字母被丢掉', Bank.shape('A,Z') === 'A', Bank.shape('A,Z'));
}

// 3. 认不出来的不硬猜，计入 skipped
{
  const Bank = build();
  const messy = Bank.parse('这题选A\n答案在书第 12 页\n1.A\n2.???');
  ok('乱行不计入题库', messy.count === 1 && messy.map['1'] === 'A', JSON.stringify(messy.map));
  ok('乱行被如实统计', messy.skipped >= 2, String(messy.skipped));
  ok('空文本得到空库', Bank.parse('').count === 0);
  ok('全空行不崩', Bank.parse('\n\n  \n').count === 0);
}

// 4. 题号越界 / 题号错位不串题
{
  const Bank = build();
  const map = Bank.parse('1.A 3.C').map;
  ok('第 2 题空着就取到空（不借用第 3 题）', Bank.lettersFor(map, 1) === '', Bank.lettersFor(map, 1));
  ok('第 1 题取到 A', Bank.lettersFor(map, 0) === 'A');
  ok('第 3 题取到 C', Bank.lettersFor(map, 2) === 'C');
  ok('超出范围返回空', Bank.lettersFor(map, 99) === '');
}

// 5. 单选位遇到多字母必须拒绝（否则会把两个字母勾进单选题）
{
  const Bank = build();
  ok('单选收单字母', Bank.accepts('A', false) === true);
  ok('单选拒多字母', Bank.accepts('A,C', false) === false);
  ok('多选收多字母', Bank.accepts('A,C', true) === true);
  ok('多选也拒空', Bank.accepts('', true) === false);
  ok('多选拒重复逗号', Bank.accepts('A,,C', true) === false);
}

// 6. 存取往返：计数、原文回填、清空
{
  const Bank = build();
  const parsed = Bank.parse('1.A 2.B');
  const saved = Bank.write(parsed.map, '1.A 2.B');
  ok('写进去成功', saved.ok === true && saved.count === 2);
  ok('读回来计数一致', Bank.count() === 2);
  ok('原文能回填输入框', Bank.text() === '1.A 2.B', Bank.text());
  Bank.clear();
  ok('清空后为 0', Bank.count() === 0 && Bank.text() === '');
}

// 7. 上限：不给 localStorage 塞爆
{
  const Bank = build();
  const many = {};
  for (let i = 1; i <= 2600; i++) many[String(i)] = 'A';
  const saved = Bank.write(many, 'x');
  ok('超过 2000 题按上限截断', saved.count === 2000 && Bank.count() === 2000, String(saved.count));
}

// 8. 存储坏掉 / 读不到时不能炸
{
  const Bank = build();
  storage.setItem('ykt_answer_bank_v1', '{{{不是 json');
  ok('存储被写坏时读成空库', Object.keys(Bank.read()).length === 0);
  ok('坏数据下 count 不抛错', Bank.count() === 0);
}

// 9. 接入位置：答案库必须排在缓存和模型之前
{
  const idxBank = src.indexOf('const fromBank = bankReady ? AnswerBank.shape');
  const idxCache = src.indexOf('const hit = cacheReady ? String(Store.getCachedAnswer');
  const idxAi = src.indexOf('maxTokens: 900');
  ok('先在答案库查', idxBank > 0 && idxCache > 0 && idxBank < idxCache);
  ok('答案库在问模型之前', idxBank > 0 && idxAi > 0 && idxBank < idxAi);
  ok('命中后不再进 pending（不问模型）', /picks\.push\(\{ index: i, letters: fromBank, bank: true \}\); bankHits\+\+; return;/.test(src));
  ok('抽模块单测里没有 AnswerBank 时不抛错（兜底为空库）', /const bankReady = typeof AnswerBank !== 'undefined'/.test(src) && /bankReady \? AnswerBank\.accepts\(fromBank, q\.multi\) : false/.test(src));
}

console.log(`\n答案库：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
