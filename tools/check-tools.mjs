#!/usr/bin/env node
// 基础工具模块的行为契约（重构前后都必须过）：PageOwner / TabTools / LeaseTools / ProgressTools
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

const memStore = () => {
  const map = new Map();
  return { getItem: k => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), _map: map };
};

let pass = 0;
let fail = 0;
const eq = (name, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name} — 期望 ${JSON.stringify(expected)}，实际 ${JSON.stringify(actual)}`); }
};

// ---- PageOwner ----
const store = memStore();
const id1 = load('PageOwner', { sessionStorage: store, location: { href: 'https://a.com/' } });
const id2 = load('PageOwner', { sessionStorage: store, location: { href: 'https://a.com/' } });
eq('PageOwner 是 page- 前缀的字符串', /^page-[a-z0-9-]+$/.test(id1), true);
eq('PageOwner 同会话内稳定', id1, id2);
eq('PageOwner 写入了 sessionStorage', store._map.has('ykt_page_owner_v1'), true);
const broken = load('PageOwner', {
  sessionStorage: { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); } },
  location: { href: 'https://a.com/' }
});
eq('PageOwner 存储不可用时仍返回 id', /^page-[a-z0-9-]+$/.test(broken), true);

// ---- TabTools ----
const tab = load('TabTools', { location: { href: 'https://x.com/dir/page.html' } });
eq('同源绝对路径补全', tab.resolveSameOriginUrl('/a/b', 'https://x.com/p'), 'https://x.com/a/b');
eq('相对路径按 base 解析', tab.resolveSameOriginUrl('sub/1', 'https://x.com/a/b'), 'https://x.com/a/sub/1');
eq('跨域返回空串', tab.resolveSameOriginUrl('https://y.com/x', 'https://x.com/p'), '');
eq('协议不同返回空串', tab.resolveSameOriginUrl('http://x.com/x', 'https://x.com/p'), '');
eq('javascript: 返回空串', tab.resolveSameOriginUrl('javascript:alert(1)', 'https://x.com/p'), '');
eq('null 返回空串', tab.resolveSameOriginUrl(null, 'https://x.com/p'), '');
eq('空串返回空串', tab.resolveSameOriginUrl('   ', 'https://x.com/p'), '');
eq('base 用当前页兜底', tab.resolveSameOriginUrl('/k', ''), 'https://x.com/k');

// ---- LeaseTools ----
const lease = load('LeaseTools');
const NOW = 1_000_000;
eq('TTL 为 30 秒', lease.TTL_MS, 30000);
eq('心跳 5 秒', lease.HEARTBEAT_MS, 5000);
eq('空租约不新鲜', lease.isFresh(null, NOW), false);
eq('刚写入的租约新鲜', lease.isFresh({ ownerId: 'a', updatedAt: NOW - 1000 }, NOW), true);
eq('过期 31 秒不新鲜', lease.isFresh({ ownerId: 'a', updatedAt: NOW - 31000 }, NOW), false);
eq('未来时间戳不认', lease.isFresh({ ownerId: 'a', updatedAt: NOW + 40000 }, NOW), false);
eq('updatedAt 非数字不新鲜', lease.isFresh({ ownerId: 'a', updatedAt: 'x' }, NOW), false);
eq('无租约可获取', lease.canAcquire(null, NOW, 'me'), true);
eq('过期租约可获取', lease.canAcquire({ ownerId: 'x', updatedAt: NOW - 31000 }, NOW, 'me'), true);
eq('他人新鲜租约不可获取', lease.canAcquire({ ownerId: 'x', updatedAt: NOW }, NOW, 'me'), false);
eq('自己的租约可续', lease.canAcquire({ ownerId: 'me', updatedAt: NOW }, NOW, 'me'), true);
eq('空 ownerId 不能抢他人租约', lease.canAcquire({ ownerId: 'x', updatedAt: NOW }, NOW, ''), false);
eq('createLease 结构', lease.createLease('me', 12, NOW), { ownerId: 'me', classroomId: '12', updatedAt: NOW });

// ---- ProgressTools ----
const prog = load('ProgressTools');
eq('解析单个百分比', prog.parsePercent('已完成 42%'), 42);
eq('解析小数百分比', prog.parsePercent('12.5%'), 12.5);
eq('无百分比返回 -1', prog.parsePercent('学习中'), -1);
eq('空文本返回 -1', prog.parsePercent(''), -1);
eq('多个百分比取最大', prog.parsePercent('已看 10% 共 90%'), 90);
eq('100% 判完成', prog.isDone('已完成 100%'), true);
eq('98% 不判完成', prog.isDone('98%'), false);
eq('无百分比时看关键词', prog.isDone('已完成'), true);
eq('没有完成字样不算完成', prog.isDone('观看中'), false);
eq('97% 属于将完成', prog.isNearlyDone('97%'), true);
eq('100% 不属于将完成', prog.isNearlyDone('100%'), false);
eq('94% 不属于将完成', prog.isNearlyDone('94%'), false);
eq('进度确认优先', prog.decide({ progressText: '100%', mediaEnded: true, elapsedSinceEndedMs: 99999 }), 'progress-confirmed');
eq('播放结束刚到时等待进度', prog.decide({ mediaEnded: true, elapsedSinceEndedMs: 1000 }), 'ended-awaiting-progress');
eq('超过宽限期判定未确认', prog.decide({ mediaEnded: true, elapsedSinceEndedMs: 40000 }), 'ended-unconfirmed');
eq('未结束则等待', prog.decide({}), 'waiting');
eq('graceMs 可自定义', prog.decide({ mediaEnded: true, elapsedSinceEndedMs: 5000, graceMs: 3000 }), 'ended-unconfirmed');

console.log('\n' + pass + '/' + (pass + fail) + ' 通过');
process.exit(fail ? 1 : 0);
