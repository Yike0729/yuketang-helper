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

// ---------- ③b 同源 iframe 与懒渲染：少一批假「认不出作答区」 ----------
ok('深度查询会进同源 iframe', /for \(const frame of node\.querySelectorAll\('iframe'\)\)/.test(src));
ok('取不到 contentDocument 不抛错', /try \{ doc = frame\.contentDocument; \} catch/.test(src));
ok('递归最多两层，避免钻太深', /if \(level >= 2\) return;/.test(src));
ok('只进看得见的 iframe（尺寸门槛）', /\(frame\.offsetWidth \|\| 0\) < 40/.test(src));
ok('放弃前先滚到视野再等一会', /scrollIntoView\(\{ block: 'center' \}\)[\s\S]{0,240}await Utils\.sleep\(800\)/.test(src));
ok('复扫命中会说一句', /滚动到视野后出现了编辑器，已继续作答/.test(src));
ok('复扫发生在诊断之前', src.indexOf('滚动到视野后出现了编辑器') > 0
  && src.indexOf('滚动到视野后出现了编辑器') < src.indexOf('const verdict = NoControl.diagnose('));
ok('跳过前记下题块外编辑器的线索', /const note = Nearby\.describe\(near, \{ top: blockRect\.top, height: blockRect\.height \}\)/.test(src));
ok('线索明确写「未采用」，不偷偷写别的题', /未采用：可能是别的题或页面级编辑器/.test(src));
ok('题块自己的编辑器不算「附近候选」', /filter\(el => !questionRoot\.contains\(el\)\)/.test(src));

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

// ---------- ⑥ 认不出作答区时的归因（录音 / 跨域 iframe / 空白块） ----------
const pickModule = name => {
  const head = new RegExp('^([ \\t]*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const end = src.indexOf('\n' + indent + '})();', start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  const code = src.slice(start, end + ('\n' + indent + '})();').length);
  return new Function(code + '\nreturn ' + name + ';')();
};
const NoControl = pickModule('NoControl');

ok('录音题单独归因', NoControl.diagnose({ text: 'Listen and Repeat 听一听 开始录制' }).reason === 'audio-record');
ok('口语题也归到录音', NoControl.diagnose({ text: 'Speak and Perform 练一练' }).reason === 'audio-record');
ok('跨域 iframe 单独归因',
  NoControl.diagnose({ text: '请翻译下面的句子', frames: [{ crossOrigin: true, host: 'x.test', visible: true, area: 90000 }] }).reason === 'cross-origin-frame');
ok('跨域 iframe 会写出域名',
  /x\.test/.test(NoControl.diagnose({ text: '请翻译下面的句子', frames: [{ crossOrigin: true, host: 'x.test', visible: true, area: 90000 }] }).note));
ok('同域 iframe 但没编辑器也算一类',
  NoControl.diagnose({ text: '请翻译下面的句子', frames: [{ crossOrigin: false, host: 'a.b', visible: true, area: 90000 }] }).reason === 'frame-no-editor');
ok('小的隐藏 iframe 不算证据',
  NoControl.diagnose({ text: '请翻译下面的句子', frames: [{ crossOrigin: true, host: 't', visible: false, area: 0 }] }).reason === 'no-control');
ok('shadow root 命中单独提示',
  /shadow root/.test(NoControl.diagnose({ text: '写作题', shadowRoots: 2 }).note));
ok('页面上另有编辑器时说明作答区不在题块里',
  /页面上另有编辑器/.test(NoControl.diagnose({ text: '写作题', inPage: 1 }).note));
ok('真空白仍是「需人工」口径',
  /未找到选项、填空框或主观题编辑器，先记为需人工/.test(NoControl.diagnose({ text: '写作题' }).note));

const sk = NoControl.skeleton('<div class="q-title">题干原文不要出现</div><div class="answer-area" data-placeholder="请输入你的答案"></div><iframe src="https://x.test/a"></iframe>', 400);
ok('骨架保留标签与 class', /div\.answer-area/.test(sk));
ok('骨架不泄露题干文本', !/题干原文不要出现/.test(sk));
ok('骨架标出占位符', /请输入你的答案/.test(sk));
ok('骨架保留 iframe 便于看域名线索', /iframe/.test(sk));
ok('骨架按上限截断', NoControl.skeleton('<div class="a"></div>'.repeat(200), 120).length <= 120);

ok('跳过前先点几何空白块', /点击空白作答区后出现了编辑器，已继续作答/.test(src));
ok('日志带上 iframe 与 shadow 计数', /控件 \$\{boxes\} \/ iframe \$\{frames\.length\} \/ shadow \$\{shadowRoots\}/.test(src));
ok('日志会报 iframe 域名', /🔍 iframe：\$\{crossFrames/.test(src));
ok('题块骨架写进日志', /🔍 题块结构：\$\{skeleton\}/.test(src));
ok('录音题进待办并写明不处理', /这一题要录音或口语作答，脚本不处理，需人工完成/.test(src));
ok('跨域 iframe 进待办', /作答区在跨域 iframe 里，脚本写不进去，需人工完成/.test(src));

console.log(`\n英语作业主观题回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
