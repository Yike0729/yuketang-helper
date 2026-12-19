// 生成可分发的两个文件：主脚本（带正确更新地址）+ 订阅脚本
// 用法：node tools/build-dist.mjs [--owner Yike0729] [--repo yuketang-helper] [--asset yuketang.user.js]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
};

const owner = arg('owner', 'Yike0729');
const repo = arg('repo', 'yuketang-helper');
const asset = arg('asset', 'yuketang.user.js');

const src = readFileSync(join(root, 'yuketang.user.js'), 'utf8');
const version = (src.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1];
if (!version) throw new Error('主脚本缺少 @version');

const downloadUrl = `https://github.com/${owner}/${repo}/releases/latest/download/${asset}`;

let user = src
  .replace(/^\/\/ @updateURL\s+\S+$/m, `// @updateURL    ${downloadUrl}`)
  .replace(/^\/\/ @downloadURL\s+\S+$/m, `// @downloadURL  ${downloadUrl}`)
  .replace(/owner: '[^']*',\s*\n(\s*)repo: '[^']*',\s*\n(\s*)asset: '[^']*'/, `owner: '${owner}',\n$1repo: '${repo}',\n$2asset: '${asset}'`);

const subHead = readFileSync(join(root, 'yuketang.sub.js'), 'utf8');
const sub = subHead
  .replace(/^\/\/ @version\s+\S+$/m, `// @version      ${version}`)
  .replace(/^\/\/ @scriptUrl\s+\S+$/m, `// @scriptUrl    ${downloadUrl}`);

const out = join(root, 'dist');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, asset), user, 'utf8');
writeFileSync(join(out, 'yuketang.sub.js'), sub, 'utf8');

console.log(`版本      ${version}`);
console.log(`更新地址  ${downloadUrl}`);
console.log(`主脚本    dist/${asset}  ${Buffer.byteLength(user)} 字节`);
console.log(`订阅脚本  dist/yuketang.sub.js  ${Buffer.byteLength(sub)} 字节`);
