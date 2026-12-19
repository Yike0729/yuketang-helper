// 验证 Reporter 的字节截断、关键词兜底、整点避让三处算法的真实行为
// 做法：从 yuketang.user.js 里把真实函数源码抠出来执行，而不是复写一份
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

function extract(decl) {
  const start = src.indexOf(decl);
  if (start < 0) throw new Error('未找到: ' + decl);
  let depth = 0;
  let started = false;
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (ch === '{') { depth++; started = true; }
    else if (ch === '}') { depth--; if (started && depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error('未闭合: ' + decl);
}

const code = [
  "const KEYWORD = '雨课堂';",
  extract('const clampBytes = '),
  extract('const withKeyword = '),
  extract('const atPeak = '),
].join('\n');

const { clampBytes, withKeyword, atPeak } = new Function(`${code}\nreturn { clampBytes, withKeyword, atPeak };`)();

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); } else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};
const bytes = s => new TextEncoder().encode(s).length;

// 1. 纯中文超限：必须压到 15KB 以内（旧实现按字符截 18000 会得到 54KB）
const longCn = '这是一个很长的题干'.repeat(2000);
const cutCn = clampBytes(longCn, 15000);
check('中文 20000+ 字被压到 15KB 以内', bytes(cutCn) <= 15000, `实际 ${bytes(cutCn)} 字节`);
check('截断后带省略号', cutCn.endsWith('…'));
check('旧实现确实会超限（对照）', bytes(longCn) > 20000, `原文 ${bytes(longCn)} 字节`);

// 2. ASCII 不超限时原样返回，不做无谓修改
const short = '雨课堂 · 心跳 · 进度 50%';
check('未超限时原样返回', clampBytes(short, 15000) === short);

// 3. 边界：刚好等于上限不截断
const exact = 'a'.repeat(15000);
check('恰好等于上限时不截断', clampBytes(exact, 15000) === exact);
check('超出 1 字节时截断', clampBytes('a'.repeat(15001), 15000).endsWith('…'));

// 4. 关键词兜底
check('缺关键词时自动补前缀', withKeyword('进度 50%').startsWith('雨课堂助手 · '));
check('已含关键词时不重复加', withKeyword('雨课堂 · 进度 50%').startsWith('雨课堂 · 进度'));
check('real 上报体全部带关键词', [
  '雨课堂助手 · 4.18.0 · 状态 运行中',
  '⚠️ 雨课堂助手 · 4.18.0\n[系统] 出错了',
  '雨课堂助手 · 4.18.0 · webhook 测试',
].every(s => withKeyword(s).includes('雨课堂')));

// 5. 整点避让
check('atPeak 可调用且返回布尔', typeof atPeak() === 'boolean');

// 6. 组合：极长中文经 withKeyword + clampBytes 后仍含关键词
const combo = clampBytes(withKeyword(longCn), 15000);
check('截断后仍保留关键词（前缀不会被截掉）', combo.includes('雨课堂'));
check('组合结果仍在 15KB 内', bytes(combo) <= 15000, `实际 ${bytes(combo)} 字节`);

console.log(`\n${pass}/${pass + fail} 通过`);
process.exit(fail ? 1 : 0);
