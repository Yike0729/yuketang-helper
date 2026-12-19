import fs from 'node:fs';
const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const cut = (startMark, endMark) => {
  const i = src.indexOf(startMark);
  if (i < 0) throw new Error('未找到 ' + startMark);
  const j = src.indexOf(endMark, i);
  return src.slice(i, j + endMark.length);
};

// ---- ApiUrl 单元测试 ----
const apiSrc = cut('  const ApiUrl = {', '\n  };\n');
const ApiUrl = new Function(`${apiSrc}; return ApiUrl;`)();
let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { if (cond) { pass++; console.log('✅', name); } else { fail++; console.log('❌', name, extra); } };

let r = ApiUrl.normalize('https://api.deepseek.com/chat/completions');
check('完整地址原样保留', r.url === 'https://api.deepseek.com/chat/completions' && r.changed === false, JSON.stringify(r));
r = ApiUrl.normalize('https://api.deepseek.com');
check('只填域名 → 补 /chat/completions（这就是你 404 的主因）', r.url === 'https://api.deepseek.com/chat/completions' && r.changed, JSON.stringify(r));
r = ApiUrl.normalize('https://api.deepseek.com/');
check('域名+尾斜杠 → 同上', r.url === 'https://api.deepseek.com/chat/completions', JSON.stringify(r));
r = ApiUrl.normalize('https://api.deepseek.com/v1');
check('/v1 → /v1/chat/completions', r.url === 'https://api.deepseek.com/v1/chat/completions', JSON.stringify(r));
r = ApiUrl.normalize('https://api.deepseek.com/chat/completions/');
check('完整地址带尾斜杠 → 去斜杠（也算 404 诱因）', r.url === 'https://api.deepseek.com/chat/completions', JSON.stringify(r));
r = ApiUrl.normalize('https://xx.example.com/v1/chat/completions');
check('第三方中转完整地址原样', r.url === 'https://xx.example.com/v1/chat/completions' && !r.changed, JSON.stringify(r));
r = ApiUrl.normalize('https://xx.example.com/v1');
check('第三方中转 /v1 也补齐', r.url === 'https://xx.example.com/v1/chat/completions', JSON.stringify(r));
r = ApiUrl.normalize('https://api.deepseek.com/anthropic', 'anthropic');
check('anthropic 入口补 /v1/messages', r.url === 'https://api.deepseek.com/anthropic/v1/messages', JSON.stringify(r));
r = ApiUrl.normalize('api.deepseek.com/chat/completions');
check('缺协议 → 保留原值并提示', r.changed === false && /https/.test(r.reason), JSON.stringify(r));

const e404 = ApiUrl.explain(404, '{"error":{"message":"Not Found"}}', 'https://api.deepseek.com/v1');
check('404 解释里带实际地址与正确示例', /404/.test(e404) && /api\.deepseek\.com\/chat\/completions/.test(e404) && /v1/.test(e404), e404);
check('401 解释指向 Key', /401/.test(ApiUrl.explain(401, '', 'u')));
check('400 解释指向模型名/参数', /模型名/.test(ApiUrl.explain(400, 'model not found', 'u')));

// ---- pingModel 测试 ----
const pingSrc = cut('    pingModel(conf, model) {', '\n    },\n');
let lastReq = null;
const run = (conf, model, handler) => {
  const Solver = new Function('GM_xmlhttpRequest', 'ApiUrl', `return ({${pingSrc}});`)(req => { lastReq = req; handler(req); }, ApiUrl);
  return Solver.pingModel(conf, model);
};
const base = { url: 'https://api.deepseek.com/chat/completions', key: 'sk-1234567890', apiFormat: 'openai', authMethod: 'bearer' };
const okBody = { choices: [{ message: { content: '可用' }, finish_reason: 'stop' }] };

r = await run(base, 'deepseek-flash', req => req.onload({ status: 200, responseText: JSON.stringify(okBody) }));
check('200 → ok 且回显地址', r.ok && r.text === '可用' && r.url === base.url, JSON.stringify(r));
check('请求体带 temperature=0 与模型名', (() => { const b = JSON.parse(lastReq.data); return b.temperature === 0 && b.model === 'deepseek-flash'; })());

