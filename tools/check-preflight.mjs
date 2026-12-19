#!/usr/bin/env node
// 预演清单：先把答案算出来放着，回填时按题干指纹逐题认领。
// 这里只测纯数据层（哈希/查找/过期/序列化），不碰 DOM。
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

const P = pickObject('Preflight');

// ---------- 有效期与键名 ----------
ok('清单 30 分钟过期', P.TTL === 30 * 60 * 1000, String(P.TTL));
ok('清单走独立键，不和答案缓存混用', P.KEY === 'ykt_preflight_v1', P.KEY);

// ---------- hash ----------
const fpA = '请简述在创建学生成绩管理数据库时，为什么要先设计好 Schema';
const fpB = 'MySQL 中如何创建一个数据库并指定字符集为 utf8mb4';
ok('同一题干哈希稳定', P.hash(fpA) === P.hash(fpA));
ok('哈希是 8 位十六进制', /^[0-9a-f]{8}$/.test(P.hash(fpA)), P.hash(fpA));
ok('不同题干哈希不同', P.hash(fpA) !== P.hash(fpB));
ok('空串也有确定哈希', P.hash('') === P.hash(''), P.hash(''));

// ---------- make ----------
const entry = P.make({ fingerprint: fpA, index: 8, no: '第 9 题', kind: 'subjective', answer: '因为 Schema 决定了表结构与约束。' });
ok('条目记下指纹', entry.fp === P.hash(fpA));
ok('条目记下题号与题型', entry.no === '第 9 题' && entry.kind === 'subjective');
ok('条目记下时间戳', typeof entry.at === 'number' && entry.at > 0);
ok('条目留一段题干样本便于人工核对', entry.sample === fpA.slice(0, 24), entry.sample);
ok('没收题型时按选择题记', P.make({ fingerprint: fpB }).kind === 'choice');

// ---------- find ----------
const list = [
  P.make({ fingerprint: fpA, kind: 'subjective', answer: 'A 的答案' }),
  P.make({ fingerprint: fpB, kind: 'choice', answer: 'B' })
];
ok('按题干找回同一条', P.find(list, fpA)?.answer === 'A 的答案');
ok('题干变了就认不出（宁可重算也不错填）', P.find(list, '换了一道题') === null);
ok('空清单返回 null，不抛错', P.find([], fpA) === null);
ok('非数组也返回 null', P.find(null, fpA) === null);

// ---------- prune ----------
const now = Date.now();
const fresh = { fp: 'deadbeef', at: now - 5 * 60 * 1000 };
const stale = { fp: 'cafebabe', at: now - 31 * 60 * 1000 };
ok('半小时内保留', P.prune([fresh, stale], now).length === 1);
ok('留下的就是没过期那条', P.prune([fresh, stale], now)[0].fp === 'deadbeef');
ok('过期的被剔掉', P.prune([stale], now).length === 0);
ok('刚好 30 分钟仍算有效', P.prune([{ fp: 'x', at: now - P.TTL }], now).length === 1);
ok('坏条目（没时间戳）被剔掉', P.prune([{ fp: 'x' }, null], now).length === 0);

// ---------- 序列化 ----------
const dumped = P.dump(list);
ok('dump 出来是 JSON', (() => { try { JSON.parse(dumped); return true; } catch (_) { return false; } })());
ok('dump 带版本号', JSON.parse(dumped).v === 1);
const parsed = P.parse(dumped);
ok('往返后条目数一致', parsed.items.length === 2);
ok('往返后答案没丢', P.find(parsed.items, fpA)?.answer === 'A 的答案');
ok('垃圾内容解析成 null，不抛错', P.parse('{{{') === null);
ok('缺 items 的 JSON 也当无效', P.parse('{"v":1}') === null);

// ---------- read / write（假 store） ----------
const mem = new Map();
const store = { getItem: k => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) };
ok('写入成功返回 true', P.write(store, list) === true);
ok('同一个 store 能读回来', P.read(store).length === 2);
ok('读回来仍能按题干命中', P.find(P.read(store), fpB)?.answer === 'B');
const brokenStore = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('quota'); } };
ok('写入被浏览器拒绝时不抛错', P.write(brokenStore, list) === false);
ok('读取被拒绝时给空清单', P.read(brokenStore).length === 0);

// ---------- 日志/清单文案 ----------
ok('选择题描出答案字母', /（选择[^）]*）：A/.test(P.describe({ kind: 'choice', no: '3', answer: 'A' })), P.describe({ kind: 'choice', no: '3', answer: 'A' }));
ok('选择题带上选项个数', P.describe({ kind: 'choice', no: '3', answer: 'A', optionCount: 4 }).includes('4 选 1'));
ok('填空题把各空串起来', P.describe({ kind: 'fill', no: '第 4 题', answer: ['revitalization', 'cherish'] }).includes('revitalization / cherish'));
ok('主观题标出字数', /主观 \d+ 字/.test(P.describe({ kind: 'subjective', no: '第 9 题', answer: '因为先设计 Schema' })));
ok('摘要按题型分类计数', P.summary([...list, P.make({ fingerprint: 'x', kind: 'fill', answer: ['a'] })]) === '3 题（选择 1、填空 1、主观 1）', P.summary([...list, P.make({ fingerprint: 'x', kind: 'fill', answer: ['a'] })]));
ok('空清单摘要也不炸', P.summary([]) === '0 题（选择 0、填空 0、主观 0）');

// ---------- 回填前的核对 ----------
const fpNow = '请简述在创建学生成绩管理数据库时，为什么要先设计好 Schema';
const made = P.make({ fingerprint: fpNow, kind: 'choice', answer: 'A', optionCount: 4 });
ok('题干与选项都没变 → 可以回填', P.check(made, { fingerprint: fpNow, optionCount: 4 }) === 'match');
ok('题干变了 → 不能照填', P.check(made, { fingerprint: '另一道题', optionCount: 4 }) === 'fingerprint-changed');
ok('选项从 4 个变 5 个 → 不能照填', P.check(made, { fingerprint: fpNow, optionCount: 5 }) === 'options-changed');
ok('没记录选项数时只看题干', P.check(P.make({ fingerprint: fpNow, answer: 'A' }), { fingerprint: fpNow, optionCount: 5 }) === 'match');
ok('当前页面读不到选项数时也只看题干', P.check(made, { fingerprint: fpNow, optionCount: 0 }) === 'match');
ok('清单里没这题 → missing', P.check(null, { fingerprint: fpNow }) === 'missing');
ok('每种拒绝都有说人话的原因', ['options-changed', 'fingerprint-changed', 'missing'].every(code => P.why(code).length > 4));
ok('可以回填时不再多话', P.why('match') === '');

// ---------- 清单年龄 ----------
const now2 = Date.now();
ok('刚算的清单年龄接近 0', P.age([{ at: now2 }]) < 1000);
ok('10 分钟前算的清单按时算', Math.round(P.age([{ at: now2 - 10 * 60 * 1000 }]) / 60000) === 10);
ok('空清单年龄是 0', P.age([]) === 0);

console.log(`\n${fail ? '❌' : '✅'} check-preflight：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
