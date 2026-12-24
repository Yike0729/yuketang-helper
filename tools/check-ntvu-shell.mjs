#!/usr/bin/env node
// 4.20.36 的契约测试：润尼尔实训平台（sysx.ntvu.edu.cn/ept）适配壳。
// 这一版只接识别 + 挂面板 + 取证，自动播放 / 记账都还没实现。本测试钉住：
// ①域名匹配命中本机、不误伤其他站；②SiteRules 占位规则存在；③页面识别判对列表页并带上 traineeId；
// ④plan 引导文案指向取证；⑤run 对 ntvu 直接短路返回「先取证」，不空转缺省步骤。
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
let JSDOM;
try { ({ JSDOM } = require('jsdom')); }
catch { console.error('需要先安装 jsdom：npm i jsdom'); process.exit(2); }

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ① @match 已覆盖该域名
ok('@match 覆盖 ntvu.edu.cn', /@match\s+\*:\/\/\*\.ntvu\.edu\.cn\//.test(src));

// ② SiteRules.ntvu 占位规则
const rulesStart = src.indexOf('    ntvu: {');
ok('SiteRules.ntvu 规则块存在', rulesStart >= 0);
const rulesSlice = src.slice(rulesStart, src.indexOf('\n    }\n  };', rulesStart));
ok('SiteRules.ntvu 带站点中文名', /label: '实验室安全实训（润尼尔）'/.test(rulesSlice));
ok('SiteRules.ntvu videoHost 广谱占位', /videoHost:\s*'video,/.test(rulesSlice));
ok('SiteRules.ntvu 题块/提交选择器留空待取证', /question: ''/.test(rulesSlice) && /submit: ''/.test(rulesSlice));

// ③ PlatformAdapters 数组整体切片，eval 出适配器列表
const arrStart = src.indexOf('const PlatformAdapters = [');
const arrEnd = src.indexOf('\n  ];', arrStart);
ok('PlatformAdapters 数组存在', arrStart >= 0 && arrEnd > arrStart);
const PlatformUtil = {
  param(loc, name) {
    const pick = text => {
      const hit = String(text || '').match(new RegExp('[?&#]' + name + '=([^&#]*)'));
      return hit ? decodeURIComponent(hit[1]) : '';
    };
    return pick(loc.search) || pick(loc.hash) || pick(loc.href);
  }
};
const adapters = new Function('PlatformUtil', `${src.slice(arrStart, arrEnd + 5)}; return PlatformAdapters;`)(PlatformUtil);
const ntvu = adapters.find(a => a.id === 'ntvu');
ok('适配器表里有 ntvu', Boolean(ntvu));

if (ntvu) {
  ok('match 命中 sysx.ntvu.edu.cn', ntvu.match('sysx.ntvu.edu.cn', ''));
  ok('match 命中 *.ntvu.edu.cn 子域', ntvu.match('a.ntvu.edu.cn', ''));
  ok('match 不误伤 yuketang.cn', !ntvu.match('www.yuketang.cn', ''));
  ok('match 不误伤 icve.com.cn', !ntvu.match('zjy2.icve.com.cn', ''));
  ok('match 不误伤 chaoxing.com', !ntvu.match('mooc1-1.chaoxing.com', ''));

  const loc = { host: 'sysx.ntvu.edu.cn', path: '/ept/manage/learn/', href: 'https://sysx.ntvu.edu.cn/ept/manage/learn/?traineeId=17197', search: '?traineeId=17197' };
  const page = ntvu.detectPage(loc);
  ok('learn 路径判成 learn-list', page.kind === 'learn-list', page.kind);
  ok('识别文案是课程学习列表 / 资源页', /课程学习列表/.test(page.label), page.label);
  ok('带上 traineeId=17197', page.ids && page.ids.traineeId === '17197', JSON.stringify(page.ids));

  const other = ntvu.detectPage({ host: 'sysx.ntvu.edu.cn', path: '/ept/manage/other', href: '', search: '' });
  ok('非 learn 路径落到 other', other.kind === 'other', other.kind);
}

// ④ plan 引导指向取证
const planStart = src.indexOf('plan(siteId, page) {');
const planEnd = src.indexOf('const picked =', planStart);
const planSlice = src.slice(planStart, planEnd);
ok('plan 表有 ntvu 条目', /ntvu: \{/.test(planSlice));
ok('learn-list 引导文案说先取证', /先取证|取证/.test(planSlice) && /自动播放待适配|尚未适配/.test(planSlice));

// ⑤ MultiTask.run('ntvu') 短路返回，不空转缺省步骤
const obj = name => {
  const s = src.indexOf(`  const ${name} = {`);
  if (s < 0) throw new Error('未找到模块 ' + name);
  const e = src.indexOf('\n  };\n', s);
  return src.slice(s, e + 4);
};
const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://sysx.ntvu.edu.cn/ept/manage/learn/?traineeId=17197' });
const stubs = {
  Utils: { sleep: () => Promise.resolve() },
  panel: { log: () => {} },
  Config: { playbackRate: 2 },
  FontCrack: { decodeElement: () => ({ ok: false }) },
  Solver: { buildTextPrompt: t => t, askAI: async () => '' },
  document: dom.window.document,
  window: dom.window,
  location: dom.window.location
};
const built = new Function(
  'Utils', 'panel', 'Config', 'FontCrack', 'Solver', 'document', 'window', 'location',
  `${obj('SiteRules')}\n${obj('MultiTask')}\nreturn { SiteRules, MultiTask };`
);
const { SiteRules, MultiTask } = built(
  stubs.Utils, stubs.panel, stubs.Config, stubs.FontCrack, stubs.Solver,
  stubs.document, stubs.window, stubs.location
);

ok('SiteRules.ntvu 非空（run 不会报未知平台）', Boolean(SiteRules.ntvu));
const res = await MultiTask.run('ntvu', { submit: true });
ok('run ntvu 短路返回 ok:false', res.ok === false, JSON.stringify(res));
ok('返回文案说清先取证', /取证/.test(res.error || ''), res.error);
ok('返回文案没走缺省「本平台还没实现」', !/本平台还没实现/.test(res.error || ''), res.error);

console.log(`\n文件 check-ntvu-shell：通过 ${pass} / 失败 ${fail}`);
process.exit(fail ? 1 : 0);
