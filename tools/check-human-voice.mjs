#!/usr/bin/env node
// 主观题答案「去 AI 味」：提示词里的硬要求（HumanVoice.rule）、稿子的模板痕迹扫描（scan）
// 与安全清洗（tidy），以及这两件事是否真的接在初稿与复核两条链路上。
//
// tidy 的边界：只动格式（** 加粗、# 标题、--- 分隔线、行首列表符）与「整段就只有一句套话」的
// 结尾段，不改正文用词——改词等于改答案，判断对错是复核那一步的事。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const pickIife = name => {
  const head = new RegExp('^(\\s*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('模块未找到 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '})();';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

const H = pickIife('HumanVoice');

// ---------- rule：给模型的要求 ----------
const rule = H.rule();
ok('明确禁掉三段式过渡', /首先\/其次\/最后/.test(rule) && /综上所述/.test(rule));
ok('明确禁掉「值得注意的是」这类填充', /值得注意的是/.test(rule));
ok('明确要求别复述题目、别补空泛意义', /复述题目/.test(rule) && /空泛的意义/.test(rule));
ok('明确禁掉 Markdown 标记', /加粗/.test(rule) && /# 标题/.test(rule) && /分隔线/.test(rule));
ok('要求用学生答题的口气', /学生答期末卷的口气/.test(rule));
ok('要求一句话说清一件事', /一句话说清一件事/.test(rule));

// ---------- scan：只报不改 ----------
ok('扫得出「综上所述」', H.scan('综上所述，Schema 很重要。').includes('综上所述'));
ok('扫得出「随着…的发展」', H.scan('随着信息技术的发展，数据库越来越重要。').includes('随着…的发展'));
ok('扫得出「具有重要意义」', H.scan('这条约束具有重要意义。').includes('具有…意义'));
ok('干净的答案不报', H.scan('Schema 要先设计，因为后面的表都建在它上面。').length === 0);
ok('空文本不报错', H.scan('').length === 0);

// ---------- tidy：只动格式与整段空结论 ----------
ok('去掉 ** 加粗', H.tidy('**主键**唯一标识一行。').text === '主键唯一标识一行。');
ok('去掉行内代码反引号', H.tidy('用 `utf8mb4` 建库。').text === '用 utf8mb4 建库。');
ok('去掉 # 标题行', H.tidy('# 设计方案\n\n先建 schema。').text === '设计方案\n\n先建 schema。');
ok('去掉 --- 分隔线', H.tidy('第一段。\n\n---\n\n第二段。').text === '第一段。\n\n第二段。');
ok('行首 - 列表换成「·」', H.tidy('- 主键\n- 外键').text === '· 主键\n· 外键');
ok('结尾整段套话被删掉', H.tidy('先设计 Schema 便于约束统一。\n\n综上所述，这样做具有重要意义。').text === '先设计 Schema 便于约束统一。');
ok('长段落就算以套话开头也保留', H.tidy('正文一段。\n\n综上所述，' + '这是一段足够长的说明'.repeat(8)).text.includes('综上所述'));
ok('中间段落的套话不动', H.tidy('综上所述，先做设计。\n\n然后才开始建表，这一步不能省。').text.includes('综上所述'));
ok('只有一段时不删', H.tidy('综上所述，先做设计。').text === '综上所述，先做设计。');
ok('正文用词一个字不改', H.tidy('Schema 是数据库的结构定义，和 DATABASE 同义。').text === 'Schema 是数据库的结构定义，和 DATABASE 同义。');
ok('清洗会报出改了多少字', H.tidy('**主键**唯一。').removed > 0 && H.tidy('**主键**唯一。').changed === true);
ok('没改动时不谎报', H.tidy('主键唯一。').changed === false);
ok('空文本不会炸', H.tidy('').text === '' && H.tidy(null).text === '');

// ---------- 接线 ----------
ok('答题提示词里带了 rule()', /8\. \$\{HumanVoice\.rule\(\)\}/.test(src));
ok('须知「每空一词」仍排在它后面', /9\. 本场考试须知要求/.test(src));
ok('复核要求保持口气、不许改得更书面', /7\. 保持初稿的口气与句长/.test(src));
ok('初稿先洗再用', /const draftText = HumanVoice\.tidy\(rawDraft\)\.text/.test(src));
ok('复核稿也洗', /const revised = HumanVoice\.tidy\(ExamTools\.stringifySubjective\(revisedRaw\)\)\.text/.test(src));
ok('清洗前先报模板痕迹', /HumanVoice\.scan\(rawDraft\)/.test(src));
ok('解题口径版本升到 2（旧缓存不再复用）', /const ANSWER_PROMPT_VERSION = 2;/.test(src));
ok('缓存键里带着这个版本号', /v\$\{ANSWER_PROMPT_VERSION\}/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-human-voice：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
