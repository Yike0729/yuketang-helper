#!/usr/bin/env node
// 预演与回填：作业页先算答案不落笔，审过再按题干指纹回填。
// 断言分两类：能跑的行为（QMap 显式状态）与必须存在的接线（静态切段）。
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

const slice = (from, to) => {
  const start = src.indexOf(from);
  if (start < 0) throw new Error('找不到起点 ' + from);
  const end = src.indexOf(to, start);
  if (end < 0) throw new Error('找不到终点 ' + to);
  return src.slice(start, end);
};

// ---------- QMap 支持显式状态（预演/考试用） ----------
const Q = pickObject('QMap');
const explicit = Q.build([{ text: '第 1 题', state: 'done' }, { text: '第 2 题', state: 'doing' }, { text: '第 3 题' }], -1, []);
ok('显式 done 生效（题号文案里没有「已完成」）', explicit[0].state === 'done');
ok('显式 doing 生效', explicit[1].state === 'doing');
ok('没给显式状态时仍按文案推断', explicit[2].state === 'todo');
ok('显式状态也能被人工标记覆盖', Q.build([{ text: '第 1 题', state: 'doing' }], 0, [0])[0].state === 'manual');
ok('显式 done 不会被人工标记推翻', Q.build([{ text: '第 1 题', state: 'done' }], 0, [0])[0].state === 'done');
ok('题号从「第 12 题」里取出来', Q.build([{ text: '第 12 题', state: 'todo' }], -1, [])[0].no === '12');

// ---------- 配置：作答方式 ----------
ok('默认是直接作答', /exam: \{ autoSubmit: false[^}]*exerciseMode: 'answer'/.test(src));
ok('只认 preview / backfill 两个特殊值', /exerciseMode: \['preview', 'backfill'\]\.includes\(saved\.exerciseMode\) \? saved\.exerciseMode : 'answer'/.test(src));
ok('写盘时同样是白名单', /exerciseMode: \['preview', 'backfill'\]\.includes\(conf\?\.exerciseMode\) \? conf\.exerciseMode : 'answer'/.test(src));

