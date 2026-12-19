#!/usr/bin/env node
// 独立性度量：当前脚本与原版(yuketang.user.js.orig)的重合度，按模块拆开看
// 目标不是字面零重合（DOM 选择器、站点 URL 必然相同），而是"表达层"独立
import { readFileSync } from 'node:fs';

const cur = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const orig = readFileSync(new URL('../yuketang.user.js.orig', import.meta.url), 'utf8');

// 从 IIFE 声明处截到同级缩进的 })();，内部不会出现 4 空格缩进的收尾
const modulesOf = text => {
  const out = {};
  const re = /^([ \t]*)const ([A-Z][A-Za-z]+) = \(\(\) => \{/gm;
  let m;
  while ((m = re.exec(text))) {
    const indent = m[1];
    const start = m.index;
    const endMark = '\n' + indent + '})();';
    const end = text.indexOf(endMark, start);
    if (end < 0) continue;
    out[m[2]] = text.slice(start, end + endMark.length);
    re.lastIndex = end + endMark.length;
  }
  return out;
};

const curMods = modulesOf(cur);
const origMods = modulesOf(orig);

// 不可避免的重合：站点 DOM 选择器、标签名、URL、协议字段 —— 这些本就该一样
const UNAVOIDABLE = [
  /querySelector|querySelectorAll|getElementById|closest\(|matches\(/,
  /^['"`][.#\[][^'"`]*['"`],?$/,
  /https?:\/\//,
  /^\s*['"`][a-z-]+['"`],?$/,          // class/tag 字面量
  /^(?:\}|\)|\]|\};|\);|\]\),?|&&|\|\|)$/  // 纯括号收尾
];
const isUnavoidable = line => UNAVOIDABLE.some(re => re.test(line));

const cleanLines = text => text.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//'));
const grams = (ls, n = 3) => {
  const set = new Set();
  for (let i = 0; i + n <= ls.length; i++) set.add(ls.slice(i, i + n).join('\u0001'));
  return set;
};
const overlap = (a, b) => {
  if (!a.size) return { hit: 0, ratio: 0 };
  let hit = 0;
  a.forEach(g => { if (b.has(g)) hit++; });
  return { hit, ratio: hit / a.size };
};

// 排除不可避免行后重算
const expressive = text => cleanLines(text).filter(l => !isUnavoidable(l));

const rows = [];
for (const [name, body] of Object.entries(curMods)) {
  const ref = origMods[name];
  const lines = cleanLines(body).length;
  if (!ref) {
    rows.push({ name, lines, status: '新增', raw: 0, expr: 0 });
    continue;
  }
  const rawG = overlap(grams(cleanLines(body)), grams(cleanLines(ref)));
  const expG = overlap(grams(expressive(body)), grams(expressive(ref)));
  rows.push({ name, lines, status: '沿用', raw: rawG.ratio, expr: expG.ratio });
}

const pct = v => (v * 100).toFixed(1).padStart(5) + '%';
console.log('模块独立性（3 行块重合率，越低越独立）\n');
console.log('模块'.padEnd(20) + '行数'.padStart(6) + '  来源   原始重合  表达重合');
console.log('─'.repeat(58));
rows.sort((a, b) => b.expr - a.expr);
for (const r of rows) {
  console.log(
    r.name.padEnd(20) +
    String(r.lines).padStart(6) +
    '  ' + (r.status === '沿用' ? '原版' : '新增').padEnd(5) +
    pct(r.raw) + '  ' + pct(r.expr)
  );
}

const inherited = rows.filter(r => r.status === '沿用');
const zero = inherited.filter(r => r.expr < 0.05);
const avg = inherited.reduce((s, r) => s + r.expr, 0) / (inherited.length || 1);
const totalLines = Object.values(curMods).reduce((s, b) => s + cleanLines(b).length, 0);

console.log('─'.repeat(58));
console.log(`沿用原版的模块 ${inherited.length} 个，其中已独立(<5%) ${zero.length} 个`);
console.log(`沿用模块的平均表达重合  ${pct(avg)}`);
console.log(`已覆盖代码行 ${totalLines}（面板/事件等模块外代码未计入）`);

const over = inherited.filter(r => r.expr >= 0.05).sort((a, b) => a.expr - b.expr);
if (over.length) {
  console.log('\n待重构（按重合度从低到高，建议照此顺序推进）：');
  over.forEach((r, i) => console.log(`  ${i + 1}. ${r.name.padEnd(18)} ${pct(r.expr)}  ${r.lines} 行`));
}
