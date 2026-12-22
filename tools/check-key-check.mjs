#!/usr/bin/env node
// 4.20.35 的契约测试：401 时把「本地送出去的到底是什么」摊开。
// 背景：真机 2026-12-22 那份日志里 401 只留了服务端 `{"error":{"message":"Aut`，
// 用户回的是「刚换的 key 呀」——两端口径都对不上，只能靠本地这份指纹去比。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

const cut = (head, tail = '\n  };\n') => {
  const start = src.indexOf(head);
  if (start < 0) throw new Error('未找到 ' + head);
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error(head + ' 未闭合');
  return src.slice(start, end + tail.length);
};

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const mod = new Function(`${cut('  const KeyCheck = {')}\n${cut('  const ApiUrl = {')}\nreturn { KeyCheck, ApiUrl };`)();
const { KeyCheck, ApiUrl } = mod;

const GOOD = 'sk-4f8c2d9b1a6e37c5d0b8f2a4e6c9d1b3'; // 35 位，形状与 DeepSeek 一致
ok('正常 Key：35 位、无 flag', KeyCheck.fingerprint(GOOD).len === 35 && KeyCheck.fingerprint(GOOD).flags.length === 0, JSON.stringify(KeyCheck.fingerprint(GOOD)));
ok('正常 Key：掩码只露前 3 后 4', KeyCheck.fingerprint(GOOD).masked === 'sk-****d1b3', KeyCheck.fingerprint(GOOD).masked);
ok('正常 Key：clean = true', KeyCheck.fingerprint(GOOD).clean === true);
ok('正常 Key：提示是「格式正常」', /格式正常/.test(KeyCheck.hint(KeyCheck.fingerprint(GOOD))), KeyCheck.hint(KeyCheck.fingerprint(GOOD)));

// 占位符：默认值 sk-xxxxxxx 不该被当成「填错了」骂
const ph = KeyCheck.fingerprint('sk-xxxxxxx');
ok('占位符 sk-xxxxxxx 标成 placeholder', ph.flags.includes('placeholder'), JSON.stringify(ph.flags));
ok('占位符不算「坏」，只提示还没填', ph.clean === true && /还没填/.test(KeyCheck.hint(ph)), KeyCheck.hint(ph));
ok('占位符出现在 401 文案里时说「输入框里还是占位符」', /占位符/.test(KeyCheck.summary(ph)), KeyCheck.summary(ph));

// 各种粘坏的形状
const cases = [
  ['零宽字符', `${GOOD}\u200b`, 'zeroWidth', /零宽字符/],
  ['全角空格', GOOD.replace('4f8c', '4f8c　'), 'nonAscii', /非 ASCII/],
  ['中间夹空格', `${GOOD.slice(0, 10)} ${GOOD.slice(10)}`, 'innerSpace', /空格或换行/],
  ['带引号', `"${GOOD}"`, 'quotes', /引号/],
  ['漏了 sk- 前缀', GOOD.slice(3), 'noPrefix', /sk- 开头/],
  ['只有一小段', 'sk-4f8c2d', 'short', /位/],
  ['粘了两份', GOOD + GOOD, 'long', /长很多/],
];
for (const [label, raw, flag, re] of cases) {
  const info = KeyCheck.fingerprint(raw);
  ok(`${label}：被认出来（${flag}）`, info.flags.includes(flag), JSON.stringify(info.flags));
  ok(`${label}：文案说清怎么改`, re.test(KeyCheck.summary(info)), KeyCheck.summary(info));
  ok(`${label}：hint 会变红（clean=false）`, info.clean === false);
}

