// 更新检查模块回归：版本比较、多通道并发竞速、镜像、JSON/脚本双解析、失败汇总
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

// replies：按请求发起顺序取用的应答函数；不给则请求挂起（模拟无响应）
const build = (confInit = {}, replies = []) => {
  const store = {
    state: Object.assign({ auto: true, source: '', latest: '', checkedAt: 0, notes: '' }, confInit),
    getUpdateConf() { return Object.assign({}, this.state); },
    setUpdateConf(c) { Object.assign(this.state, c); }
  };
  const calls = [];
  const aborted = [];
  const GM_xmlhttpRequest = opts => {
    calls.push(opts);
    const r = replies.shift();
    if (r) Promise.resolve().then(() => r(opts));
    return { abort: () => { aborted.push(opts.url); } };
  };
  const Config = { version, release: { owner, repo, asset } };
  const fn = new Function('Config', 'Store', 'GM_xmlhttpRequest',
    updaterSrc + '\nreturn Updater;');
  const Updater = fn(Config, store, GM_xmlhttpRequest);
  return {
    Updater, store, calls, aborted,
    first: () => calls[0],
    last: () => calls[calls.length - 1],
    count: () => calls.length
  };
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

// ---- 通道地址 ----
const expectMain = `https://raw.githubusercontent.com/${owner}/${repo}/main/version.json`;
const expectSpare = `https://github.com/${owner}/${repo}/releases/latest/download/version.json`;
const expectAsset = `https://github.com/${owner}/${repo}/releases/latest/download/${asset}`;
check('主源是 version.json（轻量清单）', Updater.defaultSource() === expectMain, Updater.defaultSource());
check('备源是 Release 里的同一份清单', Updater.spareSource() === expectSpare, Updater.spareSource());
check('整包地址指向 Release 附件', Updater.assetSource() === expectAsset, Updater.assetSource());
check('未配置时 sourceOf 用主源', Updater.sourceOf() === expectMain);
check('镜像前缀指向可用的反代', Updater.mirrorOf(expectMain).startsWith('https://gh-proxy.com/https://'), Updater.mirrorOf(expectMain));
check('安装页走镜像，尾部仍是 .user.js', Updater.installSource().endsWith('.user.js') && Updater.installSource().startsWith('https://gh-proxy.com/'), Updater.installSource());

// ---- 并发竞速：四条通道同时发出 ----
const a = build({}, [o => o.onload({ status: 200, responseText: '{"version":"4.21.0","notes":"4.21.0 清单直读"}' })]);
const p = a.Updater.check();
await Promise.resolve();
check('四条通道一次发齐', a.count() === 4, String(a.count()));
const req = a.first();
check('请求带时间戳绕缓存', /\?t=\d+$/.test(req.url), req.url);
check('是 GET', req.method === 'GET');
check('清单通道超时 8 秒', req.timeout === 8000, String(req.timeout));
const mirrors = a.calls.filter(c => c.url.startsWith('https://gh-proxy.com/'));
check('其中两条走镜像', mirrors.length === 2, String(mirrors.length));
check('镜像分别对应 raw 与 Release', mirrors.some(c => /raw\.githubusercontent\.com/.test(c.url)) && mirrors.some(c => /releases\/latest\/download\/version\.json/.test(c.url)));

const r = await p;
check('JSON 清单识别版本', r.ok && r.latest === '4.21.0', JSON.stringify(r));
check('判定为有新版本', r.newer === true);
check('JSON 里的说明直接采用', r.notes === '4.21.0 清单直读', r.notes);
check('结果标出走的通道', r.via === '主源', r.via);
check('检查结果写回存储', a.store.state.latest === '4.21.0' && a.store.state.checkedAt > 0);
check('成功后掐掉其余通道', a.aborted.length === 3, String(a.aborted.length));

// ---- 自定义源优先，并单独放宽超时 ----
const a2 = build({ source: 'https://mirror.example.com/ykt.user.js' }, []);
const p2 = a2.Updater.check();
await Promise.resolve();
check('自定义源打第一条', a2.first().url.startsWith('https://mirror.example.com/'), a2.first().url);
check('自定义源超时 20 秒（可能是整包）', a2.first().timeout === 20000, String(a2.first().timeout));
check('自定义源不与内置通道重复', a2.count() === 5, String(a2.count()));
a2.calls[0].onload({ status: 200, responseText: '{"version":"4.21.1"}' });
const r2 = await p2;
check('自定义源成功时优先采用', r2.ok && r2.via === '自定义源', r2.via);

// ---- tag_name 形态（第三方清单也能用）----
const b = build({}, [o => o.onload({ status: 200, responseText: '{"tag_name":"v4.22.0","body":"4.22.0 外部说明"}' })]);
const r3 = await b.Updater.check();
check('tag_name 可用并剥掉 v', r3.ok && r3.latest === '4.22.0', JSON.stringify(r3));
check('body 作为说明', r3.notes === '4.22.0 外部说明', r3.notes);

// ---- 脚本头部兼容（自定义源指向 .user.js）----
const scriptText = `// ==UserScript==
// @name         雨课堂刷课助手
// @version      4.20.5
// ==/UserScript==
  const Config = {
    version: '4.20.5',  // 4.18.1 旧说明；4.20.5 自定义源仍按头部解析`;
const c = build({ source: 'https://mirror.example.com/ykt.user.js' }, [o => o.onload({ status: 200, responseText: scriptText })]);
check('自定义更新源生效', c.Updater.sourceOf() === 'https://mirror.example.com/ykt.user.js');
const r4 = await c.Updater.check();
check('非 JSON 回退到 @version 解析', r4.ok && r4.latest === '4.20.5', JSON.stringify(r4));
check('回退时仍能取到变更说明', /4\.20\.5/.test(r4.notes), r4.notes);

// ---- 同版本 ----
const d = build({}, [o => o.onload({ status: 200, responseText: `{"version":"${version}"}` })]);
const r5 = await d.Updater.check();
check('同版本判定为已最新', r5.ok && r5.newer === false, JSON.stringify(r5));

// ---- 预发布比较 ----
const e = build();
check('正式版高于同号测试版', e.Updater.cmpVer('4.20.0', '4.20.0-beta.1') === 1);
check('同号测试版低于正式版', e.Updater.cmpVer('4.20.0-beta.1', '4.20.0') === -1);

// ---- 主源 404、备源顶上：竞速不该被第一通道的失败拖住 ----
const g = build({}, [
  o => o.onload({ status: 404, responseText: '' }),
  o => o.onload({ status: 200, responseText: '{"version":"4.23.0"}' })
]);
const r6 = await g.Updater.check();
check('主源挂了由备源顶上', r6.ok && r6.latest === '4.23.0' && r6.via === '备源', JSON.stringify(r6));
check('四条通道都已发出', g.count() === 4, String(g.count()));

// ---- 全部失败：每条通道的原因都要说清 ----
const f = build({}, [
  o => o.onload({ status: 404, responseText: 'Not Found' }),
  o => o.onerror(),
  o => o.ontimeout(),
  o => o.onload({ status: 503, responseText: '' })
]);
const r7 = await f.Updater.check();
check('四条都试过', f.count() === 4, String(f.count()));
check('失败原因按通道累加', /主源 HTTP 404/.test(r7.reason) && /备源 网络不可达/.test(r7.reason), r7.reason);
check('镜像通道的失败也记下', /主源镜像 超时/.test(r7.reason) && /备源镜像 HTTP 503/.test(r7.reason), r7.reason);
check('提示可以换镜像', /更新源/.test(r7.reason), r7.reason);

// ---- 网络错误 / 无版本信息 ----
const h = build({}, [o => o.onerror(), o => o.onerror(), o => o.onerror(), o => o.onerror()]);
const r8 = await h.Updater.check();
check('全网络错误有中文原因', /网络不可达/.test(r8.reason), r8.reason);

const j = build({}, [
  o => o.onload({ status: 200, responseText: '{"hello":1}' }),
  o => o.onload({ status: 200, responseText: '{"hello":1}' }),
  o => o.onload({ status: 200, responseText: '// @name x' }),
  o => o.onload({ status: 200, responseText: '<html>404</html>' })
]);
const r9 = await j.Updater.check();
check('没有版本信息不算成功', r9.ok === false && /没有版本信息/.test(r9.reason), r9.reason);

// ---- 自定义源失效自动恢复默认 ----
const g2 = build({ source: 'https://dead.example.com/ykt.user.js' }, [
  o => o.onload({ status: 404, responseText: '' }),
  o => o.onload({ status: 200, responseText: '{"version":"4.24.0"}' })
]);
const r11 = await g2.Updater.check();
check('自定义源失效仍能出结果', r11.ok && r11.latest === '4.24.0', JSON.stringify(r11));
check('记住失效的自定义源', r11.droppedSource === 'https://dead.example.com/ykt.user.js', r11.droppedSource);
check('失效配置被清空', g2.store.state.source === '', JSON.stringify(g2.store.state));
check('内置源成功时不误清配置', !r6.droppedSource);

// ---- 陈旧缓存抢答：比上次查到的还旧就不采信 ----
const s1 = build({ latest: '4.25.0' }, [
  o => o.onload({ status: 200, responseText: '{"version":"4.20.0"}' }),
  o => o.onload({ status: 200, responseText: '{"version":"4.26.0"}' })
]);
const r12 = await s1.Updater.check();
check('镜像返回旧版本被跳过', r12.ok && r12.latest === '4.26.0' && r12.via === '备源', JSON.stringify(r12));
const s2 = build({ latest: '4.25.0' }, [o => o.onload({ status: 200, responseText: '{"version":"4.20.0"}' })]);
const r13 = await s2.Updater.check();
check('唯一来源是旧版本时给出原因', r13.ok === false && /返回旧版本 4\.20\.0/.test(r13.reason), r13.reason);

// ---- 并发保护 ----
const k = build();
const pk = k.Updater.check();
const r10 = await k.Updater.check();
check('检查中重复点击被挡', r10.ok === false && /正在检查/.test(r10.reason), r10.reason);
k.calls[0].onload({ status: 200, responseText: '{"version":"9.9.9"}' });
await pk;

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
