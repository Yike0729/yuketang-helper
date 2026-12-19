#!/usr/bin/env node
// 这一轮做的是「让新东西看得见、让坏的写不进去也说一声」：
// ① 四项新指标进运行统计与上报体征；② 折叠掉多少行要能数出来；
// ③ 答案缓存现在多大、写不进去时不再静默；④ 剩余名额显示在运行页。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const pickObject = name => {
  const head = new RegExp('^([ \\t]*)const ' + name + ' = \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '};';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

// ---------- ① RunStats ----------
const RunStats = pickObject('RunStats');
for (const key of ['cacheMigrations', 'ladderAdjusts', 'quotaSkips', 'logFolded']) {
  ok(`统计里有 ${key}`, RunStats[key] === 0, String(RunStats[key]));
}
const empty = RunStats.summary();
ok('没触发过的指标不出现在摘要里', !/缓存迁移|阶梯调整|低分让位|日志折叠/.test(empty), empty);
RunStats.cacheMigrations = 2;
RunStats.ladderAdjusts = 3;
RunStats.quotaSkips = 1;
RunStats.logFolded = 16;
const full = RunStats.summary();
ok('缓存迁移进摘要', /缓存迁移 2 次/.test(full), full);
ok('阶梯调整进摘要', /阶梯调整 3 次/.test(full), full);
ok('低分让位进摘要', /低分让位 1 题/.test(full), full);
ok('日志折叠进摘要', /日志折叠 16 行/.test(full), full);
ok('老指标没丢', /API 0 次|缓存命中 0/.test(full), full);
RunStats.reset();
ok('reset 把这四项清零', RunStats.cacheMigrations === 0 && RunStats.logFolded === 0);

// ---------- ① 预演链路三项 ----------
for (const key of ['previewed', 'backfilled', 'recomputed']) {
  ok(`统计里有 ${key}`, RunStats[key] === 0, String(RunStats[key]));
}
RunStats.previewed = 9;
RunStats.backfilled = 7;
RunStats.recomputed = 2;
const preview = RunStats.summary();
ok('预演题数进摘要', /预演 9 题/.test(preview), preview);
ok('回填题数进摘要', /回填 7 题/.test(preview), preview);
ok('改现场重算的题数进摘要', /改现场重算 2 题/.test(preview), preview);
RunStats.reset();
ok('reset 也清这三项', RunStats.previewed === 0 && RunStats.backfilled === 0 && RunStats.recomputed === 0);
ok('预演算出一题记一次', /RunStats\.previewed\+\+;/.test(src));

// ---------- ① 上报体征 ----------
ok('体征行带阶梯调整', /if \(RunStats\.ladderAdjusts\) ctx\.push\(`阶梯调整/.test(src));
ok('体征行带低分让位', /if \(RunStats\.quotaSkips\) ctx\.push\(`低分让位/.test(src));
ok('体征行带缓存迁移', /if \(RunStats\.cacheMigrations\) ctx\.push\(`缓存迁移/.test(src));

// ---------- 计数点 ----------
ok('旧缓存迁移时计数', /RunStats\.cacheMigrations\+\+;/.test(src));
ok('阶梯每调整一次计数', /RunStats\.ladderAdjusts\+\+;/.test(src));
ok('低分让位计数', /RunStats\.quotaSkips\+\+;/.test(src));
ok('折叠计数按省下的行数算', /RunStats\.logFolded \+= Math\.max\(0, Number\(desc\.count\) - 1\);/.test(src));

// ---------- ② 折叠扩展 ----------
ok('按设置跳过也折叠', /verb: `是\$\{LEAF_KIND_LABELS\[leafKind\] \|\| leafKind\}，按你的设置跳过`/.test(src));
ok('按设置跳过用 ⏭️ 前缀', /mark: '⏭️ '/.test(src));
ok('站点标记完成也折叠', /verb: '站点已标记完成（点开即算），本轮按站点状态跳过'/.test(src));
ok('站点标记完成用 ℹ️ 前缀', /mark: 'ℹ️ '/.test(src));
ok('折叠后不再逐条打日志', !/panel\.log\(`⏭️ 第 \$\{count \+ 1\}/.test(src));

// ---------- ③ 缓存健康度 ----------
ok('有缓存统计方法', /answerCacheStats\(\) \{/.test(src));
ok('条数按 key 数', /count: Object\.keys\(map\)\.length/.test(src));
ok('体积按 UTF-8 字节算', /new TextEncoder\(\)\.encode\(raw\)\.length/.test(src));
ok('写失败置标记', /this\.cacheWriteFailed = true;/.test(src));
ok('写成功清标记', /this\.cacheWriteFailed = false;/.test(src));
ok('写失败只提示一次', /if \(Store\.cacheWriteFailed && !this\.cacheWriteWarned\) \{/.test(src));
ok('提示里说清了代价', /同一题下次会重新请求、再花一次钱/.test(src));
ok('提示里给了解法', /「更多 → 清除答案缓存」可以腾地方/.test(src));
ok('菜单项显示条数与体积', /清除答案缓存（\$\{st\.count\} 条 \/ \$\{fmtBytes\(st\.bytes\)\}）/.test(src));
ok('缓存为空时也说实话', /清除答案缓存（空）/.test(src));
ok('打开菜单时重新算', /if \(ui\.menu\.hidden\) \{\s*\n\s*syncCacheMenu\(\);/.test(src));
ok('体积格式化到 KB / MB', /if \(n < 1024 \* 1024\) return `\$\{\(n \/ 1024\)\.toFixed\(1\)\} KB`;/.test(src));

// ---------- ④ 配额余量 chip ----------
ok('运行页有只读 chip', /<button type="button" class="chip is-readout" id="chip-quota"/.test(src));
ok('默认隐藏', /id="chip-quota"[^>]*hidden>名额 --<\/button>/.test(src));
ok('不接点击（只读）', /\.chip\.is-readout \{ pointer-events: none;/.test(src));
ok('名额见底时变红', /\.chip\.is-readout\[data-level="low"\] \{ color: #dc2626;/.test(src));
ok('ui 挂了 chipQuota', /chipQuota: q\('#chip-quota'\),/.test(src));
ok('拿不到上限就不显示', /if \(!Number\.isFinite\(remaining\)\) \{ chip\.hidden = true; return; \}/.test(src));
ok('文案是「名额 N」', /chip\.textContent = `名额 \$\{remaining\}`;/.test(src));
ok('tip 写清小时/每日两支', /小时剩 \$\{h\} \/ 每日剩 \$\{d\}/.test(src));
ok('三档阈值 5 / 15', /remaining <= 5 \? 'low' : remaining <= 15 \? 'mid' : 'ok'/.test(src));
ok('启动时算一次', /syncChips\(\); syncAI\(\); syncQuotaChip\(\);/.test(src));
ok('运行中每秒跟着刷新', /Runtime\.onTick\(syncQuotaChip\)/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-observability：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