// 前后空格 / Bearer 前缀是「发送时已被清掉」的软问题，不该让人以为 Key 坏了
const soft1 = KeyCheck.fingerprint(`  ${GOOD}  `);
ok('前后空格：标 edgeSpace 但不算坏', soft1.flags.includes('edgeSpace') && soft1.clean === true, JSON.stringify(soft1.flags));
const soft2 = KeyCheck.fingerprint(`Bearer ${GOOD}`);
ok('Bearer 前缀：标 bearer 但不算坏', soft2.flags.includes('bearer') && soft2.clean === true, JSON.stringify(soft2.flags));
ok('Bearer 前缀被剥掉后 body 与裸 Key 一致', soft2.body === GOOD);

// 401 文案：服务端原话 + 本地指纹，两端口径对齐
const explain401 = ApiUrl.explain(401, '{"error":{"message":"Authentication Fails"}}', 'https://api.deepseek.com/chat/completions', KeyCheck.fingerprint(GOOD));
ok('401 文案点明服务端原话是 Authentication Fails', /Authentication Fails/.test(explain401), explain401);
ok('401 文案带上本地 Key 的尾号与位数', /sk-\*\*\*\*d1b3/.test(explain401) && /35 位/.test(explain401), explain401);
ok('401 文案说「格式没问题」时不瞎猜', /格式没问题/.test(explain401), explain401);

const explain401bad = ApiUrl.explain(401, 'Authentication Fails', 'https://api.deepseek.com/chat/completions', KeyCheck.fingerprint(`${GOOD}\u200b`));
ok('本地 Key 粘坏时 401 文案直指零宽字符', /零宽字符/.test(explain401bad), explain401bad);

// 服务端回显尾号比对（真机探到的原文形状：HTTP 401 body 里带 ****0000）
const REAL_401 = '{"error":{"message":"Authentication Fails, Your api key: ****d1b3 is invalid (request_id: x)","type":"authentication_error"}}';
const same = ApiUrl.explain(401, REAL_401, 'https://api.deepseek.com/chat/completions', KeyCheck.fingerprint(GOOD));
ok('尾号一致：结论是「问题在 Key 本身」', /尾号 \*\*\*\*d1b3 与本地一致/.test(same) && /问题在 Key 本身/.test(same), same);
const diff = ApiUrl.explain(401, REAL_401, 'https://api.deepseek.com/chat/completions', KeyCheck.fingerprint('sk-9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d'));
ok('尾号不一致：结论是「保存的不是这份 / 被中转改写」', /尾号是 \*\*\*\*d1b3/.test(diff) && /对不上/.test(diff), diff);
ok('服务端没回显尾号时不硬编结论', !/尾号/.test(ApiUrl.explain(401, 'Authentication Fails', 'u', KeyCheck.fingerprint(GOOD))));

ok('不传 keyInfo 也照旧能给 401 结论（向后兼容）', /401 鉴权失败/.test(ApiUrl.explain(401, '', 'https://x/y')));
ok('404 文案不受影响', /404 地址路径不存在/.test(ApiUrl.explain(404, '', 'https://x/y', KeyCheck.fingerprint(GOOD))));

// 接线：面板与主流程都要真的用上
ok('设置页 Key 输入框下面有体检行', /id="ai_key_check"/.test(src));
ok('体检行输入即刷新（input/change 都听）', /addEventListener\('input', refreshKeyCheck\)/.test(src) && /addEventListener\('change', refreshKeyCheck\)/.test(src));
ok('体检行有独立的坏形态配色', /#ai_key_check\[data-bad="1"\]/.test(src));
ok('测试连接 401 会带上本地指纹', /ApiUrl\.explain\(res\.status, res\.responseText, url, \(typeof KeyCheck === 'object' && KeyCheck\) \? KeyCheck\.fingerprint\(key\) : null\)/.test(src));
ok('逐题作答 401 会带上本地指纹', /鉴权失败（HTTP \$\{res\.status\}）[\s\S]{0,400}KeyCheck\.summary\(KeyCheck\.fingerprint\(saved\.key\)\)/.test(src));

console.log(`\n${pass}/${pass + fail} 通过`);
if (fail) process.exit(1);
