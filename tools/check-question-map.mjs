#!/usr/bin/env node
// 题目地图：把「哪题答了、哪题正答、哪题要人工、哪题还没到」摊成一排方块，
// 点方块直接切到那一题，比滚日志找「卡在哪题」快得多。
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

const Q = pickObject('QMap');

// ---------- stateOf ----------
ok('「已完成」判已答', Q.stateOf('3 已完成', false) === 'done');
ok('「回答正确」判已答', Q.stateOf('4 回答正确', false) === 'done');
ok('「已批阅」判已答', Q.stateOf('5 已批阅', false) === 'done');
ok('当前题判进行中', Q.stateOf('2', true) === 'doing');
ok('别的题判未到', Q.stateOf('6', false) === 'todo');
ok('已答优先于进行中', Q.stateOf('1 已完成', true) === 'done');

// ---------- build ----------
const items = Q.build(
  [{ text: '1 已完成' }, { text: '2' }, { text: '3' }, { text: '4 已完成' }],
  1,
  [2]
);
ok('长度跟着题号索引', items.length === 4);
ok('题号从文案里抠出来', items.map(x => x.no).join(',') === '1,2,3,4', items.map(x => x.no).join(','));
ok('状态按文案给', items[0].state === 'done' && items[1].state === 'doing' && items[3].state === 'done');
ok('待办覆盖未到状态', items[2].state === 'manual');
ok('待办不覆盖已答', Q.build([{ text: '1 已完成' }], -1, [0])[0].state === 'done');
ok('索引从 0 起', items[0].index === 0 && items[3].index === 3);
ok('label 截断到 40 字', Q.build([{ text: 'x'.repeat(80) }], 0)[0].label.length === 40);
ok('空输入返回空数组', Q.build([], 0).length === 0);
ok('脏输入不炸', Array.isArray(Q.build(null, 0)));

// ---------- 面板结构 ----------
ok('运行页有地图容器', /<section class="qmap" id="qmap" aria-label="题目地图" hidden>/.test(src));
ok('有方块轨道', /<div class="qmap-strip" id="qmap-strip" role="list"><\/div>/.test(src));
ok('有汇总文案位', /<span class="qmap-sub" id="qmap-sub"><\/span>/.test(src));
ok('默认隐藏，不占待机版面', /id="qmap" aria-label="题目地图" hidden/.test(src));
ok('三种状态各有配色', /\.qc\.is-done \{/.test(src) && /\.qc\.is-doing \{/.test(src) && /\.qc\.is-manual \{/.test(src));
ok('亮色主题单独调过', /\.dock\[data-theme="light"\] \.qc\.is-done/.test(src));
ok('ui 里挂了三个节点', /qmap: q\('#qmap'\),/.test(src) && /qmapStrip: q\('#qmap-strip'\),/.test(src) && /qmapSub: q\('#qmap-sub'\),/.test(src));

// ---------- 面板行为 ----------
ok('有 setQuestionMap 入口', /setQuestionMap\(payload\) \{/.test(src));
ok('空清单直接收起', /if \(!items\.length\) \{\s*\n\s*ui\.qmap\.hidden = true;/.test(src));
ok('方块是 button，键盘也能点', /const cell = document\.createElement\('button'\);/.test(src));
ok('方块带题号与状态类', /cell\.className = `qc is-\$\{item\.state \|\| 'todo'\}`;/.test(src));
ok('进行中题带 aria-current', /cell\.setAttribute\('aria-current', 'step'\);/.test(src));
ok('汇总写「已答 / 需人工」', /\$\{done\}\/\$\{items\.length\} 已答/.test(src));
ok('点方块回调切题', /ui\.qmapStrip\.addEventListener\('click'/.test(src) && /qmapPick\(idx\)/.test(src));
ok('切题失败不影响作答', /try \{ qmapPick\(idx\); \} catch \(_\)/.test(src));

// ---------- 接入 ----------
ok('作业循环每轮重画', /panel\.setQuestionMap\(\{\s*\n\s*items: mapItems,/.test(src));
ok('没有题号索引时收起', /panel\.setQuestionMap\(\{ items: \[\] \}\);/.test(src));
ok('点方块点的是页面上的题号', /onPick: idx => \{ const el = tabs\[idx\]; if \(el && typeof el\.click === 'function'\) el\.click\(\); \}/.test(src));
ok('配额让位的题标红', /manualIdx\.add\(currentIndex\);\s*\n\s*RunStats\.quotaSkips\+\+;\s*\n\s*this\.manualItems\.push\(`\$\{label\}：约 \$\{score\} 分/.test(src));
ok('收尾保留终态地图', /const finalItems = QMap\.build\(tabs0\.map/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-question-map：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
