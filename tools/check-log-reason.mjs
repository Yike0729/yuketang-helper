import fs from 'node:fs';
const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const start = src.indexOf('      const describeReason = reason => {');
if (start < 0) throw new Error('describeReason 未找到');
const end = src.indexOf('\n      };', start);
const body = src.slice(start, end + '\n      };'.length);
const describeReason = new Function(`${body}; return describeReason;`)();

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { if (cond) { pass++; console.log('✅', name); } else { fail++; console.log('❌', name, extra); } };

check('Error → message', describeReason(new Error('boom')) === 'boom');
check('字符串原样', describeReason('网络错误') === '网络错误');
check('null', describeReason(null) === '未知异步异常');
const plain = describeReason({ code: 500, msg: 'server error' });
check('普通对象不再 [object Object]', !/\[object Object\]/.test(plain) && /server error/.test(plain), plain);
const nested = describeReason({ error: { message: 'token expired' } });
check('嵌套 error.message 被取出', /token expired/.test(nested), nested);
const cyclic = {}; cyclic.self = cyclic;
const cyc = describeReason(cyclic);
check('循环引用不抛错', typeof cyc === 'string' && cyc.length > 0, cyc);
const long = describeReason({ msg: 'x'.repeat(1000) });
check('超长截断到 300', long.length <= 300, String(long.length));
check('数字可读', describeReason(404).includes('404'));

console.log(`\n${fail === 0 ? '✅' : '❌'} 异常描述回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
