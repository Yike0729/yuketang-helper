// 停滞告警回归：心跳（每 5 分钟刷新 lastSentAt）不得让「卡住 10 分钟告警」失效
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const grab = (a, b) => {
  const i = src.indexOf(a);
  if (i < 0) throw new Error('缺少锚点: ' + a);
  const j = src.indexOf(b, i);
  return src.slice(i, j < 0 ? i + 2000 : j);
};
const checkBody = grab('const check = () => {', 'const start = () =>');

let pass = 0;
let fail = 0;
const check = (name, ok, detail = '') => {
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log('❌ ' + name + (detail ? ' — ' + detail : '')); }
};

check('存在独立的停滞告警计时器', src.includes('let lastStallWarnAt = 0;'));
check('停滞判定不再依赖 lastSentAt', !/now - lastSentAt >= STALL_MS/.test(checkBody));
check('停滞判定改用 lastStallWarnAt', checkBody.includes('now - lastStallWarnAt >= STALL_MS'));
check('停滞告警会刷新自身计时', /lastStallWarnAt = now;/.test(checkBody));
check('停滞报文带醒目前缀与分钟数', src.includes('⚠️ 停滞 ') && src.includes('分钟无进展｜'));

// 行为模拟：心跳每 5 分钟刷新 lastSentAt，10 分钟无活动仍应触发
const STALL_MS = 10 * 60000;
const HEARTBEAT_MS = 5 * 60000;
let now = 0;
let lastActivityAt = 0;
let lastSentAt = 0;
let lastStallWarnAt = 0;
const fire = [];
for (let t = 60000; t <= 30 * 60000; t += 60000) {
  now = t;
  const due = now - lastSentAt >= HEARTBEAT_MS;
  const stalled = now - lastActivityAt >= STALL_MS && now - lastStallWarnAt >= STALL_MS;
  if (!due && !stalled) continue;
  lastSentAt = now;
  if (stalled) { lastStallWarnAt = now; fire.push(t / 60000); }
}
check('30 分钟无活动触发停滞告警（旧逻辑永不触发）', fire.length >= 2, JSON.stringify(fire) + ' 分钟');

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
