// 回归：C3（大学英语课后测试3，44 题）里 7 道“AI 答对却点到别的选项”的单选题。
// 只测纯函数 AnswerParser.decideOptionIndex，不依赖 DOM。
// 运行：node tools/check-option-pick.mjs
import fs from 'fs';

const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const begin = src.indexOf('  // __ANSWER_PARSER_BEGIN__');
const end = src.indexOf('  // __ANSWER_PARSER_END__');
if (begin < 0 || end < 0) throw new Error('找不到 AnswerParser 段落标记');
const body = src.slice(begin, end);
const AnswerParser = new Function(`${body}\n  return AnswerParser;`)();

// 题干与选项文字按用户上传的答题页截图逐字录入；
// pickText 取运行日志里模型给出的“选项原文”（标点为半角，normalize 会统一）。
const cases = [
  {
    name: 'Q8 缺货/电子邮件（应 B，日志里落到 D）',
    options: [
      '该商品目前有货，但您可以注册电子邮件通知，以便在商品缺货时收到提醒。',
      '该商品目前缺货，但您可以注册电子邮件通知，以便在商品再次有货时收到提醒。',
      '该商品目前有货，但您可以注册短信通知，以便在商品缺货时收到提醒。',
      '该商品目前缺货，但您可以注册短信通知，以便在商品再次有货时收到提醒。',
    ],
    pickText: '该商品目前缺货,但您可以注册电子邮件通知,以便在商品再次有货时收到提醒',
    expect: 1,
  },
  {
    name: 'Q11 have a warranty（应 B，日志里落到 D）',
    options: [
      'Is this product have warranty?',
      'Does this product have a warranty?',
      'Does this product have warranty?',
      'Does this product has warranty?',
    ],
    pickText: 'Does this product have a warranty?',
    expect: 1,
  },
  {
    name: 'Q19 How much（应 C，日志里落到 D）',
    options: ['How many is this bag?', 'How cost this bag?', 'How much is this bag?', 'What price is this bag?'],
    pickText: 'How much is this bag?',
    expect: 2,
  },
  {
    name: 'Q22 国际配送（应 B，日志里落到 A）',
    options: [
      '订单满50美元可享受免费配送，但国内配送可能产生额外费用。',
      '订单满50美元可享受免费配送，但国际配送可能产生额外费用。',
      '订单不满50美元可享受免费配送，但国际配送可能产生额外费用。',
      '订单满50美元可享受免费配送，但所有配送都不产生额外费用。',
    ],
    pickText: '订单满50美元可享受免费配送,但国际配送可能产生额外费用',
    expect: 1,
  },
  {
    name: 'Q25 适应冲突的时间表（应 D，日志里落到 B）',
    options: [
      '教授的办公时间已重新安排，以配合学生冲突的课程安排。',
      '教授的办公时间已重新安排，以调整学生冲突的考试时间。',
      '教授的办公时间已重新安排，以解决学生冲突的选课问题。',
      '教授的办公时间已重新安排，以适应学生冲突的时间表。',
    ],
    pickText: '教授的办公时间已重新安排,以适应学生冲突的时间表',
    expect: 3,
  },
  {
    name: 'Q32 30 天全额退款（应 C，日志里落到 B）',
    options: [
      '如果您对购买的商品不满意，可以在15天内退货并获得部分退款。',
      '如果您对购买的商品不满意，可以在15天内退货并获得全额退款。',
      '如果您对购买的商品不满意，可以在30天内退货并获得全额退款。',
      '如果您对购买的商品不满意，可以在30天内退货并获得部分退款。',
    ],
    pickText: '如果您对购买的商品不满意,可以在30天内退货并获得全额退款',
    expect: 2,
  },
  {
    name: 'Q34 结账时/收货地址（应 D，日志里落到 B）',
    options: [
      '结账时，请确保输入正确的账单地址，以确保及时送达。',
      '浏览时，请确保输入正确的账单地址，以确保及时送达。',
      '浏览时，请确保输入正确的收货地址，以确保及时送达。',
      '结账时，请确保输入正确的收货地址，以确保及时送达。',
    ],
    pickText: '结账时,请确保输入正确的收货地址,以确保及时送达',
    expect: 3,
  },
];

let pass = 0;
let fail = 0;
for (const item of cases) {
  const decision = AnswerParser.decideOptionIndex(item.options, item.pickText, 0, true);
  const ok = decision.index === item.expect && decision.kind === 'exact';
  if (ok) pass++;
  else fail++;
  console.log(`${ok ? '✅' : '❌'} ${item.name} → 点第 ${decision.index + 1} 项（${decision.kind}），期望第 ${item.expect + 1} 项`);
}

// 近似兜底：页面文字与模型原文差一个“在”字，应靠 bigram 相似度命中，而不是退回字母。
{
  const options = [
    '该商品目前有货，但您可以注册电子邮件通知，以便在商品缺货时收到提醒。',
    '该商品目前缺货，但您可以注册电子邮件通知，以便商品再次有货时收到提醒。',
    '该商品目前有货，但您可以注册短信通知，以便在商品缺货时收到提醒。',
    '该商品目前缺货，但您可以注册短信通知，以便在商品再次有货时收到提醒。',
  ];
  // 字母来源不可靠时，才轮到相似度救场
  const decision = AnswerParser.decideOptionIndex(options, '该商品目前缺货,但您可以注册电子邮件通知,以便在商品再次有货时收到提醒', 3, false);
  const ok = decision.index === 1 && decision.kind === 'similar';
  ok ? pass++ : fail++;
  console.log(`${ok ? '✅' : '❌'} 近似原文兜底 → 点第 ${decision.index + 1} 项（${decision.kind}，相似度 ${(decision.score * 100).toFixed(0)}%，领先 ${(decision.score - decision.second).toFixed(2)}）`);
}

// 字母不可信 + 原文对不上：必须留空，不能盲点。
{
  const decision = AnswerParser.decideOptionIndex(['甲选项内容', '乙选项内容', '丙选项内容', '丁选项内容'], '完全无关的一段话在这里', 2, false);
  const ok = decision.index === -1 && decision.kind === 'skip';
  ok ? pass++ : fail++;
  console.log(`${ok ? '✅' : '❌'} 字母不可信 + 原文不符 → ${decision.kind}（index=${decision.index}）`);
}

// 字母可信且模型没给原文：照字母点。
{
  const decision = AnswerParser.decideOptionIndex(['aaa', 'bbb'], '', 1, true);
  const ok = decision.index === 1 && decision.kind === 'letter';
  ok ? pass++ : fail++;
  console.log(`${ok ? '✅' : '❌'} 字母可信 + 无原文 → ${decision.kind}（index=${decision.index}）`);
}

console.log(`\n${fail === 0 ? '✅' : '❌'} 点选决策回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
