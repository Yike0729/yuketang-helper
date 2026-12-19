#!/usr/bin/env node
// 题目地图扩展到考试试卷与随堂测验：考试题号只有数字，状态得自己记；测验页要确认是作业壳才接手。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const slice = (from, to) => {
  const start = src.indexOf(from);
  if (start < 0) throw new Error('找不到起点 ' + from);
  const end = src.indexOf(to, start);
  if (end < 0) throw new Error('找不到终点 ' + to);
  return src.slice(start, end);
};

const pickObject = name => {
  const head = new RegExp('^([ \\t]*)const ' + name + ' = \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '};';
  const end = src.indexOf(tail, start);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

// ---------- 考试试卷地图 ----------
const exam = slice('const examMarks = new Map();', 'const handled = alreadyAnswered + done;');
ok('考试里单开一份题号状态表', /const examMarks = new Map\(\);/.test(exam));
ok('格子的来源是题号导航，没有导航就用整页题块', /\(nav\.length \? nav : tasks\)\.map\(entry => \(\{ number: entry\.number \}\)\)/.test(exam));
ok('格子写成「第 N 题」，让地图能从文案里取题号', /text: `第 \$\{entry\.number\} 题`/.test(exam));
ok('开局先画一次地图', /drawExamMap\(null\);/.test(exam));
ok('开答前把当前题标蓝', /drawExamMap\(questionNo\);/.test(exam));

const answeredBlock = slice('if (answered) {\n          alreadyAnswered++;', 'panel.log(`第 ${questionNo} 题已有作答内容，跳过重复填写`);');
ok('已有作答的题标绿', /examMarks\.set\(questionNo, 'done'\);/.test(answeredBlock));

const locateBlock = slice('if (!block) {\n            failed++;', '题号导航未能定位到题目块');
ok('导航定位失败的题标红', /examMarks\.set\(questionNo, 'manual'\);/.test(locateBlock));

const verifyBlock = slice('const verified = this.isQuestionAnswered(block, type);', 'const examGap');
ok('填了但没验证到的题标红', /examMarks\.set\(questionNo, 'manual'\);/.test(verifyBlock));
ok('填成功的题标绿', /done\+\+;\s*\n\s*examMarks\.set\(questionNo, 'done'\);/.test(verifyBlock));
ok('跳过与异常也都标红', (verifyBlock.match(/examMarks\.set\(questionNo, 'manual'\)/g) || []).length >= 3);
ok('每题处理完重画地图', /drawExamMap\(null\);/.test(verifyBlock));
ok('考试地图不接管点击（乱点会打断顺序作答）', !/onPick/.test(exam));

// ---------- 随堂测验 ----------
const quizStart = src.indexOf("} else if (route.type === 'quiz') {");
const quizEnd = src.indexOf("} else if (route.type === 'exercise') {");
ok('有随堂测验分支', quizStart > 0 && quizEnd > quizStart);
const quiz = src.slice(quizStart, quizEnd);
ok('先找作业壳容器', /const quizRoot = AiWorkspace\.getExerciseContainer\(\);/.test(quiz));
ok('再看有没有题号索引', /const quizTabs = quizRoot \? AiWorkspace\.getExerciseQuestionTabs\(quizRoot\) : \[\];/.test(quiz));
ok('有索引才按作业流程接手', /if \(quizTabs\.length\) \{[\s\S]*handleExercise\(route\)/.test(quiz));
ok('日志说明是「结构一致」才接手', /页面结构和作业一致/.test(quiz));
ok('没索引时明确说不自动作答', /整页式测验/.test(quiz) && /本轮不自动作答/.test(quiz));
ok('没索引时不报失败，按任务点继续', /ok = true;/.test(quiz));
ok('测验里提交未确认也停住不往下切', /if \(this\.pendingSubmitBlocked\) \{/.test(quiz));

// ---------- 地图状态在 QMap 里落地 ----------
const Q = pickObject('QMap');
const cells = Q.build([
  { text: '第 1 题', state: 'done' },
  { text: '第 2 题', state: 'manual' },
  { text: '第 3 题', state: 'doing' },
  { text: '第 4 题', state: 'todo' }
], -1, []);
ok('四态原样落到格子上', cells.map(cell => cell.state).join(',') === 'done,manual,doing,todo');
ok('格子题号取自「第 N 题」', cells.map(cell => cell.no).join(',') === '1,2,3,4');
ok('悬停文案截断到 40 字以内', cells.every(cell => cell.label.length <= 40));

console.log(`\n${fail ? '❌' : '✅'} check-exam-quiz-map：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
