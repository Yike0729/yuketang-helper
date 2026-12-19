// 订阅脚本自检：头部合法性、版本同步、@connect 不能少于主脚本（订阅会覆盖主脚本的 connect）
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const sub = readFileSync(new URL('../yuketang.sub.js', import.meta.url), 'utf8');

const metasOf = text => {
  const m = text.match(/\/\/ ==User(?:Script|Subscribe)==([\s\S]*?)\/\/ ==\/User(?:Script|Subscribe)==/);
  if (!m) return null;
  const map = {};
  m[1].split('\n').forEach(line => {
    const hit = line.match(/^\s*\/\/\s*@(\S+)\s*(.*)$/);
    if (!hit) return;
    const key = hit[1];
    const val = hit[2].trim();
    (map[key] = map[key] || []).push(val);
  });
  return map;
};

const main = metasOf(src);
const subMeta = metasOf(sub);

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

check('订阅头部用 ==UserSubscribe== 包裹', !!subMeta && sub.trimStart().startsWith('// ==UserSubscribe==') && sub.trimEnd().endsWith('// ==/UserSubscribe=='));
check('订阅只有一条 @scriptUrl', (subMeta.scriptUrl || []).length === 1, JSON.stringify(subMeta.scriptUrl));
check('@scriptUrl 是 https 直链', /^https:\/\/\S+\.user\.js$/.test(subMeta.scriptUrl[0]), subMeta.scriptUrl[0]);
check('主脚本未误用 UserSubscribe', src.trimStart().startsWith('// ==UserScript=='));

const mainVer = main.version[0];
check('订阅版本与主脚本一致', subMeta.version[0] === mainVer, `${subMeta.version[0]} vs ${mainVer}`);
check('订阅版本与 Config.version 一致', mainVer === (src.match(/version: '([0-9][0-9A-Za-z.\-+]*)'/) || [])[1]);

const mainConnects = (main.connect || []).filter(Boolean);
const subConnects = new Set((subMeta.connect || []).filter(Boolean));
const missing = mainConnects.filter(d => !subConnects.has(d));
check('主脚本的 @connect 在订阅里全都有', missing.length === 0, '缺：' + missing.join(', '));
check('订阅声明了通配 connect', subConnects.has('*'));
check('订阅带了更新通道域名', ['github.com', 'objects.githubusercontent.com', 'api.github.com'].every(d => subConnects.has(d)));

const inSub = /^\/\/ @scriptUrl\s+\S+$/m;
check('@scriptUrl 独占一行且格式正确', inSub.test(sub));

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
