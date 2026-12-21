#!/usr/bin/env node
// 真机教训：职教云 v2 课件页前 300 KB 全是内嵌 SVG 图标精灵，快照截完一个播放器都没进来，
// 于是「选择器全 0」看上去像页面没有播放器，实际是证据本身被噪声吃光了。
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

let pass = 0, fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); } else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const sprite = '<svg aria-hidden="true" id="__SVG_SPRITE_NODE__">' + '<symbol id="icon-x"><path d="M1 1h2v2z"/></symbol>'.repeat(3000) + '</svg>';
const html = `<!doctype html><html><head><style>.a{color:red}</style><script>var secret="x"</script></head>
<body>${sprite}<div class="video-box"><video src="a.mp4"></video></div>
<div class="ppt-viewer"><canvas></canvas></div><!-- 很长很长的注释 --><div class="q">题干</div></body></html>`;
const dom = new JSDOM(html, { url: 'https://zjy2.icve.com.cn/study/v2/coursePreview/spoccourseIndex/courseware?fileType=ppt' });
const win = dom.window;
const document = win.document;

const build = new Function('Utils', 'document', 'window', 'location', 'Platform', 'PlatformUtil',
  `${obj('SiteRules')}\n${obj('Diagnostic')}\nreturn Diagnostic;`);
const D = build({}, document, win, win.location,
  { current: () => ({ id: 'icve', detectPage: () => ({ kind: 'v2-page', label: '课程页' }) }) },
  { loc: () => win.location });

const out = D.slimHtml(document.documentElement, 300000);
ok('图标精灵不进快照（它是噪声，不是结构）', !out.includes('__SVG_SPRITE_NODE__'));
ok('脚本不进快照（顺带少带一份隐私风险）', !out.includes('<script'));
ok('样式表不进快照', !out.includes('<style'));
ok('播放器容器还在', out.includes('video-box'));
ok('video 标签还在（选择器就靠它认）', out.includes('<video'));
ok('PPT 渲染容器还在', out.includes('ppt-viewer'));
ok('题干块还在', out.includes('class="q"'));
ok('大段注释被剥掉', !out.includes('很长很长的注释'));
ok('体积被压到很小（同一页过去 300 KB 全是图标）', out.length < 4000, `${out.length} B`);

// 上限仍然生效
const big = D.slimHtml(document.documentElement, 200);
ok('仍按给定上限截断', big.length <= 200, String(big.length));

// 传 null 不炸
ok('拿到 null 时返回空串而不是抛错', D.slimHtml(null, 1000) === '');

// 快照里必须带「脚本认成了什么」，改版时才知道是认页错了还是选择器错了
const snap = D.snapshot(win);
ok('快照带页面身份', /icve · .*（v2-page）/.test(snap.page), snap.page);
ok('快照 html 也走过瘦身', snap.html.length > 0 && !snap.html.includes('__SVG_SPRITE_NODE__'));

console.log(`\n快照瘦身：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
