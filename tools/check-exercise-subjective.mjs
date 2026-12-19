#!/usr/bin/env node
// 英语课（非考试系统 = ai-workspace 作业页）主观题被静默跳过：
// ① 页面「提交/保存」在空答案时本来就是 el-button--info is-disabled is-plain 的禁用态，
//    旧 isExerciseAnswered 把这个禁用态直接当「已提交」，整道翻译/写作题只打一行「已完成，跳过」；
// ② 作业路径复用了考试设置里的「自动填写主观题」开关，关掉一次就把作业主观题全丢了；
// ③ 作答区要「先点一下才渲染」，脚本没点就判「无控件」；
// ④ 跳过不进待办，看起来像作业已经全做完。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- ① 已作答判定 ----------
ok('不再凭「有个禁用的次要按钮」直接判已提交',
  !/const disabled = root\.querySelector\('\.el-button\.el-button--info\.is-disabled\.is-plain'\);\s*\n\s*if \(disabled && this\.isVisibleElement\(disabled\)\) return true;/.test(src));
ok('禁用按钮要先看文案', /const label = this\.normalizeText\(disabled\.innerText \|\| ''\);/.test(src));
ok('文案是已完成类才认', /已提交\|已作答\|已完成\|已评分\|待批阅\|已批阅\/\.test\(label\)/.test(src));
ok('结果区证据单独成函数', /findSubmitResultMark\(root, candidates = null\) \{/.test(src));
ok('结果区只认参考答案/得分/待批阅这类文案',
  /参考答案\|正确答案\|标准答案\|答案解析\|解析\|得分\|待批阅\|已批阅\|回答正确\|回答错误\//.test(src));
ok('禁用 + 结果区也算已提交', /if \(resultMark\) return true;/.test(src));

// ---------- ② 考试开关不越界 ----------
ok('作业路径不再读考试的「自动填写主观题」', !/kind === 'subjective' && !Store\.getExamConf\(\)\.fillSubjective/.test(src));
ok('考试路径仍然尊重该开关', /if \(!conf\.fillSubjective\) \{/.test(src));

// ---------- ③ 作答区激活重试 ----------
ok('放弃前先点候选作答区', /\[class\*="answer-area"\], \[class\*="answerArea"\], \[class\*="editor"\], \[class\*="placeholder"/.test(src));
ok('点完重新找填空框与编辑器', /blanks = await filler\.findOrActivateBlankInputs\(questionRoot\);/.test(src));
ok('点出了编辑器会打一行说明', /点击作答区后出现了编辑器，已继续作答/.test(src));

// ---------- ④ 跳过进待办 ----------
ok('认不出作答区时带 reason', /reason: 'no-control'/.test(src));
ok('题干没取到也带 reason', /reason: 'no-question-text'/.test(src));
ok('no-control 进 manualItems', /没有识别到作答控件（选项\/填空框\/编辑器都为空）/.test(src));
ok('no-question-text 进 manualItems', /题干没取到（截图失败或 OCR 文本过短）/.test(src));
ok('跳过不再是「已完成」口吻的静默两行', !/未找到选项、填空框或主观题编辑器，跳过`\);\s*\n\s*try \{/.test(src));
ok('诊断数字合进同一行', /题块内编辑器 \$\{inBlock\} \/ 整页 \$\{inPage\} \/ 控件 \$\{boxes\}/.test(src));

// ---------- ⑤ 伪选项过滤 ----------
ok('选项按字数过滤正文列表', /text\.length > 0 && text\.length <= 220/.test(src));
ok('少于两个候选不算有选项', /return items\.length >= 2 \? items : \[\];/.test(src));

console.log(`\n英语作业主观题回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
