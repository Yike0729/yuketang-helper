// 更新检查模块回归：版本比较、远端头部解析、变更说明提取、请求成败分支
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const start = src.indexOf('const Updater = (() => {');
if (start < 0) throw new Error('未找到 Updater');
const end = src.indexOf('\n    })();', start);
if (end < 0) throw new Error('未找到 Updater 结尾');
const updaterSrc = src.slice(start, end + '\n    })();'.length);

const version = (src.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1];
const owner = (src.match(/owner: '([^']*)'/) || [])[1];
const repo = (src.match(/repo: '([^']*)'/) || [])[1];
const asset = (src.match(/asset: '([^']*)'/) || [])[1];

const build = (confInit = {}) => {
  const store = {
    state: Object.assign({ auto: true, source: '', latest: '', checkedAt: 0, notes: '' }, confInit),
    getUpdateConf() { return Object.assign({}, this.state); },
    setUpdateConf(c) { Object.assign(this.state, c); }
  };
  let last = null;
  const GM_xmlhttpRequest = opts => { last = opts; };
  const Config = { version, release: { owner, repo, asset } };
  const fn = new Function('Config', 'Store', 'GM_xmlhttpRequest',
    updaterSrc + '\nreturn Updater;');
  const Updater = fn(Config, store, GM_xmlhttpRequest);
  return { Updater, store, req: () => last };
};

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

const { Updater } = build();

// ---- 版本比较 ----
check('4.19.0 高于 4.18.1', Updater.cmpVer('4.19.0', '4.18.1') === 1);
check('同级返回 0', Updater.cmpVer('4.18.1', '4.18.1') === 0);
check('4.10.0 高于 4.9.9（按数字段而非字典序）', Updater.cmpVer('4.10.0', '4.9.9') === 1);
check('带 v 前缀也能比', Updater.cmpVer('v4.19.0', '4.18.1') === 1);

// ---- 默认更新源 ----
const expect = `https://raw.githubusercontent.com/${owner}/${repo}/main/${asset}`;
const expectSpare = `https://github.com/${owner}/${repo}/releases/latest/download/${asset}`;
check('默认源指向 raw 直链', Updater.defaultSource() === expect, Updater.defaultSource());
check('备用源指向 Release 附件', Updater.spareSource() === expectSpare, Updater.spareSource());
check('未配置时 sourceOf 用默认源', Updater.sourceOf() === expect);

// ---- 自定义源 ----
const custom = build({ source: 'https://mirror.example.com/ykt.user.js' });
check('正式版高于同号测试版', custom.Updater.cmpVer('4.20.0', '4.20.0-beta.1') === 1);
check('同号测试版低于正式版', custom.Updater.cmpVer('4.20.0-beta.1', '4.20.0') === -1);
check('测试版仍高于前一版正式版', custom.Updater.cmpVer('4.20.0-beta.1', '4.19.0') === 1);
check('自定义更新源生效', custom.Updater.sourceOf() === 'https://mirror.example.com/ykt.user.js');

// ---- 检查成功且远端更新 ----
const a = build();
const p = a.Updater.check();
const req = a.req();
check('请求带时间戳绕缓存', /\?t=\d+$/.test(req.url), req.url);
check('是 GET 且带超时', req.method === 'GET' && req.timeout === 15000);

const remoteText = `// ==UserScript==
// @name         雨课堂刷课助手
// @version      4.21.0
// ==/UserScript==
  const Config = {
    version: '4.21.0',  // 4.18.1 旧说明；4.19.0 更新通道落地到面板：可手动检查与一键安装；4.21.0 修小问题`;
req.onload({ status: 200, responseText: remoteText });
const r = await p;
check('成功识别远端版本', r.ok && r.latest === '4.21.0', JSON.stringify(r));
check('判定为有新版本', r.newer === true);
check('变更说明取到 4.21.0 那段', r.notes.startsWith('4.21.0 '), r.notes);
check('检查结果写回存储', a.store.state.latest === '4.21.0' && a.store.state.checkedAt > 0);

// ---- 远端同版本 ----
const b = build();
const p2 = b.Updater.check();
b.req().onload({ status: 200, responseText: remoteText.replace('4.21.0', version).replace('4.21.0', version) });
const r2 = await p2;
check('同版本判定为已最新', r2.ok && r2.newer === false, JSON.stringify(r2));

// ---- 失败分支 ----
const c = build();
const p3 = c.Updater.check();
c.req().onload({ status: 404, responseText: 'Not Found' });
const r3 = await p3;
check('404 报 HTTP 404', r3.ok === false && /404/.test(r3.reason), r3.reason);

const d = build();
const p4 = d.Updater.check();
d.req().onerror();
const r4 = await p4;
check('网络错误有中文原因', r4.ok === false && r4.reason === '网络不可达', r4.reason);

const e = build();
const p5 = e.Updater.check();
e.req().ontimeout();
const r5 = await p5;
check('超时分支可达', r5.ok === false && r5.reason === '超时', r5.reason);

const f = build();
const p6 = f.Updater.check();
f.req().onload({ status: 200, responseText: '// @name x' });
const r6 = await p6;
check('远端缺 @version 不算成功', r6.ok === false && /@version/.test(r6.reason), r6.reason);

// ---- 并发保护 ----
const g = build();
const pg = g.Updater.check();
const r7 = await g.Updater.check();
g.req().onload({ status: 200, responseText: '// @version 9.9.9' });
await pg;
check('检查中重复点击被挡', r7.ok === false && /正在检查/.test(r7.reason), r7.reason);

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
