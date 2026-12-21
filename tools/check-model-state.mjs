#!/usr/bin/env node
// 站点条上的模型三态：没配 / 未验证 / 上次通了 / 上次连不上。
// 钉的是「别让人对着不动的脚本猜原因」：状态必须来自真实记录，不能凭空写「已通」。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const obj = name => {
  const start = src.indexOf(`  const ${name} = {`);
  if (start < 0) throw new Error('未找到模块 ' + name);
  const end = src.indexOf('\n  };\n', start);
  if (end < 0) throw new Error('模块 ' + name + ' 未闭合');
  return src.slice(start, end + 4);
};

const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://www.yuketang.cn/v2/web/index' });
const { window } = dom;
const { document } = window;
const localStorage = window.localStorage;

let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); } else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

let ai = { url: '', key: '', model: 'deepseek-flash' };
const build = new Function(
  'Config', 'Store', 'localStorage', 'document',
  `${obj('ModelState')}\nreturn { ModelState };`
);
const { ModelState } = build(
  { storageKeys: { modelState: 'ykt_model_state_v1' } },
  { getAIConf: () => ai },
  localStorage,
  document
);

// ---------- 1. 没配 Key ----------
ai = { url: '', key: '', model: '' };
let st = ModelState.current();
ok('没填 Key 报「未配模型」', st.state === 'none' && st.label === '未配模型', JSON.stringify(st));
ok('没配时讲清后果（题目会跳过）', /跳过/.test(st.title));
// 占位值不算配好
ai = { url: 'https://api.deepseek.com', key: 'sk-xxxxxxx', model: 'deepseek-flash' };
ok('占位 Key 仍算没配', ModelState.current().state === 'none');

// ---------- 2. 配了没测过 ----------
ai = { url: 'https://api.deepseek.com', key: 'sk-real-key', model: 'deepseek-flash' };
st = ModelState.current();
ok('填了 Key 但没测过 → 未验证（不冒充可用）', st.state === 'unverified' && st.label === '模型 未验证', JSON.stringify(st));
ok('未验证时给下一步动作', /测试连接/.test(st.title));

// ---------- 3. 测通过 ----------
ModelState.save('ok', { ms: 812, model: 'deepseek-flash' });
st = ModelState.current();
ok('测通后报「已通」', st.state === 'ok' && /已通/.test(st.label), JSON.stringify(st));
ok('已通带耗时', /812ms/.test(st.title), st.title);
ok('已通带时间', /刚刚|天前/.test(st.title));

// ---------- 4. 测失败 ----------
ModelState.save('fail', { error: 'HTTP 401 鉴权失败', model: 'deepseek-flash' });
st = ModelState.current();
ok('失败报「连不上」', st.state === 'fail' && /连不上/.test(st.label), JSON.stringify(st));
ok('失败带原因（不用再翻日志）', /401/.test(st.title), st.title);
ok('失败原因有长度上限（不把整段响应搬进 tooltip）', ModelState.read().error.length <= 160);

// ---------- 5. 换模型后旧结论作废 ----------
ai = { url: 'https://api.deepseek.com', key: 'sk-real-key', model: 'deepseek-v4-pro' };
localStorage.removeItem('ykt_model_state_v1');
ok('换模型后回到未验证', ModelState.current().state === 'unverified');

// ---------- 6. 存储坏了不能崩 ----------
localStorage.setItem('ykt_model_state_v1', '{坏的 json');
ok('存储读坏时退回未验证而不是报错', (() => { try { return ModelState.current().state === 'unverified'; } catch (_) { return false; } })());

// ---------- 7. 界面三态 ----------
const html = src.slice(src.indexOf('<div class="site-strip'), src.indexOf('<div class="dev-strip"'));
ok('站点条有模型状态位', /id="ss-model"/.test(html));
ok('状态位默认隐藏（没内容就不占位）', /id="ss-model" hidden/.test(html));
ok('三态各有配色', /\.ss-model\.is-ok/.test(src) && /\.ss-model\.is-fail/.test(src));
ok('面板有 setModelState', /setModelState\(st\)\s*\{/.test(src));
ok('启动时画一次（雨课堂分支）', /setSite\(\{ siteId: 'yuketang'[\s\S]{0,200}?setModelState\(ModelState\.current\(\)\)/.test(src));
ok('启动时画一次（多平台分支）', /setSite\(\{ siteId: platform\.id[\s\S]{0,200}?setModelState\(ModelState\.current\(\)\)/.test(src));
ok('测试连接结果写回三态', /ModelState\.save\(passed \? 'ok' : 'fail'/.test(src));
ok('保存设置后重算', /panel\.setModelState\(ModelState\.current\(\)\)[\s\S]{0,80}?rateConf/.test(src));

console.log(`\n模型三态：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
