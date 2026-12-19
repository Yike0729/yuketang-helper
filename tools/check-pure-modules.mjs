#!/usr/bin/env node
// SchedulerTools / LogTools 的行为契约（这两个模块此前完全没有测试，重写前先固化行为）
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

const moduleOf = name => {
  const re = new RegExp('^([ \\t]*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = src.match(re);
  if (!m) throw new Error('未找到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const end = src.indexOf('\n' + indent + '})();', start);
  return src.slice(start, end + ('\n' + indent + '})();').length);
};

const load = (name, extra = {}) => {
  const keys = Object.keys(extra);
  const fn = new Function(...keys, moduleOf(name) + '\nreturn ' + name + ';');
  return fn(...keys.map(k => extra[k]));
};

let pass = 0;
let fail = 0;
const eq = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name} — 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`); }
};
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ================= SchedulerTools =================
const S = load('SchedulerTools');

ok('常量 1 小时', S.HOUR_MS === 3600000);
ok('常量 1 天', S.DAY_MS === 86400000);

const d0 = S.longTailDelay(1000, 5000, () => 0);
const d1 = S.longTailDelay(1000, 5000, () => 0.999999);
ok('长尾延迟按下界收敛', d0 === 1000, String(d0));
ok('长尾延迟接近上界', d1 <= 5000 && d1 >= 4900, String(d1));
ok('长尾延迟返回整数', Number.isInteger(S.longTailDelay(10, 20, () => 0.37)));

const mid = S.longTailDelay(0, 10000, () => 0.5);
ok('长尾延迟偏短（r^2.2 而非均匀）', mid < 2500, String(mid));
ok('长尾延迟不越界（随机取多值）', [0, 0.1, 0.33, 0.66, 0.9, 0.999999].every(r => {
  const v = S.longTailDelay(200, 900, () => r);
  return v >= 200 && v <= 900;
}));
ok('上下界相等时直接返回该值', S.longTailDelay(777, 777) === 777);
ok('上界小于下界时收敛到下界', S.longTailDelay(500, 100) === 500);
ok('非数字入参容错', S.longTailDelay('abc', null) === 0);
ok('负数下界归零', S.longTailDelay(-50, 100, () => 0) === 0);

const now = 1_700_000_000_000;
const list = [now - 1000, now - 4000_000, now + 500, now + 5000, NaN, undefined, 'x', Infinity];
const kept = S.prune(list, now, S.HOUR_MS);
eq('prune 只保留窗口内且允许 1 秒未来偏差', kept, [now - 1000, now + 500]);
eq('prune 非数组返回空', S.prune(null, now, S.HOUR_MS), []);
eq('prune 空数组', S.prune([], now, S.HOUR_MS), []);

const q0 = S.quotaStatus({ timestamps: [], now });
eq('无配额时全部允许', [q0.allowed, q0.allowedHourly, q0.allowedDaily], [true, true, true]);
eq('无配额时计数为 0', [q0.hourlyCount, q0.dailyCount], [0, 0]);

const ts3 = [now - 1000, now - 2000, now - 3 * S.HOUR_MS];
const q1 = S.quotaStatus({ timestamps: ts3, now, hourlyQuota: 3, dailyQuota: 10 });
eq('小时计数只算 1 小时内', q1.hourlyCount, 2);
eq('小时配额未满仍允许', q1.allowedHourly, true);

const q2 = S.quotaStatus({ timestamps: ts3, now, hourlyQuota: 2 });
eq('小时配额刚好用满则拒绝', q2.allowedHourly, false);
eq('小时配额满时整体不允许', q2.allowed, false);

const tsDay = [now - 1000, now - 2 * S.HOUR_MS, now - 5 * S.HOUR_MS];
const q3 = S.quotaStatus({ timestamps: tsDay, now, dailyQuota: 3 });
eq('日计数跨小时累加', q3.dailyCount, 3);
eq('日配额用满则拒绝', q3.allowedDaily, false);
eq('只限日配额时小时仍允许', q3.allowedHourly, true);

ok('配额为 0 表示不限', S.quotaStatus({ timestamps: ts3, now, hourlyQuota: 0, dailyQuota: 0 }).allowed);

eq('跳过判定 p=0 恒不跳过', [0, 0.5, 0.99].map(r => S.shouldSkipManual(0, () => r)), [false, false, false]);
eq('跳过判定随机小于阈值才跳过', [S.shouldSkipManual(0.4, () => 0.39), S.shouldSkipManual(0.4, () => 0.41)], [true, false]);
eq('跳过概率上限 0.95', S.shouldSkipManual(5, () => 0.9499), true);
eq('超过 0.95 的随机数不跳过', S.shouldSkipManual(5, () => 0.951), false);
eq('负数概率不跳过', S.shouldSkipManual(-1, () => 0), false);

// ================= LogTools =================
const L = load('LogTools');

ok('等级集合包含五档', ['debug', 'info', 'success', 'warn', 'error'].every(x => L.LEVELS.has(x)));

eq('脱敏 sk- 密钥', L.redact('key=sk-abcdef123456'), 'key=sk-***');
eq('脱敏 Bearer 头', L.redact('Authorization: Bearer abcdef123456'), 'Authorization: [REDACTED]');
eq('脱敏裸 Bearer', L.redact('token Bearer abcdef123456'), 'token Bearer [REDACTED]');
ok('脱敏 api_key 赋值', /\[REDACTED\]/.test(L.redact('api_key: "abcd1234"')));
ok('脱敏 URL query token', /token=\[REDACTED\]/.test(L.redact('https://x.com/a?token=abc123&b=1')));
ok('脱敏 Cookie 行', /\[REDACTED\]/.test(L.redact('Cookie: sid=abcdef')));
eq('空值不抛错', L.redact(null), '');
eq('普通文本原样返回', L.redact('开始刷课'), '开始刷课');

eq('默认等级 info', L.detectLevel('普通一行'), 'info');
eq('🚨 判为 error', L.detectLevel('🚨报错：boom'), 'error');
eq('⚠️ 判为 warn', L.detectLevel('⚠️警告：注意'), 'warn');
eq('✅ 判为 success', L.detectLevel('✅ 完成'), 'success');
eq('显式等级优先', L.detectLevel('🚨报错', 'debug'), 'debug');
eq('非法显式等级回退推断', L.detectLevel('⚠️警告', 'nope'), 'warn');

ok('时间标签为 HH:MM:SS', /^\d{2}:\d{2}:\d{2}$/.test(L.timeLabel(now)));
ok('ISO 时间可解析', !Number.isNaN(Date.parse(L.isoTime(now))));

eq('meta 敏感键被打码', L.sanitizeMeta({ apiKey: 'x', token: 'y', ok: 1 }), { apiKey: '[REDACTED]', token: '[REDACTED]', ok: 1 });
eq('meta 非对象返回 null', L.sanitizeMeta('x'), null);
eq('meta 空对象返回 null', L.sanitizeMeta({}), null);
ok('meta 字符串值超长截断到 300', String(L.sanitizeMeta({ note: 'a'.repeat(500) }).note).length === 300);
ok('meta 中的密钥被脱敏', L.sanitizeMeta({ note: 'sk-abcdef123456' }).note === 'sk-***');

const line = L.formatLine({ ts: now, level: 'error', module: '系统', message: '🚨boom' });
ok('整行含等级', /\[ERROR\]/.test(line), line);
ok('整行含模块', /\[系统\]/.test(line), line);
ok('整行含消息', /boom/.test(line), line);
ok('整行对消息脱敏', !/sk-abcdef/.test(L.formatLine({ message: 'sk-abcdef123456' })));
ok('整行带耗时', /duration=12ms/.test(L.formatLine({ message: 'x', durationMs: 12 })));
ok('整行带附加字段', /n=3/.test(L.formatLine({ message: 'x', meta: { n: 3 } })));


// ================= MediaWatchTools =================
const M = load('MediaWatchTools');

eq('无冒号的时长解析失败', M.parseClock('12'), null);
eq('两段时钟', M.parseClock('12:34'), 12 * 60 + 34);
eq('三段时钟', M.parseClock('1:02:03'), 3723);
eq('秒位越界判为无效', M.parseClock('1:60'), null);
eq('分位越界判为无效', M.parseClock('1:60:00'), null);
eq('含非数字判为无效', M.parseClock('1:2a'), null);
eq('空串判为无效', M.parseClock(''), null);
eq('两侧空白被裁掉', M.parseClock(' 03:04 '), 184);
eq('四段判为无效', M.parseClock('1:2:3:4'), null);

const st = M.create({ key: 'a', currentTime: 5 });
eq('初始状态', [st.key, st.baseline, st.lastTime, st.started, st.switches], ['a', 5, 5, false, 0]);

eq('首次拿到 key 不算切换', M.observe(M.create(), { key: 'a', currentTime: 3 }), { switched: false, reset: false, started: false, done: false });

const st2 = M.create({ key: 'a', currentTime: 0 });
const r1 = M.observe(st2, { key: 'a', currentTime: 2, duration: 100 });
eq('前进 2 秒仍不算开始（阈值 0.5 后 started 但未满 3 秒）', [r1.started, r1.done], [true, false]);
const r2 = M.observe(st2, { key: 'a', currentTime: 10, duration: 100 });
eq('播放推进后 started 且未完', [r2.started, r2.done], [true, false]);

const st3 = M.create({ key: 'a', currentTime: 0 });
M.observe(st3, { key: 'a', currentTime: 10, duration: 100 });
const rEnd = M.observe(st3, { key: 'a', currentTime: 99.5, duration: 100 });
eq('临近结尾判完成', rEnd.done, true);

const st4 = M.create({ key: 'a', currentTime: 0 });
M.observe(st4, { key: 'a', currentTime: 10, duration: 100 });
eq('ended 标记直接判完成', M.observe(st4, { key: 'a', currentTime: 10, duration: 100, ended: true }).done, true);

const st5 = M.create({ key: 'a', currentTime: 0 });
M.observe(st5, { key: 'a', currentTime: 10, duration: 100 });
eq('displayDone 标记直接判完成', M.observe(st5, { key: 'a', currentTime: 10, duration: 100, displayDone: true }).done, true);

const st6 = M.create({ key: 'a', currentTime: 0 });
M.observe(st6, { key: 'a', currentTime: 20, duration: 100 });
const rSwitch = M.observe(st6, { key: 'b', currentTime: 0, duration: 100 });
eq('换媒体计为切换并重置', [rSwitch.switched, rSwitch.reset, st6.switches, st6.baseline], [true, false, 1, 0]);

const st7 = M.create({ key: 'a', currentTime: 0 });
M.observe(st7, { key: 'a', currentTime: 20, duration: 100 });
const rBack = M.observe(st7, { key: 'a', currentTime: 2, duration: 100 });
eq('时间倒退判为重播并重置', [rBack.switched, rBack.reset, st7.baseline, st7.started], [false, true, 2, false]);

const st8 = M.create({ key: 'a', currentTime: 0 });
M.observe(st8, { key: 'a', currentTime: 20, duration: 100 });
eq('小幅抖动不判重播（1 秒容差）', M.observe(st8, { key: 'a', currentTime: 19.5, duration: 100 }).reset, false);

const st9 = M.create({ key: 'a', currentTime: 0 });
M.observe(st9, { key: 'a', currentTime: 20, duration: 100 });
eq('时长为 0 时不按结尾判完成', M.observe(st9, { key: 'a', currentTime: 20, duration: 0 }).done, false);

// ================= LeafTools =================
const F = load('LeafTools');

eq('空白归一', F.normalize('  a   b \n c '), 'a b c');
eq('完成图标即完成', F.isCompleted({ hasCheckIcon: true }), true);
eq('状态文字“已完成”算完成', F.isCompleted({ statusText: ' 已完成 ' }), true);
eq('百分比状态算完成', F.isCompleted({ statusText: '100%' }), true);
eq('其它状态不算完成', F.isCompleted({ statusText: '进行中' }), false);
eq('锁定图标算锁定', F.isLocked({ hasLockIcon: true }), true);
eq('aria-disabled 字符串算锁定', F.isLocked({ ariaDisabled: 'true' }), true);
eq('普通项不算锁定', F.isLocked({}), false);
eq('半圆标记算部分完成', F.isPartial({ hasPartialIcon: true }), true);

const items = [
  { completed: true }, { locked: true }, { partial: false }, { partial: true }, {}
];
eq('优先续看半完成项', F.nextPendingIndex(items), 3);
eq('排除当前项后选下一个', F.nextPendingIndex(items, { excludeIndex: 3 }), 2);
eq('全部完成或锁定时返回 -1', F.nextPendingIndex([{ completed: true }, { locked: true }]), -1);
eq('已尝试过的跳过', F.nextPendingIndex([{}, {}], { attempted: new Set([0]) }), 1);
eq('空列表返回 -1', F.nextPendingIndex([]), -1);


// ================= CoursewareTools =================
const C = load('CoursewareTools');

eq('半角斜杠页码', C.parseSlideCounter('3 / 10'), { current: 3, total: 10 });
eq('全角斜杠页码', C.parseSlideCounter('3／10'), { current: 3, total: 10 });
eq('英文 of 写法', C.parseSlideCounter('Slide 3 of 10'), { current: 3, total: 10 });
eq('负号前缀不算页码', C.parseSlideCounter('-1/10'), null);
eq('小数前缀不算页码', C.parseSlideCounter('1.5/10'), null);
eq('超出总页数判为无效', C.parseSlideCounter('11/10'), null);
eq('零页判为无效', C.parseSlideCounter('0/10'), null);
eq('没有数字返回 null', C.parseSlideCounter('第一页'), null);
eq('首页合法', C.parseSlideCounter('1/10'), { current: 1, total: 10 });
eq('末页合法', C.parseSlideCounter('10/10'), { current: 10, total: 10 });
eq('两侧文字不影响取值', C.parseSlideCounter('第 2 / 9 页'), { current: 2, total: 9 });

eq('按 75% 视口滚动', C.nextScrollStep(1000, 5000), 750);
eq('小视口保底 120px', C.nextScrollStep(100, 5000), 120);
eq('剩余距离不足时只滚剩余', C.nextScrollStep(1000, 300), 300);
eq('视口为 0 不滚', C.nextScrollStep(0, 100), 0);
eq('视口非数字不滚', C.nextScrollStep(NaN, 100), 0);
eq('剩余为 0 不滚', C.nextScrollStep(1000, 0), 0);
eq('剩余为负不滚', C.nextScrollStep(1000, -5), 0);
eq('视口带小数向下取整', C.nextScrollStep(1000.7, 5000), 750);


// ================= CourseQueueTools =================
const Q = load('CourseQueueTools');
const ORIGIN = 'https://www.yuketang.cn';

eq('空白归一与裁剪', Q.text('  a \n b  '), 'a b');
eq('非对象课程返回 null', Q.normalizeCourse(null), null);
eq('缺 classroom_id 返回 null', Q.normalizeCourse({ name: 'x' }), null);
eq('key 含非法字符返回 null', Q.normalizeCourse({ classroom_id: 'a b' }), null);
eq('key 过长返回 null', Q.normalizeCourse({ classroom_id: 'a'.repeat(65) }), null);

const c1 = Q.normalizeCourse({ classroom_id: 123, name: '高数', teacher: '张老师', term_name: '2026春' }, { origin: ORIGIN });
eq('基础字段归一', [c1.key, c1.name, c1.teacher, c1.term], ['123', '高数', '张老师', '2026春']);
eq('入口地址拼装', c1.entryUrl, `${ORIGIN}/v2/web/studentLog/123?classroom_id=123&tab=unfinished`);
eq('缺名称时给默认名', Q.normalizeCourse({ classroom_id: '7' }).name, '课程 7');
eq('教师数组用顿号连接', Q.normalizeCourse({ classroom_id: '7', teacher: ['甲', '乙'] }).teacher, '甲、乙');
eq('教师对象取 name', Q.normalizeCourse({ classroom_id: '7', teacher: { name: '丙' } }).teacher, '丙');
eq('嵌套 course 里的 id 也能取到', Q.normalizeCourse({ course: { classroomId: '88', name: '线代' } }).key, '88');
eq('归档列表允许用 id', Q.normalizeCourse({ id: '99' }, { archived: true }).key, '99');
eq('非归档列表不用纯 id', Q.normalizeCourse({ id: '99' }), null);

eq('入口地址同源且路径匹配才安全', Q.isSafeEntryUrl('/v2/web/studentLog/123', ORIGIN), true);
eq('外域地址不安全', Q.isSafeEntryUrl('https://evil.com/v2/web/studentLog/1', ORIGIN), false);
eq('路径不匹配不安全', Q.isSafeEntryUrl('/v2/web/other/1', ORIGIN), false);
eq('非法地址不安全', Q.isSafeEntryUrl('http://[', ORIGIN), false);

const payload = { data: { list: [{ classroom_id: '1', name: 'A' }, { classroom_id: '2', name: 'B' }, { classroom_id: '1', name: 'A2' }] } };
eq('列表解析并去重', Q.parseCourseListResponse(payload, { origin: ORIGIN }).map(x => x.key), ['1', '2']);
eq('空载荷返回空数组', Q.parseCourseListResponse(null), []);

const merged = Q.mergeCourses(
  [{ key: '1', name: '旧名', archived: true, teacher: '', entryUrl: '' }],
  [{ key: '1', name: '新名', archived: false, teacher: 'T', entryUrl: 'u' }]
);
eq('同一课程以在修优先', [merged[0].archived, merged[0].teacher, merged[0].entryUrl], [false, 'T', 'u']);

const cq0 = Q.createQueue([{ key: '1', name: 'A' }, { key: '1', name: 'A' }, { key: '2', name: 'B' }], 1000);
eq('建队去重且初始为待办', [cq0.items.length, cq0.status, cq0.items[0].status], [2, 'idle', 'pending']);
eq('建队时间戳', [cq0.createdAt, cq0.updatedAt], [1000, 1000]);

eq('空状态回退为固定结构', Q.normalizeState(null).status, 'idle');
const n1 = Q.normalizeState({ status: 'idle', items: [{ key: '1', status: 'done' }] });
eq('有非待办项时 idle 升为 paused', n1.status, 'paused');
const n2 = Q.normalizeState({ status: 'running', currentKey: 'zzz', items: [{ key: '1', status: 'pending' }] });
eq('当前项不存在则清空 currentKey', n2.currentKey, '');
const n3 = Q.normalizeState({ status: 'running', items: [{ key: '1', status: 'nope', reason: 'x'.repeat(300) }] });
eq('非法条目状态回退 pending', n3.items[0].status, 'pending');
ok('超长原因被截断', n3.items[0].reason.length <= 240);

const cqs = Q.createQueue([{ key: '1', name: 'A' }, { key: '2', name: 'B' }]);
const cqm1 = Q.markCurrent(cqs, '1', 5000);
eq('标记当前项为运行中', [cqm1.status, cqm1.currentKey, cqm1.items[0].status, cqm1.items[0].startedAt], ['running', '1', 'running', 5000]);
eq('原状态不被改动', cqs.items[0].status, 'pending');

const cqm2 = Q.recordResult(cqm1, '1', 'done', 'ok', 9000);
eq('记录完成结果', [cqm2.items[0].status, cqm2.items[0].finishedAt, cqm2.items[0].reason], ['done', 9000, 'ok']);
eq('非法结果状态被忽略', Q.recordResult(cqm1, '1', 'bogus').items[0].status, 'running');
eq('不存在的条目原样返回', Q.recordResult(cqm1, 'zz', 'done').items[0].status, 'running');

const cqrp = Q.removePending(cqm2, '2');
eq('移除待办项', [cqrp.removed, cqrp.state.items.length, cqrp.state.items[0].key], [true, 1, '1']);
eq('非待办项不能移除', Q.removePending(cqm2, '1').removed, false);
const cqrpAll = Q.removePending(Q.createQueue([{ key: '1' }]), '1');
eq('删空后回到 idle', [cqrpAll.state.status, cqrpAll.state.currentKey], ['idle', '']);

eq('当前项查找', Q.currentItem(cqm2)?.key ?? null, '1');
eq('当前项下标', Q.currentIndex(cqm2), 0);
eq('下一个待办', Q.nextPending(Q.createQueue([{ key: '1' }, { key: '2' }]))?.key ?? null, '1');
eq('汇总计数', Q.summarize(cqm2), { total: 2, pending: 1, running: 0, done: 1, failed: 0, skipped: 0 });
eq('非法队列状态不被采纳', Q.setStatus(cqm2, 'weird').status, cqm2.status);


// ================= AnswerParser =================
const A = load('AnswerParser');
eq('全角字母转半角', A.normalize('ＡＢ'), 'AB');
eq('全角数字转半角', A.normalize('１２'), '12');
eq('中文冒号转半角', A.normalize('答案：A'), '答案:A');
eq('去掉零宽字符', A.normalize('\u200B答案'), '答案');
eq('去掉粗体标记', A.normalize('**A**'), 'A');

eq('判断：正确', A.parseJudge('正确'), true);
eq('判断：√', A.parseJudge('√'), true);
eq('判断：TRUE', A.parseJudge('TRUE'), true);
eq('判断：不正确（否定优先）', A.parseJudge('不正确'), false);
eq('判断：错误', A.parseJudge('错误'), false);
eq('判断：FALSE', A.parseJudge('FALSE'), false);
eq('判断：无法识别', A.parseJudge('随便'), null);

const ap1 = A.parse('答案是B');
eq('文本答案：单字母', [ap1.kind, ap1.raw, ap1.source], ['letters', 'B', 'text']);
const ap2 = A.parse('答案：A、C');
eq('文本答案：多选去重排序', ap2.raw, 'AC');
eq('故选句式', A.parse('故选C').raw, 'C');
const ap3 = A.parse('不是A，正确答案是B');
eq('同一层取最后一次匹配', ap3.raw, 'B');
eq('JSON 对象取 answer', A.parse('{"answer":"A"}').raw, 'A');
eq('JSON 代码块', A.parse('```json\n{"answer":"B"}\n```').raw, 'B');
eq('JSON 布尔转判断', A.parse('{"answer":true}').truthy, true);
eq('纯判断词', A.parse('对').kind, 'judge');
eq('空串返回 null', A.parse(''), null);
eq('两选项时 F 判为 False', A.parse('F', 2).kind, 'judge');
eq('多选项时 F 视为选项 F', A.parse('F', 5).kind, 'letters');

eq('选项文字剥字母编号', A.optionText('A. 商品有货'), '商品有货');
eq('选项文字剥顿号编号', A.optionText('B、缺货'), '缺货');
eq('不吞单词首字母', A.optionText('exposure'), 'exposure');
eq('选项去尾部句号', A.optionText('C. 可以'), '可以');
eq('非选项文本返回空', A.extractPickText('A. x'), '');
eq('回抄原文抽取', A.extractPickText('选项原文：商品有货'), '商品有货');
eq('回抄原文带字母前缀也剥掉', A.extractPickText('选项原文：B. 缺货'), '缺货');

eq('判断题按文字定位（对在前）', A.resolveJudgeIndex(['正确', '错误'], true), 0);
eq('判断题按文字定位（对在后）', A.resolveJudgeIndex(['错误', '正确'], true), 1);
eq('无法识别时退回 A=对', A.resolveJudgeIndex(['甲', '乙'], true), 0);
eq('无法识别时退回 B=错', A.resolveJudgeIndex(['甲', '乙'], false), 1);

eq('按文字精确匹配选项', A.matchOptionIndex(['商品有货', '商品缺货'], '商品缺货'), 1);
eq('无选项时返回 -1', A.matchOptionIndex([], 'x'), -1);
eq('空目标返回 -1', A.matchOptionIndex(['甲'], ''), -1);
eq('完全相同相似度为 1', A.textSimilarity('abc', 'abc'), 1);
eq('任一为空相似度为 0', A.textSimilarity('', 'a'), 0);
ok('中文近义短句相似度低于 1', A.textSimilarity('该商品目前有货', '该商品目前缺货') < 1);
const bst = A.bestSimilarTextIndex(['商品有货', '商品缺货'], '商品缺货');
eq('最像的一项', bst.index, 1);
ok('最像项得分高于次高', bst.score > bst.second);

const apd1 = A.decideOptionIndex(['甲', '乙'], '乙', 0, false);
eq('原文唯一命中直接精确点选', [apd1.index, apd1.kind], [1, 'exact']);
const apd2 = A.decideOptionIndex(['甲', '甲'], '甲', 1, false);
eq('多个文本相同则回到字母', [apd2.index, apd2.kind], [1, 'letter']);
const apd3 = A.decideOptionIndex(['甲', '乙'], '', 1, true);
eq('字母可信时按字母点位', [apd3.index, apd3.kind], [1, 'letter']);
const apd4 = A.decideOptionIndex(['甲', '乙'], '', -1, false);
eq('无依据时留空待人工', [apd4.index, apd4.kind], [-1, 'skip']);
const apd5 = A.decideOptionIndex(['该商品目前有货可以正常下单', '该商品目前缺货可以正常下单'], '该商品目前缺货可以正常下订单', -1, false);
eq('字母不可靠时用相似度救急', [apd5.index, apd5.kind], [1, 'similar']);


// ================= ExamTools =================
const E = load('ExamTools');
eq('题型别名：单选', E.normalizeType('单选'), 'single');
eq('题型别名：大小写与空格', E.normalizeType(' Single Choice '), 'single');
eq('题型别名：未知回落单选', E.normalizeType('???'), 'single');

eq('从题干识别多选', E.detectType({ text: '多选题：以下哪些属于' }), 'multiple');
eq('从题干识别判断', E.detectType({ text: '判断题：并发控制可避免死锁' }), 'judge');
eq('带「多选不得分」说明的单选仍判单选', E.detectType({ text: '单项选择题（多选、错选均不得分）' }), 'single');
eq('多选题后缀说明不影响判定', E.detectType({ text: '多项选择题，少选得部分分' }), 'multiple');
eq('不定项仍判多选', E.detectType({ text: '不定项选择题' }), 'multiple');
eq('括号里的单选提示仍判单选', E.detectType({ text: '下列不属于数据库三级模式的是（单选）' }), 'single');
eq('从题干识别主观', E.detectType({ text: '简答题：简述三级模式' }), 'subjective');
eq('从 class 识别多选', E.detectType({ text: '1. 题干', className: 'question multiple-choice' }), 'multiple');
eq('富文本编辑框判为主观', E.detectType({ text: '1. 题干', hasRichEditor: true }), 'subjective');
eq('勾选框无单选框判为多选', E.detectType({ text: '1. 题干', hasCheckbox: true }), 'multiple');
eq('输入框判为填空', E.detectType({ text: '1. 题干', hasTextInput: true }), 'fill');
eq('无线索判为 unknown', E.detectType({ text: '1. 题干' }), 'unknown');

eq('从代码块抽 JSON', E.extractJson('```json\n{"a":1}\n```').a, 1);
eq('从混排文本抽 JSON', E.extractJson('答案如下 {"a":2} 完毕').a, 2);
eq('非 JSON 返回 undefined', E.extractJson('就是文本'), undefined);

eq('填空：对象取 answers', E.normalizeFillAnswers({ answers: ['甲', '乙'] }), ['甲', '乙']);
eq('填空：字符串 JSON 再解一次', E.normalizeFillAnswers('{"答案":"丙"}'), ['丙']);
eq('填空：单空直接返回', E.normalizeFillAnswers('丁', 1), ['丁']);
eq('填空：双竖线拆多空', E.normalizeFillAnswers('甲||乙', 2), ['甲', '乙']);
eq('填空：数量不符不拆', E.normalizeFillAnswers('甲||乙||丙', 2), ['甲||乙||丙']);
eq('填空：空值返回空数组', E.normalizeFillAnswers(''), []);

eq('主观题去代码围栏', E.stringifySubjective('```\n正文\n```'), '正文');
eq('主观题数组用换行连接', E.stringifySubjective(['一', '', '二']), '一\n二');

eq('识别英语配对题', E.isEnglishMatching('Choose the expressions equivalent to those given in Chinese.'), true);
eq('普通英语题不算配对', E.isEnglishMatching('Read the passage and answer.'), false);
eq('统计配对行数', E.countMatchingRows('1.（ ）\n2.（ ）'), 2);

eq('配对：逐行两个字母', E.normalizeMatchingPairs('LH\nCA', { expectedRows: 2 }), ['LH', 'CA']);
eq('配对：带序号也接受', E.normalizeMatchingPairs('1. L-H\n2. C A', { expectedRows: 2 }), ['LH', 'CA']);
eq('配对：紧凑格式', E.normalizeMatchingPairs('LHCA', { expectedRows: 2 }), ['LH', 'CA']);
eq('配对：行数不符拒绝', E.normalizeMatchingPairs('LH', { expectedRows: 2 }), []);
eq('配对：字母重复使用拒绝', E.normalizeMatchingPairs('LH\nLH', { expectedRows: 2 }), []);
eq('配对：作文式答案拒绝', E.normalizeMatchingPairs('The answer is LH and CA', { expectedRows: 2 }), []);

eq('科目：听力', E.detectSubject('听下面一段对话'), 'english-listening');
eq('科目：听音频参数优先', E.detectSubject('随便一段', { hasAudio: true }), 'english-listening');
eq('科目：数据库', E.detectSubject('关于第三范式的说法正确的是'), 'database');
eq('科目：配对优先于普通英语', E.detectSubject('Choose the expressions equivalent to those given in Chinese.'), 'english-matching');
eq('科目：其他回落 general', E.detectSubject('关于函数连续性的说法'), 'general');
ok('数据库填空提示含关键字约束', E.subjectHint('database', 'fill').includes('数据库专项'));
eq('general 无额外提示', E.subjectHint('general', 'choice'), '');

eq('单词化：短语映射', E.toSingleWord('give priority to'), 'prioritize');
eq('单词化：去虚词留实词', E.toSingleWord('the development'), 'development');
eq('单词化：已是单词原样返回', E.toSingleWord('prioritize'), 'prioritize');

console.log(`\n纯函数模块契约：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