r = await run({ ...base, url: 'https://api.deepseek.com' }, 'deepseek-flash', req => req.onload({ status: 200, responseText: JSON.stringify(okBody) }));
check('只填域名也能发到 /chat/completions', lastReq.url === 'https://api.deepseek.com/chat/completions' && r.ok && r.urlFixed, JSON.stringify({ url: lastReq.url, r }));

r = await run(base, 'deepseek-v4-pro', req => req.onload({ status: 404, responseText: '{"error":{"message":"Not Found","type":"not_found_error"}}' }));
check('404 → 中文解释含路径与正确示例', r.ok === false && /404/.test(r.error) && /chat\/completions/.test(r.error), r.error);

r = await run({ ...base, key: '' }, 'm', () => { throw new Error('不该发请求'); });
check('空 Key 拦下', !r.ok && /API Key/.test(r.error));
r = await run({ ...base, key: 'sk-xxxxxxx' }, 'm', () => { throw new Error('不该发请求'); });
check('占位 Key 拦下', !r.ok && /API Key/.test(r.error));
r = await run({ ...base, url: '' }, 'm', () => { throw new Error('不该发请求'); });
check('空地址拦下', !r.ok && /API 地址/.test(r.error));
r = await run({ ...base, apiFormat: 'anthropic', authMethod: 'x-api-key' }, 'claude', req => req.onload({ status: 200, responseText: JSON.stringify({ content: [{ type: 'text', text: '可用' }] }) }));
check('anthropic 解析 content[0].text 且用 x-api-key', r.ok && r.text === '可用' && lastReq.headers['x-api-key']);
r = await run(base, 'm', req => req.ontimeout());
check('超时提示带地址', !r.ok && /未响应/.test(r.error) && /deepseek/.test(r.error), r.error);
r = await run(base, 'm', req => req.onload({ status: 200, responseText: '{}' }));
check('200 空内容仍算连通', r.ok && /返回为空/.test(r.text));
r = await run(base, 'm', req => { req.onload({ status: 200, responseText: JSON.stringify(okBody) }); req.onerror(); });
check('重复回调只结算一次', r.ok === true);

// thinking 在前、text 在后：不能再取 content[0]
r = await run({ ...base, apiFormat: 'anthropic', authMethod: 'x-api-key' }, 'deepseek-v4-pro',
  req => req.onload({ status: 200, responseText: JSON.stringify({ content: [{ type: 'thinking', thinking: '...' }, { type: 'text', text: '可用' }] }) }));
check('anthropic 跳过 thinking 块取到正文', r.ok && r.text === '可用', JSON.stringify(r));

// 只有 thinking：要说明原因而不是空字符串
r = await run({ ...base, apiFormat: 'anthropic', authMethod: 'x-api-key' }, 'deepseek-v4-pro',
  req => req.onload({ status: 200, responseText: JSON.stringify({ content: [{ type: 'thinking', thinking: '...' }] }) }));
check('只有 thinking → 提示预算被吃光', r.ok && /思考/.test(r.text) && /思考/.test(r.note || ''), JSON.stringify(r));

// openai 只有 reasoning_content
r = await run(base, 'deepseek-v4-pro', req => req.onload({ status: 200, responseText: JSON.stringify({ choices: [{ message: { content: '', reasoning_content: '...' }, finish_reason: 'length' }] }) }));
check('openai 只有 reasoning_content → 提示正文为空', r.ok && /reasoning/.test(r.note || ''), JSON.stringify(r));

// max_tokens 提到 32
r = await run(base, 'm', req => req.onload({ status: 200, responseText: JSON.stringify(okBody) }));
check('max_tokens=32（避免推理吃光预算）', JSON.parse(lastReq.data).max_tokens === 32);

console.log(`\n${fail === 0 ? '✅' : '❌'} 地址归一化 + 测试连接：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
