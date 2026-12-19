#!/usr/bin/env node
// 从脚本里的 Legal 模块生成仓库文档，保证「面板里看到的」与「仓库里写的」是同一份文案。
// 用法：
//   node tools/gen-legal.mjs          写入 TERMS.md / PRIVACY.md / DISCLAIMER.md
//   node tools/gen-legal.mjs --check  只比对，不一致就退出 1（测试用）
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const src = readFileSync(new URL('yuketang.user.js', root), 'utf8');

const head = src.match(/^([ \t]*)const Legal = \(\(\) => \{/m);
if (!head) {
  console.error('没找到 Legal 模块');
  process.exit(1);
}
const indent = head[1];
const start = src.indexOf(head[0]);
const tail = '\n' + indent + '})();';
const end = src.indexOf(tail, start);
if (end < 0) {
  console.error('Legal 模块没有正常闭合');
  process.exit(1);
}
const code = src.slice(start, end + tail.length);
const Legal = new Function(code.replace(/^[ \t]*const /, 'const ') + '\nreturn Legal;')();

const check = process.argv.includes('--check');
let drift = 0;

for (const doc of Legal.DOCS) {
  const target = new URL(doc.file, root);
  const next = Legal.markdown(doc);
  let prev = '';
  try { prev = readFileSync(target, 'utf8'); } catch (_) { /* 首次生成 */ }
  if (prev === next) {
    console.log(`一致 ${doc.file}`);
    continue;
  }
  if (check) {
    drift++;
    console.log(`不一致 ${doc.file}`);
    continue;
  }
  writeFileSync(target, next);
  console.log(`写入 ${doc.file}（${next.length} 字节）`);
}

if (check && drift) {
  console.error(`\n有 ${drift} 份文档与脚本内文案不一致，运行 node tools/gen-legal.mjs 重新生成`);
  process.exit(1);
}
console.log(`\n条款文档 ${Legal.DOCS.length} 份，版本 ${Legal.DOC_VERSION}，更新于 ${Legal.UPDATED}，指纹 ${Legal.digest()}`);