// ---------- 面板 ----------
ok('设置里有三个单选项', ['ex_mode_answer', 'ex_mode_preview', 'ex_mode_backfill'].every(id => new RegExp(`id="${id}"`).test(src)));
ok('读回时反填到面板', /const applyExamMode = mode => \{/.test(src) && /applyExamMode\(saved\.exerciseMode\)/.test(src));
ok('保存时从面板读回', /exerciseMode: readExamMode\(\)/.test(src));
ok('导入配置后也反填', /applyExamMode\(conf\.exam\.exerciseMode\)/.test(src));
ok('恢复默认也复位', /applyExamMode\(DEFAULTS\.exam\.exerciseMode\)/.test(src));

// ---------- 入口分发 ----------
const once = slice('async handleExerciseOnce(route) {', 'async previewExercise(route) {');
ok('预演模式不进正常作答循环', /if \(exerciseMode === 'preview'\) return await this\.previewExercise\(route\);/.test(once));
ok('回填模式先读清单', /planList = Preflight\.read\(window\.sessionStorage\)/.test(once));
ok('没有清单时说明会现场作答', /没有可用的预演清单/.test(once));
ok('每题按题干认领清单条目', /Preflight\.find\(planList, fingerprint\)/.test(once));
ok('题干对不上时明确说这题重算', /Preflight\.why\('missing'\)/.test(once) && /这一题现场重算/.test(once));
ok('选项数对不上也拒绝回填', /Preflight\.check\(planned, \{ fingerprint, optionCount: liveOptions \}\)/.test(once));
ok('不吃回填的题计入「改现场重算」', /RunStats\.recomputed\+\+/.test(once));
ok('吃掉回填的题计入「回填」', /RunStats\.backfilled\+\+/.test(once));
ok('回填开场报出清单年龄与剩余有效期', /还能用 \$\{left\} 分钟/.test(once));
ok('认领到的条目传进单题函数', /plan: planned/.test(once));

// ---------- 预演执行器 ----------
const preview = slice('async previewExercise(route) {', 'Chromium/Edge 会按');
ok('没有题号索引就不预演（不提交就翻不了页）', /if \(!first \|\| !tabs0\.length\)/.test(preview));
ok('明确说没改动任何作答内容', /没有改动任何作答内容/.test(preview));
ok('预演全程关掉答案缓存', /Solver\.suppressCache = true;/.test(preview));
ok('无论如何都复位缓存开关', /finally \{[\s\S]*Solver\.suppressCache = false;/.test(preview));
ok('预演不占作答配额', !/Stealth\.beforeQuestion/.test(preview));
ok('预演不点提交', !/clickQuestionSubmit/.test(preview));
ok('预演不写选项', !/autoSelectAndSubmit/.test(preview));
ok('逐题点题号索引切题', /Utils\.humanClick\(tab\)/.test(preview));
ok('切题后等题干真的变了', /now !== before/.test(preview));
ok('写清单进会话存储', /Preflight\.write\(window\.sessionStorage, items\)/.test(preview));
ok('写不进去时说明清单只在日志里', /清单只留在上面的日志里/.test(preview));
ok('结尾告诉用户怎么回填', /用上次预演回填/.test(preview));
ok('地图随预演进度刷新', /panel\.setQuestionMap\(/.test(preview));
ok('预演失败只记待办不中断', /预演失败/.test(preview));

// ---------- 填空：预演与回填 ----------
ok('solveFill 接受 opts', /async solveFill\(block, mode, blanks, opts = \{\}\)/.test(src));
ok('填空回填直接用清单答案', /用预演清单里的填空答案，不再请求 AI/.test(src));
ok('填空写入拆成独立方法', /async applyFillAnswers\(block, blanks, answers, opts = \{\}\)/.test(src));
const fill = slice('async applyFillAnswers(block, blanks, answers, opts = {}) {', 'async solveEnglishMatching(');
ok('填空预演在清洗后返回', /if \(opts\.dryRun\) \{[\s\S]*dry: true, values:/.test(fill));
ok('预演时一个输入框都不碰', !/await write\(value\)/.test(fill.split('if (opts.dryRun)')[0]));

// ---------- 主观题：预演与回填 ----------
ok('solveSubjective 接受 opts', /async solveSubjective\(block, mode, opts = \{\}\)/.test(src));
ok('主观题回填直接用清单正文', /用预演清单里的主观题答案，不再请求 AI/.test(src));
ok('主观题写入拆成独立方法', /async applySubjectiveText\(block, text\) \{/.test(src));
ok('拆分后的写入仍回读校验', /主观题写入校验失败/.test(slice('async applySubjectiveText(block, text) {', 'collapseMcqLines(text) {')) || /主观题写入校验失败/.test(src));
ok('主观题预演不写编辑器', /if \(opts\.dryRun\) return \{ dry: true, text \};/.test(src));
ok('T/F 判断预演也不写', /join\('\\n'\);\n        if \(opts\.dryRun\) return \{ dry: true, text \};/.test(src));
ok('词汇配对预演也不写', /const text = pairs\.join\('\\n'\);\n      if \(opts\.dryRun\) return \{ dry: true, text \};/.test(src));
ok('配对函数透传 opts', /async solveEnglishMatching\(block, mode, questionInput, opts = \{\}\)/.test(src));

// ---------- 单题函数：回填 ----------
const solveOne = slice('async solveExerciseQuestion(root, label = \'\'', '// ---------- 讨论区');
ok('单题函数接受 plan', /plan = null \} = \{\}\)/.test(solveOne));
ok('选择题回填优先于缓存', /const plannedAnswer = plan && plan\.kind === 'choice'/.test(solveOne));
ok('回填的答案也进本次运行缓存', /cache\?\.set\(cacheKey, aiText\);/.test(solveOne));
ok('填空/主观只在题型一致时吃预设', /const preset = plan && plan\.kind === kind \? plan\.answer : null;/.test(solveOne));
ok('预设同时支持两种填充器', /solveFill\(questionRoot, mode, blanks, optionsForFiller\)/.test(solveOne) && /solveSubjective\(questionRoot, mode, optionsForFiller\)/.test(solveOne));

// ---------- 提交成功却没切题：页面已显示完成就别记待办 ----------
ok('提交后先看页面是否已完成', /const liveBody = AiWorkspace\.getExerciseQuestionBody\?\.\(currentRoot\) \|\| currentRoot;/.test(src));
ok('已完成时按完成处理并跳过待办', /页面已显示已完成，只是没自动翻页，按完成处理/.test(src)
  && src.indexOf('页面已显示已完成，只是没自动翻页') < src.indexOf("StepPolicy.decide('exercise', 'no-auto-switch')"));
ok('判定失败仍照旧记待办', /catch \(_\) \{ \/\* 判定失败就照旧记待办 \*\/ \}/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-exercise-preview：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
