// 版本清单一致性：version.json 是「检查更新」的主源，发版时必须与脚本同步
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
const ver = text => (text.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1];

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

const userVer = ver(read('../yuketang.user.js'));
const subVer = ver(read('../yuketang.sub.js'));

let manifest = null;
try { manifest = JSON.parse(read('../version.json')); }
catch (e) { check('version.json 是合法 JSON', false, String(e.message)); }

check('version.json 是合法 JSON', !!manifest);
if (manifest) {
  check('清单版本与主脚本一致', manifest.version === userVer, `${manifest.version} vs ${userVer}`);
  check('清单版本与订阅脚本一致', manifest.version === subVer, `${manifest.version} vs ${subVer}`);
  check('说明以版本号开头', String(manifest.notes || '').startsWith(manifest.version + ' '), manifest.notes);
  check('说明不超过面板展示上限 240 字', String(manifest.notes || '').length <= 240, String((manifest.notes || '').length));
  check('page 指向最新 Release', /\/releases\/latest$/.test(String(manifest.page || '')), String(manifest.page));
  check('清单体积控制在 1 KB 内', read('../version.json').length < 1024, String(read('../version.json').length) + 'B');
}

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
